import { marked } from 'marked';

export function renderMarkdown(value: string | null | undefined): string {
	if (!value?.trim()) return '';
	const parsed = marked.parse(value, { async: false });
	return typeof parsed === 'string' ? parsed : '';
}
