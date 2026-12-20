// The eleven single calculators. Each page = a short answer-first intro, the tool, the maths in
// plain words, a dose chart worked out by the same code the tool runs, and a few questions.
import { SITE } from './config.mjs';
import { SAFETY, adSlot, buyLinks, page, partner, table } from './layout.mjs';
import { C, L, SIZES, acid, both, calhypo, cards, crumbLd, crumbs, dryAcid, faqHtml, faqLd, liquid, n, us } from './parts.mjs';

const T = C.targets({ sanitizer: 'chlorine', surface: 'plaster' });
const TS = C.targets({ sanitizer: 'salt', surface: 'plaster' });
const row = (gal, cells) => [`${n(gal)} gal`, ...cells];

// Worked examples. Sizes are picked by hand; every gallon and dose comes from chem.mjs.
const VOL = {
  rect: { shape: 'rectangle', length: 32, width: 16, shallow: 3, deep: 6 },
  round: { shape: 'round', diameter: 24, shallow: 4 },
  oval: { shape: 'oval', length: 30, width: 15, shallow: 4 },
  kidney: { shape: 'kidney', length: 30, width: 16, width2: 12, shallow: 3, deep: 6 },
  lshape: { shape: 'lshape', length: 30, width: 15, length2: 12, width2: 10, shallow: 3, deep: 5 },
};
const gal = (s) => n(C.volumeGallons(s));
/** An "oval" with straight sides and half-round ends: a rectangle plus a circle. */
const straightOval = (length, width, shallow) => C.volumeGallons({ shape: 'rectangle', length: length - width, width, shallow }) + C.volumeGallons({ shape: 'round', diameter: width, shallow });
const DOSE = { gal: 15000, now: 1, cya: 40 };
const doseTo = C.targets({ sanitizer: 'chlorine' }, DOSE.cya).fc.aim;
const doseOf = (p, g = DOSE.gal, ppm = doseTo - DOSE.now) => { const d = C.chlorineDose(L(g), ppm, p); return p.form === 'liquid' ? { ml: d.ml } : { g: d.g }; };

export const CALCS = [
  {
    slug: 'pool-volume-calculator', tool: 'volume', updated: '2026-12-18', name: 'Pool volume', blurb: 'Gallons from the shape and size',
    title: 'How to Calculate Pool Gallons: Pool Volume Calculator',
    description: 'Length × width × average depth × 7.48 = pool gallons. Calculator, formulas and worked examples for rectangle, round, oval, kidney and L-shaped pools.',
    h1: 'How to calculate pool gallons',
    lede: 'Multiply length × width × average water depth, all in feet, then by 7.48. For a round or oval pool multiply by 5.87 instead. Or enter your sizes here and let the calculator do it.',
    body: () => `<h2>Pool gallons formula for each shape</h2>
<p>Volume is the water surface area times the average water depth. One cubic foot of water is 7.48 US gallons, so cubic feet × 7.48 gives gallons.</p>
${table(['Shape', 'Formula (sizes in feet)', 'Worked example', 'Gallons'], [
    ['Rectangle', 'length × width × average depth × 7.48', '32 × 16 × 4.5 × 7.48', gal(VOL.rect)],
    ['Round', 'diameter × diameter × depth × 5.87', '24 × 24 × 4 × 5.87', gal(VOL.round)],
    ['Oval', 'length × width × depth × 5.87', '30 × 15 × 4 × 5.87', gal(VOL.oval)],
    ['Kidney', '(wide end + narrow end) × length × 0.45 × average depth × 7.48', '(16 + 12) × 30 × 0.45 × 4.5 × 7.48', gal(VOL.kidney)],
    ['L-shape', 'both rectangles added, × average depth × 7.48', '(30 × 15 + 12 × 10) × 4 × 7.48', gal(VOL.lshape)],
  ], '5.87 is 7.48 × π ÷ 4. Many charts round the two numbers to 7.5 and 5.9, which changes the answer by less than 1%. The gallons here use the unrounded numbers.', 'txt')}
<h2>How to calculate pool gallons, step by step</h2>
<ol class="list"><li><b>Measure the water, not the pool.</b> Length and width at the waterline, in feet.</li>
<li><b>Measure the water depth at both ends.</b> Hold a pole straight down and read the water line.</li>
<li><b>Average the depth:</b> (shallow + deep) ÷ 2. A pool from 3 ft to 6 ft averages 4.5 ft.</li>
<li><b>Multiply:</b> length × width × average depth gives cubic feet.</li>
<li><b>Times 7.48</b> gives gallons. A 16 × 32 ft pool, 3 to 6 ft deep, is 32 × 16 × 4.5 = ${n(32 * 16 * 4.5)} cubic feet, or ${gal(VOL.rect)} gallons.</li></ol>
<h2>Quick table: gallons by size and average depth</h2>
${table(['Rectangle', ...[3.5, 4, 4.5, 5, 5.5].map((d) => `${d} ft`)], [[10, 20], [12, 24], [14, 28], [15, 30], [16, 32], [18, 36], [20, 40]].map(([w, l]) => [`${w} × ${l} ft`, ...[3.5, 4, 4.5, 5, 5.5].map((d) => gal({ shape: 'rectangle', length: l, width: w, shallow: d }))]))}
${table(['Round', ...[42, 46, 48].map((d) => `${d} in of water`)], [12, 15, 18, 21, 24, 27, 30].map((d) => [`${d} ft`, ...[42, 46, 48].map((inch) => gal({ shape: 'round', diameter: d, shallow: inch / 12 }))]), 'See <a href="/pool-sizes/">every standard size</a>, with its salt, chlorine, pump and heater figures.')}
<h2>Getting the depth right</h2>
<p><b>Average depth</b> is the shallow end plus the deep end, divided by two. That is exact for a floor with an even slope and close enough for most others. If your pool has a short deep hopper and a long shallow shelf, measure the depth in a few places and average them.</p>
<p><b>Use the water depth, not the wall height.</b> A 52-inch above-ground wall usually holds about 46 inches of water. Using the wall height overstates the volume by about a tenth, and every dose after that is a tenth too big.</p>
<p><b>Inches to feet:</b> divide by 12. The formulas need feet, so 46 inches of water is 3.83, not 4.6.</p>
${table(['Inches of water', ...[36, 40, 42, 44, 46, 48, 50, 54].map(String)], [['Feet', ...[36, 40, 42, 44, 46, 48, 50, 54].map((x) => (x / 12).toFixed(2))]])}
<h2>Oval pools with straight sides</h2>
<p>The oval formula is for a true ellipse. If your pool has two straight sides and half-round ends, it holds more. Work it out as a rectangle plus a circle: the rectangle is (length − width) × width, and the circle is as wide as the pool. At 15 × 30 ft with 4 ft of water that is ${n(straightOval(30, 15, 4))} gallons against ${gal(VOL.oval)} for an ellipse, ${Math.round((straightOval(30, 15, 4) / C.volumeGallons(VOL.oval) - 1) * 100)}% more. That is why some charts multiply an oval by 6.7 instead of 5.9.</p>
<h2>Odd shapes, or no way to measure</h2>
<ul class="list"><li><b>Freeform:</b> split it into rectangles and circles, work out each and add them.</li>
<li><b>Read the water meter</b> before and after a fill. Most US meters read in gallons or cubic feet (× 7.48).</li>
<li><b>Use a chlorine test:</b> add a measured dose of liquid chlorine after dark, let the pump mix it, and see how far free chlorine rises. In 10,000 gallons, half a gallon of 12.5% liquid raises it by ${+C.chlorineRise(L(10000), { ml: 64 * C.ML_PER_FLOZ }, liquid).toFixed(1)} ppm; in 20,000 gallons, by ${+C.chlorineRise(L(20000), { ml: 64 * C.ML_PER_FLOZ }, liquid).toFixed(1)} ppm. It is only as exact as your test, so treat it as a check. The <a href="/guides/hot-tub-volume-calculator/">hot tub volume guide</a> shows the method.</li></ul>
<h2>What to do with the number</h2>
<p>Save it in the calculator above and every dose here uses it: start with the <a href="/pool-chlorine-calculator/">chlorine calculator</a>, the <a href="/pool-salt-calculator/">salt calculator</a>, or the <a href="/">full dosing plan</a> from one water test.</p>`,
    faq: [
      ['How many gallons is a 16 × 32 pool?', `With a floor from 3 to 6 ft (4.5 ft average) about ${gal(VOL.rect)} gallons. At 3 to 8 ft (5.5 ft average) it is about ${gal({ ...VOL.rect, deep: 8 })}.`],
      ['Why multiply by 7.48?', 'Length × width × depth in feet gives cubic feet, and one cubic foot holds 7.48 US gallons. For litres, measure in metres and multiply cubic metres by 1,000.'],
      ['How many gallons is my pool if I do not know the depth?', 'Measure it: hold a tape or a marked pole straight down at the shallow end and at the deep end, read the water line, and average the two. Guessing the depth is the most common reason doses come out wrong.'],
      ['How accurate does the volume need to be?', 'Within about 10% is fine. Chemical doses are forgiving at that level, and you test again after every addition anyway. A way to check it: add a measured dose of salt or liquid chlorine, test the rise, and compare it with what the calculator predicted.'],
      ['How many litres is that?', 'One US gallon is 3.785 litres, so a 15,000 gallon pool holds about 56,800 litres. Switch the calculator to Metric to enter metres and get litres.'],
    ],
    related: ['pool-salt-calculator', 'pool-chlorine-calculator', 'pool-pump-size-calculator'],
    guides: ['/guides/hot-tub-volume-calculator/'],
  },
  {
    buy: [['Pool salt', 'pool salt 40 lb'], ['Salt test strips', 'pool salt test strips']],
    slug: 'pool-salt-calculator', tool: 'salt', name: 'Pool salt', blurb: 'Pounds and bags to reach your target',
    title: 'Pool Salt Calculator: How Many Bags to Add',
    description: 'Enter your pool volume and current salt level to see how many pounds and 40 lb bags of salt to add, or how much water to replace if it is too high.',
    h1: 'Pool salt calculator',
    lede: 'Enter the volume, the salt reading you have now and the level your salt cell asks for. You get pounds, 40 lb bags, and how to add it without overshooting.',
    body: () => `${partner('salt', 'Need a salt test that reads in ppm?')}
<h2>How the salt dose is worked out</h2>
<p>Salt is the simplest dose in pool care: 1 ppm is 1 milligram per litre, so the salt to add is the rise you want times the volume. In US units that is <b>${us({ g: C.saltDose(L(10000), 1000) })} of salt to raise 10,000 gallons by 1,000 ppm</b>, or about 8.3 lb per 1,000 gallons.</p>
<p>Many salt cells want 2,700 to 3,400 ppm and run best near 3,200. Others ask for 3,600 ppm or more. The right number is the one in your cell's manual, so check it and enter it as the target.</p>
<h2>Salt chart: pounds to reach 3,200 ppm</h2>
${table(['Pool', 'From 0', 'From 1,000', 'From 2,000', 'From 2,500', 'From 2,800'], SIZES.map((g) => row(g, [0, 1000, 2000, 2500, 2800].map((now) => `${n(C.saltDose(L(g), 3200 - now) / C.G_PER_LB)} lb`))), 'Divide by 40 for bags. Use pool salt that is at least 99% pure, with no anti-caking agent.')}
<h2>How to add it</h2>
<ol class="list"><li>Test the salt first. The cell's own display can read low in cold water, so check with a strip or a drop test.</li><li>Turn the salt cell off and leave the pump running.</li><li>Pour about three quarters of the dose around the shallow end and brush it until it dissolves. Do not pour it into the skimmer.</li><li>Run the pump for 24 hours, test again, and add the rest only if you still need it.</li><li>Turn the cell back on.</li></ol>
<p>Salt does not evaporate or get used up. You only lose it with water: splash-out, backwashing, leaks and draining. That is why a pool that needed salt at opening rarely needs more than a top-up later.</p>`,
    faq: [
      ['How much salt do I need for a 10,000 gallon pool?', `A new fill with no salt needs about ${n(C.saltDose(L(10000), 3200) / C.G_PER_LB)} lb to reach 3,200 ppm, which is ${(C.saltDose(L(10000), 3200) / C.G_PER_LB / 40).toFixed(1)} bags of 40 lb. If the water already has some salt, enter the reading above for the exact top-up.`],
      ['What if I added too much salt?', 'A few hundred ppm over is harmless and most cells keep working. Well over the limit in your manual, the only fix is to replace some of the water. The calculator shows the share to replace when your reading is above the target.'],
      ['Can I use water softener salt?', 'Plain solar salt or pellets that are 99% or more sodium chloride work, though pellets dissolve slowly. Avoid any bag that lists anti-caking agents, rust remover or iodine: they stain and cloud the water.'],
    ],
    related: ['pool-volume-calculator', 'pool-stabilizer-calculator', 'pool-chlorine-calculator'],
    guides: ['/guides/salt-chlorinator-size/', '/guides/salt-cell-not-making-chlorine/'],
  },
  {
    buy: [['Liquid chlorine', 'liquid pool chlorine'], ['Cal-hypo', 'calcium hypochlorite pool shock'], ['Chlorine tablets', 'trichlor chlorine tablets 3 inch']],
    slug: 'pool-chlorine-calculator', tool: 'chlorine', updated: '2026-12-20', name: 'Pool chlorine', blurb: 'Liquid, bleach, cal-hypo or dichlor',
    title: 'Pool Chlorine Calculator: Dosage by Pool Size and PPM',
    description: 'Chlorine dosing calculator for pools: enter gallons and ppm to get the dose of liquid chlorine, bleach, cal-hypo or dichlor, with charts and the formula.',
    h1: 'Pool chlorine calculator',
    lede: 'Enter your gallons and your free chlorine reading to get the dose of liquid chlorine, bleach, cal-hypo or dichlor. Add your stabiliser (CYA) reading and the calculator sets the right target for you.',
    body: () => `<h2>Chlorine dosage chart: to raise free chlorine by 1 ppm</h2>
${table(['Pool', 'Liquid 12.5%', 'Liquid 10%', 'Bleach 6%', 'Cal-hypo 68%', 'Dichlor 56%'], SIZES.map((g) => row(g, ['liquid-12.5', 'liquid-10', 'bleach-6', 'calhypo-68', 'dichlor-56'].map((id) => us(doseOf(C.chlorineById(id), g, 1))))), 'Multiply by the ppm you want to add. Solids are by weight: use a scale, not a cup.')}
<h2>A worked example</h2>
<p>A ${n(DOSE.gal)} gallon pool tests at ${DOSE.now} ppm free chlorine with ${DOSE.cya} ppm stabiliser. The dose target for that stabiliser is ${doseTo} ppm, so it needs ${doseTo} − ${DOSE.now} = ${doseTo - DOSE.now} ppm. Any one of these does it:</p>
${table(['Product', 'Dose'], C.CHLORINE.filter((p) => p.id !== 'trichlor-90').map((p) => [p.name, us(doseOf(p))]), 'Pick one. Never mix two kinds of chlorine, in the water or in a bucket.', 'txt')}
<h2>The chlorine dosing formula</h2>
<ul class="list"><li><b>Liquid chlorine or bleach:</b> fluid ounces = gallons × ppm to add × 128 ÷ (10,000 × the % on the label). One gallon is 128 fluid ounces.</li>
<li><b>Granules:</b> pounds = gallons × ppm to add × 8.34 ÷ 1,000,000 ÷ available chlorine (0.68 for a 68% product). A gallon of water weighs 8.34 lb.</li></ul>
<p>For the example above with 12.5% liquid: ${n(DOSE.gal)} × ${doseTo - DOSE.now} × 128 ÷ (10,000 × 12.5) = ${n(doseOf(liquid).ml / C.ML_PER_FLOZ)} fluid ounces, or ${us(doseOf(liquid))}.</p>
<h2>What each chlorine product adds</h2>
<p>One gallon of 12.5% liquid chlorine raises 10,000 gallons by 12.5 ppm. Everything else follows from the strength on the label: weaker liquid needs more, and granules are dosed by weight from their available chlorine.</p>
${table(['To raise 10,000 gal by 1 ppm', 'Amount', 'What else it adds'], C.CHLORINE.filter((p) => p.id !== 'trichlor-90').map((p) => {
    const d = C.chlorineDose(L(10000), 1, p);
    return [p.name, us(p.form === 'liquid' ? { ml: d.ml } : { g: d.g }), p.cya ? `${(p.cya * 10).toFixed(1)} ppm stabiliser per 10 ppm chlorine` : p.ch ? `${(p.ch * 10).toFixed(1)} ppm calcium per 10 ppm chlorine` : 'a little salt'];
  }), 'Liquid chlorine loses strength in heat and with age; a jug that sat in the sun all summer is weaker than its label.', 'txt')}
<h2>The right free chlorine level depends on stabiliser</h2>
<p>Stabiliser (cyanuric acid) shields chlorine from sunlight by holding most of it in reserve. The more stabiliser in the water, the more total chlorine you need for the same working strength. A fixed "1 to 3 ppm" is right with little stabiliser and too low with a lot.</p>
${table(['Stabiliser (CYA)', 'Never below', 'Dose up to (added by hand)', 'Dose up to (salt cell)'], [0, 30, 40, 50, 60, 70, 80, 100].map((cya) => {
    const a = C.targets({ sanitizer: 'chlorine' }, cya).fc, s = C.targets({ sanitizer: 'salt' }, cya).fc;
    return [cya ? `${cya} ppm` : 'none', `${a.min} ppm`, `${a.aim} ppm`, `${s.aim} ppm`];
  }), 'The floor is 5% of the stabiliser reading, and never under 2 ppm once there is stabiliser in the water. The dose target sits above the floor so the level does not dip under it before your next test. Keep it at or under 10 ppm for swimming.')}
<p>The 5% floor is the ratio a committee of pool-chemistry researchers recommended for the US model pool code in 2019 (stabiliser no more than 20 times free chlorine). <a href="/how-we-calculate/">Sources are on the maths page.</a></p>
<h2>Chlorine chart: liquid 12.5% to raise free chlorine</h2>
${table(['Pool', '+2 ppm', '+3 ppm', '+4 ppm', '+5 ppm'], SIZES.map((g) => row(g, [2, 3, 4, 5].map((d) => us({ ml: C.chlorineDose(L(g), d, liquid).ml })))), 'Going higher to clear algae? That is a shock dose: use the <a href="/pool-shock-calculator/">shock calculator</a>.')}
<h2>Metric chlorine dosage: to raise free chlorine by 1 ppm (1 mg/L)</h2>
${table(['Pool', 'Liquid 12.5%', 'Liquid 10%', 'Cal-hypo 68%', 'Dichlor 56%'], [10, 25, 40, 50, 75, 100].map((m3) => [`${m3} m³ (${n(m3 * 1000)} L)`, ...['liquid-12.5', 'liquid-10', 'calhypo-68', 'dichlor-56'].map((id) => C.fmtAmount(doseOf(C.chlorineById(id), C.lToGal(m3 * 1000), 1), true))]))}
<p>In Australia the label gives the strength in g/L or g/kg instead of a percentage. The <a href="/guides/pool-chlorine-calculator-australia/">pool chlorine calculator for Australia</a> takes that number and works in litres, millilitres and grams.</p>
<h2>How to add the dose</h2>
<ol class="list"><li>Test free chlorine and stabiliser. Not sure of the gallons? <a href="/pool-volume-calculator/">Calculate your pool gallons</a> first: a wrong volume makes every dose wrong.</li>
<li>In the evening, with the pump running, pour liquid chlorine slowly in front of a return jet. Pre-dissolve granules in a bucket of pool water if you have a vinyl liner: water in the bucket first, then the granules.</li>
<li>Let the pump run for about 30 minutes, keep swimmers out until it has mixed, and test again.</li>
<li>Top up only if the test says so.</li></ol>
<p>Tablets (trichlor) dissolve over days, so they hold a level but cannot raise it today. They also add ${(C.chlorineById('trichlor-90').cya * 10).toFixed(1)} ppm of stabiliser for every 10 ppm of chlorine, which is how tablet-fed pools end up with too much. <a href="/pool-stabilizer-calculator/">Check your stabiliser</a> a few times a season. For how many tablets your pool needs, see the <a href="/guides/how-many-chlorine-tablets-for-pool/">chlorine tablets chart</a>.</p>`,
    faq: [
      ['How much liquid chlorine do I add to a 10,000 gallon pool?', `${us({ ml: C.chlorineDose(L(10000), 1, liquid).ml })} of 12.5% liquid chlorine raises 10,000 gallons by 1 ppm, so a typical 3 ppm top-up is ${us({ ml: C.chlorineDose(L(10000), 3, liquid).ml })}.`],
      ['How many ppm of chlorine does a gallon add?', `One gallon of 12.5% liquid chlorine adds ${+C.chlorineRise(L(10000), { ml: 128 * C.ML_PER_FLOZ }, liquid).toFixed(1)} ppm to 10,000 gallons, ${+C.chlorineRise(L(15000), { ml: 128 * C.ML_PER_FLOZ }, liquid).toFixed(1)} ppm to 15,000 and ${+C.chlorineRise(L(20000), { ml: 128 * C.ML_PER_FLOZ }, liquid).toFixed(2)} ppm to 20,000.`],
      ['Is pool chlorine the same as bleach?', 'Liquid pool chlorine and plain household bleach are both sodium hypochlorite in water. Pool chlorine is stronger (10 to 12.5%) than bleach (5 to 7.5%). Use only plain, unscented bleach with no "splashless" or fabric additives, and dose by the strength on the label.'],
      ['When is the best time to add chlorine?', 'In the evening, with the pump running. Sunlight destroys unprotected chlorine within hours, so an evening dose gets a full night to work.'],
      ['How long after adding chlorine can I swim?', 'After a normal top-up, wait until the pump has mixed it in (about 30 minutes) and free chlorine tests at or under 10 ppm. After shocking, wait until it has fallen back to 10 ppm or below.'],
    ],
    related: ['pool-volume-calculator', 'pool-shock-calculator', 'pool-stabilizer-calculator', 'pool-ph-calculator'],
    guides: ['/guides/pool-chlorine-calculator-australia/', '/guides/how-much-bleach-to-add-to-pool/', '/guides/how-many-chlorine-tablets-for-pool/', '/guides/hot-tub-chemical-chart/'],
  },
  {
    buy: [['Liquid chlorine', 'liquid pool chlorine'], ['Cal-hypo shock', 'calcium hypochlorite pool shock']],
    slug: 'pool-shock-calculator', tool: 'shock', name: 'Pool shock', blurb: 'Shock level and the amount to reach it',
    title: 'Pool Shock Calculator: How Much Shock for Your Pool',
    description: 'Find the shock level for your pool from its stabiliser reading, and how much liquid chlorine or cal-hypo it takes to get there from where you are.',
    h1: 'Pool shock calculator',
    lede: 'Shocking means raising free chlorine high enough, for long enough, to burn off algae and used-up chlorine. How high depends on your stabiliser. Enter your readings to get the level and the dose.',
    body: () => `<h2>How the shock level is worked out</h2>
<p>"One bag per 10,000 gallons" ignores the one thing that decides whether a shock works: stabiliser. Stabiliser holds chlorine in reserve, so a pool with 80 ppm needs far more chlorine to reach the same killing strength as a pool with 30 ppm.</p>
<p>This calculator uses <b>40% of the stabiliser reading, with a floor of 10 ppm</b>. That is a rule of thumb from pool-owner practice, not a health code: product labels usually just say "raise to 10 ppm", which is enough only when stabiliser is low.</p>
${table(['Stabiliser (CYA)', 'Shock level', 'Liquid 12.5% from 2 ppm, 10,000 gal', 'Cal-hypo 68% from 2 ppm, 10,000 gal'], [0, 30, 40, 50, 60, 80, 100].map((cya) => {
    const lv = C.shockLevel(cya);
    return [cya ? `${cya} ppm` : 'none', `${lv} ppm`, us({ ml: C.chlorineDose(L(10000), lv - 2, liquid).ml }), us({ g: C.chlorineDose(L(10000), lv - 2, calhypo).g })];
  }))}
<h2>How to shock a pool</h2>
<ol class="list"><li>Test free chlorine, combined chlorine, pH and stabiliser.</li><li>Bring pH down to 7.2 to 7.4 first. Chlorine works harder at lower pH, and a pH test reads falsely high once chlorine is above 10 ppm.</li><li>At dusk, with the pump running, add the dose. Pre-dissolve cal-hypo in a bucket of pool water if you have a vinyl liner.</li><li>Brush the walls and floor.</li><li>Test again in the morning and top back up to the shock level. Repeat until the water is clear, combined chlorine is 0.4 ppm or less, and chlorine holds overnight.</li><li>Let free chlorine drift back to 10 ppm or below before anyone swims.</li></ol>
<p><b>Which shock?</b> Liquid chlorine adds nothing else to the water. Cal-hypo adds ${(calhypo.ch * 10).toFixed(1)} ppm of calcium per 10 ppm of chlorine, which is fine unless your calcium is already high. Dichlor adds ${(C.chlorineById('dichlor-56').cya * 10).toFixed(1)} ppm of stabiliser per 10 ppm, so shocking with it raises the very thing that makes the next shock harder.</p>`,
    faq: [
      ['How much shock do I need for a 10,000 gallon pool?', `With stabiliser at 40 ppm the shock level is ${C.shockLevel(40)} ppm. From 2 ppm that takes ${us({ ml: C.chlorineDose(L(10000), C.shockLevel(40) - 2, liquid).ml })} of 12.5% liquid chlorine or ${us({ g: C.chlorineDose(L(10000), C.shockLevel(40) - 2, calhypo).g })} of 68% cal-hypo. Enter your own readings above for your pool.`],
      ['How often should I shock my pool?', 'When a test says so, not by the calendar: combined chlorine above 0.4 ppm, visible algae, cloudy water with low chlorine, or after a heavy bather load or a storm. A pool that keeps free chlorine in range for its stabiliser level rarely needs it.'],
      ['Why is my pool still green after shocking?', 'Usually the level was not held. A single dose gets used up within hours on a green pool. Test, top back up to shock level, brush and filter, and repeat until it clears. Very high stabiliser (above about 90 ppm) can make this impractical; replacing some water first is cheaper.'],
    ],
    related: ['pool-chlorine-calculator', 'pool-stabilizer-calculator', 'pool-ph-calculator'],
    guides: ['/guides/green-pool-water/', '/guides/pool-closing-chemicals/'],
  },
  {
    buy: [['Muriatic acid', 'muriatic acid pool'], ['Dry acid', 'dry acid pool ph decreaser'], ['Soda ash', 'soda ash pool ph increaser']],
    slug: 'pool-ph-calculator', tool: 'ph', name: 'Pool pH', blurb: 'Acid to lower it, soda ash or borax to raise it',
    title: 'Pool pH Calculator: Acid or Soda Ash to Add',
    description: 'How much muriatic acid or dry acid lowers your pool pH, and how much soda ash or borax raises it, worked out from your alkalinity and stabiliser.',
    h1: 'Pool pH calculator',
    lede: 'Enter the volume, your pH now and your total alkalinity. The dose depends on alkalinity more than on anything else, which is why a chart that ignores it is often wrong.',
    body: () => {
      const w = (ph, ta) => ({ ph, ta, cya: 40, tds: 1000 });
      return `<h2>How the pH dose is worked out</h2>
<p>pH does not move in a straight line. Total alkalinity is a buffer: it resists pH change, so the same pool needs twice the acid at 160 ppm alkalinity that it needs at 80. Stabiliser buffers a little too. The calculator models these buffers (carbonate, cyanurate and borate) and solves for the acid or base that moves your water from one pH to the other. <a href="/how-we-calculate/">The method is written out here.</a></p>
<h2>Acid chart: muriatic acid 31.45% to reach pH 7.5, per 10,000 gallons</h2>
${table(['pH now', 'Alkalinity 60', 'Alkalinity 80', 'Alkalinity 100', 'Alkalinity 120', 'Alkalinity 150'], [7.7, 7.8, 8.0, 8.2, 8.4].map((ph) => [String(ph.toFixed(1)), ...[60, 80, 100, 120, 150].map((ta) => us({ ml: C.acidForPh(L(10000), w(ph, ta), 7.5, acid).ml }))]), 'With 40 ppm stabiliser. Double it for 20,000 gallons, halve it for 5,000.')}
<h2>Soda ash chart: to reach pH 7.4, per 10,000 gallons</h2>
${table(['pH now', 'Alkalinity 60', 'Alkalinity 80', 'Alkalinity 100', 'Alkalinity 120'], [7.2, 7.0, 6.8].map((ph) => [String(ph.toFixed(1)), ...[60, 80, 100, 120].map((ta) => us({ g: C.sodaAshForPh(L(10000), w(ph, ta), 7.4).g }))]), 'With 40 ppm stabiliser. Low pH readings are hard to measure exactly, so add half, wait an hour and test again.')}
<p><b>Add it in stages.</b> Test kits read pH to the nearest 0.2 at best, so no dose can be exact. Add about two thirds, let the pump run for an hour, test again, then add the rest if you still need it.</p>
<p><b>Lowering pH:</b> pour acid slowly in front of a return jet with the pump running, away from the skimmer and any metal. Muriatic acid is cheaper and adds nothing lasting to the water. Dry acid is easier to handle but adds sulfate, which is hard on salt cells and plaster over time.</p>
<p><b>Raising pH:</b> if alkalinity is also low, raise that first with baking soda; pH often follows. Soda ash raises both pH and alkalinity. Borax raises pH with about half the alkalinity rise. If alkalinity is already fine and pH is only a little low, running a fountain, waterfall or upward-pointing jets raises pH for free by driving off carbon dioxide.</p>`;
    },
    faq: [
      ['How much muriatic acid do I add to lower pH?', `For 10,000 gallons with alkalinity at 100 ppm, going from 7.8 to 7.5 takes about ${us({ ml: C.acidForPh(L(10000), { ph: 7.8, ta: 100, cya: 40, tds: 1000 }, 7.5, acid).ml })} of 31.45% muriatic acid, and from 8.0 to 7.5 about ${us({ ml: C.acidForPh(L(10000), { ph: 8.0, ta: 100, cya: 40, tds: 1000 }, 7.5, acid).ml })}. Enter your own alkalinity above: it changes the answer a lot.`],
      ['Why does my pH keep rising?', 'Three common causes: high total alkalinity (above about 120 ppm), lots of aeration (waterfalls, spillovers, a salt cell bubbling hydrogen), and new plaster. Lowering alkalinity toward 70 to 80 ppm slows the rise.'],
      ['What should pool pH be?', '7.2 to 7.8, and 7.4 to 7.6 is the comfortable middle. Below 7.2 the water stings eyes and eats metal and plaster. Above 7.8 chlorine is weaker and scale forms more easily.'],
    ],
    related: ['pool-alkalinity-calculator', 'lsi-calculator', 'pool-chlorine-calculator'],
    guides: ['/guides/how-to-raise-ph-in-pool/', '/guides/how-to-lower-ph-in-pool/'],
  },
  {
    buy: [['Baking soda (sodium bicarbonate)', 'sodium bicarbonate pool alkalinity increaser'], ['Muriatic acid', 'muriatic acid pool']],
    slug: 'pool-alkalinity-calculator', tool: 'alkalinity', name: 'Pool alkalinity', blurb: 'Baking soda to raise it, acid to lower it',
    title: 'Pool Alkalinity Calculator: Baking Soda or Acid Dose',
    description: 'How much baking soda raises your pool total alkalinity, and how much acid lowers it, with what the acid will do to your pH on the way.',
    h1: 'Pool alkalinity calculator',
    lede: 'Total alkalinity steadies pH. Enter the volume and your reading to get the baking soda or acid dose, and see how far an acid dose will pull pH down so you can do it in safe steps.',
    body: () => `<h2>How the alkalinity dose is worked out</h2>
<p>Alkalinity is reported "as calcium carbonate", so the dose is straight chemistry: <b>${us({ g: C.bakingSodaDose(L(10000), 10) })} of baking soda raises 10,000 gallons by 10 ppm</b>, and <b>${us(C.acidForAlkalinity(L(10000), 10, acid))} of 31.45% muriatic acid lowers it by 10 ppm</b>.</p>
<h2>Baking soda chart: to raise total alkalinity</h2>
${table(['Pool', '+10 ppm', '+20 ppm', '+30 ppm', '+40 ppm'], SIZES.map((g) => row(g, [10, 20, 30, 40].map((d) => us({ g: C.bakingSodaDose(L(g), d) })))), 'Grocery-store baking soda is the same chemical as "alkalinity increaser".')}
<h2>Acid chart: to lower total alkalinity</h2>
${table(['Pool', '−10 ppm', '−20 ppm', '−30 ppm', '−40 ppm'], SIZES.map((g) => row(g, [10, 20, 30, 40].map((d) => us(C.acidForAlkalinity(L(g), d, acid))))), `Muriatic acid 31.45%. With dry acid, use ${us(C.acidForAlkalinity(L(10000), 10, dryAcid))} per 10 ppm per 10,000 gallons.`)}
<h2>Lowering alkalinity without crashing pH</h2>
<p>Acid lowers alkalinity and pH together. A dose big enough to take 40 ppm off alkalinity in one go would push pH from 7.6 to about ${C.phAfterAcid({ ph: 7.6, ta: 140, cya: 40, tds: 1000 }, 40)}, low enough to damage metal and plaster. So do it in rounds:</p>
<ol class="list"><li>Add enough acid to bring pH down to about 7.2.</li><li>Aerate: point the return jets up to break the surface, or run a fountain or waterfall. This drives off carbon dioxide, which raises pH <i>without</i> raising alkalinity.</li><li>When pH is back near 7.6, repeat. Each round takes alkalinity down a step.</li></ol>
<p>Alkalinity between 60 and 120 ppm is fine. If yours is 130 and pH holds steady from week to week, leave it alone.</p>`,
    faq: [
      ['How much baking soda do I add to raise alkalinity?', `${us({ g: C.bakingSodaDose(L(10000), 10) })} per 10,000 gallons raises total alkalinity by 10 ppm. To go from 50 to 80 ppm in a 15,000 gallon pool, that is ${us({ g: C.bakingSodaDose(L(15000), 30) })}.`],
      ['Should I fix alkalinity or pH first?', 'Alkalinity first. It steers pH, so correcting it often moves pH into range on its own. Then test pH again and adjust only if you still need to.'],
      ['Does baking soda raise pH too?', 'A little. Baking soda has a pH of about 8.3, so it nudges pool pH toward that, but far less than soda ash does. That is why it is the right product when alkalinity is low and pH is roughly fine.'],
    ],
    related: ['pool-ph-calculator', 'lsi-calculator', 'calcium-hardness-calculator'],
    guides: ['/guides/how-to-lower-alkalinity-in-pool/', '/guides/how-to-raise-alkalinity-in-pool/'],
  },
  {
    buy: [['Cyanuric acid (stabiliser)', 'cyanuric acid pool stabilizer']],
    slug: 'pool-stabilizer-calculator', tool: 'stabilizer', name: 'Pool stabiliser (CYA)', blurb: 'Cyanuric acid to add, or water to replace',
    title: 'Pool Stabilizer Calculator: Cyanuric Acid to Add',
    description: 'How much stabiliser (cyanuric acid, CYA) to add to reach your target, or how much water to replace when the level is too high.',
    h1: 'Pool stabilizer (CYA) calculator',
    lede: 'Stabiliser, also sold as conditioner or cyanuric acid, protects chlorine from sunlight. Enter the volume and your reading to get the amount to add, or the share of water to replace if you have too much.',
    body: () => `<h2>How the stabiliser dose is worked out</h2>
<p>Granular stabiliser is close to pure cyanuric acid, so the dose is simply the rise times the volume: <b>${us({ g: C.cyaDose(L(10000), 10) })} raises 10,000 gallons by 10 ppm</b>.</p>
${table(['Pool', '+10 ppm', '+20 ppm', '+30 ppm', '+40 ppm'], SIZES.map((g) => row(g, [10, 20, 30, 40].map((d) => us({ g: C.cyaDose(L(g), d) })))))}
<h2>What level to aim for</h2>
${table(['Pool', 'Range', 'Aim for'], [['Chlorine pool (liquid, tablets, granules)', `${T.cya.min} to ${T.cya.max} ppm`, `${T.cya.aim} ppm`], ['Salt pool', `${TS.cya.min} to ${TS.cya.max} ppm`, `${TS.cya.aim} ppm`], ['Indoor pool', '0 to 20 ppm', 'none needed']], 'Salt pools run higher because the cell adds chlorine all day in full sun.', 'txt')}
<p>More is not better. Stabiliser weakens chlorine as well as protecting it, so every extra 10 ppm means keeping at least 0.5 ppm more free chlorine. Above roughly 90 ppm, holding enough chlorine gets expensive and shocking gets impractical.</p>
<h2>Too much stabiliser: water to replace</h2>
${table(['Stabiliser now', 'To reach 50 ppm', 'To reach 40 ppm'], [70, 80, 100, 120, 150, 200].map((c) => [`${c} ppm`, `${Math.round(C.drainShare(c, 50) * 100)}% of the water`, `${Math.round(C.drainShare(c, 40) * 100)}% of the water`]), 'Stabiliser does not evaporate or break down in normal use. Dilution is the only practical way to lower it.')}
<p>Check with your pool builder before draining more than about a third at once: an empty or half-empty pool can float or crack where ground water is high, and vinyl liners can shrink.</p>`,
    faq: [
      ['How long does stabiliser take to dissolve?', 'Up to a week. Put the granules in a sock or a skimmer basket in front of a return jet and squeeze it now and then. Do not backwash for a week, and do not add more because an early test still reads low.'],
      ['Why is my CYA so high?', `Almost always tablets or dichlor. Trichlor tablets add about ${(C.chlorineById('trichlor-90').cya * 10).toFixed(0)} ppm of stabiliser for every 10 ppm of chlorine, and dichlor about ${(C.chlorineById('dichlor-56').cya * 10).toFixed(0)}. Over a season that adds up to far more than the pool needs. Switching to liquid chlorine or a salt cell stops the climb.`],
      ['Is stabiliser the same as conditioner?', 'Yes. Stabiliser, conditioner and cyanuric acid (CYA) are the same chemical under different names.'],
    ],
    related: ['pool-chlorine-calculator', 'pool-shock-calculator', 'pool-salt-calculator'],
    guides: ['/guides/how-to-lower-cyanuric-acid-in-pool/', '/guides/how-many-chlorine-tablets-for-pool/', '/guides/salt-cell-not-making-chlorine/', '/guides/pool-test-strips-chart/'],
  },
  {
    buy: [['Calcium chloride', 'calcium chloride pool hardness increaser']],
    slug: 'calcium-hardness-calculator', tool: 'calcium', name: 'Calcium hardness', blurb: 'Calcium chloride to add, or water to replace',
    title: 'Pool Calcium Hardness Calculator: How Much to Add',
    description: 'How much calcium chloride raises your pool calcium hardness to the right level for plaster, vinyl or fiberglass, and what to do when it is too high.',
    h1: 'Pool calcium hardness calculator',
    lede: 'Plaster pools need calcium in the water or the water takes it from the walls. Enter the volume and your reading to get the calcium chloride dose, or the water to replace if it is too high.',
    body: () => `<h2>How the calcium dose is worked out</h2>
<p>Hardness is reported "as calcium carbonate". Calcium chloride comes in two common grades, and the dose depends on which you have: <b>${us({ g: C.calciumDose(L(10000), 10, 0.77) })} of 77% flake, or ${us({ g: C.calciumDose(L(10000), 10, 0.94) })} of 94% pellets, raises 10,000 gallons by 10 ppm</b>.</p>
${table(['Pool', '+25 ppm', '+50 ppm', '+100 ppm', '+150 ppm'], SIZES.map((g) => row(g, [25, 50, 100, 150].map((d) => us({ g: C.calciumDose(L(g), d, 0.77) })))), 'Calcium chloride flake, 77%. For 94% pellets multiply by 0.82.')}
<h2>What level to aim for</h2>
${table(['Surface', 'Range', 'Aim for'], [['Plaster, concrete, pebble', '200 to 400 ppm', '300 ppm'], ['Vinyl liner', '150 to 400 ppm', '200 ppm'], ['Fiberglass', '150 to 400 ppm', '200 ppm']], '', 'txt')}
<p>Calcium on its own is not the full story. Whether water scales or etches depends on calcium, pH, alkalinity and temperature together. The <a href="/lsi-calculator/">balance score</a> puts them into one number.</p>
<h2>How to add it</h2>
<ol class="list"><li>Fill a plastic bucket with pool water, then add the calcium chloride to the water. It gets hot.</li><li>Stir until dissolved and pour it slowly around the deep end with the pump running.</li><li>Add no more than about 10 lb per 10,000 gallons at a time. Wait a few hours between doses.</li><li>Do not add it on the same day as baking soda or soda ash. Together they turn the water cloudy.</li></ol>`,
    faq: [
      ['How do I lower calcium hardness?', 'Only by replacing some water with softer water (<a href="/guides/how-to-lower-calcium-hardness-in-pool/">full guide with the drain chart</a>). If your fill water is itself hard, that will not work: keep pH near 7.2 to 7.4 and alkalinity near 60 to 70 ppm so the calcium stays dissolved, and brush regularly.'],
      ['Does a vinyl pool need calcium?', 'Not for the liner. A moderate level (150 ppm or more) helps protect heater parts and stops the water foaming, so the dose is optional but harmless.'],
      ['Is calcium hardness the same as total hardness?', 'No. Total hardness is calcium plus magnesium. Many test strips read total hardness, which runs higher than calcium hardness. Balance calculations need the calcium figure, which a drop test gives you.'],
    ],
    related: ['lsi-calculator', 'pool-alkalinity-calculator', 'pool-ph-calculator'],
    guides: ['/guides/how-to-lower-calcium-hardness-in-pool/', '/guides/pool-test-strips-chart/'],
  },
  {
    slug: 'lsi-calculator', tool: 'lsi', name: 'LSI (water balance)', blurb: 'One score: corrosive, balanced or scaling',
    title: 'LSI Calculator: Pool Water Balance in One Number',
    description: 'Work out the Langelier Saturation Index for your pool from pH, alkalinity, calcium, stabiliser and temperature, and see what to change if it is off.',
    h1: 'LSI calculator for pools',
    lede: 'The Langelier Saturation Index says whether your water wants to dissolve calcium (corrosive) or drop it (scale). Enter five readings to get the score and the quickest way to fix it.',
    body: () => {
      const ex = (ph, ta, ch, cya, tempF, tds) => { const v = C.lsi({ ph, ta, ch, cya, tempF, tds }); return [`${ph}`, `${ta}`, `${ch}`, `${cya}`, `${tempF} °F`, `${v > 0 ? '+' : ''}${v.toFixed(2)}`, C.lsiVerdict(v).key === 'ok' ? 'Balanced' : v < 0 ? 'Corrosive' : 'Scaling']; };
      return `<h2>How the score is worked out</h2>
<p>LSI = pH − pHs, where pHs is the pH at which your water would be exactly saturated with calcium carbonate:</p>
<p><b>pHs = 9.3 + A + B − (C + D)</b></p>
${table(['Factor', 'From', 'Formula'], [['A', 'Dissolved solids (salt)', '(log₁₀ TDS − 1) ÷ 10'], ['B', 'Temperature', '−13.12 × log₁₀(°C + 273) + 34.55'], ['C', 'Calcium hardness', 'log₁₀(calcium) − 0.4'], ['D', 'Carbonate alkalinity', 'log₁₀(total alkalinity − the share that is stabiliser)']], 'About a third of the stabiliser reading shows up in a total alkalinity test at pool pH. It does not protect against corrosion, so it is taken out first.', 'txt')}
<p><b>Between −0.3 and +0.3 the water is balanced.</b> Below −0.3 it slowly dissolves plaster, grout and heater metal. Above +0.3 it leaves scale on tile, in the heater and on the salt cell, and can turn cloudy.</p>
<h2>Worked examples</h2>
${table(['pH', 'Alkalinity', 'Calcium', 'Stabiliser', 'Water', 'LSI', 'Verdict'], [
    ex(7.5, 80, 300, 40, 80, 1000), ex(7.2, 60, 150, 50, 60, 1000), ex(7.8, 120, 400, 30, 88, 1000), ex(8.0, 100, 350, 70, 85, 3700), ex(7.4, 70, 250, 80, 50, 3700), ex(7.6, 90, 250, 40, 80, 1000),
  ])}
<p>Two things stand out. Cold water is more corrosive: a pool that is balanced in July can be at −0.4 in a cold winter with the same readings. And every reading can be "in range" while the score is not, which is why it is worth checking after any big change.</p>
<h2>How to move the score</h2>
<ul class="list"><li><b>pH</b> is the fast lever: each 0.1 of pH moves the score by 0.1.</li><li><b>Alkalinity and calcium</b> are slow levers: doubling either one adds 0.3.</li><li><b>Temperature</b> you cannot choose, but you can allow for it: aim a little positive going into winter.</li></ul>`;
    },
    faq: [
      ['What is a good LSI for a pool?', 'Between −0.3 and +0.3, with zero to slightly positive as the ideal for plaster. Vinyl and fiberglass pools tolerate a slightly negative score, but heaters and metal fittings still do not.'],
      ['Does stabiliser affect LSI?', 'Yes. Part of what a total alkalinity test measures is cyanurate from the stabiliser, not carbonate. With high stabiliser, the carbonate alkalinity that actually protects the plaster is lower than the test suggests, so the true score is lower. This calculator makes that correction.'],
      ['Is LSI the same as CSI?', 'They measure the same thing. CSI (calcite saturation index) is a newer version of the calculation with more exact corrections for salt and temperature. For typical pool water the two agree within about 0.1.'],
    ],
    related: ['pool-ph-calculator', 'calcium-hardness-calculator', 'pool-alkalinity-calculator'],
    guides: ['/guides/how-to-lower-calcium-hardness-in-pool/', '/guides/pool-closing-chemicals/', '/guides/hot-tub-chemical-chart/'],
  },
  {
    slug: 'pool-pump-size-calculator', tool: 'pump', name: 'Pool pump size', blurb: 'Flow needed and hours to run',
    title: 'Pool Pump Size Calculator: GPM and Run Time',
    description: 'Find the flow rate your pool needs in gallons per minute for a full turnover, and how many hours a day to run the pump you have.',
    h1: 'Pool pump size calculator',
    lede: 'A pump is sized by flow, not horsepower. Enter the volume and the turnover time you want to get the gallons per minute you need, or enter your pump\'s flow to see how long to run it.',
    body: () => `<h2>How the pump size is worked out</h2>
<p>Turnover is the time it takes to push a volume of water equal to the whole pool through the filter. <b>Flow needed (GPM) = pool gallons ÷ (turnover hours × 60).</b> Eight hours is the usual target for a home pool.</p>
${table(['Pool', '6-hour turnover', '8-hour turnover', '10-hour turnover', '12-hour turnover'], SIZES.map((g) => row(g, [6, 8, 10, 12].map((h) => `${n(C.turnoverGpm(g, h))} GPM`))))}
<h2>Check the pipes and the filter</h2>
<p>A pump cannot move more water than the plumbing allows. Water speed should stay under about 6 feet per second on the suction side and 8 on the return side:</p>
${table(['Pipe (schedule 40)', 'At 6 ft/s (suction)', 'At 8 ft/s (return)'], [['1.5 inch', '38 GPM', '51 GPM'], ['2 inch', '63 GPM', '84 GPM'], ['2.5 inch', '90 GPM', '119 GPM'], ['3 inch', '138 GPM', '184 GPM']], 'From the inside diameter of each pipe.')}
<p>Your filter has a maximum flow on its label as well. Pick a pump whose flow at your system's resistance is at or under both limits. A pump that is too big does not clean better: it wastes power, strains the filter and can channel water straight through sand.</p>
<p><b>Variable-speed pumps</b> change the sum. Running at half speed moves half the water but uses roughly an eighth of the power, so a long, slow run costs far less than a short, fast one. Enter your low-speed flow above to see how many hours it needs.</p>`,
    faq: [
      ['How many hours a day should I run my pool pump?', 'Long enough for about one turnover in swimming season. Divide your pool gallons by your pump flow in gallons per hour. A 15,000 gallon pool with a pump moving 40 GPM (2,400 gallons per hour) needs about 6.3 hours. Run longer in very hot weather or if the water starts to dull.'],
      ['What size pump do I need for a 20,000 gallon pool?', `About ${n(C.turnoverGpm(20000, 8))} GPM for an 8-hour turnover. That is within reach of most 1 to 1.5 horsepower pumps on 2-inch pipe, but check the pump's flow chart at your system's resistance rather than going by horsepower.`],
      ['Is a bigger pump better?', 'No. Beyond the flow you need, a bigger pump only adds noise and electricity cost, and too much flow lowers how well the filter traps fine dirt.'],
    ],
    related: ['pool-volume-calculator', 'pool-heater-size-calculator', 'pool-salt-calculator'],
    guides: ['/guides/salt-chlorinator-size/', '/guides/pool-heat-pump-size/'],
  },
  {
    slug: 'pool-heater-size-calculator', tool: 'heater', name: 'Pool heater size', blurb: 'BTU needed and time to heat',
    title: 'Pool Heater Size Calculator: BTU for Your Pool',
    description: 'Work out the heater size your pool needs in BTU per hour from its surface area and the temperature rise you want, and how long heating up will take.',
    h1: 'Pool heater size calculator',
    lede: 'Heaters are sized from the water surface, because that is where a pool loses its heat. Enter the surface area and the temperatures to get the BTU rating to shop for.',
    body: () => `<h2>How the heater size is worked out</h2>
<p><b>BTU per hour = surface area (sq ft) × temperature rise (°F) × 12.</b></p>
<p>The temperature rise is the water temperature you want minus the average air temperature in the coldest month you plan to swim. The 12 comes from US Department of Energy guidance: it allows for warming the water by about 1 to 1.25 °F an hour with an average wind of 3.5 mph at the surface. Windy, shaded or high-altitude pools need more; a pool that is covered whenever it is not in use needs much less.</p>
${table(['Water surface', 'Rise 10 °F', 'Rise 15 °F', 'Rise 20 °F', 'Rise 25 °F', 'Rise 30 °F'], [[200, '12 × 17 ft'], [300, '12 × 24 ft'], [400, '14 × 28 ft'], [450, '15 × 30 ft'], [512, '16 × 32 ft'], [648, '18 × 36 ft'], [800, '20 × 40 ft']].map(([a, d]) => [`${a} sq ft (${d})`, ...[10, 15, 20, 25, 30].map((r) => `${n(C.heaterBtu({ sqft: a, gallons: 0, riseF: r }).hold)}`)]), 'BTU per hour. Round up to the next size sold.')}
<h2>How long will it take to heat up?</h2>
<p>One BTU warms one pound of water by 1 °F, and a gallon weighs 8.34 lb. So warming 15,000 gallons by 10 °F takes ${n(15000 * 8.34 * 10)} BTU: about ${Math.round((15000 * 8.34 * 10) / 100000)} hours for a heater that delivers 100,000 BTU per hour, longer once you count the heat escaping from the surface while it runs. A cover makes the biggest difference of anything you can buy.</p>
<h2>Gas heater or heat pump?</h2>
<ul class="list"><li><b>Gas</b> heaters deliver their rated output in any weather and heat fast. They cost more to run. They suit pools heated now and then, and cold climates.</li><li><b>Heat pumps</b> move heat from the air, so they use far less energy, but their output is rated in warm air (about 80 °F) and falls as the air cools. Size up if you swim in spring and autumn. They suit pools kept warm all season. <a href="/guides/pool-heat-pump-size/">Heat pump sizes in BTU and kW, with heat-up times</a>.</li></ul>`,
    faq: [
      ['What size heater do I need for a 15,000 gallon pool?', `It depends on the surface, not the gallons. A typical 15,000 gallon pool is about 14 × 28 ft, or 392 sq ft. For a 20 °F rise that is about ${n(C.heaterBtu({ sqft: 392, gallons: 0, riseF: 20 }).hold)} BTU per hour, so a 100,000 BTU unit is the nearest size up.`],
      ['Can a heater be too big?', 'For gas, a bigger heater just heats faster and costs more to buy; it does not use more gas for the same heating. For a heat pump, a larger unit also runs more efficiently in cool weather. The usual mistake is buying too small.'],
      ['How much does a pool cover save?', 'Most heat is lost from the surface through evaporation, and a cover stops most of that. Covering a heated pool whenever it is not in use typically cuts heating cost by half or more.'],
    ],
    related: ['pool-pump-size-calculator', 'pool-volume-calculator', 'lsi-calculator'],
    guides: ['/guides/pool-heat-pump-size/'],
  },
];

export const calcBySlug = (slug) => CALCS.find((c) => c.slug === slug);

export function calcPage(c, titleOf) {
  const path = `/${c.slug}/`;
  const trail = [['/', 'Home'], ['/calculators/', 'Calculators'], [null, c.name]];
  const related = c.related.map(calcBySlug).map((r) => [`/${r.slug}/`, `${r.name} calculator`, r.blurb]);
  const body = `${crumbs(trail)}
<h1>${c.h1}</h1>
<p class="lead">${c.lede}</p>
<div class="tool" data-tool="${c.tool}"><noscript>This calculator needs JavaScript. The charts below give the same numbers.</noscript></div>
${buyLinks(c.buy)}
${c.body()}
${adSlot()}
${faqHtml(c.faq)}
${['volume', 'pump', 'heater'].includes(c.tool) ? '' : SAFETY}
<h2>Related calculators</h2>
${cards([['/', 'Full dosing plan', 'Type in a whole test, get every dose in order'], ...related])}
${c.guides && titleOf ? `<h2>Guides</h2>\n${cards(c.guides.map((href) => [href, ...titleOf(href)]))}` : ''}`;
  return {
    path, title: c.title, description: c.description, updated: c.updated,
    html: page({
      path, title: c.title, description: c.description, body, nav: '/calculators/', tool: true,
      jsonld: { '@context': 'https://schema.org', '@graph': [
        { '@type': 'WebApplication', name: c.h1, url: SITE.url + path, applicationCategory: 'UtilitiesApplication', operatingSystem: 'Any', offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' } },
        faqLd(c.faq), crumbLd(SITE.url, [['/', 'Home'], ['/calculators/', 'Calculators'], [path, c.name]]),
      ] },
    }),
  };
}

export function calcHub() {
  const path = '/calculators/';
  const title = 'Pool Calculators: Volume, Salt, Chlorine, pH and More';
  const description = 'Eleven free pool calculators that share one saved pool: volume, salt, chlorine, shock, pH, alkalinity, stabiliser, calcium, LSI, pump and heater.';
  const body = `<h1>Pool calculators</h1>
<p class="lead">Each one does a single job. Enter your pool volume once and every calculator remembers it. For a whole water test at once, use the <a href="/">dosing plan</a>.</p>
<h2>Water chemistry</h2>
${cards(CALCS.filter((c) => !['volume', 'pump', 'heater'].includes(c.tool)).map((c) => [`/${c.slug}/`, c.name, c.blurb]))}
<h2>Size and equipment</h2>
${cards([...CALCS.filter((c) => ['volume', 'pump', 'heater'].includes(c.tool)).map((c) => [`/${c.slug}/`, c.name, c.blurb]), ['/pool-sizes/', 'Standard pool sizes', 'Gallons and chemical amounts for common pools']])}
${SAFETY}`;
  return { path, title, description, html: page({ path, title, description, body, nav: path }) };
}
