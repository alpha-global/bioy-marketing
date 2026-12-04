import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { keyPages } from './pages';

for (const page of keyPages) {
	test(`${page.name} has no WCAG A or AA violations`, async ({ page: browser }) => {
		await browser.emulateMedia({ reducedMotion: 'reduce' });
		await browser.goto(page.path);
		const results = await new AxeBuilder({ page: browser })
			.withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'])
			.exclude('iframe')
			.analyze();
		const summary = results.violations.map((violation) => ({
			rule: violation.id,
			impact: violation.impact,
			help: violation.help,
			targets: violation.nodes.slice(0, 5).map((node) => {
				const contrast = node.any.find((check) => check.id === 'color-contrast')?.data as
					| { fgColor: string; bgColor: string; contrastRatio: number }
					| undefined;
				const where = node.target.join(' ');
				return contrast ? `${where} (${contrast.fgColor} on ${contrast.bgColor}: ${contrast.contrastRatio})` : where;
			}),
		}));
		expect(summary).toEqual([]);
	});
}
