import { C, L, acid, dryAcid, us } from '../parts.mjs';
import { table } from '../layout.mjs';

const water = (ta) => ({ ta, cya: 40, tds: 1000 });
const rounds = (ta, target = 100, a = acid) => C.alkalinityRounds(L(10000), water(ta), target, a);
const total = (rs) => rs.reduce((s, r) => s + (r.amount.ml ?? r.amount.g), 0);

export default {
  slug: 'how-to-lower-alkalinity-in-pool',
  published: '2026-12-12',
  title: 'How to Lower Alkalinity in a Pool Without Crashing pH',
  description: 'Lower high pool alkalinity with acid and aeration in rounds: how much acid each round takes, how many rounds you need, and when to leave it alone.',
  h1: 'How to lower alkalinity in a pool',
  card: 'Acid and aeration in rounds, with the amount for each round',
  lede: 'Acid is the only thing that lowers alkalinity, and it lowers pH at the same time. So you do it in rounds: acid to bring pH down, air to bring pH back up, repeat. Enter your numbers for the total acid; the chart below shows how it splits into rounds.',
  tool: 'alkalinity',
  buy: [['Muriatic acid', 'muriatic acid pool']],
  body: () => {
    const r = rounds(160);
    return `<h2>First: do you need to?</h2>
<p>Alkalinity up to 120 ppm is fine. Between 120 and about 180, lower it only if pH keeps climbing and you are adding acid every few days to hold it. If pH stays put week to week, high alkalinity is doing no harm. Above about 180 it tends to cloud the water and push pH up fast, so bring it down.</p>
<h2>The method, in rounds</h2>
<ol class="list"><li><b>Test pH and alkalinity.</b></li>
<li><b>Add acid to bring pH down to 7.2.</b> Use the <a href="/pool-ph-calculator/">pH calculator</a> for the amount, or the round chart below. Pour it slowly in front of a return jet with the pump running.</li>
<li><b>Aerate.</b> Point the return jets up so they break the surface, run a waterfall or fountain, or add an air bubbler. This drives off carbon dioxide, which raises pH and leaves alkalinity where it is.</li>
<li><b>When pH is back near 7.6, test alkalinity and repeat.</b> Each round takes alkalinity down a step.</li>
<li><b>Stop at about 90 to 100 ppm</b> (70 to 80 if pH still drifts up from water features or a salt cell).</li></ol>
<h2>Round by round: 160 down to 100 ppm</h2>
${table(['Round', 'Alkalinity', 'Muriatic acid 31.45%', 'pH after the acid'], r.map((x, i) => [`${i + 1}`, `${x.taBefore} → ${x.taAfter} ppm`, us(x.amount), `${x.phAfter.toFixed(1)}`]), `Per 10,000 gallons with 40 ppm stabiliser. Each round starts at pH 7.6 and ends at 7.2; the last one stops at the target. Total: ${us({ ml: total(r) })} of acid, the same as a single dose would use.`)}
<p>Two things worth knowing. The rounds do not save acid: the total is exactly what one big dose would take. What they save is your plaster and metal, because one big dose would take pH to about ${C.phAfterAcid({ ph: 7.6, ta: 160, cya: 40, tds: 1000 }, 60)}. And each round takes off a little less than the one before, because lower alkalinity buffers less, so the last few points are the slowest.</p>
<h2>How many rounds from where you are</h2>
${table(['Alkalinity now', 'Rounds to 100 ppm', 'Total muriatic acid', 'Total dry acid'], [130, 140, 160, 180, 220].map((ta) => { const m = rounds(ta), d = rounds(ta, 100, dryAcid); return [`${ta} ppm`, `${m.length}`, us({ ml: total(m) }), us({ g: total(d) })]; }), 'Per 10,000 gallons. Scale the amounts to your volume; the number of rounds stays the same.')}
<h2>Making the aeration step faster</h2>
<ul class="list"><li>Turn the return jets so they point up and ripple the surface hard.</li><li>Run water features and spa spillovers all day.</li><li>An inexpensive air compressor with a weighted hose on the floor of the pool works well.</li><li>Wind and swimmers splashing help; a solar cover stops it.</li></ul>`;
  },
  faq: [
    ['Can I lower alkalinity without lowering pH?', 'Not in one step. Acid always lowers both. The trick is the second half of each round: aeration raises pH back up without touching alkalinity, so over several rounds alkalinity falls while pH ends where it started.'],
    ['How long does it take to lower pool alkalinity?', 'Each round takes as long as aeration takes to bring pH from 7.2 back to about 7.6: from several hours with strong aeration to a couple of days with little. Bringing 160 ppm down to 100 is usually a week or so of rounds.'],
    ['Does muriatic acid or dry acid work better?', `Both remove the same alkalinity per unit of acid. Per 10,000 gallons, 10 ppm takes ${us(C.acidForAlkalinity(L(10000), 10, acid))} of 31.45% muriatic acid or ${us(C.acidForAlkalinity(L(10000), 10, dryAcid))} of dry acid. Muriatic is cheaper and leaves nothing behind; dry acid adds sulfate, which builds up over many doses.`],
  ],
  related: ['/pool-alkalinity-calculator/', '/guides/how-to-lower-ph-in-pool/', '/pool-ph-calculator/'],
};
