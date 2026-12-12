import { C, L, acid, liquid, n, us } from '../parts.mjs';
import { partner, table } from '../layout.mjs';

const G = [10000, 15000, 20000];
const r = (label, f) => [label, ...G.map((g) => f(L(g)))];

export default {
  slug: 'pool-opening-chemicals',
  published: '2026-12-12',
  title: 'Pool Opening Chemicals: What to Add and in What Order',
  description: 'The chemicals a pool needs at opening, in the right order, with amounts for 10,000, 15,000 and 20,000 gallons. Test first, then add only what is low.',
  h1: 'Pool opening chemicals: what to add, in order',
  card: 'The order to add them, with amounts by pool size',
  lede: 'You do not need an opening "kit". You need a full water test and five basics, added in this order: alkalinity, pH, calcium, stabiliser, then chlorine.',
  body: () => `<h2>Before any chemicals</h2>
<ol class="list"><li>Clean the cover, then take it off. Keep the muck out of the pool.</li><li>Top the water up to the middle of the skimmer.</li><li>Put the plugs, baskets and gauges back, prime the pump and start the filter.</li><li>Brush and skim, and let the water circulate for a few hours.</li><li><b>Test everything</b>: free chlorine, pH, total alkalinity, calcium hardness, stabiliser, and salt if you have a cell.</li></ol>
<p>Put the results into the <a href="/">dosing plan</a> and it will give you this list with your own amounts.</p>
<h2>The order, and why</h2>
<ol class="list"><li><b>Total alkalinity</b> (60 to 120 ppm). It steadies pH, so it goes first.</li>
<li><b>pH</b> (7.2 to 7.8). Test again after the alkalinity change before dosing.</li>
<li><b>Calcium hardness</b> (200 to 400 ppm for plaster). Add it hours apart from baking soda or soda ash.</li>
<li><b>Stabiliser</b> (30 to 60 ppm; 60 to 90 for a salt pool). Winter rain and refilling dilute it. It takes up to a week to dissolve.</li>
<li><b>Salt</b>, if you have a cell. Leave the cell off until the water is above about 60 °F: most cells will not run in cold water.</li>
<li><b>Chlorine, last.</b> Shock the pool on opening day, at dusk, and keep the pump running overnight.</li></ol>
<h2>Typical amounts</h2>
${table(['To do this', ...G.map((g) => `${n(g)} gal`)], [
    r('Raise alkalinity by 20 ppm (baking soda)', (l) => us({ g: C.bakingSodaDose(l, 20) })),
    r('Lower pH 7.8 to 7.5 (muriatic acid 31.45%)', (l) => us({ ml: C.acidForPh(l, { ph: 7.8, ta: 100, cya: 30, tds: 1000 }, 7.5, acid).ml })),
    r('Raise calcium by 50 ppm (calcium chloride 77%)', (l) => us({ g: C.calciumDose(l, 50, 0.77) })),
    r('Raise stabiliser by 20 ppm', (l) => us({ g: C.cyaDose(l, 20) })),
    r('Raise salt by 800 ppm', (l) => us({ g: C.saltDose(l, 800) })),
    r(`Shock: raise chlorine by ${C.shockLevel(30)} ppm (liquid 12.5%)`, (l) => us({ ml: C.chlorineDose(l, C.shockLevel(30), liquid).ml })),
  ], 'Examples only. Your test decides which of these you need and how much.', 'txt')}
${partner('test', 'A drop test kit makes every one of these numbers more reliable.')}
<h2>If the water is green or cloudy at opening</h2>
<p>Do alkalinity and pH, then go straight to chlorine and follow the <a href="/guides/green-pool-water/">green pool steps</a>. Leave calcium and stabiliser until the water is clear, apart from enough stabiliser (about 30 ppm) to stop the sun burning off your shock.</p>
<h2>The first week</h2>
<ul class="list"><li>Run the pump 24 hours a day until the water is clear, then go back to your normal schedule.</li><li>Test chlorine and pH daily, and the rest again after a week.</li><li>Clean the filter when the pressure rises.</li></ul>`,
  faq: [
    ['Do I need to shock the pool when I open it?', 'Yes, in nearly every case. The water has sat for months with little or no chlorine. Raise free chlorine to shock level for your stabiliser reading on the first evening.'],
    ['How soon can I swim after opening?', 'When the water is clear, free chlorine is at or under 10 ppm and above the floor for your stabiliser, and pH is between 7.2 and 7.8. For a clean opening that is often the next day.'],
    ['Do I need algaecide or metal remover at opening?', 'Not as a routine. Algaecide is optional if chlorine is kept in range. A metal sequestrant is worth adding only if you fill from a well or have had metal stains.'],
  ],
  related: ['/', '/pool-shock-calculator/', '/guides/pool-closing-chemicals/', '/guides/pool-chemical-levels-chart/'],
};
