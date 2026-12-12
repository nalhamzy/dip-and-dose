import { C, L, n } from '../parts.mjs';
import { table } from '../layout.mjs';

const bleach = C.chlorineById('bleach-6');
const HALF_CUP = 24 * C.ML_PER_TSP; // 8 tablespoons
const gal = (rise) => C.lToGal(C.volumeFromRise({ ml: HALF_CUP }, bleach, rise));
const RISES = [2, 3, 4, 5, 6, 8];

export default {
  slug: 'hot-tub-volume-calculator',
  published: '2026-12-12',
  title: 'Hot Tub Volume Calculator: Measure the Real Gallons',
  description: 'Work out how many gallons your hot tub really holds: the box estimate, the hose-timing method, and a chlorine test method that allows for seats.',
  h1: 'Hot tub volume calculator',
  card: 'Three ways to find the real gallons, seats and all',
  lede: 'A hot tub is a box full of seats, footwells and jets, so length times width times depth overstates the water, often by a lot. The calculator below gives that upper limit. The two methods under it measure the real figure.',
  tool: 'volume',
  body: () => `<h2>Method 1: the box estimate (an upper limit)</h2>
<p>Pick "rectangle" or "round" above and enter the inside size and the water depth from the floor of the footwell. The answer is what the tub would hold with no seats. Seats and the shell shape take up a large share of that, so treat it as the most it could be, not the dose volume. If the tub's manual or spec sheet lists a water capacity, use that instead.</p>
<h2>Method 2: time the hose when you refill</h2>
<ol class="list"><li>Time how long the hose takes to fill a 5-gallon bucket.</li><li>Flow in gallons a minute is 5 divided by that time in minutes. A bucket in 30 seconds is 10 gallons a minute.</li><li>Fill the empty tub with the same hose at the same tap setting and time it to your normal water line.</li><li>Gallons = flow × minutes. At 10 gallons a minute, a 42-minute fill is 420 gallons.</li></ol>
<p>Easy at the next drain and refill, and good to within the accuracy of your bucket timing.</p>
<h2>Method 3: measure it with chlorine (no draining)</h2>
<p>The rise in free chlorine from a known dose depends only on the volume: half the water, twice the rise. So add a measured dose, mix, test the rise, and work backwards.</p>
<ol class="list"><li>Test free chlorine with a drop test kit (strips are too coarse for this). Do it when chlorine has been holding steady, not straight after a soak.</li><li>With the jets running and the cover off, add exactly half a cup (8 tablespoons) of fresh, plain 6% bleach.</li><li>Run the jets for 10 minutes, then test again.</li><li>Rise = second reading minus the first. Read your gallons off this chart:</li></ol>
${table(['Free chlorine went up by', 'Your tub holds about'], RISES.map((r) => [`${r} ppm`, `${n(gal(r))} gallons`]), 'For half a cup of 6% bleach. Worked out by the same formula as our chlorine doses, run backwards.')}
<h2>How close is method 3?</h2>
<p>A drop test reads to the nearest 0.5 ppm, so the rise you measure can be off by up to half a ppm. The bigger the rise, the less that matters:</p>
${table(['Rise you read', 'Tub holds', 'If the true rise was 0.5 ppm lower', 'If it was 0.5 ppm higher'], [3, 5, 8].map((r) => [`${r} ppm`, `${n(gal(r))} gal`, `${n(gal(r - 0.5))} gal`, `${n(gal(r + 0.5))} gal`]), 'A rise of 5 ppm or more gives an answer within about a tenth. For a large tub, use a full cup and double the gallons in the first chart.')}
<p>The same method works for a pool of awkward shape: use liquid chlorine, a much larger dose and the <a href="/pool-chlorine-calculator/">chlorine calculator</a> to pick the amount for an expected rise of about 3 ppm.</p>
<h2>Why it is worth getting right</h2>
<p>Doses scale with the volume. Dose a 350 gallon tub as if it held 500 and every chemical goes in ${Math.round((500 / 350 - 1) * 100)}% too strong. In a hot tub that is the difference between a comfortable soak and stinging eyes. Once you know the figure, the <a href="/guides/hot-tub-chemical-chart/">hot tub chemical chart</a> has the amounts.</p>`,
  faq: [
    ['How many gallons is a typical hot tub?', 'Most home hot tubs hold somewhere between about 300 and 600 gallons; small two-seat tubs less, swim spas far more. The maker\'s spec sheet gives your model\'s figure, or measure it with one of the methods above.'],
    ['Why does the box calculation overstate the volume?', 'Seats, loungers, footwell steps and the moulded shell all sit inside the box. They displace water that the length × width × depth sum counts.'],
    ['Does the chlorine method work with bromine?', 'Not with this chart. It is worked out for chlorine bleach and a chlorine test. Do it at a refill, before the bromine goes in, or time the hose instead.'],
  ],
  related: ['/guides/hot-tub-chemical-chart/', '/pool-volume-calculator/', '/lsi-calculator/'],
};
