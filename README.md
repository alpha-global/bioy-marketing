# Bible Daily from Alpha marketing site

## Toolbox

- [Astro](https://docs.astro.build): static site, built to `build/`
- [Tailwind](https://tailwindcss.com)
- [Studio](https://studio.startjourneys.io): daily devotions and reading plans
- [Decap CMS](https://decapcms.org): the site's own copy, in `src/content`

## Development

```sh
npm install
npm run dev
```

The site reads devotions and plans from Studio, so the build needs `STUDIO_API_TOKEN`. Locally, 1Password mounts `.env` (see `.env.example`), or run one command with it:

```sh
op run --environment environment-id -- npm run build
```

By default a build only writes the devotion days around today. `npm run build:full` (`CLEAN_SLATE=true`) writes every day of the year, and `START_DAY` / `END_DAY` write a slice.

Studio responses are cached in `.cache/studio` for a day. `npm run wipe` clears that cache and `build/`.

## Content

### Studio

Devotions (the Classic edition) and reading plans are Stories in Studio. A language shows on the site once its content is live there.

### Decap CMS

Page copy, navigation and settings live in `src/content`, one JSON file per page, with every language in the same file. Edit them through Decap CMS:

```sh
npm run cms
npm run dev
```

Then open [localhost:4321/admin](http://localhost:4321/admin). Use `localhost`, not a local IP address. In production the CMS signs in with Netlify Identity.

## Translations

Each language has its own path (`/en`, `/ar`, ...). To add one:

1. `src/data/locales.ts`: add the code to `locales` and its name to `languages`.
2. `src/content.config.ts`: add it to `byLocale`.
3. `public/admin/config.yml`: add it under `i18n` → `locales`.
4. `src/data/devotions.ts`: add it to `editionLocales` once Classic is live in it on Studio.

## Checks

CI (`.github/workflows/checks.yml`) runs all of these on pull requests into `develop`.

| Command | What it checks |
| :-- | :-- |
| `npm run check` | Types (`astro check`) |
| `npm run test:unit` | Day ranges, Studio content, plans, old edition redirects and Markdown headings (`tests/unit`) |
| `npm run test:build` | After a build: every old site URL still answers, the sitemap, robots.txt and page metadata (`tests/build`) |
| `npm run test:e2e` | After a build: pages load without errors, internal links work, today's devotions, keyboard use, and WCAG 2.2 AA with axe (`tests/e2e`) |
| `npm run test:visual` | After a build: screenshots of the key pages, in Playwright's Linux image (needs Docker). `npm run test:visual:update` accepts changes |

`npm test` runs the unit, build and browser tests. The browser tests serve `build/` with `tests/serve.mjs`, which behaves like the storage bucket the site is deployed to.

## Deployment

`build/` is the static site. A Cloud Storage bucket behind the HTTPS load balancer serves it. The load balancer, the backend bucket, the `index.html` directory suffix, and the `404.html` error page stay configured in GCP.

These configs describe the builds. Creating them does not upload anything. A Cloud Build trigger in GCP has to point at a file and set `_BUCKET_NAME` to the staging or production bucket. The files leave that name unset, so a build with no substitution fails before it copies.

| Trigger | Config | What it builds |
| :-- | :-- | :-- |
| Deploy on merge | `ops/cd.yaml` | `npm run build` — devotion days around today |
| Nightly content refresh | `ops/nightly-refresh.yaml` | `npm run build`, so the latest days land without a code change. The schedule is Cloud Scheduler, outside this repo |
| Full content rebuild | `ops/prod-cleanslate.yaml` | `npm run build:full` — `CLEAN_SLATE`, every day of the year |

Each upload is `gsutil -m cp -r -z html,css,js,svg,xml,json,txt build/* gs://$_BUCKET_NAME`. The bucket only serves those types compressed when the object was stored that way. The copy adds and overwrites objects. Days this build left out stay in the bucket until a later upload replaces them.

A `START_DAY` / `END_DAY` build writes only that slice of devotion days. Upload the locale prefixes you rebuilt so the rest of the bucket stays as it is:

```sh
START_DAY=1 END_DAY=40 npm run build
gcloud storage cp --recursive --gzip-local=html,css,js,svg,xml,json,txt ./build/en gs://BUCKET
```

Repeat the copy for each locale directory in `build/`.
