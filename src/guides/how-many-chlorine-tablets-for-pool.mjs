import { C, L, SIZES, n } from '../parts.mjs';
import { table } from '../layout.mjs';

const tri = C.chlorineById('trichlor-90');
const T = C.targets({ sanitizer: 'chlorine', surface: 'plaster' });
const USE = [1, 2, 3, 4];
const tabs = (gal, ppm) => C.tabletsPerWeek(L(gal), ppm).toFixed(1);
const weeks = (days) => (days === Infinity ? 'never' : days < 7 ? `${Math.round(days)} days` : `${Math.round(days / 7)} weeks`);
const oz = (g) => Math.round(g / C.G_PER_OZ);

export default {
  slug: 'how-many-chlorine-tablets-for-pool',
  published: '2026-12-15',
  title: 'How Many Chlorine Tablets for a Pool: Chart by Size',
  description: 'Tablets a week for your pool size and how much chlorine it really uses, why the label rule falls short, and how fast tablets raise stabiliser.',
  h1: 'How many chlorine tablets does a pool need?',
  card: 'Tablets a week by pool size and daily chlorine use, and the stabiliser they add',
  lede: `The label rule is one 3-inch tablet per 10,000 gallons a week. That holds only about ${C.ppmPerDayFromTablets(L(10000), 1).toFixed(1)} ppm of chlorine a day, which is less than most sunny pools use. The right number depends on how much chlorine your pool burns each day. Measure that once, then read your count from the chart.`,
  buy: [['3-inch chlorine tablets', 'trichlor chlorine tablets 3 inch'], ['Tablet floater or feeder', 'pool chlorine tablet floater'], ['Liquid chlorine', 'liquid pool chlorine']],
  body: () => `<h2>Step 1: find how much chlorine your pool uses a day</h2>
<ol class="list"><li>On a normal sunny day, raise free chlorine to the top of your range in the evening. With 40 ppm stabiliser that is about ${C.targets({ sanitizer: 'chlorine' }, 40).fc.aim} ppm.</li>
<li>Take tablets out of the floater or feeder for the test, so nothing is adding chlorine.</li>
<li>Test free chlorine at the same time the next evening. The drop is your daily use in ppm.</li>
<li>Repeat on a second day if you can. Use the higher number.</li></ol>
<p>Sun, heat, swimmers, leaves and low stabiliser all raise the number. A covered or shaded pool uses less.</p>
<h2>Step 2: tablets a week by pool size</h2>
${table(['Pool', '1 ppm a day', '2 ppm a day', '3 ppm a day', '4 ppm a day'], SIZES.map((g) => [`${n(g)} gal`, ...USE.map((d) => tabs(g, d))]), `3-inch trichlor tablets of ${oz(C.TABLET_3IN_G)} oz (the usual size; the weight is on the tub), 90% available chlorine. Round up, and check with a test after the first week.`)}
<p>Example: a ${n(20000)} gallon pool that uses 3 ppm a day needs about ${tabs(20000, 3)} tablets a week. The label rule would give 2, which holds only ${C.ppmPerDayFromTablets(L(20000), 2).toFixed(1)} ppm a day, so the chlorine would run down by midweek.</p>
<h2>What the common rules cover</h2>
${table(['Rule', 'Chlorine it holds per day'], [['1 tablet per 10,000 gal a week', `${C.ppmPerDayFromTablets(L(10000), 1).toFixed(1)} ppm`], ['1 tablet per 5,000 gal a week', `${C.ppmPerDayFromTablets(L(5000), 1).toFixed(1)} ppm`], ['2 tablets per 5,000 gal a week', `${C.ppmPerDayFromTablets(L(5000), 2).toFixed(1)} ppm`]], 'Worked out from the tablet weight and its available chlorine.', 'txt')}
<p>The rules are a starting point for a lightly used pool. A floater cannot know your pool's sun and swimmers, so test free chlorine two or three times a week and add or remove a tablet until it holds.</p>
<h2>The catch: tablets keep raising stabiliser</h2>
<p>Trichlor tablets add about ${C.cyaFromChlorine(1, 1, tri).toFixed(1)} ppm of stabiliser (cyanuric acid) for every 1 ppm of chlorine they release. Stabiliser does not break down, so it climbs all season. Once it is high, the chlorine floor rises with it and the same tablets stop being enough.</p>
${table(['Chlorine from tablets', 'Stabiliser added a week', '30 to 60 ppm in', '30 to 90 ppm in'], USE.map((d) => [`${d} ppm a day`, `${C.cyaFromChlorine(d, 7, tri).toFixed(1)} ppm`, weeks(C.daysToCya(30, 60, d, tri)), weeks(C.daysToCya(30, 90, d, tri))]), `${T.cya.max} ppm is the top of the range for a chlorine pool on this site. 90 ppm is the most the US model code allows in a public pool.`)}
<p>So a pool that takes all 3 ppm a day from tablets goes from 30 to 60 ppm stabiliser in about ${weeks(C.daysToCya(30, 60, 3, tri))}. Two ways to slow it:</p>
<ul class="list"><li><b>Split the job.</b> Let tablets supply half the daily need and top up the rest with liquid chlorine, which adds no stabiliser. At 1.5 ppm a day from tablets the same climb takes ${weeks(C.daysToCya(30, 60, 1.5, tri))}.</li>
<li><b>Switch when it gets high.</b> Once stabiliser reaches ${T.cya.max} ppm, stop the tablets and use liquid chlorine or bleach. Test stabiliser every two weeks while you use tablets. If it is already too high, see <a href="/guides/how-to-lower-cyanuric-acid-in-pool/">how to lower cyanuric acid</a>.</li></ul>
<h2>Tablets also lower pH and alkalinity</h2>
<p>Trichlor is acidic. A pool fed only by tablets loses alkalinity over the season and its pH drifts down. Test alkalinity weekly and add baking soda when it falls under ${T.ta.aim} ppm: <a href="/guides/how-to-raise-alkalinity-in-pool/">how to raise alkalinity</a> gives the amounts.</p>
<h2>Where to put them</h2>
<ul class="list"><li><b>A floating dispenser or an inline feeder.</b> Open the vents or turn the dial up for more chlorine, down for less.</li>
<li><b>Not loose on the floor or steps.</b> A dissolving tablet bleaches vinyl and etches plaster where it sits.</li>
<li><b>Skimmer basket only if the maker allows it.</b> The water that passes over the tablet is very acidic and goes straight through the pump and heater. Never put tablets in a skimmer or feeder that has held cal-hypo: the two can react violently.</li></ul>
<h2>Tablets cannot raise chlorine fast</h2>
<p>A tablet dissolves over several days, so it holds a level but cannot fix a low reading today. If the test is low, add liquid chlorine with the <a href="/pool-chlorine-calculator/">chlorine calculator</a> first, then let the tablets carry it.</p>
<h2>Sources</h2>
<ul class="list small"><li>Indiana Department of Health, <a href="https://www.in.gov/health/eph/files/Chemical_adjustment_pool.pdf" rel="noopener">Water Chemistry Adjustment Guide</a>: trichlor 1.5 oz per 10,000 gallons per 1 ppm. Our tablet counts reproduce it.</li>
<li>Pool &amp; Hot Tub Alliance Recreational Water Quality Committee, <a href="https://www.iccsafe.org/building-safety-journal/bsj-technical/trichlor-the-dependable-pool-performer-2/" rel="noopener">"Trichlor: the dependable pool performer"</a> (2020): 0.6 ppm stabiliser per ppm of chlorine.</li>
<li>CDC, <a href="https://www.cdc.gov/model-aquatic-health-code/media/pdfs/2024/11/5th-Ed-MAHC-Code-508.pdf" rel="noopener">Model Aquatic Health Code, 5th edition</a>: stabiliser limit of 90 ppm for public pools.</li>
<li>Every figure on this page: <a href="/how-we-calculate/">how we calculate</a>.</li></ul>`,
  faq: [
    ['How many chlorine tablets for a 10,000 gallon pool?', `About ${tabs(10000, 2)} tablets a week if the pool uses 2 ppm of chlorine a day, and ${tabs(10000, 3)} at 3 ppm. The label's one tablet a week covers about ${C.ppmPerDayFromTablets(L(10000), 1).toFixed(1)} ppm a day.`],
    ['How many chlorine tablets for a 20,000 gallon pool?', `About ${tabs(20000, 2)} a week at 2 ppm a day and ${tabs(20000, 3)} at 3 ppm a day. Test after the first week and adjust.`],
    ['Can I put too many tablets in my pool?', 'Yes. Chlorine can climb over 10 ppm, and every extra tablet adds stabiliser that only draining removes. Add one at a time and test.'],
    ['How long does a 3-inch tablet last?', 'Several days to a week, depending on water flow, temperature and how far the dispenser vents are open. A tablet that vanishes in a day or two means more flow over it, not more chlorine needed.'],
    ['Are 1-inch tablets better for small pools?', 'They dissolve faster and are easier to dose in small above-ground pools. The chemistry is the same: count by weight, not by tablet. Divide the chart figure by your tablet weight in ounces and multiply by 8.'],
  ],
  related: ['/pool-chlorine-calculator/', '/pool-stabilizer-calculator/', '/guides/how-to-lower-cyanuric-acid-in-pool/', '/guides/how-often-to-test-pool-water/'],
};
