import type { ImageMetadata } from 'astro';
import endurance from '../assets/plans/endurance.jpg';
import peace from '../assets/plans/peace.jpg';
import purpose from '../assets/plans/purpose.jpg';
import relationship from '../assets/plans/relationship.jpg';
import type { Locale } from './locales';

export interface ThemedPlan {
	id: string;
	slug: string;
	title: string;
	italic: string;
	summary: string;
	href: string;
	image: {
		src: string | ImageMetadata;
		alt: string;
		position?: string;
	};
	colors: {
		background: string;
		foreground: string;
	};
}

type PlanText = Pick<ThemedPlan, 'title' | 'italic' | 'summary'> & { alt: string };

// Translated copy for the placeholder plans, keyed by plan id. Locales not listed fall back to English.
const translations: Partial<Record<Locale, Record<string, PlanText>>> = {
	ar: {
		'made-for-relationship': {
			title: 'خُلقنا لـ',
			italic: 'العلاقات',
			summary: 'ما يقوله الكتاب المقدس عن الصداقة والعائلة والأشخاص الذين يضعهم الله في حياتنا.',
			alt: 'امرأة ترتدي سترة حمراء تضحك وهي تمدّ يدها إلى الثلاجة',
		},
		'life-and-purpose': {
			title: 'الحياة و',
			italic: 'الهدف',
			summary: 'قراءات عن الدعوة والعمل وإيجاد المعنى في الحياة اليومية.',
			alt: 'امرأة ترتدي سترة منقّطة تبتسم وهي تمسك هاتفها في الهواء الطلق',
		},
		'anxiety-and-peace': {
			title: 'القلق و',
			italic: 'السلام',
			summary: 'آيات لأيام القلق، والسلام الذي يمنحه الله لنا فيها.',
			alt: 'امرأة مستلقية في السرير تقرأ تطبيق الكتاب المقدس على هاتفها',
		},
		'hope-and-endurance': {
			title: 'الرجاء و',
			italic: 'الصبر',
			summary: 'قصص أشخاص تمسّكوا بالله في مواسم صعبة.',
			alt: 'رجل مسنّ يرتدي قبعة يبتسم وهو ينظر إلى هاتفه وسمّاعتاه في أذنيه',
		},
	},
};

const placeholderPlans: ThemedPlan[] = [
	{
		id: 'made-for-relationship',
		slug: 'made-for-relationship',
		title: 'Made for',
		italic: 'relationship',
		summary: 'What the Bible says about friendship, family and the people God puts in our lives.',
		href: '#',
		image: {
			src: relationship,
			alt: 'A woman in a red jumper laughing as she reaches into the fridge',
		},
		colors: { background: '#325d3e', foreground: '#91f5ad' },
	},
	{
		id: 'life-and-purpose',
		slug: 'life-and-purpose',
		title: 'Life &',
		italic: 'purpose',
		summary: 'Readings on calling, work and finding meaning in everyday life.',
		href: '#',
		image: {
			src: purpose,
			alt: 'A woman in a checked jacket smiling, holding her phone outdoors',
		},
		colors: { background: '#fba5e4', foreground: '#9d0000' },
	},
	{
		id: 'anxiety-and-peace',
		slug: 'anxiety-and-peace',
		title: 'Anxiety &',
		italic: 'peace',
		summary: 'Scripture for worried days, and the peace God offers in them.',
		href: '#',
		image: {
			src: peace,
			alt: 'A woman lying in bed reading the Bible app on her phone',
			position: '50% 7%',
		},
		colors: { background: '#9648f5', foreground: '#fffeee' },
	},
	{
		id: 'hope-and-endurance',
		slug: 'hope-and-endurance',
		title: 'Hope &',
		italic: 'endurance',
		summary: 'Stories of people who held on to God through hard seasons.',
		href: '#',
		image: {
			src: endurance,
			alt: 'An older man in a cap smiling at his phone, earphones in',
			position: '50% 7%',
		},
		colors: { background: '#6d9af8', foreground: '#031b4e' },
	},
];

// TODO(SCO-3500): fetch from the plans API at build time.
export async function getThemedPlans(locale: Locale): Promise<ThemedPlan[]> {
	const localized = translations[locale];
	if (!localized) return placeholderPlans;
	return placeholderPlans.map((plan) => {
		const text = localized[plan.id];
		if (!text) return plan;
		const { alt, ...copy } = text;
		return { ...plan, ...copy, image: { ...plan.image, alt } };
	});
}
