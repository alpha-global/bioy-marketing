import { describe, expect, it, vi } from 'vitest';

const story = (id: number, title: string, description: string | null = null, coverImageUrl: string | null = `https://media/${id}.jpg`) => ({
	id,
	title,
	description,
	coverImageUrl,
	chapterCount: 1,
});

const english = [
	story(1, 'Classic'),
	story(2, '30 Days in the Bible'),
	story(3, 'Anxiety & peace'),
	story(4, 'Youth'),
	story(5, 'Express '),
	story(6, 'Relationships & belonging', 'Made for connection.'),
	story(7, 'Life & purpose', 'Made on purpose.', null),
	story(8, 'Hope in waiting', 'Waiting well.'),
];

vi.mock('../../src/data/content-api', () => ({
	getChapters: vi.fn(),
	getManifest: vi.fn(async () => ({ locales: [{ locale: 'en' }, { locale: 'ar' }], stories: [] })),
	getStories: vi.fn(async (locale: string) => (locale === 'ar' ? [story(6, 'العلاقات والانتماء', 'خُلقنا للتواصل.')] : english)),
}));

const { getPlans, getThemedPlans } = await import('../../src/data/plans');

describe('getPlans', () => {
	it('leaves out the yearly editions Studio sends alongside the plans', async () => {
		const slugs = (await getPlans()).map((plan) => plan.slug);
		expect(slugs).toEqual(['30-days-in-the-bible', 'anxiety-and-peace', 'relationships-and-belonging', 'life-and-purpose', 'hope-in-waiting']);
	});
});

describe('getThemedPlans', () => {
	it('lists every Studio plan but 30 Days, which has its own section', async () => {
		const slugs = (await getThemedPlans('en')).map((plan) => plan.slug);
		expect(slugs).toEqual(['anxiety-and-peace', 'relationships-and-belonging', 'life-and-purpose', 'hope-in-waiting']);
	});

	it('gives plans the palette in turn, starting again after the last colour', async () => {
		const backgrounds = (await getThemedPlans('en')).map((plan) => plan.colors.background);
		expect(backgrounds).toEqual(['#325d3e', '#9648f5', '#fba5e4', '#325d3e']);
	});

	it('sets the last word of the title in italic', async () => {
		const [plan] = await getThemedPlans('en');
		expect([plan!.title, plan!.italic]).toEqual(['Anxiety &', 'peace']);
	});

	it('takes the summary and cover from Studio, empty or null when Studio has none', async () => {
		const plans = await getThemedPlans('en');
		expect(plans.map((plan) => plan.summary)).toEqual(['', 'Made for connection.', 'Made on purpose.', 'Waiting well.']);
		expect(plans.map((plan) => plan.image)).toEqual(['https://media/3.jpg', 'https://media/6.jpg', null, 'https://media/8.jpg']);
	});

	it('uses the Studio translation where one is live, and English where not', async () => {
		const plans = await getThemedPlans('ar');
		expect(plans[1]).toMatchObject({ title: 'العلاقات', italic: 'والانتماء', summary: 'خُلقنا للتواصل.' });
		expect(plans[0]).toMatchObject({ title: 'Anxiety &', italic: 'peace' });
	});

	it('uses English for a language Studio does not have', async () => {
		const plans = await getThemedPlans('fr');
		expect(plans[1]).toMatchObject({ title: 'Relationships &', italic: 'belonging' });
	});
});
