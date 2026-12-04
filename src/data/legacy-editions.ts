import { locales, type Locale } from './locales';

/** Editions removed in SCO-3528, with the languages each one was published in. Kept only to redirect old URLs. */
export const legacyEditionLocales = {
	express: ['en', 'ar', 'de'],
	youth: ['en', 'ar', 'it'],
} as const satisfies Record<string, readonly Locale[]>;

const LAST_DAY = 366;

/**
 * Old Express and Youth URLs mapped to Classic, same language: `/ar/express/337` to `/ar/classic/337`,
 * `/en/youth` to `/en/classic/`. The plans page still lists both editions (the app keeps them) in every language,
 * so the bare `/express` and `/youth` go to Classic in all of them; only the languages that ever published days
 * need the per-day redirects. Every day is covered whatever the build window, because the bucket keeps
 * earlier builds' Classic pages and a nightly build must not weaken a redirect an earlier build wrote.
 */
export function legacyEditionRedirects(): Record<string, string> {
	const redirects: Record<string, string> = {};
	for (const edition of Object.keys(legacyEditionLocales)) {
		for (const locale of locales) redirects[`/${locale}/${edition}`] = `/${locale}/classic/`;
	}
	for (const [edition, published] of Object.entries(legacyEditionLocales)) {
		for (const locale of published) {
			for (let day = 1; day <= LAST_DAY; day++) {
				redirects[`/${locale}/${edition}/${day}`] = `/${locale}/classic/${day}`;
			}
		}
	}
	return redirects;
}
