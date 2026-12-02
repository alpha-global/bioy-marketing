export const primaryNav = [
	{ href: '/', label: 'Home' },
	{ href: '/reading', label: 'Today’s reading' },
	{ href: '/plans', label: 'Reading Plans' },
	{ href: '/about', label: 'About' },
	{ href: '/support', label: 'Support' },
	{ href: '/share', label: 'Share' },
	{ href: '/donate', label: 'Donate' },
] as const;

export const footerColumns = [primaryNav.slice(0, 4), primaryNav.slice(4)] as const;

export const legalLinks = [
	{ href: '/privacy', label: 'Privacy Policy' },
	{ href: '/terms', label: 'Terms and Conditions' },
] as const;

export const bibleSocietyCitation = {
	label: 'American Bible Society: State of the Bible 2025',
	href: 'https://www.americanbible.org/wp-content/uploads/2025/07/SOTB-2025-07-Final.pdf',
} as const;

export const appDownloadHref = '#download';
