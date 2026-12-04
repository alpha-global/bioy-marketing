import { describe, expect, it } from 'vitest';
import { apiDays, buildDayRange, calendarDay, dayOfYear, daysInYear, editionLocales, isLeapYear } from '../../src/data/devotions';

describe('dayOfYear', () => {
	it('counts 1 January as day 1', () => expect(dayOfYear(new Date(2026, 0, 1))).toBe(1));
	it('counts 31 December as 365, or 366 in a leap year', () => {
		expect(dayOfYear(new Date(2026, 11, 31))).toBe(365);
		expect(dayOfYear(new Date(2028, 11, 31))).toBe(366);
	});
	it('counts 29 February as day 60', () => expect(dayOfYear(new Date(2028, 1, 29))).toBe(60));
});

describe('isLeapYear', () => {
	it('follows the Gregorian rules', () => {
		expect([2024, 2028, 2000].map(isLeapYear)).toEqual([true, true, true]);
		expect([2026, 2100, 1900].map(isLeapYear)).toEqual([false, false, false]);
		expect(daysInYear(2026)).toBe(365);
		expect(daysInYear(2028)).toBe(366);
	});
});

describe('buildDayRange', () => {
	const none = {};

	it('builds days 1 to 10 early in January', () => {
		expect(buildDayRange(none, new Date(2026, 0, 5))).toEqual({ from: 1, to: 10 });
	});

	it('builds today and the five days before it', () => {
		expect(buildDayRange(none, new Date(2026, 0, 20))).toEqual({ from: 15, to: 20 });
	});

	it('builds the last days of the year', () => {
		expect(buildDayRange(none, new Date(2026, 11, 31))).toEqual({ from: 360, to: 365 });
		expect(buildDayRange(none, new Date(2028, 11, 31))).toEqual({ from: 361, to: 366 });
	});

	it('builds every day of the year with CLEAN_SLATE', () => {
		expect(buildDayRange({ CLEAN_SLATE: 'true' }, new Date(2026, 5, 1))).toEqual({ from: 1, to: 365 });
		expect(buildDayRange({ CLEAN_SLATE: '1' }, new Date(2028, 5, 1))).toEqual({ from: 1, to: 366 });
	});

	it('prefers START_DAY and END_DAY, capped at the last day of the year', () => {
		expect(buildDayRange({ START_DAY: '30', END_DAY: '40', CLEAN_SLATE: 'true' }, new Date(2026, 5, 1))).toEqual({ from: 30, to: 40 });
		expect(buildDayRange({ START_DAY: '360', END_DAY: '400' }, new Date(2026, 5, 1))).toEqual({ from: 360, to: 365 });
	});

	it('ignores an invalid START_DAY and END_DAY', () => {
		expect(buildDayRange({ START_DAY: '40', END_DAY: '30' }, new Date(2026, 0, 20))).toEqual({ from: 15, to: 20 });
		expect(buildDayRange({ START_DAY: 'x', END_DAY: '3' }, new Date(2026, 0, 20))).toEqual({ from: 15, to: 20 });
	});
});

describe('leap years', () => {
	it('changes nothing in an ordinary year, and never asks for the leap day', () => {
		expect(apiDays(55, 65, false)).toEqual({ range: { from: 55, to: 65 }, leapDay: false });
		expect(apiDays(360, 366, false)).toEqual({ range: { from: 360, to: 365 }, leapDay: false });
		expect(calendarDay(61, false)).toBe(61);
	});

	it('leaves days before 29 February alone', () => {
		expect(apiDays(50, 55, true)).toEqual({ range: { from: 50, to: 55 }, leapDay: false });
		expect(calendarDay(59, true)).toBe(59);
	});

	it('shows the API leap day (366) on 29 February, day 60', () => {
		expect(apiDays(55, 65, true)).toEqual({ range: { from: 55, to: 64 }, leapDay: true });
		expect(apiDays(60, 60, true)).toEqual({ range: undefined, leapDay: true });
		expect(calendarDay(366, true)).toBe(60);
	});

	it('moves every day from 1 March one later', () => {
		expect(calendarDay(60, true)).toBe(61);
		expect(calendarDay(365, true)).toBe(366);
		expect(apiDays(61, 61, true)).toEqual({ range: { from: 60, to: 60 }, leapDay: false });
		expect(apiDays(1, 366, true)).toEqual({ range: { from: 1, to: 365 }, leapDay: true });
	});

	it('maps every calendar day of a leap year to exactly one API day', () => {
		const days = Array.from({ length: 366 }, (_, index) => index + 1);
		const api = days.map((day) => (day === 60 ? 366 : day > 60 ? day - 1 : day));
		expect(new Set(api).size).toBe(366);
		expect(api.map((day) => calendarDay(day, true))).toEqual(days);
	});
});

describe('editionLocales', () => {
	it('only has the Classic edition', () => expect(Object.keys(editionLocales)).toEqual(['classic']));
});
