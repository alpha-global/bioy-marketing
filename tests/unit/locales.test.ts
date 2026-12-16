import { describe, expect, it } from 'vitest';
import { localeHref, locales, pagePath, swapLocale } from '../../src/data/locales';

describe('pagePath', () => {
	it('adds the trailing slash to a page address', () => {
		expect(pagePath('/en/classic/349')).toBe('/en/classic/349/');
		expect(pagePath('/en/faqs')).toBe('/en/faqs/');
	});

	it('keeps the query and anchor after the slash', () => {
		expect(pagePath('/en/faqs#ticket')).toBe('/en/faqs/#ticket');
		expect(pagePath('/en/donate?amount=10')).toBe('/en/donate/?amount=10');
	});

	it('leaves preferred addresses, files, anchors and other sites alone', () => {
		for (const href of ['/en/classic/349/', '/', '/icons.svg', '/sitemap.xml', '#top', 'mailto:a@b.c', 'https://alpha.org/x', '//cdn.example/x']) {
			expect(pagePath(href)).toBe(href);
		}
	});
});

describe('localeHref', () => {
	it('gives the preferred address in every language', () => {
		for (const locale of locales) {
			expect(localeHref(locale, '/')).toBe(`/${locale}/`);
			expect(localeHref(locale, '/plans')).toBe(`/${locale}/plans/`);
			expect(localeHref(locale, '/faqs/ticket/')).toBe(`/${locale}/faqs/ticket/`);
		}
	});
});

describe('swapLocale', () => {
	it('keeps the page and gives the preferred address', () => {
		expect(swapLocale('/en/classic/349', 'de')).toBe('/de/classic/349/');
		expect(swapLocale('/en/classic/349/', 'zh')).toBe('/zh/classic/349/');
		expect(swapLocale('/', 'fr')).toBe('/fr/');
	});
});
