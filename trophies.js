/* Trophies: what earns one, and the banner each one unlocks. Rules read the log only; drawing returns SVG text. */
(function (root) {
  const LIST = [
    // [id, name, how to earn it, tier 0 bronze 1 silver 2 gold, text on the cup, target, unit, banner name]
    ['first', 'First workout', 'Finish your first workout.', 0, '1', 1, 'workouts', 'Chalk'],
    ['week', 'Full week', 'Do every planned session in one week.', 0, '7/7', 1, 'sessions', 'Seven days'],
    ['w10', '10 workouts', 'Finish 10 workouts.', 0, '10', 10, 'workouts', 'Iron grip'],
    ['body', 'Whole body', 'Train every muscle group in one week.', 0, 'A–Z', 10, 'muscles', 'Mosaic'],
    ['pr1', 'First record', 'Beat your best on any exercise.', 0, 'PR', 1, 'records', 'Spark'],
    ['c4', 'Good listener', 'Fill in 4 weekly check-ins.', 0, '4', 4, 'check-ins', 'Calm water'],
    ['s4', '4 weeks in a row', 'Train at least once a week for 4 weeks.', 1, '×4', 4, 'weeks', 'Tide'],
    ['t50', '50 tonnes', 'Lift 50 tonnes in total.', 1, '50t', 50, 'tonnes', 'Granite'],
    ['g10', '10% stronger', 'Raise your estimated max by 10% on one exercise.', 1, '+10', 10, '%', 'Climb'],
    ['w50', '50 workouts', 'Finish 50 workouts.', 1, '50', 50, 'workouts', 'Loaded bar'],
    ['pr25', '25 records', 'Beat your own best 25 times.', 1, '25', 25, 'records', 'Storm'],
    ['s12', '12 weeks in a row', 'Train at least once a week for 12 weeks.', 2, '×12', 12, 'weeks', 'Ember'],
    ['g25', '25% stronger', 'Raise your estimated max by 25% on one exercise.', 2, '+25', 25, '%', 'Northern lights'],
    ['t500', '500 tonnes', 'Lift 500 tonnes in total.', 2, '500', 500, 'tonnes', 'Summit'],
    ['w100', '100 workouts', 'Finish 100 workouts.', 2, '100', 100, 'workouts', 'Gold plate']
  ].map(([id, name, how, tier, mark, of, unit, skin]) => ({ id, name, how, tier, mark, of, unit, skin })), BY = Object.fromEntries(LIST.map(t => [t.id, t]));

  // Replays the log in order. Returns { id: { n: progress, at: date earned or null } }.
  function check(E, ss, checks, p) {
    const out = Object.fromEntries(LIST.map(t => [t.id, { n: 0, at: null }]));
    const put = (id, n, at) => { const o = out[id]; if (n > o.n) o.n = n; if (o.at === null && n >= BY[id].of) o.at = at; };
    const weeks = {}, first = {}, best = {}, times = {}; let kg = 0, prs = 0, run = 0, lastWeek = null;
    BY.body.of = Object.keys(E.MUSCLES).length; BY.week.of = Math.max(1, p && p.wd ? p.wd.length : p && p.days || 3);
    ss.slice().sort((a, b) => a.at - b.at).forEach((s, i) => {
      const n = i + 1, at = s.at, mon = E.monday(at), w = weeks[mon] || (weeks[mon] = { days: new Set(), m: new Set() });
      put('first', n, at); put('w10', n, at); put('w50', n, at); put('w100', n, at);
      if (mon !== lastWeek) { run = lastWeek !== null && E.addDays(lastWeek, 7) === mon ? run + 1 : 1; lastWeek = mon; }
      put('s4', run, at); put('s12', run, at);
      w.days.add(E.dayStart(at)); put('week', w.days.size, at);
      for (const e of s.entries) {
        const x = E.BY[e.ex]; if (!x || !e.sets.length) continue;
        for (const m in x.m) w.m.add(m);
        kg += e.sets.reduce((a, t) => a + t.w * t.r * (x.eq === 'db' ? 2 : 1), 0);
        const load = e.sets.filter(t => t.w > 0); if (!load.length) continue;
        const b = E.best(load); times[e.ex] = (times[e.ex] || 0) + 1;
        if (!first[e.ex]) { first[e.ex] = best[e.ex] = b; continue; }
        if (b > best[e.ex] * 1.0001) { best[e.ex] = b; prs++; }
        if (times[e.ex] >= 3) { const g = Math.floor((best[e.ex] / first[e.ex] - 1) * 1000) / 10; put('g10', g, at); put('g25', g, at); }
      }
      put('body', w.m.size, at); put('t50', kg / 1000, at); put('t500', kg / 1000, at); put('pr1', prs, at); put('pr25', prs, at);
    });
    checks.slice().sort((a, b) => a.at - b.at).forEach((c, i) => put('c4', i + 1, c.at));
    return out;
  }

  // A personal goal: lift w kg for r reps, or r reps when the exercise uses body weight. Counts from the day it was set.
  const reach = (g, s) => s.entries.some(e => e.ex === g.ex && e.sets.some(x => x.w >= g.w && x.r >= g.r));
  function goal(E, g, ss) {
    const hit = ss.filter(s => s.at >= E.dayStart(g.at) && reach(g, s)).sort((a, b) => a.at - b.at)[0], all = ss.flatMap(s => s.entries.filter(e => e.ex === g.ex).flatMap(e => e.sets));
    const near = all.filter(x => g.w ? x.r >= g.r : true).reduce((a, x) => Math.max(a, g.w ? x.w : x.r), 0), of = g.w || g.r;
    return { at: hit ? hit.at : null, n: Math.min(near, of), of, unit: g.w ? 'kg' : 'reps' };
  }

  /* ---------- Drawing ---------- */
  let uid = 0;
  const rnd = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647, f = v => Math.round(v * 10) / 10, many = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');
  const lin = (id, stops, a = 'x1="0" y1="0" x2="1" y2="1"') => `<linearGradient id="${id}" ${a}>${stops.map(([o, c, k]) => `<stop offset="${o}" stop-color="${c}"${k === undefined ? '' : ` stop-opacity="${k}"`}/>`).join('')}</linearGradient>`;
  const rad = (id, x, y, r, c, k = 1) => `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${x}" cy="${y}" r="${r}"><stop offset="0" stop-color="${c}" stop-opacity="${k}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`;
  const all = 'width="400" height="160"', wave = (y, a, l, p) => { let d = `M0 ${y}`; for (let x = 0; x <= 400; x += 10) d += `L${x} ${f(y + Math.sin(x / l + p) * a)}`; return d + 'V160H0z'; };
  const plate = (x, y, r, c, e) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/><circle cx="${x}" cy="${y}" r="${f(r * .86)}" fill="none" stroke="${e}" stroke-opacity=".5" stroke-width="2"/><circle cx="${x}" cy="${y}" r="${f(r * .52)}" fill="none" stroke="${e}" stroke-opacity=".35" stroke-width="${f(r * .16)}"/><circle cx="${x}" cy="${y}" r="${f(r * .17)}" fill="#0a0e17"/>`;
  const HUE = [['#0d2a63', '#3478f6', '#9cc8ff'], ['#0a3a34', '#1fae86', '#9ff0d2'], ['#4a1530', '#d8446f', '#ffc0d0'], ['#3d2208', '#e08a24', '#ffd9a0'], ['#2a1a5c', '#7f5cf0', '#d3c4ff'], ['#123a4d', '#21a3c8', '#aeeaff']];
  const ART = {
    base: u => [lin(u, [[0, '#0f1d3a'], [1, '#0a101d']]) + rad(u + 'a', 330, 10, 220, '#3478f6', .55), `<rect ${all} fill="url(#${u})"/><rect ${all} fill="url(#${u}a)"/>`],
    first: u => { const r = rnd(41); return [lin(u, [[0, '#39424f'], [1, '#161c26']]) + rad(u + 'a', 285, 60, 150, '#f3f6fb', .5), `<rect ${all} fill="url(#${u})"/><rect ${all} fill="url(#${u}a)"/>` + many(150, () => { const a = r() * 6.28, d = Math.pow(r(), .6) * 165; return `<circle cx="${f(285 + Math.cos(a) * d)}" cy="${f(62 + Math.sin(a) * d * .7)}" r="${f(.5 + r() * 2)}" fill="#fff" opacity="${f(.25 + r() * .7)}"/>`; })]; },
    week: u => [lin(u, [[0, '#101f45'], [1, '#0b1224']]), `<rect ${all} fill="url(#${u})"/>` + many(7, i => `<path d="M${120 + i * 42} 170L${170 + i * 42} -10h26L${146 + i * 42} 170z" fill="${['#1d4fb4', '#2560d2', '#3478f6', '#4a8dfa', '#67a4ff', '#8cbcff', '#b9d7ff'][i]}"/>`)],
    w10: u => [lin(u, [[0, '#59626f'], [.5, '#a7b0bd'], [1, '#4a525e']], 'x1="0" y1="0" x2="0" y2="1"') + `<pattern id="${u}p" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="14" height="14" fill="#000" opacity=".2"/><rect x="1.500" y="1.500" width="11" height="11" fill="#fff" opacity=".2"/><path d="M1.500 12.500V1.500H12.500" stroke="#fff" stroke-opacity=".5" fill="none"/></pattern>`, `<rect ${all} fill="#1b2029"/><rect y="22" width="400" height="116" fill="url(#${u})"/><rect y="22" width="400" height="116" fill="url(#${u}p)"/>`],
    body: u => { const r = rnd(97), c = ['#12306e', '#1d4fb4', '#3478f6', '#55a5ff', '#0f766e', '#35d49a', '#172642']; return ['', `<rect ${all} fill="#0c1424"/>` + many(60, i => { const x = i % 10 * 40, y = Math.floor(i / 10) * 40 - 20, d = r() > .5; return `<path d="${d ? `M${x} ${y}h40v40z` : `M${x} ${y}v40h40z`}" fill="${c[Math.floor(r() * 7)]}"/><path d="${d ? `M${x} ${y}v40h40z` : `M${x} ${y}h40v40z`}" fill="${c[Math.floor(r() * 7)]}" opacity=".75"/>`; })]; },
    pr1: u => [lin(u, [[0, '#1c1546'], [1, '#0c1022']]) + rad(u + 'a', 300, 74, 130, '#ffd97a', .9), `<rect ${all} fill="url(#${u})"/>` + many(28, i => { const a = i * 6.283 / 28, L = i % 2 ? 190 : 120; return `<path d="M${f(300 + Math.cos(a) * 22)} ${f(74 + Math.sin(a) * 22)}L${f(300 + Math.cos(a) * L)} ${f(74 + Math.sin(a) * L)}" stroke="#ffd97a" stroke-width="${i % 2 ? 1.5 : 3}" stroke-linecap="round" opacity=".55"/>`; }) + `<rect ${all} fill="url(#${u}a)"/><circle cx="300" cy="74" r="9" fill="#fff"/>`],
    c4: u => [lin(u, [[0, '#0c3a4a'], [1, '#0a1a2c']]), `<rect ${all} fill="url(#${u})"/>` + many(9, i => `<ellipse cx="290" cy="86" rx="${20 + i * 34}" ry="${7 + i * 13}" fill="none" stroke="#8be3ee" stroke-width="${f(3 - i * .25)}" opacity="${f(.8 - i * .08)}"/>`)],
    s4: u => [lin(u, [[0, '#123a86'], [1, '#0a1838']], 'x1="0" y1="0" x2="0" y2="1"') + rad(u + 'a', 320, 30, 90, '#dcebff', .8), `<rect ${all} fill="url(#${u})"/><rect ${all} fill="url(#${u}a)"/><circle cx="320" cy="30" r="15" fill="#eef5ff"/>` + ['#2c6fe0', '#1f57bd', '#174494', '#0f2f6b'].map((c, i) => `<path d="${wave(70 + i * 23, 11, 34 - i * 3, i * 1.7)}" fill="${c}"/><path d="${wave(70 + i * 23, 11, 34 - i * 3, i * 1.7).replace('V160H0z', '')}" fill="none" stroke="#bcd9ff" stroke-opacity=".5" stroke-width="1.500"/>`).join('')],
    t50: u => { const r = rnd(733), P = []; for (let y = 0; y <= 4; y++) for (let x = 0; x <= 9; x++) P.push([x * 48 - 16 + (r() - .5) * 28, y * 44 - 8 + (r() - .5) * 26]); const c = ['#2b313c', '#3a424f', '#4c5665', '#626d7e', '#7d899b', '#39414d']; let h = ''; for (let y = 0; y < 4; y++) for (let x = 0; x < 9; x++) { const a = P[y * 10 + x], b = P[y * 10 + x + 1], d = P[y * 10 + x + 10], e = P[y * 10 + x + 11], q = L => 'M' + L.map(k => k.map(f).join(' ')).join('L') + 'z'; h += `<path d="${q([a, b, d])}" fill="${c[Math.floor(r() * 6)]}"/><path d="${q([b, e, d])}" fill="${c[Math.floor(r() * 6)]}"/>`; } return ['', `<rect ${all} fill="#39414d"/>${h}`]; },
    g10: u => [lin(u, [[0, '#0b3b33'], [1, '#081a1f']]) + lin(u + 'a', [[0, '#35d49a', .55], [1, '#35d49a', 0]], 'x1="0" y1="0" x2="0" y2="1"'), `<rect ${all} fill="url(#${u})"/>` + many(9, i => `<rect x="${100 + i * 34}" y="${134 - i * 14}" width="25" height="${30 + i * 14}" rx="5" fill="url(#${u}a)"/><rect x="${100 + i * 34}" y="${134 - i * 14}" width="25" height="4" rx="2" fill="#8df5cc"/>`)],
    w50: u => [lin(u, [[0, '#0f2349'], [1, '#090f1d']]), `<rect ${all} fill="url(#${u})"/><rect y="75" width="400" height="10" fill="#8f9bb0"/>` + [[222, 62, '#1d4fb4'], [262, 76, '#3478f6'], [312, 76, '#2560d2'], [352, 50, '#55a5ff']].map(([x, r, c]) => `<rect x="${x - 13}" y="${80 - r}" width="28" height="${r * 2}" rx="8" fill="${c}"/><rect x="${x - 13}" y="${80 - r}" width="7" height="${r * 2}" rx="3.500" fill="#fff" opacity=".28"/>`).join('')],
    pr25: u => [lin(u, [[0, '#2b1a63'], [1, '#0d0b22']]) + rad(u + 'a', 290, 40, 170, '#a98bff', .6), `<rect ${all} fill="url(#${u})"/><rect ${all} fill="url(#${u}a)"/><path d="M296 -8L262 58h26L250 126l78-84h-28L330 -8z" fill="#fff"/><path d="M372 14l-20 40h16l-24 46 50-58h-18l18-28zM196 30l-14 30h12l-18 36 40-44h-14l14-22z" fill="#cbb8ff" opacity=".7"/>`],
    s12: u => { const r = rnd(2024); return [lin(u, [[0, '#2a0d0b'], [.6, '#7a1f0e'], [1, '#e8571c']], 'x1="0" y1="0" x2="0" y2="1"') + rad(u + 'a', 280, 170, 190, '#ffc24a', .95), `<rect ${all} fill="url(#${u})"/><rect ${all} fill="url(#${u}a)"/>` + many(70, () => { const y = r() * 160; return `<circle cx="${f(r() * 400)}" cy="${f(y)}" r="${f(.6 + r() * 2.4 * (y / 160 + .3))}" fill="${r() > .5 ? '#ffd98a' : '#ff9a4a'}" opacity="${f(.4 + r() * .6)}"/>`; })]; },
    g25: u => { const r = rnd(512); return [lin(u, [[0, '#071329'], [1, '#0a1f35']], 'x1="0" y1="0" x2="0" y2="1"') + lin(u + 'a', [[0, '#5cf2b8', 0], [.5, '#5cf2b8', .85], [1, '#3a7bff', 0]], 'x1="0" y1="0" x2="0" y2="1"') + lin(u + 'b', [[0, '#b18cff', 0], [.5, '#b18cff', .75], [1, '#3a7bff', 0]], 'x1="0" y1="0" x2="0" y2="1"'), `<rect ${all} fill="url(#${u})"/>` + many(45, () => `<circle cx="${f(r() * 400)}" cy="${f(r() * 110)}" r="${f(.4 + r())}" fill="#fff" opacity="${f(.3 + r() * .6)}"/>`) + many(80, i => { const x = i * 5, y = 30 + Math.sin(i / 9) * 20; return `<rect x="${x}" y="${f(y)}" width="5.400" height="${f(76 + Math.sin(i / 5) * 18)}" fill="url(#${u}a)"/><rect x="${x}" y="${f(y - 34 + Math.sin(i / 6 + 2) * 12)}" width="5.400" height="70" fill="url(#${u}b)" opacity=".7"/>`; }) + '<path d="M0 160V136l40-16 34 14 50-26 46 24 42-18 60 26 48-28 40 20 40-14v42z" fill="#050b16"/>']; },
    t500: u => [lin(u, [[0, '#24346e'], [.55, '#d0687a'], [1, '#ffcf8f']], 'x1="0" y1="0" x2="0" y2="1"') + rad(u + 'a', 292, 92, 90, '#fff2cf', .95), `<rect ${all} fill="url(#${u})"/><rect ${all} fill="url(#${u}a)"/><path d="M0 160V112l50-30 40 26 58-52 44 36 30-20 60 46 50-32 68 34v40z" fill="#5b4a78"/><path d="M130 160l70-78 26 22 44-68 48 66 22-18 60 60v16z" fill="#2c2b52"/><path d="M270 36l-23 36 12-4 8 9 9-10 9 8 10-6z" fill="#fff"/><path d="M0 160v-20l70-20 80 22 90-16 80 18 80-14v30z" fill="#14172f"/>`],
    w100: u => [lin(u, [[0, '#7a5310'], [.35, '#f3cf6b'], [.5, '#fff3c4'], [.65, '#e0ad3a'], [1, '#6b450b']]) + lin(u + 'p', [[0, '#ffe9a3'], [.5, '#d9a02b'], [1, '#8a5d12']]), `<rect ${all} fill="url(#${u})"/>` + plate(300, 84, 104, `url(#${u}p)`, '#5a3a05')],
    goal: (u, g, i) => { const [a, b, c] = HUE[i % HUE.length], t = g.w ? String(Math.round(g.w * 10) / 10) : '×' + g.r; return [lin(u, [[0, a], [1, '#0a0f1c']]) + rad(u + 'a', 310, 60, 190, b, .75), `<rect ${all} fill="url(#${u})"/><rect ${all} fill="url(#${u}a)"/>` + plate(318, 82, 92, b, c) + `<circle cx="318" cy="82" r="46" fill="${a}"/>${g.plain ? '' : `<text x="318" y="82" dy=".35em" text-anchor="middle" font-size="${t.length > 4 ? 26 : 34}" font-weight="800" fill="#fff" style="font-family:var(--disp)">${t}</text>`}`]; }
  };
  const draw = (id, g, i) => { const u = 'sk' + ++uid, [defs, art] = (ART[id] || ART.base)(u, g, i || 0); return `<svg class="skin" viewBox="0 0 400 160" preserveAspectRatio="xMaxYMid slice" aria-hidden="true"><defs>${defs}</defs>${art}</svg>`; };

  const TIER = [['#8a4b1f', '#e6a06a', '#fbd9b9', '#5c2f10'], ['#6f7c90', '#cfd8e6', '#ffffff', '#3b4658'], ['#a26a0c', '#f6c945', '#fff3c0', '#5e3a02'], ['#1d4fb4', '#55a5ff', '#d9ebff', '#0c2a66']];
  function cup(mark, tier, off) {
    const u = 'cp' + ++uid, [a, b, c, d] = off ? ['#1d2739', '#2b3850', '#3a4964', '#7484a0'] : TIER[tier], s = mark.length > 2 ? 10.5 : 14;
    return `<svg class="cup" viewBox="0 0 64 64" aria-hidden="true"><defs>${lin(u, [[0, c], [.35, b], [1, a]])}</defs><path d="M17 13H8.500c-.5 11 3.500 17 12 18.500M47 13h8.500c.5 11-3.500 17-12 18.500" fill="none" stroke="url(#${u})" stroke-width="4" stroke-linecap="round"/><path d="M15 7h34v16c0 11-7 18-17 18S15 34 15 23z" fill="url(#${u})"/><path d="M19 10.500v12c0 5 1.500 8.500 4 11" fill="none" stroke="#fff" stroke-opacity="${off ? .1 : .6}" stroke-width="2.400" stroke-linecap="round"/><path d="M28.500 40h7l1.500 9h-10z" fill="${a}"/><rect x="19" y="48" width="26" height="9" rx="3" fill="url(#${u})"/><text x="32.500" y="23" dy=".36em" text-anchor="middle" font-size="${s}" font-weight="800" fill="${d}" style="font-family:var(--disp)">${mark}</text></svg>`;
  }
  const api = { LIST, BY, check, goal, reach, draw, cup, ART };
  root.Trophies = api; if (typeof module !== 'undefined') module.exports = api;
})(typeof window === 'undefined' ? globalThis : window);
