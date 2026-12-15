import type { Locale } from './locales';

// One Mailchimp audience, with a signup form and a tag per language (mirrors bnap's forms).
const audience = {
	host: 'https://alpha.us17.list-manage.com',
	u: '607cd553028b55c8cfb706e8a',
	id: '53290646b3',
};

const forms: Partial<Record<Locale, { formId: string; tag: string }>> = {
	en: { formId: '004ac2e1f0', tag: '95' },
	de: { formId: '0047c2e1f0', tag: '97' },
	es: { formId: '004cc2e1f0', tag: '120' },
	fr: { formId: '0072c2e1f0', tag: '121' },
	id: { formId: '0070c2e1f0', tag: '122' },
	hi: { formId: '0077c2e1f0', tag: '123' },
	th: { formId: '0071c2e1f0', tag: '124' },
	zh: { formId: '0073c2e1f0', tag: '125' },
	vi: { formId: '0075c2e1f0', tag: '126' },
	it: { formId: '0076c2e1f0', tag: '127' },
};

export interface SignupForm {
	/** JSONP endpoint; the page appends the email, the callback name and the fields below. */
	action: string;
	tag: string;
	/** Mailchimp's bot trap: a field that must stay empty. */
	honeypot: string;
}

/** The Mailchimp form for a locale, or undefined where the language has no list (Arabic, for now). */
export function signupForm(locale: Locale): SignupForm | undefined {
	const form = forms[locale];
	if (!form) return undefined;
	const query = new URLSearchParams({ u: audience.u, id: audience.id, f_id: form.formId });
	return {
		action: `${audience.host}/subscribe/post-json?${query}`,
		tag: form.tag,
		honeypot: `b_${audience.u}_${audience.id}`,
	};
}
