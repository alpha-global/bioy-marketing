import type { ImageMetadata } from 'astro';
import peace from '../assets/plans/peace.jpg';
import purpose from '../assets/plans/purpose.jpg';
import relationship from '../assets/plans/relationship.jpg';
import { getChapters, getStories, type Block } from './content-api';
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
	image: {
		src: string | ImageMetadata;
		alt: string;
		position?: string;
	};
	colors: {
		background: string;
		foreground: string;
	};
}

type PlanText = Pick<ThemedPlan, 'title' | 'italic' | 'summary'> & { alt: string };

// Translated copy for the placeholder plans, keyed by plan id. Locales not listed fall back to English.
const translations: Partial<Record<Locale, Record<string, PlanText>>> = {
	ar: {
		'made-for-relationship': {
			title: 'خُلقنا لـ',
			italic: 'العلاقات',
			summary: 'ما يقوله الكتاب المقدس عن الصداقة والعائلة والأشخاص الذين يضعهم الله في حياتنا.',
			alt: 'امرأة ترتدي سترة حمراء تضحك وهي تمدّ يدها إلى الثلاجة',
		},
		'anxiety-and-peace': {
			title: 'القلق و',
			italic: 'السلام',
			summary: 'آيات لأيام القلق، والسلام الذي يمنحه الله لنا فيها.',
			alt: 'امرأة مستلقية في السرير تقرأ تطبيق الكتاب المقدس على هاتفها',
		},
	},
};

// Studio also publishes the yearly editions as Stories. They are devotions, not plans, so the plans list skips them.
const editionTitles = new Set([...Object.values(editionStoryTitles), ...legacyEditions].map((title) => title.toLowerCase()));

type PlanStyle = Pick<ThemedPlan, 'title' | 'italic' | 'summary' | 'image' | 'colors'>;

// Art, colours and English copy for plans we have designed for, keyed by slug.
const knownPlans: Record<string, PlanStyle> = {
	'made-for-relationship': {
		title: 'Made for',
		italic: 'relationship',
		summary: 'What the Bible says about friendship, family and the people God puts in our lives.',
		image: { src: relationship, alt: 'A woman in a red jumper laughing as she reaches into the fridge' },
		colors: { background: '#325d3e', foreground: '#91f5ad' },
	},
	'anxiety-and-peace': {
		title: 'Anxiety &',
		italic: 'peace',
		summary: 'Scripture for worried days, and the peace God offers in them.',
		image: { src: peace, alt: 'A woman lying in bed reading the Bible app on her phone', position: '50% 7%' },
		colors: { background: '#9648f5', foreground: '#fffeee' },
	},
};

const defaultStyle = {
	image: { src: purpose, alt: '' },
	colors: { background: '#fba5e4', foreground: '#9d0000' },
};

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

export async function getThemedPlans(locale: Locale): Promise<ThemedPlan[]> {
	const plans = await getPlans();
	const localized = translations[locale];
	return plans.map((plan) => {
		const known = knownPlans[plan.slug];
		const words = plan.name.split(/\s+/);
		const base: PlanStyle = known ?? {
			title: words.slice(0, -1).join(' '),
			italic: words.at(-1) ?? plan.name,
			summary: '',
			...defaultStyle,
		};
		const result: ThemedPlan = {
			id: plan.slug,
			slug: plan.slug,
			...base,
			image: plan.coverImageUrl ? { src: plan.coverImageUrl, alt: '' } : base.image,
			summary: plan.description || base.summary,
			href: `/plans/${plan.slug}/1`,
		};
		const text = localized?.[plan.slug];
		if (!text) return result;
		const { alt, ...copy } = text;
		return { ...result, ...copy, image: plan.coverImageUrl ? result.image : { ...result.image, alt } };
	});
}
