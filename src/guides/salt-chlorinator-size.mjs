import { C, L, liquid, n, us } from '../parts.mjs';
import { table } from '../layout.mjs';

const POOLS = [10000, 15000, 20000, 25000, 30000, 40000];
const LOSS = [2, 3, 4, 5];
const RATED = [1, 1.5, 2, 2.5, 3];
const lb = (x) => `${x.toFixed(2)} lb`;
const hrs = (h) => (h > 24 ? 'not enough' : `${h.toFixed(1)} h`);
const TS = C.targets({ sanitizer: 'salt' });

export default {
  slug: 'salt-chlorinator-size',
  published: '2026-12-12',
  title: 'Salt Chlorinator Size: Pounds of Chlorine Your Pool Needs',
  description: 'Size a salt chlorinator by the pounds of chlorine a day your pool uses, not the gallons on the box. Charts by pool size, daily loss and cell rating.',
  h1: 'Salt chlorinator size: how much chlorine your pool needs',
  card: 'Pounds a day by pool size, and hours the cell must run',
  lede: 'A salt cell is rated in pounds of chlorine a day. Your pool needs whatever it loses each day to sun, swimmers and debris. Match the two and the cell keeps up; the "for pools up to 40,000 gallons" on the box skips the step that matters.',
  body: () => `<h2>The sum</h2>
<p><b>Pounds of chlorine a day = gallons × ppm lost per day × 8.34 ÷ 1,000,000.</b> 8.34 lb is the weight of one gallon of water, so 1 ppm in a million gallons is 8.34 lb. This is the "pounds formula" water-treatment operators use.</p>
${table(['Pool', ...LOSS.map((p) => `Loses ${p} ppm a day`)], POOLS.map((g) => [`${n(g)} gal`, ...LOSS.map((p) => lb(C.chlorineLbPerDay(g, p)))]), 'Pounds of chlorine a day the cell has to make to keep up.')}
<p>For scale, the same job by hand: a 20,000 gallon pool losing 3 ppm a day takes ${us({ ml: C.chlorineDose(L(20000), 3, liquid).ml })} of 12.5% liquid chlorine every day.</p>
<h2>How to find your daily loss</h2>
<ol class="list"><li>Pick a sunny, typical day in high season.</li><li>In the evening, bring free chlorine to the top of your normal range, turn the cell off and test.</li><li>Test again at the same time the next evening, add nothing in between, then turn the cell back on. The drop is your daily loss.</li><li>Do it twice and use the bigger figure: the cell has to cover the worst normal day, not the average.</li></ol>
<p>Stabiliser has a large effect here. Salt pools run ${TS.cya.min} to ${TS.cya.max} ppm because, without it, sunlight destroys chlorine nearly as fast as the cell makes it. If your loss is high, check <a href="/pool-stabilizer-calculator/">stabiliser</a> before buying a bigger cell.</p>
<h2>Hours a day the cell must run</h2>
${table(['Need', ...RATED.map((r) => `Cell rated ${r} lb/day`)], [[15000, 3], [20000, 3], [20000, 4], [30000, 3], [30000, 4]].map(([g, p]) => { const need = C.chlorineLbPerDay(g, p); return [`${n(g)} gal, ${p} ppm/day (${lb(need)})`, ...RATED.map((r) => hrs(C.cellHours(need, r)))]; }), 'Hours of pump time at 100% cell output. The rating is in the cell\'s spec sheet, usually as pounds of chlorine per 24 hours.')}
<h2>Choosing a size</h2>
<ul class="list"><li><b>Compare pounds a day, not gallons.</b> A "for pools up to" figure assumes a loss rate it does not state. Your own loss and the pounds formula tell you what you need.</li>
<li><b>Leave headroom.</b> Choose a cell that covers your worst normal day in fewer hours than you run the pump, so it can work below 100% most of the time. Cells running flat out all day tend to scale faster and wear sooner.</li>
<li><b>Check it fits your pump hours.</b> The cell only makes chlorine while water flows. If you run a variable-speed pump for long hours at low speed, check the cell's minimum flow in its manual.</li>
<li><b>A cell will not clear a green pool.</b> Its job is to replace daily loss. For algae or a cloudy pool, shock with liquid chlorine and let the cell take over once chlorine holds overnight.</li></ul>`,
  faq: [
    ['What size salt chlorinator do I need for a 20,000 gallon pool?', `It depends on how much chlorine the pool loses. At 3 ppm a day it needs ${lb(C.chlorineLbPerDay(20000, 3))} of chlorine a day; at 4 ppm, ${lb(C.chlorineLbPerDay(20000, 4))}. A cell rated 1.5 lb a day makes the first in ${C.cellHours(C.chlorineLbPerDay(20000, 3), 1.5).toFixed(0)} hours of running.`],
    ['Is it bad to oversize a salt cell?', 'No. A bigger cell simply runs at a lower output setting or for fewer hours, which is easier on it. The costs are the price and a little more care not to over-chlorinate when the pool is covered or in cold weather.'],
    ['Why can\'t my cell keep up even though it is sized for my pool?', 'Usually low stabiliser, cold water, low salt, scale on the plates or short pump hours. Work through the <a href="/guides/salt-cell-not-making-chlorine/">salt cell checklist</a>.'],
  ],
  related: ['/guides/salt-cell-not-making-chlorine/', '/pool-salt-calculator/', '/pool-pump-size-calculator/'],
};
