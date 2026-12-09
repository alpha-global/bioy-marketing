import { getChapters, getManifest, getStories, type Block } from './content-api';
import { editionStoryTitles } from './devotions';
import { legacyEditions } from './legacy-editions';
import type { Locale } from './locales';

// Plans are only published in English for now. Every other locale links to the English chapters.
export const planLocales = ['en'] as const satisfies readonly Locale[];

export interface ThemedPlan {
	id: string;
	slug: string;
	title: string;
	italic: string;
	summary: string;
	href: string;
	image: string | null;
	colors: {
		background: string;
		foreground: string;
	};
}

const palette: ThemedPlan['colors'][] = [
	{ background: '#325d3e', foreground: '#91f5ad' },
	{ background: '#9648f5', foreground: '#fffeee' },
	{ background: '#fba5e4', foreground: '#9d0000' },
];

// 30 Days in the Bible has its own page and section on /plans, so the themed list leaves it out.
const notThemed = new Set(['30-days-in-the-bible']);

// Studio also publishes the yearly editions as Stories. They are devotions, not plans, so the plans list skips them.
const editionTitles = new Set([...Object.values(editionStoryTitles), ...legacyEditions].map((title) => title.toLowerCase()));

export interface PlanChapter {
	number: number;
	title: string;
	passages: string;
	blocks: Block[];
	audio?: { url: string; length?: number } | null;
}

export interface Plan {
	id: number;
	slug: string;
	name: string;
	chapterCount: number;
	description: string;
	coverImageUrl: string | null;
}

export function planSlug(name: string): string {
	return name
		.replace(/&/g, ' and ')
		.toLowerCase()
		.normalize('NFKD')
		.replace(/[\u0300-\u036f]/g, '')
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-+|-+$/g, '');
}

let allPlans: Promise<Plan[]> | undefined;

export function getPlans(): Promise<Plan[]> {
	allPlans ??= (async () => {
		const stories = await getStories('en');
		const plans = stories
			.filter((story) => !editionTitles.has(story.title.trim().toLowerCase()))
			.map((story) => ({
				id: story.id,
				slug: planSlug(story.title),
				name: story.title.trim(),
				chapterCount: story.chapterCount,
				description: story.description?.trim() ?? '',
				coverImageUrl: story.coverImageUrl,
			}));
		console.info(`[plans] ${plans.length} plans: ${plans.map((plan) => plan.slug).join(', ')}`);
		return plans;
	})();
	return allPlans;
}

const chapterCache = new Map<string, Promise<PlanChapter[]>>();

export function getPlanChapters(plan: Plan, locale: Locale = 'en'): Promise<PlanChapter[]> {
	const key = `${plan.slug}/${locale}`;
	if (!chapterCache.has(key)) {
		chapterCache.set(
			key,
			getChapters(plan.id, locale, 1, Math.max(plan.chapterCount, 1)).then((chapters) =>
				chapters
					.filter((chapter) => chapter.title?.trim())
					.map((chapter) => ({
						number: chapter.number,
						title: chapter.title.trim(),
						passages: chapter.description?.trim() ?? '',
						blocks: chapter.blocks ?? [],
						audio: chapter.audioUrl ? { url: chapter.audioUrl } : null,
					})),
			),
		);
	}
	return chapterCache.get(key)!;
}

async function storiesIn(locale: Locale) {
	if (locale === 'en') return new Map<number, { title: string; description: string | null }>();
	try {
		const manifest = await getManifest();
		if (!manifest.locales.some((language) => language.locale === locale)) return new Map();
		return new Map((await getStories(locale)).map((story) => [story.id, story]));
	} catch (error) {
		console.warn(`[plans] could not read ${locale} plans from Studio, so using English: ${String(error)}`);
		return new Map();
	}
}

export async function getThemedPlans(locale: Locale): Promise<ThemedPlan[]> {
	const [plans, translated] = await Promise.all([getPlans(), storiesIn(locale)]);
	return plans
		.filter((plan) => !notThemed.has(plan.slug))
		.map((plan, index) => {
			const story = translated.get(plan.id);
			const name = story?.title.trim() || plan.name;
			const words = name.split(/\s+/);
			return {
				id: plan.slug,
				slug: plan.slug,
				title: words.slice(0, -1).join(' '),
				italic: words.at(-1) ?? name,
				summary: story?.description?.trim() || plan.description,
				href: `/plans/${plan.slug}/1`,
				image: plan.coverImageUrl,
				colors: palette[index % palette.length]!,
			};
		});
}
