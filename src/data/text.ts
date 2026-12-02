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
