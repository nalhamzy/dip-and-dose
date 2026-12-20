import { C, n } from '../parts.mjs';
import { table } from '../layout.mjs';

const a = (href, text) => `<a href="${href}" rel="noopener">${text}</a>`;
const APVMA = 'https://www.legislation.gov.au/F2014L00838/latest/text';
const WA = 'https://www.health.wa.gov.au/sitecore/content/Healthy-WA/Articles/S_T/Swimming-pools-and-spas?sc_lang=en';

const [LIQ, GRAN, STAB] = C.AU_PRODUCTS;
const dose = (litres, rise, p, strength) => { const d = C.chlorineDose(litres, rise, C.fromLabel(p, strength)); return C.fmtAmount(p.form === 'liquid' ? { ml: d.ml } : { g: d.g }, true); };
const adds = (amount, p, strength) => C.chlorineRise(10000, p.form === 'liquid' ? { ml: amount } : { g: amount }, C.fromLabel(p, strength)).toFixed(1);
const span = (amount, p) => `${adds(amount, p, p.min)} to ${adds(amount, p, p.max)} mg/L`;

const POOL = [10000, 20000, 30000, 40000, 50000, 60000, 75000, 90000];
const EX = { litres: 50000, now: 1, cya: 40 };
const aim = C.targetsAu(EX.cya, true).aim, rise = aim - EX.now;

// Pool sizes in metres. Volume comes from the same function the volume calculator uses.
const FT = 3.280839895;
const litres = (l, w, shallow, deep) => n(Math.round(C.galToL(C.volumeGallons({ shape: 'rectangle', length: l * FT, width: w * FT, shallow: shallow * FT, deep: deep * FT })) / 100) * 100);

export default {
  slug: 'pool-chlorine-calculator-australia',
  published: '2026-12-20',
  title: 'Pool Chlorine Calculator Australia: Litres, mL, Grams',
  description: 'How much chlorine to add to your pool in litres: enter the g/L or g/kg on the label and get mL or grams, with a chart from 10,000 to 90,000 L.',
  h1: 'Pool chlorine calculator for Australia',
  card: 'Litres, mL and grams, using the g/L or g/kg on the label',
  lede: `Enter your pool in litres and the strength printed on the drum or tub. To raise ${n(EX.litres)} L by 1 mg/L takes ${dose(EX.litres, 1, LIQ)} of liquid chlorine (125 g/L) or ${dose(EX.litres, 1, GRAN)} of granular chlorine (650 g/kg).`,
  tool: 'chlorineAu',
  body: () => `<h2>Chlorine chart in litres: to raise free chlorine by 1 mg/L</h2>
${table(['Pool', 'Liquid 125 g/L', 'Liquid 100 g/L', 'Granular 650 g/kg', 'Granular 700 g/kg', 'Stabilised 560 g/kg'], POOL.map((L) => [`${n(L)} L`, dose(L, 1, LIQ, 125), dose(L, 1, LIQ, 100), dose(L, 1, GRAN, 650), dose(L, 1, GRAN, 700), dose(L, 1, STAB, 560)]), '1 mg/L is the same as 1 ppm. Multiply by the rise you need. Weigh granules: a scoop holds a different weight of each product.')}
<h2>The sum, with any label</h2>
<p><b>Litres of pool × mg/L to add ÷ the number on the label.</b> With g/L the answer is in millilitres. With g/kg it is in grams.</p>
<p><b>Example.</b> A ${n(EX.litres)} L pool tests at ${EX.now} mg/L. Stabiliser is ${EX.cya} mg/L and the water is above 26 °C, so the target is ${aim} mg/L: a rise of ${rise}.</p>
${table(['Product', 'Sum', 'Add'], [
    [`${LIQ.name}, 125 g/L`, `${n(EX.litres)} × ${rise} ÷ 125`, dose(EX.litres, rise, LIQ, 125)],
    [`${GRAN.name}, 650 g/kg`, `${n(EX.litres)} × ${rise} ÷ 650`, dose(EX.litres, rise, GRAN, 650)],
    [`${STAB.name}, 560 g/kg`, `${n(EX.litres)} × ${rise} ÷ 560`, dose(EX.litres, rise, STAB, 560)],
  ], 'Pick one. Never mix two kinds of chlorine, in the pool or in a bucket. Doses are rounded.', 'txt')}
<h2>Which chlorine do you have?</h2>
<p>Look for "available chlorine" on the front of the label. These are the strengths allowed for home pool products under the ${a(APVMA, 'APVMA home swimming pool standard')}.</p>
${table(['Sold as', 'Active constituent', 'Strength', 'What else it adds'], [
    [LIQ.name, LIQ.full, `${LIQ.min} to ${LIQ.max} g/L`, 'A little salt. Weakens with heat and age'],
    [GRAN.name, GRAN.full, `${GRAN.min} to ${GRAN.max} g/kg`, `Calcium: ${(GRAN.ch * 10).toFixed(0)} mg/L for every 10 mg/L of chlorine`],
    [STAB.name, STAB.full, `${STAB.min} to ${STAB.max} g/kg`, `Stabiliser: ${(STAB.cya * 10).toFixed(0)} mg/L for every 10 mg/L of chlorine`],
  ], 'Label in percent? Multiply by 10: 12.5% liquid is 125 g/L, 65% granules are 650 g/kg.', 'txt')}
<h2>How much chlorine a pool needs in summer</h2>
<p>The minimum goes up when the water is warm. The same standard prints these levels on the label:</p>
${table(['Outdoor pool', 'Up to 26 °C', 'Above 26 °C'], [
    ['No stabiliser', `${C.targetsAu(0, false).label} mg/L`, `${C.targetsAu(0, true).label} mg/L`],
    ['Stabiliser 30 to 100 mg/L', `${C.targetsAu(40, false).label} mg/L`, `${C.targetsAu(40, true).label} mg/L`],
  ], `WA Health gives the same four minimums and asks for stabiliser between 30 and 50 mg/L (${a(WA, 'Healthy WA')}). The label limit is 100 mg/L.`, 'txt')}
<p>These are minimums, not targets. The calculator aims at least 1 mg/L higher, so the pool is not under the line by the next afternoon. Stabiliser holds chlorine back, so if 5% of your stabiliser reading is more than the label minimum, it uses that instead: at 80 mg/L of stabiliser it will not go under ${C.targetsAu(80, true).min} mg/L.</p>
<h2>Why the dose on the label looks bigger</h2>
<p>Labels print a daily dose for 10,000 L. That is a whole day of chlorine, not the amount that lifts the level by 1 mg/L.</p>
${table(['Label dose per 10,000 L a day', 'Stabilised pool', 'What it adds', 'No stabiliser', 'What it adds'], [
    [LIQ.name, `${LIQ.daily.stabilised} mL`, span(LIQ.daily.stabilised, LIQ), `${LIQ.daily.unstabilised} mL`, span(LIQ.daily.unstabilised, LIQ)],
    [GRAN.name, `${GRAN.daily.stabilised} g`, span(GRAN.daily.stabilised, GRAN), `${GRAN.daily.unstabilised} g`, span(GRAN.daily.unstabilised, GRAN)],
  ], `Doses from the ${a(APVMA, 'APVMA standard, Schedules 1 and 4')}. What they add is our sum, from the weakest to the strongest label strength.`, 'txt')}
<p>The standard calls these rates "only a guide". Test at the same time on two days running and you will know what your own pool uses, and can dose that.</p>
<h2>How many litres is your pool?</h2>
<p>Length × width × average depth, in metres, × 1,000. Average depth is the shallow end plus the deep end, divided by two.</p>
${table(['Pool', '1.0 to 1.5 m deep', '1.1 to 1.8 m deep', '1.2 to 2.0 m deep'], [[4, 2.5], [6, 3], [7, 3.5], [8, 4], [9, 4], [10, 5]].map(([l, w]) => [`${l} × ${w} m`, `${litres(l, w, 1, 1.5)} L`, `${litres(l, w, 1.1, 1.8)} L`, `${litres(l, w, 1.2, 2)} L`]), 'For round, oval or kidney pools use the <a href="/pool-volume-calculator/">volume calculator</a> and pick Metric.')}
<h2>How to add it</h2>
<ol class="list"><li>Test free chlorine and stabiliser. The label asks for a chlorine and pH test every day, and a stabiliser test every two weeks.</li>
<li>Dose in the evening, when nobody is swimming and the sun cannot burn it off. Run the pump.</li>
<li>Pour liquid slowly in front of a return jet. Dissolve granules in a bucket of pool water first: water in the bucket, then the granules.</li>
<li>Test again before anyone swims, and top up only if the test says so.</li></ol>
<p><b>Salt pool?</b> The cell makes the same chlorine, so after heavy rain, a party or a heatwave you can add a dose of liquid by this chart to catch up. If the level keeps falling, see <a href="/guides/salt-cell-not-making-chlorine/">salt cell not making chlorine</a>.</p>
<p><b>Green water</b> needs a much bigger dose, set by your stabiliser: use the <a href="/pool-shock-calculator/">shock calculator</a> in Metric.</p>`,
  faq: [
    ['How much liquid chlorine do I add to a 50,000 litre pool?', `${dose(50000, 1, LIQ)} of 125 g/L liquid chlorine raises 50,000 L by 1 mg/L. A typical 3 mg/L top-up is ${dose(50000, 3, LIQ)}.`],
    ['How much granular chlorine per 10,000 litres?', `${dose(10000, 1, GRAN)} of 650 g/kg granular chlorine raises 10,000 L by 1 mg/L, so 3 mg/L takes ${dose(10000, 3, GRAN)}. The daily dose printed on labels is ${GRAN.daily.stabilised} g per 10,000 L for a pool with stabiliser.`],
    ['Is mg/L the same as ppm?', 'For pool water, yes. 1 mg/L is 1 part per million, so a test strip in ppm and a label in mg/L can be compared directly.'],
    ['What should free chlorine be in hot weather?', `With stabiliser in the pool, at least ${C.targetsAu(40, true).label} mg/L once the water is above 26 °C. Without stabiliser, at least ${C.targetsAu(0, true).label} mg/L. Dose above that so it does not dip under before the next test.`],
    ['Which is better, liquid or granular chlorine?', 'Both do the same job. Liquid adds nothing that builds up except a little salt, but it loses strength in storage. Granular keeps longer and adds calcium. Stabilised granules add stabiliser every time, so test for it if you use them often.'],
  ],
  related: ['/pool-volume-calculator/', '/pool-chlorine-calculator/', '/pool-stabilizer-calculator/', '/guides/how-many-chlorine-tablets-for-pool/'],
};
