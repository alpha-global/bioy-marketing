import type { Block } from '../data/content-api';

export interface PlacedBlock {
	block: Block;
	anchor: string;
	heading: string;
}

function slugify(value: string): string {
	return value
		.toLowerCase()
		.normalize('NFKD')
		.replace(/[̀-ͯ]/g, '')
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-+|-+$/g, '');
}

export function blockHeading(block: Block): string {
	if (block.kind === 'title') return block.title?.trim() || block.name?.trim() || '';
	return block.items?.find((item) => item.type === 'heading' && item.text?.trim())?.text?.trim() || block.name?.trim() || '';
}

/** Blocks in the order Studio sends them, each with a unique anchor for the page's contents list. */
export function placeBlocks(blocks: Block[]): PlacedBlock[] {
	const used = new Set<string>();
	return blocks.map((block, index) => {
		const heading = blockHeading(block);
		let anchor = slugify(heading) || `block-${index + 1}`;
		if (used.has(anchor)) anchor = `${anchor}-${index + 1}`;
		used.add(anchor);
		return { block, anchor, heading };
	});
}

export interface ContentsEntry {
	anchor: string;
	kind: string;
	detail: string;
}

/**
 * The page's contents list: one entry per Block Studio puts in the navigation. A title Block heads a section, so it is
 * labelled by its own title, with the first scripture reference in its section as the detail; any other Block is
 * labelled by its purpose.
 */
export function contentsEntries(placed: PlacedBlock[], purposeLabel: (purpose: string) => string, pageTitle: string): ContentsEntry[] {
	return placed.flatMap(({ block, anchor, heading }, index) => {
		if (!block.inNavigation) return [];
		if (block.kind === 'title') {
			const next = placed.findIndex((entry, at) => at > index && entry.block.kind === 'title');
			const section = placed.slice(index + 1, next === -1 ? undefined : next);
			const reference = section
				.flatMap(({ block: member }) => member.items ?? [])
				.find((item) => item.type === 'scripture' && item.reference?.trim())
				?.reference?.trim();
			return [{ anchor, kind: heading, detail: reference ?? '' }];
		}
		const kind = purposeLabel(block.purpose);
		const detail = heading === pageTitle || heading.toLowerCase() === kind.toLowerCase() ? '' : heading;
		return [{ anchor, kind, detail }];
	});
}
