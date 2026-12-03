// Shared type styles for the devotion page, from the "Devotion view" frames.

/** BIBLE, COMMENTARY, PRAYER: red Oswald labels. */
export const label =
	'font-oswald text-[15px] font-bold uppercase leading-5 tracking-[-0.01em] text-red lg:text-[38px] lg:leading-9 lg:tracking-[-0.08em]';

/** Commentary, Pippa adds and references, rendered from markdown. */
export const devotionText = [
	'font-jakarta text-base font-medium leading-[27px] text-[#212121] break-words lg:text-[24px] lg:leading-[1.5]',
	'[&_p+p]:mt-[1lh] [&_a]:underline [&_em]:italic [&_strong]:font-bold',
	'[&_:is(ul,ol)]:my-[1lh] [&_li]:ms-6 [&_ol]:list-decimal [&_ul]:list-disc',
	'[&_blockquote]:border-s-4 [&_blockquote]:border-red [&_blockquote]:ps-4',
	'[&_:is(h4,h5,h6)]:mb-3.5 [&_:is(h4,h5,h6)]:mt-[1lh] [&_:is(h4,h5,h6)]:text-[25px] [&_:is(h4,h5,h6)]:font-extrabold [&_:is(h4,h5,h6)]:leading-[33px] [&_:is(h4,h5,h6)]:text-brick',
	'lg:[&_:is(h4,h5,h6)]:text-[24px] lg:[&_:is(h4,h5,h6)]:leading-[25px] [&>:first-child]:mt-0',
].join(' ');

/** References: small print on phones, body size on desktop. Paragraphs are a blank line apart. */
export const referencesText = [
	'font-jakarta text-[13px] font-medium leading-[21px] text-[#212121] break-words lg:text-[24px] lg:leading-[1.5]',
	'[&_p+p]:mt-[1lh] [&_a]:underline [&_em]:italic [&_strong]:font-bold',
].join(' ');
