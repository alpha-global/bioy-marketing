import { createHash } from 'node:crypto';
import { mkdir, readFile, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import type { ImageMetadata } from 'astro';
import peace from '../assets/plans/peace.jpg';
import purpose from '../assets/plans/purpose.jpg';
import relationship from '../assets/plans/relationship.jpg';
import type { Locale } from './locales';

const API = 'https://content.bioy.app/api/v1';
const CACHE_DIR = path.resolve('.cache/plans');
const CACHE_TTL_MS = 24 * 60 * 60 * 1000;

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

const dailyEditionNames = new Set(['classic', 'express', 'youth', '30 days']);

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

export interface PlanReading {
	passage: { reference: string; verse: string };
	comment: string;
}

export interface PlanChapter {
	number: number;
	title: string;
	passages: string;
	introduction: string;
	readings: PlanReading[];
	references: string;
	audio?: { url: string; length?: number } | null;
}

export interface Plan {
	slug: string;
	name: string;
	chapterCount: number;
	description: string;
}

interface StoryResponse {
	stories: { id: number; name: string; chapterType: string; chapterLimit: number; description?: string; chapters?: unknown[] }[];
}

interface ChapterPage {
	data: {
		number: number;
		bundle: {
			title?: string;
			description?: string;
			blocks?: { items?: { kind: string; content?: string; scripture?: { verse?: string; reference?: string } }[] }[];
			devotionAudio?: { url?: string; length?: number } | null;
		};
	}[];
	meta: { last_page: number };
}

export function planSlug(name: string): string {
	return name
		.toLowerCase()
		.normalize('NFKD')
		.replace(/[\u0300-\u036f]/g, '')
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-+|-+$/g, '');
}

async function fetchJson<T>(url: string): Promise<T> {
	const file = path.join(CACHE_DIR, `${createHash('sha1').update(url).digest('hex')}.json`);
	try {
		const info = await stat(file);
		if (Date.now() - info.mtimeMs <= CACHE_TTL_MS) return JSON.parse(await readFile(file, 'utf8')) as T;
	} catch {}

	let lastError: unknown;
	for (let attempt = 1; attempt <= 3; attempt++) {
		try {
			const response = await fetch(url);
			if (!response.ok) throw new Error(`${response.status} ${response.statusText}`);
			const json = (await response.json()) as T;
			await mkdir(CACHE_DIR, { recursive: true });
			await writeFile(file, JSON.stringify(json));
			return json;
		} catch (error) {
			lastError = error;
			await new Promise((resolve) => setTimeout(resolve, attempt * 1000));
		}
	}
	throw new Error(`Content API request failed: ${url}: ${String(lastError)}`);
}

const referencesLabel = /^\*\*\s*references?\s*\*\*\s*/i;

// The CMS often leaves a space inside bold markers ("**Heading **"), which Markdown shows as literal asterisks.
function tidyMarkdown(value: string): string {
	return value.replace(/\*\*([^*\n]+?)\*\*/g, (_, inner: string) => {
		const text = inner.trim();
		if (!text) return inner;
		return `${inner.match(/^\s*/)![0]}**${text}**${inner.match(/\s*$/)![0]}`;
	});
}

type Item = NonNullable<NonNullable<ChapterPage['data'][number]['bundle']['blocks']>[number]['items']>[number];

// A chapter is an introduction, then readings (one or more passages followed by commentary), then a references note.
function structureChapter(blocks: ChapterPage['data'][number]['bundle']['blocks']) {
	const items: Item[] = (blocks ?? []).flatMap((block) => block.items ?? []);
	const text = (item: Item) => tidyMarkdown(item.content?.trim() ?? '');
	let introduction = '';
	let references = '';
	const readings: PlanReading[] = [];
	let passages: { reference: string; verse: string }[] = [];

	items.forEach((item, index) => {
		if (item.kind === 'scripture' && item.scripture?.verse?.trim()) {
			passages.push({ reference: item.scripture.reference?.trim() ?? '', verse: item.scripture.verse.trim() });
		} else if (item.kind === 'text' && text(item)) {
			if (passages.length) {
				readings.push({
					passage: {
						reference: passages.map((passage) => passage.reference).filter(Boolean).join('; '),
						verse: passages.map((passage) => passage.verse).join('\n\n'),
					},
					comment: text(item),
				});
				passages = [];
			} else if (index === items.length - 1 && referencesLabel.test(text(item))) {
				references = text(item).replace(referencesLabel, '');
			} else if (!readings.length && !introduction) {
				introduction = text(item);
			}
		}
	});
	return { introduction, readings, references };
}

let allPlans: Promise<Plan[]> | undefined;

// Every story that is not one of the daily devotion editions is a plan.
export function getPlans(): Promise<Plan[]> {
	allPlans ??= (async () => {
		const { stories } = await fetchJson<StoryResponse>(`${API}/stories`);
		const plans = stories
			.filter((story) => !dailyEditionNames.has(story.name.trim().toLowerCase()))
			.map((story) => ({
				slug: planSlug(story.name),
				name: story.name,
				chapterCount: story.chapters?.length ?? story.chapterLimit,
				description: story.description?.trim() ?? '',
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
			(async () => {
				const base = `${API}/chapter/from/1/to/${Math.max(plan.chapterCount, 1)}?locale=${locale}&story=${plan.slug}`;
				const first = await fetchJson<ChapterPage>(base);
				const rest = await Promise.all(
					Array.from({ length: Math.max(0, first.meta.last_page - 1) }, (_, index) => fetchJson<ChapterPage>(`${base}&page=${index + 2}`)),
				);
				return [first, ...rest]
					.flatMap((page) => page.data)
					.filter((chapter) => chapter.bundle?.title)
					.sort((a, b) => a.number - b.number)
					.map(({ number, bundle }) => ({
						number,
						title: bundle.title!.trim(),
						passages: bundle.description?.trim() ?? '',
						...structureChapter(bundle.blocks),
						audio: bundle.devotionAudio?.url ? { url: bundle.devotionAudio.url, length: bundle.devotionAudio.length } : null,
					}));
			})(),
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
			summary: plan.description || base.summary,
			href: `/plans/${plan.slug}/1`,
		};
		const text = localized?.[plan.slug];
		if (!text) return result;
		const { alt, ...copy } = text;
		return { ...result, ...copy, image: { ...result.image, alt } };
	});
}
