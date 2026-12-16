import { locales } from './locales';

export const legacyEditions = ['express', 'youth'] as const;

export function legacyEditionRedirects(): Record<string, string> {
	const redirects: Record<string, string> = {};
	for (const edition of legacyEditions) {
		for (const locale of locales) {
			redirects[`/${locale}/${edition}`] = `/${locale}/classic/`;
			for (let day = 1; day <= 366; day++) redirects[`/${locale}/${edition}/${day}`] = `/${locale}/classic/${day}/`;
		}
	}
	return redirects;
}
