import { C, L, acid, calhypo, liquid, us } from '../parts.mjs';
import { table } from '../layout.mjs';

const l = L(10000);
const T = C.targets({ sanitizer: 'chlorine', surface: 'plaster' });
const fc40 = C.targets({ sanitizer: 'chlorine' }, 40).fc;
const pct = (x) => `${Math.round(x * 100)}% of the water`;
const fcDose = (from) => `Add ${fc40.aim - from} ppm: ${us({ ml: C.chlorineDose(l, fc40.aim - from, liquid).ml })} of liquid 12.5%`;

export default {
  slug: 'pool-test-strips-chart',
  published: '2026-12-12',
  title: 'Pool Test Strips Chart: What to Do at Each Reading',
  description: 'What each pool test strip reading means and what to add, pad by pad, with amounts per 10,000 gallons. Then type your strip into the plan for your pool.',
  h1: 'Pool test strips chart: what each reading means',
  card: 'Every pad, what it means, and what to add',
  lede: 'Matched the pads to the colours on the bottle? This chart says what each reading means and what to add. Or type the numbers straight into the plan below: it puts the fixes in order and sizes them to your pool.',
  tool: 'planner',
  buy: [['Test strips', 'pool test strips'], ['Drop test kit', 'pool drop test kit chlorine cya']],
  body: () => `<h2>Free chlorine pad</h2>
${table(['Strip reads', 'Means', 'What to do (10,000 gal, stabiliser 40)'], [
    ['0', 'No chlorine', `${fcDose(0)}. If the water is green or cloudy, <a href="/guides/green-pool-water/">shock instead</a>`],
    ['1', 'Too low', fcDose(1)],
    [`${fc40.min} to 5`, 'In range', 'Nothing. Top up in the evening when it nears the floor'],
    ['10', 'Top of the swimming range', 'Nothing; let it drift down'],
    ['Above 10', 'Too high to swim', 'Wait. Sun brings it down in a day or two'],
  ], `With 40 ppm stabiliser the floor is ${fc40.min} ppm; with more stabiliser it is higher (last chart on this page).`, 'txt')}
<h2>pH pad</h2>
${table(['Strip reads', 'Means', 'What to do (10,000 gal)'], [
    ['6.8', 'Too low: stings, corrodes', `Raise to 7.4: ${us({ g: C.sodaAshForPh(l, { ph: 6.8, ta: 80, cya: 40, tds: 1000 }, 7.4).g })} of soda ash (alkalinity 80). <a href="/guides/how-to-raise-ph-in-pool/">How to raise pH</a>`],
    ['7.2', 'Low end of range', 'Nothing, or aerate to nudge it up'],
    ['7.5', 'Ideal', 'Nothing'],
    ['7.8', 'High end of range', 'Watch it; lower if it keeps climbing'],
    ['8.4', 'Too high: weak chlorine, scale', `Lower to 7.5: ${us({ ml: C.acidForPh(l, { ph: 8.4, ta: 120, cya: 40, tds: 1000 }, 7.5, acid).ml })} of muriatic acid 31.45% (alkalinity 120). <a href="/guides/how-to-lower-ph-in-pool/">How to lower pH</a>`],
  ], 'If free chlorine is above 10 ppm, the pH pad reads falsely high. Retest pH when chlorine has come down.', 'txt')}
<h2>Total alkalinity pad</h2>
${table(['Strip reads', 'Means', 'What to do (10,000 gal)'], [
    ['40', 'Too low: pH will swing', `Raise to ${T.ta.aim}: ${us({ g: C.bakingSodaDose(l, T.ta.aim - 40) })} of baking soda`],
    ['80', 'Ideal', 'Nothing'],
    ['120', 'Top of range', 'Nothing, unless pH keeps climbing'],
    ['180', 'High: pH climbs, water can cloud', `Lower to 100 in rounds: ${C.alkalinityRounds(l, { ta: 180, cya: 40, tds: 1000 }, 100, acid).length} rounds of acid and aeration. <a href="/guides/how-to-lower-alkalinity-in-pool/">The method</a>`],
    ['240', 'Very high', `Same method; ${C.alkalinityRounds(l, { ta: 240, cya: 40, tds: 1000 }, 100, acid).length} rounds to reach 100`],
  ], '', 'txt')}
<h2>Hardness pad</h2>
${table(['Strip reads', 'Means (plaster pool)', 'What to do (10,000 gal)'], [
    ['100', 'Low: water takes calcium from plaster', `Raise to ${T.ch.aim}: ${us({ g: C.calciumDose(l, T.ch.aim - 100, 0.77) })} of calcium chloride 77%, in two or three doses`],
    ['250', 'In range', 'Nothing'],
    ['500', 'High: scale risk', `Replace ${pct(C.drainShare(500, T.ch.aim))} with soft water to reach ${T.ch.aim}, or keep pH and alkalinity low`],
    ['1000', 'Very high', `Replace ${pct(C.drainShare(1000, T.ch.aim))} to reach ${T.ch.aim}; check your fill water first`],
  ], 'Most strips read total hardness (calcium plus magnesium), which runs higher than the calcium hardness these ranges are for. A drop test gives calcium alone. Vinyl and fiberglass pools are fine from 150 ppm.', 'txt')}
<h2>Stabiliser (CYA) pad</h2>
${table(['Strip reads', 'Means', 'What to do (10,000 gal)'], [
    ['0', 'None: the sun burns off chlorine', `Add ${T.cya.aim} ppm: ${us({ g: C.cyaDose(l, T.cya.aim) })} of stabiliser granules`],
    ['30 to 50', 'In range (chlorine pool)', 'Nothing'],
    ['100', 'High: chlorine needs to stay higher', `Replace ${pct(C.drainShare(100, 50))} to reach 50, or keep free chlorine at ${C.targets({ sanitizer: 'chlorine' }, 100).fc.min} ppm or more`],
    ['150 and up', 'Very high', `Replace ${pct(C.drainShare(150, 50))} to reach 50; stop using tablets and dichlor`],
  ], 'Salt pools aim higher, 60 to 90 ppm.', 'txt')}
<h2>Strips are coarse: what one pad step changes</h2>
<p>A strip jumps between colours, and the stabiliser pad is the hardest to read. That matters, because stabiliser sets your chlorine level:</p>
${table(['If stabiliser is really', 'Chlorine floor', 'Dose up to', 'Shock level', 'Shock dose from 2 ppm, cal-hypo 68%'], [30, 50, 80, 100].map((c) => { const f = C.targets({ sanitizer: 'chlorine' }, c).fc; return [`${c} ppm`, `${f.min} ppm`, `${f.aim} ppm`, `${C.shockLevel(c)} ppm`, us({ g: C.chlorineDose(l, C.shockLevel(c) - 2, calhypo).g })]; }), 'Per 10,000 gallons. Reading 50 when it is really 80 leaves the pool under-chlorinated every day.')}
<p>For the two readings that matter most, free chlorine and stabiliser, check with a drop test kit once a month and whenever the water looks wrong.</p>
<h2>Getting a good reading</h2>
<ul class="list"><li>Dip for the time on the bottle, usually a second or two, elbow-deep, away from the return jets.</li><li>Hold the strip flat, do not shake it hard, and read it at the time stated, in daylight, not in direct sun.</li><li>Keep the cap on and the bottle out of heat and damp. Throw strips away past their date: old strips read wrong.</li></ul>`,
  faq: [
    ['Are pool test strips accurate enough?', 'For a quick check of whether things are roughly in range, yes. For dosing, they are coarse on chlorine and stabiliser and between pads you are guessing. Use a drop test kit for a green or cloudy pool, at opening, and once a month.'],
    ['Why does my strip show high pH right after I shocked?', 'Very high chlorine bleaches the pH dye and the pad reads falsely high. Wait until free chlorine is at or under 10 ppm and test pH again before adding acid.'],
    ['What is the difference between total hardness and calcium hardness?', 'Total hardness is calcium plus magnesium. Calcium hardness is calcium alone, and it is the number pool balance depends on. If your strip says total hardness, the calcium figure is lower.'],
  ],
  related: ['/', '/guides/pool-chemical-levels-chart/', '/guides/how-often-to-test-pool-water/', '/guides/how-to-lower-cyanuric-acid-in-pool/', '/guides/how-to-lower-calcium-hardness-in-pool/'],
};
