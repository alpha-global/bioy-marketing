import { describe, expect, it } from 'vitest';
import { renderDevotionText, renderScripture } from '../../src/lib/markdown';

const levels = (html: string) => [...html.matchAll(/<h(\d)/g)].map(([, level]) => Number(level));

describe('renderDevotionText', () => {
	it('starts headings one level below the heading the text sits under', () => {
		expect(levels(renderDevotionText('## Trials\n\nText', 2))).toEqual([3]);
		expect(levels(renderDevotionText('## Introduction\n\nText', 1))).toEqual([2]);
		expect(levels(renderDevotionText('## Trials\n\nText', 3))).toEqual([4]);
	});

	it('keeps deeper headings in order below the first level', () => {
		expect(levels(renderDevotionText('# One\n\n### Two\n\n# Three', 2))).toEqual([3, 5, 3]);
	});

	it('never goes past h6', () => {
		expect(levels(renderDevotionText('## A\n\n###### B', 5))).toEqual([6, 6]);
	});
});

describe('renderScripture', () => {
	it('puts every passage heading one level below the heading above it', () => {
		expect(levels(renderScripture('# Psalm 42\n\n`6` Why\n\n### A song', 2))).toEqual([3, 3]);
		expect(levels(renderScripture('# Psalm 42', 3))).toEqual([4]);
	});
});
