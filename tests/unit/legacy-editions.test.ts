import { describe, expect, it } from 'vitest';
import { locales } from '../../src/data/locales';
import { legacyEditions, legacyEditionRedirects } from '../../src/data/legacy-editions';

describe('legacyEditionRedirects', () => {
	const redirects = legacyEditionRedirects();

	it('sends an Express day to the same day in Classic, same language', () => {
		expect(redirects['/ar/express/337']).toBe('/ar/classic/337/');
	});

	it('sends an edition landing page to the Classic landing page', () => {
		expect(redirects['/en/youth']).toBe('/en/classic/');
	});

	it('covers day 1 and day 366 in every language', () => {
		for (const locale of locales) {
			expect(redirects[`/${locale}/youth/1`]).toBe(`/${locale}/classic/1/`);
			expect(redirects[`/${locale}/express/366`]).toBe(`/${locale}/classic/366/`);
		}
	});

	it('sends the landing page to Classic in every language', () => {
		for (const locale of locales) {
			expect(redirects[`/${locale}/express`]).toBe(`/${locale}/classic/`);
			expect(redirects[`/${locale}/youth`]).toBe(`/${locale}/classic/`);
		}
	});

	it('has a landing page plus 366 days for each edition in every language', () => {
		expect(Object.keys(redirects)).toHaveLength(legacyEditions.length * locales.length * 367);
	});

	it('never points at an Express or Youth URL', () => {
		for (const target of Object.values(redirects)) expect(target).not.toMatch(/\/(express|youth)(\/|$)/);
	});
});
