// Pool water maths. Pure functions, no dependencies: the build uses this file for the dose charts
// and the browser loads the same file as /assets/chem.js, so a chart and a calculator can never
// disagree. Inside, volumes are litres, solids are grams and liquids are millilitres.
//
// Every dose comes from the chemistry itself (molar masses and reaction equations), not from a
// copied chart. test/chem.test.mjs pins each one to the figure the pool trade publishes.

export const L_PER_GAL = 3.785411784;
export const G_PER_LB = 453.59237;
export const G_PER_OZ = 28.349523125;
export const ML_PER_FLOZ = 29.5735295625;
export const GAL_PER_CUFT = 7.48051948;

/** Molar masses, g/mol. */
export const MW = {
  Cl2: 70.906, CaCO3: 100.0869, NaHCO3: 84.0066, Na2CO3: 105.9888, HCl: 36.4609,
  NaHSO4: 120.06, CYA: 129.075, CaCl2: 110.984, borax: 381.37, B: 10.811,
};
/** Grams of CaCO3 per equivalent: alkalinity and hardness are reported "as CaCO3". */
export const EQ = MW.CaCO3 / 2;

export const galToL = (gal) => gal * L_PER_GAL;
export const lToGal = (l) => l / L_PER_GAL;
export const fToC = (f) => (f - 32) * 5 / 9;
export const cToF = (c) => c * 9 / 5 + 32;

// ---------------------------------------------------------------- volume

/** Pool volume in US gallons from a shape and its size in feet. `depth` fields are water depth. */
export function volumeGallons(s) {
  const avg = s.deep != null && s.deep !== '' ? (Number(s.shallow) + Number(s.deep)) / 2 : Number(s.shallow);
  let area;
  switch (s.shape) {
    case 'rectangle': area = s.length * s.width; break;
    case 'round': area = Math.PI * (s.diameter / 2) ** 2; break;
    case 'oval': area = Math.PI * (s.length / 2) * (s.width / 2); break;
    // Kidney: the usual trade estimate, (wide end + narrow end) x length x 0.45.
    case 'kidney': area = (s.width + s.width2) * s.length * 0.45; break;
    // L-shape: two rectangles.
    case 'lshape': area = s.length * s.width + s.length2 * s.width2; break;
    default: return NaN;
  }
  return area * avg * GAL_PER_CUFT;
}

/** Water surface area in square feet (heater sizing uses it). */
export function surfaceSqFt(s) {
  switch (s.shape) {
    case 'rectangle': return s.length * s.width;
    case 'round': return Math.PI * (s.diameter / 2) ** 2;
    case 'oval': return Math.PI * (s.length / 2) * (s.width / 2);
    case 'kidney': return (s.width + s.width2) * s.length * 0.45;
    case 'lshape': return s.length * s.width + s.length2 * s.width2;
    default: return NaN;
  }
}

// ---------------------------------------------------------------- products

/**
 * Chlorine products.
 * Liquids: `trade` is the label strength. One gallon of X% in 10,000 gallons adds X ppm.
 * Solids: `avail` is available chlorine by weight.
 * `cya` and `ch` are what each ppm of chlorine brings with it. Stabiliser from dichlor and
 * trichlor comes from the molecules (0.9 and 0.6 ppm per ppm of chlorine). Calcium from cal-hypo
 * is the trade's published 0.8: the pure molecule gives 0.7, and the product carries extra lime.
 */
export const CHLORINE = [
  { id: 'liquid-12.5', name: 'Liquid chlorine 12.5%', form: 'liquid', trade: 12.5 },
  { id: 'liquid-10', name: 'Liquid chlorine 10%', form: 'liquid', trade: 10 },
  { id: 'bleach-7.5', name: 'Plain bleach 7.5%', form: 'liquid', trade: 7.5 },
  { id: 'bleach-6', name: 'Plain bleach 6%', form: 'liquid', trade: 6 },
  { id: 'calhypo-68', name: 'Cal-hypo shock 68%', form: 'solid', avail: 0.68, ch: 0.8 },
  { id: 'calhypo-65', name: 'Cal-hypo shock 65%', form: 'solid', avail: 0.65, ch: 0.8 },
  { id: 'dichlor-56', name: 'Dichlor granules 56%', form: 'solid', avail: 0.56, cya: MW.CYA / (2 * MW.Cl2) },
  { id: 'trichlor-90', name: 'Trichlor tablets 90%', form: 'solid', avail: 0.90, cya: MW.CYA / (3 * MW.Cl2) },
];
export const chlorineById = (id) => CHLORINE.find((p) => p.id === id);

/** Acids for lowering pH and alkalinity. w = strength by weight, density in g/mL. */
export const ACIDS = [
  { id: 'muriatic-31', name: 'Muriatic acid 31.45%', form: 'liquid', w: 0.3145, density: 1.16, mw: MW.HCl },
  { id: 'muriatic-15', name: 'Muriatic acid 14.5% (low fume)', form: 'liquid', w: 0.145, density: 1.07, mw: MW.HCl },
  { id: 'dry-acid', name: 'Dry acid (sodium bisulfate 93%)', form: 'solid', w: 0.932, mw: MW.NaHSO4 },
];
export const acidById = (id) => ACIDS.find((a) => a.id === id);

/** Calcium chloride grades. */
export const CALCIUM = [
  { id: 'cacl2-77', name: 'Calcium chloride flake 77%', purity: 0.77 },
  { id: 'cacl2-94', name: 'Calcium chloride pellets 94%', purity: 0.94 },
];

// ---------------------------------------------------------------- simple doses

const round = (x, d = 0) => { const m = 10 ** d; return Math.round(x * m) / m; };

/** Chlorine to raise free chlorine by `delta` ppm. Returns { ml } or { g }, plus the side effects in ppm. */
export function chlorineDose(liters, delta, product) {
  if (!(delta > 0)) return { g: 0, ml: 0, cya: 0, ch: 0 };
  const out = { cya: (product.cya || 0) * delta, ch: (product.ch || 0) * delta };
  if (product.form === 'liquid') out.ml = (liters * 1000 * delta) / (product.trade * 10000);
  else out.g = (delta * liters) / 1000 / product.avail;
  return out;
}

/**
 * Pool chlorine as Australian labels print it: grams of available chlorine per litre (liquid) or per
 * kilogram (granules). The ranges and the daily label doses are from the APVMA home swimming pool
 * standard (F2014L00838, section 6 and Schedules 1 and 4 to 6). `strength` is a common label value.
 */
export const AU_PRODUCTS = [
  { id: 'liquid', name: 'Liquid chlorine', full: 'sodium hypochlorite', form: 'liquid', unit: 'g/L', strength: 125, min: 100, max: 130, daily: { stabilised: 200, unstabilised: 400 } },
  { id: 'granular', name: 'Granular chlorine', full: 'calcium hypochlorite', form: 'solid', unit: 'g/kg', strength: 650, min: 650, max: 700, ch: 0.8, daily: { stabilised: 40, unstabilised: 80 } },
  { id: 'stabilised', name: 'Stabilised granules', full: 'sodium dichloroisocyanurate', form: 'solid', unit: 'g/kg', strength: 560, min: 500, max: 630, cya: MW.CYA / (2 * MW.Cl2) },
];

/** A strength typed from a label, in g/L or g/kg. Small numbers are percentages: 12.5% liquid is 125 g/L, 65% granules are 650 g/kg. */
export const labelStrength = (value, form) => (value <= (form === 'liquid' ? 20 : 100) ? value * 10 : value);

/** Turn an Australian label into a product chlorineDose() understands. 125 g/L is 12.5% trade; 650 g/kg is 0.65 available. */
export const fromLabel = (p, strength = p.strength) => (p.form === 'liquid'
  ? { form: 'liquid', trade: strength / 10 }
  : { form: 'solid', avail: strength / 1000, cya: p.cya, ch: p.ch });

/**
 * Free chlorine for an outdoor pool in Australia. The label minimum (same standard) depends on the
 * water temperature: 1 mg/L, or 2 above 26 °C, with no stabiliser; 2, or 3 above 26 °C, with it.
 * The floor is that or ours (targets), whichever is higher; the dose target keeps our 1.5 of headroom.
 */
export function targetsAu(cya = 0, warm = false) {
  const t = targets({ sanitizer: 'chlorine' }, cya).fc;
  const label = cya > 0 ? (warm ? 3 : 2) : (warm ? 2 : 1);
  const min = Math.max(t.min, label);
  return { label, min, aim: Math.max(t.aim, Math.ceil((min + 1.5) * 2) / 2), max: t.max };
}

/** ppm of free chlorine that an amount of product adds (the dose formula turned round). */
export function chlorineRise(liters, amount, product) {
  if (product.form === 'liquid') return (amount.ml * product.trade * 10000) / (liters * 1000);
  return (amount.g * product.avail * 1000) / liters;
}

/**
 * Volume from a measured rise: add a known amount of a chlorine product, mix, and test how much
 * free chlorine went up. The rise is inversely proportional to the volume, so litres = the rise
 * the amount would give in 1 litre, divided by the rise you measured.
 */
export const volumeFromRise = (amount, product, rise) => (rise > 0 ? chlorineRise(1, amount, product) / rise : NaN);

/**
 * Pounds of chlorine a day to replace `ppmPerDay` of loss: the water-treatment "pounds formula",
 * lb = million gallons x ppm x 8.34 (8.34 lb is one US gallon of water). Salt cells are rated in
 * pounds of chlorine per day of running.
 */
export const chlorineLbPerDay = (gallons, ppmPerDay) => (ppmPerDay > 0 ? (ppmPerDay * galToL(gallons)) / 1000 / G_PER_LB : 0);

/** Hours a day a cell rated `ratedLbPerDay` (at 100% output) must run to make `needLbPerDay`. */
export const cellHours = (needLbPerDay, ratedLbPerDay) => (ratedLbPerDay > 0 ? (24 * needLbPerDay) / ratedLbPerDay : NaN);

/** Grams of salt to raise salt by `delta` ppm. */
export const saltDose = (liters, delta) => (delta > 0 ? (delta * liters) / 1000 : 0);

/** Grams of cyanuric acid (granular stabiliser) to raise CYA by `delta` ppm. */
export const cyaDose = (liters, delta) => (delta > 0 ? (delta * liters) / 1000 : 0);

/** Grams of baking soda to raise total alkalinity by `delta` ppm. */
export const bakingSodaDose = (liters, delta) => (delta > 0 ? ((delta * liters) / 1000 / EQ) * MW.NaHCO3 : 0);

/** Grams of calcium chloride to raise calcium hardness by `delta` ppm. */
export const calciumDose = (liters, delta, purity = 0.77) => (delta > 0 ? ((delta * liters) / 1000 / MW.CaCO3) * MW.CaCl2 / purity : 0);

/** Acid amount for a number of moles of H+. */
function acidAmount(mol, acid) {
  const grams = (mol * acid.mw) / acid.w;
  return acid.form === 'liquid' ? { ml: grams / acid.density } : { g: grams };
}

/** Acid to lower total alkalinity by `delta` ppm (it lowers pH too; see the alkalinity page). */
export function acidForAlkalinity(liters, delta, acid) {
  if (!(delta > 0)) return acid.form === 'liquid' ? { ml: 0 } : { g: 0 };
  return acidAmount((delta * liters) / 1000 / EQ, acid);
}

/** Share of the water to drain and refill to bring a level down. `fill` = level in the fill water. */
export function drainShare(current, target, fill = 0) {
  if (!(current > target) || current <= fill) return 0;
  return Math.min(1, (current - target) / (current - fill));
}

/**
 * Lowering a level with several smaller drains. Each round replaces `share` of the water with fill
 * water at `fill` ppm, so the gap to the fill level shrinks by (1 - share) each time.
 * Returns the level after each round, stopping once it is at or under `target` (max 20 rounds).
 * Empty if the level is already there or the fill water cannot bring it down.
 */
export function drainRounds(current, target, share, fill = 0) {
  const out = [];
  if (!(current > target) || !(target > fill) || !(share > 0 && share <= 1)) return out;
  let level = current;
  while (level > target + 1e-9 && out.length < 20) {
    level = fill + (level - fill) * (1 - share);
    out.push(level);
  }
  return out;
}

/** Stabiliser (CYA, ppm) that a chlorine product adds while holding `ppmPerDay` of chlorine for `days`. 0 for unstabilised chlorine. */
export const cyaFromChlorine = (ppmPerDay, days, product) => (ppmPerDay > 0 && days > 0 ? ppmPerDay * days * (product.cya || 0) : 0);

/** Calcium hardness (ppm as CaCO3) that a chlorine product adds while holding `ppmPerDay` of chlorine for `days`. 0 for products without calcium. */
export const calciumFromChlorine = (ppmPerDay, days, product) => (ppmPerDay > 0 && days > 0 ? ppmPerDay * days * (product.ch || 0) : 0);

/** Weight of one standard 3-inch trichlor tablet: 8 oz (half a pound), the size printed on most tubs. */
export const TABLET_3IN_G = 8 * G_PER_OZ;

/**
 * Tablets a week to replace `ppmPerDay` of chlorine loss. Default: 8 oz trichlor tablets.
 * It is the chlorine dose for 7 days of loss, divided by the weight of one tablet.
 */
export function tabletsPerWeek(liters, ppmPerDay, tabletG = TABLET_3IN_G, product = chlorineById('trichlor-90')) {
  return ppmPerDay > 0 && tabletG > 0 ? (7 * ppmPerDay * liters) / 1000 / product.avail / tabletG : 0;
}

/** The chlorine a day (ppm) that a number of tablets a week supplies: tabletsPerWeek turned round. */
export function ppmPerDayFromTablets(liters, perWeek, tabletG = TABLET_3IN_G, product = chlorineById('trichlor-90')) {
  return perWeek > 0 && liters > 0 ? (perWeek * tabletG * product.avail * 1000) / liters / 7 : 0;
}

/**
 * Days until a stabilised chlorine product, holding `ppmPerDay` of chlorine, takes stabiliser from
 * `start` to `limit` ppm. 0 if it is already there; Infinity for products that add no stabiliser.
 */
export function daysToCya(start, limit, ppmPerDay, product) {
  if (!(limit > start)) return 0;
  const perDay = cyaFromChlorine(ppmPerDay, 1, product);
  return perDay > 0 ? (limit - start) / perDay : Infinity;
}

/** Days before free chlorine falls from `fc` to `floor` at a loss of `ppmPerDay`. 0 if already at or under it. */
export const chlorineDaysLeft = (fc, floor, ppmPerDay) => (fc > floor && ppmPerDay > 0 ? (fc - floor) / ppmPerDay : 0);

// ---------------------------------------------------------------- pH (carbonate buffer model)

/**
 * pH does not move in a straight line: how much acid or base it takes depends on the buffers in
 * the water. This models the three that matter in a pool: carbonate (total alkalinity), cyanurate
 * (stabiliser) and borate. The acid constants are corrected for the saltiness of the water with
 * the Davies equation, because a salt pool buffers a little differently from a fresh one.
 */
function constants(tds = 1000) {
  const I = Math.max(0, tds) * 2.5e-5; // ionic strength from TDS (Langelier's approximation)
  const s = Math.sqrt(I);
  const lg = -0.509 * (s / (1 + s) - 0.3 * I); // log10 activity coefficient, charge 1
  return {
    k1: 10 ** -(6.35 + lg), k2: 10 ** -(10.33 + 3 * lg),
    kc: 10 ** -(6.88 + lg), kb: 10 ** -(9.24 + lg), kw: 1e-14,
  };
}

function fractions(pH, K) {
  const h = 10 ** -pH;
  const d = h * h + K.k1 * h + K.k1 * K.k2;
  return {
    h,
    carb: (K.k1 * h + 2 * K.k1 * K.k2) / d, // equivalents of alkalinity per mole of carbonate
    cya: K.kc / (K.kc + h),
    bor: K.kb / (K.kb + h),
    water: K.kw / h - h,
  };
}

/** The buffer state of the water: moles per litre of each buffer and the total alkalinity in eq/L. */
function bufferState({ ph, ta, cya = 0, borate = 0, tds = 1000 }) {
  const K = constants(tds);
  const f = fractions(ph, K);
  const alk = ta / 1000 / EQ;
  const cyaM = cya / 1000 / MW.CYA;
  const borM = borate / 1000 / MW.B;
  const carbonateAlk = alk - cyaM * f.cya - borM * f.bor - f.water;
  const ct = Math.max(0, carbonateAlk / f.carb);
  return { K, alk, cyaM, borM, ct };
}

const alkAt = (pH, st, extraBor = 0) => {
  const f = fractions(pH, st.K);
  return st.ct * f.carb + st.cyaM * f.cya + (st.borM + extraBor) * f.bor + f.water;
};

/** Share of the cyanuric acid reading that shows up in a total alkalinity test, as ppm CaCO3 per ppm CYA. */
export function cyaAlkalinityFactor(ph, tds = 1000) {
  const K = constants(tds);
  return (EQ / MW.CYA) * fractions(ph, K).cya;
}

/**
 * Acid to bring pH down from w.ph to `target`.
 * w = { ph, ta, cya, borate, tds }. Returns the amount and the alkalinity afterwards.
 */
export function acidForPh(liters, w, target, acid) {
  if (!(w.ph > target)) return { ...(acid.form === 'liquid' ? { ml: 0 } : { g: 0 }), taAfter: w.ta };
  const st = bufferState(w);
  const drop = st.alk - alkAt(target, st); // eq/L of acid
  return { ...acidAmount(drop * liters, acid), taAfter: round((st.alk - drop) * EQ * 1000) };
}

/** Soda ash (sodium carbonate) to bring pH up to `target`. Returns grams and the alkalinity afterwards. */
export function sodaAshForPh(liters, w, target) {
  if (!(w.ph < target)) return { g: 0, taAfter: w.ta };
  const st = bufferState(w);
  const f = fractions(target, st.K);
  // Each mole adds 2 equivalents of alkalinity and 1 mole of carbonate.
  const x = (alkAt(target, st) - st.alk) / (2 - f.carb);
  return { g: x * MW.Na2CO3 * liters, taAfter: round((st.alk + 2 * x) * EQ * 1000) };
}

/** Borax (the laundry-aisle decahydrate) to bring pH up to `target`. */
export function boraxForPh(liters, w, target) {
  if (!(w.ph < target)) return { g: 0, taAfter: w.ta };
  const st = bufferState(w);
  const f = fractions(target, st.K);
  // Each mole adds 2 equivalents of alkalinity and 4 moles of boron.
  const x = (alkAt(target, st) - st.alk) / (2 - 4 * f.bor);
  return { g: x * MW.borax * liters, taAfter: round((st.alk + 2 * x) * EQ * 1000) };
}

/** pH after an alkalinity-lowering acid dose (used to warn how far pH will fall). */
export function phAfterAcid(w, taDrop) {
  const st = bufferState(w);
  const goal = st.alk - taDrop / 1000 / EQ;
  let lo = 3, hi = w.ph;
  for (let i = 0; i < 60; i++) { const mid = (lo + hi) / 2; if (alkAt(mid, st) > goal) hi = mid; else lo = mid; }
  return round((lo + hi) / 2, 2);
}

/**
 * Lowering alkalinity in rounds: acid takes pH from `high` down to `low`, then aeration (which
 * drives off carbon dioxide and leaves alkalinity where it is) brings pH back up to `high`, and
 * the next round starts. Each round removes only as much alkalinity as the pH drop allows, which
 * is why a big reduction takes several rounds. The last round stops at `target`.
 * Returns [{ taBefore, amount: { ml } | { g }, taAfter, phAfter }].
 */
export function alkalinityRounds(liters, w, target, acid, { low = 7.2, high = 7.6, max = 15 } = {}) {
  const rounds = [];
  let ta = w.ta;
  while (ta > target + 0.5 && rounds.length < max) {
    const water = { ...w, ph: high, ta };
    const st = bufferState(water);
    let drop = st.alk - alkAt(low, st); // eq/L of acid
    if (!(drop > 0)) break;
    let phAfter = low;
    const left = (ta - target) / 1000 / EQ;
    if (drop >= left) { drop = left; phAfter = phAfterAcid(water, ta - target); }
    rounds.push({ taBefore: round(ta), amount: acidAmount(drop * liters, acid), taAfter: round(ta - drop * EQ * 1000), phAfter });
    ta -= drop * EQ * 1000;
  }
  return rounds;
}

// ---------------------------------------------------------------- saturation index

/**
 * Langelier Saturation Index. Negative = water dissolves plaster and metal; positive = scale.
 * w = { ph, ta, ch, cya, tempF, tds }. Uses carbonate alkalinity (total minus the cyanurate part).
 */
const saltShift = (tds) => { const I = Math.max(0, tds) * 2.5e-5, s = Math.sqrt(I); return 5 * 0.509 * (s / (1 + s) - 0.3 * I); };

export function lsi(w) {
  const tds = w.tds > 0 ? w.tds : 1000;
  const carbAlk = w.ta - (w.cya || 0) * cyaAlkalinityFactor(w.ph, tds);
  if (!(carbAlk > 0) || !(w.ch > 0)) return NaN;
  // Dissolved-solids factor. 0.2 at 1,000 ppm (the classic value), moved by the Davies activity
  // correction, which reproduces the trade's TDS table (12.1 under 1,000 ppm, 12.35 at 3,000).
  const A = 0.2 + saltShift(tds) - saltShift(1000);
  const B = -13.12 * Math.log10(fToC(w.tempF ?? 80) + 273) + 34.55;
  const C = Math.log10(w.ch) - 0.4;
  const D = Math.log10(carbAlk);
  const pHs = 9.3 + A + B - (C + D);
  return round(w.ph - pHs, 2);
}

/**
 * The pH at which the water scores `goal` on the LSI, holding everything else in w. Useful when
 * calcium is high and cannot be diluted: it says how low pH has to sit to stop scale.
 * Searches pH 6.5 to 8.5; returns NaN if the goal is outside that range.
 */
export function phForLsi(w, goal = 0) {
  let lo = 6.5, hi = 8.5;
  const at = (ph) => lsi({ ...w, ph });
  if (Number.isNaN(at(lo)) || at(lo) > goal || at(hi) < goal) return NaN;
  for (let i = 0; i < 50; i++) { const mid = (lo + hi) / 2; if (at(mid) < goal) lo = mid; else hi = mid; }
  return round((lo + hi) / 2, 2);
}

export function lsiVerdict(v) {
  if (Number.isNaN(v)) return { key: 'na', label: 'Not enough readings' };
  if (v < -0.3) return { key: 'low', label: 'Corrosive: the water wants calcium and will take it from plaster, grout and metal' };
  if (v > 0.3) return { key: 'high', label: 'Scale-forming: calcium will come out as scale and cloudiness' };
  return { key: 'ok', label: 'Balanced' };
}

// ---------------------------------------------------------------- targets

/**
 * Where each reading should sit for this pool.
 * pool = { sanitizer: 'chlorine' | 'salt', surface: 'plaster' | 'vinyl' | 'fiberglass', saltTarget }.
 * Free chlorine depends on the stabiliser level: stabiliser holds most of the chlorine in reserve,
 * so the more stabiliser, the more chlorine it takes to keep the same working strength.
 */
export function targets(pool, cya = 0) {
  const salt = pool.sanitizer === 'salt';
  const plaster = (pool.surface || 'plaster') === 'plaster';
  // Floor: 1 ppm with no stabiliser; with stabiliser, 2 ppm or 5% of it, whichever is higher
  // (a stabiliser-to-chlorine ratio of no more than 20, Falk et al. 2019).
  // Dose target: higher, so the level does not dip under the floor before the next test. A salt
  // cell doses all day, so it needs less headroom than a once-a-day dose by hand.
  const fcMin = cya > 0 ? Math.max(2, round(cya * 0.05, 1)) : 1;
  const fcAim = salt
    ? Math.max(3, Math.ceil((fcMin + 1) * 2) / 2)
    : Math.max(3, Math.ceil((Math.max(fcMin, cya * 0.075) + 1.5) * 2) / 2);
  // Salt: most cells want 2,700 to 3,400 ppm; some makers ask for 3,600 or more. pool.saltTarget overrides.
  const st = Number(pool.saltTarget) > 0 && Number(pool.saltTarget) !== 3200 ? Number(pool.saltTarget) : 0;
  return {
    fc: { min: fcMin, aim: fcAim, max: 10 },
    ph: { min: 7.2, aim: 7.5, max: 7.8 },
    ta: { min: 60, aim: 80, max: 120 },
    ch: plaster ? { min: 200, aim: 300, max: 400 } : { min: 150, aim: 200, max: 400 },
    cya: salt ? { min: 60, aim: 70, max: 90 } : { min: 30, aim: 40, max: 60 },
    salt: st ? { min: st - 400, aim: st, max: st + 500 } : { min: 2700, aim: 3200, max: 3400 },
    cc: { max: 0.4 },
  };
}

/** Free chlorine level for shocking: 10 ppm, or 40% of the stabiliser reading if that is higher (a pool-owner rule of thumb, not a health code). */
export const shockLevel = (cya = 0) => Math.max(10, round(cya * 0.4));

// ---------------------------------------------------------------- the plan

const has = (v) => v !== undefined && v !== null && v !== '' && !Number.isNaN(Number(v));

/**
 * Turn one set of test results into an ordered to-do list.
 * pool = { gallons, sanitizer, surface }, test = { fc, cc, ph, ta, ch, cya, salt, tempF }.
 * Order matters: alkalinity before pH (it steers pH), then calcium, stabiliser, salt, and chlorine
 * last, because every other correction changes what the chlorine has to do.
 * Returns { steps, lsi, tds }. Each step: { key, name, unit, reading, range, status, need, notes }.
 * status: 'low' | 'ok' | 'high' | 'missing'. need: { dir: 'raise' | 'lower', from, to } or null.
 */
export function plan(pool, test) {
  const t = {};
  for (const k of ['fc', 'cc', 'ph', 'ta', 'ch', 'cya', 'salt', 'tempF']) if (has(test[k])) t[k] = Number(test[k]);
  const salt = pool.sanitizer === 'salt';
  const T = targets(pool, t.cya || 0);
  const tds = pool.tds > 0 ? pool.tds : (has(t.salt) ? t.salt + 500 : salt ? 3700 : 1000);
  const steps = [];
  const step = (key, name, unit, range, extra = {}) => {
    const reading = t[key];
    let status = 'missing', need = null;
    if (has(reading)) {
      status = reading < range.min ? 'low' : reading > range.max ? 'high' : 'ok';
      if (status === 'low') need = { dir: 'raise', from: reading, to: range.aim };
      if (status === 'high') need = { dir: 'lower', from: reading, to: extra.lowerTo ?? range.aim };
    }
    const s = { key, name, unit, reading, range, status, need, notes: [] };
    steps.push(s);
    return s;
  };

  const ta = step('ta', 'Total alkalinity', 'ppm', T.ta, { lowerTo: 100 });
  if (ta.status === 'high') {
    ta.notes.push(ta.reading <= 180
      ? 'High alkalinity pushes pH up. If your pH holds steady you can leave this alone; lower it only if pH keeps climbing.'
      : 'This is high enough to cloud the water and drive pH up. Bring it down in stages.');
    if (has(t.ph)) ta.notes.push(`Added all at once, this acid dose would take pH to about ${phAfterAcid({ ph: t.ph, ta: t.ta, cya: t.cya || 0, tds }, ta.need.from - ta.need.to)}. Add it in thirds over a few days, running a fountain or return jets pointed up between doses to bring pH back.`);
  }
  if (ta.status === 'low') ta.notes.push('Low alkalinity lets pH swing. Baking soda also nudges pH up a little, so do this first and test pH again afterwards.');

  const ph = step('ph', 'pH', '', T.ph);
  if (ph.status !== 'ok' && ph.status !== 'missing' && !has(t.ta)) ph.notes.push('No alkalinity reading, so this dose assumes 100 ppm. Test alkalinity for a closer number.');
  if (ph.status === 'high' && ta.status === 'high') ph.notes.push('The alkalinity fix above uses acid too. Do that one first and retest: you may not need this dose.');
  if (ph.status === 'low' && ta.status === 'low') ph.notes.push('Fix alkalinity first and retest: baking soda may bring pH up enough on its own.');

  const ch = step('ch', 'Calcium hardness', 'ppm', T.ch);
  if (ch.status === 'high') ch.notes.push('Nothing removes calcium except swapping water. Up to about 600 ppm you can live with it by keeping pH and alkalinity toward the low end; the balance score below tells you if that is working.');
  if (ch.status === 'low') ch.notes.push('Dissolve it in a bucket of pool water first (it gets hot). Add no more than about 10 lb per 10,000 gallons at a time, a few hours apart, and not on the same day as baking soda or soda ash.');
  if (ch.status === 'low' && pool.surface !== 'plaster') ch.notes.push('Vinyl and fiberglass do not need calcium the way plaster does. This dose is optional; it mainly protects heaters and stops foaming.');

  const cya = step('cya', 'Stabiliser (cyanuric acid)', 'ppm', T.cya);
  if (cya.status === 'high') cya.notes.push('Stabiliser does not break down or evaporate. The only way down is to replace water. Until then, keep free chlorine higher (the chlorine step already allows for it) and stop using tablets or dichlor, which add more.');
  if (cya.status === 'low') cya.notes.push('With too little stabiliser the sun burns off most of your chlorine by mid-afternoon. Granules take up to a week to show on a test: put them in a sock in the skimmer and do not re-dose early.');

  if (salt) {
    const s = step('salt', 'Salt', 'ppm', T.salt);
    if (s.status === 'high') s.notes.push(s.reading > 4500 ? 'Too salty for most cells, and they may shut off. Replace some water.' : 'A little high. Most cells still run; check your manual, and let rain and backwashing bring it down.');
    if (s.status === 'low') s.notes.push('Check the number in the manual for your salt cell and set it as the target above (many want about 3,200; some ask for 3,600 or more). Brush the salt around until it dissolves and run the pump for a day before retesting.');
  }

  const shock = (has(t.cc) && t.cc > T.cc.max);
  const fc = step('fc', 'Free chlorine', 'ppm', T.fc);
  if (shock && has(t.fc)) {
    const level = shockLevel(t.cya || 0);
    fc.status = t.fc >= level ? 'ok' : 'low';
    fc.need = t.fc >= level ? null : { dir: 'raise', from: t.fc, to: level };
    fc.shock = true;
    fc.notes.push(`Combined chlorine is ${t.cc} ppm, which is used-up chlorine (the "pool smell"). Raise free chlorine to ${level} ppm at dusk and hold it there until combined chlorine tests 0.4 or less.`);
  } else if (fc.status === 'low') {
    fc.notes.push(has(t.cya) && t.cya > 0
      ? `With stabiliser at ${t.cya} ppm, free chlorine needs to stay at ${T.fc.min} ppm or more to keep working. The dose aims a little higher so it does not dip below that tomorrow.`
      : 'Below 1 ppm algae and bacteria get a foothold. Add chlorine in the evening so the sun does not burn it off.');
  } else if (fc.status === 'high') {
    fc.need = null;
    fc.notes.push('Above 10 ppm, keep swimmers out and just wait: sunlight brings it down in a day or two. Leave the cover off. pH tests read falsely high while chlorine is this high.');
  }
  if (has(t.cc) && !shock) fc.notes.push(`Combined chlorine ${t.cc} ppm is fine (0.4 or less).`);

  const idx = has(t.ph) && has(t.ta) && has(t.ch) ? lsi({ ph: t.ph, ta: t.ta, ch: t.ch, cya: t.cya || 0, tempF: t.tempF ?? 80, tds }) : NaN;
  return { steps, lsi: idx, tds, targets: T };
}

/**
 * Product amounts for a plan step. Returns a list of choices: [{ id, name, amount: { g | ml }, note }].
 * For "lower" steps that mean draining, the choice carries { drain: share } instead.
 */
export function options(key, need, liters, w = {}) {
  if (!need) return [];
  const delta = Math.abs(need.to - need.from);
  const water = { ph: w.ph ?? 7.5, ta: w.ta ?? 100, cya: w.cya || 0, borate: w.borate || 0, tds: w.tds || 1000 };
  const up = need.dir === 'raise';
  switch (key) {
    case 'fc':
      // Tablets are left out: they dissolve over days, so they hold a level but cannot raise it today.
      return CHLORINE.filter((p) => p.id !== 'trichlor-90').map((p) => {
        const d = chlorineDose(liters, delta, p);
        const bits = [];
        if (d.cya >= 0.5) bits.push(`also adds ${round(d.cya)} ppm stabiliser`);
        if (d.ch >= 0.5) bits.push(`also adds ${round(d.ch)} ppm calcium`);
        return { id: p.id, name: p.name, amount: p.form === 'liquid' ? { ml: d.ml } : { g: d.g }, note: bits.join('; ') };
      });
    case 'ta':
      if (up) return [{ id: 'baking-soda', name: 'Baking soda (sodium bicarbonate)', amount: { g: bakingSodaDose(liters, delta) }, note: 'The grocery-store box is the same chemical as "alkalinity increaser"' }];
      return ACIDS.map((a) => ({ id: a.id, name: a.name, amount: acidForAlkalinity(liters, delta, a), note: '' }));
    case 'ph':
      if (up) {
        const sa = sodaAshForPh(liters, { ...water, ph: need.from }, need.to);
        const bx = boraxForPh(liters, { ...water, ph: need.from }, need.to);
        return [
          { id: 'soda-ash', name: 'Soda ash (pH increaser)', amount: { g: sa.g }, note: `alkalinity ends near ${sa.taAfter} ppm` },
          { id: 'borax', name: 'Borax (laundry aisle)', amount: { g: bx.g }, note: `raises alkalinity about half as much (ends near ${bx.taAfter} ppm)` },
        ];
      }
      return ACIDS.map((a) => {
        const d = acidForPh(liters, { ...water, ph: need.from }, need.to, a);
        return { id: a.id, name: a.name, amount: a.form === 'liquid' ? { ml: d.ml } : { g: d.g }, note: `alkalinity ends near ${d.taAfter} ppm` };
      });
    case 'ch':
      if (up) return CALCIUM.map((c) => ({ id: c.id, name: c.name, amount: { g: calciumDose(liters, delta, c.purity) }, note: '' }));
      return [{ id: 'drain', name: 'Replace water', drain: drainShare(need.from, need.to, w.fillCh || 0), note: 'assumes soft fill water; test your tap' }];
    case 'cya':
      if (up) return [{ id: 'cya', name: 'Stabiliser granules (cyanuric acid)', amount: { g: cyaDose(liters, delta) }, note: 'takes up to a week to dissolve and show on a test' }];
      return [{ id: 'drain', name: 'Replace water', drain: drainShare(need.from, need.to), note: '' }];
    case 'salt':
      if (up) return [{ id: 'salt', name: 'Pool salt (99% pure or better)', amount: { g: saltDose(liters, delta) }, bags: true, note: '' }];
      return [{ id: 'drain', name: 'Replace water', drain: drainShare(need.from, need.to), note: '' }];
    default:
      return [];
  }
}

// ---------------------------------------------------------------- equipment sizing

/** Flow needed to turn the whole pool over in `hours`, in gallons per minute. */
export const turnoverGpm = (gallons, hours = 8) => gallons / (hours * 60);

/** Hours to turn the pool over at a given flow. */
export const turnoverHours = (gallons, gpm) => gallons / (gpm * 60);

/**
 * Heater size.
 * rise: BTU per hour to hold the pool `riseF` degrees above the average air temperature of the
 * coldest month you swim (the trade's rule: surface area x rise x 12).
 * heatUp: BTU per hour to warm the whole pool by `riseF` in `hours` (8.34 lb per gallon, 1 BTU per lb per degree).
 */
export function heaterBtu({ sqft, gallons, riseF, hours = 24 }) {
  return { hold: sqft * riseF * 12, heatUp: (gallons * 8.34 * riseF) / hours };
}

/** Hours for a heater delivering `btuPerHour` to warm the whole pool by `riseF` (heat lost meanwhile not counted). */
export const heatUpHours = (gallons, riseF, btuPerHour) => (btuPerHour > 0 && riseF > 0 ? (gallons * 8.34 * riseF) / btuPerHour : 0);

/** One kilowatt is 3,412.14 BTU per hour; one ton of heating or cooling is 12,000 BTU per hour. */
export const BTU_PER_KW = 3412.14;
export const btuToKw = (btu) => btu / BTU_PER_KW;
export const btuToTons = (btu) => btu / 12000;

// ---------------------------------------------------------------- amounts as words

const trim = (x, d) => { const s = x.toFixed(d); return d ? s.replace(/\.?0+$/, '') : s; };
const commas = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',');

/** Grams as "6 oz", "1 lb 6 oz", "83 lb" (US) or "170 g", "1.2 kg" (metric). */
export function fmtWeight(g, metric = false) {
  if (!(g > 0)) return metric ? '0 g' : '0 oz';
  if (metric) return g < 1000 ? `${commas(Math.round(g < 100 ? g : g / 5) * (g < 100 ? 1 : 5))} g` : `${trim(g / 1000, g < 10000 ? 2 : 1)} kg`;
  const oz = g / G_PER_OZ;
  if (oz < 16) return `${trim(oz, oz < 10 ? 1 : 0)} oz`;
  const lb = g / G_PER_LB;
  if (lb >= 10) return `${commas(trim(lb, lb < 100 ? 1 : 0))} lb`;
  let whole = Math.floor(lb), rest = Math.round((lb - whole) * 16);
  if (rest === 16) { whole += 1; rest = 0; }
  return rest ? `${whole} lb ${rest} oz` : `${whole} lb`;
}

/** Millilitres as "10 fl oz", "1 qt 6 fl oz", "1.25 gal" (US) or "300 mL", "1.2 L" (metric). */
export function fmtVolume(ml, metric = false) {
  if (!(ml > 0)) return metric ? '0 mL' : '0 fl oz';
  if (metric) return ml < 1000 ? `${Math.round(ml < 100 ? ml : ml / 10) * (ml < 100 ? 1 : 10)} mL` : `${trim(ml / 1000, 2)} L`;
  const floz = ml / ML_PER_FLOZ;
  if (floz < 32) return `${trim(floz, floz < 10 ? 1 : 0)} fl oz`;
  if (floz < 128) {
    let qt = Math.floor(floz / 32), rest = Math.round(floz - qt * 32);
    if (rest === 32) { qt += 1; rest = 0; }
    if (qt === 4) return '1 gal';
    return rest ? `${qt} qt ${rest} fl oz` : `${qt} qt`;
  }
  return `${trim(floz / 128, 2)} gal`;
}

export const fmtAmount = (a, metric = false) => (a.ml != null ? fmtVolume(a.ml, metric) : fmtWeight(a.g, metric));

/** A kitchen-measure hint for small liquid doses, e.g. "about 1 1/4 cups". US only. */
export function cupsHint(ml) {
  const cups = ml / ML_PER_FLOZ / 8;
  if (cups < 0.2 || cups > 6) return '';
  const q = Math.round(cups * 4) / 4, whole = Math.floor(q), frac = { 0: '', 0.25: '1/4', 0.5: '1/2', 0.75: '3/4' }[q - whole];
  return `about ${[whole || '', frac].filter(Boolean).join(' ')} cup${q > 1 ? 's' : ''}`;
}

export const fmtInt = (n) => commas(Math.round(n));

/** One US teaspoon in millilitres (a sixth of a fluid ounce). */
export const ML_PER_TSP = ML_PER_FLOZ / 6;

/**
 * Small liquid doses (hot tubs) in kitchen spoons: "1/2 tsp", "2 1/4 tsp", "1 1/2 tbsp".
 * Teaspoons to the nearest quarter under one tablespoon, tablespoons to the nearest half up to
 * 8 (half a cup). Empty above that: use fmtVolume.
 */
export function fmtSpoons(ml) {
  if (!(ml > 0)) return '';
  const tsp = ml / ML_PER_TSP;
  const words = (q, unit) => {
    const whole = Math.floor(q), frac = { 0: '', 0.25: '1/4', 0.5: '1/2', 0.75: '3/4' }[q - whole];
    return `${[whole || '', frac].filter(Boolean).join(' ')} ${unit}`;
  };
  if (tsp < 2.875) return words(Math.max(0.25, Math.round(tsp * 4) / 4), 'tsp');
  const tbsp = Math.round((tsp / 3) * 2) / 2;
  return tbsp > 8 ? '' : words(tbsp, 'tbsp');
}
