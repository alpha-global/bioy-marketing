import { existsSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { editionLocales } from '../../src/data/devotions';
import { keyPages, today } from './pages';

for (const { name, path } of keyPages) {
	test(`${name} loads without errors`, async ({ page }) => {
		const errors: string[] = [];
		page.on('pageerror', (error) => errors.push(error.message));
		page.on('console', (message) => {
			if (message.type() === 'error') errors.push(message.text());
		});
		page.on('requestfailed', (request) => {
			// Browsers cancel and re-request video in ranges: that is not a failure.
			if (request.failure()?.errorText === 'net::ERR_ABORTED' && request.resourceType() === 'media') return;
			if (new URL(request.url()).hostname === 'localhost') errors.push(`${request.failure()?.errorText}: ${request.url()}`);
		});

		const response = await page.goto(path);
		expect(response?.status()).toBe(200);
		await expect(page.locator('h1').first()).toBeVisible();
		await expect(page.locator('main')).toHaveCount(1);
		await page.waitForLoadState('networkidle');
		// Third-party embeds (the Zoho form, YouTube) log their own errors; only ours count.
		expect(errors.filter((error) => !/zoho|youtube|google|doubleclick/i.test(error))).toEqual([]);
	});
}

test.describe('links', () => {
	test.skip(({ isMobile }) => isMobile, 'The same links at both sizes');

	test('every link to this site from the key pages works', async ({ page, request }) => {
		const links = new Set<string>();
		for (const { path } of keyPages) {
			await page.goto(path);
			const hrefs = await page.locator('a[href]').evaluateAll((anchors) => anchors.map((anchor) => (anchor as HTMLAnchorElement).href));
			for (const href of hrefs) {
				const url = new URL(href);
				if (url.hostname === 'localhost') links.add(url.pathname);
			}
		}
		const broken: string[] = [];
		for (const link of links) {
			const response = await request.get(link);
			if (response.status() >= 400) broken.push(`${response.status()} ${link}`);
		}
		expect(broken).toEqual([]);
		expect(links.size).toBeGreaterThan(20);
	});
});

// Ported from bnap/marketing tests/e2e/devotions.spec.ts: today's devotion in every edition and language.
test.describe('devotions', () => {
	test.skip(({ isMobile }) => isMobile, 'Checked once');

	for (const [edition, locales] of Object.entries(editionLocales)) {
		for (const locale of locales) {
			test(`${edition} today for ${locale}`, async ({ page }) => {
				const built = existsSync(`dist/${locale}/${edition}/${today}/index.html`);
				test.skip(!built, `The content API has no ${edition} day ${today} in ${locale}`);

				const response = await page.goto(`/${locale}/${edition}/${today}`);
				expect(response?.status()).toBe(200);
				const title = (await page.locator('h1').first().textContent())?.trim();
				expect(title).toBeTruthy();
				await expect(page).toHaveTitle(new RegExp(title!.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
				await expect(page.locator('html')).toHaveAttribute('lang', locale);
				await expect(page.locator('html')).toHaveAttribute('dir', locale === 'ar' ? 'rtl' : 'ltr');
				await expect(page.locator('#introduction')).toBeVisible();
				await expect(page.locator(`a[href="/${locale}/${edition}/${today - 1}"]`).first()).toBeAttached();
			});
		}
	}
});
