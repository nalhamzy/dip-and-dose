import { C, L, acid, dryAcid, us } from '../parts.mjs';
import { table } from '../layout.mjs';

const dose = (ph, ta, a = acid) => { const d = C.acidForPh(L(10000), { ph, ta, cya: 40, tds: 1000 }, 7.5, a); return us(a.form === 'liquid' ? { ml: d.ml } : { g: d.g }); };

export default {
  slug: 'how-to-lower-ph-in-pool',
  published: '2026-12-12',
  title: 'How to Lower pH in a Pool (With the Exact Acid Dose)',
  description: 'Lower high pool pH with muriatic acid or dry acid: the amount for your pool and alkalinity, how to add it safely, and how to stop pH climbing back.',
  h1: 'How to lower pH in a pool',
  card: 'The acid dose for your pool, and how to add it safely',
  lede: 'Add muriatic acid or dry acid. How much depends on your pool volume, how far pH has to fall, and your total alkalinity. Enter your numbers for the dose, then follow the steps.',
  tool: 'ph',
  buy: [['Muriatic acid', 'muriatic acid pool'], ['Dry acid', 'dry acid pool ph decreaser']],
  body: () => `<h2>Steps</h2>
<ol class="list"><li><b>Test pH and total alkalinity.</b> If free chlorine is above 10 ppm, wait: pH tests read falsely high until it drops.</li>
<li><b>Work out the dose</b> with the calculator above. Aim for 7.4 to 7.6, not lower.</li>
<li><b>Run the pump.</b> Put on glasses and gloves. Stand upwind.</li>
<li><b>Add two thirds of the dose.</b> Pour muriatic acid slowly into the water in front of a return jet, close to the surface, away from the skimmer and metal fittings. Sprinkle dry acid across the deep end.</li>
<li><b>Wait an hour with the pump running, then test again.</b> Add the rest only if pH is still above 7.6.</li></ol>
<h2>How much acid: a quick chart</h2>
${table(['pH now', 'Alkalinity 80', 'Alkalinity 100', 'Alkalinity 120'], [7.8, 8.0, 8.2].map((ph) => [`${ph.toFixed(1)} → 7.5`, dose(ph, 80), dose(ph, 100), dose(ph, 120)]), 'Muriatic acid 31.45% per 10,000 gallons, with 40 ppm stabiliser. Scale it to your volume.')}
<p>With dry acid, the same jobs take ${dose(7.8, 100, dryAcid)} (7.8 to 7.5) and ${dose(8.0, 100, dryAcid)} (8.0 to 7.5) per 10,000 gallons at 100 ppm alkalinity.</p>
<h2>Muriatic acid or dry acid?</h2>
<ul class="list"><li><b>Muriatic acid</b> is cheaper and leaves nothing behind but a trace of chloride. It fumes, so open it outdoors and store it away from metal and chlorine.</li>
<li><b>Dry acid</b> (sodium bisulfate) is easier to store and measure. It adds sulfate every time, which builds up and is hard on salt cells, plaster and grout. Fine for occasional use; not ideal as the only acid in a salt pool.</li></ul>
<h2>Why pH keeps rising, and how to slow it</h2>
<ul class="list"><li><b>High alkalinity.</b> Above about 120 ppm, pH climbs steadily. Bringing alkalinity down toward 70 to 80 ppm is the lasting fix. Each acid dose lowers it a little: the calculator shows where it will end up.</li>
<li><b>Aeration.</b> Waterfalls, spillover spas, fountains and salt cells all drive off carbon dioxide, which raises pH. Run water features less if pH is a constant fight.</li>
<li><b>New plaster.</b> Fresh plaster pushes pH up for months. Test daily at first.</li>
<li><b>The chlorine you use.</b> Liquid chlorine and cal-hypo are alkaline when they go in, though most of that rise is undone as the chlorine is used up. Tablets are acidic and pull pH down.</li></ul>`,
  faq: [
    ['How long after adding acid can I swim?', 'Once it has mixed in: about 30 minutes to an hour with the pump running. Test pH first if you added a large dose.'],
    ['Can I use vinegar to lower pool pH?', 'Not practically. Vinegar is a weak acid, so it takes gallons to move a pool, and it leaves acetate behind that feeds bacteria and algae. Use muriatic acid or dry acid.'],
    ['Will lowering pH also lower alkalinity?', 'Yes, a little with every dose. That is useful if alkalinity is high. If it is already near 60 ppm, raise alkalinity with baking soda after the pH is right.'],
  ],
  related: ['/pool-ph-calculator/', '/guides/how-to-raise-ph-in-pool/', '/guides/how-to-lower-alkalinity-in-pool/', '/'],
};
