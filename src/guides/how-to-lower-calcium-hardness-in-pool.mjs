import { C, SIZES, n } from '../parts.mjs';
import { table } from '../layout.mjs';

const T = C.targets({ sanitizer: 'chlorine', surface: 'plaster' });
const pct = (x) => (x > 0 ? `${Math.round(x * 100)}%` : 'not possible');
/** Share to replace; 0 when the fill water is as hard as the aim, because dilution cannot get there. */
const share = (now, to, fill) => (fill >= to ? 0 : C.drainShare(now, to, fill));
const hypo = C.chlorineById('calhypo-68');
const ph0 = (ch, ta, tempF = 85) => C.phForLsi({ ta, ch, cya: 40, tempF, tds: 1000 }, 0);
const fmtPh = (v) => (Number.isNaN(v) ? 'under 6.5' : v.toFixed(1));

export default {
  slug: 'how-to-lower-calcium-hardness-in-pool',
  published: '2026-12-13',
  title: 'How to Lower Calcium Hardness in a Pool: Drain Chart',
  description: 'High pool calcium only comes down with softer water. How much to replace for your fill water, and the pH that stops scale if you cannot drain.',
  h1: 'How to lower calcium hardness in a pool',
  card: 'Water to replace for your fill water, or the pH that stops scale',
  lede: 'No chemical takes calcium out of pool water. You can replace some of it with softer water, or you can hold pH and alkalinity low enough that the calcium stays dissolved instead of turning into scale. Which one works depends on your fill water. Enter your reading below, then use the charts.',
  tool: 'calcium',
  body: () => `<h2>First: is it really too high?</h2>
<p>Most pools do well between ${T.ch.min} and ${T.ch.max} ppm. Above that, high calcium is a problem only if it causes scale: white crust at the waterline, rough plaster, cloudy water, or scale on the salt cell or heater. Whether that happens depends on pH, alkalinity and temperature as well. The <a href="/lsi-calculator/">balance score (LSI)</a> puts them together. If the score sits at zero or a little below, high calcium is doing no harm.</p>
<p>Test strips often read total hardness (calcium plus magnesium), which runs higher than calcium alone. Check with a calcium drop test before you drain.</p>
<h2>Test your fill water first</h2>
<p>Draining only helps if the new water is softer than the target. Test a glass of tap or well water for calcium. The share to replace depends on it:</p>
${table(['Pool now, aim', 'Fill water 50 ppm', 'Fill water 150 ppm', 'Fill water 250 ppm', 'Fill water 350 ppm'], [[600, 400], [800, 400], [1000, 400], [600, 300], [800, 300]].map(([now, to]) => [`${n(now)} to ${to} ppm`, ...[50, 150, 250, 350].map((f) => pct(share(now, to, f)))]), 'Share of the pool to replace. "Not possible" means the fill water is as hard as the aim or harder, so dilution cannot reach it.')}
<p>For a ${n(20000)} gallon pool going from 800 to 400 ppm with 150 ppm fill water, that is ${n(20000 * C.drainShare(800, 400, 150))} gallons. If the share is more than you can drain at once, do it in rounds and retest between them. Ask your pool builder how low the water can safely go.</p>
<h2>Gallons to replace by pool size</h2>
${table(['Pool', '600 to 400 ppm', '800 to 400 ppm', '1,000 to 400 ppm'], SIZES.map((g) => [`${n(g)} gal`, ...[600, 800, 1000].map((now) => `${n(g * C.drainShare(now, 400, 150))} gal`)]), 'With fill water at 150 ppm calcium. Use the calculator above for your own fill water.')}
<h2>If you cannot drain: hold pH low enough</h2>
<p>When fill water is hard, or draining is not an option, keep the water from scaling instead. Scale forms when the balance score goes above zero, and pH is the easiest lever. This is the highest pH that keeps the score at zero:</p>
${table(['Calcium', 'Alkalinity 60, 85 °F', 'Alkalinity 80, 85 °F', 'Alkalinity 80, 95 °F'], [400, 500, 600, 800, 1000].map((ch) => [`${n(ch)} ppm`, fmtPh(ph0(ch, 60)), fmtPh(ph0(ch, 80)), fmtPh(ph0(ch, 80, 95))]), 'Stabiliser 40 ppm, dissolved solids 1,000 ppm. Worked out with the same formula as the LSI calculator.')}
<p>So at 800 ppm calcium and 80 alkalinity, pH has to stay at or under ${fmtPh(ph0(800, 80))} in 85 °F water, and lower again in hot water. That is why the usual advice for hard-water areas is to run alkalinity at the low end, 60 to 70 ppm, and pH near 7.2 to 7.4. Lowering alkalinity takes acid in rounds: see <a href="/guides/how-to-lower-alkalinity-in-pool/">how to lower alkalinity</a>. Then check the whole picture with the <a href="/lsi-calculator/">LSI calculator</a>.</p>
<p>Heated water and salt cells are where scale shows up first, because the water is hottest at the heater and the pH is highest at the cell plates.</p>
<h2>Where the calcium comes from</h2>
<ul class="list"><li><b>Hard fill water.</b> Evaporation takes water out and leaves the calcium behind. Every top-up with hard water adds more.</li>
<li><b>Cal-hypo shock.</b> It adds about ${C.calciumFromChlorine(1, 1, hypo).toFixed(1)} ppm of calcium for every 1 ppm of chlorine. Shocking with it, or using it as the daily chlorine, adds up: holding 3 ppm a day with cal-hypo for 30 days adds about ${Math.round(C.calciumFromChlorine(3, 30, hypo))} ppm.</li></ul>
<p>Liquid chlorine and bleach add no calcium. If calcium keeps creeping up, switch to them.</p>
<h2>What does not lower it</h2>
<p>Acid, baking soda and shock do not change the calcium reading. Products sold as "calcium reducers" or scale preventers mostly hold calcium in solution so it does not form scale; the test reading stays the same. If you use one, follow its label and keep testing pH and alkalinity.</p>`,
  faq: [
    ['Can I lower calcium hardness without draining?', 'Not the reading. You can stop it causing scale by keeping pH and alkalinity low enough for the balance score to stay at zero or a little below. The chart above gives the pH.'],
    ['Will a water softener help?', 'Filling from a softened supply gives water with very little calcium, so far less of the pool needs replacing. A plaster pool still needs some calcium afterwards, so test and add back up to the bottom of the range if it drops too low.'],
    ['Does rain lower calcium?', 'A little. Rain has almost no calcium, so rain that overflows the pool dilutes it like a small partial drain.'],
  ],
  related: ['/calcium-hardness-calculator/', '/lsi-calculator/', '/guides/how-to-lower-alkalinity-in-pool/', '/guides/pool-test-strips-chart/'],
};
