// Builds the static site into dist/. No network, no dependencies.
//   node src/build.mjs
//   OUT=some/dir node src/build.mjs    # another output folder
// It refuses to finish (exit 1) if a page breaks a rule: title over 60 or description over 155
// characters, duplicate titles, not exactly one h1, undefined/NaN on a page, another company's
// brand name in the text, an internal link that goes nowhere, or inline CSS over 15 KB.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { CHECKED, INDEXNOW_KEY, SITE } from './config.mjs';
import { CSS } from './layout.mjs';
import { CALCS, calcHub, calcPage } from './calculators.mjs';
import { POOLS, sizePage, sizesHub } from './sizes.mjs';
import { guidePage, guideProblems, guidesHub, loadGuides } from './guides.mjs';
import * as P from './pages.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

// Other companies' names stay off the site (trademarks). Checked against every page and script.
const BANNED = /pool ?math|trouble ?free|\bTFP\b|\bSLAM\b|leslie|clorox|pentair|hayward|\bintex\b|taylor|orenda|swim university|aiper|dolphin|polaris|maytronics|jandy|zodiac|mule team|arm ?& ?hammer|\bHTH\b|bioguard|aquachek|lamotte/i;

export async function build({ out = path.join(ROOT, 'dist'), quiet = false } = {}) {
  const log = quiet ? () => {} : console.log;
  const problems = [];
  const today = new Date().toISOString().slice(0, 10);
  const all = await loadGuides();
  for (const g of all) for (const e of guideProblems(g)) problems.push(`guide ${g.file}: ${e}`);
  const guides = all.filter((g) => g.published && g.published <= today && !guideProblems(g).length);

  // titles for "Next" cards on guide pages
  const titles = new Map([['/', ['Full dosing plan', 'A whole water test, every dose in order']]]);
  for (const c of CALCS) titles.set(`/${c.slug}/`, [`${c.name} calculator`, c.blurb]);
  for (const g of guides) titles.set(`/guides/${g.slug}/`, [g.h1, g.card || '']);
  const titleOf = (href) => { const t = titles.get(href); if (!t) problems.push(`related link ${href} has no page`); return t || [href, '']; };

  const pages = [
    P.homePage(guides), calcHub(), ...CALCS.map((c) => calcPage(c, titleOf)),
    sizesHub(), ...POOLS.map(sizePage),
    guidesHub(guides), ...guides.map((g) => guidePage(g, titleOf)),
    P.mathsPage(), P.aboutPage(), P.privacyPage(),
  ];
  const notFound = P.notFoundPage();

  // ---- page rules
  const seen = new Map(), paths = new Set(pages.map((p) => p.path));
  for (const pg of [...pages, notFound]) {
    if (pg.title.length > 60) problems.push(`${pg.path}: title ${pg.title.length} chars: ${pg.title}`);
    if (pg.description.length > 155) problems.push(`${pg.path}: description ${pg.description.length} chars`);
    if (pg.description.length < 70) problems.push(`${pg.path}: description only ${pg.description.length} chars`);
    if (seen.has(pg.title)) problems.push(`${pg.path}: same title as ${seen.get(pg.title)}`);
    seen.set(pg.title, pg.path);
    const text = pg.html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, '');
    if (/\bundefined\b|\bNaN\b|\[object Object\]|Infinity/.test(text)) problems.push(`${pg.path}: undefined/NaN on the page`);
    if ((pg.html.match(/<h1[\s>]/g) || []).length !== 1) problems.push(`${pg.path}: needs exactly one h1`);
    const brand = BANNED.exec(text.replace(/href="[^"]*"/g, ''));
    if (brand) problems.push(`${pg.path}: brand name "${brand[0]}" in the text`);
    for (const m of pg.html.matchAll(/href="(\/[^"#]*)(#[^"]*)?"/g)) {
      const href = m[1];
      if (href.startsWith('/assets/') || href === '/manifest.webmanifest') continue;
      if (!paths.has(href)) problems.push(`${pg.path}: link to ${href} goes nowhere`);
    }
  }
  const cssBytes = Buffer.byteLength(CSS);
  if (cssBytes > 15000) problems.push(`inline CSS is ${cssBytes} bytes`);
  for (const f of ['assets/app.js', 'src/chem.mjs']) {
    const brand = BANNED.exec(fs.readFileSync(path.join(ROOT, f), 'utf8'));
    if (brand) problems.push(`${f}: brand name "${brand[0]}"`);
  }

  if (problems.length) {
    console.error('BUILD REFUSED:\n- ' + problems.join('\n- '));
    if (!quiet) process.exitCode = 1;
    return { ok: false, problems, pages };
  }

  // ---- write
  fs.rmSync(out, { recursive: true, force: true });
  const write = (rel, body) => { const f = path.join(out, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, body); };
  for (const pg of [...pages, notFound]) write(pg.path === '/404.html' ? '404.html' : path.join(pg.path, 'index.html'), pg.html);
  for (const f of fs.readdirSync(path.join(ROOT, 'assets'))) write(path.join('assets', f), fs.readFileSync(path.join(ROOT, 'assets', f)));
  write('favicon.ico', fs.readFileSync(path.join(ROOT, 'assets/favicon.ico'))); // Googlebot asks for this path whatever the page says
  write('assets/chem.js', fs.readFileSync(path.join(ROOT, 'src/chem.mjs')));
  write(`${INDEXNOW_KEY}.txt`, INDEXNOW_KEY);
  write('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${SITE.url}/sitemap.xml\n`);
  write('manifest.webmanifest', JSON.stringify({ name: SITE.name, short_name: SITE.name, start_url: '/', display: 'standalone', background_color: '#f6fafb', theme_color: '#0b6b83', icons: [{ src: '/assets/icon-180.png', sizes: '180x180', type: 'image/png' }, { src: '/assets/icon.svg', sizes: 'any', type: 'image/svg+xml' }] }));
  write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.map((pg) => `  <url><loc>${SITE.url}${pg.path}</loc><lastmod>${pg.updated || pg.published || CHECKED}</lastmod></url>`).join('\n')}\n</urlset>\n`);

  log(`built ${pages.length} pages (${CALCS.length} calculators, ${POOLS.length} pool sizes, ${guides.length} guides); css ${cssBytes} B`);
  return { ok: true, problems, pages, guides };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  await build({ out: process.env.OUT ? path.resolve(process.env.OUT) : undefined });
}
