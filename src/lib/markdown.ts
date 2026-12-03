import { Marked, marked, type Token } from 'marked';

export function renderMarkdown(value: string | null | undefined): string {
	if (!value?.trim()) return '';
	const parsed = marked.parse(value, { async: false });
	return typeof parsed === 'string' ? parsed : '';
}

const devotionMarked = new Marked({
	walkTokens(token: Token) {
		if (token.type === 'heading') token.depth = Math.min(token.depth + 2, 6);
	},
});

export function renderDevotionText(value: string | null | undefined): string {
	if (!value?.trim()) return '';
	return devotionMarked.parse(value.replace(/\r\n/g, '\n'), { async: false }) as string;
}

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

export function renderScripture(value: string | null | undefined): string {
	if (!value?.trim()) return '';
	const lines = value
		.replace(/\r\n/g, '\n')
		.split('\n')
		.map((line) => line.replace(/^\|+\s?/, '').trimEnd());
	return scriptureMarked.parse(lines.join('\n'), { async: false }) as string;
}
