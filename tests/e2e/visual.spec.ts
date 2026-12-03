import { expect, test } from '@playwright/test';
import { today } from './pages';

// Visual checks, tagged @visual. Screenshots depend on the system's fonts, so these run in
// Playwright's Linux image, locally and in CI: `npm run test:visual` (and `:update` to accept changes).

const pages = [
	{ name: 'home', path: '/en/' },
	{ name: 'home-arabic', path: '/ar/' },
	{ name: 'plans', path: '/en/plans/' },
	{ name: 'themed-plans', path: '/en/plans/themed/' },
	{ name: 'about', path: '/en/about/' },
	{ name: 'support', path: '/en/faqs/' },
	{ name: 'donate', path: '/en/donate/' },
	{ name: 'share', path: '/en/share/' },
	{ name: '30days', path: '/en/30days/' },
];

test.describe('@visual', () => {
	test.beforeEach(async ({ page }) => {
		await page.emulateMedia({ reducedMotion: 'reduce' });
	});

	for (const { name, path } of pages) {
		test(name, async ({ page }) => {
			await page.goto(path);
			await page.evaluate(() => document.fonts.ready);
			await page.waitForLoadState('networkidle');
			await expect(page).toHaveScreenshot(`${name}.png`, {
				fullPage: true,
				// Video frames and third-party embeds change from run to run.
				mask: [page.locator('video'), page.locator('iframe')],
			});
		});
	}

	// The devotion's words change every day, so this checks the audio player that frames them,
	// with its title and times masked and the blur (which shows the text behind) turned off.
	test('audio player', async ({ page }) => {
		await page.goto(`/en/classic/${today}`);
		await page.evaluate(() => document.fonts.ready);
		await page.addStyleTag({ content: 'devotion-audio { backdrop-filter: none !important; background: #e8e7d5 !important; }' });
		await expect(page.locator('devotion-audio')).toHaveScreenshot('audio-player.png', {
			mask: [page.locator('[data-chapter-title]'), page.locator('[data-duration]')],
		});
	});
});
