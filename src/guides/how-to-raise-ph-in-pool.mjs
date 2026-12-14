import { C, L, us } from '../parts.mjs';
import { table } from '../layout.mjs';

const w = (ph, ta) => ({ ph, ta, cya: 40, tds: 1000 });
const soda = (ph, ta) => C.sodaAshForPh(L(10000), w(ph, ta), 7.5);
const borax = (ph, ta) => C.boraxForPh(L(10000), w(ph, ta), 7.5);

export default {
  slug: 'how-to-raise-ph-in-pool',
  published: '2026-12-12',
  title: 'How to Raise pH in a Pool: Soda Ash, Borax or Air',
  description: 'Raise low pool pH with soda ash, borax or plain aeration: the amount for your pool, what each does to alkalinity, and which to pick.',
  h1: 'How to raise pH in a pool',
  card: 'Soda ash, borax or aeration, and what each does to alkalinity',
  lede: 'There are three ways up: soda ash, borax, or simply moving air through the water. Which is right depends on your total alkalinity, because each one moves it differently. Enter your numbers for the dose.',
  tool: 'ph',
  buy: [['Soda ash', 'soda ash pool ph increaser']],
  body: () => `<h2>Pick the method by your alkalinity</h2>
${table(['Your readings', 'Use', 'Why'], [
    ['pH low, alkalinity low (under 60)', '<a href="/guides/how-to-raise-alkalinity-in-pool/">Baking soda</a> first', 'It fixes alkalinity and nudges pH up. Test pH again before adding anything else'],
    ['pH low, alkalinity 60 to 100', 'Soda ash', 'Raises pH quickly; alkalinity rises with it'],
    ['pH low, alkalinity near the top of the range', 'Borax, or aeration', 'Borax raises alkalinity about half as much as soda ash; aeration does not raise it at all'],
    ['pH a little low (7.1 to 7.2), any alkalinity', 'Aeration', 'Free, and it cannot overshoot by much'],
  ], 'Alkalinity range used here: 60 to 120 ppm.', 'txt')}
<h2>Soda ash and borax side by side</h2>
${table(['Start', 'Soda ash', 'Alkalinity after', 'Borax', 'Alkalinity after'], [[7.0, 60], [7.0, 80], [7.0, 100], [7.2, 60], [7.2, 80], [7.2, 100]].map(([ph, ta]) => {
    const s = soda(ph, ta), b = borax(ph, ta);
    return [`pH ${ph.toFixed(1)}, alkalinity ${ta}`, us({ g: s.g }), `${s.taAfter} ppm`, us({ g: b.g }), `${b.taAfter} ppm`];
  }), 'To reach pH 7.5, per 10,000 gallons, with 40 ppm stabiliser. Worked out by the same buffer model as the calculator above.')}
<p>Two things the chart shows. Borax takes about twice the weight of soda ash for the same pH rise, because a borax molecule is heavy and part of it goes into the borate buffer. And borax leaves alkalinity lower, which is the point of using it when alkalinity is already high enough.</p>
<h2>Steps for soda ash</h2>
<ol class="list"><li><b>Test pH and total alkalinity.</b></li>
<li><b>Work out the dose</b> with the calculator above.</li>
<li><b>Add half of it.</b> Pre-dissolve it in a bucket of pool water, then pour it in front of a return jet with the pump running.</li>
<li><b>Wait an hour, then test again.</b> pH keeps creeping up for a while after soda ash as the water gives off carbon dioxide, so the full dose often overshoots.</li>
<li><b>Add the rest only if pH is still under 7.4.</b> Add calcium chloride on a different day: soda ash and calcium together can cloud the water.</li></ol>
<h2>Aeration: raising pH without any chemical</h2>
<p>Low-pH water holds extra carbon dioxide. Breaking the surface lets it escape, and pH rises while alkalinity stays exactly where it is. Point the return jets upward so they ripple the surface, run a waterfall, fountain or spa spillover, or add an air bubbler. It is slower than soda ash (hours to a couple of days), but it cannot add anything you did not want.</p>
<h2>Why pH keeps falling</h2>
<ul class="list"><li><b>Chlorine tablets.</b> Trichlor is strongly acidic and pulls pH and alkalinity down all season.</li>
<li><b>Too much acid</b> from an earlier correction, or acid added for alkalinity without aerating afterwards.</li>
<li><b>Low alkalinity.</b> Under 60 ppm there is little buffer, so pH drops with every rain and every tablet.</li>
<li><b>Rain</b>, which is slightly acidic, and refills with soft water.</li></ul>`,
  faq: [
    ['Can I use baking soda to raise pH?', 'Only a little. Baking soda is mostly an alkalinity raiser: it pulls pH toward about 8.3 but slowly and gently. If alkalinity is fine and pH is low, soda ash or aeration does the job with far less product.'],
    ['How long after adding soda ash can I swim?', 'Once it has dissolved and mixed, about 30 minutes to an hour with the pump running. Test pH first if you added a large dose.'],
    ['Why did my pool go cloudy after adding soda ash?', 'Soda ash raises pH fast near where it lands, and with enough calcium in the water some of it drops out as fine chalk. Dissolve it first, add it slowly in front of a jet, and do not add it on the same day as calcium chloride. The haze usually filters out in a day.'],
  ],
  related: ['/pool-ph-calculator/', '/guides/how-to-lower-ph-in-pool/', '/guides/how-to-raise-alkalinity-in-pool/'],
};
