/* Programs people build themselves: the list, the editor, and the sheets for choosing and setting exercises.
   The rules (minutes, supersets, calendar, next weights) live in engine.js. */
window.Program = api => {
  const { S, E, L10n, main, $, esc, ico, thumb, seg, sheet, close, toast, raw, nm, nmLow, muscles, dt, one, profile, setP, learn, again, sep, KINDS, now, today } = api;
  const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], MAX = { days: 6, items: 14, sets: 10, reps: 50, programs: 20 };
  const clean = (t, n) => String(t).replace(/&/g, '+').replace(/'/g, '’').replace(/[<>"`{}\u2061\u2062]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n);
  const cap = s => s.replace(/\p{L}/u, c => c.toUpperCase()), Day = i => cap(day(i)), list = () => S.list('r'), day = i => raw(dt(E.addDays(E.monday(today()), i), { weekday: 'long' })), len = s => s === 0 ? 'Automatic' : `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  let bp = S.read(':bp', null), at = null, pick = null; // bp: the program being edited. at: [day, exercise] open in the sheet
  const keep = () => S.write(':bp', bp), D = i => bp.days.find(d => d.wd === i), sorted = () => bp.days.sort((a, b) => a.wd - b.wd);
  const head = (href, label, title) => `<div class="row" style="gap:12px"><a class="ib" href="${href}" aria-label="${label}" style="color:inherit">${ico('left')}</a><h1 tabindex="-1">${title}</h1></div>`;
  const redraw = () => { const y = scrollY; build(); scrollTo(0, y); };

  /* ---------- Which program is in use ---------- */
  function use(id) {
    const g = id && S.docs[id], p0 = S.copy(profile());
    setP(p => {
      if (g) { if (!p.prog) p.auto = { wd: p.wd }; p.prog = id; p.wd = E.order(g).map(d => d.wd); }
      else { delete p.prog; if (p.auto) p.wd = p.auto.wd; delete p.auto; }
      p.days = p.wd.length; p.progAt = p.blockStart = now(); p.moves = {};
    });
    return p0;
  }
  // After an edit the calendar follows the new days. Moved sessions of this week go back to their day.
  const sync = () => { const p = profile(), g = p && p.prog && S.docs[p.prog]; if (!g) return; const wd = E.order(g).map(d => d.wd); if (wd.join() !== p.wd.join()) setP(q => { q.wd = wd; q.days = wd.length; q.moves = {}; }); };
  const facts = g => { const d = E.built(g).days, m = d.length ? Math.round(d.reduce((a, x) => a + x.minutes, 0) / d.length) : 0; return `${one(d.length, 'day', 'days')} a week, about ${m} min each`; };

  function programs() {
    const p = profile(), g = E.using(p), L = list(), row = (id, name, sub, on) => `<div class="card prow ${on ? 'on' : ''}"><div class="g"><h2>${name}</h2><p class="lb" style="margin-top:4px">${sub}</p></div>${on ? `<span class="ev s">In use</span>` : ''}<div class="row wrap">${on ? '' : `<button class="b go sm" data-a="useprog" data-id="${id}">Use this one</button>`}${id ? `<button class="b sm" data-a="editprog" data-id="${id}">${ico('edit')}Edit</button>` : ''}</div></div>`;
    main.innerHTML = L10n.html(`<div class="in">${head('#train', 'Back to Train', 'Training program')}<p class="sub" style="margin-top:16px">Follow the plan Jimsoap makes for you, or build your own. Your next weights are worked out either way.</p>
      ${bp ? `<div class="card prow" style="margin-top:20px"><div class="g"><h2>Not saved yet</h2><p class="lb" style="margin-top:4px">${bp.name ? raw(esc(bp.name)) : 'New program'}</p></div><div class="row wrap"><a class="b go sm" href="#build">Continue</a><button class="b sm" data-a="dropbp">Discard</button></div></div>` : ''}
      <div class="col" style="margin-top:20px;gap:12px">${row('', 'Jimsoap plan', 'Made from your answers. It adapts to your goal and your progress.', !g)}${L.map(x => row(x.id, raw(esc(x.name)), facts(x), g && g.id === x.id)).join('')}</div>
      <button class="b full" data-a="newprog" style="margin-top:20px">${ico('plus')}Make my own program</button><button class="b full" data-a="code" style="margin-top:8px">I have a code</button>
      <section><h2>Ready-made programs</h2><p class="sub" style="margin-top:4px">Built from studies, for your equipment, your level and your time.</p><div class="list" style="margin-top:8px">${Proof.READY.map(r => `<button class="li" style="min-height:60px" data-a="ready" data-v="${r.id}"><span class="g"><b>${r.name}</b><br><span class="lb">${r.min ? `${r.days} days a week, ${r.min} min each` : `${r.days} days a week`}</span></span>${ico('right')}</button>`).join('')}</div></section></div>`);
  }
  const SPLITS = [['full', 'Full body', 3], ['ul', 'Upper and lower', 4, ['Upper', 'Lower', 'Upper', 'Lower']], ['ppl', 'Push, pull, legs', 3, ['Push', 'Pull', 'Legs']], ['ppl2', 'Push, pull, legs twice', 6]];
  function newProgram() {
    if (list().length >= MAX.programs) return toast('You can keep up to 20 programs. Delete one first.');
    sheet('How do you want to start?', `<div class="opts" style="margin-top:16px"><button class="opt" data-a="startprog" data-v="empty"><span><b>Empty program</b><small>Choose every day and exercise yourself</small></span></button><button class="opt" data-a="startprog" data-v="copy"><span><b>Copy my current plan</b><small>Then change what you want</small></span></button>${SPLITS.map(([k, l, n]) => `<button class="opt" data-a="startprog" data-v="${k}"><span><b>${l}</b><small>${n} days a week, ready to edit</small></span></button>`).join('')}</div>`);
  }
  const fill = (pl, wd, p) => pl.days.map((d, i) => ({ wd: wd[i], name: clean(L10n.text(d.label), 24), items: d.items.map((x, k) => { const [lo, hi] = x.lo ? [x.lo, x.hi] : E.repRange(x.ex, p); return { ex: x.ex, n: x.sets, lo, hi, ...(x.rest ? { rest: x.rest } : {}), ...(x.pair && d.items[k + 1] && d.items[k + 1].ex === x.pair ? { ss: true } : {}) }; }) }));
  function startProgram(v) {
    const p = profile(), s = SPLITS.find(x => x[0] === v), plain = { ...p, prog: null, wk: null };
    bp = { name: s ? L10n.text(s[1]) : '', days: [] };
    if (v !== 'empty') {
      const pl = E.plan(s ? { ...plain, days: s[2], split: s[3] } : { ...p, wk: null }), wd = pl.custom ? pl.days.map(d => d.wd) : s && p.wd.length !== s[2] ? { 3: [0, 2, 4], 4: [0, 1, 3, 4], 6: [0, 1, 2, 3, 4, 5] }[s[2]] : p.wd;
      bp.days = fill(pl, wd, p);
    }
    keep(); close(); location.hash = 'build';
  }

  /* ---------- Ready-made programs ---------- */
  const ready = id => {
    const p = profile(), r = Proof.READY.find(x => x.id === id), pl = E.plan({ ...p, prog: null, wk: null, swaps: {}, days: r.days, split: r.split, prio: r.prio || [], min: r.min || p.min, ...(r.cur ? { cur: r.cur, adj: {} } : {}) });
    return { r, days: fill(pl, p.wd.length === r.days && !r.prio ? p.wd : r.wd, p) };
  };
  function readySheet(id) {
    const { r, days } = ready(id), g = { id: 'x', days };
    sheet(r.name, `<div style="margin-top:12px">${days.map(d => `<div class="rday"><p class="lb">${Day(d.wd)}</p><h3>${raw(esc(d.name))}</h3><p>${raw(d.items.map(i => `${i.n}\u00a0×\u00a0${esc(L10n.text(E.BY[i.ex].name))}`).join(sep()))}</p></div>`).join('')}</div>
      <div class="found"><h3>Why it works</h3><p>${r.why}</p><a href="https://doi.org/${r.by[1]}">${raw(r.by[0])}</a></div>
      <div class="col" style="margin-top:20px"><button class="b go full" data-a="ready!" data-v="${id}">Use this program</button><button class="b full" data-a="readyedit" data-v="${id}">${ico('edit')}Change it first</button></div>`, facts(g));
  }
  function useReady(id) {
    if (list().length >= MAX.programs) return toast('You can keep up to 20 programs. Delete one first.');
    const { r, days } = ready(id), k = 'r-' + now(); S.save(k, { k: 'r', id: k, at: now(), name: L10n.text(r.name), days }); learn();
    const was = use(k); close(); location.hash = 'train'; toast('Your program is in the calendar.', () => { S.save('profile', was); S.drop(k); learn(); });
  }

  /* ---------- Codes ----------
     A code sets a whole program at once. Codes are kept as fingerprints, so nobody finds one by reading this file.
     Each day is: weekday, name, then exercise, sets, reps from and to, and rest in seconds. */
  const CODES = { '16pcr2hc9zrva': { id: 'r-101', days: [
    [0, 'Push', 'incdb 3 8 12 150', 'bench 3 6 10 150', 'pecdeck 3 12 15 90', 'dblat 4 12 20 75', 'dbext 3 10 15 90', 'pushdown 2 10 15 75'],
    [1, 'Pull', 'pulldown 3 8 12 180', 'mrow 3 8 12 120', 'cabrow 3 10 12 120', 'revpec 3 12 15 90', 'inccurl 3 10 12 90', 'hammer 3 10 12 90', 'revcurl 2 12 15 60'],
    [3, 'Legs A', 'legpress 4 8 12 150', 'rdl 3 8 12 150', 'legext 3 12 15 90', 'legcurl 3 10 15 90', 'calfm 4 12 20 75', 'cabcrunch 3 12 20 75'],
    [4, 'Upper', 'incdb 3 8 12 150', 'pulldown 3 8 12 120', 'mrow 3 8 12 120', 'dblat 4 15 20 75', 'inccurl 2 10 15 90', 'pushdown 2 10 15 75'],
    [5, 'Legs B', 'legpress 3 10 12 150', 'bulg 3 10 12 120', 'legcurl 3 12 15 90', 'calfm 3 15 20 75', 'legraise 3 12 15 75']] } };
  const codeSheet = () => sheet('Enter a code', `<form id="codef" class="col" style="margin-top:16px"><input class="f" id="cd-t" maxlength="30" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="go" aria-label="Code"><p class="err" id="cd-m" role="alert"></p><button class="b go">Set my program</button></form>`, 'A code sets up a whole training program for you.');
  function useCode() {
    const t = $('#cd-t').value, c = CODES[window.Extra.sum(t.toLowerCase().replace(/\s+/g, ''))], had = c && S.docs[c.id]; if (!c) { $('#cd-m').textContent = L10n.text('This code does not exist. Check the spelling.'); return; }
    if (!had) S.save(c.id, { k: 'r', id: c.id, at: now(), name: cap(clean(t, 30).toLowerCase()), days: c.days.map(([wd, name, ...L]) => ({ wd, name, items: L.map(x => { const [ex, n, lo, hi, rest] = x.split(' '); return { ex, n: +n, lo: +lo, hi: +hi, rest: +rest }; }) })) }); // a program that was changed since stays as it is
    learn(); const was = use(c.id); close(); location.hash = 'train'; toast('Your program is in the calendar.', () => { S.save('profile', was); if (!had) S.drop(c.id); learn(); });
  }

  /* ---------- The editor ---------- */
  function advice(pl) {
    const R = E.RULES, L = [], names = m => raw(m.map(k => L10n.lower(L10n.text(E.MUSCLES[k]))).join(sep())), M = Object.keys(E.MUSCLES), few = M.filter(m => pl.totals[m] < R.minSets), lots = M.filter(m => pl.totals[m] > R.ceiling);
    if (few.length) L.push(`Fewer than ${R.minSets} sets a week for ${names(few)}. Add some if you want them to grow.`);
    if (lots.length) L.push(`More than ${R.ceiling} sets a week for ${names(lots)}. That is hard to recover from.`);
    for (const d of pl.days) { const c = {}; for (const i of d.items) { const m = E.BY[i.ex].main; c[m] = (c[m] || 0) + i.sets; } const over = Object.keys(c).filter(m => c[m] > R.maxPerSession); if (over.length) L.push(`${Day(d.wd)}: more than ${R.maxPerSession} sets for ${names(over)} in one session. Spread them over two days if you can.`); if (d.minutes > 100) L.push(`${Day(d.wd)}: about ${d.minutes} minutes. That is a long session.`); }
    return L.length ? `<ul class="adv">${L.map(t => `<li>${t}</li>`).join('')}</ul>` : `<p class="sub good" style="margin-top:12px">Every muscle gets enough sets to grow.</p>`;
  }
  const reps = i => i.lo === i.hi ? i.lo : `${i.lo}–${i.hi}`;
  function card(d, all) {
    const b = E.built({ id: 'bp', days: [d] }).days[0], P = E.pairs(d.items), from = all.filter(o => o !== d && o.items.length);
    return `<section class="card pday"><div class="row sp"><h2>${day(d.wd)}</h2><span class="lb">${b ? `about ${b.minutes} min` : ''}</span></div>
      <input class="f" data-pd="${d.wd}" maxlength="24" autocomplete="off" enterkeyhint="done" value="${esc(d.name)}" placeholder="Name, like Push or Legs" aria-label="Name of this session" style="margin-top:10px">
      ${d.items.length ? `<div class="pl">${d.items.map((i, k) => `<button class="li ${P[k] === k + 1 ? 'ssa' : ''}" data-a="setitem" data-d="${d.wd}" data-i="${k}">${thumb(i.ex)}<span class="g"><b>${nm(i.ex)}</b><br><span class="lb">${P[k] !== undefined ? 'Superset with ' + nmLow(d.items[P[k]].ex) : E.MUSCLES[E.BY[i.ex].main]}</span></span><b class="r">${i.n} × ${reps(i)}</b></button>`).join('')}</div>` : '<p class="none" style="padding:12px 0 4px">No exercises yet.</p>'}
      <div class="row wrap" style="margin-top:12px"><button class="b sm ${d.items.length ? '' : 'go'}" data-a="pickfor" data-d="${d.wd}">${ico('plus')}Add exercises</button>${!d.items.length && from.length ? from.slice(0, 3).map(o => `<button class="b sm" data-a="copyday" data-d="${d.wd}" data-v="${o.wd}">Copy ${day(o.wd)}</button>`).join('') : ''}</div></section>`;
  }
  function build() {
    if (!bp) { location.hash = 'programs'; return; }
    for (const d of bp.days) d.items = d.items.filter(i => E.BY[i.ex]);
    const L = sorted(), pl = E.built({ id: 'bp', days: L }), on = bp.id && profile().prog === bp.id;
    main.innerHTML = L10n.html(`<div class="in" id="pb">${head('#programs', 'Back to programs', bp.id ? 'Edit program' : 'New program')}
      <label class="fl2" style="margin-top:20px"><span class="lb">Program name</span><input class="f" id="pb-name" maxlength="30" autocomplete="off" enterkeyhint="done" value="${esc(bp.name)}" placeholder="My program"></label>
      <h2 style="margin-top:28px">Training days</h2><p class="lb" style="margin:4px 0 12px">Tap the days you train, up to 6.</p><div class="wd">${DAYS.map((d, i) => `<button data-a="pday" data-v="${i}" aria-pressed="${!!D(i)}">${d}</button>`).join('')}</div>
      <div class="col" style="margin-top:20px">${L.map(d => card(d, L)).join('')}</div>
      ${pl.days.length ? `<section><h2>Sets per muscle each week</h2><p class="lb" style="margin:4px 0 16px">Exercises that help a muscle count as half a set.</p>${muscles(pl)}${advice(pl)}</section>` : ''}
      <section class="col" style="gap:8px"><p class="err" id="pb-m" role="alert"></p><button class="b go full" data-a="saveprog" data-v="${on ? '' : 1}">${on ? 'Save changes' : 'Save and use this program'}</button>${on ? '' : '<button class="b full" data-a="saveprog">Save for later</button>'}${bp.id ? '<button class="b full red" data-a="delprog">Delete this program</button>' : ''}</section></div>`);
  }
  function saveProgram(go) {
    const bad = (t, el) => { $('#pb-m').textContent = L10n.text(t); (el || $('#pb-m')).scrollIntoView({ block: 'center' }); }, L = sorted(), name = clean(bp.name, 30) || L10n.text('My program');
    if (!L.length) return bad('Choose at least one training day.'); const e = L.find(d => !d.items.length); if (e) return bad(`${Day(e.wd)} has no exercises yet. Add some, or turn that day off.`);
    const id = bp.id || 'r-' + now(), old = S.docs[id] && S.copy(S.docs[id]), was = S.copy(profile());
    S.save(id, { k: 'r', id, at: old ? old.at : now(), name, days: L.map((d, i) => ({ wd: d.wd, name: clean(d.name, 24) || L10n.text(`Day ${i + 1}`), items: d.items })) });
    bp = null; keep(); learn(); if (go) use(id); else sync(); location.hash = go || was.prog === id ? 'train' : 'programs';
    toast(go ? 'Your program is in the calendar.' : 'Program saved.', () => { if (old) S.save(id, old); else S.drop(id); S.save('profile', was); learn(); });
  }

  /* ---------- One exercise: sets, reps, rest, order ---------- */
  const REPS = [[3, 5], [6, 10], [8, 12], [12, 15], [15, 20]], AR = { n: ['Fewer sets', 'More sets'], lo: ['Lower the minimum reps', 'Raise the minimum reps'], hi: ['Lower the maximum reps', 'Raise the maximum reps'] }, RESTS = [0, 60, 90, 120, 180, 240];
  function itemSheet() {
    const [w, k] = at, d = D(w), i = d.items[k], P = E.pairs(d.items), next = d.items[k + 1], second = P[k] === k - 1;
    const st = (key, l, v) => `<div><span class="lb">${l}</span><div class="stp sm"><button data-a="pn" data-k="${key}" data-v="-1" aria-label="${AR[key][0]}">${ico('minus')}</button><b aria-live="polite">${v}</b><button data-a="pn" data-k="${key}" data-v="1" aria-label="${AR[key][1]}">${ico('plus')}</button></div></div>`;
    sheet(nm(i.ex), `<div class="col" style="margin-top:16px;gap:16px">${st('n', 'Sets', i.n)}<div class="g2">${st('lo', 'Reps, from', i.lo)}${st('hi', 'Reps, up to', i.hi)}</div><div class="chips">${REPS.map(([a, b]) => `<button data-a="preps" data-v="${a}-${b}" aria-pressed="${i.lo === a && i.hi === b}">${a}–${b}</button>`).join('')}</div>
      ${P[k] === undefined ? `<div><span class="lb">Rest between sets</span><div class="chips" style="margin-top:6px">${[...new Set([...RESTS, i.rest || 0])].sort((a, b) => a - b).map(s => `<button data-a="prest" data-v="${s}" aria-pressed="${(i.rest || 0) === s}">${s ? raw(len(s)) : len(s)}</button>`).join('')}</div></div>` : ''}
      ${next && !second ? `<button class="li" data-a="pss" role="switch" aria-checked="${!!i.ss}" style="min-height:52px;padding:4px 0"><span class="g">Superset with ${nmLow(next.ex)}</span><span class="tg2"></span></button>` : ''}
      <div class="tools"><button data-a="pmove" data-v="-1" ${k ? '' : 'disabled'}>${ico('up')}Move up</button><button data-a="pmove" data-v="1" ${next ? '' : 'disabled'}>${ico('down')}Move down</button><button data-a="pswap">${ico('swap')}Swap</button><button data-a="premove">${ico('x')}Remove</button></div><button class="b go full" data-a="close">Done</button></div>`);
  }
  const change = f => { const d = D(at[0]); f(d.items[at[1]], d); keep(); redraw(); itemSheet(); };

  /* ---------- Choosing exercises ---------- */
  const plain = s => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f\u064b-\u0652]/g, '');
  function picker(w, swap) {
    pick = { w, swap, m: swap !== undefined ? E.BY[D(w).items[swap].ex].main : '', t: '' };
    sheet(swap !== undefined ? 'Swap exercise' : 'Add exercises', `<input class="f" id="px-s" type="search" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search" placeholder="Search exercises" aria-label="Search exercises" style="margin-top:16px"><div class="chips roll" id="px-m" style="margin-top:12px"></div><div id="px-l"></div>${swap !== undefined ? '' : `<div class="pdone"><button class="b go full" data-a="close">Done</button></div>`}`); rows();
  }
  function rows() {
    const d = D(pick.w), have = new Set(d.items.map(i => i.ex)), eq = profile().eq, t = plain(pick.t).trim(), kit = new Set(Object.keys(E.MUSCLES).flatMap(m => E.options(m, eq, 1).map(e => e.id))), kind = Object.fromEntries(KINDS);
    const L = E.EX.filter(e => !e.off && (!pick.m || e.main === pick.m) && (!t || plain((e.own ? e.name : L10n.text(e.name)) + ' ' + e.name + ' ' + L10n.text(E.MUSCLES[e.main])).includes(t)) && (pick.swap === undefined || !have.has(e.id))).sort((a, b) => kit.has(b.id) - kit.has(a.id));
    const row = e => `<button class="li" data-a="addpick" data-ex="${e.id}" ${pick.swap === undefined ? `aria-pressed="${have.has(e.id)}"` : ''}>${thumb(e.id)}<span class="g"><b>${nm(e.id)}</b><br><span class="lb">${E.MUSCLES[e.main]}, ${kind[e.eq]}</span></span>${pick.swap === undefined ? `<span class="tk">${ico(have.has(e.id) ? 'check' : 'plus')}</span>` : ico('right')}</button>`, A = L.filter(e => kit.has(e.id)), B = L.filter(e => !kit.has(e.id));
    $('#px-m').innerHTML = L10n.html([['', 'All'], ...Object.entries(E.MUSCLES)].map(([k, l]) => `<button data-a="pmus" data-v="${k}" aria-pressed="${pick.m === k}">${l}</button>`).join(''));
    $('#px-l').innerHTML = L10n.html(`${A.length ? `<div class="list" style="margin-top:8px">${A.map(row).join('')}</div>` : ''}${B.length ? `<h3 style="margin-top:20px">Needs other equipment</h3><div class="list" style="margin-top:4px">${B.map(row).join('')}</div>` : ''}${L.length ? '' : '<p class="none">No exercise found.</p>'}<button class="b full" data-a="newex" data-m="${pick.m || 'chest'}" data-p="1" style="margin-top:16px">${ico('plus')}Create my own exercise</button>`);
  }
  function add(ex) {
    const d = D(pick.w), i = d.items.findIndex(x => x.ex === ex), [lo, hi] = E.repRange(ex, profile());
    if (pick.swap !== undefined) { const o = d.items[pick.swap], kind = E.BY[o.ex].type === E.BY[ex].type; d.items[pick.swap] = { ...o, ex, ...(kind ? {} : { lo, hi }) }; at = [pick.w, pick.swap]; keep(); redraw(); return itemSheet(); }
    if (i >= 0) d.items.splice(i, 1); else if (d.items.length >= MAX.items) return toast('A session can hold up to 14 exercises.'); else d.items.push({ ex, n: 3, lo, hi });
    keep(); redraw(); const y = $('#sheet').scrollTop, x = $('#px-m').scrollLeft; rows(); $('#sheet').scrollTop = y; $('#px-m').scrollLeft = x;
  }

  const act = {
    code: codeSheet, ready: b => readySheet(b.dataset.v), 'ready!': b => useReady(b.dataset.v), readyedit: b => { const { r, days } = ready(b.dataset.v); bp = { name: L10n.text(r.name), days }; keep(); close(); location.hash = 'build'; },
    newprog: newProgram, startprog: b => startProgram(b.dataset.v), dropbp: () => { const old = bp; bp = null; keep(); programs(); toast('Discarded.', () => { bp = old; keep(); }); },
    useprog: b => { const was = use(b.dataset.id); again(); toast(b.dataset.id ? 'Your program is in the calendar.' : 'You are back on the Jimsoap plan.', () => S.save('profile', was)); },
    editprog: b => { const g = S.copy(S.docs[b.dataset.id]); if (!bp || bp.id !== g.id) bp = { id: g.id, name: g.name, days: g.days }; keep(); location.hash = 'build'; },
    pday: b => {
      const i = +b.dataset.v, d = D(i); if (d) { bp.days = bp.days.filter(x => x !== d); keep(); redraw(); if (d.items.length) toast(`${Day(i)} removed.`, () => { if (bp && !D(i)) { bp.days.push(d); keep(); } }); return; }
      if (bp.days.length >= MAX.days) return toast('Keep at least one rest day.'); bp.days.push({ wd: i, name: '', items: [] }); keep(); redraw();
    },
    copyday: b => { const d = D(+b.dataset.d), o = D(+b.dataset.v); d.items = S.copy(o.items); if (!d.name) d.name = o.name; keep(); redraw(); },
    pickfor: b => picker(+b.dataset.d), pmus: b => { pick.m = b.dataset.v; const x = $('#px-m').scrollLeft; rows(); $('#px-m').scrollLeft = x; }, addpick: b => add(b.dataset.ex),
    setitem: b => { at = [+b.dataset.d, +b.dataset.i]; itemSheet(); },
    pn: b => change(i => { const k = b.dataset.k, v = i[k] + +b.dataset.v; if (k === 'n') i.n = Math.max(1, Math.min(MAX.sets, v)); else { i[k] = Math.max(1, Math.min(MAX.reps, v)); if (i.lo > i.hi) i[k === 'lo' ? 'hi' : 'lo'] = i[k]; } }),
    preps: b => change(i => { [i.lo, i.hi] = b.dataset.v.split('-').map(Number); }), prest: b => change(i => { if (+b.dataset.v) i.rest = +b.dataset.v; else delete i.rest; }), pss: () => change(i => { if (i.ss) delete i.ss; else i.ss = true; }),
    pmove: b => { const d = D(at[0]), k = at[1], j = k + +b.dataset.v; if (!d.items[j]) return; for (const i of d.items) if (i === d.items[k] || i === d.items[j] || i === d.items[Math.min(k, j) - 1]) delete i.ss; [d.items[k], d.items[j]] = [d.items[j], d.items[k]]; at = [at[0], j]; keep(); redraw(); itemSheet(); },
    pswap: () => picker(at[0], at[1]), premove: () => { const d = D(at[0]), k = at[1], x = d.items[k], b4 = S.copy(d.items); if (k && d.items[k - 1].ss) delete d.items[k - 1].ss; d.items.splice(k, 1); keep(); close(); redraw(); toast(`${nm(x.ex)} removed.`, () => { d.items = b4; keep(); }); },
    saveprog: b => saveProgram(!!b.dataset.v),
    delprog: () => sheet('Delete this program?', '<div class="col"><button class="b red" data-a="delprog!">Delete this program</button><button class="b" data-a="close">Keep it</button></div>', 'Workouts you already did stay in your log.'),
    'delprog!': () => { const id = bp.id, g = S.copy(S.docs[id]), was = S.copy(profile()); close(); if (was.prog === id) use(''); S.drop(id); bp = null; keep(); learn(); location.hash = 'programs'; toast('Program deleted.', () => { S.save(id, g); S.save('profile', was); learn(); }); }
  };
  const input = t => {
    if (t.id === 'pb-name') { bp.name = t.value.slice(0, 30); keep(); return true; }
    if (t.dataset.pd !== undefined) { D(+t.dataset.pd).name = t.value.slice(0, 24); keep(); return true; }
    if (t.id === 'px-s') { pick.t = t.value; rows(); return true; }
  };
  // An exercise swapped during a workout is swapped in the program too.
  function swapped(id, wd, from, to) { const g = S.docs[id] && S.copy(S.docs[id]), d = g && g.days.find(x => x.wd === wd); if (!d || d.items.some(i => i.ex === to)) return; const i = d.items.find(x => x.ex === from); if (i) { i.ex = to; S.save(id, g); learn(); } }
  return { programs, build, act, useCode, input, swapped, sync, add: ex => { picker(pick.w, pick.swap); add(ex); }, name: () => { const g = E.using(profile()); return g ? raw(esc(g.name)) : 'Jimsoap plan'; }, wipe: () => { bp = null; keep(); }, names: () => list().flatMap(g => [g.name, ...g.days.map(d => d.name)]) };
};
