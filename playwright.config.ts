import { defineConfig, devices } from '@playwright/test';

/**
 * Browser tests against the built site (`npm run build` first), served from dist/.
 * Visual checks are tagged @visual. Their screenshots depend on the operating system's
 * fonts, so they run in Playwright's Linux image: `npm run test:visual` (needs Docker).
 */
const port = 4322;

export default defineConfig({
	testDir: './tests/e2e',
	fullyParallel: true,
	forbidOnly: !!process.env.CI,
	retries: process.env.CI ? 2 : 0,
	reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'list',
	use: {
		baseURL: `http://localhost:${port}`,
		trace: 'on-first-retry',
	},
	expect: {
		toHaveScreenshot: { maxDiffPixelRatio: 0.01, animations: 'disabled', caret: 'hide' },
	},
	snapshotPathTemplate: '{testDir}/__screenshots__/{testFilePath}/{arg}-{projectName}{ext}',
	projects: [
		{ name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } } },
		{ name: 'mobile', use: { ...devices['Pixel 7'] } },
	],
	webServer: {
		// Like the storage bucket the site is served from (and runs in the Linux image too).
		command: `node tests/serve.mjs dist ${port}`,
		url: `http://localhost:${port}/en/`,
		reuseExistingServer: !process.env.CI,
	},
});
