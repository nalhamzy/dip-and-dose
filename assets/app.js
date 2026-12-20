// The calculators. One script for every page: each <div data-tool="..."> gets its form.
// All maths lives in chem.js (the same file the build uses for the charts). Nothing is sent
// anywhere: the pool and the test log are kept in this browser only (localStorage).
import * as C from './chem.js';

const store = {
  get(k, d) { try { const v = JSON.parse(localStorage.getItem(k)); return v ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode */ } },
};
/** First visit: start in litres where pools are sold in litres (by browser region, or an Australian or New Zealand clock). */
const startMetric = () => {
  try {
    if (/^(Australia\/|Pacific\/Auckland)/.test(Intl.DateTimeFormat().resolvedOptions().timeZone)) return true;
    const region = new Intl.Locale(navigator.language).region;
    return !!region && !['US', 'CA', 'PR', 'GU', 'VI', 'LR', 'MM'].includes(region);
  } catch { return false; }
};
const pool = { gallons: '', sanitizer: 'chlorine', surface: 'plaster', metric: startMetric(), ...store.get('dd.pool', {}) };
const savePool = () => store.set('dd.pool', pool);

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const num = (v) => (v === '' || v == null ? NaN : Number(String(v).replace(/,/g, '')));
const ok = (v) => Number.isFinite(v);
const M = () => pool.metric;
const amt = (a) => C.fmtAmount(a, M());
const volUnit = () => (M() ? 'litres' : 'gallons');
const showVol = (gal) => (ok(gal) && gal > 0 ? String(Math.round(M() ? C.galToL(gal) : gal)) : '');
const readVol = (v) => (M() ? C.lToGal(num(v)) : num(v));
/** A limit of so many pounds per 10,000 gallons, in the units on screen. */
const perTenK = (lb) => (M() ? `${C.fmtWeight((lb * C.G_PER_LB * 10000) / C.galToL(10000), true)} per 10,000 litres` : `${lb} lb per 10,000 gallons`);
const volWords = (gal) => (M() ? `${C.fmtInt(C.galToL(gal))} L` : `${C.fmtInt(gal)} gal`);
const tempUnit = () => (M() ? '°C' : '°F');
const readTempF = (v) => (M() ? C.cToF(num(v)) : num(v));

// ------------------------------------------------------------ form pieces

/** f: { id, label, unit, value, step, min, max, ph (placeholder), type: 'select', options: [[value, label]] } */
function field(f) {
  const lab = `<label for="${f.id}">${esc(f.label)}${f.unit ? ` <span class="u">(${esc(f.unit)})</span>` : ''}</label>`;
  if (f.type === 'select') {
    return `<div class="f">${lab}<select id="${f.id}">${f.options.map(([v, l]) => `<option value="${esc(v)}"${String(v) === String(f.value) ? ' selected' : ''}>${esc(l)}</option>`).join('')}</select></div>`;
  }
  return `<div class="f">${lab}<input id="${f.id}" inputmode="decimal" autocomplete="off" value="${esc(f.value ?? '')}"${f.ph ? ` placeholder="${esc(f.ph)}"` : ''}></div>`;
}
const volField = (id) => ({ id, label: 'Pool volume', unit: volUnit(), value: showVol(pool.gallons), ph: M() ? 'e.g. 57000' : 'e.g. 15000' });
const unitToggle = () => `<div class="seg noprint" role="group" aria-label="Units"><button type="button" data-units="us" aria-pressed="${!M()}">US</button><button type="button" data-units="metric" aria-pressed="${M()}">Metric</button></div>`;
const volHelp = () => '<p class="small muted" style="margin:8px 0 0">Not sure of the volume? <a href="/pool-volume-calculator/">Work it out from the size</a>. It is saved for every calculator here.</p>';

function optionList(opts, gal) {
  return `<ul class="opts">${opts.map((o) => {
    if (o.drain != null) {
      const pct = Math.round(o.drain * 100);
      return `<li><b>${pct}%</b><span class="n2">${esc(o.name)}: about ${volWords(gal * o.drain)}</span>${o.note ? `<small>${esc(o.note)}</small>` : ''}</li>`;
    }
    const bits = [];
    if (o.bags && !M()) bits.push(`${(o.amount.g / C.G_PER_LB / 40).toFixed(1)} bags of 40 lb`);
    if (o.amount.ml != null && !M()) { const c = C.cupsHint(o.amount.ml); if (c) bits.push(c); }
    if (o.note) bits.push(o.note);
    return `<li><b>${amt(o.amount)}</b><span class="n2">${esc(o.name)}</span>${bits.length ? `<small>${esc(bits.join(' · '))}</small>` : ''}</li>`;
  }).join('')}</ul>`;
}

/** Mount a simple calculator: def = { title, fields(): [], compute(v, el): html }. Re-renders on unit change. */
function mount(el, def) {
  const draw = (keep = {}) => {
    const fields = def.fields();
    el.innerHTML = `<div class="row" style="margin:0 0 8px;justify-content:space-between"><h2>${esc(def.title)}</h2>${def.metricOnly ? '' : unitToggle()}</div>
<div class="fields">${fields.map((f) => field({ ...f, value: keep[f.id] ?? f.value })).join('')}</div>${def.noVolHelp ? '' : volHelp()}
<div class="res" aria-live="polite"></div>`;
    const read = () => Object.fromEntries(fields.map((f) => [f.id, el.querySelector(`#${f.id}`).value]));
    const run = () => {
      const v = read();
      if (v.vol !== undefined) { const g = readVol(v.vol); if (ok(g) && g > 0) { pool.gallons = Math.round(g); savePool(); } }
      el.querySelector('.res').innerHTML = def.compute(v, el) || '<p class="muted">Fill in the boxes above and the answer appears here.</p>';
    };
    el.oninput = run; el.onchange = run;
    el.querySelectorAll('[data-units]').forEach((b) => { b.onclick = () => { const v = read(); delete v.vol; pool.metric = b.dataset.units === 'metric'; savePool(); draw(def.keepOnUnits ? {} : v); }; });
    run();
  };
  draw();
}

const need = (...vals) => vals.every((v) => ok(v));
const headline = (big, sub) => `<p class="big">${big}</p>${sub ? `<p class="sub">${sub}</p>` : ''}`;

// ------------------------------------------------------------ the single calculators

const TOOLS = {
  volume(el) {
    const dims = { rectangle: ['length', 'width'], round: ['diameter'], oval: ['length', 'width'], kidney: ['length', 'width', 'width2'], lshape: ['length', 'width', 'length2', 'width2'] };
    const labels = {
      rectangle: { length: 'Length', width: 'Width' }, round: { diameter: 'Diameter' }, oval: { length: 'Length (longest)', width: 'Width (widest)' },
      kidney: { length: 'Length', width: 'Width at the wide end', width2: 'Width at the narrow end' },
      lshape: { length: 'Main part length', width: 'Main part width', length2: 'Leg length', width2: 'Leg width' },
    };
    let shape = store.get('dd.shape', 'rectangle');
    const draw = (keep = {}) => {
      const u = M() ? 'm' : 'ft';
      const fs = [
        { id: 'shape', label: 'Shape', type: 'select', value: shape, options: [['rectangle', 'Rectangle'], ['round', 'Round'], ['oval', 'Oval'], ['kidney', 'Kidney'], ['lshape', 'L-shape']] },
        ...dims[shape].map((d) => ({ id: d, label: labels[shape][d], unit: u, value: keep[d] })),
        { id: 'shallow', label: 'Water depth, shallow end', unit: u, value: keep.shallow },
        { id: 'deep', label: 'Water depth, deep end', unit: u, value: keep.deep, ph: 'blank if flat' },
      ];
      el.innerHTML = `<div class="row" style="margin:0 0 8px;justify-content:space-between"><h2>Pool volume calculator</h2>${unitToggle()}</div>
<div class="fields">${fs.map(field).join('')}</div>
<p class="small muted" style="margin:8px 0 0">Use the depth of the water, not the wall. On an above-ground pool the water usually sits about ${M() ? '15 cm' : '6 inches'} below the top of the wall.</p>
<div class="res" aria-live="polite"></div>`;
      const read = () => Object.fromEntries(fs.map((f) => [f.id, el.querySelector(`#${f.id}`).value]));
      const run = () => {
        const v = read();
        if (v.shape !== shape) { shape = v.shape; store.set('dd.shape', shape); draw(v); return; }
        const k = M() ? 3.28084 : 1;
        const s = { shape };
        for (const d of [...dims[shape], 'shallow']) s[d] = num(v[d]) * k;
        s.deep = v.deep === '' ? null : num(v.deep) * k;
        const res = el.querySelector('.res');
        if (!need(...dims[shape].map((d) => s[d]), s.shallow) || (s.deep !== null && !ok(s.deep))) { res.innerHTML = '<p class="muted">Enter the size and the water depth.</p>'; return; }
        if (!M() && Math.max(s.shallow, s.deep || 0) >= 20) { const d = Math.max(s.shallow, s.deep || 0); res.innerHTML = `<p class="warn">Enter the depth in feet. If you measured ${d} inches, that is <b>${(d / 12).toFixed(2)}</b> feet.</p>`; return; }
        const gal = C.volumeGallons(s), area = C.surfaceSqFt(s);
        if (!(gal > 0)) { res.innerHTML = '<p class="muted">Enter the size and the water depth.</p>'; return; }
        res.innerHTML = `${headline(M() ? `${C.fmtInt(C.galToL(gal))} litres` : `${C.fmtInt(gal)} gallons`, `${M() ? `${C.fmtInt(gal)} US gallons` : `${C.fmtInt(C.galToL(gal))} litres`} · water surface ${C.fmtInt(M() ? area / 10.7639 : area)} ${M() ? 'm²' : 'sq ft'}`)}
<div class="row"><button type="button" class="btn p" id="use">Save as my pool</button><span class="small muted" id="saved"></span></div>`;
        res.querySelector('#use').onclick = () => { pool.gallons = Math.round(gal); pool.sqft = Math.round(area); savePool(); res.querySelector('#saved').innerHTML = 'Saved. <a href="/">Now turn a water test into doses</a>.'; };
      };
      el.oninput = run; el.onchange = run;
      el.querySelectorAll('[data-units]').forEach((b) => { b.onclick = () => { pool.metric = b.dataset.units === 'metric'; savePool(); draw(); }; });
      run();
    };
    draw();
  },

  salt(el) {
    mount(el, {
      title: 'Pool salt calculator',
      fields: () => [volField('vol'), { id: 'now', label: 'Salt now', unit: 'ppm', ph: '0 for a new pool' }, { id: 'to', label: 'Target (see your cell manual)', unit: 'ppm', value: pool.saltTarget || 3200 }],
      compute(v) {
        const gal = readVol(v.vol), now = num(v.now), to = num(v.to);
        if (!need(gal, now, to) || gal <= 0) return '';
        const L = C.galToL(gal);
        if (now > to) {
          const share = C.drainShare(now, to);
          return now - to <= 400
            ? headline('No salt needed', `You are ${C.fmtInt(now - to)} ppm over the target, which most salt cells accept. Rain and backwashing will bring it down.`)
            : headline(`Replace ${Math.round(share * 100)}% of the water`, `About ${volWords(gal * share)}. Salt only leaves the pool with the water (splash-out, backwash, draining), never by evaporation.`);
        }
        if (now === to) return headline('No salt needed', 'You are on target.');
        const g = C.saltDose(L, to - now);
        return `${headline(`${C.fmtWeight(g, M())} of salt`, `${M() ? `${(g / 1000 / 20).toFixed(1)} bags of 20 kg` : `${(g / C.G_PER_LB / 40).toFixed(1)} bags of 40 lb`} · takes ${volWords(gal)} from ${C.fmtInt(now)} to ${C.fmtInt(to)} ppm`)}
<p class="note">Add about three quarters, brush it around until it dissolves, run the pump for 24 hours and test again before adding the rest. It is easy to add salt and hard to take it out.</p>`;
      },
    });
  },

  chlorine(el) {
    mount(el, {
      title: 'Pool chlorine calculator',
      fields: () => [volField('vol'), { id: 'now', label: 'Free chlorine now', unit: 'ppm' }, { id: 'cya', label: 'Stabiliser (CYA)', unit: 'ppm', ph: 'optional' }, { id: 'to', label: 'Target', unit: 'ppm', ph: 'we suggest one' }],
      compute(v, root) {
        const gal = readVol(v.vol), now = num(v.now), cya = ok(num(v.cya)) ? num(v.cya) : 0;
        if (!need(gal, now) || gal <= 0) return '';
        const T = C.targets(pool, cya).fc;
        const toBox = root.querySelector('#to');
        if (toBox.value === '') toBox.placeholder = `suggested: ${T.aim}`;
        const to = ok(num(v.to)) ? num(v.to) : T.aim;
        if (now >= to) return headline('No chlorine needed', `You are at or above ${to} ppm.${cya ? ` With stabiliser at ${cya} ppm, do not let it fall under ${T.min} ppm.` : ''}`);
        const opts = C.options('fc', { dir: 'raise', from: now, to }, C.galToL(gal));
        return `${headline(`Raise free chlorine by ${+(to - now).toFixed(1)} ppm`, `From ${now} to ${to} ppm in ${volWords(gal)}. Add one of these:`)}${optionList(opts, gal)}
<p class="note">${cya ? `With stabiliser at ${cya} ppm, keep free chlorine at ${T.min} ppm or more. ` : ''}Add chlorine in the evening so the sun does not burn it off before it works.</p>`;
      },
    });
  },

  /** The Australian page: litres, mg/L and the strength as the label prints it. */
  chlorineAu(el) {
    pool.metric = true;
    let last = 'liquid';
    mount(el, {
      title: 'Chlorine dose in litres, mL and grams',
      metricOnly: true,
      fields: () => [
        { ...volField('vol'), ph: 'e.g. 50000' },
        { id: 'prod', label: 'Chlorine type', type: 'select', value: 'liquid', options: C.AU_PRODUCTS.map((p) => [p.id, p.name]) },
        { id: 'str', label: 'Available chlorine on the label', unit: 'g/L', value: 125 },
        { id: 'now', label: 'Free chlorine now', unit: 'mg/L' },
        { id: 'cya', label: 'Stabiliser', unit: 'mg/L', ph: '0 if none' },
        { id: 'warm', label: 'Water temperature', type: 'select', value: 'warm', options: [['warm', 'Above 26 °C'], ['cool', '26 °C or below']] },
        { id: 'to', label: 'Target', unit: 'mg/L', ph: 'we suggest one' },
      ],
      compute(v, root) {
        const p = C.AU_PRODUCTS.find((x) => x.id === v.prod);
        if (p.id !== last) { last = p.id; v.str = String(p.strength); root.querySelector('#str').value = v.str; root.querySelector('label[for=str] .u').textContent = `(${p.unit})`; }
        const gal = readVol(v.vol), now = num(v.now), cya = ok(num(v.cya)) ? num(v.cya) : 0;
        const T = C.targetsAu(cya, v.warm === 'warm');
        root.querySelector('#to').placeholder = `suggested: ${T.aim}`;
        if (!need(gal, now, num(v.str)) || gal <= 0) return '';
        const str = C.labelStrength(num(v.str), p.form);
        if (str < (p.form === 'liquid' ? 30 : 300) || str > (p.form === 'liquid' ? 200 : 900)) return `<p class="warn">Check the strength. Home pool labels for this type say ${p.min} to ${p.max} ${p.unit} of available chlorine.</p>`;
        const to = ok(num(v.to)) ? num(v.to) : T.aim;
        const floor = `Keep free chlorine at ${T.min} mg/L or more${cya ? ` with stabiliser at ${cya} mg/L` : ''}${v.warm === 'warm' ? ' in water above 26 °C' : ''}.`;
        if (now >= to) return headline('No chlorine needed', `You are at or above ${to} mg/L. ${floor}`);
        const L = C.galToL(gal), rise = to - now;
        const line = (x, s) => { const d = C.chlorineDose(L, rise, C.fromLabel(x, s)); return { name: `${x.name}, ${C.fmtInt(s)} ${x.unit}`, amount: x.form === 'liquid' ? { ml: d.ml } : { g: d.g }, note: d.cya >= 0.5 ? `also adds ${Math.round(d.cya)} mg/L of stabiliser` : d.ch >= 0.5 ? `also adds ${Math.round(d.ch)} mg/L of calcium` : '' }; };
        const mine = line(p, str);
        return `${headline(`${amt(mine.amount)} of ${p.name.toLowerCase()}`, `Takes ${volWords(gal)} from ${now} to ${to} mg/L, at ${C.fmtInt(str)} ${p.unit}${mine.note ? `; ${mine.note}` : ''}.`)}
<h3>Or use one of these instead</h3>${optionList(C.AU_PRODUCTS.filter((x) => x.id !== p.id).map((x) => line(x, x.strength)), gal)}
<p class="note">${floor} Add it in the evening with the pump running, then test again.${to > 10 ? ' Wait until it is back to 10 mg/L or less before anyone swims.' : ''}</p>`;
      },
    });
  },

  shock(el) {
    mount(el, {
      title: 'Pool shock calculator',
      fields: () => [volField('vol'), { id: 'now', label: 'Free chlorine now', unit: 'ppm' }, { id: 'cya', label: 'Stabiliser (CYA)', unit: 'ppm', ph: '0 if none' }, { id: 'cc', label: 'Combined chlorine', unit: 'ppm', ph: 'optional' }],
      compute(v) {
        const gal = readVol(v.vol), now = num(v.now), cya = ok(num(v.cya)) ? num(v.cya) : 0, cc = num(v.cc);
        if (!need(gal, now) || gal <= 0) return '';
        const level = C.shockLevel(cya);
        const why = cya > 25 ? `40% of your ${cya} ppm stabiliser` : 'the standard shock level';
        if (now >= level) return headline(`Already at shock level (${level} ppm)`, 'Hold it there, brush, and run the pump until the water clears and combined chlorine is 0.4 or less.');
        const opts = C.options('fc', { dir: 'raise', from: now, to: level }, C.galToL(gal)).filter((o) => o.id !== 'trichlor-90');
        return `${headline(`Shock to ${level} ppm`, `That is ${why}. Raise free chlorine by ${+(level - now).toFixed(1)} ppm in ${volWords(gal)} with one of these:`)}${optionList(opts, gal)}
<p class="note">${ok(cc) && cc > 0.4 ? `Combined chlorine of ${cc} ppm is the reason to shock. ` : ''}Shock at dusk with the pump running. Test again in the morning and top back up to ${level} ppm until the water is clear and chlorine holds overnight.${cya >= 70 ? ' At this stabiliser level shocking takes a lot of chlorine; replacing some water first is often cheaper.' : ''}</p>`;
      },
    });
  },

  ph(el) {
    mount(el, {
      title: 'Pool pH calculator',
      fields: () => [volField('vol'), { id: 'now', label: 'pH now' }, { id: 'to', label: 'Target pH', value: 7.5 }, { id: 'ta', label: 'Total alkalinity', unit: 'ppm', ph: '100 if unknown' }, { id: 'cya', label: 'Stabiliser (CYA)', unit: 'ppm', ph: 'optional' }],
      compute(v) {
        const gal = readVol(v.vol), now = num(v.now), to = num(v.to);
        if (!need(gal, now, to) || gal <= 0) return '';
        if (now < 6 || now > 9 || to < 6.8 || to > 8.2) return '<p class="muted">Enter a pH between 6 and 9, and a target between 6.8 and 8.2.</p>';
        const ta = ok(num(v.ta)) ? num(v.ta) : 100, cya = ok(num(v.cya)) ? num(v.cya) : 0;
        if (Math.abs(now - to) < 0.05) return headline('No change needed', 'You are on target.');
        const dir = now > to ? 'lower' : 'raise';
        const opts = C.options('ph', { dir, from: now, to }, C.galToL(gal), { ta, cya, tds: pool.sanitizer === 'salt' ? 3700 : 1000 });
        return `${headline(`${dir === 'lower' ? 'Lower' : 'Raise'} pH from ${now} to ${to}`, `In ${volWords(gal)} with alkalinity at ${ta} ppm${ok(num(v.ta)) ? '' : ' (assumed)'}. Add one of these:`)}${optionList(opts, gal)}
<p class="note">pH is the one reading that does not move in a straight line, so treat this as a close estimate. ${dir === 'lower' ? 'Add two thirds, let the pump run for an hour, test, then add the rest if you still need it. Pour acid slowly in front of a return jet, away from the skimmer.' : 'Add half, let the pump run for an hour and test again: pH keeps drifting up for a while as the water gives off carbon dioxide, so the full amount is often more than you need. If your alkalinity is also low, fix that first: it may bring pH up on its own.'}</p>`;
      },
    });
  },

  alkalinity(el) {
    mount(el, {
      title: 'Pool alkalinity calculator',
      fields: () => [volField('vol'), { id: 'now', label: 'Total alkalinity now', unit: 'ppm' }, { id: 'to', label: 'Target', unit: 'ppm', value: 80 }, { id: 'ph', label: 'pH now', ph: 'optional' }],
      compute(v) {
        const gal = readVol(v.vol), now = num(v.now), to = num(v.to), ph = num(v.ph);
        if (!need(gal, now, to) || gal <= 0) return '';
        if (now === to) return headline('No change needed', 'You are on target.');
        const dir = now > to ? 'lower' : 'raise';
        const opts = C.options('ta', { dir, from: now, to }, C.galToL(gal));
        const note = dir === 'raise'
          ? `Sprinkle it across the deep end with the pump running. Baking soda also lifts pH slightly. Add up to about ${perTenK(2)} at a time, wait a few hours and retest.`
          : `Acid lowers pH along with alkalinity.${ok(ph) ? ` This full dose would take pH from ${ph} to about ${C.phAfterAcid({ ph, ta: now, tds: 1000 }, now - to).toFixed(1)}.` : ''} So do it in steps: lower pH to about 7.2 with part of the acid, then run a fountain, waterfall or upward-pointing jets until pH climbs back to 7.6, and repeat. The bubbling raises pH without raising alkalinity.`;
        return `${headline(`${dir === 'lower' ? 'Lower' : 'Raise'} alkalinity by ${C.fmtInt(Math.abs(now - to))} ppm`, `From ${now} to ${to} ppm in ${volWords(gal)}. Add${opts.length > 1 ? ' one of these' : ''}:`)}${optionList(opts, gal)}<p class="note">${note}</p>`;
      },
    });
  },

  stabilizer(el) {
    mount(el, {
      title: 'Pool stabiliser (CYA) calculator',
      fields: () => [volField('vol'), { id: 'now', label: 'Stabiliser now', unit: 'ppm' }, { id: 'to', label: 'Target', unit: 'ppm', value: C.targets(pool).cya.aim }],
      compute(v) {
        const gal = readVol(v.vol), now = num(v.now), to = num(v.to);
        if (!need(gal, now, to) || gal <= 0) return '';
        if (now === to) return headline('No change needed', 'You are on target.');
        const dir = now > to ? 'lower' : 'raise';
        const opts = C.options('cya', { dir, from: now, to }, C.galToL(gal));
        if (dir === 'lower') return `${headline(`Replace ${Math.round(opts[0].drain * 100)}% of the water`, `About ${volWords(gal * opts[0].drain)}, to bring stabiliser from ${now} to ${to} ppm.`)}<p class="note">Stabiliser does not break down or evaporate, so water replacement is the only fix. Stop using tablets and dichlor until it is back in range: they add more with every dose.</p>`;
        return `${headline(`${amt(opts[0].amount)} of stabiliser`, `Raises cyanuric acid from ${now} to ${to} ppm in ${volWords(gal)}.`)}
<p class="note">Put the granules in a sock or skimmer basket in front of a return jet, and do not backwash for a week. It can take that long to dissolve and show on a test, so do not re-dose early.</p>`;
      },
    });
  },

  calcium(el) {
    mount(el, {
      title: 'Calcium hardness calculator',
      fields: () => [volField('vol'), { id: 'now', label: 'Calcium hardness now', unit: 'ppm' }, { id: 'to', label: 'Target', unit: 'ppm', value: C.targets(pool).ch.aim }, { id: 'fill', label: 'Hardness of your fill water', unit: 'ppm', ph: 'optional' }],
      compute(v) {
        const gal = readVol(v.vol), now = num(v.now), to = num(v.to), fill = ok(num(v.fill)) ? num(v.fill) : 0;
        if (!need(gal, now, to) || gal <= 0) return '';
        if (now === to) return headline('No change needed', 'You are on target.');
        if (now > to) {
          if (fill >= to) return headline('Your fill water is too hard to dilute with', `It has ${fill} ppm and you want ${to}. Manage it instead: keep pH near 7.2 to 7.4 and alkalinity near 60 to 70, and check the <a href="/lsi-calculator/">balance score</a>.`);
          const share = C.drainShare(now, to, fill);
          return `${headline(`Replace ${Math.round(share * 100)}% of the water`, `About ${volWords(gal * share)}, to bring calcium from ${now} to ${to} ppm${fill ? ` with ${fill} ppm fill water` : ''}.`)}<p class="note">Nothing you can pour in removes calcium. If draining is not practical, keep pH and alkalinity toward the low end so the calcium stays dissolved.</p>`;
        }
        const opts = C.options('ch', { dir: 'raise', from: now, to }, C.galToL(gal));
        return `${headline(`Raise calcium by ${C.fmtInt(to - now)} ppm`, `From ${now} to ${to} ppm in ${volWords(gal)}. Add one of these:`)}${optionList(opts, gal)}
<p class="note">Dissolve it in a bucket of pool water first (it gets hot) and pour it around the deep end. Add no more than about ${perTenK(10)} at once, and do not add it on the same day as baking soda or soda ash: together they cloud the water.</p>`;
      },
    });
  },

  lsi(el) {
    mount(el, {
      title: 'LSI calculator (water balance)',
      noVolHelp: true,
      fields: () => [{ id: 'ph', label: 'pH' }, { id: 'ta', label: 'Total alkalinity', unit: 'ppm' }, { id: 'ch', label: 'Calcium hardness', unit: 'ppm' }, { id: 'cya', label: 'Stabiliser (CYA)', unit: 'ppm', ph: '0 if none' },
        { id: 'temp', label: 'Water temperature', unit: tempUnit(), value: M() ? 27 : 80 }, { id: 'tds', label: 'Salt or TDS', unit: 'ppm', ph: '1000 if unknown' }],
      compute(v) {
        const w = { ph: num(v.ph), ta: num(v.ta), ch: num(v.ch), cya: ok(num(v.cya)) ? num(v.cya) : 0, tempF: readTempF(v.temp), tds: ok(num(v.tds)) && num(v.tds) > 0 ? num(v.tds) : 1000 };
        if (!need(w.ph, w.ta, w.ch, w.tempF)) return '';
        const x = C.lsi(w);
        if (Number.isNaN(x)) return '<p class="muted">With that much stabiliser there is almost no carbonate alkalinity left to measure. Raise alkalinity or check the readings.</p>';
        return lsiBlock(x, w);
      },
    });
  },

  pump(el) {
    mount(el, {
      title: 'Pool pump size calculator',
      fields: () => [volField('vol'), { id: 'hours', label: 'Turn the water over in', unit: 'hours', value: 8 }, { id: 'gpm', label: 'Your pump flow', unit: M() ? 'L/min' : 'GPM', ph: 'optional' }],
      compute(v) {
        const gal = readVol(v.vol), hours = num(v.hours), flow = num(v.gpm);
        if (!need(gal, hours) || gal <= 0 || hours <= 0) return '';
        const gpm = C.turnoverGpm(gal, hours);
        const show = (g) => (M() ? `${C.fmtInt(g * C.L_PER_GAL)} L/min` : `${C.fmtInt(g)} GPM`);
        let extra = '';
        if (ok(flow) && flow > 0) {
          const g = M() ? flow / C.L_PER_GAL : flow;
          const h = C.turnoverHours(gal, g);
          extra = `<p class="note">At ${show(g)} your pump turns the pool over in <b>${h.toFixed(1)} hours</b>, so running it ${Math.ceil(h)} hours a day gives one full turnover.</p>`;
        }
        return `${headline(`${show(gpm)}`, `The flow that moves all ${volWords(gal)} through the filter in ${hours} hours.`)}${extra}
<p class="note">Check that your filter is rated for at least this flow, and that the pipes can carry it: on the suction side, 1.5-inch pipe carries about 38 GPM and 2-inch about 63 GPM at a safe water speed.</p>`;
      },
    });
  },

  heater(el) {
    mount(el, {
      title: 'Pool heater size calculator',
      noVolHelp: true,
      fields: () => [{ id: 'area', label: 'Water surface', unit: M() ? 'm²' : 'sq ft', value: pool.sqft ? Math.round(M() ? pool.sqft / 10.7639 : pool.sqft) : '', ph: 'length × width' }, volField('vol'),
        { id: 'want', label: 'Water temperature you want', unit: tempUnit(), value: M() ? 28 : 82 }, { id: 'air', label: 'Average air temperature, coldest month you swim', unit: tempUnit(), value: M() ? 16 : 60 }, { id: 'have', label: 'Heater you are looking at', unit: 'BTU/hour', ph: 'optional' }],
      compute(v) {
        const area = M() ? num(v.area) * 10.7639 : num(v.area), gal = readVol(v.vol), rise = readTempF(v.want) - readTempF(v.air), have = num(v.have);
        if (!need(area, rise) || area <= 0) return '';
        if (rise <= 0) return headline('No heater needed', 'The air is already as warm as the water you want.');
        const h = C.heaterBtu({ sqft: area, gallons: ok(gal) ? gal : 0, riseF: rise, hours: 24 });
        const d = (f) => (M() ? `${(f * 5 / 9).toFixed(0)} °C` : `${Math.round(f)} °F`);
        let extra = '';
        if (ok(gal) && gal > 0) {
          const size = ok(have) && have > 0 ? have : h.hold;
          const hrs = (gal * 8.34 * rise) / size;
          extra = `<p class="note">A ${C.fmtInt(size)} BTU/hour heater needs about <b>${hrs < 48 ? `${Math.round(hrs)} hours` : `${(hrs / 24).toFixed(1)} days`}</b> to warm ${volWords(gal)} by ${d(rise)} from cold, before heat lost to the air. A cover cuts that loss by half or more.</p>`;
        }
        return `${headline(M() ? `${C.btuToKw(h.hold).toFixed(1)} kW (${C.fmtInt(h.hold)} BTU per hour)` : `${C.fmtInt(h.hold)} BTU per hour`, `To hold ${C.fmtInt(M() ? area / 10.7639 : area)} ${M() ? 'm²' : 'sq ft'} of water ${d(rise)} above the air${M() ? '' : ' (surface × rise × 12)'}. Round up to the next size sold.`)}${extra}
<p class="note">Heat pumps are rated at 80 °F air; they put out less on cool days, so for spring and autumn swimming pick a size above this number. Gas heaters give their full rating in any weather.</p>`;
      },
    });
  },
};

function lsiBlock(x, w) {
  const verdict = C.lsiVerdict(x);
  const pos = Math.max(0, Math.min(100, ((x + 1) / 2) * 100));
  let fix = '';
  if (verdict.key !== 'ok' && w) {
    // the pH that would bring the index to zero, as the quickest single change
    const phZero = Math.round((w.ph - x) * 10) / 10;
    fix = phZero >= 7.2 && phZero <= 7.8
      ? `<p class="note">Quickest fix: bring pH to about <b>${phZero}</b>, which puts the score near zero.</p>`
      : x < 0
        ? '<p class="note">pH alone cannot fix this within the safe 7.2 to 7.8 band. Raise calcium hardness or alkalinity (whichever is below its range) and score it again.</p>'
        : '<p class="note">pH alone cannot fix this within the safe 7.2 to 7.8 band. Lower alkalinity, or replace some water to cut calcium, and score it again.</p>';
  }
  return `<div class="meter" role="img" aria-label="Balance score ${x}"><i style="left:${pos}%"></i><span style="left:${pos}%">${x > 0 ? '+' : ''}${x.toFixed(2)}</span></div>
<p class="small muted" style="display:flex;justify-content:space-between;margin:0"><span>corrosive</span><span>balanced −0.3 to +0.3</span><span>scaling</span></p>
<p style="margin:10px 0 0"><b>${esc(verdict.label)}.</b></p>${fix}`;
}

// ------------------------------------------------------------ the planner (home page)

const READINGS = [
  ['fc', 'Free chlorine', 'ppm'], ['cc', 'Combined chlorine', 'ppm'], ['ph', 'pH', ''], ['ta', 'Total alkalinity', 'ppm'],
  ['ch', 'Calcium hardness', 'ppm'], ['cya', 'Stabiliser (CYA)', 'ppm'], ['salt', 'Salt', 'ppm'], ['temp', 'Water temperature', ''],
];
const STATUS = { low: 'Low', high: 'High', ok: 'OK', missing: 'Not tested' };
const lvl = (key, v) => (key === 'ph' ? Number(v).toFixed(1) : `${Number.isInteger(v) || v >= 100 ? C.fmtInt(v) : v.toFixed(1)} ppm`);
const fmtRange = (s) => (s.key === 'ph' ? `${s.range.min} to ${s.range.max}` : `${C.fmtInt(s.range.min)} to ${C.fmtInt(s.range.max)} ppm`);

function planner(el) {
  let test = store.get('dd.draft', {});
  // a shared link fills the form: /#g=15000&s=salt&u=vinyl&fc=1.5&ph=7.8...
  if (location.hash.length > 3) {
    const q = new URLSearchParams(location.hash.slice(1));
    if (q.get('g')) { pool.gallons = Math.round(num(q.get('g'))); pool.sanitizer = q.get('s') === 'salt' ? 'salt' : 'chlorine'; pool.surface = ['vinyl', 'fiberglass'].includes(q.get('u')) ? q.get('u') : 'plaster'; }
    test = {}; for (const [k] of READINGS) if (q.get(k)) test[k] = q.get(k);
    history.replaceState(null, '', location.pathname);
    savePool(); store.set('dd.draft', test);
  }
  // a plan link opened while this page is already showing
  window.addEventListener('hashchange', () => { if (location.hash.length > 3) location.reload(); });

  const draw = () => {
    el.innerHTML = `<div class="row" style="margin:0 0 4px;justify-content:space-between"><h2>Your pool</h2>${unitToggle()}</div>
<div class="fields">
${field(volField('vol'))}
${field({ id: 'sanitizer', label: 'Chlorine from', type: 'select', value: pool.sanitizer, options: [['chlorine', 'Liquid, tablets or shock'], ['salt', 'A salt cell']] })}
${field({ id: 'surface', label: 'Pool surface', type: 'select', value: pool.surface, options: [['plaster', 'Plaster / concrete / pebble'], ['vinyl', 'Vinyl liner'], ['fiberglass', 'Fiberglass']] })}
${pool.sanitizer === 'salt' ? field({ id: 'salttarget', label: 'Salt level your cell asks for', unit: 'ppm', value: pool.saltTarget || 3200 }) : ''}
</div>${volHelp()}
<h3>Today's test</h3>
<div class="fields">${READINGS.filter(([k]) => k !== 'salt' || pool.sanitizer === 'salt').map(([k, label, unit]) => field({ id: k, label, unit: k === 'temp' ? tempUnit() : unit, value: test[k] ?? '', ph: { cc: 'optional', temp: 'optional', ch: pool.surface === 'plaster' ? '' : 'optional' }[k] || '' })).join('')}</div>
<p class="small muted" style="margin:8px 0 0">Leave a box empty if you did not test it. Strips are fine for a quick check; a drop kit is far more accurate for chlorine and stabiliser.</p>
<div class="res" aria-live="polite"></div>`;
    const run = () => {
      const g = readVol(el.querySelector('#vol').value);
      const san = el.querySelector('#sanitizer').value, sur = el.querySelector('#surface').value;
      const redraw = san !== pool.sanitizer;
      pool.sanitizer = san; pool.surface = sur;
      const stBox = el.querySelector('#salttarget');
      if (stBox) { const st = num(stBox.value); pool.saltTarget = ok(st) && st >= 2000 && st <= 6000 ? Math.round(st) : 3200; }
      if (ok(g) && g > 0) pool.gallons = Math.round(g);
      savePool();
      for (const [k] of READINGS) { const box = el.querySelector(`#${k}`); if (box) test[k] = box.value; }
      store.set('dd.draft', test);
      if (redraw) { draw(); return; }
      render(g);
    };
    el.oninput = run; el.onchange = run;
    el.querySelectorAll('[data-units]').forEach((b) => { b.onclick = () => { pool.metric = b.dataset.units === 'metric'; savePool(); test.temp = ''; store.set('dd.draft', test); draw(); }; });
    render(readVol(el.querySelector('#vol').value));
  };

  const readings = () => {
    const t = {};
    for (const [k] of READINGS) { const x = num(test[k]); if (ok(x)) t[k === 'temp' ? 'tempF' : k] = k === 'temp' ? readTempF(test[k]) : x; }
    if (pool.sanitizer !== 'salt') delete t.salt;
    return t;
  };

  const render = (gal) => {
    const res = el.querySelector('.res');
    const t = readings();
    const tested = Object.keys(t).filter((k) => k !== 'tempF' && k !== 'cc');
    if (!(gal > 0)) { res.innerHTML = '<p class="muted">Enter your pool volume to get amounts.</p>'; return; }
    if (!tested.length) { res.innerHTML = '<p class="muted">Enter at least one test reading and your plan appears here.</p>'; return; }
    const bad = [['ph', 6, 9], ['fc', 0, 50], ['ta', 0, 600], ['ch', 0, 2000], ['cya', 0, 400], ['salt', 0, 12000]].find(([k, lo, hi]) => t[k] !== undefined && (t[k] < lo || t[k] > hi));
    if (bad) { res.innerHTML = `<p class="warn">That ${READINGS.find(([k]) => k === bad[0])[1].toLowerCase()} reading looks out of range for a pool test. Check the number.</p>`; return; }
    const p = C.plan(pool, t);
    const L = C.galToL(gal);
    const water = { ph: t.ph, ta: t.ta ?? 100, cya: t.cya || 0, tds: p.tds };
    const todo = p.steps.filter((s) => s.need);
    let n = 0;
    const cards = p.steps.filter((s) => s.status !== 'missing').map((s) => {
      const opts = C.options(s.key, s.need, L, water);
      const reading = lvl(s.key, s.reading);
      let action = '';
      if (s.need) {
        n += 1;
        const verb = s.need.dir === 'raise' ? 'Raise' : 'Lower';
        const goal = lvl(s.key, s.need.to);
        const how = opts.some((o) => o.drain != null) ? '' : opts.length > 1 ? ' Add one of these:' : ' Add:';
        action = `<p class="do">${s.shock ? `Shock: raise to ${goal}.` : `${verb} to ${goal}.`}${how}</p>${optionList(opts, gal)}`;
      }
      const chip = s.shock && s.need ? '<span class="chip low">Shock</span>' : `<span class="chip ${s.status}">${STATUS[s.status]}</span>`;
      return `<li class="step ${s.status}"><div class="sh">${s.need ? `<span class="muted">Step ${n}</span>` : ''}<b>${esc(s.name)}</b>${chip}</div>
<p class="rd">You: ${reading} · right for this pool: ${s.key === 'fc' ? `${s.range.min} ppm or more (aim for ${s.range.aim})` : fmtRange(s)}</p>${action}${s.notes.map((x) => `<p class="note">${esc(x)}</p>`).join('')}</li>`;
    }).join('');
    const missing = p.steps.filter((s) => s.status === 'missing').map((s) => s.name.toLowerCase());
    const head = todo.length
      ? headline(`${todo.length} thing${todo.length > 1 ? 's' : ''} to fix, in this order`, `For ${volWords(gal)}. Do one step, let the pump run, then test again before the next.`)
      : headline('Nothing to add today', 'Every reading you entered is in range.');
    const balance = Number.isNaN(p.lsi) ? '' : `<h3>Water balance (LSI)</h3>${lsiBlock(p.lsi, { ph: t.ph })}`;
    res.innerHTML = `${head}<ol class="steps">${cards}</ol>
${missing.length ? `<p class="small muted">Not tested: ${esc(missing.join(', '))}.</p>` : ''}${balance}
<div class="row noprint"><button type="button" class="btn p" id="save">Save this test</button><button type="button" class="btn" id="link">Copy link to this plan</button><button type="button" class="btn" id="print">Print</button><span class="small muted" id="said"></span></div>
<div class="safe"><b>Handle with care.</b> One chemical at a time, pump running. Never mix chemicals, and never mix different kinds of chlorine. Chemicals go into water, never water onto chemicals. The product label always wins.</div>
<div id="hist"></div>`;
    const said = res.querySelector('#said');
    res.querySelector('#save').onclick = () => {
      const log = store.get('dd.log', []);
      log.unshift({ d: new Date().toISOString().slice(0, 10), ...t });
      store.set('dd.log', log.slice(0, 120));
      said.textContent = 'Saved on this device.'; drawLog(res.querySelector('#hist'));
    };
    res.querySelector('#link').onclick = async () => {
      const q = new URLSearchParams({ g: String(Math.round(gal)), s: pool.sanitizer, u: pool.surface });
      for (const [k] of READINGS) if (test[k] !== undefined && test[k] !== '') q.set(k, test[k]);
      const url = `${location.origin}/#${q}`;
      try { await navigator.clipboard.writeText(url); said.textContent = 'Link copied.'; } catch { said.textContent = url; }
    };
    res.querySelector('#print').onclick = () => window.print();
    drawLog(res.querySelector('#hist'));
  };

  const drawLog = (box) => {
    const log = store.get('dd.log', []);
    if (!log.length) { box.innerHTML = ''; return; }
    const cols = [['fc', 'FC'], ['cc', 'CC'], ['ph', 'pH'], ['ta', 'TA'], ['ch', 'CH'], ['cya', 'CYA'], ['salt', 'Salt']].filter(([k]) => log.some((r) => r[k] !== undefined));
    box.innerHTML = `<h3>Your test log</h3><div class="tw"><table class="hist"><thead><tr><th>Date</th>${cols.map(([, l]) => `<th>${l}</th>`).join('')}<th></th></tr></thead><tbody>${log.slice(0, 30).map((r, i) => `<tr><th scope="row">${r.d}</th>${cols.map(([k]) => `<td>${r[k] ?? ''}</td>`).join('')}<td><button type="button" class="btn" style="min-height:0;padding:2px 8px" data-del="${i}" aria-label="Delete the test from ${r.d}">×</button></td></tr>`).join('')}</tbody></table></div><p class="cap">Kept only in this browser. Nothing is sent to us.</p>`;
    box.querySelectorAll('[data-del]').forEach((b) => { b.onclick = () => { const l = store.get('dd.log', []); l.splice(Number(b.dataset.del), 1); store.set('dd.log', l); drawLog(box); }; });
  };

  draw();
}

// ------------------------------------------------------------ start

for (const el of document.querySelectorAll('[data-tool]')) {
  const name = el.dataset.tool;
  if (name === 'planner') planner(el); else if (TOOLS[name]) TOOLS[name](el);
}
// outbound partner clicks: counted only if the owner has added analytics (gtag) to the page
document.addEventListener('click', (e) => {
  const a = e.target.closest?.('a[data-partner]');
  if (a && typeof window.gtag === 'function') window.gtag('event', 'partner_click', { partner: a.dataset.partner, page: location.pathname });
});
