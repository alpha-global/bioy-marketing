# Astro Starter Kit: Basics

```sh
npm create astro@latest -- --template basics
```

> 🧑‍🚀 **Seasoned astronaut?** Delete this file. Have fun!

## Checks

CI (`.github/workflows/checks.yml`) runs all of these on every pull request.

| Command | What it checks |
| :-- | :-- |
| `npm run check` | Types (`astro check`) |
| `npm run test:unit` | Day ranges and leap years (`tests/unit`) |
| `npm run test:build` | After a build: every old site URL still answers, the sitemap, robots.txt and page metadata (`tests/build`) |
| `npm run test:e2e` | After a build: pages load without errors, internal links work, today's devotions, keyboard use, and WCAG 2.2 AA with axe (`tests/e2e`) |
| `npm run test:visual` | After a build: screenshots of the key pages, in Playwright's Linux image (needs Docker). `npm run test:visual:update` accepts changes |

`npm test` runs the unit, build and browser tests. The browser tests serve `build/` with `tests/serve.mjs`, which behaves like the storage bucket the site is deployed to.

## Deployment

`build/` is the static site. A Cloud Storage bucket behind the HTTPS load balancer serves it. The load balancer, the backend bucket, the `index.html` directory suffix, and the `404.html` error page stay configured in GCP.

These configs describe the builds. Creating them does not upload anything. A Cloud Build trigger in GCP has to point at a file and set `_BUCKET_NAME` to the staging or production bucket. The files leave that name unset, so a build with no substitution fails before it copies.

| Trigger | Config | What it builds |
| :-- | :-- | :-- |
| Deploy on merge | `ops/cd.yaml` | `npm run production` — devotion days around today |
| Nightly content refresh | `ops/nightly-refresh.yaml` | `npm run production`, so the latest days land without a code change. The schedule is Cloud Scheduler, outside this repo |
| Full content rebuild | `ops/prod-cleanslate.yaml` | `npm run build:full` — `CLEAN_SLATE`, every day of the year |

Each upload is `gsutil -m cp -r -z html,css,js,svg,xml,json,txt build/* gs://$_BUCKET_NAME`. The bucket only serves those types compressed when the object was stored that way. The copy adds and overwrites objects. Days this build left out stay in the bucket until a later upload replaces them.

A `START_DAY` / `END_DAY` build writes only that slice of devotion days. Upload the locale prefixes you rebuilt so the rest of the bucket stays as it is:

```sh
START_DAY=1 END_DAY=40 npm run production
gcloud storage cp --recursive --gzip-local=html,css,js,svg,xml,json,txt ./build/en gs://BUCKET
```

Repeat the copy for each locale directory in `build/`.

## 🚀 Project Structure

Inside of your Astro project, you'll see the following folders and files:

```text
/
├── public/
│   └── favicon.svg
├── src
│   ├── assets
│   │   └── astro.svg
│   ├── components
│   │   └── Welcome.astro
│   ├── layouts
│   │   └── Layout.astro
│   └── pages
│       └── index.astro
└── package.json
```

To learn more about the folder structure of an Astro project, refer to [our guide on project structure](https://docs.astro.build/en/basics/project-structure/).

## 🧞 Commands

All commands are run from the root of the project, from a terminal:

| Command                   | Action                                           |
| :------------------------ | :----------------------------------------------- |
| `npm install`             | Installs dependencies                            |
| `npm run dev`             | Starts local dev server at `localhost:4321`      |
| `npm run build`           | Build your production site to `./build/`         |
| `npm run preview`         | Preview your build locally, before deploying     |
| `npm run astro ...`       | Run CLI commands like `astro add`, `astro check` |
| `npm run astro -- --help` | Get help using the Astro CLI                     |

## 👀 Want to learn more?

Feel free to check [our documentation](https://docs.astro.build) or jump into our [Discord server](https://astro.build/chat).
