// Standard pool sizes: one page each with the gallons and what that pool needs.
// Every number on a page is worked out from the size by chem.mjs, so no two pages share numbers.
import { SITE } from './config.mjs';
import { SAFETY, adSlot, page, partner, table } from './layout.mjs';
import { C, L, acid, calhypo, cards, crumbLd, crumbs, liquid, n, us } from './parts.mjs';

const WALLS = [48, 52, 54]; // above-ground wall heights, inches; water sits about 6 in below the top
const DEPTHS = [['3 to 5 ft', 3, 5], ['3.5 to 6 ft', 3.5, 6], ['3 to 8 ft (diving end)', 3, 8]];

const round = (d) => ({ kind: 'round', group: 'Round above-ground pools', slug: `${d}-ft-round-pool`, label: `${d} ft round`, shape: { shape: 'round', diameter: d }, dims: `${d} ft across` });
const oval = (w, l) => ({ kind: 'oval', group: 'Oval above-ground pools', slug: `${w}x${l}-oval-pool`, label: `${w}x${l} oval`, shape: { shape: 'oval', length: l, width: w }, dims: `${w} ft by ${l} ft` });
const frame = (w, l) => ({ kind: 'frame', group: 'Rectangular above-ground (frame) pools', slug: `${w}x${l}-rectangular-frame-pool`, label: `${w}x${l} rectangular frame`, shape: { shape: 'rectangle', length: l, width: w }, dims: `${w} ft by ${l} ft` });
const rect = (w, l) => ({ kind: 'rect', group: 'Rectangular inground pools', slug: `${w}x${l}-inground-pool`, label: `${w}x${l} inground`, shape: { shape: 'rectangle', length: l, width: w }, dims: `${w} ft by ${l} ft` });

export const POOLS = [
  ...[10, 12, 15, 16, 18, 21, 24, 27, 28, 30, 33].map(round),
  ...[[12, 24], [15, 24], [15, 30], [16, 32], [18, 33], [18, 36], [21, 41]].map(([w, l]) => oval(w, l)),
  ...[[9, 18], [10, 20], [12, 24], [16, 32]].map(([w, l]) => frame(w, l)),
  ...[[10, 20], [12, 24], [14, 28], [15, 30], [16, 32], [16, 36], [18, 36], [20, 40], [25, 50]].map(([w, l]) => rect(w, l)),
].map((p) => {
  const above = p.kind !== 'rect';
  const variants = above
    ? WALLS.map((wall) => ({ label: `${wall} in wall`, depth: `${wall - 6} in of water`, gal: C.volumeGallons({ ...p.shape, shallow: (wall - 6) / 12 }), brim: C.volumeGallons({ ...p.shape, shallow: wall / 12 }) }))
    : DEPTHS.map(([label, s, d]) => ({ label, depth: `${(s + d) / 2} ft average`, gal: C.volumeGallons({ ...p.shape, shallow: s, deep: d }) }));
  const main = variants[1];
  return { ...p, above, variants, main, gal: Math.round(main.gal / 100) * 100, sqft: C.surfaceSqFt(p.shape) };
});

const needs = (p) => {
  const g = p.gal, l = L(g);
  const shock = C.shockLevel(40);
  return [
    ['Salt, new fill to 3,200 ppm', `${n(C.saltDose(l, 3200) / C.G_PER_LB)} lb (${(C.saltDose(l, 3200) / C.G_PER_LB / 40).toFixed(1)} bags of 40 lb)`],
    ['Stabiliser, 0 to 40 ppm', us({ g: C.cyaDose(l, 40) })],
    ['Liquid chlorine 12.5%, each 1 ppm', us({ ml: C.chlorineDose(l, 1, liquid).ml })],
    [`Shock to ${shock} ppm from 2 ppm (stabiliser 40)`, `${us({ ml: C.chlorineDose(l, shock - 2, liquid).ml })} of liquid 12.5%, or ${us({ g: C.chlorineDose(l, shock - 2, calhypo).g })} of cal-hypo 68%`],
    ['Baking soda, +10 ppm alkalinity', us({ g: C.bakingSodaDose(l, 10) })],
    ['Muriatic acid 31.45%, −10 ppm alkalinity', us(C.acidForAlkalinity(l, 10, acid))],
    ['Muriatic acid 31.45%, pH 7.8 to 7.5 (alkalinity 100)', us({ ml: C.acidForPh(l, { ph: 7.8, ta: 100, cya: 40, tds: 1000 }, 7.5, acid).ml })],
    ['Calcium chloride 77%, +10 ppm hardness', us({ g: C.calciumDose(l, 10, 0.77) })],
  ];
};

export function sizePage(p) {
  const path = `/pool-sizes/${p.slug}/`;
  const g = p.gal;
  const title = `${p.label.replace(/\b(round|oval|inground|rectangular|frame)\b/g, (w) => w[0].toUpperCase() + w.slice(1))} Pool Gallons: Volume and Chemicals`;
  const by = p.above ? 'wall height' : 'depth';
  const long = `A ${p.label} pool holds about ${n(g)} gallons. See the volume by ${by}, plus the salt, chlorine, stabiliser, pump and heater sizes for it.`;
  const description = long.length <= 155 ? long : `A ${p.label} pool holds about ${n(g)} gallons. See the volume by ${by}, plus the salt, chlorine, stabiliser, pump and heater sizes.`;
  const where = p.above ? `with a 52-inch wall filled to the usual level, about 6 inches below the top` : `with a floor that slopes from 3.5 ft to 6 ft`;
  const same = POOLS.filter((x) => x.kind === p.kind), i = same.indexOf(p);
  const twin = p.kind === 'frame' ? POOLS.find((x) => x.kind === 'oval' && x.shape.length === p.shape.length && x.shape.width === p.shape.width) : null;
  const frameTwin = p.kind === 'oval' ? POOLS.find((x) => x.kind === 'frame' && x.shape.length === p.shape.length && x.shape.width === p.shape.width) : null;
  const near = [same[i - 1], same[i + 1], frameTwin].filter(Boolean).map((x) => [`/pool-sizes/${x.slug}/`, `${x.label} pool`, `about ${n(x.gal)} gallons`]);
  const sum = p.kind === 'round'
    ? `${p.shape.diameter} × ${p.shape.diameter} × ${(46 / 12).toFixed(2)} ft of water × 5.87`
    : p.kind === 'oval'
      ? `${p.shape.length} × ${p.shape.width} × ${(46 / 12).toFixed(2)} ft of water × 5.87`
      : p.kind === 'frame'
        ? `${p.shape.length} × ${p.shape.width} × ${(46 / 12).toFixed(2)} ft of water × 7.48`
      : `${p.shape.length} × ${p.shape.width} × 4.75 ft average depth × 7.48`;
  const head = p.above ? ['Wall', 'Water depth', 'Gallons', 'Litres', 'Brim-full'] : ['Depth', 'Average', 'Gallons', 'Litres'];
  const rows = p.variants.map((v) => [v.label, v.depth, n(v.gal), n(L(v.gal)), ...(p.above ? [`${n(v.brim)} gal`] : [])]);
  const trail = [['/', 'Home'], ['/pool-sizes/', 'Pool sizes'], [null, `${p.label} pool`]];
  const faq = [
    [`How many gallons is a ${p.label} pool?`, `About ${n(g)} gallons (${n(L(g))} litres) ${where}. ${p.above ? 'A taller or shorter wall changes it by roughly a tenth either way.' : 'A shallower sport pool holds less and a diving pool more; the table above has each.'}`],
    [`How much chlorine does a ${p.label} pool need?`, `${us({ ml: C.chlorineDose(L(g), 1, liquid).ml })} of 12.5% liquid chlorine raises it by 1 ppm. How many ppm you need depends on your test and your stabiliser level.`],
  ];
  const body = `${crumbs(trail)}
<h1>How many gallons is a ${p.label} pool?</h1>
<p class="lead">A ${p.label} pool (${p.dims}) holds about <b>${n(g)} gallons</b>, or ${n(L(g))} litres, ${where}.</p>
${table(head, rows, p.above ? 'Many charts quote the brim-full figure. The water is never that high, and doses worked out from it come out about a tenth too big.' : 'Average depth is the shallow end plus the deep end, divided by two.')}
${twin ? `<p>A rectangular frame pool holds more than an oval with the same length and width, because an oval loses its corners: this one holds ${Math.round((p.main.gal / twin.main.gal - 1) * 100)}% more than a <a href="/pool-sizes/${twin.slug}/">${twin.label} pool</a> (${n(twin.gal)} gallons). Doses read off the oval's chart would be ${Math.round((1 - twin.main.gal / p.main.gal) * 100)}% too small.</p>\n` : ''}<p>The sum: ${sum} = ${n(p.main.gal)} gallons. Measure your own water depth if you can and <a href="/pool-volume-calculator/">calculate your pool gallons</a> for an exact figure.</p>
<p><a class="btn p" href="/#g=${g}">Use ${n(g)} gallons in the dosing plan</a></p>
<h2>What a ${p.label} pool needs</h2>
${table(['For ' + n(g) + ' gallons', 'Amount'], needs(p), 'Worked out for this volume. Other strengths and bigger steps: <a href="/pool-chlorine-calculator/">chlorine calculator</a>. Test first: these are amounts per step, not a recipe to add all at once.', 'txt')}
${partner('chem', 'Stocking up for the season?')}
<h2>Pump and heater for this size</h2>
${table(['', 'Figure'], [
    ['Water surface', `${n(p.sqft)} sq ft`],
    ['Pump flow for an 8-hour turnover', `${n(C.turnoverGpm(g, 8))} GPM`],
    ['Pump flow for a 6-hour turnover', `${n(C.turnoverGpm(g, 6))} GPM`],
    ['Heater to hold the water 15 °F above the air', `${n(C.heaterBtu({ sqft: p.sqft, gallons: g, riseF: 15 }).hold)} BTU per hour`],
    ['Heater to hold the water 25 °F above the air', `${n(C.heaterBtu({ sqft: p.sqft, gallons: g, riseF: 25 }).hold)} BTU per hour`],
    ['Heat to warm it by 10 °F', `${n(g * 8.34 * 10)} BTU`],
  ], 'See the <a href="/pool-pump-size-calculator/">pump</a> and <a href="/pool-heater-size-calculator/">heater</a> calculators for other settings.', 'txt')}
${adSlot()}
${SAFETY}
${near.length ? `<h2>Nearby sizes</h2>${cards([...near, ['/pool-sizes/', 'All pool sizes', 'Round, oval and rectangular']])}` : ''}`;
  return {
    path, title, description,
    html: page({
      path, title, description, body, nav: '/pool-sizes/',
      jsonld: { '@context': 'https://schema.org', '@graph': [
        { '@type': 'FAQPage', mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
        crumbLd(SITE.url, [['/', 'Home'], ['/pool-sizes/', 'Pool sizes'], [path, `${p.label} pool`]]),
      ] },
    }),
  };
}

export function sizesHub() {
  const path = '/pool-sizes/';
  const title = 'Pool Size Chart: Gallons for Standard Pool Sizes';
  const description = 'How many gallons common pools hold: round, oval and rectangular frame above-ground pools by wall height, and inground pools by depth.';
  const groups = [...new Set(POOLS.map((p) => p.group))];
  const body = `<h1>Pool size chart: gallons for standard pools</h1>
<p class="lead">Find your pool to see how much water it holds, then open its page for the salt, chlorine, stabiliser, pump and heater figures that go with it. Odd shape or size? Use the <a href="/pool-volume-calculator/">volume calculator</a>.</p>
${groups.map((grp) => {
    const list = POOLS.filter((p) => p.group === grp);
    return `<h2>${grp}</h2>
${table(['Pool', ...list[0].variants.map((v) => v.label)], list.map((p) => [`<a href="/pool-sizes/${p.slug}/">${p.label}</a>`, ...p.variants.map((v) => `${n(v.gal)} gal`)]), list[0].above ? 'Filled to about 6 inches below the top of the wall.' : 'Depth is shallow end to deep end; volume uses the average.')}`;
  }).join('\n')}`;
  return { path, title, description, html: page({ path, title, description, body, nav: path }) };
}
