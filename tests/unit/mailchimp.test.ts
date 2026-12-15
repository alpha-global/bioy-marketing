import { describe, expect, it } from 'vitest';
import { signupForm } from '../../src/data/mailchimp';
import { locales } from '../../src/data/locales';

describe('signupForm', () => {
	it('posts English sign-ups to the English form with its tag', () => {
		const form = signupForm('en');
		expect(form?.action).toBe(
			'https://alpha.us17.list-manage.com/subscribe/post-json?u=607cd553028b55c8cfb706e8a&id=53290646b3&f_id=004ac2e1f0',
		);
		expect(form?.tag).toBe('95');
		expect(form?.honeypot).toBe('b_607cd553028b55c8cfb706e8a_53290646b3');
	});

	it('has no form for Arabic, so the sign-up stays hidden there', () => {
		expect(signupForm('ar')).toBeUndefined();
	});

	it('gives every other language its own form and tag', () => {
		const withForms = locales.filter((locale) => locale !== 'ar').map((locale) => signupForm(locale));
		expect(withForms.every(Boolean)).toBe(true);
		expect(new Set(withForms.map((form) => form?.action)).size).toBe(withForms.length);
		expect(new Set(withForms.map((form) => form?.tag)).size).toBe(withForms.length);
	});
});
