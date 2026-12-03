import { dayOfYear } from '../../src/data/devotions';

/** Today's day number, which every build includes. */
export const today = dayOfYear();

/** The pages every check covers: each kind of page, plus Arabic for right-to-left. */
export const keyPages = [
	{ name: 'home', path: '/en/' },
	{ name: 'home-arabic', path: '/ar/' },
	{ name: 'plans', path: '/en/plans/' },
	{ name: 'themed-plans', path: '/en/plans/themed/' },
	{ name: 'devotion', path: `/en/classic/${today}` },
	{ name: 'devotion-arabic', path: `/ar/classic/${today}` },
	{ name: 'about', path: '/en/about/' },
	{ name: 'support', path: '/en/faqs/' },
	{ name: 'support-ticket', path: '/en/faqs/ticket/' },
	{ name: 'donate', path: '/en/donate/' },
	{ name: 'share', path: '/en/share/' },
	{ name: '30days', path: '/en/30days/' },
	{ name: 'classic', path: '/en/classic/' },
	{ name: 'privacy', path: '/en/privacy/' },
] as const;
