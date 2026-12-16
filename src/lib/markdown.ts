import { Marked, marked, type MarkedExtension, type Tokens } from 'marked';
import { siteHref } from '../data/locales';

const siteLinks: MarkedExtension = {
	walkTokens(token) {
		if (token.type === 'link') token.href = siteHref(token.href);
	},
};

marked.use(siteLinks);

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

/**
 * Headings in the text start one level below the heading the text sits under (`parent`), keeping their order
 * among themselves, so the page's outline never skips a level.
 */
function parseUnder(parser: Marked, value: string, parent: number, flatten = false): string {
	const tokens = parser.lexer(value);
	const headings: Tokens.Heading[] = [];
	parser.walkTokens(tokens, (token) => {
		if (token.type === 'heading') headings.push(token as Tokens.Heading);
		// lexer + parser skip the extension's walkTokens, so links are fixed here.
		if (token.type === 'link') token.href = siteHref(token.href);
	});
	const top = Math.min(...headings.map((heading) => heading.depth));
	for (const heading of headings) heading.depth = Math.min(flatten ? parent + 1 : parent + 1 + heading.depth - top, 6);
	return parser.parser(tokens);
}

const devotionMarked = new Marked();

export function renderDevotionText(value: string | null | undefined, parent = 2): string {
	if (!value?.trim()) return '';
	return parseUnder(devotionMarked, value.replace(/\r\n/g, '\n'), parent);
}

const scriptureMarked = new Marked({
	renderer: {
		codespan({ text }) {
			return `<span class="verse-number">${text}</span>`;
		},
	},
});

export function renderScripture(value: string | null | undefined, parent = 2): string {
	if (!value?.trim()) return '';
	const lines = value
		.replace(/\r\n/g, '\n')
		.split('\n')
		.map((line) => line.replace(/^\|+\s?/, '').trimEnd());
	return parseUnder(scriptureMarked, lines.join('\n'), parent, true);
}
