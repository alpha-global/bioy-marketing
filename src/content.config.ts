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
	intro: text,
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
	header: z
		.looseObject({
			title: text,
			strapline: text,
			cta: text,
			img: image.nullish(),
		})
		.nullish(),
	about: z
		.looseObject({
			img: text,
			header: text,
			intro: text,
			quote: text,
			outro: text,
			cta: z.looseObject({ label: text, url: text }).nullish(),
		})
		.nullish(),
	editions: z
		.looseObject({
			intro: text,
			classic: text,
			youth: text,
			express: text,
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
	blackbaud_id: text,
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
		youVersionHref: text,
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
			youVersion: text,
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
});

// Labels on the devotion pages. Every key is optional; English fills gaps.
const devotionLocale = z.record(z.string(), z.string().nullish());

const thirtyDaysLocale = z.looseObject({
	heading: text,
	italic: text,
	intro: text,
	overview: z.array(z.string()).nullish(),
	available: text,
	youVersion: text,
	youVersionHref: text,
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
	filter: text,
	seeMore: text,
	backButton: text,
	notFoundMessage: text,
	submitButton: text,
	filterHint: text,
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
	promote: z
		.looseObject({
			title: text,
			subTitle: text,
			qrImage: text,
			image: text,
			howToShare: text,
			ctaText: text,
			qrCode: z.looseObject({ caption: text, image: text }).nullish(),
		})
		.nullish(),
	share: z
		.looseObject({
			title: text,
			eyebrow: text,
			heading: text,
			italic: text,
			subTitle: text,
			cta: z.looseObject({ text: text, link: text }).nullish(),
			ctas: z.array(z.looseObject({ text: text, link: text })).nullish(),
			images: z.array(z.looseObject({ image: text })).nullish(),
			imageAlts: z.array(z.string()).nullish(),
		})
		.nullish(),
});

const editionLocale = z.looseObject({
	title: text,
	body: text,
	header: z
		.looseObject({
			title: text,
			strapline: text,
			cta: text,
			img: image.nullish(),
		})
		.nullish(),
});

const channelsLocale = z.looseObject({
	distribution: z
		.array(
			z.looseObject({
				channel: text,
				icon: text,
				description: text,
				image: text,
				cta: codeWidget,
			}),
		)
		.nullish(),
});

const editionLabelsLocale = z.looseObject({
	intro: text,
	classic: text,
	youth: text,
	express: text,
});

const gumbelsLocale = z.looseObject({
	img: text,
	header: text,
	intro: text,
	quote: text,
	outro: text,
	cta: z.looseObject({ label: text, url: text }).nullish(),
});

const ctaLocale = z.looseObject({
	title: text,
	android: text,
	ios: text,
	sub_title: text,
	more: text,
});

const todayLocale = z.looseObject({
	image: text,
	title: text,
	today: text,
	day: text,
	cta_teaser: text,
	cta: text,
});

const testimonialsLocale = z.looseObject({
	collection: z
		.array(
			z.looseObject({
				quote: text,
				source: text,
			}),
		)
		.nullish(),
});

const footerLocale = z.looseObject({
	headline: text,
	cta: text,
	social: z
		.looseObject({
			facebook: text,
			twitter: text,
			instagram: text,
			youtube: text,
			contact: text,
		})
		.nullish(),
	nav: z
		.array(
			z.looseObject({
				label: text,
				href: text,
				external: z.boolean().nullish(),
			}),
		)
		.nullish(),
	copyright: z
		.looseObject({
			description: text,
			title: text,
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
});

const podcastsLocale = z.looseObject({
	podcasts: z
		.array(
			z.looseObject({
				edition: text,
				feeds: z
					.array(
						z.looseObject({
							name: text,
							icon: text,
							url: text,
						}),
					)
					.nullish(),
			}),
		)
		.nullish(),
});

const settingsLocale = z.looseObject({
	title: text,
	switcher: z.looseObject({ title: text, subTitle: text }).nullish(),
	social: z.looseObject({ desc: text, img: text }).nullish(),
	cookies: z.looseObject({ text: text, cta: text, closeButton: text }).nullish(),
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
	signUpForm: z
		.looseObject({
			title: text,
			helpText: text,
			fieldLabel1: text,
			fieldLabel2: text,
			privacyText: text,
			privacyLink: text,
			ButtonText: text,
		})
		.nullish(),
	'404Page': z.looseObject({ description: text, goHomeButton: text }).nullish(),
	promo: z
		.looseObject({
			img: text,
			endDate: text,
			promoID: text,
			youTubeURL: text,
			youTubeVideoLink: text,
			text: text,
			startDate: text,
			acceptText: text,
			dismissText: text,
			title: text,
			type: z.union([z.string(), z.array(z.string())]).nullish(),
			ctaUrl: text,
		})
		.nullish(),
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
	channels: singleton('./src/content/channels', channelsLocale),
	editionLabels: singleton('./src/content/edition-labels', editionLabelsLocale),
	gumbels: singleton('./src/content/gumbels', gumbelsLocale),
	cta: singleton('./src/content/cta', ctaLocale),
	today: singleton('./src/content/today', todayLocale),
	testimonials: singleton('./src/content/testimonials', testimonialsLocale),
	footer: singleton('./src/content/footer', footerLocale),
	navigation: singleton('./src/content/navigation', navigationLocale),
	podcasts: singleton('./src/content/podcasts', podcastsLocale),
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
