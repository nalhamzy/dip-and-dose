// Home (the dosing plan), the maths page, about, privacy and the 404.
import { CHECKED, SITE } from './config.mjs';
import { SAFETY, adSlot, buyLinks, page, partner, table } from './layout.mjs';
import { CALCS } from './calculators.mjs';
import { C, L, acid, calhypo, cards, dryAcid, faqHtml, faqLd, liquid, us } from './parts.mjs';

const T = C.targets({ sanitizer: 'chlorine', surface: 'plaster' });

export function homePage(guides) {
  const path = '/';
  const title = 'Pool Chemical Calculator: Exact Doses From Your Test';
  const description = 'Type in your pool test and get every dose, in the order to add them: chlorine, pH, alkalinity, calcium, stabiliser and salt. Free, no sign-up.';
  const faq = [
    ['In what order should I add pool chemicals?', 'Alkalinity first, then pH, then calcium hardness, then stabiliser, then salt if you have a cell, and chlorine last. Alkalinity steers pH, so fixing it first often fixes pH too. Chlorine goes last because every other correction changes how well it works. Add one at a time with the pump running, and retest between steps.'],
    ['How do I know how many gallons my pool holds?', 'Use the <a href="/pool-volume-calculator/">volume calculator</a> with the length, width and water depth, or look your pool up in the <a href="/pool-sizes/">size chart</a>. The plan saves the answer so you only do it once.'],
    ['Is this free? Do I need an account?', 'It is free and there is no account. Your pool and your test log are stored in your own browser, not on our servers.'],
    ['How accurate are the doses?', 'Each dose is worked out from the chemistry and matched against published health-department dosing charts; the checks are listed on <a href="/how-we-calculate/">the maths page</a>. The limits are your volume estimate and your test kit. Add part of a large dose, retest, then finish.'],
    ['Can I use test strips?', 'Yes, for a quick check. Strips are coarse on chlorine and stabiliser, the two readings that matter most, so for a green or cloudy pool, or once a month, use a drop test kit.'],
  ];
  const body = `<h1>Pool chemical calculator: your test in, your doses out</h1>
<p class="lead">Enter your pool and today's readings. You get one plan: what to add, how much, and in what order. It remembers your pool for next time.</p>
<div class="tool" data-tool="planner"><noscript>This planner needs JavaScript. The <a href="/calculators/">calculator pages</a> have dose charts you can read without it.</noscript></div>
${partner('test', 'Need a better test kit?')}
${buyLinks([['Test strips', 'pool test strips'], ['Drop test kit', 'pool drop test kit chlorine cya']])}
<h2>What makes this different</h2>
<ul class="list">
<li><b>One plan from one test.</b> Not a tab per chemical: every reading is checked together and the fixes are put in the order that works.</li>
<li><b>Chlorine judged against stabiliser.</b> The right free chlorine level depends on your stabiliser (CYA) reading. A flat "1 to 3 ppm" leaves many pools under-chlorinated.</li>
<li><b>Every product, real amounts.</b> Liquid chlorine, bleach, cal-hypo or dichlor; muriatic or dry acid; soda ash or borax. Pick what is in your shed.</li>
<li><b>A balance score.</b> The Langelier index tells you if the water will etch plaster or leave scale, even when each reading looks fine.</li>
<li><b>Nothing to sign up for.</b> Your pool and test log stay in your browser.</li>
</ul>
<h2>The right levels</h2>
${table(['Reading', 'Range', 'Aim for'], [
    ['Free chlorine', 'at least 2 ppm, or 5% of stabiliser if higher', 'a little above the floor'],
    ['Combined chlorine', `${T.cc.max} ppm or less`, '0'],
    ['pH', `${T.ph.min} to ${T.ph.max}`, `${T.ph.aim}`],
    ['Total alkalinity', `${T.ta.min} to ${T.ta.max} ppm`, `${T.ta.aim} ppm`],
    ['Calcium hardness', '200 to 400 ppm (plaster); 150 to 400 (vinyl, fiberglass)', '300 / 200 ppm'],
    ['Stabiliser (CYA)', '30 to 60 ppm; 60 to 90 with a salt cell', '40 / 70 ppm'],
    ['Salt', 'what your cell manual says', 'often 3,200 ppm'],
  ], 'More detail in the <a href="/guides/pool-chemical-levels-chart/">levels chart</a>.', 'txt')}
<h2>Single calculators</h2>
${cards(CALCS.map((c) => [`/${c.slug}/`, c.name, c.blurb]))}
${adSlot()}
<h2>Guides</h2>
${cards(guides.map((g) => [`/guides/${g.slug}/`, g.h1, g.card || '']))}
${faqHtml(faq)}
${SAFETY}`;
  return {
    path, title, description,
    html: page({
      path, title, description, body, nav: '/', tool: true,
      jsonld: { '@context': 'https://schema.org', '@graph': [
        { '@type': 'WebSite', name: SITE.name, url: SITE.url + '/' },
        { '@type': 'WebApplication', name: 'Pool chemical calculator', url: SITE.url + '/', applicationCategory: 'UtilitiesApplication', operatingSystem: 'Any', offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' } },
        faqLd(faq),
      ] },
    }),
  };
}

const SOURCES = [
  ['Indiana Department of Health, "Water Chemistry Adjustment Guide" (dose chart per 10,000 gallons)', 'https://www.in.gov/health/eph/files/Chemical_adjustment_pool.pdf', 'Baking soda, acid, stabiliser, calcium chloride and chlorine doses'],
  ['Yakima County (Washington) Health District, chemical dosing chart', 'https://yakimacounty.us/DocumentCenter/View/1195/Chemical-Dosing-PDF', 'Second check on the same doses; soda ash rule of thumb'],
  ['US Environmental Protection Agency, accepted label for a 12.5% sodium hypochlorite pool chlorine', 'https://www3.epa.gov/pesticides/chem_search/ppls/010897-00026-20190627.pdf', 'Liquid chlorine: about 10 fl oz per 10,000 gallons per ppm'],
  ['CDC, Model Aquatic Health Code, 5th edition (2024)', 'https://www.cdc.gov/model-aquatic-health-code/media/pdfs/2024/11/5th-Ed-MAHC-Code-508.pdf', 'Free chlorine floors (1 ppm; 2 ppm with stabiliser), 10 ppm ceiling, combined chlorine 0.4 ppm, alkalinity from 60 ppm, stabiliser at or under 90 ppm. Written for public pools'],
  ['Falk, Blatchley, Kuechler, Meyer, Pickens and Suppes, "Assessing the Impact of Cyanuric Acid on Bather\'s Risk of Gastrointestinal Illness at Swimming Pools", Water 2019, 11(6), 1314', 'https://www.mdpi.com/2073-4441/11/6/1314/html', 'Stabiliser no more than 20 times free chlorine (the 5% floor)'],
  ['J. A. Wojtowicz, "Swimming Pool and Spa Water Chemical Adjustments", Journal of the Swimming Pool and Spa Industry', 'https://poolhelp.com/wp-content/uploads/2024/09/8-1-Chemical-Adjustments.pdf', 'Calculated acid tables that our pH model is tested against'],
  ['Pacific Northwest National Laboratory, Building America Solution Center, "Variable Speed Pool Pumps"', 'https://basc.pnnl.gov/resource-guides/variable-speed-pool-pumps', 'Turnover and flow guidance for home pools'],
];

export function mathsPage() {
  const path = '/how-we-calculate/';
  const title = 'How We Calculate Pool Doses: Formulas and Sources';
  const description = 'Every formula behind the pool calculators, the published dosing charts each one is checked against, and the places where we differ and why.';
  const per = (label, amount, chart) => [label, amount, chart];
  const l = L(10000);
  const body = `<h1>How we calculate, and what we check it against</h1>
<p class="lead">A dose of acid or chlorine has to be right. This page shows every formula the calculators use and the published charts each result is tested against. Last checked ${CHECKED}.</p>
<h2>The approach</h2>
<p>Doses are worked out from the chemistry itself: the molar mass of each product and the reaction it undergoes, not a copied chart. Then an automated test compares each result with figures published by health departments and the pool trade, and the site will not build if any of them drifts. The same code produces the charts on each page and runs the calculators in your browser, so a chart and a calculator cannot disagree.</p>
<h2>Doses per 10,000 gallons, against published charts</h2>
${table(['Dose', 'Ours', 'Published'], [
    per('Salt, +1,000 ppm', us({ g: C.saltDose(l, 1000) }), '83 lb'),
    per('Baking soda, +10 ppm alkalinity', us({ g: C.bakingSodaDose(l, 10) }), '1.4 lb (Indiana); 1.5 lb (Yakima)'),
    per('Muriatic acid 31.45%, −10 ppm alkalinity', us(C.acidForAlkalinity(l, 10, acid)), '26 fl oz (Indiana)'),
    per('Dry acid 93%, −10 ppm alkalinity', us(C.acidForAlkalinity(l, 10, dryAcid)), '2.1 lb (Indiana)'),
    per('Stabiliser, +10 ppm', us({ g: C.cyaDose(l, 10) }), '13 oz (Indiana, Yakima)'),
    per('Calcium chloride 77%, +10 ppm hardness', us({ g: C.calciumDose(l, 10, 0.77) }), '1.2 lb (Indiana); 1.25 lb (Yakima)'),
    per('Liquid chlorine 12.5%, +1 ppm', us({ ml: C.chlorineDose(l, 1, liquid).ml }), 'about 10 fl oz (EPA label)'),
    per('Cal-hypo 68%, +1 ppm', us({ g: C.chlorineDose(l, 1, calhypo).g }), '2 oz for 67% (Indiana)'),
    per('Dichlor 56%, +1 ppm', us({ g: C.chlorineDose(l, 1, C.chlorineById('dichlor-56')).g }), '2.4 oz (Indiana)'),
    per('Muriatic acid 31.45%, pH 7.8 to 7.5, alkalinity 100, stabiliser 50', us({ ml: C.acidForPh(l, { ph: 7.8, ta: 100, cya: 50, tds: 1000 }, 7.5, acid).ml }), 'about 10.3 fl oz (Wojtowicz tables)'),
  ], 'Sources are listed at the end of the page.', 'txt')}
<h2>The formulas</h2>
<h3>Anything measured in ppm of the product itself: salt, stabiliser</h3>
<p>1 ppm is 1 milligram per litre. Grams to add = ppm rise × litres ÷ 1,000.</p>
<h3>Chlorine</h3>
<p>Liquid: strength is "trade percent", so one gallon of 12.5% raises 10,000 gallons by 12.5 ppm. Granules: grams = ppm × litres ÷ 1,000 ÷ available chlorine. Side effects: dichlor adds 0.9 ppm of stabiliser per ppm of chlorine and trichlor 0.6 (from the molecules); cal-hypo adds about 0.8 ppm of calcium hardness per ppm (the trade's published figure; the pure molecule gives 0.7 and the product carries extra lime).</p>
<h3>Alkalinity and calcium</h3>
<p>Both are reported "as calcium carbonate" (50 grams per equivalent). Baking soda: one equivalent per 84 g. Acid: one equivalent per 36.5 g of hydrogen chloride, or per 120 g of sodium bisulfate, adjusted for strength and density. Calcium chloride: 111 g per 100 g of hardness, divided by purity.</p>
<h3>pH</h3>
<p>pH is not linear, so there is no fixed "ounces per 0.1". We model the buffers in pool water: carbonate (from total alkalinity), cyanurate (from stabiliser) and borate, with acid constants corrected for salt content by the Davies equation. The acid dose is the change in alkalinity between your pH and your target for the same water. The result is tested against Wojtowicz's calculated tables and lands within half a fluid ounce.</p>
<p><b>Where we differ from the simple charts:</b> county charts give flat rules such as "12 fl oz of acid per 0.2 pH" or "6 oz of soda ash per 0.2 pH" with no alkalinity stated. Our acid figure is usually lower than the flat rule at normal alkalinity and higher at high alkalinity. Our soda ash figure is usually higher than the flat rule, because the model treats the water as still; in a real pool pH keeps climbing after the dose as carbon dioxide escapes. That is why the calculator says to add half the soda ash, wait and retest.</p>
<h3>Water balance (LSI)</h3>
<p>LSI = pH − pHs, with pHs = 9.3 + A + B − (C + D). A is the dissolved-solids factor (0.2 at 1,000 ppm, corrected for salt by the Davies equation, which reproduces the trade's table: 12.1 under 1,000 ppm, 12.35 at 3,000). B = −13.12 × log₁₀(°C + 273) + 34.55. C = log₁₀(calcium hardness) − 0.4. D = log₁₀(carbonate alkalinity), which is total alkalinity minus the cyanurate share (about a third of the stabiliser reading at pH 7.5). Balanced is −0.3 to +0.3.</p>
<h3>Volume, pump and heater</h3>
<p>Volume = surface area × average water depth × 7.48 gallons per cubic foot. Pump flow = gallons ÷ (turnover hours × 60). Heater = surface area × temperature rise × 12 BTU per hour, the US Department of Energy's Energy Saver rule for a rise of 1 to 1.25 °F per hour in a 3.5 mph wind (that page is no longer online, so it is not linked below).</p>
<h2>Targets, and which are rules of thumb</h2>
${table(['Target', 'Where it comes from'], [
    ['Free chlorine at least 1 ppm; at least 2 ppm with stabiliser; 10 ppm ceiling for swimming', 'CDC Model Aquatic Health Code (written for public pools)'],
    ['Free chlorine at least 5% of stabiliser', 'Falk et al. 2019, the code committee\'s paper. The code itself adopted a looser limit'],
    ['Our dose target above that floor (about 7.5% of stabiliser plus headroom)', 'Our choice, so a daily dose does not dip below the floor. Not from a code'],
    ['Shock level: 40% of stabiliser, at least 10 ppm', 'A rule of thumb from pool-owner practice. Not from a code'],
    ['Combined chlorine 0.4 ppm or less', 'CDC Model Aquatic Health Code'],
    ['pH 7.2 to 7.8', 'Industry and product-label range. The CDC code allows 7.0 to 7.8'],
    ['Alkalinity 60 to 120 ppm', 'The code allows 60 to 180; we flag above 120 because pH tends to climb'],
    ['Calcium 200 to 400 ppm for plaster', 'Industry guidance'],
    ['Stabiliser 30 to 60 ppm; 60 to 90 for salt pools', 'Industry guidance; the code caps public pools at 90'],
    ['Salt', 'Set by each salt cell maker. Many ask for 2,700 to 3,400 ppm; some for 3,600 or more'],
  ], '', 'txt')}
<h2>Limits</h2>
<ul class="list"><li>Your volume is an estimate, and home test kits read pH to about 0.2 and chlorine to about 0.5 ppm. No calculator can be more exact than its inputs.</li><li>Product strengths vary. Liquid chlorine weakens with age and heat. Check the label.</li><li>These tools are for home pools. Public pools follow their local health code.</li><li>If a result looks wrong, do not add it. Retest, and tell us: ${SITE.contact}.</li></ul>
${SAFETY}
<h2>Sources</h2>
<ol class="list">${SOURCES.map(([name, url, use]) => `<li><a href="${url}" rel="noopener">${name.replace(/&/g, '&amp;')}</a>. <span class="muted">${use}.</span></li>`).join('')}</ol>`;
  return { path, title, description, html: page({ path, title, description, body, nav: path }) };
}

export function aboutPage() {
  const path = '/about/';
  const title = 'About Dip & Dose';
  const description = 'Dip & Dose is a free pool calculator site: one plan from one water test, worked out from the chemistry and checked against published dosing charts.';
  const body = `<h1>About ${SITE.name.replace('&', '&amp;')}</h1>
<p class="lead">You dip a test strip, you get six numbers, and then what? ${SITE.name.replace('&', '&amp;')} turns those numbers into a short list: what to add, how much, in what order.</p>
<h2>What it is</h2>
<p>A free set of pool calculators that share one saved pool. The home page takes a whole water test and returns one plan. Each single calculator does one job with a dose chart you can read without typing anything.</p>
<h2>How it is made</h2>
<p>The doses come from the chemistry, and an automated test checks them against charts published by health departments before the site is allowed to build. <a href="/how-we-calculate/">Every formula and source is listed here.</a></p>
<h2>What it is not</h2>
<p>It is not a substitute for the label on the product, for your equipment manuals, or for a pool professional when something is seriously wrong. It is for home pools; public pools follow their local health code.</p>
<h2>How it pays for itself</h2>
<p>The calculators are free. Some pages may show ads or a clearly marked link to a product, and we may earn a commission if you buy through one. That never changes a dose or a recommendation: the maths does not know what is for sale.</p>
<h2>Who runs it</h2>
<p>${SITE.name.replace('&', '&amp;')} is built and run by ${SITE.owner}, a small software studio. Found a wrong number? Write to <a href="mailto:${SITE.contact}">${SITE.contact}</a> and we will check it.</p>`;
  return { path, title, description, html: page({ path, title, description, body }) };
}

export function privacyPage() {
  const path = '/privacy/';
  const title = 'Privacy: What Dip & Dose Stores';
  const description = 'Dip & Dose has no accounts. Your pool and test log are stored only in your own browser. This page lists what is and is not collected.';
  const body = `<h1>Privacy</h1>
<p class="lead">There are no accounts and no sign-up. What you type stays on your device.</p>
<h2>What is stored, and where</h2>
<ul class="list"><li><b>Your pool and your test log</b> are saved in your browser's local storage so the calculators remember them. They are not sent to us. Clearing your browser data for this site deletes them.</li>
<li><b>A link you copy</b> with "Copy link to this plan" contains the readings you entered, so anyone you send it to can see them. It contains nothing else.</li></ul>
<h2>What we receive</h2>
<p>Like any website, the company that hosts these pages receives standard request logs (IP address, browser type, the page asked for). We do not combine them with anything else.</p>
<p>We use Google Analytics to count visits: which pages are viewed, the rough country and the type of device. We don't sell data. In the EU, UK and Switzerland it runs without analytics cookies. Outside those places Google Analytics may set its own cookies. It also counts clicks on partner links, by partner name and page only.</p>
<h2>Ads and links</h2>
<p>If ads are shown, the ad provider (Google) may use cookies to choose them; you can manage that at <a href="https://adssettings.google.com/" rel="noopener">adssettings.google.com</a>. Product links marked as sponsored go to the seller's own site, which has its own privacy policy.</p>
<h2>Contact</h2>
<p><a href="mailto:${SITE.contact}">${SITE.contact}</a>. Last updated ${CHECKED}.</p>`;
  return { path, title, description, html: page({ path, title, description, body }) };
}

export function notFoundPage() {
  const path = '/404.html';
  const title = 'Page Not Found | Dip & Dose';
  const description = 'That page does not exist. Start from the pool dosing plan or the list of calculators.';
  const body = `<h1>That page is not here</h1>
<p class="lead">Try one of these instead.</p>
${cards([['/', 'Dosing plan', 'A whole water test, every dose in order'], ['/calculators/', 'All calculators', 'Volume, salt, chlorine, pH and more'], ['/pool-sizes/', 'Pool sizes', 'Gallons for standard pools'], ['/guides/', 'Guides', 'Fix water problems step by step']])}`;
  return { path, title, description, html: page({ path, title, description, body, noindex: true }) };
}
