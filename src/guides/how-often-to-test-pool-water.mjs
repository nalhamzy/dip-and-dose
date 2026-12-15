import { C } from '../parts.mjs';
import { table } from '../layout.mjs';

const tri = C.chlorineById('trichlor-90');
const dichlor = C.chlorineById('dichlor-56');
const hypo = C.chlorineById('calhypo-68');
const T = C.targets({ sanitizer: 'chlorine', surface: 'plaster' });
const fcAt = (cya) => C.targets({ sanitizer: 'chlorine' }, cya).fc;
const days = (d) => (d < 1 ? `${Math.round(d * 24)} hours` : `${d.toFixed(1)} days`);
const left = (cya, use) => days(C.chlorineDaysLeft(fcAt(cya).aim, fcAt(cya).min, use));

export default {
  slug: 'how-often-to-test-pool-water',
  published: '2026-12-15',
  title: 'How Often to Test Pool Water: A Schedule With Reasons',
  description: 'How often to test chlorine, pH, alkalinity, calcium, stabiliser and salt in a home pool, worked out from how fast each one moves.',
  h1: 'How often to test pool water',
  card: 'A testing schedule for each reading, and why chlorine needs it most',
  lede: 'Test each reading about as often as it can drift out of range. Chlorine can go from the top of its range to the floor in a day, so it needs the most testing. Calcium and stabiliser move slowly and need a test about once a month. Here is the schedule, with the numbers behind it.',
  buy: [['Test strips', 'pool test strips'], ['Drop test kit', 'pool drop test kit chlorine cya']],
  body: () => `<h2>The schedule</h2>
${table(['Reading', 'How often', 'Why'], [
    ['Free chlorine', 'Daily if you add it by hand; two or three times a week with a salt cell or tablet feeder that holds steady', 'It can fall from the dose level to the floor in about a day (chart below)'],
    ['pH', 'With every chlorine test', 'Chlorine, acid, rain and swimmers all move it'],
    ['Total alkalinity', 'Weekly', 'Acid, tablets and rain wear it down slowly'],
    ['Combined chlorine', 'Weekly, and when the water smells of chlorine or looks dull', `Above ${T.cc.max} ppm it means it is time to shock`],
    ['Stabiliser (CYA)', 'Monthly; every two weeks with tablets or dichlor', `Tablets add about ${C.cyaFromChlorine(3, 7, tri).toFixed(0)} ppm a week at 3 ppm of chlorine a day`],
    ['Calcium hardness', 'Monthly; every two weeks with cal-hypo', `Cal-hypo adds about ${C.calciumFromChlorine(3, 7, hypo).toFixed(0)} ppm a week at 3 ppm a day`],
    ['Salt (salt pools)', 'Monthly, and after heavy rain or a big refill', 'Salt only leaves with water'],
  ], 'For a home pool in swimming season. Public pools follow their health code.', 'txt')}
<p>The US Centers for Disease Control and Prevention goes further for home pools and hot tubs: test chlorine and pH at least twice a day, and more often when many people are swimming. If you swim every day or have a lot of swimmers, that is the safe habit.</p>
<h2>Why chlorine needs a daily test</h2>
<p>When you add chlorine by hand, you dose up to a target and the pool uses it down toward a floor. Both depend on stabiliser. The time between them is how long you can safely go without testing:</p>
${table(['Stabiliser', 'Dose to', 'Floor', 'Lasts at 1 ppm a day', 'At 2 ppm a day', 'At 3 ppm a day'], [0, 30, 40, 50, 60, 80].map((cya) => [cya ? `${cya} ppm` : 'none', `${fcAt(cya).aim} ppm`, `${fcAt(cya).min} ppm`, left(cya, 1), left(cya, 2), left(cya, 3)]), 'Time for free chlorine to fall from the dose target to the floor used on this site. Find your daily use by testing two evenings in a row.')}
<p>A sunny pool at 40 ppm stabiliser that uses 3 ppm a day gets about ${left(40, 3)} from one dose. Skip a day and it spends hours below the floor, which is when algae starts. That is why daily is the honest answer for hand-dosed pools. A salt cell or a tablet feeder adds chlorine all day, so the level swings less and a test every two or three days is enough once it is set right.</p>
<h2>Test extra after these</h2>
<ul class="list"><li><b>Heavy rain.</b> It dilutes chlorine and can lower pH and alkalinity.</li>
<li><b>A pool party or heavy use.</b> Swimmers use up chlorine fast.</li>
<li><b>A big top-up.</b> Fill water can bring calcium and metals, and it dilutes everything else.</li>
<li><b>Hot weather.</b> Chlorine use climbs with heat and sun.</li>
<li><b>Water that looks or smells wrong.</b> Cloudy, green or a strong chlorine smell: test before you add anything. See <a href="/guides/cloudy-pool-water/">cloudy pool water</a> or <a href="/guides/green-pool-water/">green pool water</a>.</li>
<li><b>After every dose.</b> Wait for the pump to mix it (about 30 minutes for liquids), then retest before adding more.</li></ul>
<h2>Strips or drops?</h2>
<p>Strips are quick and fine for a daily chlorine and pH check. Drop kits read stabiliser, alkalinity and calcium more exactly, and the CDC calls a DPD drop kit the most accurate choice for chlorine. A good habit: strips daily, a drop test once a week. If a strip reading looks wrong, check it with drops before dosing. The <a href="/guides/pool-test-strips-chart/">test strips chart</a> says what to do at each pad reading.</p>
<h2>How to take a good sample</h2>
<ol class="list"><li>Run the pump for at least an hour first, so the water is mixed.</li>
<li>Take water from elbow depth, away from return jets, skimmers and any tablet floater.</li>
<li>Test at the same time of day each time. Evening is best: it shows what the sun left you.</li>
<li>Write it down. The <a href="/">dosing plan</a> keeps a log in your browser and turns each test into doses.</li></ol>
<h2>Hot tubs</h2>
<p>Hot tub water is small and hot, so chlorine drops faster than in a pool. Test before each use. The CDC asks for at least 3 ppm of chlorine in hot tubs. Dichlor adds about ${C.cyaFromChlorine(1, 1, dichlor).toFixed(1)} ppm of stabiliser per ppm of chlorine, so test stabiliser every two weeks if you use it daily. Amounts are on the <a href="/guides/hot-tub-chemical-chart/">hot tub chemical chart</a>.</p>
<h2>Sources</h2>
<ul class="list small"><li>CDC, <a href="https://www.cdc.gov/healthy-swimming/about/home-pool-and-hot-tub-water-treatment-and-testing.html" rel="noopener">Home pool and hot tub water treatment and testing</a>: chlorine and pH at least twice a day; at least 1 ppm chlorine in pools, 2 ppm with stabiliser, 3 ppm in hot tubs; DPD kits are the most accurate.</li>
<li>CDC, <a href="https://www.cdc.gov/model-aquatic-health-code/media/pdfs/2024/11/5th-Ed-MAHC-Code-508.pdf" rel="noopener">Model Aquatic Health Code, 5th edition</a>: combined chlorine limit of 0.4 ppm.</li>
<li>Falk and others, <a href="https://www.mdpi.com/2073-4441/11/6/1314/html" rel="noopener">"Assessing the Impact of Cyanuric Acid on Bather's Risk of Gastrointestinal Illness at Swimming Pools"</a>, Water 2019: the chlorine floor of 5% of stabiliser.</li>
<li>Every figure on this page: <a href="/how-we-calculate/">how we calculate</a>.</li></ul>`,
  faq: [
    ['How often should I test my pool water?', 'Free chlorine and pH daily if you add chlorine by hand, or two or three times a week with a salt cell or feeder. Alkalinity and combined chlorine weekly. Stabiliser, calcium and salt monthly.'],
    ['How often should I test a new pool?', 'Daily for the first few weeks, all readings, until you know how much chlorine it uses and how pH drifts. New plaster raises pH quickly for the first month.'],
    ['Do I need to test in winter?', 'A closed pool needs a test every few weeks if it is covered and cold, mainly chlorine and pH. A pool open year-round in a warm climate needs the same schedule as summer, but chlorine use is lower.'],
    ['Is a phone app or smart monitor enough?', 'A floating monitor tracks pH and a chlorine estimate between tests. Check it against a drop kit weekly, and test stabiliser, calcium and alkalinity by hand.'],
  ],
  related: ['/guides/pool-test-strips-chart/', '/guides/pool-chemical-levels-chart/', '/guides/how-many-chlorine-tablets-for-pool/', '/pool-chlorine-calculator/'],
};
