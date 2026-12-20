import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { build } from '../src/build.mjs';
import * as C from '../src/chem.mjs';
import { CALCS } from '../src/calculators.mjs';
import { POOLS } from '../src/sizes.mjs';
import { SITE } from '../src/config.mjs';

const out = fs.mkdtempSync(path.join(os.tmpdir(), 'dipdose-'));
const result = await build({ out, quiet: true });
const read = (rel) => fs.readFileSync(path.join(out, rel), 'utf8');

test('the build passes its own page rules', () => {
  assert.deepEqual(result.problems, []);
  assert.ok(result.ok);
});

test('every page is written, has a canonical link and is in the sitemap', () => {
  const sitemap = read('sitemap.xml');
  for (const pg of result.pages) {
    const html = read(path.join(pg.path, 'index.html'));
    assert.ok(html.includes(`<link rel="canonical" href="${SITE.url}${pg.path}">`), pg.path);
    assert.ok(sitemap.includes(`<loc>${SITE.url}${pg.path}</loc>`), pg.path);
  }
  assert.ok(fs.existsSync(path.join(out, '404.html')));
  assert.ok(!sitemap.includes('404'));
  assert.ok(read('robots.txt').includes('Sitemap:'));
});

test('there is one page per calculator and per pool size, and at least 5 guides', () => {
  assert.equal(CALCS.length, 11);
  for (const c of CALCS) assert.ok(read(`${c.slug}/index.html`).includes(`data-tool="${c.tool}"`), c.slug);
  for (const p of POOLS) assert.ok(fs.existsSync(path.join(out, 'pool-sizes', p.slug, 'index.html')), p.slug);
  assert.equal(new Set(POOLS.map((p) => p.slug)).size, POOLS.length);
  assert.ok(result.guides.length >= 5);
});

test('the browser script only calls functions the chemistry file exports, and has a tool for every page', () => {
  const app = fs.readFileSync(new URL('../assets/app.js', import.meta.url), 'utf8');
  for (const m of app.matchAll(/\bC\.([A-Za-z_]\w*)/g)) assert.ok(m[1] in C, `chem.mjs has no export "${m[1]}"`);
  for (const c of CALCS) assert.ok(new RegExp(`\\n  ${c.tool}\\(el\\)`).test(app), `app.js has no tool "${c.tool}"`);
  assert.equal(read('assets/chem.js'), fs.readFileSync(new URL('../src/chem.mjs', import.meta.url), 'utf8'));
});

test('the Australian chlorine page has its own tool and stays metric', () => {
  const app = fs.readFileSync(new URL('../assets/app.js', import.meta.url), 'utf8');
  const html = read('guides/pool-chlorine-calculator-australia/index.html');
  for (const g of result.guides.filter((x) => x.tool && x.tool !== 'planner')) assert.ok(new RegExp(`\\n  ${g.tool}\\(el\\)`).test(app), `app.js has no tool "${g.tool}"`);
  assert.ok(html.includes('data-tool="chlorineAu"') && html.includes('1.4 L') && html.includes('270 g'));
  const main = html.slice(html.indexOf('<main'), html.indexOf('<h2>Next</h2>')).replace(/<[^>]+>/g, ' ');
  assert.ok(!/\bgal\b|fl oz|\blb\b|gallons?\b/.test(main), 'US units on the Australian page');
  assert.ok(!html.includes('amazon.com'), 'no US shop links on the Australian page');
});

test('pool size pages carry their own numbers', () => {
  const p = POOLS.find((x) => x.slug === '24-ft-round-pool');
  const html = read('pool-sizes/24-ft-round-pool/index.html');
  assert.ok(p.gal > 12500 && p.gal < 13500, `24 ft round with a 52 in wall: ${p.gal}`);
  assert.ok(html.includes(`${C.fmtInt(p.gal)} gallons`));
  const gallons = POOLS.map((x) => `${x.kind}:${x.gal}`);
  assert.equal(new Set(gallons).size, gallons.length, 'two sizes of the same kind share a volume');
});

test('money is off by default: no ad code and no sponsored links', () => {
  for (const pg of result.pages) {
    assert.ok(!pg.html.includes('adsbygoogle'), pg.path);
    assert.ok(!pg.html.includes('rel="sponsored'), pg.path);
  }
});

test('Amazon links are plain searches, nofollow, and carry a tag only with the disclosure', () => {
  let count = 0;
  for (const pg of result.pages) {
    const links = [...pg.html.matchAll(/<a href="(https:\/\/www\.amazon\.com\/[^"]*)"([^>]*)>/g)];
    count += links.length;
    for (const [, href, attrs] of links) {
      assert.match(href, /^https:\/\/www\.amazon\.com\/s\?k=[^&]+/, pg.path);
      assert.ok(attrs.includes('rel="nofollow noopener"') && attrs.includes('target="_blank"'), pg.path);
      if (href.includes('tag=')) assert.ok(pg.html.includes('As an Amazon Associate'), `${pg.path}: tag without disclosure`);
    }
  }
  assert.ok(count > 0, 'no Amazon links at all');
});

test('every guide is linked from the guides hub, the home page and at least one other page', () => {
  const hub = read('guides/index.html'), home = read('index.html');
  for (const g of result.guides) {
    const href = `href="/guides/${g.slug}/"`;
    assert.ok(hub.includes(href), `hub misses ${g.slug}`);
    assert.ok(home.includes(href), `home misses ${g.slug}`);
    const others = result.pages.filter((pg) => !['/', '/guides/', `/guides/${g.slug}/`].includes(pg.path) && pg.html.includes(href));
    assert.ok(others.length >= 1, `no page besides the hubs links to ${g.slug}`);
  }
});

test('every page carries JSON-LD that parses', () => {
  for (const pg of result.pages) {
    const m = pg.html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
    if (!m) continue;
    const ld = JSON.parse(m[1]);
    assert.equal(ld['@context'], 'https://schema.org', pg.path);
  }
  for (const g of result.guides) assert.ok(read(`guides/${g.slug}/index.html`).includes('application/ld+json'), g.slug);
});

test.after(() => fs.rmSync(out, { recursive: true, force: true }));
