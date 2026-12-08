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
