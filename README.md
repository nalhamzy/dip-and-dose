# Dip & Dose

Free pool calculators and a test-to-dose planner. A static site: no server, no database, no dependencies.

- Home: type in one pool water test, get every dose in the order to add them. Saves the pool and a test log in the browser.
- 11 single calculators: volume, salt, chlorine, shock, pH, alkalinity, stabiliser, calcium, LSI, pump, heater.
- 27 pool-size pages (gallons, chemical amounts, pump and heater for each standard size).
- Guides, one file each.

Plan, score and keep/stop line live in the studio repo: `ops/growth/dip-and-dose/PLAN.md`.

## Run it

```
node --test            # 32 tests: the chemistry against published charts, then the build rules
node src/build.mjs     # writes dist/
node tools/serve.mjs   # http://localhost:8791
```

Needs Node 20 or newer. Nothing to install.

## How it is put together

| File | Job |
|---|---|
| `src/chem.mjs` | All the maths. Pure functions. The build uses it for the charts and the browser loads the same file as `/assets/chem.js`, so a chart and a calculator cannot disagree |
| `assets/app.js` | The calculators in the browser. Each `<div data-tool="...">` gets its form |
| `src/calculators.mjs` | The 11 calculator pages: text, charts, questions |
| `src/sizes.mjs` | The pool-size pages, generated from a list of sizes |
| `src/guides.mjs` + `src/guides/*.mjs` | Guides. Add a file and it is built, linked and in the sitemap |
| `src/pages.mjs` | Home, the maths page, about, privacy, 404 |
| `src/layout.mjs` | The page shell, CSS, tables, ad and partner-link slots |
| `src/config.mjs` | Site name, URL, money switches |
| `src/build.mjs` | Builds `dist/` and enforces the page rules |
| `test/chem.test.mjs` | Pins every dose to a published figure |
| `test/build.test.mjs` | Builds to a temp folder and checks pages, sitemap, links |

## Rules the build enforces

The build refuses to finish if a page has: a title over 60 characters, a description over 155 or under 70, a duplicate title, more or fewer than one h1, `undefined` or `NaN` in the text, another company's brand name, or an internal link that goes nowhere.

## Changing a dose or a range

1. Find a published source (a health-department chart, a code, a paper).
2. Change `src/chem.mjs`.
3. Add or change the matching test in `test/chem.test.mjs`, with the source figure in the test name.
4. Update the table and source list in `mathsPage()` in `src/pages.mjs`, and `CHECKED` in `src/config.mjs`.

Never type a dose into page text by hand. Call the function.

## Adding a guide

Copy any file in `src/guides/`. The file name must be `<slug>.mjs`. Fields: `slug`, `published` (YYYY-MM-DD; a future date keeps it unpublished until then, at the next build), `title`, `description`, `h1`, `card`, `lede`, optional `tool` (a calculator to embed), `body()`, `faq`, `related` (paths of existing pages).

## Settings (environment variables on the host)

| Name | What it does |
|---|---|
| `SITE_URL` | The live address, if not `https://dip-and-dose.onrender.com` |
| `GSC_TOKEN` | Google Search Console verification tag on the home page |
| `ADSENSE_CLIENT` | Turns on display ads (for example `ca-pub-...`) |
| `PARTNER_LINKS` | JSON that turns on marked partner links: `{"robot":{"name":"...","url":"https://..."},"test":{...},"salt":{...},"chem":{...}}` |

With none set, the site shows no ads and no partner links.

## Deploy (Render static site)

Build command `node --test && node src/build.mjs`, publish folder `dist`. It only needs to rebuild when the repo changes. After a deploy: `node tools/indexnow.mjs --all` tells Bing and the other IndexNow engines.

## Limits

- Results are estimates for home pools. Public pools follow their local health code.
- pH doses come from a buffer model of still water; the page tells people to add part, wait and retest.
- Not yet checked on real phones, Safari, or with a screen reader.
