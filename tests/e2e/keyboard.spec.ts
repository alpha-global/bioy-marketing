import { expect, test } from '@playwright/test';

test.describe('mobile menu', () => {
	test.skip(({ isMobile }) => !isMobile, 'The menu button shows on phones');

	test('opens, keeps focus inside, and closes with Escape', async ({ page }) => {
		await page.goto('/en/');
		const open = page.locator('[data-menu-open]:visible');
		await open.focus();
		await page.keyboard.press('Enter');

		const menu = page.getByRole('dialog');
		await expect(menu).toBeVisible();
		await expect(open).toHaveAttribute('aria-expanded', 'true');
		await expect(page.locator('[data-menu-close]:visible')).toBeFocused();

		// Tab through more stops than the menu has: focus must never reach the page behind it.
		for (let step = 0; step < 15; step++) {
			await page.keyboard.press('Tab');
			const inMenu = await page.evaluate(() => {
				const active = document.activeElement;
				return !active || active === document.body || !!active.closest('[data-menu]');
			});
			expect(inMenu, `Tab ${step + 1} left the menu`).toBe(true);
		}

		await page.keyboard.press('Escape');
		await expect(menu).toBeHidden();
		await expect(open).toBeFocused();
		await expect(open).toHaveAttribute('aria-expanded', 'false');
		await expect(page.locator('main')).not.toHaveAttribute('inert');
	});
});

test.describe('desktop', () => {
	test.skip(({ isMobile }) => isMobile, 'Desktop layout');

	test('header links are reachable with Tab and show focus', async ({ page }) => {
		await page.goto('/en/about/');
		const nav = page.getByRole('navigation', { name: 'Primary' });
		await expect(nav.getByRole('link').first()).toBeVisible();
		for (let step = 0; step < 12; step++) {
			await page.keyboard.press('Tab');
			if (await nav.evaluate((element) => element.contains(document.activeElement))) break;
		}
		const focused = page.locator(':focus');
		await expect(focused).toBeVisible();
		const outline = await focused.evaluate((element) => getComputedStyle(element).outlineStyle);
		expect(outline).not.toBe('none');
	});

	test('the photo gallery grows a photo with Enter and Space', async ({ page }) => {
		await page.goto('/en/');
		const photo = page.locator('[data-gallery-item]').nth(1);
		await photo.focus();
		const before = await photo.boundingBox();
		await page.keyboard.press('Enter');
		await expect(photo).toHaveAttribute('aria-pressed', 'true');
		await expect.poll(async () => (await photo.boundingBox())!.height).toBeGreaterThan(before!.height);
		await page.keyboard.press('Space');
		await expect(photo).toHaveAttribute('aria-pressed', 'false');
	});

	test('the reading plans carousel opens the card that has focus', async ({ page }) => {
		await page.goto('/en/plans/');
		const cards = page.locator('.edition');
		await expect(cards).toHaveCount(3);
		await cards.nth(0).locator('a').first().focus();
		await expect.poll(async () => (await cards.nth(0).boundingBox())!.width).toBeCloseTo(267, 0);
		await expect.poll(async () => (await cards.nth(2).boundingBox())!.width).toBeCloseTo(208, 0);
	});
});

test('the support questions open and close from the keyboard', async ({ page }) => {
	await page.goto('/en/faqs/');
	const question = page.locator('details[data-faq]').first();
	const summary = question.locator('summary');
	await summary.focus();
	await expect(summary).toBeFocused();
	await page.keyboard.press('Enter');
	await expect(question).toHaveAttribute('open', '');
	await page.keyboard.press('Space');
	await expect(question).not.toHaveAttribute('open', '');
});

test('the language switcher works from the keyboard', async ({ page, isMobile }) => {
	await page.goto('/en/about/');
	const switcher = page.locator(`[data-header-group="${isMobile ? 'compact' : 'wide'}"] details`);
	await switcher.locator('summary').focus();
	await page.keyboard.press('Enter');
	await expect(switcher).toHaveAttribute('open', '');
	const deutsch = switcher.getByRole('link', { name: 'Deutsch' });
	await deutsch.focus();
	await page.keyboard.press('Enter');
	await expect(page).toHaveURL(/\/de\/about\/$/);
});
