import { C, n } from '../parts.mjs';
import { table } from '../layout.mjs';

const need = (sqft, rise) => C.heaterBtu({ sqft, gallons: 0, riseF: rise }).hold;
const kw = (btu) => C.btuToKw(btu).toFixed(1);
const hrs = (gal, rise, btu) => Math.round(C.heatUpHours(gal, rise, btu));
const POOLS = [[12, 24], [14, 28], [15, 30], [16, 32], [18, 36], [20, 40]];
const UNITS = [50000, 75000, 100000, 125000, 140000];
const rect = (l, w, d) => C.volumeGallons({ shape: 'rectangle', length: l, width: w, shallow: d });

export default {
  slug: 'pool-heat-pump-size',
  published: '2026-12-15',
  title: 'Pool Heat Pump Size: BTU, kW and Heat-Up Time Chart',
  description: 'What size heat pump your pool needs in BTU and kW, from its surface area and the warmth you want, plus how many hours it takes to heat up.',
  h1: 'What size heat pump does my pool need?',
  card: 'BTU and kW by pool size and temperature rise, and hours to heat up',
  lede: 'A pool heat pump is sized from the water surface, not the gallons, because the surface is where the heat escapes. Enter your surface area and temperatures in the calculator, or read the charts below. Then check the unit\'s output in cool air, not only its headline rating.',
  tool: 'heater',
  buy: [['Solar pool cover', 'solar pool cover'], ['Pool thermometer', 'floating pool thermometer'], ['Pool heat pump', 'pool heat pump heater']],
  body: () => `<h2>The sizing rule</h2>
<p><b>BTU per hour = water surface (sq ft) × temperature rise (°F) × 12.</b> The temperature rise is the water temperature you want minus the average air temperature of the coldest month you plan to swim. This is the US Department of Energy method. Its factor of 12 allows for warming about 1 to 1.25 °F an hour with a light wind (3.5 mph) across the water. For a faster 1.5 °F an hour, multiply the result by 1.5; for 2 °F an hour, by 2.</p>
<p>Heat pumps sold outside the US are rated in kilowatts. One kW is ${n(C.BTU_PER_KW)} BTU per hour.</p>
<h2>Heat pump size by pool size</h2>
${table(['Pool (surface)', 'Rise 10 °F', 'Rise 15 °F', 'Rise 20 °F', 'Rise 25 °F'], POOLS.map(([l, w]) => [`${l} × ${w} ft (${n(l * w)} sq ft)`, ...[10, 15, 20, 25].map((r) => `${n(need(l * w, r))} BTU<br><span class="muted">${kw(need(l * w, r))} kW</span>`)]), 'BTU per hour to hold the temperature. Rectangular pools; for round, oval or kidney pools use the calculator above for the surface area. Round up to the next size sold.')}
<p>Example: a <a href="/pool-sizes/16x32-inground-pool/">16 × 32 ft pool</a> you want at 82 °F, in a place where the coldest swimming month averages 62 °F, needs a 20 °F rise: ${n(need(512, 20))} BTU per hour (${kw(need(512, 20))} kW). The nearest unit sizes up from there.</p>
<h2>Why gallons are the wrong starting point</h2>
<p>Some sizing charts go by gallons. Two pools with the same surface lose heat at the same rate, whatever their depth. A 16 × 32 ft pool 4 ft deep holds ${n(rect(32, 16, 4))} gallons; the same pool 6 ft deep holds ${n(rect(32, 16, 6))}. A gallons rule sizes the deep one half again as big, yet both need the same heater to hold temperature. Gallons only matter for how long the first heat-up takes.</p>
<h2>How long it takes to heat up</h2>
${table(['Pool', '50,000 BTU', '75,000 BTU', '100,000 BTU', '125,000 BTU', '140,000 BTU'], [10000, 15000, 20000, 25000, 30000].map((g) => [`${n(g)} gal`, ...UNITS.map((u) => `${hrs(g, 10, u)} h`)]), 'Hours to warm the water by 10 °F at the unit\'s full output, not counting heat lost meanwhile (closest to real life with a cover on). Double the hours for a 20 °F rise. In cool air or without a cover it takes longer.')}
<p>The sum: one BTU warms one pound of water by 1 °F, and a gallon weighs 8.34 lb. So a ${n(20000)} gallon pool needs ${n(20000 * 8.34 * 10)} BTU to warm by 10 °F, about ${hrs(20000, 10, 100000)} hours for a 100,000 BTU unit. A heat pump is a slow heater, so it suits warming up once at the start of the season and then holding the temperature.</p>
<h2>Check the output in cool air</h2>
<p>A heat pump moves heat from the air into the water, so it gives less heat when the air is cooler. Spec sheets list the heating output and efficiency (COP) at more than one air temperature, tested to the AHRI 1160 standard: a warm-air rating and a cooler-air rating. Check which one the headline number on the box is.</p>
<ul class="list"><li>Swim only in summer: size on the warm-air rating.</li>
<li>Swim in spring and autumn too: make sure the <b>cooler-air</b> output still covers the BTU from the chart above. That often means one size up.</li>
<li>Very cold nights: a heat pump slows down a lot. A gas heater keeps its full output in any weather, at a higher running cost.</li></ul>
<h2>A cover changes the size you need</h2>
<p>Most of a pool's heat leaves through evaporation at the surface. A cover on whenever nobody is swimming cuts that loss sharply, so the heat pump runs fewer hours and a smaller unit may do. Wind does the opposite: an exposed, windy pool needs a bigger unit than the chart says, or a windbreak.</p>
<h2>Before you buy</h2>
<ol class="list"><li>Measure the water surface and pick your target temperature.</li>
<li>Look up the average air temperature for the coldest month you will swim.</li>
<li>Work out the BTU with the calculator above. Multiply by 1.5 if you want faster warm-ups.</li>
<li>Compare it with each unit's cooler-air output, not only the headline number.</li>
<li>Check the flow: the heat pump needs the flow rate on its spec sheet. The <a href="/pool-pump-size-calculator/">pump size calculator</a> shows what your pump moves.</li>
<li>Check the electrical supply with an electrician before ordering.</li></ol>
<h2>Sources</h2>
<ul class="list small"><li>US Department of Energy, Energy Saver, heat pump and gas pool heater pages: surface × rise × 12, the 1 to 1.25 °F per hour and 3.5 mph basis, and the 1.5 and 2.0 multipliers. The live pages have been removed; <a href="https://images.thdstatic.com/catalog/pdfImages/71/7178a53c-eed2-4333-8b63-c3b10fb4b223.pdf" rel="noopener">a copy of the text</a>.</li>
<li>Air-Conditioning, Heating, and Refrigeration Institute, <a href="https://ahrinet.org/certification/ahri-certification-programs/heat-pump-pool-heaters-hpph" rel="noopener">heat pump pool heater certification</a>: ratings at high and low air temperature under AHRI 1160.</li>
<li>Every figure on this page: <a href="/how-we-calculate/">how we calculate</a>.</li></ul>`,
  faq: [
    ['What size heat pump do I need for a 15,000 gallon pool?', `It depends on the surface. A typical 15,000 gallon pool is about 14 × 28 ft (392 sq ft). For a 20 °F rise that is ${n(need(392, 20))} BTU per hour (${kw(need(392, 20))} kW), so the next unit size up. For a 15 °F rise, ${n(need(392, 15))} BTU.`],
    ['How many kW heat pump for my pool?', `Divide the BTU from the chart by ${n(C.BTU_PER_KW)}. A 16 × 32 ft pool with a 15 °F rise needs ${n(need(512, 15))} BTU, which is ${kw(need(512, 15))} kW.`],
    ['Is a bigger heat pump better?', 'Up to a point. A bigger unit heats up faster and copes better in cool weather. It costs more to buy and needs more flow and a bigger electrical supply.'],
    ['How long should a pool heat pump run a day?', 'As long as it takes to hold the temperature. Once the pool is warm, the unit runs only to replace what the surface loses, so a covered pool needs far fewer hours than an open one.'],
  ],
  related: ['/pool-heater-size-calculator/', '/pool-volume-calculator/', '/pool-pump-size-calculator/'],
};
