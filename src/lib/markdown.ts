import { Marked, marked, type Token } from 'marked';

export function renderMarkdown(value: string | null | undefined): string {
	if (!value?.trim()) return '';
	const parsed = marked.parse(value, { async: false });
	return typeof parsed === 'string' ? parsed : '';
}

// Devotion text sits under the page's h1, the section's h2 and a label's h3,
// so headings inside it start at h4.
const devotionMarked = new Marked({
	walkTokens(token: Token) {
		if (token.type === 'heading') token.depth = Math.min(token.depth + 2, 6);
	},
});

/** Commentary, Pippa adds and references: markdown with headings pushed down two levels. */
export function renderDevotionText(value: string | null | undefined): string {
	if (!value?.trim()) return '';
	return devotionMarked.parse(value.replace(/\r\n/g, '\n'), { async: false }) as string;
}

// Scripture uses two conventions on top of markdown:
// - `12` is a verse number;
// - a line starting with | is a line of poetry (one | per level of indent), ending in a hard break.
// The design sets passages as running prose, so verse numbers stay inline at text size and poetry
// lines flow on as ordinary text.
// Passage headings sit under the "Bible" label's h3, so they are all h4.
const scriptureMarked = new Marked({
	walkTokens(token: Token) {
		if (token.type === 'heading') token.depth = 4;
	},
	renderer: {
		codespan({ text }) {
			return `<span class="verse-number">${text}</span>`;
		},
	},
});

/** Bible passage text as running prose with inline verse numbers. */
export function renderScripture(value: string | null | undefined): string {
	if (!value?.trim()) return '';
	const lines = value
		.replace(/\r\n/g, '\n')
		.split('\n')
		.map((line) => line.replace(/^\|+\s?/, '').trimEnd());
	return scriptureMarked.parse(lines.join('\n'), { async: false }) as string;
}
