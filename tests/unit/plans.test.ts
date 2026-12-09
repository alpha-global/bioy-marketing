import { describe, expect, it, vi } from 'vitest';

vi.mock('../../src/data/content-api', () => ({
	getChapters: vi.fn(),
	getManifest: vi.fn(),
	getStories: vi.fn(async () =>
		['Classic', '30 Days in the Bible', 'Anxiety & peace', 'Youth', 'Express '].map((title, index) => ({
			id: index + 1,
			title,
			description: null,
			coverImageUrl: null,
			chapterCount: 1,
		})),
	),
}));

const { getPlans } = await import('../../src/data/plans');

describe('getPlans', () => {
	it('leaves out the yearly editions Studio sends alongside the plans', async () => {
		const slugs = (await getPlans()).map((plan) => plan.slug);
		expect(slugs).toEqual(['30-days-in-the-bible', 'anxiety-and-peace']);
	});
});
