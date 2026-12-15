# Broken

Found on the local site, 3 December 2026. Day 337.

## 1. Language menu on Express and Youth readings

On `/en/express/337` and `/en/youth/337`, the language menu lists all 11 languages. Express is only published in English, Arabic, and German. Youth is only published in English, Arabic, and Italian. The other languages 404.

Arabic is a published language for both editions, but the content API has no Arabic Express or Youth reading for days 332–337, so those 404 too. Following عربي from today’s Express page shows “Sorry, that page doesn't exist.” The edition pages `/ar/express/` and `/ar/youth/` load. Today’s Classic reading has a page in every language.

## 2. “Buy as a book” goes nowhere

On `/en/plans/`, the button’s address is `#`. Clicking it stays on the same page. The link is stored as `#` in the reading-plans content.

## 3. Themed plan “Read now” buttons go nowhere

On `/en/plans/themed/`, all four plans use `#`:

- Made for relationship
- Life & purpose
- Anxiety & peace
- Hope & endurance

These are still placeholder plans in `src/data/plans.ts`.

## 4. Legal pages link to missing addresses

| Page           | Link text | Address                                                   |
| -------------- | --------- | --------------------------------------------------------- |
| `/en/privacy/` | here      | `https://www.alpha.org/alpha-international-cookie-policy` |
| `/en/privacy/` | link      | `https://www.alpha.org/about/national-offices/`           |
| `/en/cookies/` | here      | `https://bibleinoneyear.org/privacy-policy`               |
