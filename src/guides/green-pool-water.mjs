import { C, L, calhypo, liquid, us } from '../parts.mjs';
import { table } from '../layout.mjs';

export default {
  slug: 'green-pool-water',
  published: '2026-12-12',
  title: 'Green Pool Water: How to Clear It, Step by Step',
  description: 'Clear a green pool by raising chlorine to shock level for your stabiliser and holding it there. The level, the daily amounts, and how to know it is done.',
  h1: 'Green pool water: how to clear it',
  card: 'Shock level, daily amounts and how to know it is done',
  lede: 'Green water is algae, and only chlorine kills it. The trick is not one big dose: it is raising free chlorine to shock level and keeping it there until the algae is gone. Enter your readings for your level and dose.',
  tool: 'shock',
  buy: [['Liquid chlorine', 'liquid pool chlorine'], ['Cal-hypo shock', 'calcium hypochlorite pool shock']],
  body: () => `<h2>Before you start</h2>
<ul class="list"><li><b>Test stabiliser (CYA).</b> It sets your shock level. If it is above about 90 ppm, replace some water first: the chlorine needed otherwise is enormous.</li>
<li><b>Lower pH to 7.2 to 7.4.</b> Do it now, because a pH test reads falsely high once chlorine is above 10 ppm.</li>
<li><b>Scoop out leaves and debris</b> and clean the filter. Organic matter uses up chlorine.</li>
<li><b>Buy enough chlorine.</b> A green pool can use several times the first dose over a few days.</li></ul>
<h2>Steps</h2>
<ol class="list"><li><b>Raise free chlorine to shock level</b> at dusk with the pump running.</li>
<li><b>Brush everything</b>: walls, floor, steps, behind ladders. Algae clings and brushing exposes it to the chlorine.</li>
<li><b>Run the pump 24 hours a day</b> and clean the filter whenever the pressure climbs.</li>
<li><b>Test and top back up to shock level</b> at least morning and evening, more often on the first day. The level drops fast at first as the chlorine is used up.</li>
<li><b>Keep going</b> as the water turns from green to cloudy blue-grey to clear. Vacuum the dead algae.</li></ol>
<h2>Shock level and first dose</h2>
${table(['Stabiliser', 'Shock level', 'Liquid 12.5%, from 0', 'Cal-hypo 68%, from 0'], [30, 40, 50, 60, 80].map((cya) => { const lv = C.shockLevel(cya); return [`${cya} ppm`, `${lv} ppm`, us({ ml: C.chlorineDose(L(10000), lv, liquid).ml }), us({ g: C.chlorineDose(L(10000), lv, calhypo).g })]; }), 'Per 10,000 gallons. Later top-ups are smaller: only the ppm you lost.')}
<h2>How to know it is done</h2>
<p>All three of these, on the same day:</p>
<ol class="list"><li>The water is clear enough to see the main drain.</li><li>Combined chlorine is 0.4 ppm or less.</li><li>Free chlorine holds overnight: test after sunset and again before sunrise, and the loss is 1 ppm or less. With no sun, the only thing that uses chlorine overnight is something living.</li></ol>
<p>Then let chlorine drift down to its normal range before swimming.</p>
<h2>Why it comes back</h2>
<p>Algae returns when free chlorine falls below the floor for your stabiliser level, even for a day or two. Check your <a href="/pool-chlorine-calculator/">chlorine target</a>: with 60 ppm of stabiliser, 1 to 2 ppm is not enough.</p>`,
  faq: [
    ['How long does it take to clear a green pool?', 'Light green: two to three days. Dark green or black: a week or more. Holding the shock level without gaps and keeping the filter clean are what decide it.'],
    ['Will algaecide clear a green pool?', 'Not on its own. Algaecide is a preventive, and chlorine does the killing. Copper-based products can also stain the pool and turn fair hair green.'],
    ['Can I use tablets to clear a green pool?', 'No. Tablets dissolve too slowly to reach shock level, and they add stabiliser, which raises the level you need to reach.'],
  ],
  related: ['/pool-shock-calculator/', '/guides/cloudy-pool-water/', '/guides/how-much-bleach-to-add-to-pool/', '/guides/how-to-lower-cyanuric-acid-in-pool/'],
};
