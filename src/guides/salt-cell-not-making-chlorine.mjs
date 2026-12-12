import { C, L, liquid, us } from '../parts.mjs';
import { table } from '../layout.mjs';

const TS = C.targets({ sanitizer: 'salt' });
const fcSalt = (cya) => C.targets({ sanitizer: 'salt' }, cya).fc;
const sc = (w, tds) => { const v = C.lsi({ ...w, cya: 70, tempF: 85, tds }); return `${v > 0 ? '+' : ''}${v.toFixed(2)}`; };

export default {
  slug: 'salt-cell-not-making-chlorine',
  published: '2026-12-12',
  title: 'Salt Cell Not Making Chlorine? Check These in Order',
  description: 'Low chlorine in a salt pool: the seven checks to run in order, from salt and water temperature to stabiliser, scale and demand, with the numbers for each.',
  h1: 'Salt cell not making chlorine: what to check',
  card: 'Seven checks in order, from salt level to scale and demand',
  lede: 'Most "dead" salt cells are fine. The usual causes are low salt, cold water, too little stabiliser, scale on the plates, or a pool using chlorine faster than any cell can make it. Work through these in order. If salt is the problem, the calculator gives the amount.',
  tool: 'salt',
  body: () => `<h2>1. Test free chlorine yourself</h2>
<p>Use a drop test kit or a fresh strip, not the control panel. The panel shows what the cell is set to do, not what is in the water. If free chlorine is at or above the floor for your stabiliser (chart in step 4), the cell is working.</p>
<h2>2. Test the salt</h2>
<p>Most cells want ${TS.salt.min.toLocaleString('en-US')} to ${TS.salt.max.toLocaleString('en-US')} ppm and many read best near ${TS.salt.aim.toLocaleString('en-US')}; your manual has the number. Test with a salt strip or drop test. The cell's own salt reading is worked out from how easily current flows through the water, so it reads low in cold water and when the plates are scaled, even when the salt is fine. If the test is low, the calculator above gives the amount.</p>
<h2>3. Check the water temperature</h2>
<p>Cells stop making chlorine in cold water to protect themselves. The cut-off is in your manual. In spring and autumn this is the most common reason for a "no output" light; use liquid chlorine until the water warms up.</p>
<h2>4. Check the stabiliser</h2>
<p>Without enough stabiliser, sunlight destroys chlorine nearly as fast as the cell makes it. Salt pools run more stabiliser than hand-dosed pools, ${TS.cya.min} to ${TS.cya.max} ppm, because the cell makes chlorine all day in full sun. More stabiliser also raises the chlorine floor:</p>
${table(['Stabiliser', 'Free chlorine floor', 'Set the cell to hold about'], [30, 50, 60, 70, 80, 90].map((c) => [`${c} ppm`, `${fcSalt(c).min} ppm`, `${fcSalt(c).aim} ppm`]), 'The floor is 5% of stabiliser, never under 2 ppm (Falk et al. 2019). A cell needs less headroom than a once-a-day dose by hand because it adds chlorine all day.')}
<h2>5. Look at the plates for scale</h2>
<p>Hold the cell up to the light. White crust between the plates blocks the current and cuts output. Scale forms at the plates because the water right next to them runs at a much higher pH than the pool. Salt itself does not cause it: it slightly <i>lowers</i> the balance score, as this shows:</p>
${table(['Water at 85 °F, stabiliser 70', 'Score with no salt', `Score at ${TS.salt.aim.toLocaleString('en-US')} ppm salt`], [
    ['pH 7.5, alkalinity 80, calcium 250', sc({ ph: 7.5, ta: 80, ch: 250 }, 1000), sc({ ph: 7.5, ta: 80, ch: 250 }, TS.salt.aim + 500)],
    ['pH 7.8, alkalinity 90, calcium 300', sc({ ph: 7.8, ta: 90, ch: 300 }, 1000), sc({ ph: 7.8, ta: 90, ch: 300 }, TS.salt.aim + 500)],
  ], 'Balance score (LSI) worked out by the same formula as the LSI calculator. Dissolved solids taken as salt plus 500 ppm.')}
<p>What makes a cell scale is pH creeping up (salt pools tend to drift up) and calcium near the top of its range. Keep the score at about zero or slightly below, clean the cell the way its manual says, and the scale stops coming back so fast.</p>
<h2>6. Check flow and run time</h2>
<p>A cell only makes chlorine while water flows through it. A dirty filter, a full pump basket, a closed valve or a pump schedule cut short for the season all cut output. Most cells have a flow switch that turns them off with no warning if flow drops. If you shortened the pump hours, raise the cell's output setting to match.</p>
<h2>7. Check whether the pool is using more than the cell can make</h2>
<p>Algae, debris, heavy rain, a party or a lot of sun can use chlorine faster than a cell produces it. Test free chlorine after sunset and again before sunrise. With no sun, a loss of more than 1 ppm overnight means something in the water is using it up, and the cell is losing the race. Catch up with liquid chlorine: for example, ${us({ ml: C.chlorineDose(L(15000), 5, liquid).ml })} of 12.5% raises a 15,000 gallon pool by 5 ppm. If the water is green or cloudy, follow the <a href="/guides/green-pool-water/">green pool steps</a> first.</p>`,
  faq: [
    ['Why does my salt cell say low salt when the test is fine?', 'The cell estimates salt from how well the water conducts. Cold water and scaled plates both conduct less, so the reading falls while the real salt level has not changed. Clean the cell and recheck before adding salt.'],
    ['Can I add liquid chlorine to a salt pool?', 'Yes. It is the same chlorine the cell makes, and adds only a little more salt. It is the right way to catch up after a storm or algae, or to cover a cold spell.'],
    ['How do I know if my salt cell needs replacing?', 'When salt, temperature, stabiliser, flow and scale are all fine and the overnight test shows little loss, but free chlorine still falls at the highest output setting. Many control panels also count the cell\'s running hours; the manual gives its expected life.'],
  ],
  related: ['/guides/salt-chlorinator-size/', '/pool-salt-calculator/', '/pool-stabilizer-calculator/', '/lsi-calculator/'],
};
