// Small shared pieces for the page builders.
import * as C from './chem.mjs';
import { esc } from './layout.mjs';

export { C };

/** An amount in US units, e.g. "1 lb 6 oz" or "26 fl oz". */
export const us = (a) => C.fmtAmount(a, false);
/** An amount in both systems, e.g. "83 lb (37.8 kg)". */
export const both = (a) => `${C.fmtAmount(a, false)} (${C.fmtAmount(a, true)})`;
export const n = (x) => C.fmtInt(x);
export const L = (gal) => C.galToL(gal);

/** Pool sizes used as chart rows. */
export const SIZES = [5000, 7500, 10000, 15000, 20000, 25000, 30000, 40000];

export const liquid = C.chlorineById('liquid-12.5');
export const calhypo = C.chlorineById('calhypo-68');
export const acid = C.acidById('muriatic-31');
export const dryAcid = C.acidById('dry-acid');

export const crumbs = (trail) => `<p class="small muted" style="margin:0">${trail.map(([href, label]) => (href ? `<a href="${href}">${esc(label)}</a>` : esc(label))).join(' › ')}</p>`;

export const cards = (links) => `<ul class="grid">${links.map(([href, title, sub]) => `<li><a href="${href}"><b>${esc(title)}</b><span>${esc(sub)}</span></a></li>`).join('')}</ul>`;

/** FAQ block. items: [[question, answer html]]. */
export const faqHtml = (items) => (items.length ? `<h2>Questions people ask</h2>${items.map(([q, a]) => `<h3>${esc(q)}</h3><p>${a}</p>`).join('')}` : '');

const plain = (html) => html.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"');

export const faqLd = (items) => ({
  '@type': 'FAQPage',
  mainEntity: items.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: plain(a) } })),
});

export const crumbLd = (site, trail) => ({
  '@type': 'BreadcrumbList',
  itemListElement: trail.filter(([href]) => href).map(([href, label], i) => ({ '@type': 'ListItem', position: i + 1, name: label, item: site + href })),
});
