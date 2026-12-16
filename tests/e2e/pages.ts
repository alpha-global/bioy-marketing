import { existsSync } from 'node:fs';
import { dayOfYear } from '../../src/data/devotions';

export const today = dayOfYear();

// Arabic days are built only once Classic is live in Arabic on Studio.
const arabicDay = existsSync(`build/ar/classic/${today}/index.html`);

export const keyPages = [
	{ name: 'home', path: '/en/' },
	{ name: 'home-arabic', path: '/ar/' },
	{ name: 'plans', path: '/en/plans/' },
	{ name: 'themed-plans', path: '/en/plans/themed/' },
	{ name: 'devotion', path: `/en/classic/${today}/` },
	...(arabicDay ? [{ name: 'devotion-arabic', path: `/ar/classic/${today}/` } as const] : []),
	{ name: 'about', path: '/en/about/' },
	{ name: 'support', path: '/en/faqs/' },
	{ name: 'support-ticket', path: '/en/faqs/ticket/' },
	{ name: 'donate', path: '/en/donate/' },
	{ name: 'share', path: '/en/share/' },
	{ name: '30days', path: '/en/30days/' },
	{ name: 'classic', path: '/en/classic/' },
	{ name: 'privacy', path: '/en/privacy/' },
] as const;
