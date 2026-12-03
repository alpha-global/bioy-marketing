import { readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { AstroIntegration } from 'astro';
import { calendarDay, editionLocales, editions, fetchDevotionRange, isLeapYear } from '../src/data/devotions';

/**
 * Writes sitemap.xml and robots.txt after the build.
 *
 * The sitemap lists every page the build wrote that search engines should index (not
 * redirects, not noindex pages, not duplicates whose canonical link points elsewhere), plus
 * every devotion day the content API has. Routine builds only render the last few days, but
 * each deploy adds to the bucket, so the older days stay live and belong in the sitemap.
 */
export function seoFiles(): AstroIntegration {
	let site = '';
	return {
		name: 'seo-files',
		hooks: {
			'astro:config:done': ({ config }) => {
				if (!config.site) throw new Error('seo-files needs `site` in astro.config');
				site = config.site.replace(/\/$/, '');
			},
			'astro:build:done': async ({ dir, logger }) => {
				const root = fileURLToPath(dir);
				const pages = await indexablePages(root, site);
				const days = await devotionUrls();
				const urls = [...new Set([...pages, ...days])].sort();

				const body = urls.map((url) => `\t<url><loc>${escapeXml(site + encodeURI(url))}</loc></url>`).join('\n');
				await writeFile(
					path.join(root, 'sitemap.xml'),
					`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`,
				);
				await writeFile(
					path.join(root, 'robots.txt'),
					`User-agent: *\nAllow: /\nDisallow: /admin/\n\nSitemap: ${site}/sitemap.xml\n`,
				);
				logger.info(`sitemap.xml: ${pages.length} pages and ${urls.length - pages.length} more devotion days`);
			},
		},
	};
}

async function htmlFiles(dir: string): Promise<string[]> {
	const entries = await readdir(dir, { withFileTypes: true, recursive: true });
	return entries.filter((entry) => entry.isFile() && entry.name.endsWith('.html')).map((entry) => path.join(entry.parentPath, entry.name));
}

/** Built pages that are not redirects, not noindex, and are their own canonical page. */
async function indexablePages(root: string, site: string): Promise<string[]> {
	const urls: string[] = [];
	for (const file of await htmlFiles(root)) {
		const relative = path.relative(root, file).split(path.sep).join('/');
		if (relative === '404.html' || relative === 'index.html') continue;
		const url = '/' + relative.replace(/(^|\/)index\.html$/, '$1');
		const html = await readFile(file, 'utf8');
		if (/<meta http-equiv="refresh"/i.test(html)) continue;
		if (/<meta name="robots" content="[^"]*noindex/i.test(html)) continue;
		const canonical = html.match(/<link rel="canonical" href="([^"]+)"/i)?.[1];
		if (canonical && canonical !== site + encodeURI(url) && canonical !== site + url) continue;
		urls.push(url);
	}
	return urls;
}

/** Every devotion day the content API has, for every edition and language. */
async function devotionUrls(): Promise<string[]> {
	const leap = isLeapYear(new Date().getFullYear());
	const lists = await Promise.all(
		editions.flatMap((edition) =>
			editionLocales[edition].map(async (locale) => {
				const devotions = await fetchDevotionRange(edition, locale, 1, 366);
				return devotions
					.filter((devotion) => leap || devotion.number <= 365)
					.map((devotion) => `/${locale}/${edition}/${calendarDay(devotion.number, leap)}`);
			}),
		),
	);
	return lists.flat();
}

function escapeXml(value: string): string {
	return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
