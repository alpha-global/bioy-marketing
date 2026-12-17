import type { MdastPluginDefinition } from 'satteri';
import { siteHref } from '../data/locales';

/** Gives links in Markdown pages (the legal pages) the preferred address, as `renderMarkdown` does for CMS text. */
export const siteLinks: MdastPluginDefinition = {
	name: 'site-links',
	link(node, ctx) {
		const href = siteHref(node.url);
		if (href !== node.url) ctx.setProperty(node, 'url', href);
	},
};
