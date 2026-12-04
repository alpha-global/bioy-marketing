import { describe, expect, it } from 'vitest';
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

	it('leaves out languages an edition never published', () => {
		expect(redirects['/de/youth']).toBeUndefined();
		expect(redirects['/it/express']).toBeUndefined();
		expect(redirects['/es/express/1']).toBeUndefined();
	});

	it('has one landing page plus 366 days for each edition and language', () => {
		const pairs = Object.values(legacyEditionLocales).reduce((sum, locales) => sum + locales.length, 0);
		expect(pairs).toBe(6);
		expect(Object.keys(redirects)).toHaveLength(pairs * (366 + 1));
	});

	it('never points at an Express or Youth URL', () => {
		for (const target of Object.values(redirects)) expect(target).not.toMatch(/\/(express|youth)(\/|$)/);
	});
});
