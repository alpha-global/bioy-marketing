interface FaqItem {
	title?: string | null;
	category?: string | null;
	shortAnswer?: string | null;
	detailedAnswer?: string | null;
}

export const faqCategories = ['Content', 'App', 'Audio'] as const;

export function faqSlug(title: string): string {
	return title
		.normalize('NFD')
		.replace(/[\u0300-\u036f]/g, '')
		.replace(/[*+~.()'"!:@?？]/g, '')
		.toLowerCase()
		.trim()
		.replace(/[^\p{L}\p{M}\p{N}]+/gu, '-')
		.replace(/^-+|-+$/g, '')
		.normalize('NFC');
}

export function faqSlugs<T extends FaqItem>(items: T[]): { slug: string; item: T }[] {
	const used = new Set<string>();
	return items.map((item, index) => {
		const base = faqSlug(item.title ?? '') || `item-${index + 1}`;
		let slug = base;
		let count = 2;
		while (used.has(slug)) slug = `${base}-${count++}`;
		used.add(slug);
		return { slug, item };
	});
}
