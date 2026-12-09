import { createHash } from 'node:crypto';
import { mkdir, readFile, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';

const DEFAULT_API = 'https://studio.startjourneys.io/api/v1';
const CACHE_DIR = path.resolve('.cache/studio');
const CACHE_TTL_MS = 24 * 60 * 60 * 1000;
const CONCURRENCY = 6;

export interface ContentItem {
	type: 'heading' | 'text' | 'scripture' | 'image' | 'video';
	text?: string | null;
	alignment?: 'left' | 'center' | 'right';
	body?: string | null;
	reference?: string | null;
	passage?: string | null;
	url?: string | null;
	width?: number;
	height?: number;
}

export interface Block {
	id?: string;
	kind: 'content' | 'title';
	name: string | null;
	purpose: string;
	inNavigation?: boolean;
	title?: string | null;
	subtitle?: string | null;
	coverImageUrl?: string | null;
	coverImageWidth?: number;
	coverImageHeight?: number;
	items?: ContentItem[];
}

export interface Chapter {
	number: number;
	title: string;
	description: string | null;
	audioUrl: string | null;
	cueMarkers: { start: number; title: string | null }[];
	blocks: Block[];
}

export interface Story {
	id: number;
	title: string;
	description: string | null;
	coverImageUrl: string | null;
	chapterCount: number;
}

interface StoriesResponse {
	data: { locale: string; stories: Story[] };
}

interface ChapterPage {
	data: Chapter[];
	metadata: { lastPage: number };
}

function settings() {
	const token = process.env.STUDIO_API_TOKEN?.trim();
	if (!token) {
		throw new Error(
			'STUDIO_API_TOKEN is not set. Locally, mount .env from the 1Password Environment "BDA Studio API" (see .env.example); in CI, set it from the secret store.',
		);
	}
	return { api: (process.env.STUDIO_API_URL?.trim() || DEFAULT_API).replace(/\/$/, ''), token };
}

let active = 0;
const waiting: (() => void)[] = [];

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

class NotFound extends Error {}
class Unauthorized extends Error {}

// Studio answers 404 for content that is not live, so that comes back as undefined.
async function getJson<T>(pathAndQuery: string): Promise<T | undefined> {
	const { api, token } = settings();
	const url = `${api}${pathAndQuery}`;
	const file = path.join(CACHE_DIR, `${createHash('sha1').update(url).digest('hex')}.json`);
	try {
		const info = await stat(file);
		if (Date.now() - info.mtimeMs <= CACHE_TTL_MS) return JSON.parse(await readFile(file, 'utf8')) as T;
	} catch {}

	let lastError: unknown;
	for (let attempt = 1; attempt <= 3; attempt++) {
		try {
			const response = await limited(() => fetch(url, { headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' } }));
			if (response.status === 404) throw new NotFound();
			if (response.status === 401) throw new Unauthorized(`Studio refused STUDIO_API_TOKEN (401): it is wrong, rotated, or its account is closed. ${url}`);
			if (!response.ok) throw new Error(`${response.status} ${response.statusText}`);
			const json = (await response.json()) as T;
			await mkdir(CACHE_DIR, { recursive: true });
			await writeFile(file, JSON.stringify(json));
			return json;
		} catch (error) {
			if (error instanceof NotFound) return undefined;
			if (error instanceof Unauthorized) throw error;
			lastError = error;
			await new Promise((resolve) => setTimeout(resolve, attempt * 1000));
		}
	}
	throw new Error(`Content API request failed: ${url}: ${String(lastError)}`);
}

export interface Manifest {
	locales: { locale: string; englishName: string; direction: 'ltr' | 'rtl'; base: boolean }[];
	stories: { id: number; locales: { locale: string; releaseId: number }[] }[];
}

let manifest: Promise<Manifest> | undefined;

export function getManifest(): Promise<Manifest> {
	manifest ??= getJson<{ data: Manifest }>('/manifest').then((response) => {
		if (!response) throw new Error('Studio answered /manifest with 404');
		return response.data;
	});
	return manifest;
}

const storyLists = new Map<string, Promise<Story[]>>();

export function getStories(locale: string): Promise<Story[]> {
	if (!storyLists.has(locale)) {
		storyLists.set(
			locale,
			getJson<StoriesResponse>(`/stories?locale=${encodeURIComponent(locale)}`).then((response) => response?.data.stories ?? []),
		);
	}
	return storyLists.get(locale)!;
}

export async function getChapters(storyId: number, locale: string, from: number, to: number): Promise<Chapter[]> {
	const base = `/stories/${storyId}/chapters?from=${from}&to=${to}&locale=${encodeURIComponent(locale)}`;
	const first = await getJson<ChapterPage>(base);
	if (!first) return [];
	const rest = await Promise.all(
		Array.from({ length: Math.max(0, first.metadata.lastPage - 1) }, (_, index) => getJson<ChapterPage>(`${base}&page=${index + 2}`)),
	);
	return [first, ...rest].flatMap((page) => page?.data ?? []).sort((a, b) => a.number - b.number);
}

export function blockText(block: Block): string {
	return (block.items ?? [])
		.filter((item) => item.type === 'text')
		.map((item) => item.body?.trim() ?? '')
		.filter(Boolean)
		.join('\n\n');
}

export function blockScripture(block: Block): { reference: string; verse: string } | undefined {
	const item = block.items?.find((entry) => entry.type === 'scripture' && entry.passage?.trim());
	return item ? { reference: item.reference?.trim() ?? '', verse: item.passage!.trim() } : undefined;
}
