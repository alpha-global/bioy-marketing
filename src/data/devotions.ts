import { blockScripture, blockText, getChapters, getManifest, getStories, type Chapter } from './content-api';
import type { Locale } from './locales';

export const editionLocales = {
	classic: ['en', 'ar', 'de', 'es', 'fr', 'hi', 'id', 'it', 'th', 'vi', 'zh'],
} as const satisfies Record<string, readonly Locale[]>;

export const editionStoryTitles: Record<string, string> = { classic: 'Classic' };

export type Edition = keyof typeof editionLocales;
export const editions = Object.keys(editionLocales) as Edition[];

const API_LEAP_DAY = 366;
const LEAP_DAY = 60;

export function isLeapYear(year: number): boolean {
	return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

export function daysInYear(year: number): number {
	return isLeapYear(year) ? 366 : 365;
}

export function apiDays(from: number, to: number, leap: boolean): { range?: { from: number; to: number }; leapDay: boolean } {
	if (!leap) {
		const last = Math.min(to, 365);
		return { range: from <= last ? { from, to: last } : undefined, leapDay: false };
	}
	const apiFrom = from > LEAP_DAY ? from - 1 : from;
	const apiTo = to >= LEAP_DAY ? to - 1 : to;
	return {
		range: apiFrom <= apiTo ? { from: apiFrom, to: apiTo } : undefined,
		leapDay: from <= LEAP_DAY && to >= LEAP_DAY,
	};
}

export function calendarDay(apiDay: number, leap: boolean): number {
	if (!leap) return apiDay;
	if (apiDay === API_LEAP_DAY) return LEAP_DAY;
	return apiDay >= LEAP_DAY ? apiDay + 1 : apiDay;
}

export interface Passage {
	reference?: string | null;
	verse?: string | null;
}

export interface Reading {
	passage?: Passage | null;
	comment?: string | null;
	prayer?: string | null;
}

export interface AudioChapter {
	start: number;
	title: string;
}

export interface DevotionBundle {
	title?: string | null;
	summary?: string | null;
	introduction?: string | null;
	wisdom?: Reading | null;
	newTestament?: Reading | null;
	oldTestament?: Reading | null;
	pippa?: string | null;
	verseOfTheDay?: { reference?: string | null; verse?: string | null } | null;
	references?: string | null;
	audio?: { url?: string | null; length?: number | null } | null;
	audioChapters?: AudioChapter[] | null;
}

export interface Devotion {
	number: number;
	locale: Locale;
	edition: Edition;
	bundle: DevotionBundle;
}

export function dayOfYear(date = new Date()): number {
	const start = new Date(date.getFullYear(), 0, 0);
	return Math.floor((date.getTime() - start.getTime()) / 86_400_000);
}

export function buildDayRange(
	env: Record<string, string | undefined> = process.env,
	now = new Date(),
): { from: number; to: number } {
	const lastDay = daysInYear(now.getFullYear());
	const start = Number(env.START_DAY);
	const end = Number(env.END_DAY);
	if (Number.isInteger(start) && Number.isInteger(end) && start >= 1 && end >= start) {
		return { from: start, to: Math.min(end, lastDay) };
	}
	if (env.CLEAN_SLATE === 'true' || env.CLEAN_SLATE === '1') return { from: 1, to: lastDay };

	const today = dayOfYear(now);
	return today < 11 ? { from: 1, to: 10 } : { from: today - 5, to: today };
}

const storyIds = new Map<Edition, Promise<number | undefined>>();

function editionStoryId(edition: Edition): Promise<number | undefined> {
	if (!storyIds.has(edition)) {
		const title = editionStoryTitles[edition]!.toLowerCase();
		storyIds.set(edition, getStories('en').then((stories) => stories.find((story) => story.title.trim().toLowerCase() === title)?.id));
	}
	return storyIds.get(edition)!;
}

export async function fetchDevotionRange(edition: Edition, locale: Locale, from: number, to: number): Promise<Devotion[]> {
	const storyId = await editionStoryId(edition);
	if (storyId === undefined) throw new Error(`Studio has no live Story titled "${editionStoryTitles[edition]}" for the ${edition} edition`);
	const chapters = await getChapters(storyId, locale, from, to);
	return chapters
		.filter((chapter) => chapter.title?.trim())
		.map((chapter) => ({ number: chapter.number, locale, edition, bundle: toDevotionBundle(chapter) }));
}

const leadingHeading = /^#{1,6}[^\n]*\n+/;

/**
 * A Studio Chapter as the daily page reads it. The introduction comes first; then each title Block opens a reading
 * (Wisdom, New Testament, Old Testament) made of its Scripture, Commentary and Prayer Blocks; then Reflection Blocks
 * give Pippa adds (text) and the verse of the day (scripture); the Conclusion is the summary and References the
 * references. Heading items are labels the page draws itself.
 */
export function toDevotionBundle(chapter: Chapter): DevotionBundle {
	const bundle: DevotionBundle = {
		title: chapter.title.trim(),
		audio: chapter.audioUrl ? { url: chapter.audioUrl } : null,
		audioChapters: (chapter.cueMarkers ?? []).map(({ start, title }) => ({ start, title: title ?? '' })),
	};
	const readings: Reading[] = [];
	let reading: Reading | undefined;
	for (const block of chapter.blocks) {
		if (block.kind === 'title') {
			reading = {};
			readings.push(reading);
			continue;
		}
		const text = blockText(block) || null;
		const scripture = blockScripture(block);
		switch (block.purpose) {
			case 'Introduction':
				if (!reading && text) bundle.introduction ??= text.replace(leadingHeading, '');
				break;
			case 'Scripture':
				if (reading && scripture) reading.passage = scripture;
				break;
			case 'Commentary':
				if (reading) reading.comment = text;
				break;
			case 'Prayer':
				if (reading) reading.prayer = text;
				break;
			case 'Reflection':
				if (scripture) bundle.verseOfTheDay = scripture;
				else if (text) bundle.pippa = text;
				break;
			case 'Conclusion':
				bundle.summary = text;
				break;
			case 'Reference':
			case 'Unclassified':
				if (text) bundle.references = text;
				break;
		}
	}
	const [wisdom, newTestament, oldTestament] = readings.filter((entry) => entry.passage || entry.comment);
	return { ...bundle, wisdom, newTestament, oldTestament };
}

export interface EditionLanguages {
	live: Locale[];
	fallback: Locale;
}

const languageCache = new Map<Edition, Promise<EditionLanguages>>();

// Never throws: if Studio can't say, the build carries on in English.
export function editionLanguages(edition: Edition = 'classic'): Promise<EditionLanguages> {
	if (!languageCache.has(edition)) {
		languageCache.set(
			edition,
			(async () => {
				try {
					const [manifest, storyId] = await Promise.all([getManifest(), editionStoryId(edition)]);
					const studio = manifest.stories.find((story) => story.id === storyId)?.locales.map(({ locale }) => locale) ?? [];
					const supported: readonly string[] = editionLocales[edition];
					const live = studio.filter((locale): locale is Locale => supported.includes(locale));
					const unsupported = studio.filter((locale) => !supported.includes(locale));
					const base = manifest.locales.find((language) => language.base)?.locale;
					const fallback = live.find((locale) => locale === base) ?? (live.includes('en') ? 'en' : (live[0] ?? 'en'));
					console.info(`[devotions] ${edition} is live in ${live.join(', ') || 'no language'} on Studio`);
					if (unsupported.length) console.warn(`[devotions] ${edition} is also live in ${unsupported.join(', ')}, which the site has no pages for`);
					return { live, fallback };
				} catch (error) {
					console.warn(`[devotions] could not read ${edition}'s languages from Studio, so using English only: ${String(error)}`);
					return { live: ['en'], fallback: 'en' };
				}
			})(),
		);
	}
	return languageCache.get(edition)!;
}

export async function readingLocale(locale: Locale, edition: Edition = 'classic'): Promise<Locale> {
	const { live, fallback } = await editionLanguages(edition);
	return live.includes(locale) ? locale : fallback;
}

let allDevotions: Promise<Devotion[]> | undefined;

// A language that fails is skipped so the others still publish; the build fails only when every language does.
export function getDevotions(): Promise<Devotion[]> {
	allDevotions ??= (async () => {
		const { from, to } = buildDayRange();
		const leap = isLeapYear(new Date().getFullYear());
		const { range, leapDay } = apiDays(from, to, leap);
		const jobs = await Promise.all(
			editions.map(async (edition) =>
				(await editionLanguages(edition)).live.map(async (locale) => {
					try {
						const days = await Promise.all([
							range ? fetchDevotionRange(edition, locale, range.from, range.to) : [],
							leapDay ? fetchDevotionRange(edition, locale, API_LEAP_DAY, API_LEAP_DAY) : [],
						]);
						return days.flat();
					} catch (error) {
						console.warn(`[devotions] skipped ${edition} in ${locale}: ${String(error)}`);
						return undefined;
					}
				}),
			),
		);
		const results = await Promise.all(jobs.flat());
		if (results.length && results.every((result) => result === undefined)) {
			throw new Error('[devotions] no language could be fetched from Studio; see the warnings above');
		}
		const devotions = results
			.flatMap((result) => result ?? [])
			.map((devotion) => ({ ...devotion, number: calendarDay(devotion.number, leap) }));
		console.info(`[devotions] days ${from}–${to}: ${devotions.length} devotions`);
		return devotions;
	})();
	return allDevotions;
}
