import { GA_SNIPPET } from './analytics.mjs';
import { MONEY, SITE } from './config.mjs';

export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export const CSS = `
:root{--bg:#f6fafb;--fg:#12242b;--mut:#51666e;--line:#d5e2e6;--card:#fff;--acc:#0b6b83;--acc2:#b8500f;--ok:#17743a;--low:#a45a00;--high:#b3261e;--okbg:#e3f4e8;--lowbg:#fdf0d9;--highbg:#fbe4e1;--soft:#e9f3f6}
@media (prefers-color-scheme:dark){:root{--bg:#0f1a1e;--fg:#e8f1f3;--mut:#9fb3ba;--line:#2a3b42;--card:#17252b;--acc:#6fcfe6;--acc2:#f3a35c;--ok:#74d394;--low:#f0b860;--high:#ff8f85;--okbg:#173524;--lowbg:#3a2c12;--highbg:#3f1f1c;--soft:#1c2e35}}
*{box-sizing:border-box}
html{-webkit-text-size-adjust:100%}
body{margin:0;background:var(--bg);color:var(--fg);font:17px/1.55 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
a{color:var(--acc)}
a:focus-visible,button:focus-visible,input:focus-visible,select:focus-visible,summary:focus-visible{outline:3px solid var(--acc2);outline-offset:2px}
.skip{position:absolute;left:-999px}.skip:focus{left:8px;top:8px;background:var(--card);padding:8px;z-index:9}
header.top{display:flex;flex-wrap:wrap;gap:4px 18px;align-items:center;justify-content:space-between;max-width:820px;margin:0 auto;padding:12px 16px}
.brand{font-weight:800;font-size:20px;color:var(--fg);text-decoration:none;display:flex;gap:8px;align-items:center}
.brand svg{width:28px;height:28px}
nav{display:flex;overflow-x:auto;white-space:nowrap;scrollbar-width:none}nav a{margin-right:16px;font-size:15px;color:var(--mut);text-decoration:none;padding:6px 0}nav a[aria-current]{color:var(--fg);font-weight:600}
main{max-width:820px;margin:0 auto;padding:0 16px 28px}
h1{font-size:29px;line-height:1.2;margin:10px 0 8px}h2{font-size:22px;line-height:1.25;margin:32px 0 8px}h3{font-size:17px;margin:20px 0 6px}
.lead{color:var(--mut);margin:4px 0 16px;font-size:18px}
.card{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:16px;margin:16px 0}
.tool{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:16px;margin:16px 0;min-height:220px}
.tool h2{margin:0 0 10px;font-size:19px}
.tool h3{margin:16px 0 8px;font-size:15px;text-transform:uppercase;letter-spacing:.05em;color:var(--mut)}
.fields{display:grid;grid-template-columns:repeat(auto-fill,minmax(138px,1fr));gap:10px 12px;align-items:end}
.f label{display:block;font-size:14px;color:var(--mut);margin-bottom:3px}
.f input,.f select{width:100%;font:inherit;font-size:17px;padding:9px 10px;border:1px solid var(--line);border-radius:10px;background:var(--bg);color:var(--fg);min-height:44px}
.f .u{font-size:13px;color:var(--mut)}
.seg{display:inline-flex;border:1px solid var(--line);border-radius:10px;overflow:hidden}
.seg button{appearance:none;border:0;background:var(--card);color:var(--fg);font:inherit;font-size:14px;padding:8px 12px;cursor:pointer;min-height:40px}
.seg button[aria-pressed=true]{background:var(--acc);color:#fff}@media (prefers-color-scheme:dark){.seg button[aria-pressed=true]{color:#0f1a1e}}
.row{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:12px 0 0}
.btn{appearance:none;border:1px solid var(--line);background:var(--card);color:var(--fg);border-radius:10px;padding:9px 14px;font:inherit;font-size:15px;cursor:pointer;text-decoration:none;display:inline-block;min-height:42px}
.btn.p{background:var(--acc);border-color:var(--acc);color:#fff;font-weight:600}@media (prefers-color-scheme:dark){.btn.p{color:#0f1a1e}}
.res{margin-top:14px;border-top:1px solid var(--line);padding-top:12px}
.big{font-size:26px;font-weight:800;line-height:1.2;margin:0}
.sub{color:var(--mut);margin:4px 0 0;font-size:15px}
.opts{list-style:none;padding:0;margin:8px 0 0}
.opts li{padding:8px 0;border-bottom:1px solid var(--line);display:flex;flex-wrap:wrap;gap:2px 10px;align-items:baseline}
.opts li:last-child{border-bottom:0}
.opts b{font-size:18px;min-width:118px}
.opts .n2{flex:1 1 160px}
.opts small{flex-basis:100%;color:var(--mut);font-size:14px}
.steps{list-style:none;padding:0;margin:12px 0 0;counter-reset:s}
.step{border:1px solid var(--line);border-left:6px solid var(--line);border-radius:12px;padding:12px 14px;margin:10px 0;background:var(--card)}
.step.low{border-left-color:var(--low)}.step.high{border-left-color:var(--high)}.step.ok{border-left-color:var(--ok)}
.sh{display:flex;gap:8px;align-items:center;flex-wrap:wrap}.sh b{font-size:17px}
.chip{font-size:13px;font-weight:700;border-radius:99px;padding:2px 10px;margin-left:auto}
.chip.ok{background:var(--okbg);color:var(--ok)}.chip.low{background:var(--lowbg);color:var(--low)}.chip.high{background:var(--highbg);color:var(--high)}.chip.missing{background:var(--soft);color:var(--mut)}
.rd{margin:4px 0;color:var(--mut);font-size:15px}.do{margin:8px 0 0;font-weight:600}
.note{font-size:15px;color:var(--mut);margin:8px 0 0}
.meter{position:relative;height:12px;border-radius:99px;margin:26px 0 8px;background:linear-gradient(90deg,var(--high) 0 25%,var(--ok) 25% 75%,var(--low) 75%)}
.meter i{position:absolute;top:-7px;width:4px;height:26px;margin-left:-2px;background:var(--fg);border-radius:2px}
.meter span{position:absolute;top:-26px;transform:translateX(-50%);font-weight:700;font-size:14px;white-space:nowrap}
.warn{background:var(--lowbg);border-radius:10px;padding:10px 12px;font-size:15px;margin:12px 0}
.safe{background:var(--soft);border-radius:10px;padding:10px 12px;font-size:15px;margin:12px 0}
.tw{overflow-x:auto;margin:10px 0}
table{border-collapse:collapse;width:100%;font-size:15px}td,th{border-bottom:1px solid var(--line);padding:7px 8px;text-align:right;white-space:nowrap}
th:first-child,td:first-child{text-align:left}thead th{font-size:13px;color:var(--mut);font-weight:600;vertical-align:bottom;white-space:normal}
table.txt td,table.txt th{text-align:left;white-space:normal;vertical-align:top}
.cap{font-size:13px;color:var(--mut);margin:-4px 0 12px}
.list{padding-left:20px}.list li{margin:5px 0}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:10px;padding:0;list-style:none}
.grid a{display:block;height:100%;border:1px solid var(--line);border-radius:12px;padding:12px 14px;background:var(--card);text-decoration:none;color:var(--fg)}
.grid a b{color:var(--acc);display:block}.grid a span{font-size:14px;color:var(--mut)}
.muted{color:var(--mut)}.small{font-size:14px}
.hist td,.hist th{padding:6px 5px;font-size:14px}
.ad{min-height:120px;margin:20px 0}
.partner{font-size:15px;border:1px dashed var(--line);border-radius:10px;padding:10px 12px;margin:12px 0}
.buy{font-size:15px;margin:10px 0}
footer{max-width:820px;margin:0 auto;padding:20px 16px 40px;border-top:1px solid var(--line);color:var(--mut);font-size:14px}
footer a{color:var(--mut)}
@media print{header.top,footer,.row,.noprint,nav,.ad,.partner,.buy{display:none!important}body{background:#fff;color:#000}.tool,.step{border-color:#999}}
`;

const BRAND_SVG = '<svg viewBox="0 0 32 32" aria-hidden="true"><rect x="13" y="1" width="6" height="19" rx="2" fill="#0b6b83"/><rect x="13" y="6" width="6" height="3" fill="#f2c14e"/><rect x="13" y="11" width="6" height="3" fill="#e2725b"/><rect x="13" y="16" width="6" height="3" fill="#7bc8a4"/><path d="M2 24c3-3 6-3 9 0s6 3 9 0 6-3 10 0v6H2z" fill="#6fcfe6"/></svg>';

const NAV = [['/', 'Dosing plan'], ['/calculators/', 'Calculators'], ['/pool-sizes/', 'Pool sizes'], ['/guides/', 'Guides'], ['/how-we-calculate/', 'The maths']];

/** One "Where to get it" link, shown only when the owner has set a partner link for `key`. */
export function partner(key, lead) {
  const p = MONEY.partners[key];
  if (!p || !/^https:\/\//.test(p.url || '')) return '';
  return `<p class="partner">${esc(lead)} <a href="${esc(p.url)}" rel="sponsored nofollow noopener" target="_blank" data-partner="${esc(key)}">${esc(p.name)}</a>. <span class="muted small">We may earn a commission if you buy. It never changes a dose.</span></p>`;
}

/**
 * Plain Amazon search link for a generic product (never a brand). No affiliate tag yet.
 * When the owner joins Amazon Associates, add `&tag=...` here AND add the
 * "As an Amazon Associate I earn from qualifying purchases." line to buyLinks(): they go together.
 */
export const amazonSearch = (query) => `https://www.amazon.com/s?k=${encodeURIComponent(query).replace(/%20/g, '+')}`;

/** A small "Where to buy" line. items: [[label, search query], ...] with generic product names only. */
export function buyLinks(items) {
  if (!items || !items.length) return '';
  return `<p class="buy noprint">Where to buy: ${items.map(([label, q]) => `<a href="${esc(amazonSearch(q))}" rel="nofollow noopener" target="_blank">${esc(label)}</a>`).join(' · ')} <span class="muted small">(Amazon search)</span></p>`;
}

/** An ad slot, only when AdSense is switched on. Fixed height so the page does not jump. */
export const adSlot = () => (MONEY.adsenseClient
  ? `<div class="ad noprint"><ins class="adsbygoogle" style="display:block" data-ad-client="${esc(MONEY.adsenseClient)}" data-ad-format="auto" data-full-width-responsive="true"></ins><script>(adsbygoogle=window.adsbygoogle||[]).push({});</script></div>`
  : '');

/** A dose chart. head: column titles; rows: arrays of cells (first cell is the row label). */
export function table(head, rows, caption, cls = '') {
  return `<div class="tw"><table${cls ? ` class="${cls}"` : ''}><thead><tr>${head.map((h) => `<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c, i) => (i ? `<td>${c}</td>` : `<th scope="row">${c}</th>`)).join('')}</tr>`).join('')}</tbody></table></div>${caption ? `<p class="cap">${caption}</p>` : ''}`;
}

export const SAFETY = `<div class="safe"><b>Handle with care.</b> Add one chemical at a time with the pump running. Never mix chemicals together, and never mix different kinds of chlorine. Pour chemicals into water, never water onto chemicals. Wear glasses and gloves for acid and shock. The product label always wins over any calculator.</div>`;

/**
 * Full HTML page. o: path, title, description, body (main inner HTML), nav (active nav path),
 * tool (true = load the calculator script), noindex, jsonld.
 */
export function page(o) {
  const url = SITE.url + o.path;
  const navHtml = NAV.map(([href, label]) => `<a href="${href}"${o.nav === href ? ' aria-current="page"' : ''}>${label}</a>`).join('');
  return `<!doctype html>
<html lang="en-US">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
${GA_SNIPPET}<title>${esc(o.title)}</title>
<meta name="description" content="${esc(o.description)}">
<link rel="canonical" href="${esc(url)}">
${o.noindex ? '<meta name="robots" content="noindex">' : '<meta name="robots" content="max-image-preview:large">'}
${o.path === '/' ? `<meta name="impact-site-verification" value="382f920d-c2ee-4ba3-8f0b-7e8df36e6bf3">\n` : ''}${SITE.gscToken && o.path === '/' ? `<meta name="google-site-verification" content="${esc(SITE.gscToken)}">\n` : ''}<meta property="og:type" content="website">
<meta property="og:site_name" content="${esc(SITE.name)}">
<meta property="og:title" content="${esc(o.title)}">
<meta property="og:description" content="${esc(o.description)}">
<meta property="og:url" content="${esc(url)}">
<meta property="og:image" content="${SITE.url}/assets/og.png">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#0b6b83">
<link rel="icon" href="/assets/icon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/assets/icon-180.png">
<link rel="manifest" href="/manifest.webmanifest">
<style>${CSS}</style>
${o.tool ? '<link rel="modulepreload" href="/assets/chem.js">\n<script type="module" src="/assets/app.js"></script>\n' : ''}${MONEY.adsenseClient ? `<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${esc(MONEY.adsenseClient)}" crossorigin="anonymous"></script>\n` : ''}${o.jsonld ? `<script type="application/ld+json">${JSON.stringify(o.jsonld).replace(/</g, '\\u003c')}</script>\n` : ''}</head>
<body>
<a class="skip" href="#main">Skip to the calculator</a>
<header class="top"><a class="brand" href="/">${BRAND_SVG}${esc(SITE.name)}</a><nav aria-label="Main">${navHtml}</nav></header>
<main id="main">
${o.body}
</main>
<footer>
<p>${esc(SITE.name)} is a free set of pool calculators. Every dose is worked out from the chemistry and checked against the figures the pool trade publishes; <a href="/how-we-calculate/">the maths and sources are here</a>. Results are estimates for a typical residential pool. Test again after every addition and follow the product label.</p>
<p><a href="/about/">About</a> · <a href="/privacy/">Privacy</a> · <a href="/calculators/">All calculators</a> · <a href="/guides/">Guides</a> · © ${esc(SITE.owner)}</p>
</footer>
</body>
</html>
`;
}
