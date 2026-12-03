import { getEntry } from 'astro:content';
import { localeHref, localized, type Locale } from './locales';

export const primaryNav = [
	{ href: '/', key: 'home' },
	{ href: '/reading', key: 'reading' },
	{ href: '/plans', key: 'plans' },
	{ href: '/about', key: 'about' },
	// The FAQs page is labelled Support in the menus.
	{ href: '/faqs', key: 'support' },
	{ href: '/share', key: 'share' },
	{ href: '/donate', key: 'donate' },
] as const;

export const footerColumns = [primaryNav.slice(0, 4), primaryNav.slice(4)] as const;

export const legalLinks = [
	{ href: '/privacy', key: 'privacy' },
	{ href: '/terms', key: 'terms' },
] as const;

const englishLabels = {
	home: 'Home',
	reading: 'Today’s reading',
	plans: 'Reading Plans',
	about: 'About',
	support: 'Support',
	share: 'Share',
	donate: 'Donate',
	downloadApp: 'Download the app',
	downloadNow: 'Download now',
	download: 'Download',
	menu: 'Menu',
	close: 'Close',
	privacy: 'Privacy Policy',
	terms: 'Terms and Conditions',
};

export type NavigationLabels = typeof englishLabels;

export async function navigationLabels(locale: Locale): Promise<NavigationLabels> {
	const entry = await getEntry('navigation', 'index');
	const english = entry?.data.en ?? {};
	const own = localized(entry?.data, locale) ?? {};
	const labels = { ...englishLabels };
	for (const key of Object.keys(labels) as (keyof NavigationLabels)[]) {
		const value = own[key] ?? english[key];
		if (typeof value === 'string' && value.trim()) labels[key] = value;
	}
	return labels;
}

export const bibleSocietyCitation = {
	label: 'American Bible Society: State of the Bible 2025',
	href: 'https://www.americanbible.org/wp-content/uploads/2025/07/SOTB-2025-07-Final.pdf',
} as const;

/** The app's store pages. Same listing as the old Bible in One Year site (bnap/marketing globals.stores). */
export const appStores = {
	ios: 'https://apps.apple.com/app/id504133402',
	android: 'https://play.google.com/store/apps/details?id=com.multipie.bibleinoneyear',
} as const;

/**
 * Where "Download the app" points before any script runs: the homepage's download band,
 * which shows both store badges. On phones, a script in Layout.astro swaps it for the
 * phone's own store.
 */
export function appDownloadHref(locale: Locale): string {
	return `${localeHref(locale, '/')}#download`;
}
