export function paragraphs(value: string | null | undefined): string[] {
	return (value ?? '')
		.split(/\n\s*\n/)
		.map((paragraph) => paragraph.trim())
		.filter(Boolean);
}

export function emphasis(value: string): { text: string; italic: boolean }[] {
	return value
		.split(/\*([^*]+)\*/)
		.map((text, index) => ({ text, italic: index % 2 === 1 }))
		.filter((part) => part.text);
}

export function splitClosingQuote(value: string): [string, string] {
	const match = value.match(/^(.*?)([”“»«」』"])$/s);
	return match ? [match[1], match[2]] : [value, ''];
}

/**
 * The API puts stray RTL marks between verse numbers, which reverses ranges like 137:1-9 in Arabic.
 * Drop them and isolate the trailing chapter/verse numbers as left-to-right so they read in order.
 */
export function cleanReference<T extends string | undefined | null>(reference: T): T {
	if (typeof reference !== 'string') return reference;
	const cleaned = reference.replace(/\u200f/g, '');
	if (!/[\u0590-\u08ff]/.test(cleaned)) return cleaned as T;
	return cleaned.replace(/(\d[\d:.,\-–—]*\d|\d)\s*$/, '\u2066$1\u2069') as T;
}
