import { C } from '../parts.mjs';
import { table } from '../layout.mjs';

const T = C.targets({ sanitizer: 'chlorine', surface: 'plaster' });
const TS = C.targets({ sanitizer: 'salt', surface: 'plaster' });
const TV = C.targets({ sanitizer: 'chlorine', surface: 'vinyl' });
const rng = (r, u = ' ppm') => `${r.min} to ${r.max}${u}`;

export default {
  slug: 'pool-chemical-levels-chart',
  published: '2026-12-12',
  title: 'Pool Chemical Levels Chart: The Right Range for Each',
  description: 'The right pool chemical levels in one chart: free chlorine by stabiliser level, pH, alkalinity, calcium, stabiliser and salt, and what each one does.',
  h1: 'Pool chemical levels chart',
  card: 'Every range in one chart, and what each reading does',
  lede: 'These are the ranges for a home pool. Free chlorine is the one that is not a fixed number: the right level depends on how much stabiliser is in the water.',
  body: () => `<h2>The chart</h2>
${table(['Reading', 'Right range', 'Aim for', 'What it does'], [
    ['Free chlorine', 'see the next chart', 'depends on stabiliser', 'Kills algae and germs'],
    ['Combined chlorine', `${T.cc.max} ppm or less`, '0', 'Used-up chlorine; the "pool smell"'],
    ['pH', rng(T.ph, ''), `${T.ph.aim}`, 'Comfort, and how hard chlorine works'],
    ['Total alkalinity', rng(T.ta), `${T.ta.aim} ppm`, 'Holds pH steady'],
    ['Calcium hardness, plaster', rng(T.ch), `${T.ch.aim} ppm`, 'Stops water dissolving plaster'],
    ['Calcium hardness, vinyl or fiberglass', rng(TV.ch), `${TV.ch.aim} ppm`, 'Protects the heater; stops foaming'],
    ['Stabiliser (CYA), chlorine pool', rng(T.cya), `${T.cya.aim} ppm`, 'Shields chlorine from sunlight'],
    ['Stabiliser (CYA), salt pool', rng(TS.cya), `${TS.cya.aim} ppm`, 'Shields chlorine from sunlight'],
    ['Salt, salt pools only', `often ${rng(TS.salt)}`, 'the number in your cell manual', 'Feeds the salt cell'],
  ], 'Ranges used by this site. The pH, alkalinity and combined chlorine figures match the US model pool code and industry guidance; see the maths page for sources.', 'txt')}
<h2>Free chlorine by stabiliser level</h2>
${table(['Stabiliser (CYA)', 'Never below', 'Dose up to', 'Shock level'], [0, 20, 30, 40, 50, 60, 70, 80, 90].map((cya) => { const f = C.targets({ sanitizer: 'chlorine' }, cya).fc; return [cya ? `${cya} ppm` : 'none', `${f.min} ppm`, `${f.aim} ppm`, `${C.shockLevel(cya)} ppm`]; }), 'Swim at 10 ppm or below.')}
<p>Stabiliser holds most of the chlorine in reserve, so the more of it you have, the more total chlorine it takes to keep the same working strength. A pool at 80 ppm stabiliser with 2 ppm of chlorine is under-chlorinated even though "1 to 3 ppm" says it is fine.</p>
<h2>How often to test</h2>
${table(['Reading', 'How often'], [['Free chlorine, pH', 'Daily if you add chlorine by hand; two or three times a week with a salt cell or feeder'], ['Total alkalinity', 'Weekly'], ['Calcium hardness, stabiliser, salt', 'Monthly, and after heavy rain or a big refill'], ['Combined chlorine', 'Weekly, and whenever the water smells or looks dull']], '', 'txt')}
<p>The reasons behind each interval, and when to test extra: <a href="/guides/how-often-to-test-pool-water/">how often to test pool water</a>.</p>
<h2>All in range but the water still misbehaves?</h2>
<p>Every reading can sit inside its range while the water as a whole is corrosive or scale-forming, because pH, alkalinity, calcium and temperature act together. The <a href="/lsi-calculator/">balance score</a> combines them. The <a href="/">dosing plan</a> checks all of this from one test and tells you what to add first.</p>`,
  faq: [
    ['What should chlorine be in a pool?', 'At least 1 ppm with no stabiliser, and at least 2 ppm or 5% of your stabiliser reading (whichever is higher) once there is stabiliser. Dose above that so it does not dip under the floor, and keep it at or under 10 ppm for swimming.'],
    ['Are these levels different for a salt pool?', 'Only two of them. Salt pools run more stabiliser (60 to 90 ppm) because the cell makes chlorine in full sun, and they need salt at the level the cell maker specifies. pH, alkalinity and calcium are the same.'],
    ['What is the most important level?', 'Free chlorine, judged against stabiliser. It is the one that keeps the water safe. pH comes second because it affects comfort and everything else.'],
  ],
  related: ['/', '/guides/pool-test-strips-chart/', '/guides/how-often-to-test-pool-water/', '/pool-chlorine-calculator/', '/lsi-calculator/'],
};
