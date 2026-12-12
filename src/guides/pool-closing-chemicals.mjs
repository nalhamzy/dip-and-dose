import { C, L, calhypo, liquid, n, us } from '../parts.mjs';
import { table } from '../layout.mjs';

const TEMPS = [85, 70, 55, 40];
const G = [10000, 15000, 20000];
const SUMMER = { ph: 7.5, ta: 80, ch: 250, cya: 40, tds: 1000 };
const WINTER = { ph: 7.7, ta: 100, ch: 300, cya: 40, tds: 1000 };
const score = (w, t) => { const v = C.lsi({ ...w, tempF: t }); return `${v > 0 ? '+' : ''}${v.toFixed(2)}${C.lsiVerdict(v).key === 'low' ? ' corrosive' : C.lsiVerdict(v).key === 'high' ? ' scaling' : ''}`; };

export default {
  slug: 'pool-closing-chemicals',
  published: '2026-12-12',
  title: 'Pool Closing Chemicals: What to Add Before Winter',
  description: 'The chemicals to close a pool for winter, in order, with amounts by pool size, and why cold water needs a slightly higher balance score than summer.',
  h1: 'Pool closing chemicals: what to add before winter',
  card: 'Balance for cold water, shock, and the order to do it',
  lede: 'Closing is a full balance and a shock, done a few days before the cover goes on. The part most closing guides skip: water that is balanced at summer temperature turns corrosive as it gets cold. Check yours in the balance calculator below.',
  tool: 'lsi',
  body: () => `<h2>Why the balance score matters more at closing</h2>
<p>The balance score (LSI) depends on temperature. The same readings score lower in cold water, so water that is fine in August can spend the winter slowly etching plaster and grout. Here is the same pool at four temperatures:</p>
${table(['Water', ...TEMPS.map((t) => `${t} °F`)], [
    [`Summer balance: pH ${SUMMER.ph}, alkalinity ${SUMMER.ta}, calcium ${SUMMER.ch}`, ...TEMPS.map((t) => score(SUMMER, t))],
    [`Closing balance: pH ${WINTER.ph}, alkalinity ${WINTER.ta}, calcium ${WINTER.ch}`, ...TEMPS.map((t) => score(WINTER, t))],
  ], 'Both with 40 ppm stabiliser. Balanced is −0.3 to +0.3. Worked out with the same formula as the calculator above.')}
<p>So close with the score a little positive at today's temperature, by keeping pH, alkalinity and calcium toward the top of their ranges. Then put the coldest water temperature you expect into the calculator to check it stays above −0.3.</p>
<h2>The order</h2>
<ol class="list"><li><b>A week before:</b> test everything. Clean the pool, brush and vacuum.</li>
<li><b>Alkalinity</b> to about 100 ppm with baking soda if it is low.</li>
<li><b>Calcium</b> to 250 to 350 ppm for plaster, on a different day from baking soda or soda ash.</li>
<li><b>pH</b> to about 7.6 to 7.8.</li>
<li><b>Stabiliser</b> stays where it is. It does nothing useful under a cover in winter, but it does not hurt either.</li>
<li><b>Shock, two or three days before closing</b>: raise free chlorine to the shock level for your stabiliser and run the pump until combined chlorine is 0.4 ppm or less and chlorine holds overnight.</li>
<li><b>Close</b> with free chlorine still in the upper part of its range. Clean the filter, lower the water if your climate freezes, blow out the lines and put the cover on.</li></ol>
<h2>Typical amounts</h2>
${table(['To do this', ...G.map((g) => `${n(g)} gal`)], [
    ['Raise alkalinity 80 to 100 ppm (baking soda)', ...G.map((g) => us({ g: C.bakingSodaDose(L(g), 20) }))],
    ['Raise calcium 250 to 300 ppm (calcium chloride 77%)', ...G.map((g) => us({ g: C.calciumDose(L(g), 50, 0.77) }))],
    ['Raise pH 7.5 to 7.7 (soda ash)', ...G.map((g) => us({ g: C.sodaAshForPh(L(g), { ph: 7.5, ta: 100, cya: 40, tds: 1000 }, 7.7).g }))],
    [`Shock from 3 to ${C.shockLevel(40)} ppm (liquid 12.5%)`, ...G.map((g) => us({ ml: C.chlorineDose(L(g), C.shockLevel(40) - 3, liquid).ml }))],
    [`Shock from 3 to ${C.shockLevel(40)} ppm (cal-hypo 68%)`, ...G.map((g) => us({ g: C.chlorineDose(L(g), C.shockLevel(40) - 3, calhypo).g }))],
  ], 'Examples with 40 ppm stabiliser. Your own test decides which you need.', 'txt')}
<h2>What you can skip</h2>
<ul class="list"><li><b>A boxed closing kit.</b> It is the same chlorine and algaecide in fixed amounts, sized for no pool in particular.</li>
<li><b>Algaecide,</b> if the pool goes into winter clean, shocked and well chlorinated under a solid cover. Under a mesh cover in a warm climate, where sunlight reaches the water, a dose helps.</li>
<li><b>Metal remover,</b> unless your fill water is from a well or you have had stains.</li></ul>
<h2>Salt pools</h2>
<p>Turn the cell off and take it out or bypass it before the water gets cold; most cells stop working in cold water anyway. The salt stays in the water over winter and does not need topping up until spring. Close with liquid chlorine instead.</p>`,
  faq: [
    ['How long before closing should I shock the pool?', 'Two to three days. That leaves time to see that chlorine holds overnight and combined chlorine is gone. Do not add shock with the cover going on the same day: granules can settle on a liner and bleach it.'],
    ['What pH should a pool be when you close it?', 'About 7.6 to 7.8, with alkalinity near 100 ppm. That keeps the balance score a little positive as the water cools, so it does not draw calcium out of the plaster over winter.'],
    ['Should I lower the stabiliser before closing?', 'No need. Rain and snow melt dilute it over winter, and you will retest at opening anyway.'],
  ],
  related: ['/guides/pool-opening-chemicals/', '/lsi-calculator/', '/pool-shock-calculator/'],
};
