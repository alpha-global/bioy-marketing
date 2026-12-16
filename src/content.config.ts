import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const text = z.string().nullish();

const image = z.looseObject({
	src: text,
	desc: text,
});

const codeWidget = z
	.union([z.string(), z.looseObject({ code: text, lang: text })])
	.nullish();

const homeLocale = z.looseObject({
	hero: z
		.looseObject({
			title: text,
			italic: text,
			cta: text,
			imageAlt: text,
		})
		.nullish(),
	start: z
		.looseObject({
			eyebrow: text,
			heading: text,
			italic: text,
			body: z.array(z.string()).nullish(),
			cta: text,
			imageAlts: z.array(z.string()).nullish(),
		})
		.nullish(),
	impact: z
		.looseObject({
			stat: text,
			statBefore: text,
			statEmphasis: text,
			statMiddle: text,
			statClose: text,
			quote: text,
			attribution: text,
			usersFigure: text,
			usersWord: text,
			usersSince: text,
			countries: text,
			languagesFigure: text,
			languagesLabel: text,
			photoAlt: text,
		})
		.nullish(),
	video: z
		.looseObject({
			url: text,
			alt: text,
			playLabel: text,
			pauseLabel: text,
			muteLabel: text,
			unmuteLabel: text,
		})
		.nullish(),
	plans: z
		.looseObject({
			eyebrow: text,
			heading: text,
			italic: text,
			body: text,
			cta: text,
			cards: z
				.array(
					z.looseObject({
						title: text,
						italic: text,
						body: text,
						actionLabel: text,
						actionHref: text,
						imageAlt: text,
					}),
				)
				.nullish(),
		})
		.nullish(),
	download: z
		.looseObject({
			eyebrow: text,
			heading: text,
			italic: text,
			body: text,
			cta: text,
			imageAlt: text,
		})
		.nullish(),
});

const aboutBand = z
	.looseObject({
		eyebrow: text,
		heading: text,
		italic: text,
		headingEnd: text,
		body: text,
	})
	.nullish();

const aboutLocale = z.looseObject({
	title: text,
	story: z
		.looseObject({
			eyebrow: text,
			heading: text,
			italic: text,
			left: text,
			right: text,
			highlight: text,
		})
		.nullish(),
	mission: aboutBand,
	photoAlt: text,
	connection: aboutBand,
	learnMore: aboutBand,
	quote: z
		.looseObject({
			text: text,
			attribution: text,
			imageAlt: text,
		})
		.nullish(),
});

const donateResult = z
	.looseObject({
		title: text,
		body: text,
		close: text,
	})
	.nullish();

const donateLocale = z.looseObject({
	title: text,
	eyebrow: text,
	heading: text,
	italic: text,
	intro: text,
	formFallback: text,
	success: donateResult,
	cancelled: donateResult,
});

const planBlock = z
	.looseObject({
		eyebrow: text,
		heading: text,
		italic: text,
		points: z.array(z.string()).nullish(),
		readHref: text,
		bookHref: text,
		imageAlt: text,
	})
	.nullish();

const planEdition = z
	.looseObject({
		title: text,
		summary: text,
		duration: text,
		imageAlt: text,
	})
	.nullish();

const readingPlansLocale = z.looseObject({
	title: text,
	intro: z.looseObject({ eyebrow: text, heading: text, italic: text }).nullish(),
	actions: z
		.looseObject({
			download: text,
			readNow: text,
			readOnline: text,
			buyBook: text,
		})
		.nullish(),
	thirtyDays: planBlock,
	themed: planBlock,
	yearly: z
		.looseObject({
			eyebrow: text,
			heading: text,
			italic: text,
			points: z.array(z.string()).nullish(),
			editions: z
				.looseObject({ classic: planEdition, express: planEdition, youth: planEdition })
				.nullish(),
		})
		.nullish(),
	themedListing: z
		.looseObject({
			title: text,
			eyebrow: text,
			heading: text,
			italic: text,
			readNow: text,
		})
		.nullish(),
	signup: z
		.looseObject({
			eyebrow: text,
			heading: text,
			italic: text,
			description: text,
			button: text,
			modalHeading: text,
			emailLabel: text,
			requiredNote: text,
			privacy: text,
			privacyLink: text,
			cookies: text,
			cookiesLink: text,
			submit: text,
			success: text,
			error: text,
			close: text,
		})
		.nullish(),
});

const devotionLocale = z.record(z.string(), z.string().nullish());

const thirtyDaysLocale = z.looseObject({
	heading: text,
	italic: text,
	intro: text,
	overview: z.array(z.string()).nullish(),
	available: text,
	youTube: text,
	youTubeHref: text,
	shareHeading: text,
	shareBody: text,
	download: text,
	downloadHref: text,
	heroAlt: text,
	overviewAlt: text,
	shareAlt: text,
});

const faqItem = z.looseObject({
	title: text,
	category: text,
	shortAnswer: text,
	detailedAnswer: text,
});

const faqsLocale = z.looseObject({
	title: text,
	eyebrow: text,
	heading: text,
	italic: text,
	intro: text,
	contact: z
		.looseObject({
			label: text,
			question: text,
			body: text,
			email: text,
		})
		.nullish(),
	submitButton: text,
	categories: z
		.looseObject({
			Audio: text,
			Content: text,
			App: text,
		})
		.nullish(),
	faqsItems: z.array(faqItem).nullish(),
});

const promoteLocale = z.looseObject({
	share: z
		.looseObject({
			eyebrow: text,
			heading: text,
			italic: text,
			subTitle: text,
			cta: z.looseObject({ text: text, link: text }).nullish(),
			ctas: z.array(z.looseObject({ text: text, link: text })).nullish(),
			imageAlts: z.array(z.string()).nullish(),
		})
		.nullish(),
});

const editionLocale = z.looseObject({
	title: text,
	body: text,
	header: z
		.looseObject({
			strapline: text,
			img: image.nullish(),
		})
		.nullish(),
});

const navigationLocale = z.looseObject({
	home: text,
	reading: text,
	plans: text,
	about: text,
	support: text,
	share: text,
	donate: text,
	downloadApp: text,
	downloadNow: text,
	download: text,
	menu: text,
	close: text,
	privacy: text,
	terms: text,
	homeLink: text,
	primaryNav: text,
	mobileNav: text,
	language: text,
});

const settingsLocale = z.looseObject({
	social: z.looseObject({ desc: text }).nullish(),
	renameBanner: z
		.looseObject({
			enabled: z.boolean().nullish(),
			label: text,
			heading: text,
			italic: text,
			body: text,
			emphasis: text,
			closeLabel: text,
		})
		.nullish(),
	'404Page': z.looseObject({ description: text, goHomeButton: text }).nullish(),
	ticket: z
		.looseObject({
			title: text,
			form: codeWidget,
		})
		.nullish(),
});

function byLocale<T extends z.ZodType>(schema: T) {
	return z.object({
		en: schema.nullish(),
		ar: schema.nullish(),
		de: schema.nullish(),
		es: schema.nullish(),
		fr: schema.nullish(),
		hi: schema.nullish(),
		id: schema.nullish(),
		it: schema.nullish(),
		th: schema.nullish(),
		vi: schema.nullish(),
		zh: schema.nullish(),
	});
}

function singleton<T extends z.ZodType>(base: string, schema: T) {
	return defineCollection({
		loader: glob({ pattern: 'index.json', base }),
		schema: byLocale(schema),
	});
}

export const collections = {
	home: singleton('./src/content/home', homeLocale),
	about: singleton('./src/content/about', aboutLocale),
	donate: singleton('./src/content/donate', donateLocale),
	thirtyDays: singleton('./src/content/thirty-days', thirtyDaysLocale),
	readingPlans: singleton('./src/content/reading-plans', readingPlansLocale),
	devotion: singleton('./src/content/devotion', devotionLocale),
	faqs: singleton('./src/content/faqs', faqsLocale),
	promote: singleton('./src/content/promote', promoteLocale),
	navigation: singleton('./src/content/navigation', navigationLocale),
	settings: singleton('./src/content/settings', settingsLocale),
	editions: defineCollection({
		loader: glob({ pattern: '*.json', base: './src/content/editions' }),
		schema: byLocale(editionLocale),
	}),
	legal: defineCollection({
		loader: glob({ pattern: '**/*.md', base: './src/content/legal' }),
		schema: z.object({
			title: z.string(),
			locale: z.string(),
		}),
	}),
};
