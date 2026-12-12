import { C, acid, both, dryAcid } from '../parts.mjs';
import { table } from '../layout.mjs';

const TUBS = [300, 400, 500, 600];
const dichlor = C.chlorineById('dichlor-56');
const bleach = C.chlorineById('bleach-6');
const spoon = (ml) => `${C.fmtSpoons(ml) || C.fmtVolume(ml)} <span class="muted">(${C.fmtVolume(ml, true)})</span>`;
const per = (f) => TUBS.map((g) => f(C.galToL(g)));
const W = { ph: 7.5, ta: 80, ch: 150, cya: 30, tds: 1500 };
const score = (w, t) => { const v = C.lsi({ ...w, tempF: t }); return `${v > 0 ? '+' : ''}${v.toFixed(2)}`; };
// Dichlor every day: 3 ppm a day for 30 days in 400 gallons.
const month = C.chlorineDose(C.galToL(400), 3 * 30, dichlor);

export default {
  slug: 'hot-tub-chemical-chart',
  published: '2026-12-12',
  title: 'Hot Tub Chemical Chart: Doses for 300 to 600 Gallons',
  description: 'Hot tub chemical amounts for 300 to 600 gallons in teaspoons and grams: chlorine, baking soda, acid, calcium, and why dichlor builds up.',
  h1: 'Hot tub chemical chart',
  card: 'Teaspoon-size doses for 300 to 600 gallon tubs',
  lede: 'Pool charts are written per 10,000 gallons. A hot tub holds 300 to 600, so the same chemistry comes out in teaspoons and grams, and a small slip is a big overdose. These amounts are worked out by the same code as our pool calculators.',
  body: () => `<h2>The chart</h2>
${table(['To do this', ...TUBS.map((g) => `${g} gal`)], [
    ['Raise chlorine 1 ppm: dichlor granules 56%', ...per((l) => both({ g: C.chlorineDose(l, 1, dichlor).g }))],
    ['Raise chlorine 1 ppm: plain bleach 6%', ...per((l) => spoon(C.chlorineDose(l, 1, bleach).ml))],
    ['Raise alkalinity 10 ppm: baking soda', ...per((l) => both({ g: C.bakingSodaDose(l, 10) }))],
    ['Lower alkalinity 10 ppm: muriatic acid 31.45%', ...per((l) => spoon(C.acidForAlkalinity(l, 10, acid).ml))],
    ['Lower alkalinity 10 ppm: dry acid', ...per((l) => both(C.acidForAlkalinity(l, 10, dryAcid)))],
    ['Lower pH 7.8 to 7.5: dry acid (alkalinity 80)', ...per((l) => both({ g: C.acidForPh(l, { ...W, ph: 7.8 }, 7.5, dryAcid).g }))],
    ['Raise pH 7.2 to 7.5: soda ash (alkalinity 80)', ...per((l) => both({ g: C.sodaAshForPh(l, { ...W, ph: 7.2 }, 7.5).g }))],
    ['Raise calcium 10 ppm: calcium chloride 77%', ...per((l) => both({ g: C.calciumDose(l, 10, 0.77) }))],
  ], 'Granules are given by weight because a spoonful of granules weighs different amounts from product to product. A kitchen scale that reads in grams is worth having.', 'txt')}
<p>Not sure of your volume? The tub's manual or the maker's spec sheet gives it, or <a href="/guides/hot-tub-volume-calculator/">measure it</a>. Seats and footwells take up a lot of room, so a tub's outside size overstates the water.</p>
<h2>Dichlor builds up fast in a small tub</h2>
<p>Dichlor is the usual hot tub chlorine, and it brings stabiliser with it: ${dichlor.cya.toFixed(1)} ppm for every 1 ppm of chlorine. In a pool that is a slow creep. In a hot tub, with hot water and bathers using chlorine quickly, it adds up within weeks:</p>
${table(['Dichlor use in a 400 gallon tub', 'Chlorine added', 'Stabiliser added'], [
    ['3 ppm a day for 30 days', `${3 * 30} ppm`, `${Math.round(month.cya)} ppm`],
  ], `That is ${both({ g: month.g })} of dichlor over the month.`, 'txt')}
<p>As stabiliser rises, the same free chlorine reading does less work, which is why an old tub of water can smell and turn cloudy even with chlorine in it. Two ways out: drain and refill (in a hot tub that is cheap and quick), or switch to plain bleach for daily doses once stabiliser reaches about 30 to 50 ppm, since bleach adds none.</p>
<h2>Hot water scales more</h2>
<p>The balance score (LSI) rises with temperature: the same water scores about ${(C.lsi({ ...W, tempF: 104 }) - C.lsi({ ...W, tempF: 80 })).toFixed(2)} higher at 104 °F than at 80 °F. Water that is balanced in a pool can scale in a hot tub, and water that would be a little corrosive in a pool can be fine:</p>
${table(['Water', 'At 80 °F', 'At 104 °F'], [
    [`pH ${W.ph}, alkalinity ${W.ta}, calcium ${W.ch}`, score(W, 80), score(W, 104)],
    [`pH 7.8, alkalinity 100, calcium 250`, score({ ...W, ph: 7.8, ta: 100, ch: 250 }, 80), score({ ...W, ph: 7.8, ta: 100, ch: 250 }, 104)],
  ], `Stabiliser ${W.cya} ppm, dissolved solids ${W.tds.toLocaleString('en-US')} ppm. Balanced is −0.3 to +0.3.`)}
<p>So keep pH, alkalinity and calcium toward the lower half of their ranges in a hot tub, and check the score at the temperature you actually run. The <a href="/lsi-calculator/">LSI calculator</a> takes any temperature.</p>
<h2>What this chart does not cover</h2>
<ul class="list"><li><b>Bromine.</b> Many tubs run bromine instead of chlorine. It is dosed differently; follow the label.</li>
<li><b>The chlorine level to keep.</b> Use the range on your sanitizer's label and in the tub's manual. Hot water and bathers use chlorine fast, so it needs checking before every soak.</li>
<li><b>Tablets.</b> Trichlor tablets are too acidic and add too much stabiliser for most tubs. Use them only if the tub maker says so.</li></ul>
<h2>Adding chemicals to a hot tub</h2>
<ol class="list"><li>Take the cover off and run the jets.</li><li>Measure carefully, add one chemical at a time, and dissolve granules in a cup of tub water first.</li><li>Wait 15 to 20 minutes with the jets running before testing or adding the next one.</li><li>Leave the cover open for a while after adding chlorine, so fumes do not collect under it.</li></ol>`,
  faq: [
    ['How much bleach do I put in a hot tub?', `For a 400 gallon tub, ${C.fmtSpoons(C.chlorineDose(C.galToL(400), 1, bleach).ml)} of plain 6% bleach raises free chlorine by 1 ppm, so a 3 ppm top-up is ${C.fmtSpoons(C.chlorineDose(C.galToL(400), 3, bleach).ml)}. Use plain unscented bleach only.`],
    ['Can I use pool chemicals in a hot tub?', 'The chemicals are the same: chlorine, baking soda, soda ash, acid, calcium chloride. Only the amounts change, and they are small. The exception is trichlor tablets, which are too acidic for most tubs.'],
    ['Why is my hot tub cloudy when the chlorine reads fine?', 'Often high stabiliser from months of dichlor, high calcium scaling out in the hot water, or a dirty filter. Check stabiliser and the balance score; if stabiliser is high, a drain and refill is usually the quickest fix.'],
  ],
  related: ['/guides/hot-tub-volume-calculator/', '/lsi-calculator/', '/pool-chlorine-calculator/', '/pool-stabilizer-calculator/'],
};
