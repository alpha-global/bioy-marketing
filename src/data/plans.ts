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
export async function getThemedPlans(_locale: Locale): Promise<ThemedPlan[]> {
	return placeholderPlans;
}
