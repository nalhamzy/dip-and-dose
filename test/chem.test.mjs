// Every dose is pinned to the figure the pool trade publishes for a 10,000 gallon pool.
// If a change to chem.mjs moves one of these, the build stops.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as C from '../src/chem.mjs';

const L10K = C.galToL(10000);
const oz = (g) => g / C.G_PER_OZ;
const lb = (g) => g / C.G_PER_LB;
const floz = (ml) => ml / C.ML_PER_FLOZ;
const near = (got, want, tol, what) => assert.ok(Math.abs(got - want) <= tol, `${what}: got ${got.toFixed(3)}, want ${want} ± ${tol}`);

test('salt: 1,000 ppm in 10,000 gal is about 83 lb; 0 to 3,200 is about 267 lb', () => {
  near(lb(C.saltDose(L10K, 1000)), 83.4, 0.3, 'salt +1000');
  near(lb(C.saltDose(L10K, 3200)), 267, 1, 'salt 0->3200');
});

test('stabiliser: about 13 oz raises CYA 10 ppm', () => {
  near(oz(C.cyaDose(L10K, 10)), 13.35, 0.1, 'cya +10');
});

test('baking soda: about 1.4 lb raises alkalinity 10 ppm', () => {
  near(lb(C.bakingSodaDose(L10K, 10)), 1.40, 0.02, 'baking soda +10 TA');
});

test('muriatic acid 31.45%: 25.6 fl oz lowers alkalinity 10 ppm; dry acid about 2.1 lb', () => {
  near(floz(C.acidForAlkalinity(L10K, 10, C.acidById('muriatic-31')).ml), 25.6, 0.3, 'muriatic -10 TA');
  near(lb(C.acidForAlkalinity(L10K, 10, C.acidById('dry-acid')).g), 2.15, 0.06, 'dry acid -10 TA');
  // half-strength acid takes a bit more than twice the volume
  const half = floz(C.acidForAlkalinity(L10K, 10, C.acidById('muriatic-15')).ml);
  assert.ok(half > 55 && half < 65, `half-strength ${half}`);
});

test('calcium chloride: about 1.2 lb of 77% (1.0 lb of 94%) raises hardness 10 ppm', () => {
  near(lb(C.calciumDose(L10K, 10, 0.77)), 1.20, 0.03, 'cacl2 77%');
  near(lb(C.calciumDose(L10K, 10, 0.94)), 0.98, 0.03, 'cacl2 94%');
});

test('chlorine: 1 gal of 12.5% adds 12.5 ppm; solids match the 2 oz / 2.4 oz / 1.5 oz rules', () => {
  const liquid = C.chlorineById('liquid-12.5');
  near(floz(C.chlorineDose(L10K, 12.5, liquid).ml), 128, 0.01, '12.5% liquid');
  near(floz(C.chlorineDose(L10K, 1, liquid).ml), 10.24, 0.01, '12.5% liquid per ppm');
  near(floz(C.chlorineDose(L10K, 1, C.chlorineById('bleach-6')).ml), 21.3, 0.1, '6% bleach per ppm');
  near(oz(C.chlorineDose(L10K, 1, C.chlorineById('calhypo-65')).g), 2.05, 0.03, 'cal-hypo 65%');
  near(oz(C.chlorineDose(L10K, 1, C.chlorineById('dichlor-56')).g), 2.38, 0.03, 'dichlor 56%');
  near(oz(C.chlorineDose(L10K, 1, C.chlorineById('trichlor-90')).g), 1.48, 0.03, 'trichlor 90%');
});

test('chlorine side effects: dichlor +9 CYA, trichlor +6 CYA, cal-hypo +8 calcium per 10 ppm', () => {
  near(C.chlorineDose(L10K, 10, C.chlorineById('dichlor-56')).cya, 9.1, 0.1, 'dichlor cya');
  near(C.chlorineDose(L10K, 10, C.chlorineById('trichlor-90')).cya, 6.07, 0.1, 'trichlor cya');
  near(C.chlorineDose(L10K, 10, C.chlorineById('calhypo-65')).ch, 8, 0.01, 'cal-hypo ch (the published 0.8 per ppm)');
  assert.equal(C.chlorineDose(L10K, 10, C.chlorineById('liquid-10')).cya, 0);
});

test('chlorineRise is chlorineDose turned round', () => {
  for (const p of C.CHLORINE) {
    const d = C.chlorineDose(L10K, 3, p);
    near(C.chlorineRise(L10K, d, p), 3, 1e-9, p.id);
  }
});

test('doses scale with volume and with the change asked for', () => {
  near(C.saltDose(L10K * 2, 500), C.saltDose(L10K, 1000), 1e-6, 'salt scaling');
  assert.equal(C.saltDose(L10K, -5), 0);
  assert.equal(C.bakingSodaDose(L10K, 0), 0);
});

test('pH down: 7.8 to 7.5 at TA 100, CYA 40 takes roughly 10 fl oz of 31.45% acid', () => {
  const w = { ph: 7.8, ta: 100, cya: 40, tds: 1000 };
  const d = C.acidForPh(L10K, w, 7.5, C.acidById('muriatic-31'));
  const f = floz(d.ml);
  assert.ok(f > 8 && f < 14, `acid ${f.toFixed(1)} fl oz`);
  assert.ok(d.taAfter < 100 && d.taAfter > 92, `TA after ${d.taAfter}`);
});

test('pH down: more alkalinity, more stabiliser or a bigger move all need more acid', () => {
  const acid = C.acidById('muriatic-31');
  const base = C.acidForPh(L10K, { ph: 7.8, ta: 100, cya: 40 }, 7.5, acid).ml;
  assert.ok(C.acidForPh(L10K, { ph: 7.8, ta: 150, cya: 40 }, 7.5, acid).ml > base);
  assert.ok(C.acidForPh(L10K, { ph: 7.8, ta: 100, cya: 40 }, 7.2, acid).ml > base);
  assert.ok(C.acidForPh(L10K, { ph: 8.2, ta: 100, cya: 40 }, 7.5, acid).ml > base);
  assert.equal(C.acidForPh(L10K, { ph: 7.4, ta: 100 }, 7.5, acid).ml, 0);
});

test('pH up: soda ash and borax both reach the target; borax raises alkalinity about half as much', () => {
  const w = { ph: 7.0, ta: 80, cya: 30 };
  const sa = C.sodaAshForPh(L10K, w, 7.5);
  const bx = C.boraxForPh(L10K, w, 7.5);
  assert.ok(oz(sa.g) > 8 && oz(sa.g) < 40, `soda ash ${oz(sa.g).toFixed(1)} oz`);
  assert.ok(bx.g > sa.g * 1.5 && bx.g < sa.g * 2.3, 'borax weighs roughly twice the soda ash');
  const saRise = sa.taAfter - 80, bxRise = bx.taAfter - 80;
  assert.ok(bxRise < saRise * 0.65 && bxRise > saRise * 0.35, `TA rise soda ash ${saRise}, borax ${bxRise}`);
});

test('pH model is self-consistent: the acid that lowers TA by X leaves the pH that needs X back', () => {
  const w = { ph: 7.8, ta: 140, cya: 50, tds: 1500 };
  const acid = C.acidById('muriatic-31');
  const after = C.phAfterAcid(w, 20);
  assert.ok(after < 7.8 && after > 6.5, `pH after ${after}`);
  const viaPh = C.acidForPh(L10K, w, after, acid);
  near(viaPh.ml, C.acidForAlkalinity(L10K, 20, acid).ml, 15, 'same acid either way (pH is rounded to 0.01)');
  near(viaPh.taAfter, 120, 1, 'TA after');
});

test('stabiliser shows up as about a third of its reading in an alkalinity test at pH 7.5', () => {
  near(C.cyaAlkalinityFactor(7.5), 0.33, 0.02, 'CYA factor');
});

test('LSI: textbook balanced water scores near zero; soft acidic water is corrosive; hard hot water scales', () => {
  near(C.lsi({ ph: 7.5, ta: 100, ch: 300, cya: 0, tempF: 80, tds: 1000 }), 0.02, 0.06, 'balanced');
  assert.equal(C.lsiVerdict(C.lsi({ ph: 7.5, ta: 100, ch: 300, tempF: 80 })).key, 'ok');
  assert.equal(C.lsiVerdict(C.lsi({ ph: 7.0, ta: 60, ch: 100, cya: 50, tempF: 60 })).key, 'low');
  assert.equal(C.lsiVerdict(C.lsi({ ph: 8.0, ta: 150, ch: 600, tempF: 95 })).key, 'high');
  assert.ok(Number.isNaN(C.lsi({ ph: 7.5, ta: 10, ch: 300, cya: 100 })));
});

test('LSI: salt water scores lower, by the same step as the trade TDS table (12.19 at 1,000 to 12.35 at 3,000)', () => {
  const w = { ph: 7.5, ta: 100, ch: 300, cya: 0, tempF: 80 };
  near(C.lsi({ ...w, tds: 1000 }) - C.lsi({ ...w, tds: 3000 }), 0.16, 0.02, '1,000 to 3,000 ppm');
  near(C.lsi({ ...w, tds: 500 }) - C.lsi({ ...w, tds: 1000 }), 0.09, 0.02, '500 to 1,000 ppm');
});

test('acid for pH matches the Wojtowicz calculated tables (31.45% acid, stabiliser 50, pH 7.8 to 7.5)', () => {
  const acid = C.acidById('muriatic-31');
  const floz = (ta, cya) => C.acidForPh(L10K, { ph: 7.8, ta, cya, tds: 1000 }, 7.5, acid).ml / C.ML_PER_FLOZ;
  near(floz(80, 50), 8.8, 0.4, 'TA 80');
  near(floz(100, 50), 10.3, 0.4, 'TA 100');
  near(floz(120, 50), 11.8, 0.4, 'TA 120');
  near(floz(100, 100), 12.5, 0.5, 'TA 100, stabiliser 100');
});

test('volume: the shapes match the trade formulas', () => {
  near(C.volumeGallons({ shape: 'rectangle', length: 16, width: 32, shallow: 3.5, deep: 6 }), 16 * 32 * 4.75 * 7.48, 10, '16x32');
  near(C.volumeGallons({ shape: 'round', diameter: 24, shallow: 4 }), 13536, 30, '24 ft round, 4 ft of water');
  near(C.volumeGallons({ shape: 'oval', length: 30, width: 15, shallow: 4 }), 30 * 15 * 4 * 5.875, 30, '15x30 oval');
  near(C.volumeGallons({ shape: 'kidney', length: 30, width: 16, width2: 12, shallow: 3, deep: 7 }), 28 * 30 * 0.45 * 5 * 7.48, 10, 'kidney');
  near(C.volumeGallons({ shape: 'lshape', length: 20, width: 10, length2: 10, width2: 8, shallow: 5 }), 280 * 5 * 7.48, 10, 'L');
});

test('chlorine: the hand formulas printed on the chlorine page give the same dose as the engine', () => {
  for (const [gal, ppm] of [[15000, 3.5], [8000, 2], [30000, 5]]) {
    for (const p of C.CHLORINE.filter((x) => x.form === 'liquid')) {
      near(C.chlorineDose(C.galToL(gal), ppm, p).ml / C.ML_PER_FLOZ, gal * ppm * 128 / (10000 * p.trade), 0.01);
    }
    const p = C.chlorineById('calhypo-68');
    const lb = gal * ppm * 8.34 / 1e6 / p.avail;
    near(C.chlorineDose(C.galToL(gal), ppm, p).g / C.G_PER_LB, lb, lb * 0.002);
  }
});

test('drain share: halving a level takes half the water', () => {
  assert.equal(C.drainShare(100, 50), 0.5);
  assert.equal(C.drainShare(40, 50), 0);
  near(C.drainShare(600, 400, 200), 0.5, 1e-9, 'hard fill water');
});

test('targets: chlorine minimum follows stabiliser; salt pools run more stabiliser', () => {
  const chlorine = { sanitizer: 'chlorine', surface: 'plaster' }, salt = { sanitizer: 'salt', surface: 'vinyl' };
  assert.equal(C.targets(chlorine, 0).fc.min, 1);
  // floor = 5% of stabiliser (ratio 20), never under 2 with stabiliser; the dose target sits above it
  assert.equal(C.targets(chlorine, 40).fc.min, 2);
  assert.equal(C.targets(chlorine, 40).fc.aim, 4.5);
  assert.equal(C.targets(chlorine, 80).fc.min, 4);
  assert.equal(C.targets(chlorine, 80).fc.aim, 7.5);
  assert.equal(C.targets(salt, 70).fc.aim, 4.5);
  assert.deepEqual(C.targets({ ...salt, saltTarget: 3600 }).salt, { min: 3200, aim: 3600, max: 4100 });
  assert.deepEqual(C.targets(salt).salt, { min: 2700, aim: 3200, max: 3400 });
  assert.equal(C.targets(salt, 70).fc.min, 3.5);
  assert.equal(C.targets(salt).cya.aim, 70);
  assert.equal(C.targets(salt).ch.min, 150);
  assert.equal(C.shockLevel(20), 10);
  assert.equal(C.shockLevel(30), 12);
  assert.equal(C.shockLevel(60), 24);
});

test('plan: a neglected pool gets steps in the right order with the right directions', () => {
  const pool = { gallons: 15000, sanitizer: 'chlorine', surface: 'plaster' };
  const r = C.plan(pool, { fc: 0.5, cc: 0.2, ph: 8.0, ta: 50, ch: 150, cya: 10, tempF: 82 });
  assert.deepEqual(r.steps.map((s) => s.key), ['ta', 'ph', 'ch', 'cya', 'fc']);
  const by = Object.fromEntries(r.steps.map((s) => [s.key, s]));
  assert.equal(by.ta.need.dir, 'raise'); assert.equal(by.ta.need.to, 80);
  assert.equal(by.ph.need.dir, 'lower'); assert.equal(by.ph.need.to, 7.5);
  assert.equal(by.ch.need.to, 300);
  assert.equal(by.cya.need.to, 40);
  assert.equal(by.fc.need.dir, 'raise');
  assert.equal(C.lsiVerdict(r.lsi).key, 'ok'); // high pH makes up for low calcium and alkalinity here
  const L = C.galToL(pool.gallons);
  for (const s of r.steps) {
    const opts = C.options(s.key, s.need, L, { ph: 8.0, ta: 50, cya: 10, tds: r.tds });
    assert.ok(opts.length >= 1, s.key);
    for (const o of opts) assert.ok(o.drain != null || (o.amount.g ?? o.amount.ml) > 0, `${s.key}/${o.id}`);
  }
});

test('plan: balanced water needs nothing; salt pools get a salt step; blanks are skipped', () => {
  const ok = C.plan({ gallons: 20000, sanitizer: 'salt', surface: 'vinyl' }, { fc: 5, ph: 7.5, ta: 80, ch: 250, cya: 70, salt: 3200 });
  assert.ok(ok.steps.every((s) => s.status === 'ok'), JSON.stringify(ok.steps.map((s) => [s.key, s.status])));
  assert.ok(ok.steps.some((s) => s.key === 'salt'));
  const partial = C.plan({ gallons: 20000, sanitizer: 'chlorine', surface: 'vinyl' }, { ph: 7.9 });
  assert.equal(partial.steps.find((s) => s.key === 'ph').status, 'high');
  assert.equal(partial.steps.find((s) => s.key === 'ta').status, 'missing');
  assert.ok(Number.isNaN(partial.lsi));
});

test('plan: combined chlorine over 0.4 turns the chlorine step into a shock to 40% of stabiliser', () => {
  const r = C.plan({ gallons: 10000, sanitizer: 'chlorine', surface: 'vinyl' }, { fc: 2, cc: 1, cya: 50 });
  const fc = r.steps.find((s) => s.key === 'fc');
  assert.ok(fc.shock);
  assert.equal(fc.need.to, 20);
});

test('plan: high stabiliser means draining, and very high chlorine means waiting', () => {
  const r = C.plan({ gallons: 10000, sanitizer: 'chlorine', surface: 'vinyl' }, { fc: 14, cya: 120 });
  const cya = r.steps.find((s) => s.key === 'cya');
  assert.equal(cya.status, 'high');
  const drain = C.options('cya', cya.need, C.galToL(10000))[0];
  near(drain.drain, 1 - 40 / 120, 1e-9, 'drain share');
  const fc = r.steps.find((s) => s.key === 'fc');
  assert.equal(fc.status, 'high'); assert.equal(fc.need, null);
});

test('equipment: 8-hour turnover and heater rules', () => {
  near(C.turnoverGpm(24000, 8), 50, 1e-9, 'gpm');
  near(C.turnoverHours(24000, 50), 8, 1e-9, 'hours');
  const h = C.heaterBtu({ sqft: 512, gallons: 20000, riseF: 20, hours: 24 });
  assert.equal(h.hold, 122880);
  near(h.heatUp, 139000, 100, 'heat up');
});

test('amounts read the way people measure', () => {
  assert.equal(C.fmtWeight(13.35 * C.G_PER_OZ), '13 oz');
  assert.equal(C.fmtWeight(5.5 * C.G_PER_OZ), '5.5 oz');
  assert.equal(C.fmtWeight(1.4 * C.G_PER_LB), '1 lb 6 oz');
  assert.equal(C.fmtWeight(1.99 * C.G_PER_LB), '2 lb');
  assert.equal(C.fmtWeight(267 * C.G_PER_LB), '267 lb');
  assert.equal(C.fmtWeight(83.45 * C.G_PER_LB), '83.5 lb');
  assert.equal(C.fmtWeight(1234 * C.G_PER_LB), '1,234 lb');
  assert.equal(C.fmtWeight(380, true), '380 g');
  assert.equal(C.fmtWeight(37854, true), '37.9 kg');
  assert.equal(C.fmtVolume(10.24 * C.ML_PER_FLOZ), '10 fl oz');
  assert.equal(C.fmtVolume(38 * C.ML_PER_FLOZ), '1 qt 6 fl oz');
  assert.equal(C.fmtVolume(160 * C.ML_PER_FLOZ), '1.25 gal');
  assert.equal(C.fmtVolume(127.8 * C.ML_PER_FLOZ), '1 gal');
  assert.equal(C.fmtVolume(757, true), '760 mL');
  assert.equal(C.fmtVolume(3785, true), '3.79 L');
  assert.equal(C.cupsHint(10 * C.ML_PER_FLOZ), 'about 1 1/4 cups');
  assert.equal(C.fmtInt(13536.4), '13,536');
});

test('alkalinity in rounds: the acid adds up to the one-shot dose, and 160 to 100 takes six rounds', () => {
  const acid = C.acidById('muriatic-31');
  const r = C.alkalinityRounds(L10K, { ta: 160, cya: 40, tds: 1000 }, 100, acid);
  assert.equal(r.length, 6);
  assert.equal(r[0].taBefore, 160);
  assert.equal(r.at(-1).taAfter, 100);
  for (const x of r.slice(0, -1)) assert.equal(x.phAfter, 7.2);
  assert.ok(r.at(-1).phAfter > 7.2 && r.at(-1).phAfter < 7.6, `last round ends at pH ${r.at(-1).phAfter}`);
  // Acid is acid: the rounds only split the dose, so the total matches 60 ppm off alkalinity in one go.
  const total = r.reduce((s, x) => s + x.amount.ml, 0);
  near(total, C.acidForAlkalinity(L10K, 60, acid).ml, 1, 'total acid');
  // Each round, from pH 7.6 to 7.2, matches the pH calculator for the same water.
  near(r[0].amount.ml, C.acidForPh(L10K, { ph: 7.6, ta: 160, cya: 40, tds: 1000 }, 7.2, acid).ml, 0.5, 'round one');
  // Lower alkalinity buffers less, so each round takes off less than the one before.
  for (let i = 1; i < r.length - 1; i++) assert.ok(r[i].amount.ml < r[i - 1].amount.ml, `round ${i + 1}`);
  assert.deepEqual(C.alkalinityRounds(L10K, { ta: 90, cya: 40 }, 100, acid), []);
});

test('hot tub doses read in kitchen spoons', () => {
  assert.equal(C.fmtSpoons(C.ML_PER_TSP), '1 tsp');
  assert.equal(C.fmtSpoons(C.ML_PER_TSP / 2), '1/2 tsp');
  assert.equal(C.fmtSpoons(C.ML_PER_TSP * 2.3), '2 1/4 tsp');
  assert.equal(C.fmtSpoons(C.ML_PER_TSP * 3), '1 tbsp');
  assert.equal(C.fmtSpoons(C.ML_PER_TSP * 4.5), '1 1/2 tbsp');
  assert.equal(C.fmtSpoons(C.ML_PER_FLOZ * 8), '');
  near(C.ML_PER_TSP, 4.929, 0.001, 'teaspoon');
});

test('volume from a measured chlorine rise inverts the dose formula', () => {
  const bleach = C.chlorineById('bleach-6'), dichlor = C.chlorineById('dichlor-56');
  const l = C.galToL(400);
  const ml = C.chlorineDose(l, 5, bleach).ml;
  near(C.lToGal(C.volumeFromRise({ ml }, bleach, 5)), 400, 1e-6, 'bleach round trip');
  const g = C.chlorineDose(l, 3, dichlor).g;
  near(C.lToGal(C.volumeFromRise({ g }, dichlor, 3)), 400, 1e-6, 'dichlor round trip');
  // Half the rise means twice the water.
  near(C.volumeFromRise({ ml }, bleach, 2.5), 2 * l, 1e-6, 'inverse');
  assert.ok(Number.isNaN(C.volumeFromRise({ ml }, bleach, 0)));
});

test('chlorine per day follows the pounds formula: 8.34 lb per million gallons per ppm', () => {
  near(C.chlorineLbPerDay(1e6, 1), 8.34, 0.01, 'pounds formula');
  near(C.chlorineLbPerDay(20000, 3), 0.5, 0.002, '20,000 gal losing 3 ppm');
  near(C.cellHours(0.5, 1.5), 8, 1e-9, 'hours');
  assert.equal(C.chlorineLbPerDay(20000, 0), 0);
});

test('drain rounds: three 25% drains take 100 ppm under 50; hard fill water slows it', () => {
  const r = C.drainRounds(100, 50, 0.25);
  assert.equal(r.length, 3);
  near(r[0], 75, 1e-9, 'round 1');
  near(r[2], 100 * 0.75 ** 3, 1e-9, 'round 3');
  // one drain of the share drainShare gives lands exactly on the target
  near(C.drainRounds(120, 40, C.drainShare(120, 40)).at(-1), 40, 1e-9, 'one-shot');
  // fill water at 200 ppm calcium: the gap to 200 halves each 50% drain
  near(C.drainRounds(800, 400, 0.5, 200)[0], 500, 1e-9, 'hard fill');
  assert.deepEqual(C.drainRounds(40, 50, 0.25), []);
  assert.deepEqual(C.drainRounds(500, 300, 0.25, 350), [], 'fill water above the target');
});

test('stabiliser from tablets: trichlor adds 0.6 ppm per ppm of chlorine, dichlor 0.9, liquid none', () => {
  near(C.cyaFromChlorine(1, 1, C.chlorineById('trichlor-90')), 0.607, 0.002, 'trichlor');
  near(C.cyaFromChlorine(1, 1, C.chlorineById('dichlor-56')), 0.910, 0.002, 'dichlor');
  near(C.cyaFromChlorine(3, 30, C.chlorineById('trichlor-90')), 54.6, 0.2, '3 ppm a day for 30 days');
  assert.equal(C.cyaFromChlorine(3, 30, C.chlorineById('liquid-12.5')), 0);
});

test('pH for a target LSI: the water scores the goal at that pH, and more calcium needs a lower pH', () => {
  const w = { ta: 80, ch: 300, cya: 40, tempF: 84, tds: 1000 };
  const ph = C.phForLsi(w, 0);
  assert.ok(Math.abs(C.lsi({ ...w, ph })) <= 0.02, `LSI at pH ${ph}`);
  assert.ok(C.phForLsi({ ...w, ch: 800 }, 0) < ph, 'high calcium needs lower pH');
  assert.ok(Number.isNaN(C.phForLsi({ ...w, ch: 0 }, 0)));
});

test('calcium from cal-hypo: the trade figure of 0.8 ppm per ppm of chlorine; liquid adds none', () => {
  near(C.calciumFromChlorine(1, 1, C.chlorineById('calhypo-68')), 0.8, 1e-9, 'cal-hypo');
  near(C.calciumFromChlorine(3, 30, C.chlorineById('calhypo-65')), 72, 1e-9, '3 ppm a day for 30 days');
  assert.equal(C.calciumFromChlorine(3, 30, C.chlorineById('liquid-12.5')), 0);
});

test('tablets: 7 days at 1 ppm in 10,000 gal is 7 x 1.5 oz of trichlor (Indiana chart), about 1.3 tablets of 8 oz', () => {
  const tri = C.chlorineById('trichlor-90');
  near(oz(C.TABLET_3IN_G), 8, 1e-9, 'tablet weight');
  near(C.tabletsPerWeek(L10K, 1), (7 * 1.5) / 8, 0.03, 'tablets a week at 1 ppm a day');
  near(C.tabletsPerWeek(L10K, 1) * C.TABLET_3IN_G, 7 * C.chlorineDose(L10K, 1, tri).g, 1e-6, 'same as the chlorine dose');
  // the label's 1 tablet per 10,000 gal per week covers well under 1 ppm a day
  near(C.ppmPerDayFromTablets(L10K, 1), 0.77, 0.01, 'one tablet a week');
  near(C.ppmPerDayFromTablets(L10K, C.tabletsPerWeek(L10K, 3)), 3, 1e-9, 'round trip');
  assert.equal(C.tabletsPerWeek(L10K, 0), 0);
});

test('stabiliser climb from tablets: 30 to 90 ppm at 3 ppm a day takes about 33 days (0.6 ppm per ppm, PHTA)', () => {
  const tri = C.chlorineById('trichlor-90');
  near(C.daysToCya(30, 90, 3, tri), 60 / (3 * 0.6), 0.6, '30 to 90');
  assert.equal(C.daysToCya(90, 60, 3, tri), 0);
  assert.equal(C.daysToCya(30, 90, 3, C.chlorineById('liquid-12.5')), Infinity);
});

test('Australian labels: litres x mg/L / label strength gives mL or grams; 125 g/L is 12.5% trade, 650 g/kg is 65%', () => {
  const [liq, gran, stab] = C.AU_PRODUCTS;
  near(C.chlorineDose(10000, 1, C.fromLabel(liq)).ml, 80, 1e-9, '10 g of chlorine at 125 g/L');
  near(C.chlorineDose(50000, 3.5, C.fromLabel(liq)).ml, (50000 * 3.5) / 125, 1e-9, 'liquid rule');
  near(C.chlorineDose(50000, 3.5, C.fromLabel(gran)).g, (50000 * 3.5) / 650, 1e-9, 'granules rule');
  near(C.chlorineDose(50000, 2, C.fromLabel(liq)).ml, C.chlorineDose(50000, 2, C.chlorineById('liquid-12.5')).ml, 1e-9, 'same as 12.5%');
  near(C.chlorineDose(50000, 2, C.fromLabel(gran)).g, C.chlorineDose(50000, 2, C.chlorineById('calhypo-65')).g, 1e-9, 'same as 65%');
  near(C.chlorineDose(50000, 10, C.fromLabel(stab)).cya, 9.1, 0.05, 'stabiliser from dichlor');
  // the label's 200 mL or 40 g per 10,000 L a day is about 2.5 mg/L
  near(C.chlorineRise(10000, { ml: liq.daily.stabilised }, C.fromLabel(liq)), 2.5, 1e-9, '200 mL');
  near(C.chlorineRise(10000, { g: gran.daily.stabilised }, C.fromLabel(gran)), 2.6, 1e-9, '40 g');
  assert.deepEqual([C.labelStrength(12.5, 'liquid'), C.labelStrength(125, 'liquid'), C.labelStrength(65, 'solid'), C.labelStrength(650, 'solid')], [125, 125, 650, 650]);
});

test('Australian free chlorine: never under the APVMA label minimum, nor under 5% of the stabiliser', () => {
  assert.deepEqual([C.targetsAu(0, false).min, C.targetsAu(0, true).min, C.targetsAu(40, false).min, C.targetsAu(40, true).min], [1, 2, 2, 3]);
  assert.equal(C.targetsAu(80, true).min, 4);
  for (const cya of [0, 30, 50, 80, 100]) for (const warm of [true, false]) {
    const t = C.targetsAu(cya, warm);
    assert.ok(t.aim >= t.min + 1 && t.aim >= C.targets({ sanitizer: 'chlorine' }, cya).fc.aim && t.aim <= t.max);
  }
});

test('chlorine days left: 4.5 ppm falls to a 2 ppm floor in 1.25 days at 2 ppm a day', () => {
  near(C.chlorineDaysLeft(4.5, 2, 2), 1.25, 1e-9, 'days');
  assert.equal(C.chlorineDaysLeft(1.5, 2, 2), 0);
});

test('heat-up time and units: 15,000 gal by 10 F at 100,000 BTU/h is 12.5 h; 1 kW = 3,412 BTU/h; 1 ton = 12,000', () => {
  near(C.heatUpHours(15000, 10, 100000), 12.51, 0.01, 'hours');
  near(C.heatUpHours(15000, 10, C.heaterBtu({ sqft: 0, gallons: 15000, riseF: 10, hours: 24 }).heatUp), 24, 1e-9, 'inverse of heaterBtu');
  near(C.btuToKw(100000), 29.31, 0.01, 'kW');
  near(C.btuToTons(120000), 10, 1e-9, 'tons');
});
