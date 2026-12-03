import { createHash } from 'node:crypto';
import { mkdir, readFile, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import type { Locale } from './locales';

const API = 'https://content.bioy.app/api/v1';
const CACHE_DIR = path.resolve('.cache/devotions');
const CACHE_TTL_MS = 24 * 60 * 60 * 1000;
const CONCURRENCY = 6;

/** Editions and the languages the content API serves each one in. */
export const editionLocales = {
	classic: ['en', 'ar', 'de', 'es', 'fr', 'hi', 'id', 'it', 'th', 'vi', 'zh'],
	express: ['en', 'ar', 'de'],
	youth: ['en', 'ar', 'it'],
} as const satisfies Record<string, readonly Locale[]>;

export type Edition = keyof typeof editionLocales;
export const editions = Object.keys(editionLocales) as Edition[];

/** The most days any edition has (a leap year). */
export const LAST_DAY = 366;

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

interface ChapterPage {
	data: { number: number; bundle: DevotionBundle }[];
	meta: { next_page_url: string | null; last_page: number };
}

/** Day of the year, 1 to 366, for the given date in its local time zone. */
export function dayOfYear(date = new Date()): number {
	const start = new Date(date.getFullYear(), 0, 0);
	return Math.floor((date.getTime() - start.getTime()) / 86_400_000);
}

/**
 * The days to build.
 * - Default: the five days before today and today (days 1 to 10 early in January),
 *   so routine builds stay fast.
 * - CLEAN_SLATE=true: every day.
 * - START_DAY and END_DAY: that range, inclusive. Wins over both.
 */
export function buildDayRange(env: Record<string, string | undefined> = process.env): { from: number; to: number } {
	const start = Number(env.START_DAY);
	const end = Number(env.END_DAY);
	if (Number.isInteger(start) && Number.isInteger(end) && start >= 1 && end >= start) {
		return { from: start, to: Math.min(end, LAST_DAY) };
	}
	if (env.CLEAN_SLATE === 'true' || env.CLEAN_SLATE === '1') return { from: 1, to: LAST_DAY };

	const today = dayOfYear();
	return today < 11 ? { from: 1, to: 10 } : { from: today - 5, to: today };
}

let active = 0;
const waiting: (() => void)[] = [];

/** Run a network call with at most CONCURRENCY in flight across the whole build. */
async function limited<T>(task: () => Promise<T>): Promise<T> {
	if (active >= CONCURRENCY) await new Promise<void>((resolve) => waiting.push(resolve));
	active++;
	try {
		return await task();
	} finally {
		active--;
		waiting.shift()?.();
	}
}

async function readCache(key: string): Promise<ChapterPage | undefined> {
	const file = path.join(CACHE_DIR, `${key}.json`);
	try {
		const info = await stat(file);
		if (Date.now() - info.mtimeMs > CACHE_TTL_MS) return undefined;
		return JSON.parse(await readFile(file, 'utf8')) as ChapterPage;
	} catch {
		return undefined;
	}
}

async function writeCache(key: string, page: ChapterPage): Promise<void> {
	await mkdir(CACHE_DIR, { recursive: true });
	await writeFile(path.join(CACHE_DIR, `${key}.json`), JSON.stringify(page));
}

/** One page of chapters, from the disk cache when it is under a day old. */
async function fetchPage(url: string): Promise<ChapterPage> {
	const key = createHash('sha1').update(url).digest('hex');
	const cached = await readCache(key);
	if (cached) return cached;

	let lastError: unknown;
	for (let attempt = 1; attempt <= 3; attempt++) {
		try {
			const response = await limited(() => fetch(url));
			if (!response.ok) throw new Error(`${response.status} ${response.statusText}`);
			const page = (await response.json()) as ChapterPage;
			await writeCache(key, page);
			return page;
		} catch (error) {
			lastError = error;
			await new Promise((resolve) => setTimeout(resolve, attempt * 1000));
		}
	}
	throw new Error(`Content API request failed: ${url}: ${String(lastError)}`);
}

/** Every chapter of an edition in a language between two days, following the API's pages. */
export async function fetchDevotionRange(edition: Edition, locale: Locale, from: number, to: number): Promise<Devotion[]> {
	const base = `${API}/chapter/from/${from}/to/${to}?locale=${locale}&story=${edition}`;
	const first = await fetchPage(base);
	const rest = await Promise.all(
		Array.from({ length: Math.max(0, first.meta.last_page - 1) }, (_, index) => fetchPage(`${base}&page=${index + 2}`)),
	);

	return [first, ...rest]
		.flatMap((page) => page.data)
		.filter((chapter) => chapter.bundle?.title)
		.map((chapter) => ({ number: chapter.number, locale, edition, bundle: chapter.bundle }));
}

let allDevotions: Promise<Devotion[]> | undefined;

/** Every devotion in the build's day range, for every edition and language. Fetched once per build. */
export function getDevotions(): Promise<Devotion[]> {
	allDevotions ??= (async () => {
		const { from, to } = buildDayRange();
		const requests = editions.flatMap((edition) =>
			editionLocales[edition].map((locale) => fetchDevotionRange(edition, locale, from, to)),
		);
		const devotions = (await Promise.all(requests)).flat();
		console.info(`[devotions] days ${from}–${to}: ${devotions.length} devotions`);
		return devotions;
	})();
	return allDevotions;
}
