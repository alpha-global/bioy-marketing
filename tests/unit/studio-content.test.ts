import { describe, expect, it } from 'vitest';
import type { Block, Chapter, ContentItem } from '../../src/data/content-api';
import { editionLanguages, readingLocale, toDevotionBundle } from '../../src/data/devotions';
import { planSlug } from '../../src/data/plans';
import { contentsEntries, placeBlocks } from '../../src/lib/blocks';

const heading = (text: string): ContentItem => ({ type: 'heading', text });
const text = (body: string): ContentItem => ({ type: 'text', body });
const scripture = (reference: string, passage: string): ContentItem => ({ type: 'scripture', reference, passage });
const block = (name: string, purpose: string, items: ContentItem[]): Block => ({ kind: 'content', name, purpose, items });
const title = (name: string): Block => ({ kind: 'title', name, purpose: 'Introduction', title: name, items: [] });

const classicDay: Chapter = {
	number: 1,
	title: 'Resolutions',
	description: null,
	audioUrl: 'https://audio.bioy.app/1_classic_en.mp3',
	cueMarkers: [{ start: 7.977, title: 'Introduction' }],
	blocks: [
		block('Introduction', 'Introduction', [text('## Introduction\n\nI belonged to a squash club.')]),
		title('Wisdom'),
		block('Wisdom Scripture', 'Scripture', [heading('Bible'), scripture('Psalm 1:1–6', 'Blessed is the one')]),
		block('Wisdom Commentary', 'Commentary', [heading('Commentary'), text('## Delight\n\nIf you are beginning')]),
		block('Wisdom Prayer', 'Prayer', [heading('Prayer'), text('Lord, thank you')]),
		title('New Testament'),
		block('NT Scripture', 'Scripture', [heading('Bible'), scripture('Matthew 1:1–25', 'This is the genealogy')]),
		block('NT Commentary', 'Commentary', [heading('Commentary'), text('# Focus on Jesus')]),
		block('NT Prayer', 'Prayer', [heading('Prayer'), text('Lord, you are with me')]),
		title('Old Testament'),
		block('OT Scripture', 'Scripture', [heading('Bible'), scripture('Genesis 1:1–2:17', 'In the beginning')]),
		block('OT Commentary', 'Commentary', [heading('Commentary'), text('# Enjoy God’s creation')]),
		block('OT Prayer', 'Prayer', [heading('Prayer'), text('Lord, thank you for this universe')]),
		block('Pippa Adds', 'Reflection', [heading('Pippa Adds'), text('In Matthew 1:18–19')]),
		block('VOTD', 'Reflection', [heading('Verse of the day'), scripture('Genesis 1:27', 'So God created humankind')]),
		block('References', 'Unclassified', [text('The Bible with Nicky and Pippa Gumbel')]),
		block('Summary', 'Conclusion', [text('Psalm 1:1–6, Matthew 1:1–25\n\nThe first three words')]),
	],
};

describe('toDevotionBundle', () => {
	const bundle = toDevotionBundle(classicDay);

	it('reads the three readings in order, each with its passage, commentary and prayer', () => {
		expect(bundle.wisdom).toEqual({
			passage: { reference: 'Psalm 1:1–6', verse: 'Blessed is the one' },
			comment: '## Delight\n\nIf you are beginning',
			prayer: 'Lord, thank you',
		});
		expect(bundle.newTestament?.passage?.reference).toBe('Matthew 1:1–25');
		expect(bundle.oldTestament?.prayer).toBe('Lord, thank you for this universe');
	});

	it('drops the introduction’s own heading, which the page draws itself', () => {
		expect(bundle.introduction).toBe('I belonged to a squash club.');
	});

	it('takes Pippa adds and the verse of the day from the Reflection blocks', () => {
		expect(bundle.pippa).toBe('In Matthew 1:18–19');
		expect(bundle.verseOfTheDay).toEqual({ reference: 'Genesis 1:27', verse: 'So God created humankind' });
	});

	it('keeps the title, summary, references, audio and its parts', () => {
		expect(bundle.title).toBe('Resolutions');
		expect(bundle.summary).toBe('Psalm 1:1–6, Matthew 1:1–25\n\nThe first three words');
		expect(bundle.references).toBe('The Bible with Nicky and Pippa Gumbel');
		expect(bundle.audio).toEqual({ url: 'https://audio.bioy.app/1_classic_en.mp3' });
		expect(bundle.audioChapters).toEqual([{ start: 7.977, title: 'Introduction' }]);
	});

	it('has no audio when the chapter has none', () => {
		expect(toDevotionBundle({ ...classicDay, audioUrl: null, cueMarkers: [] }).audio).toBeNull();
	});
});

describe('placeBlocks (plans)', () => {
	const blocks = [
		block('Prayer 1', 'Prayer', [heading('Prayer'), text('Lord, thank you')]),
		block('Psalm 42:6–11', 'Scripture', [heading('Psalm 42:6–11'), scripture('Psalm 42:6–11', 'My soul is downcast')]),
		title('Wisdom'),
		block('Prayer 2', 'Prayer', [heading('Prayer'), text('Lord, help me')]),
		block('Untitled', 'Commentary', [text('No heading here')]),
	];
	const placed = placeBlocks(blocks);

	it('keeps the blocks in the order Studio sends them, whatever their purpose', () => {
		expect(placed.map(({ block }) => block)).toEqual(blocks);
	});

	it('heads each block by its heading item, title, or name', () => {
		expect(placed.map(({ heading }) => heading)).toEqual(['Prayer', 'Psalm 42:6–11', 'Wisdom', 'Prayer', 'Untitled']);
	});

	it('gives every block a unique anchor', () => {
		expect(placed.map(({ anchor }) => anchor)).toEqual(['prayer', 'psalm-42-6-11', 'wisdom', 'prayer-4', 'untitled']);
	});
});

describe('contentsEntries (plans)', () => {
	const nav = (entry: Block): Block => ({ ...entry, inNavigation: true });
	const section = (name: string): Block => nav({ ...title(name), purpose: 'Introduction' });
	const placed = placeBlocks([
		nav(block('Introduction', 'Introduction', [text('## Introduction\n\nI can’t even remember')])),
		section('Wisdom'),
		block('Wisdom Scripture', 'Scripture', [heading('Bible'), scripture('Psalm 42:6–11', 'Why, my soul')]),
		block('Wisdom Prayer', 'Prayer', [heading('Prayer'), text('Lord')]),
		section('New Testament'),
		block('NT Scripture', 'Scripture', [heading('Bible'), scripture('Luke 12:6–8', 'Are not five sparrows')]),
		section('Old Testament'),
		block('References', 'Reference', [text('Bible Daily')]),
	]);
	const entries = contentsEntries(placed, (purpose) => purpose, 'How to Stop Worrying');

	it('labels a section by its own title, not the purpose Studio gives it, with the passage it reads', () => {
		expect(entries.map(({ kind, detail }) => [kind, detail])).toEqual([
			['Introduction', ''],
			['Wisdom', 'Psalm 42:6–11'],
			['New Testament', 'Luke 12:6–8'],
			['Old Testament', ''],
		]);
	});
});

describe('editionLanguages', () => {
	it('carries on in English, without throwing, when Studio cannot be asked', async () => {
		const token = process.env.STUDIO_API_TOKEN;
		delete process.env.STUDIO_API_TOKEN;
		try {
			expect(await editionLanguages('classic')).toEqual({ live: ['en'], fallback: 'en' });
			expect(await readingLocale('de')).toBe('en');
			expect(await readingLocale('en')).toBe('en');
		} finally {
			if (token !== undefined) process.env.STUDIO_API_TOKEN = token;
		}
	});
});

describe('planSlug', () => {
	it('spells out & so Studio titles keep the old plan URLs', () => {
		expect(planSlug('Anxiety & peace')).toBe('anxiety-and-peace');
		expect(planSlug('Life & purpose')).toBe('life-and-purpose');
		expect(planSlug('Made for relationship')).toBe('made-for-relationship');
		expect(planSlug('30 Days in the Bible')).toBe('30-days-in-the-bible');
	});
});
