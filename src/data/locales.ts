export const locales = ['en', 'ar', 'de', 'es', 'fr', 'hi', 'id', 'it', 'th', 'vi', 'zh'] as const;

export type Locale = (typeof locales)[number];

export const languages: { locale: Locale; language: string }[] = [
	{ locale: 'en', language: 'English' },
	{ locale: 'ar', language: 'عربى' },
	{ locale: 'de', language: 'Deutsch' },
	{ locale: 'es', language: 'Español' },
	{ locale: 'fr', language: 'Français' },
	{ locale: 'hi', language: 'हिंदी' },
	{ locale: 'id', language: 'Bahasa Indonesia' },
	{ locale: 'it', language: 'Italiano' },
	{ locale: 'th', language: 'ภาษาไทย' },
	{ locale: 'vi', language: 'Tiếng Việt/㗂越' },
	{ locale: 'zh', language: '中文' },
];

export function isLocale(value: string): value is Locale {
	return (locales as readonly string[]).includes(value);
}

export function localeFromPath(pathname: string): Locale {
	const [first] = pathname.split('/').filter(Boolean);
	return first && isLocale(first) ? first : 'en';
}

/**
 * The one address form for a page on the site: the folder with a trailing slash (`/en/classic/349/`).
 * Cloud Storage serves `index.html` at that address directly; without the slash it redirects to `…/index.html`,
 * which gives search engines a second copy of the page. Links to files (`/icons.svg`) and other sites are left alone.
 */
export function pagePath(href: string): string {
	if (!href.startsWith('/') || href.startsWith('//')) return href;
	const [, path = '', rest = ''] = href.match(/^([^?#]*)(.*)$/s) ?? [];
	if (path.endsWith('/') || /\.[a-z0-9]+$/i.test(path)) return href;
	return `${path}/${rest}`;
}

const site = 'https://bible.alpha.org';

/**
 * A link typed into CMS or Studio text, in whatever form it points at this site (`/en/donate`,
 * `https://bible.alpha.org/en/plans/index.html`), as the page's one address. Other links are left alone.
 */
export function siteHref(href: string): string {
	const local = href.startsWith(`${site}/`) || href === site ? href.slice(site.length) || '/' : href;
	if (!local.startsWith('/') || local.startsWith('//')) return href;
	return pagePath(local.replace(/\/index\.html(?=$|[?#])/, '/'));
}

export function localeHref(locale: Locale, href: string): string {
	if (!href.startsWith('/') || href.startsWith('//')) return href;
	if (href === '/') return `/${locale}/`;
	return pagePath(`/${locale}${href}`);
}

export function swapLocale(pathname: string, next: Locale): string {
	const parts = pathname.split('/').filter(Boolean);
	if (parts.length > 0 && isLocale(parts[0])) {
		parts[0] = next;
		return pagePath(`/${parts.join('/')}`);
	}
	return `/${next}/`;
}

export function localized<T>(
	data: Partial<Record<Locale, T>> | undefined,
	locale: Locale,
): T | undefined {
	if (!data) return undefined;
	return data[locale] ?? data.en;
}

export function localePaths() {
	return locales.map((locale) => ({ params: { locale } }));
}

export function legacySlug(value: string): string {
	const slug = value
		.normalize('NFKD')
		.replace(/[\u0300-\u036f]/g, '')
		.replace(/[*+~.()'"!:@]/g, '')
		.toLowerCase()
		.trim()
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-+|-+$/g, '');
	return slug;
}
