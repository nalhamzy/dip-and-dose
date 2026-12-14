// Guides: one file per guide in src/guides/. Add a file and it is built, linked and in the sitemap.
// A guide module exports default { slug, published, title, description, h1, lede, tool?, body(), faq, related }.
//   tool     optional calculator to embed under the intro (a data-tool name from assets/app.js)
//   body()   returns HTML; import chem.mjs / parts.mjs in the guide for worked numbers
//   related  paths of pages to link at the end
//   buy      optional [[label, search query], ...] for a small "Where to buy" line (generic names only)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { SITE } from './config.mjs';
import { SAFETY, adSlot, buyLinks, page } from './layout.mjs';
import { cards, crumbLd, crumbs, faqHtml, faqLd } from './parts.mjs';

const DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), 'guides');

export async function loadGuides() {
  const out = [];
  for (const f of fs.readdirSync(DIR).filter((x) => x.endsWith('.mjs')).sort()) {
    const g = (await import(pathToFileURL(path.join(DIR, f)).href)).default;
    out.push({ ...g, file: f });
  }
  return out.sort((a, b) => (a.published < b.published ? 1 : a.published > b.published ? -1 : a.slug.localeCompare(b.slug)));
}

export function guideProblems(g) {
  const e = [];
  for (const k of ['slug', 'published', 'title', 'description', 'h1', 'lede', 'body', 'faq', 'related']) if (g[k] == null) e.push(`missing ${k}`);
  if (g.slug && g.file !== `${g.slug}.mjs`) e.push(`file name must be ${g.slug}.mjs`);
  if (g.published && !/^\d{4}-\d{2}-\d{2}$/.test(g.published)) e.push('published must be YYYY-MM-DD');
  return e;
}

export function guidePage(g, titleOf) {
  const p = `/guides/${g.slug}/`;
  const trail = [['/', 'Home'], ['/guides/', 'Guides'], [null, g.h1]];
  const body = `${crumbs(trail)}
<h1>${g.h1}</h1>
<p class="lead">${g.lede}</p>
${g.tool ? `<div class="tool" data-tool="${g.tool}"><noscript>This calculator needs JavaScript.</noscript></div>` : ''}
${buyLinks(g.buy)}
${g.body()}
${adSlot()}
${faqHtml(g.faq)}
${SAFETY}
<h2>Next</h2>
${cards(g.related.map((href) => [href, ...titleOf(href)]))}`;
  return {
    path: p, title: g.title, description: g.description, published: g.published,
    html: page({
      path: p, title: g.title, description: g.description, body, nav: '/guides/', tool: !!g.tool,
      jsonld: { '@context': 'https://schema.org', '@graph': [
        { '@type': 'Article', headline: g.h1, datePublished: g.published, dateModified: g.updated || g.published, author: { '@type': 'Organization', name: SITE.name }, publisher: { '@type': 'Organization', name: SITE.name }, mainEntityOfPage: SITE.url + p },
        faqLd(g.faq), crumbLd(SITE.url, [['/', 'Home'], ['/guides/', 'Guides'], [p, g.h1]]),
      ] },
    }),
  };
}

export function guidesHub(guides) {
  const p = '/guides/';
  const title = 'Pool Care Guides: Fix Water Problems Step by Step';
  const description = 'Practical pool guides with the amounts worked out: pH, alkalinity, bleach, cloudy or green water, opening, closing, salt cells and hot tubs.';
  const body = `<h1>Pool care guides</h1>
<p class="lead">Each guide answers one question, in order, with amounts for your pool size.</p>
${cards(guides.map((g) => [`/guides/${g.slug}/`, g.h1, g.card || g.description]))}`;
  return { path: p, title, description, html: page({ path: p, title, description, body, nav: p }) };
}
