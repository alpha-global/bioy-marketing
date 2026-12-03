import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { editionLocales } from '../../src/data/devotions';

// Checks the built site in dist/. Run `npm run build` first.

const dist = path.resolve('dist');
const read = (file: string) => readFileSync(path.join(dist, file), 'utf8');

/** The file a static host serves for a URL path, if the build has one. */
function builtFile(url: string): string | undefined {
	const clean = decodeURI(url).replace(/^\//, '').replace(/\/$/, '');
	const candidates = clean ? [`${clean}/index.html`, `${clean}.html`, clean] : ['index.html'];
	return candidates.find((candidate) => existsSync(path.join(dist, candidate)));
}

const legacyUrls = readFileSync(path.resolve('tests/fixtures/legacy-urls.txt'), 'utf8')
	.split('\n')
	.filter((line) => line && !line.startsWith('#'));

describe('old site URLs', () => {
	it.each(legacyUrls)('%s still answers', (url) => {
		const file = builtFile(url);
		expect(file, `${url} has no page or redirect in dist/`).toBeDefined();

		const target = read(file!).match(/<meta http-equiv="refresh" content="\d+;url=([^"]+)"/)?.[1];
		if (target) {
			const [page, anchor] = target.split('#');
			const targetFile = builtFile(page!);
			expect(targetFile, `${url} redirects to ${target}, which is missing`).toBeDefined();
			if (anchor) {
				const id = decodeURIComponent(anchor);
				expect(read(targetFile!), `${url} redirects to #${id}, which isn't on ${page}`).toContain(`id="${id}"`);
			}
		}
	});

	it('still has a devotion route for every edition and language the old site had', () => {
		// From the old sitemap: /{locale}/{edition}/{day} for these pairs.
		const old = ['ar/classic', 'ar/express', 'ar/youth', 'de/classic', 'de/express', 'en/classic', 'en/express', 'en/youth', 'es/classic', 'fr/classic', 'hi/classic', 'id/classic', 'it/classic', 'th/classic', 'vi/classic', 'zh/classic'];
		const now = Object.entries(editionLocales).flatMap(([edition, locales]) => locales.map((locale) => `${locale}/${edition}`));
		expect(now).toEqual(expect.arrayContaining(old));
	});
});

describe('sitemap.xml and robots.txt', () => {
	const sitemap = read('sitemap.xml');
	const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]!);

	it('lists only pages on bible.alpha.org that exist or are devotion days', () => {
		expect(locs.length).toBeGreaterThan(1000);
		for (const loc of locs) {
			const url = new URL(loc);
			expect(url.origin).toBe('https://bible.alpha.org');
			if (/^\/[a-z]{2}\/(classic|express|youth)\/\d+$/.test(url.pathname)) continue;
			expect(builtFile(url.pathname), `${loc} is in the sitemap but not built`).toBeDefined();
		}
	});

	it('leaves out redirects, admin and noindex pages', () => {
		expect(locs.some((loc) => /\/faqs\/(?!ticket\/)[^/]+/.test(loc))).toBe(false); // old question pages
		expect(locs.some((loc) => loc.includes('/support/') || loc.includes('/help/'))).toBe(false);
		expect(locs).toContain('https://bible.alpha.org/en/faqs/');
		expect(locs.some((loc) => loc.includes('/admin'))).toBe(false);
		expect(locs.some((loc) => loc.includes('/foundations'))).toBe(false);
	});

	it('has every language home page and devotion days', () => {
		for (const locale of Object.values(editionLocales).flat()) expect(locs).toContain(`https://bible.alpha.org/${locale}/`);
		expect(locs).toContain('https://bible.alpha.org/en/classic/1');
	});

	it('points robots.txt at the sitemap', () => {
		const robots = read('robots.txt');
		expect(robots).toContain('Sitemap: https://bible.alpha.org/sitemap.xml');
		expect(robots).toMatch(/Disallow: \/admin\//);
	});
});

describe('page metadata', () => {
	const pages = ['en/index.html', 'ar/index.html', 'de/plans/index.html', 'en/about/index.html', 'en/faqs/index.html'];

	it.each(pages)('%s has a title, description, canonical and language links', (file) => {
		const html = read(file);
		const url = `https://bible.alpha.org/${file.replace(/index\.html$/, '')}`;
		expect(html).toMatch(/<title>[^<]+\| Bible Daily From Alpha<\/title>|<title>Bible Daily From Alpha<\/title>/);
		expect(html).toMatch(/<meta name="description" content="[^"]{30,}"/);
		expect(html).toContain(`<link rel="canonical" href="${url}"`);
		expect(html).toContain('hreflang="x-default"');
		expect(html.match(/rel="alternate" hreflang="[a-z]{2}"/g)?.length).toBe(11);
		expect(html).toMatch(/<meta property="og:image" content="https:\/\/bible\.alpha\.org\/_astro\/[^"]+\.jpg"/);
	});

	it('points a legal page at its canonical address', () => {
		const html = read('de/datenschutzerklarung-privacy-policy/index.html');
		expect(html).toContain('<link rel="canonical" href="https://bible.alpha.org/de/privacy/"');
	});

	it('keeps the 404 and design pages out of search', () => {
		expect(read('404.html')).toContain('<meta name="robots" content="noindex"');
		expect(read('foundations/index.html')).toMatch(/<meta name="robots" content="noindex/);
	});
});
