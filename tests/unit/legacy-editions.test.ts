import { describe, expect, it } from 'vitest';
import { locales } from '../../src/data/locales';
import { legacyEditionLocales, legacyEditionRedirects } from '../../src/data/legacy-editions';

describe('legacyEditionRedirects', () => {
	const redirects = legacyEditionRedirects();

	it('sends an Express day to the same day in Classic, same language', () => {
		expect(redirects['/ar/express/337']).toBe('/ar/classic/337');
	});

	it('sends an edition landing page to the Classic landing page', () => {
		expect(redirects['/en/youth']).toBe('/en/classic/');
	});

	it('covers day 1 and day 366 for every language an edition published', () => {
		expect(redirects['/it/youth/1']).toBe('/it/classic/1');
		expect(redirects['/de/express/366']).toBe('/de/classic/366');
	});

	it('sends the landing page to Classic in every language, since the plans page links to it everywhere', () => {
		for (const locale of locales) {
			expect(redirects[`/${locale}/express`]).toBe(`/${locale}/classic/`);
			expect(redirects[`/${locale}/youth`]).toBe(`/${locale}/classic/`);
		}
	});

	it('only redirects days for languages an edition published', () => {
		expect(redirects['/de/youth/1']).toBeUndefined();
		expect(redirects['/it/express/1']).toBeUndefined();
		expect(redirects['/es/express/1']).toBeUndefined();
	});

	it('has a landing page in every language plus 366 days for each language an edition published', () => {
		const pairs = Object.values(legacyEditionLocales).reduce((sum, published) => sum + published.length, 0);
		expect(pairs).toBe(6);
		expect(Object.keys(redirects)).toHaveLength(Object.keys(legacyEditionLocales).length * locales.length + pairs * 366);
	});

	it('never points at an Express or Youth URL', () => {
		for (const target of Object.values(redirects)) expect(target).not.toMatch(/\/(express|youth)(\/|$)/);
	});
});
