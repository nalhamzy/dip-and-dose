import { C, L, SIZES, n, us } from '../parts.mjs';
import { table } from '../layout.mjs';

export default {
  slug: 'how-to-raise-alkalinity-in-pool',
  published: '2026-12-12',
  title: 'How to Raise Alkalinity in a Pool With Baking Soda',
  description: 'Raise low pool alkalinity with plain baking soda: the amount for your pool, how to add it, and why it barely moves pH.',
  h1: 'How to raise alkalinity in a pool',
  card: 'Baking soda amounts for your pool, and how to add it',
  lede: `Add baking soda. ${us({ g: C.bakingSodaDose(L(10000), 10) })} raises 10,000 gallons by 10 ppm. Enter your volume and reading for the exact amount.`,
  tool: 'alkalinity',
  buy: [['Baking soda (sodium bicarbonate)', 'sodium bicarbonate pool alkalinity increaser']],
  body: () => `<h2>Steps</h2>
<ol class="list"><li><b>Test total alkalinity.</b> Below 60 ppm is low. Aim for about 80 ppm (70 in a salt pool or one with lots of water features, where pH tends to climb).</li>
<li><b>Work out the dose</b> above. Baking soda from the grocery store is the same chemical (sodium bicarbonate) as bagged "alkalinity increaser".</li>
<li><b>With the pump running, sprinkle it across the deep end.</b> It dissolves quickly. Do not pour it into the skimmer.</li>
<li><b>Add no more than about 2 lb per 10,000 gallons at a time.</b> For a bigger rise, split it and wait a few hours between rounds.</li>
<li><b>Test again after 6 hours</b>, and check pH while you are there.</li></ol>
<h2>Baking soda chart</h2>
${table(['Pool', '+10 ppm', '+20 ppm', '+30 ppm'], SIZES.slice(0, 7).map((g) => [`${n(g)} gal`, ...[10, 20, 30].map((d) => us({ g: C.bakingSodaDose(L(g), d) }))]))}
<h2>Baking soda or soda ash?</h2>
<p>They are not the same and they do different jobs. <b>Baking soda</b> raises alkalinity with only a small rise in pH. <b>Soda ash</b> raises pH sharply and alkalinity along with it. Use baking soda when alkalinity is low and pH is roughly right; use soda ash when pH is low and alkalinity is fine or low. If both are low, fix alkalinity first, then test pH again.</p>
<h2>Why alkalinity falls</h2>
<ul class="list"><li><b>Acid.</b> Every dose of acid you add to lower pH takes some alkalinity with it.</li>
<li><b>Tablets.</b> Trichlor tablets are acidic and wear alkalinity down all season.</li>
<li><b>Rain and refills</b> with soft water dilute it.</li></ul>
<p>If you have a salt pool or use liquid chlorine, alkalinity tends to drift the other way and you will rarely need this.</p>`,
  faq: [
    ['How much baking soda raises alkalinity by 10 ppm?', `${us({ g: C.bakingSodaDose(L(10000), 10) })} per 10,000 gallons. For a 20,000 gallon pool that is ${us({ g: C.bakingSodaDose(L(20000), 10) })}.`],
    ['Can I swim after adding baking soda?', 'Yes, after it has dissolved and mixed in, about 20 to 30 minutes with the pump running. It is the same baking soda used in cooking.'],
    ['What happens if alkalinity is too low?', 'pH becomes jumpy: small additions of anything swing it, and it can crash low enough to corrode metal, etch plaster and wrinkle liners. Chlorine tablets make it worse.'],
  ],
  related: ['/pool-alkalinity-calculator/', '/guides/how-to-lower-alkalinity-in-pool/', '/guides/how-to-raise-ph-in-pool/', '/lsi-calculator/'],
};
