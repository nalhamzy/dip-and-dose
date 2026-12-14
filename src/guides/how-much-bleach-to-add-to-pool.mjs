import { C, L, SIZES, liquid, n, us } from '../parts.mjs';
import { table } from '../layout.mjs';

const b6 = C.chlorineById('bleach-6');
const b75 = C.chlorineById('bleach-7.5');
const ml = (gal, ppm, p) => C.chlorineDose(L(gal), ppm, p).ml;
const cup = (x) => { const h = C.cupsHint(x); return h ? ` <span class="muted">(${h})</span>` : ''; };
const T40 = C.targets({ sanitizer: 'chlorine' }, 40).fc;

export default {
  slug: 'how-much-bleach-to-add-to-pool',
  published: '2026-12-12',
  title: 'How Much Bleach to Add to a Pool: Chart by Pool Size',
  description: 'How much plain household bleach (6% or 7.5%) raises your pool chlorine, by pool size and ppm, plus which bleach is safe to use and how to add it.',
  h1: 'How much bleach to add to a pool',
  card: 'Bleach amounts by pool size, for 6% and 7.5% bottles',
  lede: `Plain bleach is the same chemical as liquid pool chlorine, only weaker. ${us({ ml: ml(10000, 1, b6) })} of 6% bleach raises 10,000 gallons by 1 ppm. Pick bleach in the calculator for your exact amount.`,
  tool: 'chlorine',
  buy: [['Liquid chlorine', 'liquid pool chlorine']],
  body: () => `<h2>Bleach chart</h2>
${table(['Pool', '6%, +1 ppm', '6%, +3 ppm', '7.5%, +1 ppm', '7.5%, +3 ppm'], SIZES.map((g) => [`${n(g)} gal`, us({ ml: ml(g, 1, b6) }), us({ ml: ml(g, 3, b6) }), us({ ml: ml(g, 1, b75) }), us({ ml: ml(g, 3, b75) })]), 'Read the strength on the label: it is printed as sodium hypochlorite, a percentage. For another strength, take the 6% amount and multiply by 6, then divide by your strength.')}
<h2>For small and above-ground pools</h2>
${table(['Pool', '6%, +1 ppm', '6%, +2 ppm', '6%, +3 ppm'], [1000, 2500, 4000].map((g) => [`${n(g)} gal`, ...[1, 2, 3].map((p) => `${us({ ml: ml(g, p, b6) })}${cup(ml(g, p, b6))}`)]), 'Measuring cups are fine for these. Rinse the cup before it touches anything else.')}
<h2>How many ppm to add</h2>
<p>That depends on your stabiliser (CYA). With 40 ppm of stabiliser, free chlorine should never drop under ${T40.min} ppm, and the usual dose brings it up to about ${T40.aim}. So if you test at ${T40.min} ppm in a 15,000 gallon pool, you need ${T40.aim - T40.min} ppm: <b>${us({ ml: ml(15000, T40.aim - T40.min, b6) })} of 6% bleach</b>, or ${us({ ml: ml(15000, T40.aim - T40.min, b75) })} of 7.5%. Enter your own stabiliser reading in the calculator above and it sets the target for you.</p>
<h2>Which bleach is safe</h2>
<ul class="list"><li><b>Plain, unscented, regular bleach.</b> The only active ingredient should be sodium hypochlorite.</li>
<li><b>Not scented, "splashless", gel or colour-safe bleach.</b> Thickeners and fragrance end up in your filter and water. Colour-safe bleach is usually hydrogen peroxide, which is a different chemical and destroys chlorine.</li>
<li><b>Fresh.</b> Bleach loses strength with time and heat. A bottle stored in a hot garage for a summer may be well under its label strength, so the pool needs more.</li></ul>
<h2>How to add it</h2>
<ol class="list"><li>Add it in the evening, with the pump running, so the sun does not burn it off before it works.</li><li>Pour it slowly in front of a return jet, away from the skimmer.</li><li>Never pour it into the same bucket or skimmer as acid or any other chemical.</li><li>Test again after an hour of circulation.</li></ol>
<h2>Bleach or liquid pool chlorine?</h2>
<p>Same chemical, different strength. 12.5% liquid chlorine raises 10,000 gallons by 1 ppm with ${us({ ml: C.chlorineDose(L(10000), 1, liquid).ml })}, about half the volume of 6% bleach. Compare price per ppm, not price per jug: divide the price of a gallon by its strength. Neither adds stabiliser or calcium, which is why both are good everyday chlorine.</p>`,
  faq: [
    ['How much bleach do I put in a 10,000 gallon pool?', `${us({ ml: ml(10000, 1, b6) })} of 6% bleach per 1 ppm of chlorine you want to add. A typical 3 ppm top-up is ${us({ ml: ml(10000, 3, b6) })}.`],
    ['Can I use bleach to shock a pool?', `Yes, if you have enough of it. Shocking a 10,000 gallon pool with 40 ppm stabiliser to ${C.shockLevel(40)} ppm from zero takes ${us({ ml: ml(10000, C.shockLevel(40), b6) })} of 6% bleach. The <a href="/pool-shock-calculator/">shock calculator</a> works out your level.`],
    ['Does bleach raise pool pH?', 'Bleach is alkaline going in, but most of that rise is reversed as the chlorine is used up. Over time it moves pH far less than tablets move it the other way.'],
    ['How long after adding bleach can I swim?', 'Once it has mixed in with the pump running, about 30 minutes, and free chlorine tests at or under 10 ppm.'],
  ],
  related: ['/pool-chlorine-calculator/', '/pool-shock-calculator/', '/pool-stabilizer-calculator/'],
};
