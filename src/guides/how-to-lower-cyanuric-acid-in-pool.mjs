import { C, SIZES, n } from '../parts.mjs';
import { table } from '../layout.mjs';

const T = C.targets({ sanitizer: 'chlorine' });
const TS = C.targets({ sanitizer: 'salt' });
const tri = C.chlorineById('trichlor-90');
const di = C.chlorineById('dichlor-56');
const pct = (x) => `${Math.round(x * 100)}%`;
const gal = (g, now, to) => `${n(g * C.drainShare(now, to))} gal`;
/** Rounds of `share` each from `now` to `to`; the last round only drains what it still needs. */
const plan = (now, to, share) => {
  const r = C.drainRounds(now, to, share);
  const before = r.length > 1 ? r.at(-2) : now;
  return { rounds: r.length, total: (r.length - 1) * share + C.drainShare(before, to) };
};

export default {
  slug: 'how-to-lower-cyanuric-acid-in-pool',
  published: '2026-12-13',
  title: 'How to Lower Cyanuric Acid in a Pool: Drain Chart',
  description: 'High stabiliser (CYA) only comes down by replacing water. Gallons to drain for your pool size, one drain or several, and how to stop it climbing back.',
  h1: 'How to lower cyanuric acid (CYA) in a pool',
  card: 'Water to replace by pool size, and why tablets keep pushing it up',
  lede: 'Cyanuric acid, also sold as stabiliser or conditioner, does not evaporate and chlorine does not use it up. The dependable way to lower it is to replace some of the water. Enter your reading below for the share to replace; the charts give gallons by pool size and show how to stop it rising again.',
  tool: 'stabilizer',
  body: () => {
    const one = plan(100, T.cya.aim, C.drainShare(100, T.cya.aim));
    return `<h2>First: is it really too high?</h2>
<p>Hand-dosed chlorine pools do best at ${T.cya.min} to ${T.cya.max} ppm. Salt pools run higher, ${TS.cya.min} to ${TS.cya.max} ppm, because the cell makes chlorine all day in full sun. High stabiliser is not toxic. The problem is that it holds chlorine back, so the chlorine you need climbs with it:</p>
${table(['Stabiliser', 'Free chlorine floor', 'Keep it about', 'Shock level'], [30, 50, 70, 100, 150].map((c) => { const t = C.targets({ sanitizer: 'chlorine' }, c).fc; return [`${c} ppm`, `${t.min} ppm`, `${t.aim} ppm`, `${C.shockLevel(c)} ppm`]; }), 'Chlorine pool. The floor is 5% of stabiliser, never under 2 ppm (Falk et al. 2019). Shock level is 40% of stabiliser, at least 10 ppm, a pool-owner rule of thumb.')}
<p>At 100 ppm and above, holding enough chlorine costs a lot, and shocking a green pool takes so much chlorine that it is rarely practical. That is the point to drain.</p>
<p>A strip reading over 100 is rough. Confirm with a drop test (the cloudy-water "turbidity" test) before you drain. If your test reads off the top of its scale, mix pool water half and half with tap water, test, and double the result.</p>
<h2>Where it comes from</h2>
<p>Almost always from stabilised chlorine. Trichlor tablets add about ${C.cyaFromChlorine(1, 1, tri).toFixed(1)} ppm of stabiliser for every 1 ppm of chlorine they release, and dichlor granules about ${C.cyaFromChlorine(1, 1, di).toFixed(1)}. Over a season it adds up:</p>
${table(['Chlorine the pool uses', '30 days of tablets', '60 days', '120 days'], [2, 3, 4].map((d) => [`${d} ppm a day`, ...[30, 60, 120].map((days) => `+${Math.round(C.cyaFromChlorine(d, days, tri))} ppm`)]), 'Stabiliser added by trichlor tablets if they supply all of the chlorine. Rain overflow and splash-out dilute some of it, so a real pool climbs a little slower.')}
<p>Liquid chlorine, bleach, cal-hypo and a salt cell add no stabiliser. Switching to one of them stops the climb.</p>
<h2>How much water to replace</h2>
<p>The share of water to replace is the share of stabiliser you want to remove, as long as the fill water has none. Going from 100 to ${T.cya.aim} ppm means removing ${100 - T.cya.aim} of 100, so ${pct(C.drainShare(100, T.cya.aim))} of the water:</p>
${table(['Pool', `70 to ${T.cya.aim} ppm`, `100 to ${T.cya.aim} ppm`, `150 to ${T.cya.aim} ppm`, `Salt pool, 120 to ${TS.cya.aim} ppm`], SIZES.map((g) => [`${n(g)} gal`, gal(g, 70, T.cya.aim), gal(g, 100, T.cya.aim), gal(g, 150, T.cya.aim), gal(g, 120, TS.cya.aim)]), `Shares: ${pct(C.drainShare(70, T.cya.aim))}, ${pct(C.drainShare(100, T.cya.aim))}, ${pct(C.drainShare(150, T.cya.aim))} and ${pct(C.drainShare(120, TS.cya.aim))} of the water. Assumes fill water with no stabiliser.`)}
<p>Not sure of your volume? The <a href="/pool-volume-calculator/">pool volume calculator</a> works it out from the shape and size.</p>
<h2>One big drain or several small ones</h2>
<p>If you cannot lower the water far, drain in rounds: lower it, refill, let it mix for a day, test, repeat. It works, but it takes more water in total, because each refill dilutes water that has already been part-diluted. Taking 100 ppm down to ${T.cya.aim}:</p>
${table(['Each drain', 'Drains needed', 'Total water replaced'], [[`One drain of ${pct(C.drainShare(100, T.cya.aim))}`, `${one.rounds}`, pct(one.total)], ...[1 / 2, 1 / 3, 1 / 4, 1 / 5].map((s) => { const p = plan(100, T.cya.aim, s); return [`${pct(s)} at a time`, `${p.rounds}`, pct(p.total)]; })], 'The last drain only takes what it still needs. 100% means a full pool of water in total, spread over the rounds.', 'txt')}
<p>Ask your pool builder or liner maker how low you can safely take the water. A part-empty in-ground pool can lift where ground water is high, and an old vinyl liner can shrink or pull away when it is exposed.</p>
<h2>Step by step</h2>
<ol class="list"><li><b>Test stabiliser with a drop test</b> and note the reading.</li>
<li><b>Work out the share</b> with the calculator above, and check how low that takes the water. If it is too low, plan rounds.</li>
<li><b>Drain</b> with the pump's waste setting or a submersible pump, to wherever your local rules allow pool water to go.</li>
<li><b>Refill and run the pump for a day</b> so the new water mixes.</li>
<li><b>Retest everything.</b> Fresh water changes pH, alkalinity and calcium too. Use the <a href="/">dosing planner</a> for the whole test.</li>
<li><b>Switch to unstabilised chlorine</b> (liquid chlorine, bleach or a salt cell) so it does not climb back.</li></ol>
<h2>What about products that lower it without draining?</h2>
<p>Enzyme and other "CYA reducer" products, and services that filter the water on site, are sold for this. We have not found published test results we can check, so we give no doses or timings for them here. If you try one, test before and after with a drop test.</p>`;
  },
  faq: [
    ['Does shock lower cyanuric acid?', 'No. Shock raises chlorine to burn off contaminants; it does not remove stabiliser. Liquid chlorine and cal-hypo shock leave stabiliser where it is; dichlor shock adds more.'],
    ['Does rain lower CYA?', 'Only when the pool overflows. Overflow carries away pool water and rain replaces it, which is a small partial drain. Rain that you pump out to the normal level does the same thing.'],
    ['How often should I test stabiliser?', 'About once a month in season, and every two weeks if you use tablets or dichlor. It moves slowly, so a monthly drop test shows the trend early.'],
  ],
  related: ['/pool-stabilizer-calculator/', '/pool-chlorine-calculator/', '/guides/how-many-chlorine-tablets-for-pool/', '/guides/pool-test-strips-chart/', '/guides/green-pool-water/'],
};
