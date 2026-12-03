import type { Locale } from './locales';

/** A themed (topical) reading plan, as the plans API will return it. */
export interface ThemedPlan {
	id: string;
	slug: string;
	/** Upright first part of the title, e.g. "Made for". */
	title: string;
	/** Italic second part of the title, e.g. "relationship". */
	italic: string;
	summary: string;
	href: string;
	image: {
		src: string;
		alt: string;
		/** CSS object-position for the crop, e.g. "50% 7%". */
		position?: string;
	};
	colors: {
		background: string;
		foreground: string;
	};
}

// Placeholder plans until the plans API is ready. The copy and links are
// stand-ins; the colours and photos come from the design handover.
const placeholderPlans: ThemedPlan[] = [
	{
		id: 'made-for-relationship',
		slug: 'made-for-relationship',
		title: 'Made for',
		italic: 'relationship',
		summary: 'What the Bible says about friendship, family and the people God puts in our lives.',
		href: '#',
		image: {
			src: '/assets/img/plans/relationship.jpg',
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
			src: '/assets/img/plans/purpose.jpg',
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
			src: '/assets/img/plans/peace.jpg',
			alt: 'A woman lying in bed reading the Bible app on her phone',
			position: '50% 7%',
		},
		colors: { background: '#a059f6', foreground: '#fffeee' },
	},
	{
		id: 'hope-and-endurance',
		slug: 'hope-and-endurance',
		title: 'Hope &',
		italic: 'endurance',
		summary: 'Stories of people who held on to God through hard seasons.',
		href: '#',
		image: {
			src: '/assets/img/plans/endurance.jpg',
			alt: 'An older man in a cap smiling at his phone, earphones in',
			position: '50% 7%',
		},
		colors: { background: '#6d9af8', foreground: '#031b4e' },
	},
];

/**
 * Themed plans for a locale. Returns placeholder data for now.
 * TODO(SCO-3500): fetch from the plans API at build time.
 */
export async function getThemedPlans(_locale: Locale): Promise<ThemedPlan[]> {
	return placeholderPlans;
}
