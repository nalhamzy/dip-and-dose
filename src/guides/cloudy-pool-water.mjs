import { C } from '../parts.mjs';
import { table } from '../layout.mjs';

export default {
  slug: 'cloudy-pool-water',
  published: '2026-12-12',
  title: 'Cloudy Pool Water: Find the Cause From Your Test',
  description: 'Cloudy pool water has four common causes. Match your test readings to the cause, then fix it in the right order instead of guessing with clarifier.',
  h1: 'Cloudy pool water: how to find the cause and clear it',
  card: 'Match your test to the cause, then fix it',
  lede: 'Cloudy water is nearly always one of four things: too little chlorine, water that is out of balance, a filter that is not keeping up, or something you just added. Your test tells you which.',
  body: () => `<h2>Match your readings to the cause</h2>
${table(['What you see', 'Likely cause', 'Fix'], [
    ['Free chlorine below the floor for your stabiliser, or combined chlorine above 0.4 ppm', 'Algae or bacteria starting, even if the water is not green yet', `<a href="/pool-shock-calculator/">Shock</a> and hold the level until the water clears`],
    ['pH above 7.8 with high calcium or alkalinity; balance score above +0.3', 'Calcium coming out of solution as a fine white haze', `Lower pH to 7.2 to 7.4; check the <a href="/lsi-calculator/">balance score</a>`],
    ['Readings fine, pump pressure high, or pump runs only a few hours', 'Filter dirty, undersized or not running long enough', 'Clean or backwash the filter; run the pump longer'],
    ['Turned cloudy right after adding something', 'Cal-hypo shock, calcium chloride with soda ash or baking soda, or a big soda ash dose', 'Run the filter; it clears in a day. Add those products hours apart next time'],
    ['Stabiliser above about 90 ppm and chlorine never seems to hold', 'Chlorine too weak for the stabiliser level', `<a href="/pool-stabilizer-calculator/">Replace some water</a>, then shock`],
  ], '', 'txt')}
<p>Not sure which row you are in? Put all your readings into the <a href="/">dosing plan</a>. It checks chlorine against your stabiliser and scores the water balance at the same time.</p>
<h2>Clear it in this order</h2>
<ol class="list"><li><b>Test everything</b>: free and combined chlorine, pH, alkalinity, calcium, stabiliser.</li>
<li><b>Fix pH first</b> if it is above 7.8. Chlorine works better and calcium stays dissolved.</li>
<li><b>Bring chlorine up.</b> If free chlorine was under the floor or combined chlorine is over 0.4 ppm, raise it to shock level (${C.shockLevel(40)} ppm with stabiliser at 40) and keep it there.</li>
<li><b>Run the pump around the clock</b> until the water is clear. Cloudy water is dead algae and fine particles that only the filter can remove.</li>
<li><b>Clean the filter</b> when its pressure rises about 8 to 10 psi above its clean reading, or daily while clearing a bad cloud.</li>
<li><b>Brush and vacuum</b> what settles.</li></ol>
<h2>What about clarifier or flocculant?</h2>
<p>They help the filter catch fine particles, but they do not fix why the water went cloudy. Use them only after chlorine and balance are right and the cloud is still there. Clarifier works with the filter running. Flocculant sinks everything to the floor to be vacuumed to waste, which costs water and does not work with a cartridge filter.</p>`,
  faq: [
    ['Is it safe to swim in a cloudy pool?', 'No, if you cannot see the main drain at the deep end. A swimmer in trouble on the bottom cannot be seen, and cloudy water usually means chlorine is not doing its job. Wait until it clears.'],
    ['Why is my pool cloudy after shocking?', 'Two reasons. Cal-hypo shock clouds the water for a few hours, more so when pH and calcium are high. And shock kills algae that then has to be filtered out, which takes a day or two of running the pump.'],
    ['How long does it take to clear a cloudy pool?', 'One to three days with correct chlorine, a clean filter and the pump running all day and night. If it is not improving after two days, the filter is usually the weak link.'],
  ],
  related: ['/', '/pool-shock-calculator/', '/guides/green-pool-water/'],
};
