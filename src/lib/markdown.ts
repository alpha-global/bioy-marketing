import { Marked, marked, type Token } from 'marked';

export function renderMarkdown(value: string | null | undefined): string {
	if (!value?.trim()) return '';
	const parsed = marked.parse(value, { async: false });
	return typeof parsed === 'string' ? parsed : '';
}

// The CMS often leaves a space inside bold markers ("**Heading **"), which Markdown shows as literal asterisks.
export function tidyMarkdown(value: string): string {
	return value.replace(/\*\*([^*\n]+?)\*\*/g, (_, inner: string) => {
		const text = inner.trim();
		if (!text) return inner;
		return `${inner.match(/^\s*/)![0]}**${text}**${inner.match(/\s*$/)![0]}`;
	});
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
