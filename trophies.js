/* Trophies: what earns one, and the banner each one unlocks. Rules read the log only; drawing returns HTML text. */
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
  const lin = (id, stops, a = 'x1="0" y1="0" x2="1" y2="1"') => `<linearGradient id="${id}" ${a}>${stops.map(([o, c, k]) => `<stop offset="${o}" stop-color="${c}"${k === undefined ? '' : ` stop-opacity="${k}"`}/>`).join('')}</linearGradient>`;
  // The banner itself is painted by banners.js as soon as this lands on the page. A goal brings its number and its colour.
  const draw = (id, g, i) => `<canvas class="skin" aria-hidden="true" data-b="${id === 'goal' || BY[id] ? id : 'base'}"${id === 'goal' ? ` data-h="${(i || 0) % 6}"${g.plain ? '' : ` data-n="${g.w ? Math.round(g.w * 10) / 10 : '×' + g.r}"`}` : ''}></canvas>`;

  const TIER = [['#8a4b1f', '#e6a06a', '#fbd9b9', '#5c2f10'], ['#6f7c90', '#cfd8e6', '#ffffff', '#3b4658'], ['#a26a0c', '#f6c945', '#fff3c0', '#5e3a02'], ['#1d4fb4', '#55a5ff', '#d9ebff', '#0c2a66']];
  function cup(mark, tier, off) {
    const u = 'cp' + ++uid, [a, b, c, d] = off ? ['#1d2739', '#2b3850', '#3a4964', '#7484a0'] : TIER[tier], s = mark.length > 2 ? 10.5 : 14;
    return `<svg class="cup" viewBox="0 0 64 64" aria-hidden="true"><defs>${lin(u, [[0, c], [.35, b], [1, a]])}</defs><path d="M17 13H8.500c-.5 11 3.500 17 12 18.500M47 13h8.500c.5 11-3.500 17-12 18.500" fill="none" stroke="url(#${u})" stroke-width="4" stroke-linecap="round"/><path d="M15 7h34v16c0 11-7 18-17 18S15 34 15 23z" fill="url(#${u})"/><path d="M19 10.500v12c0 5 1.500 8.500 4 11" fill="none" stroke="#fff" stroke-opacity="${off ? .1 : .6}" stroke-width="2.400" stroke-linecap="round"/><path d="M28.500 40h7l1.500 9h-10z" fill="${a}"/><rect x="19" y="48" width="26" height="9" rx="3" fill="url(#${u})"/><text x="32.500" y="23" dy=".36em" text-anchor="middle" font-size="${s}" font-weight="800" fill="${d}" style="font-family:var(--disp)">${mark}</text></svg>`;
  }
  const api = { LIST, BY, check, goal, reach, draw, cup };
  root.Trophies = api; if (typeof module !== 'undefined') module.exports = api;
})(typeof window === 'undefined' ? globalThis : window);
