/* Training rules for Jimsoap. No page code here, so it can be tested on its own.
   Values marked (design) are defaults no trial has tested. The rest come from the evidence doc. */
(function (root) {
  const MUSCLES = {
    chest: 'Chest', back: 'Back', shoulders: 'Shoulders', biceps: 'Biceps', triceps: 'Triceps',
    quads: 'Quads', hams: 'Hamstrings', glutes: 'Glutes', calves: 'Calves', abs: 'Abs'
  };

  const RULES = {
    minSets: 4, growthSets: 10, ceiling: 25,        // weekly sets per muscle
    maxPerSession: 8,                                // direct sets per muscle per session
    start: { new: 6, mid: 10, adv: 12 },             // (design)
    smallMuscleCap: 6,                               // abs unless prioritised (design)
    reps: { c: [6, 12], i: [10, 20] },               // (design)
    rest: { c: 150, i: 90 }, restHeavy: 180, workSeconds: 40, warmup: 300, // (design)
    rir: { c: [1, 3], i: [0, 2], new: [2, 3] },      // (design)
    loadStepPct: 0.025, bigStep: 0.10, dropPct: 0.075, // (design)
    blockWeeks: 4, volumeStep: 1.2, stall: 1.01      // block length and stall line (design)
  };

  // [id, name, equipment, type c=compound i=isolation, muscles trained, load step in kg]
  // First muscle is the main one. Helper muscles count as half a set.
  const EX = [
    ['bench', 'Barbell bench press', 'bb', 'c', { chest: 1, triceps: .5, shoulders: .5 }, 2.5],
    ['incdb', 'Incline dumbbell press', 'db', 'c', { chest: 1, triceps: .5, shoulders: .5 }, 2],
    ['cabfly', 'Cable fly', 'mc', 'i', { chest: 1 }, 2.5],
    ['chestm', 'Machine chest press', 'mc', 'c', { chest: 1, triceps: .5, shoulders: .5 }, 2.5],
    ['dbbench', 'Flat dumbbell press', 'db', 'c', { chest: 1, triceps: .5, shoulders: .5 }, 2],
    ['dbfly', 'Dumbbell fly', 'db', 'i', { chest: 1 }, 2],
    ['pushup', 'Push-up', 'bw', 'c', { chest: 1, triceps: .5, shoulders: .5 }, 2.5],
    ['deficit', 'Deficit push-up', 'bw', 'c', { chest: 1, triceps: .5, shoulders: .5 }, 2.5],
    ['pulldown', 'Lat pulldown', 'mc', 'c', { back: 1, biceps: .5 }, 2.5],
    ['cabrow', 'Seated cable row', 'mc', 'c', { back: 1, biceps: .5 }, 2.5],
    ['bbrow', 'Barbell row', 'bb', 'c', { back: 1, biceps: .5 }, 2.5],
    ['dbrow', 'One-arm dumbbell row', 'db', 'c', { back: 1, biceps: .5 }, 2],
    ['csrow', 'Chest-supported dumbbell row', 'db', 'c', { back: 1, biceps: .5 }, 2],
    ['pullover', 'Dumbbell pullover', 'db', 'i', { back: 1 }, 2],
    ['bandrow', 'Band row', 'band', 'c', { back: 1, biceps: .5 }, 2.5],
    ['bandpd', 'Band pulldown', 'band', 'c', { back: 1, biceps: .5 }, 2.5],
    ['cablat', 'Cable lateral raise', 'mc', 'i', { shoulders: 1 }, 1.25],
    ['ohp', 'Barbell overhead press', 'bb', 'c', { shoulders: 1, triceps: .5 }, 2.5],
    ['dblat', 'Dumbbell lateral raise', 'db', 'i', { shoulders: 1 }, 1],
    ['dbohp', 'Seated dumbbell press', 'db', 'c', { shoulders: 1, triceps: .5 }, 2],
    ['reardelt', 'Rear delt fly', 'db', 'i', { shoulders: 1 }, 1],
    ['bandlat', 'Band lateral raise', 'band', 'i', { shoulders: 1 }, 1],
    ['pike', 'Pike push-up', 'bw', 'c', { shoulders: 1, triceps: .5 }, 2.5],
    ['ohext', 'Overhead cable extension', 'mc', 'i', { triceps: 1 }, 2.5],
    ['pushdown', 'Cable pushdown', 'mc', 'i', { triceps: 1 }, 2.5],
    ['dbext', 'Overhead dumbbell extension', 'db', 'i', { triceps: 1 }, 2],
    ['dbskull', 'Dumbbell skull crusher', 'db', 'i', { triceps: 1 }, 2],
    ['diamond', 'Close-grip push-up', 'bw', 'c', { triceps: 1, chest: .5 }, 2.5],
    ['bandpush', 'Band pushdown', 'band', 'i', { triceps: 1 }, 2.5],
    ['inccurl', 'Incline dumbbell curl', 'db', 'i', { biceps: 1 }, 1],
    ['cabcurl', 'Cable curl', 'mc', 'i', { biceps: 1 }, 2.5],
    ['dbcurl', 'Dumbbell curl', 'db', 'i', { biceps: 1 }, 1],
    ['bandcurl', 'Band curl', 'band', 'i', { biceps: 1 }, 2.5],
    ['squat', 'Barbell squat', 'bb', 'c', { quads: 1, glutes: 1 }, 2.5],
    ['legpress', 'Leg press', 'mc', 'c', { quads: 1, glutes: 1 }, 5],
    ['legext', 'Leg extension', 'mc', 'i', { quads: 1 }, 2.5],
    ['goblet', 'Goblet squat', 'db', 'c', { quads: 1, glutes: 1 }, 2],
    ['bss', 'Dumbbell split squat', 'db', 'c', { quads: 1, glutes: 1 }, 2],
    ['bwss', 'Rear-foot-raised split squat', 'bw', 'c', { quads: 1, glutes: 1 }, 2.5],
    ['stepup', 'High step-up', 'bw', 'c', { quads: 1, glutes: 1 }, 2.5],
    ['rdl', 'Romanian deadlift', 'bb', 'c', { hams: 1, glutes: 1 }, 2.5],
    ['legcurl', 'Seated leg curl', 'mc', 'i', { hams: 1 }, 2.5],
    ['dbrdl', 'Dumbbell Romanian deadlift', 'db', 'c', { hams: 1, glutes: 1 }, 2],
    ['slrdl', 'Single-leg Romanian deadlift', 'db', 'c', { hams: 1, glutes: 1 }, 2],
    ['slidecurl', 'Sliding leg curl', 'bw', 'i', { hams: 1 }, 2.5],
    ['bandlc', 'Band leg curl', 'band', 'i', { hams: 1 }, 2.5],
    ['thrust', 'Barbell hip thrust', 'bb', 'c', { glutes: 1 }, 5],
    ['dbthrust', 'Dumbbell hip thrust', 'db', 'c', { glutes: 1 }, 2],
    ['slthrust', 'Single-leg hip thrust', 'bw', 'c', { glutes: 1 }, 2.5],
    ['calfm', 'Standing calf raise machine', 'mc', 'i', { calves: 1 }, 5],
    ['calfdb', 'Single-leg dumbbell calf raise', 'db', 'i', { calves: 1 }, 2],
    ['calfbw', 'Single-leg calf raise', 'bw', 'i', { calves: 1 }, 2.5],
    ['cabcrunch', 'Cable crunch', 'mc', 'i', { abs: 1 }, 2.5],
    ['wcrunch', 'Weighted crunch', 'db', 'i', { abs: 1 }, 1],
    ['revcrunch', 'Reverse crunch', 'bw', 'i', { abs: 1 }, 2.5],
    // To choose by hand. The made plan never picks these by itself.
    ['pecdeck', 'Pec deck', 'mc', 'i', { chest: 1 }, 2.5, 1],
    ['revpec', 'Reverse pec deck', 'mc', 'i', { shoulders: 1 }, 2.5, 1],
    ['mrow', 'Machine row with chest pad', 'mc', 'c', { back: 1, biceps: .5 }, 2.5, 1],
    ['hammer', 'Hammer curl', 'db', 'i', { biceps: 1 }, 1, 1],
    ['revcurl', 'Reverse barbell curl', 'bb', 'i', { biceps: 1 }, 2.5, 1],
    ['bulg', 'Bulgarian split squat with dumbbells', 'db', 'c', { quads: 1, glutes: 1 }, 2, 1],
    ['legraise', 'Lying leg raise', 'bw', 'i', { abs: 1 }, 2.5, 1]
  ].map(([id, name, eq, type, m, step, extra]) => ({ id, name, eq, type, m, step, main: Object.keys(m)[0], ...(extra ? { extra: true } : {}) }));
  const BY = Object.fromEntries(EX.map(e => [e.id, e]));

  const KIT = { gym: ['bb', 'mc', 'db', 'bw'], db: ['db', 'bw'], bw: ['bw', 'band'] };
  const DAY = {
    'Full body': Object.keys(MUSCLES),
    Upper: ['chest', 'back', 'shoulders', 'biceps', 'triceps'],
    Lower: ['quads', 'hams', 'glutes', 'calves', 'abs'],
    Push: ['chest', 'shoulders', 'triceps'],
    Pull: ['back', 'biceps', 'abs'],
    Legs: ['quads', 'hams', 'glutes', 'calves']
  };
  const SPLIT = {
    1: ['Full body'], 2: ['Full body', 'Full body'], 3: ['Full body', 'Full body', 'Full body'],
    4: ['Upper', 'Lower', 'Upper', 'Lower'], 5: ['Upper', 'Lower', 'Push', 'Pull', 'Legs'],
    6: ['Push', 'Pull', 'Legs', 'Push', 'Pull', 'Legs']
  };
  const ORDER = ['quads', 'hams', 'chest', 'back', 'glutes', 'shoulders', 'triceps', 'biceps', 'calves', 'abs'];

  /* What trials that compared exercises showed, and the plan follows (studies are listed in proof.js):
     - Squats and leg presses hardly grow the rectus femoris, leg extensions do.
     - Hip hinges and leg curls grow different hamstrings.
     - Pressing hardly grows the long head of the triceps, and arms overhead beat arms at the side.
     So a muscle that gets enough sets in the week also gets its key exercise. */
  const KEY = [['quads', ['legext']], ['hams', ['legcurl', 'slidecurl', 'bandlc']], ['hams', ['rdl', 'dbrdl', 'slrdl']], ['triceps', ['ohext', 'dbext']]];
  const keys = ex => KEY.filter(k => k[1].includes(ex)), other = (list, a, days) => { const L = list.filter(e => e !== a && String(keys(e.id)) !== String(keys(a.id))), used = new Set(days.flatMap(d => d.items.map(i => i.ex))); return L.find(e => !used.has(e.id)) || L[0]; };
  // Supersets: opposite muscles first, then any two different muscles. Two exercises for the same muscle cost reps, so they are never paired.
  const FACING = { biceps: 'triceps', triceps: 'biceps', quads: 'hams', hams: 'quads', chest: 'back', back: 'chest' };
  function couples(items) {
    const m = i => BY[i.ex].main, out = new Map(); let L = items.filter(i => BY[i.ex].type === 'i');
    for (const ok of [(a, b) => FACING[m(a)] === m(b), (a, b) => m(a) !== m(b)]) for (const a of L) { if (out.has(a)) continue; const b = L.find(x => x !== a && !out.has(x) && ok(a, x)); if (b) { out.set(a, b); out.set(b, a); } }
    return out;
  }

  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

  // Exercises the person added. They can be swapped in, but the plan never picks them by itself.
  const STEP = { bb: 2.5, mc: 2.5, db: 2, bw: 2.5, band: 2.5 };
  function own(list) {
    for (let i = EX.length - 1; i >= 0; i--) if (EX[i].own) { delete BY[EX[i].id]; EX.splice(i, 1); }
    for (const d of list) { const e = { id: d.id, name: d.name, eq: d.eq, type: d.type, m: { [d.main]: 1, ...(d.also ? { [d.also]: .5 } : {}) }, step: STEP[d.eq] || 2.5, main: d.main, own: true, off: !!d.off }; EX.push(e); BY[e.id] = e; }
  }

  /* Programs the person built: { id, name, days: [{ wd, name, items: [{ ex, n, lo, hi, rest, ss }] }] }.
     wd is the weekday, n the sets, lo and hi the reps, rest the seconds between sets, ss a superset with the next exercise. */
  const PROG = {};
  function programs(list) { for (const k in PROG) delete PROG[k]; for (const d of list) PROG[d.id] = d; }
  const using = p => { const g = p && p.prog && PROG[p.prog]; return g && g.days.some(d => d.items.some(i => BY[i.ex])) ? g : null; };
  const order = g => g.days.filter(d => d.items.some(i => BY[i.ex])).sort((a, b) => a.wd - b.wd);
  function pairs(items) { // who is paired with whom; a pair never shares an exercise with the next pair
    const out = []; for (let i = 0; i + 1 < items.length; i++) if (items[i].ss) { out[i] = i + 1; out[i + 1] = i; i++; }
    return out;
  }
  function built(g, mode) {
    const cut = mode === 'recover' ? .5 : mode === 'busy' ? .34 : 1, seen = {};
    for (const d of g.days) for (const i of d.items) (seen[i.ex] = seen[i.ex] || new Set()).add(i.lo + '-' + i.hi);
    const days = order(g).map((d, n) => {
      const L = d.items.filter(i => BY[i.ex]), P = pairs(L);
      const items = L.map((i, k) => ({ ex: i.ex, slot: i.ex, sets: Math.max(1, Math.round(i.n * cut)), lo: i.lo, hi: i.hi, ...(i.rest ? { rest: i.rest } : {}), ...(seen[i.ex].size > 1 ? { split: true } : {}), ...(P[k] !== undefined ? { pair: L[P[k]].ex } : {}) }));
      items.custom = true; const o = { n, wd: d.wd, prog: g.id, name: d.name, label: d.name, muscles: [...new Set(items.map(i => BY[i.ex].main))], items }; o.minutes = Math.round(daySeconds(items) / 60); return o;
    });
    const totals = tally(days); return { days, totals, goal: totals, low: [], custom: true };
  }
  // The four-week review can add or take away sets, one at a time, on the exercises of that muscle.
  function retune(g, rows) {
    const o = JSON.parse(JSON.stringify(g));
    for (const r of rows) for (let d = r.to - r.from; d; d -= Math.sign(d)) {
      const L = o.days.flatMap(x => x.items).filter(i => BY[i.ex] && BY[i.ex].main === r.m && (d > 0 ? i.n < 10 : i.n > 1)).sort((a, b) => d > 0 ? a.n - b.n : b.n - a.n);
      if (!L.length) break; L[0].n += Math.sign(d);
    }
    return o;
  }

  function options(muscle, eq, all) {
    const kit = KIT[eq] || KIT.gym;
    const own = EX.filter(e => e.main === muscle && !e.off && (e.own ? all : kit.includes(e.eq) && (all || !e.extra)));
    // With a full gym, body-weight versions are only offered as swaps, so they go last.
    return own.sort((a, b) => (kit.indexOf(a.eq) > 2) - (kit.indexOf(b.eq) > 2));
  }

  function weeklyTargets(p) {
    const base = p.cur > 0 ? clamp(p.cur, RULES.minSets, RULES.ceiling) : RULES.start[p.exp] || 10;
    const t = {};
    for (const m in MUSCLES) {
      const pri = (p.prio || []).includes(m);
      let v = base;
      if (m === 'abs' && !pri) v = Math.min(v, RULES.smallMuscleCap);
      if (pri) v = Math.max(RULES.growthSets, v * RULES.volumeStep);
      v *= (p.adj && p.adj[m]) || 1;
      t[m] = Math.round(clamp(v, RULES.minSets, RULES.ceiling));
    }
    return t;
  }

  function daySeconds(items) {
    const two = !items.custom && items.superset ? couples(items) : null;
    return RULES.warmup + items.reduce((s, i) => {
      const ty = BY[i.ex].type;
      const rest = i.rest || (ty === 'c' && items.heavy ? RULES.restHeavy : RULES.rest[ty]);
      const per = RULES.workSeconds + ((items.custom ? i.pair : two && two.has(i)) ? rest / 2 : rest);
      return s + i.sets * per;
    }, 0);
  }

  function tally(days) {
    const t = Object.fromEntries(Object.keys(MUSCLES).map(m => [m, 0]));
    for (const d of days) for (const i of d.items) for (const m in BY[i.ex].m) t[m] += i.sets * BY[i.ex].m[m];
    return t;
  }

  function plan(p, mode) {
    const mine = using(p); if (mine) return built(mine, mode);
    const goal = weeklyTargets(p);
    const prio = p.prio || [];
    const days = (p.split || SPLIT[p.days] || SPLIT[3]).map((name, n) => ({ n, name, muscles: DAY[name], items: [] }));
    const same = {};
    for (const d of days) { same[d.name] = (same[d.name] || 0) + 1; d.k = same[d.name]; }
    for (const d of days) d.label = same[d.name] > 1 ? d.name + ' ' + 'ABC'[d.k - 1] : d.name;

    if (p.goal === 'strength') for (const d of days) d.items.heavy = true;

    const got = Object.fromEntries(Object.keys(MUSCLES).map(m => [m, 0]));
    for (const m of ORDER) {
      // Squats and hinges fill most of the glute sets. Someone who puts glutes first also gets hip thrusts (6 sets is design).
      const total = Math.max(Math.round(goal[m] - got[m]), m === 'glutes' && prio.includes(m) ? Math.min(6, Math.floor(RULES.ceiling - got[m])) : 0);
      const on = days.filter(d => d.muscles.includes(m));
      const all = options(m, p.eq), loaded = all.filter(e => e.eq !== 'bw' && e.eq !== 'band'), list = (p.eq === 'db' || p.eq === 'bw') || !loaded.length ? all : loaded;
      if (total < 1 || !on.length || !list.length) continue;
      const use = Math.min(on.length, Math.max(1, Math.floor(total / 2)));
      // Spread out from the lightest days, then keep them in weekly order.
      const pick = on.slice().sort((a, b) => daySeconds(a.items) - daySeconds(b.items)).slice(0, use).sort((a, b) => a.n - b.n);
      pick.forEach((d, j) => {
        const n = Math.min(RULES.maxPerSession, Math.floor(total / use) + (j < total % use ? 1 : 0));
        const a = list[j % Math.min(3, list.length)];
        const b = other(list, a, days) || list[(j + 1) % list.length];
        const parts = n > 4 && b !== a && days.length > 1 && m !== 'calves' && m !== 'abs' ? [[a, Math.ceil(n / 2)], [b, Math.floor(n / 2)]] : [[a, n]];
        for (const [e, sets] of parts) {
          if (!sets) continue;
          d.items.push({ ex: e.id, slot: e.id, sets });
        }
      });
      const mine = () => days.flatMap(d => d.items.filter(i => BY[i.ex].main === m).map(i => [d, i]));
      for (const [k, ids] of KEY) if (k === m && total > 4 && days.length > 1 && !mine().some(([, i]) => ids.includes(i.ex))) {
        const e = list.find(x => ids.includes(x.id)), at = e && mine().filter(([, i]) => i.sets > 2).sort((a, b) => b[1].sets - a[1].sets || b[0].n - a[0].n)[0]; if (!at) continue;
        const n = Math.floor(at[1].sets / 2); at[1].sets -= n; at[0].items.push({ ex: e.id, slot: e.id, sets: n });
      }
      for (const [, i] of mine()) for (const x in BY[i.ex].m) got[x] += i.sets * BY[i.ex].m[x];
    }

    // Swaps the person chose, kept to one use per day
    for (const d of days) for (const i of d.items) {
      const to = p.swaps && p.swaps[i.slot];
      if (to && BY[to] && !d.items.some(o => o.ex === to)) i.ex = to;
    }

    // Fit the time: pair isolation work first, then trim the best-covered muscles.
    const budget = (p.min || 60) * 60;
    for (const d of days) {
      if (daySeconds(d.items) > budget) d.items.superset = true;
      let guard = 80;
      while (daySeconds(d.items) > budget && guard--) {
        const t = tally(days), all = days.flatMap(x => x.items), last = i => i.sets < 3 && KEY.some(([, ids]) => ids.includes(i.ex) && all.filter(o => ids.includes(o.ex)).length === 1);
        const rank = d.items.filter(i => i.sets > 1 || d.items.length > 3).map(i => {
          const m = BY[i.ex].main;
          const spare = t[m] - (prio.includes(m) ? RULES.growthSets : RULES.minSets);
          return { i, s: spare - (prio.includes(m) ? 50 : 0) - (last(i) ? 30 : 0) + (m === 'calves' && !prio.includes(m) && t[m] > RULES.smallMuscleCap ? 4 : 0) }; // short on time: calves give way first (design)
        }).sort((a, b) => b.s - a.s);
        if (!rank.length) break;
        const it = rank[0].i;
        if (--it.sets < 1) d.items.splice(d.items.indexOf(it), 1);
      }
    }

    const cut = mode === 'recover' ? .5 : mode === 'busy' ? (p.age === 'c' ? .67 : .34) : 1;
    for (const d of days) {
      if (cut < 1) for (const i of d.items) i.sets = Math.max(1, Math.round(i.sets * cut));
      const lead = i => (prio.includes(BY[i.ex].main) ? 0 : 1) + (BY[i.ex].type === 'c' ? 0 : 2);
      const ss = d.items.superset;
      d.items.sort((a, b) => lead(a) - lead(b));
      d.items.superset = ss;
      if (ss) {
        const P = couples(d.items), done = new Set(), L = []; // partners stand next to each other
        for (const i of d.items) if (!done.has(i)) { L.push(i); done.add(i); const o = P.get(i); if (o) { L.push(o); done.add(o); i.pair = o.ex; o.pair = i.ex; } }
        d.items = L; d.items.superset = ss;
      }
      d.minutes = Math.round(daySeconds(d.items) / 60);
    }
    const totals = tally(days);
    return { days, totals, goal, low: cut < 1 ? [] : Object.keys(totals).filter(m => totals[m] < RULES.minSets) };
  }

  const e1rm = (w, r, rir) => (w > 0 ? w : 1) * (1 + (r + rir) / 30);

  function rirRange(ex, p) { return p && p.exp === 'new' ? RULES.rir.new : RULES.rir[BY[ex].type]; }

  // Strength needs heavy work (about 80% of max or more), so its big lifts use fewer reps. Exact ranges are (design).
  function repRange(ex, p) {
    const e = BY[ex];
    if (p && p.goal === 'strength' && e.type === 'c' && e.eq !== 'bw' && e.eq !== 'band') return e.eq === 'bb' && p.exp !== 'new' ? [3, 6] : [5, 8];
    return RULES.reps[e.type];
  }

  // One step of double progression
  function step(st, sets, rirT, inc, baseHi) {
    const reps = sets.map(s => s.r), low = Math.min(...reps);
    const avg = sets.reduce((s, x) => s + x.rir, 0) / sets.length;
    const load = sets[0].w;
    if (low >= st.hi && avg >= rirT) {
      const jump = load > 0 ? Math.max(inc, Math.round(load * RULES.loadStepPct / inc) * inc) : 0;
      if (!load || jump / load > RULES.bigStep) {
        if (st.hi < 30) return { load, lo: st.lo, hi: Math.min(30, st.hi + 5), fail: false, why: load ? 'reps' : 'bwreps' };
        if (!load) return { load, lo: st.lo, hi: 30, fail: false, why: 'harder' };
      }
      return { load: load + jump, lo: st.lo, hi: baseHi, fail: false, why: 'load' };
    }
    if (low < st.lo) {
      if (st.fail && load > 0) return { load: Math.max(inc, Math.floor(load * (1 - RULES.dropPct) / inc) * inc), lo: st.lo, hi: st.hi, fail: false, why: 'drop' };
      return { load, lo: st.lo, hi: st.hi, fail: true, why: 'low' };
    }
    return { load, lo: st.lo, hi: st.hi, fail: false, why: 'hold' };
  }

  // Working sets = the sets done at the most-used load that day
  function working(sets) {
    const n = {};
    for (const s of sets) n[s.w] = (n[s.w] || 0) + 1;
    const w = +Object.keys(n).sort((a, b) => n[b] - n[a] || b - a)[0];
    return sets.filter(s => s.w === w);
  }

  function history(ex, sessions) {
    return sessions.slice().sort((a, b) => a.at - b.at).flatMap(s => {
      const e = (s.entries || []).find(x => x.ex === ex);
      return e && e.sets.length ? [{ at: s.at, id: s.id, sets: e.sets, rg: e.rg }] : [];
    });
  }

  // Replays the whole log, so editing or deleting a session always corrects the next target.
  // rg = the reps a person set in their own program. With split, the lift has other reps on another day, and each keeps its own load.
  function target(ex, sessions, p, now, rg) {
    const E = BY[ex], [lo, hi] = rg && rg.lo ? [rg.lo, rg.hi] : repRange(ex, p), rirT = rirRange(ex, p)[0];
    let st = { load: null, lo, hi, fail: false, why: 'first' };
    const all = history(ex, sessions), h = rg && rg.split ? all.filter(s => s.rg && s.rg[0] === lo && s.rg[1] === hi) : all;
    if (!h.length && all.length) { const m = best(all[all.length - 1].sets.filter(s => s.w > 0).concat({ w: 0, r: 0, rir: 0 })), w = Math.floor(m / (1 + (hi + rirT) / 30) / E.step) * E.step; if (w >= E.step) st = { ...st, load: w, why: 'other' }; }
    for (const s of h) st = step(st, working(s.sets), rirT, E.step, hi);
    const last = h[h.length - 1];
    if (last && now && now - last.at > 28 * 864e5 && st.load > 0)
      st = { ...st, load: Math.max(E.step, Math.floor(st.load * .9 / E.step) * E.step), why: 'break' };
    return { ...st, last: last || null, rir: rirRange(ex, p) };
  }

  const best = sets => Math.max(...sets.map(s => e1rm(s.w, s.r, s.rir)));

  function weekKey(ms) {
    const d = new Date(ms); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - (d.getDay() + 6) % 7);
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  const recovery = c => (c.sleep + (6 - c.sore) + c.drive) / 3;

  // End-of-block review: what to do with each muscle's weekly sets
  function review(p, sessions, checks, now) {
    const since = p.blockStart || now;
    const weeks = (now - since) / (7 * 864e5);
    const due = weeks >= RULES.blockWeeks;
    const inBlock = sessions.filter(s => s.at >= since), g0 = using(p), own = g0 && built(g0).totals;
    const adherence = weeks > 0 ? Math.min(1, inBlock.length / (Math.max(1, Math.floor(weeks)) * p.days)) : 0;
    const cs = checks.filter(c => c.at >= since - 6 * 864e5);
    const rec = cs.length ? cs.reduce((s, c) => s + recovery(c), 0) / cs.length : null;
    const rows = [], goal = own ? Object.fromEntries(Object.entries(own).map(([m, v]) => [m, Math.round(v)])) : weeklyTargets(p);
    for (const m in MUSCLES) {
      const tr = [];
      for (const e of EX) if (e.main === m) {
        const h = history(e.id, inBlock);
        if (h.length < 4) continue;
        const b = h.map(x => best(x.sets));
        tr.push((b[b.length - 1] + b[b.length - 2]) / (b[0] + b[1]));
      }
      if (!tr.length || !goal[m]) continue;
      const g = tr.reduce((a, b) => a + b, 0) / tr.length;
      let f = 1, why = 'keep';
      if (g < RULES.stall) {
        if (p.goal === 'cut' && g > .97) why = 'held';
        else if (adherence < .8) why = 'miss';
        else if (rec === null) why = 'nocheck';
        else if (rec >= 3) { f = RULES.volumeStep; why = 'more'; }
        else { f = .8; why = 'less'; }
      }
      const to = f === 1 ? goal[m] : Math.round(clamp(goal[m] * f, RULES.minSets, RULES.ceiling));
      rows.push({ m, change: (g - 1) * 100, from: goal[m], to, f: to / goal[m], why });
    }
    return { due, dueAt: since + RULES.blockWeeks * 7 * 864e5, adherence, recovery: rec, rows };
  }

  // Suggest a recovery week: 2+ lifts at least 5% down in both of their last two sessions, and a poor check-in
  function needsRecovery(sessions, checks, now) {
    const c = checks.slice().sort((a, b) => b.at - a.at)[0];
    if (!c || now - c.at > 10 * 864e5 || recovery(c) >= 3) return false;
    let down = 0;
    for (const e of EX) {
      const h = history(e.id, sessions);
      if (h.length < 4 || now - h[h.length - 1].at > 14 * 864e5) continue;
      const b = h.slice(-8).map(x => best(x.sets)), top = Math.max(...b.slice(0, -2));
      if (b.slice(-2).every(v => v <= top * .95)) down++;
    }
    return down >= 2;
  }

  function plates(load, bar) {
    let side = (load - bar) / 2; const out = [];
    for (const p of [25, 20, 15, 10, 5, 2.5, 1.25]) while (side >= p - 1e-9) { out.push(p); side -= p; }
    return { out, left: Math.round(side * 200) / 100 };
  }

  /* ---------- Food ----------
     Resting energy: Mifflin-St Jeor equation (1990). Activity factors, training cost, goal changes,
     fat share and weekly weight targets are (design). Protein and the 500 kcal limit come from the evidence doc. */
  const ACT = { sit: 1.3, mix: 1.45, feet: 1.6, heavy: 1.75 };
  const round = (x, n) => Math.round(x / n) * n;
  function food(p, weight) {
    const w = weight || p.bw, m2 = (p.height / 100) ** 2, bmi = w / m2;
    if (p.risk) return { ask: true };
    const rest = 10 * w + 6.25 * p.height - 5 * p.years + (p.sex === 'm' ? 5 : -161);
    const g = using(p), D = g && built(g).days, hours = D ? D.reduce((a, d) => a + Math.min(150, d.minutes), 0) / 60 : p.min / 60 * p.days; // time in the gym each week
    const burn = rest * (ACT[p.act] || ACT.sit) + 4 * w * hours / 7;
    let change = { gain: Math.min(250, burn * .1), cut: -Math.min(450, burn * .15), recomp: -Math.min(200, burn * .08) }[p.goal] || 0, note = '';
    if (bmi < 18.5) { change = Math.max(0, change); note = 'light'; } // never a deficit when underweight
    const kcal = round(Math.max(rest, burn - (note ? 0 : 500), burn + change + (p.kcalAdj || 0)), 10);
    const protein = round(Math.min(w, 30 * m2) * (p.goal === 'cut' || p.goal === 'recomp' ? 2 : 1.6), 5);
    const fat = round(kcal * .28 / 9, 5), carbs = round((kcal - protein * 4 - fat * 9) / 4, 5);
    return { kcal, burn: round(burn, 10), rest: round(rest, 10), protein, fat, carbs, note, diff: round(kcal - burn, 10) };
  }

  // Weight trend over the last 4 weeks, and a calorie change if it misses the goal
  function weightTrend(p, weighs, now) {
    const a = weighs.filter(w => now - w.at < 28 * 864e5).sort((x, y) => x.at - y.at);
    if (a.length < 3 || a[a.length - 1].at - a[0].at < 13 * 864e5) return null;
    const X = a.map(w => w.at / (7 * 864e5)), mx = X.reduce((s, x) => s + x, 0) / a.length, my = a.reduce((s, w) => s + w.kg, 0) / a.length;
    const kgWeek = X.reduce((s, x, i) => s + (x - mx) * (a[i].kg - my), 0) / X.reduce((s, x) => s + (x - mx) ** 2, 0);
    const pct = kgWeek / my * 100;
    const [lo, hi] = { gain: [.1, .5], cut: [-1, -.25], recomp: [-.5, .1] }[p.goal] || [-.25, .25];
    return { kgWeek, pct, step: pct < lo ? 100 : pct > hi ? -100 : 0 };
  }

  /* ---------- Calendar ---------- */
  const dayStart = ms => { const d = new Date(ms); d.setHours(0, 0, 0, 0); return d.getTime(); };
  const addDays = (ms, n) => { const d = new Date(ms); d.setDate(d.getDate() + n); return d.getTime(); };
  const dayKey = ms => { const d = new Date(ms); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  const monday = ms => { const d = new Date(dayStart(ms)); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return d.getTime(); };

  // Seven days: what was done, what is planned, what was missed. p.wd holds training weekdays, 0 = Monday.
  function week(p, sessions, ms, now) {
    const start = monday(ms), key = weekKey(start), today = dayStart(now), mine = using(p), since = Math.max(dayStart(p.since || now), p.progAt ? dayStart(p.progAt) : 0);
    const out = Array.from({ length: 7 }, (_, i) => { const at = addDays(start, i); return { at, key: dayKey(at), today: at === today, done: [], plan: [] }; });
    const inWeek = sessions.filter(s => weekKey(s.at) === key);
    for (const s of inWeek) out[Math.round((dayStart(s.at) - start) / 864e5)].done.push(s);
    if (addDays(start, 7) <= since) return out;
    if (mine) { // a program the person built: each session belongs to its weekday
      order(mine).forEach((x, n) => {
        const d0 = out[x.wd]; if (d0.at < since || inWeek.some(s => s.prog === mine.id && s.pd === x.wd) || (d0.at === dayStart(p.progAt || 0) && d0.done.some(s => s.prog !== mine.id))) return;
        const to = p.moves && p.moves[key] ? p.moves[key][n] : undefined, d = out[to === undefined ? x.wd : to]; d.plan.push({ n, missed: d.at < today, moved: to !== undefined && to !== x.wd });
      });
      return out;
    }
    // In the first week, sessions start from the first training day still ahead.
    const slots = p.wd.filter(i => out[i].at >= since);
    slots.forEach((i, n) => {
      if (inWeek.some(s => s.day === n && !s.prog)) return;
      const to = p.moves && p.moves[key] ? p.moves[key][n] : undefined, d = out[to === undefined ? i : to];
      d.plan.push({ n, missed: d.at < today, moved: to !== undefined && to !== i });
    });
    return out;
  }

  const api = {
    repRange, food, weightTrend, week, dayStart, addDays, dayKey, monday, MUSCLES, RULES, EX, BY, options, weeklyTargets, plan, own, programs, using, built, order, pairs, retune, target, step, history, best, e1rm, weekKey, recovery, review, needsRecovery, plates, rirRange, working };
  if (typeof module !== 'undefined') module.exports = api; else root.Engine = api;
})(typeof self !== 'undefined' ? self : this);
