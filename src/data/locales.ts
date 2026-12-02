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

export function localeHref(locale: Locale, href: string): string {
	if (!href.startsWith('/') || href.startsWith('//')) return href;
	if (href === '/') return `/${locale}/`;
	return `/${locale}${href}`;
}

export function swapLocale(pathname: string, next: Locale): string {
	const parts = pathname.split('/').filter(Boolean);
	if (parts.length > 0 && isLocale(parts[0])) {
		parts[0] = next;
		const suffix = pathname.endsWith('/') ? '/' : '';
		return `/${parts.join('/')}${suffix}`;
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
