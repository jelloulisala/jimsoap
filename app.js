/* Jimsoap: screens. Rules live in engine.js, saving in store.js, drawing in ui.js. */
{
  const VERSION = '2.6', E = Engine, S = Store, T = Trophies, { $, esc, ico, body, thumb, bell, ring, spark, line, countUp, N, sheet, close, still, dlg } = UI;
  const copy = S.copy, $$ = s => [...document.querySelectorAll(s)], main = $('#main');
  const num = v => { const n = parseFloat(String(v ?? '').replace(',', '.')); return isFinite(n) && n >= 0 ? n : null; };
  const kg = v => String(Math.round(v * 100) / 100), fmt = n => Math.round(n).toLocaleString('en-GB'), one = (n, a, b) => `${n} ${n === 1 ? a : b}`;
  const raw = L10n.raw, sn = s => raw(esc(L10n.text(s))), dt = (ms, o = { weekday: 'short', day: 'numeric', month: 'short' }) => raw(L10n.date(ms, o)), dm = ms => dt(ms, { day: 'numeric', month: 'short' });
  const now = () => Date.now(), today = () => E.dayStart(now()), WEEK = 7 * 864e5, DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const TABS = ['home', 'train', 'programs', 'build', 'food', 'foods', 'supps', 'progress', 'profile', 'trophies', 'workout'], MAINTABS = [['home', 'Home', 'home'], ['train', 'Train', 'train'], ['food', 'Food', 'food'], ['progress', 'Progress', 'chart'], ['profile', 'Profile', 'user']];

  const mine = () => S.list('x'), learn = () => { E.own(mine()); const g = S.list('r'); E.programs(g); L10n.mine([...g.flatMap(x => [x.name, ...x.days.map(d => d.name)]), ...S.list('s').filter(x => x.prog).map(x => x.name)]); }, note = ex => (S.docs['n-' + ex] || {}).text || ''; learn();
  const profile = () => S.docs.profile || null, sessions = () => S.list('s'), checks = () => S.list('c'), weighs = () => S.list('w');
  const weight = () => { const w = weighs(); return w.length ? w[w.length - 1].kg : profile().bw; };
  const mode = (p, ms) => p.wk && p.wk.key === E.weekKey(ms) ? p.wk.mode : 'normal';
  const setCount = s => s.entries.reduce((a, e) => a + e.sets.length, 0);
  const lifted = s => s.entries.reduce((a, e) => a + e.sets.reduce((b, x) => b + x.w * x.r * (E.BY[e.ex] && E.BY[e.ex].eq === 'db' ? 2 : 1), 0), 0);
  const tons = v => v >= 10000 ? N(Math.round(v / 100) / 10) + '<small>t</small>' : N(Math.round(v)) + '<small>kg</small>';
  const nm = ex => E.BY[ex] && E.BY[ex].own ? raw(E.BY[ex].name) : sn(E.BY[ex] ? E.BY[ex].name : 'Exercise'), nmLow = ex => E.BY[ex] && E.BY[ex].own ? raw(E.BY[ex].name) : raw(L10n.lower(L10n.text(E.BY[ex] ? E.BY[ex].name : 'Exercise'))), ml = m => raw(L10n.lower(L10n.text(E.MUSCLES[m])));

  /* ---------- What the screen remembers ---------- */
  let view = 'login', ans = S.read(':ans', {}), q = { mode: 'full', i: 0, list: null }, cal = { view: 'day', at: today() }, range = 12;
  let draft = S.read(':draft', null), pickEx = null, rest = null, redo = null, undo = null, won = null, open = null, just = null, wsel = null, chk = {}, toastT, busy = false;
  const keepDraft = () => S.write(':draft', draft);
  const setP = f => { const p = copy(profile()); f(p); S.save('profile', p); };

  function scene(id) {
    for (const s of $$('.scene')) s.hidden = s.id !== id;
    const nav = id === 'app' && view === 'app' && tab() !== 'workout';
    $('#nav').hidden = !nav; $('#app').classList.toggle('rail', nav);
  }

  /* ---------- Questions ---------- */
  // A goal weight stays in a healthy range for the person's height, and on the side that fits the goal.
  const nowKg = a => q.mode !== 'full' && weighs().length ? weight() : a.bw || 70;
  const reachable = a => { const h = ((a.height || 172) / 100) ** 2, lo = Math.ceil(18.5 * h * 2) / 2, hi = Math.floor(35 * h * 2) / 2, w = nowKg(a); return a.goal === 'cut' || a.goal === 'recomp' ? [lo, w] : a.goal === 'gain' ? [Math.max(lo, w), Math.max(hi, w)] : [lo, Math.max(hi, w)]; };
  const Q = [
    { id: 'goal', g: 'Plan', name: 'Goal', t: 'What is your goal?', h: 'It sets your calories and how you train.', o: [['gain', 'Build muscle', 'Eat a little more than you burn'], ['cut', 'Lose fat', 'Eat less and keep your strength'], ['recomp', 'Lose fat and build muscle', 'A small calorie cut with more protein'], ['strength', 'Get stronger', 'Heavier weights for fewer reps'], ['hold', 'Stay in shape', 'Eat what you burn']] },
    { id: 'sex', g: 'Body', name: 'Sex, for calories', t: 'Which sex should the calorie formula use?', h: 'It only changes your calories. Your training stays the same.', o: [['m', 'Male'], ['f', 'Female']] },
    { id: 'years', g: 'Body', name: 'Age', t: 'How old are you?', n: { u: 'years', min: 18, max: 90, d: 25, s: 1, bad: 'Jimsoap is for adults aged 18 to 90.' } },
    { id: 'height', g: 'Body', name: 'Height', t: 'How tall are you?', n: { u: 'cm', min: 130, max: 220, d: 172, s: 1, bad: 'Enter a height from 130 to 220 cm.' } },
    { id: 'bw', g: 'Body', name: 'Weight', t: 'How much do you weigh?', n: { u: 'kg', min: 35, max: 250, d: 70, s: .5, bad: 'Enter a weight from 35 to 250 kg.' } },
    { id: 'tw', g: 'Body', name: 'Goal weight', t: 'What weight do you want to reach?', h: 'You can change it later. Skip it if you do not have one.', skip: 1, show: a => { const [lo, hi] = reachable(a); return hi - lo >= .5; }, get n() { const [lo, hi] = reachable(ans), w = nowKg(ans); return { u: 'kg', min: lo, max: hi, d: Math.round(Math.min(hi, Math.max(lo, w * ({ gain: 1.05, cut: .92, recomp: .96 }[ans.goal] || 1))) * 2) / 2, s: .5, bad: `Choose from ${kg(lo)} to ${kg(hi)} kg. That suits your height and your goal.` }; } },
    { id: 'act', g: 'Body', name: 'Daily activity', t: 'How active is a normal day?', h: 'Leave out your workouts. They are added separately.', o: [['sit', 'Mostly sitting', 'Desk, classes, driving'], ['mix', 'Some walking', 'On your feet for part of the day'], ['feet', 'On my feet', 'Shop, kitchen, workshop'], ['heavy', 'Physical work', 'Lifting and carrying most of the day']] },
    { id: 'exp', g: 'Plan', name: 'Experience', t: 'How long have you been lifting regularly?', o: [['new', 'Under 6 months'], ['mid', '6 months to 2 years'], ['adv', 'Over 2 years']] },
    { id: 'cur', g: 'Plan', name: 'Current sets', t: 'How many hard sets do you do per muscle each week?', h: 'Your plan starts from this number. Skip it if you are not sure.', show: a => a.exp && a.exp !== 'new', skip: 1, n: { u: 'sets', min: 1, max: 40, d: 10, s: 1, bad: 'Enter 1 to 40 sets.' } },
    { id: 'wd', g: 'Plan', name: 'Training days', t: 'Which days can you train?', h: 'Choose 1 to 6. You can move a session later.', days: 1 },
    { id: 'min', g: 'Plan', name: 'Session time', t: 'How long is a session?', two: 1, o: [[30, '30 min'], [45, '45 min'], [60, '60 min'], [75, '75 min'], [90, '90 min']] },
    { id: 'eq', g: 'Plan', name: 'Equipment', t: 'What can you train with?', o: [['gym', 'Full gym', 'Barbells, machines and cables'], ['db', 'Dumbbells and a bench'], ['bw', 'Body weight and bands']] },
    { id: 'prio', g: 'Plan', name: 'Priority muscles', t: 'Any muscles you want to grow first?', h: 'Choose up to 3. They get more sets and come first.', skip: 1, many: 3, two: 1, o: Object.entries(E.MUSCLES) },
    { id: 'risk', g: 'Health', name: 'Health', t: 'Do any of these apply to you?', h: 'A medical condition, a recent injury, unexplained pain, or pregnancy.', o: [[false, 'No'], [true, 'Yes']] },
    { id: 'ok', g: 'Health', name: 'Medical clearance', t: 'Has a doctor or physiotherapist cleared you for strength training?', show: a => a.risk === true, o: [[true, 'Yes, I am cleared'], [false, 'Not yet']] }
  ];
  const has = (a, x) => x.id === 'wd' ? !!(a.wd && a.wd.length) : a[x.id] !== undefined && a[x.id] !== '' && a[x.id] !== null;
  const lacking = a => Q.filter(x => !x.skip && (!x.show || x.show(a)) && !has(a, x));
  const complete = p => p && !lacking(p).length && !(p.risk && !p.ok);
  const list = () => q.mode === 'full' ? Q.filter(x => !x.show || x.show(ans)) : q.list.map(id => Q.find(x => x.id === id));

  function begin(m, ids) {
    const p = profile(); q = { mode: m, i: 0, list: ids || null };
    if (m !== 'full' && p) ans = copy(p);
    // Coming back halfway: continue at the first question without an answer.
    if (m === 'full') { const L = lacking(ans)[0]; q.i = L ? list().indexOf(L) : 0; }
    view = 'ask'; scene('ask'); drawQ('up'); scrollTo(0, 0);
  }
  const pctOf = (x, v) => (v - x.n.min) / (x.n.max - x.n.min) * 100 + '%';
  function drawQ(dir) {
    const L = list(), x = L[q.i], done = q.mode === 'full' ? q.i : 4, v = ans[x.id]; busy = false; S.write(':ans', ans);
    let b;
    if (x.n) {
      const c = has(ans, x) ? v : x.n.d;
      b = `<div class="dial"><div class="row"><button class="round" data-a="less" aria-label="Less">${ico('minus')}</button><label><input id="q-${x.id}" inputmode="decimal" autocomplete="off" value="${esc(c)}" aria-label="${x.name}, ${x.n.u}"><span class="lb">${x.n.u}</span></label><button class="round" data-a="plus" aria-label="More">${ico('plus')}</button></div><input type="range" id="q-range" min="${x.n.min}" max="${x.n.max}" step="${x.n.s}" value="${esc(c)}" style="--f:${pctOf(x, num(c))}" aria-label="${x.name}"></div>`;
    } else if (x.days) b = `<div class="wd">${DAYS.map((d, i) => `<button data-a="wd" data-v="${i}" aria-pressed="${(v || []).includes(i)}">${d}</button>`).join('')}</div>`;
    else b = `<div class="opts ${x.two ? 'duo' : ''}">${x.o.map(([k, l, s], i) => `<button class="opt up" style="--n:${i}" data-a="opt" data-v="${i}" aria-pressed="${x.many ? (v || []).includes(k) : v === k}"><span><b>${l}</b>${s ? `<small>${s}</small>` : ''}</span><span class="dot">${ico('check')}</span></button>`).join('')}</div>`;
    $('#ask').innerHTML = L10n.html(`<div class="gym">${bell(done, dir === 'from-r' ? done - 1 : dir === 'up' ? 0 : done)}</div><div class="in bd"><div class="row sp"><button class="ib" data-a="back" aria-label="Back">${ico('left')}</button><span class="lb">${L.length > 1 ? `Question ${q.i + 1} of ${L.length}` : 'Change your answer'}</span></div>
      <div class="${dir}" style="display:grid;gap:24px"><div><h1 tabindex="-1" id="q-title" style="font-size:30px;line-height:36px">${x.t}</h1>${x.h ? `<p class="sub" style="margin-top:8px">${x.h}</p>` : ''}</div>${b}<p id="q-msg" class="err" role="alert"></p>
      ${x.o && !x.many ? '' : `<div class="col" style="gap:8px"><button class="b go full" data-a="next">${q.mode === 'one' ? 'Save' : 'Continue'}</button>${x.skip ? '<button class="b full" data-a="skipq">Skip</button>' : ''}</div>`}</div></div>`);
    $('#q-title').focus({ preventScroll: true });
  }
  function nextQ() {
    const x = list()[q.i], bad = t => { $('#q-msg').textContent = L10n.text(t); busy = false; };
    if (x.n) { const v = num($('#q-' + x.id).value); if (v === null || v < x.n.min || v > x.n.max) return bad(x.n.bad); ans[x.id] = x.id === 'bw' || x.id === 'tw' ? Math.round(v * 10) / 10 : Math.round(v); }
    if (x.days && !(ans.wd || []).length) return bad('Choose at least one day.');
    if (x.id === 'risk' && ans.risk === false) delete ans.ok;
    if (x.id === 'ok' && ans.ok === false) return bad('Get cleared before you start. Your answers are saved, so you can come back and continue.');
    if (q.mode !== 'full' && x.id === 'risk' && ans.risk && !q.list.includes('ok')) { q.list.push('ok'); delete ans.ok; }
    if (q.i + 1 < list().length) { q.i++; drawQ('from-r'); scrollTo(0, 0); } else saveAnswers();
  }
  function saveAnswers() {
    const old = profile(), t = now(), a = copy(ans), was = old || { since: t, blockStart: t, adj: {}, swaps: {} };
    a.wd.sort((x, y) => x - y);
    const reset = old && (old.exp !== a.exp || (old.cur || 0) !== (a.cur || 0));
    const p = { ...was, ...a, k: 'p', since: was.since || was.blockStart || t, days: a.wd.length, age: a.years >= 60 ? 'c' : a.years >= 40 ? 'b' : 'a', prio: a.prio || [], cur: a.cur || 0, adj: reset ? {} : was.adj || {}, swaps: was.swaps || {} };
    if (old && old.goal !== p.goal) p.kcalAdj = 0;
    if (p.tw) { const [lo, hi] = reachable(p); if (p.tw < lo || p.tw > hi) delete p.tw; } // a new goal can make the old target pointless
    if (!p.tw) delete p.twFrom; else if (!old || old.tw !== p.tw || !p.twFrom) p.twFrom = { kg: nowKg(p), at: t };
    if (!old || old.bw !== p.bw || !weighs().length) S.save('w-' + E.dayKey(t), { k: 'w', at: t, kg: p.bw });
    S.save('profile', p); S.write(':ans', null); ans = {};
    if (q.mode === 'one') { view = 'app'; render('from-l'); toast('Saved. Your plan is updated.'); } else { view = 'ready'; render(); scrollTo(0, 0); }
  }

  /* ---------- Shared pieces ---------- */
  const seg = (a, L, v) => `<div class="seg">${L.map(([k, l]) => `<button data-a="${a}" data-v="${k}" aria-pressed="${String(v) === String(k)}">${l}</button>`).join('')}</div>`;
  const stat = (n, l) => `<div><div class="n">${n}</div><div class="lb">${l}</div></div>`;
  function doneSets(ss) {
    const t = Object.fromEntries(Object.keys(E.MUSCLES).map(m => [m, 0]));
    for (const s of ss) for (const e of s.entries) for (const x of e.sets) if (x.rir <= 4 && E.BY[e.ex]) for (const m in E.BY[e.ex].m) t[m] += E.BY[e.ex].m[m];
    return t;
  }
  function muscles(plan, done) {
    const top = Math.max(12, ...Object.values(plan.totals), ...(done ? Object.values(done) : []));
    return `<div class="mus">${Object.keys(E.MUSCLES).map(m => { const a = done ? done[m] : 0, b = plan.totals[m]; return `<div><span>${E.MUSCLES[m]}</span><div class="t"><i class="${done ? 'pl' : ''}" style="width:${b / top * 100}%"></i>${a ? `<i class="${a >= b ? 'ok' : ''}" style="width:${a / top * 100}%"></i>` : ''}</div><span class="r">${done ? kg(a) + ' / ' : ''}${kg(b)}</span></div>`; }).join('')}</div>`;
  }
  const low = pl => pl.low.length ? `There is not enough time for 4 sets of ${raw(pl.low.map(ml).join(sep()))}. Add a day or more minutes to cover them.` : '';
  const levels = d => { const t = {}; for (const i of d.items) for (const m in E.BY[i.ex].m) t[m] = Math.max(t[m] || 0, E.BY[i.ex].m[m]); return t; };
  const mains = d => raw([...new Set(d.items.map(i => E.BY[i.ex].main))].slice(0, 4).map(ml).join(sep()));
  const exRows = (d, p) => `<div class="list">${d.items.map((i, n) => { const t = E.target(i.ex, sessions(), p, now(), i); return `<button class="li up" style="--n:${n}" data-a="how" data-ex="${i.ex}">${thumb(i.ex)}<span class="g"><b>${nm(i.ex)}</b><br><span class="lb">${i.pair ? 'Superset with ' + nmLow(i.pair) : E.MUSCLES[E.BY[i.ex].main]}</span></span><span class="r"><b>${i.sets} × ${t.lo}–${t.hi}</b><br><span class="lb">${t.load > 0 ? kg(t.load) + ' kg' : t.last ? 'Body weight' : 'New'}</span></span></button>`; }).join('')}</div>`;

  const MAC = [['protein', 'Protein', 'var(--blue)', 4], ['carbs', 'Carbs', '#8fc3ff', 4], ['fat', 'Fat', 'var(--t3)', 9]];
  const macros = f => `<div class="col"><div class="bar3" role="img" aria-label="${MAC.map(([k, l, , c]) => l + ' ' + Math.round(f[k] * c / f.kcal * 100) + '% of calories').join(', ')}">${MAC.map(([k, , c, e]) => `<i style="background:${c};flex:${f[k] * e}"></i>`).join('')}</div><div class="mac">${MAC.map(([k, l, c]) => `<div style="--c:${c}"><div class="n" style="font-size:22px;line-height:28px">${N(f[k])}<small>g</small></div><div class="lb">${l}</div></div>`).join('')}</div></div>`;
  const GOAL = { gain: 'a small surplus to build muscle', cut: 'a moderate deficit to lose fat', recomp: 'a small deficit with extra protein', strength: 'enough to recover from heavy training', hold: 'enough to hold your weight' };
  function why(f, p) {
    if (f.note === 'light') return `You burn about ${fmt(f.burn)} kcal a day. Your weight is low for your height, so this plan never goes below that. A doctor or dietitian can help you gain safely.`;
    return `You burn about ${fmt(f.burn)} kcal a day, workouts included.${f.diff ? ` This is ${fmt(Math.abs(f.diff))} ${f.diff > 0 ? 'more' : 'less'}:` : ' This matches it:'} ${raw(L10n.text(GOAL[p.goal]))}.`;
  }
  function aim(p, big) { // how far the goal weight still is
    if (p.risk) return ''; if (!p.tw || !p.twFrom) return big && reachable({ ...p, bw: weight() })[1] ? '<button class="b sm" data-a="change" data-v="tw" style="margin-top:12px">Set a goal weight</button>' : '';
    const w = weight(), up = p.tw >= p.twFrom.kg ? 1 : -1, left = (p.tw - w) * up, all = Math.abs(p.tw - p.twFrom.kg), tr = E.weightTrend(p, weighs(), now()), pace = tr ? tr.kgWeek * up : 0;
    const say = left <= 0 ? 'You reached your goal weight. Well done.' : pace > .05 && left / pace < 104 ? `At your current pace, around ${dt(E.addDays(now(), Math.round(left / pace * 7)), { month: 'long', year: 'numeric' })}.` : tr ? 'Your weight is not moving toward it yet.' : 'Weigh in every week to see when you will get there.';
    return `<div style="margin-top:16px"><div class="row sp"><b>Goal weight: ${kg(p.tw)} kg</b>${left > 0 ? `<span class="lb">${kg(Math.round(left * 10) / 10)} kg to go</span>` : `<span class="good">${ico('check')}</span>`}</div>${meter(left <= 0 || !all ? 1 : 1 - left / all)}<p class="lb" style="margin-top:8px">${say}</p>${big ? `<div class="row wrap" style="margin-top:8px">${left <= 0 && p.goal !== 'hold' ? '<button class="b go sm" data-a="holdkg">Keep this weight</button>' : ''}<button class="b sm" data-a="change" data-v="tw">Change my goal weight</button></div>` : ''}</div>`;
  }
  const NOFOOD = '<p class="sub">You told us about a health condition, injury or pregnancy. Ask your doctor or a dietitian for your calorie target.</p>';

  const short = l => l.replace('Full body', 'Full');
  const mk = d => d.done.length ? `<span class="mk ok">${ico('check')}</span>` : d.plan.length ? `<span class="mk ${d.plan[0].missed ? 'miss' : ''}"></span>` : '<span class="mk no"></span>';
  const say = d => sn(d.done.length ? 'Done' : d.plan.length ? (d.plan[0].missed ? 'Missed' : 'Session planned') : 'Rest');
  function nextUp(p, from) {
    for (let w = 0; w < 3; w++) for (const d of E.week(p, sessions(), E.addDays(from, w * 7), now())) if (d.at > from && d.at >= today() && d.plan.length) return { d, n: d.plan[0].n };
    return null;
  }

  // The large workout panel, used on Home and in the calendar
  function feature(d, x, p, W) {
    const s = E.plan(p, mode(p, d.at)).days[x.n]; if (!s) return '';
    const isToday = d.today, inWeek = W.some(o => o.today), can = W.some(o => o.at >= today() && o !== d);
    const act = isToday ? `<button class="b go" data-a="start" data-n="${x.n}">${ico('play')}Start workout</button>` : inWeek ? `<button class="b go" data-a="move" data-at="${d.at}" data-n="${x.n}" data-to="${W.findIndex(o => o.today)}">Do it today</button>` : '';
    return `<div class="panel feat"><div><p class="lb ${x.missed ? 'warn' : ''}">${x.missed ? 'Missed on ' + dt(d.at, { weekday: 'long' }) : isToday ? 'Today’s workout' : dt(d.at, { weekday: 'long', day: 'numeric', month: 'long' })}</p><h1 style="margin-top:4px">${s.label}</h1><p class="sub" style="margin-top:8px">Works your ${mains(s)}</p></div>
      <div class="meta" style="align-self:end"><span>${ico('clock')}${s.minutes} min</span><span>${ico('list')}${one(s.items.length, 'exercise', 'exercises')}</span></div><div class="map">${body(levels(s))}</div>
      ${act || can ? `<div class="acts">${act}${can ? `<button class="b mv" data-a="moveask" data-at="${d.at}" data-n="${x.n}" aria-label="Move this session">${ico('move')}Move</button>` : ''}</div>` : ''}</div>`;
  }
  const running = () => { const s = draft.items.flatMap(i => i.sets), d = s.filter(x => x.ok).length; return `<div class="panel"><div class="row sp"><div><p class="lb sky">In progress</p><h2 style="margin-top:4px">${esc(draft.name)}</h2><p class="sub">${d} of ${s.length} sets done</p></div><button class="b go" data-a="resume">Continue</button></div></div>`; };
  const doneCard = s => `<div class="panel"><div class="row" style="gap:16px"><span class="mk ok" style="width:44px;height:44px"><svg class="i" viewBox="0 0 24 24" style="width:24px;height:24px;stroke-width:2.6"><path d="M5 12.500l4.500 4.500L19 7.500"/></svg></span><div style="flex:1"><h2>${sn(s.name)} done</h2><p class="sub">${one(setCount(s), 'set', 'sets')}${lifted(s) ? `, ${fmt(lifted(s))} kg lifted` : ''}</p></div><button class="b sm" data-a="detail" data-id="${esc(s.id)}">Details</button></div></div>`;

  /* ---------- Home ---------- */
  const DAY30 = 30 * 864e5, askBackup = () => S.disk && sessions().length >= 3 && now() - Math.max(S.read(':bk', 0), profile().since || 0) > DAY30 && now() - S.read(':bks', 0) > WEEK;
  function home() {
    const p = profile(), t = today(), W = E.week(p, sessions(), t, now()), d = W.find(x => x.today), pl = E.plan(p, mode(p, t)), ss = sessions(), f = E.food(p, weight());
    const sets = W.map(x => x.done.reduce((a, s) => a + setCount(s), 0)), planned = W.map(x => x.plan.reduce((a, y) => a + (pl.days[y.n] ? pl.days[y.n].items.reduce((b, i) => b + i.sets, 0) : 0), 0));
    const did = sets.reduce((a, b) => a + b, 0), all = did + planned.reduce((a, b) => a + b, 0), pct = all ? Math.round(did / all * 100) : 0, top = Math.max(1, ...sets.map((s, i) => s + planned[i]));
    const missed = W.find(x => x.plan.some(y => y.missed)), n = nextUp(p, t), hr = new Date().getHours();
    const status = draft ? 'You have a workout in progress.' : d.done.length ? 'Today’s workout is done.' : d.plan.length ? 'You have a workout today.' : `Rest day.${n && pl.days[n.n] ? ` ${sn(pl.days[n.n].label)} is next, on ${dt(n.d.at, { weekday: 'long' })}.` : ''}`;
    const mon = new Date(t); mon.setDate(1); const inMonth = ss.filter(s => s.at >= mon.getTime());
    let streak = 0; for (let w = 0; w < 520; w++) { const has = ss.some(s => E.weekKey(s.at) === E.weekKey(E.addDays(t, -7 * w))); if (has) streak++; else if (w) break; }
    const lifts = E.EX.map(e => ({ e, h: E.history(e.id, ss) })).filter(x => x.h.length > 1 && x.h.some(y => y.sets.some(z => z.w > 0))).map(x => { const v = x.h.map(y => E.best(y.sets)); return { e: x.e, v, g: (v[v.length - 1] / v[0] - 1) * 100 }; }).sort((a, b) => b.g - a.g).slice(0, 3);
    main.innerHTML = L10n.html(`${skinId() === 'base' ? '' : `<div class="hb">${skin(undefined, true)}</div>`}<div class="in"><header class="row sp"><div><h1 tabindex="-1">${hr < 5 || hr >= 18 ? 'Good evening' : hr < 12 ? 'Good morning' : 'Good afternoon'}${who() ? ', ' + raw(esc(who())) : ''}</h1><p class="sub" style="margin-top:4px">${status}</p></div><a class="av" href="#profile" aria-label="Profile">${face()}</a></header>
      ${askBackup() ? `<div class="panel up" style="margin-top:20px"><h2>Keep your log safe</h2><p class="sub" style="margin:4px 0 16px">${S.read(':bk', 0) ? `Your last backup was on ${dm(S.read(':bk', 0))}.` : 'You have not saved a backup yet.'} Your log is only on this phone, so a copy protects your progress.</p><div class="row wrap"><button class="b go" data-a="export">Save a backup</button><button class="b" data-a="bklater">Later</button></div></div>` : ''}
      <div class="dash">
      <div style="grid-area:wk" class="up"><div class="row sp"><h2>This week</h2><span class="lb">${dm(W[0].at)} to ${dm(W[6].at)}</span></div><div class="wkv">${ring(pct, `<div class="n" style="font-size:28px;line-height:32px">${N(pct)}%</div><div class="lb">${did} of ${all} sets</div>`, pct >= 100)}
        <div class="wkb">${W.map((x, i) => { const v = sets[i] + planned[i], c = sets[i] ? 'fill' : planned[i] ? (x.plan[0].missed ? 'miss' : 'plan') : ''; return `<button data-a="goto" data-v="${x.at}" class="${x.today ? 'now' : ''}" aria-label="${dt(x.at)}, ${say(x)}${v ? ', ' + v + ' sets' : ''}"><em>${v || ''}</em><span class="tr"><i class="${c}" style="--n:${i};height:${v / top * 100}%"></i></span><span>${DAYS[i]}</span></button>`; }).join('')}</div></div></div>
      <div style="grid-area:td;--n:2" class="up col">${draft ? running() : ''}${d.done.map(doneCard).join('')}${d.plan.map(x => feature(d, x, p, W)).join('')}${!d.plan.length && !d.done.length ? (missed ? feature(missed, missed.plan[0], p, W) : n ? feature(n.d, { ...n.d.plan[0] }, p, E.week(p, ss, n.d.at, now())) : '') : ''}</div>
      <div style="grid-area:mx;--n:3" class="up"><h2>Your numbers</h2><div class="mx">${stat(N(inMonth.length), inMonth.length === 1 ? 'workout this month' : 'workouts this month')}${stat(N(did), 'hard sets this week')}${stat(tons(W.flatMap(x => x.done).reduce((a, s) => a + lifted(s), 0)), 'lifted this week')}${stat(N(streak), streak === 1 ? 'week in a row' : 'weeks in a row')}</div></div>
      <div style="grid-area:tr;--n:4" class="up"><div class="row sp"><h2>Next trophies</h2><a class="tx row" href="#trophies" style="text-decoration:none">See all</a></div>${nextUps()}</div>
      <div style="grid-area:fd;--n:4" class="up"><div class="row sp"><h2>Food today</h2><a class="tx row" href="#food" style="text-decoration:none">Details</a></div>${f.ask ? `<div style="margin-top:8px">${NOFOOD}</div>` : `<div class="n" style="font-size:40px;line-height:48px;margin:4px 0 12px">${N(f.kcal)}<small>kcal</small></div>${macros(f)}${FD.any() ? `<div style="margin-top:16px"><div class="row sp"><b>Eaten today</b><span class="lb">${fmt(FD.eaten()[0])} of ${fmt(f.kcal)} kcal</span></div>${meter(FD.eaten()[0] / f.kcal)}</div>` : ''}<div class="row wrap" style="margin-top:16px"><a class="b sm" href="#foods">${ico('food')}What to eat</a></div>${aim(p)}`}</div>
      <div style="grid-area:rc;--n:5" class="up"><h2>Recent workouts</h2>${ss.length ? `<div class="list" style="margin-top:4px">${ss.slice(-4).reverse().map(sessionRow).join('')}</div>` : '<p class="none">Finished workouts appear here, with your sets and total weight.</p>'}</div>
      <div style="grid-area:pr;--n:6" class="up"><div class="row sp"><h2>Strength gains</h2>${lifts.length ? '<a class="tx row" href="#progress" style="text-decoration:none">See all</a>' : ''}</div>${lifts.length ? `<div class="list" style="margin-top:4px">${lifts.map(x => `<button class="li" data-a="lift" data-v="${x.e.id}"><span class="g"><b>${nm(x.e.id)}</b><br><span class="lb">${x.v[x.v.length - 1].toFixed(1)} kg estimated max</span></span>${spark(x.v)}<b class="r ${x.g > 0 ? 'good' : 'sub'}" style="width:62px">${x.g >= 0 ? '+' : '−'}${Math.abs(x.g).toFixed(1)}%</b></button>`).join('')}</div>` : '<p class="none">Log an exercise twice and its strength trend shows here.</p>'}</div></div></div>`);
    countUp(main);
  }
  const sessionRow = s => `<button class="li" data-a="detail" data-id="${esc(s.id)}"><span class="g"><b>${esc(s.name)}</b><br><span class="lb">${dt(s.at)}${s.dur ? `, ${s.dur} min` : ''}</span></span><span class="r"><b>${one(setCount(s), 'set', 'sets')}</b><br><span class="lb">${lifted(s) ? fmt(lifted(s)) + ' kg' : 'Body weight'}</span></span>${ico('right')}</button>`;

  /* ---------- Plan is ready ---------- */
  function ready() {
    const p = profile(), f = E.food(p, weight()), pl = E.plan(p);
    main.innerHTML = L10n.html(`<div class="in"><h1 tabindex="-1" class="up" style="font-size:36px;line-height:42px">Your plan is ready</h1>
      <section class="two up" style="--n:2"><div><h2>Daily calories</h2>${f.ask ? `<div style="margin-top:12px">${NOFOOD}</div>` : `<div class="n" style="font-size:72px;line-height:80px;margin-top:8px">${N(f.kcal)}</div><p class="sub">${why(f, p)}</p>`}</div><div style="align-self:end">${f.ask ? '' : macros(f)}</div></section>
      <section class="up" style="--n:6"><h2>Training program</h2><p class="sub" style="margin:4px 0 20px">${one(pl.days.length, 'session', 'sessions')} a week. The bars show hard sets per muscle. ${low(pl)}</p><div class="two"><div class="list">${pl.days.map((d, i) => `<div class="li"><span class="g"><b>${d.label}</b><br><span class="lb">${mains(d)}</span></span><span class="r"><b>${dt(E.addDays(E.monday(now()), p.wd[i]), { weekday: 'long' })}</b><br><span class="lb">${d.minutes} min</span></span></div>`).join('')}</div><div>${muscles(pl)}</div></div></section>
      <section class="up" style="--n:10"><div class="row wrap"><button class="b go" data-a="open">Open my dashboard</button><button class="b" data-a="ownplan">Make my own program</button></div></section></div>`);
    countUp(main);
  }

  /* ---------- Train: the calendar ---------- */
  function train(dir) {
    const p = profile(), t = today(), rel = Math.round((cal.at - t) / 864e5), V = cal.view, on = V === 'day' ? (rel === 0 ? 'today' : rel === 1 ? 'tomorrow' : '') : V, mon = E.monday(cal.at);
    const title = V === 'day' ? (rel === 0 ? 'Today' : rel === 1 ? 'Tomorrow' : rel === -1 ? 'Yesterday' : dt(cal.at, { weekday: 'long' })) : V === 'week' ? (mon === E.monday(t) ? 'This week' : mon === E.addDays(E.monday(t), 7) ? 'Next week' : 'Week of ' + dm(mon)) : dt(cal.at, { month: 'long', year: 'numeric' });
    const sub = V === 'day' ? dt(cal.at, { weekday: 'long', day: 'numeric', month: 'long' }) : V === 'week' ? dm(mon) + ' to ' + dm(E.addDays(mon, 6)) : 'Tap a day to open it';
    main.innerHTML = L10n.html(`<div class="in"><div style="max-width:460px">${seg('cal', [['today', 'Today'], ['tomorrow', 'Tomorrow'], ['week', 'Week'], ['month', 'Month']], on)}</div><div class="row sp" style="margin-top:24px"><div class="${dir || ''}"><h1 tabindex="-1">${title}</h1><p class="sub">${sub}</p></div><div class="row"><button class="ib" data-a="shift" data-v="-1" aria-label="Earlier">${ico('left')}</button><button class="ib" data-a="shift" data-v="1" aria-label="Later">${ico('right')}</button></div></div><a class="prg" href="#programs">${ico('list')}<span class="g"><b>${PG.name()}</b><span class="lb">Training program</span></span><span class="sky">Change</span></a><div class="${dir || 'up'}" id="cal">${{ day, week, month }[V](p)}</div></div>`);
    countUp(main);
  }
  function day(p) {
    const W = E.week(p, sessions(), cal.at, now()), d = W.find(x => x.at === cal.at), pl = E.plan(p, mode(p, cal.at)), f = E.food(p, weight()), n = nextUp(p, Math.max(cal.at, E.addDays(today(), -1)));
    const strip = `<div class="strip">${W.map(x => `<button data-a="goto" data-v="${x.at}" class="${x.today ? 'now' : ''}" aria-pressed="${x === d}" aria-label="${dt(x.at)}, ${say(x)}"><span class="lb">${dt(x.at, { weekday: 'short' })}</span><b>${new Date(x.at).getDate()}</b>${mk(x)}</button>`).join('')}</div>`;
    const restDay = cal.at < E.dayStart(p.since) ? '<div class="panel"><h2>Before you started</h2><p class="sub" style="margin-top:4px">Nothing was planned for this day.</p></div>' : `<div class="panel"><h2>Rest day</h2><p class="sub" style="margin-top:4px">Eat well and sleep well. Easy cardio is fine and does not reduce muscle growth.${n && pl.days[n.n] ? ` Next is ${sn(pl.days[n.n].label)}, on ${dt(n.d.at, { weekday: 'long' })}.` : ''}</p></div>`;
    return `${strip}<div class="col" style="margin-top:24px">${draft && d.today ? running() : ''}${d.done.map(doneCard).join('')}${d.plan.map(x => feature(d, x, p, W)).join('')}${d.plan.length || d.done.length ? '' : restDay}</div>
      <section class="two"><div>${d.plan.map(x => pl.days[x.n] ? `<h2 style="margin-bottom:4px">Exercises</h2>${exRows(pl.days[x.n], p)}` : '').join('') || d.done.map(s => `<h2 style="margin-bottom:4px">What you did</h2>${entries(s)}`).join('') || `<h2>Your week</h2><div style="margin-top:16px">${muscles(pl, doneSets(W.flatMap(x => x.done)))}</div>`}</div><div><div class="row sp"><h2>Food</h2><a class="tx row" href="#food" style="text-decoration:none">Details</a></div>${f.ask ? NOFOOD : `<div class="n" style="font-size:40px;line-height:48px;margin:4px 0 12px">${N(f.kcal)}<small>kcal</small></div>${macros(f)}`}</div></section>`;
  }
  const entries = s => `<div class="list">${s.entries.map(e => `<div class="li">${E.BY[e.ex] ? thumb(e.ex) : ''}<span class="g"><b>${nm(e.ex)}</b><br><span class="lb">${raw(e.sets.map(x => x.w ? L10n.text(`${kg(x.w)} kg × ${x.r}`) : x.r).join(sep()))}</span></span></div>`).join('')}</div>`;

  const WHY = { keep: 'Improving, so the sets stay the same', held: 'Holding strength while losing fat is a good result', more: 'Stalled with good recovery, so add sets', less: 'Stalled with poor recovery, so do fewer', miss: 'Stalled, but too many sessions were missed to add sets', nocheck: 'Stalled. Fill in the weekly check-in to get a suggestion' };
  const reviewBox = rv => `<h2>Four-week review</h2><p class="sub" style="margin-top:4px">You did ${Math.round(rv.adherence * 100)}% of planned sessions.${rv.recovery ? ` Recovery averaged ${rv.recovery.toFixed(1)} out of 5.` : ''}</p><div class="list" style="margin:8px 0 16px">${rv.rows.map(r => `<div class="li"><span class="g"><b>${E.MUSCLES[r.m]}</b><br><span class="lb">${WHY[r.why]}</span></span><span class="r"><b>${r.from === r.to ? r.to : r.from + ' to ' + r.to} sets</b><br><span class="lb ${r.change > 1 ? 'good' : ''}">${r.change >= 0 ? '+' : '−'}${Math.abs(r.change).toFixed(1)}% strength</span></span></div>`).join('')}</div><button class="b go" data-a="apply">Apply and start a new block</button>`;
  function week(p) {
    const W = E.week(p, sessions(), cal.at, now()), cur = W.some(d => d.today), md = mode(p, cal.at), pl = E.plan(p, md), done = W.flatMap(d => d.done), rv = E.review(p, sessions(), checks(), now()), c = S.docs['c-' + E.weekKey(cal.at)], past = W[6].at < today();
    const slow = cur && md === 'normal' && E.needsRecovery(sessions(), checks(), now());
    return `${slow ? '<section class="panel"><h2>Consider a recovery week</h2><p class="sub" style="margin:4px 0 16px">At least two lifts dropped 5% or more in their last two sessions, and your check-in is low. A recovery week halves the sets and keeps the loads.</p><button class="b go" data-a="wk" data-v="recover">Switch to a recovery week</button></section>' : ''}
      <section class="two" style="margin-top:16px"><div class="list ag">${W.map((d, i) => { const s = d.done[0], x = d.plan[0], P = x && pl.days[x.n]; return `<button class="up ${d.today ? 'now' : ''}" style="--n:${i}" data-a="goto" data-v="${d.at}"><span class="d"><span class="lb">${dt(d.at, { weekday: 'short' })}</span><b>${new Date(d.at).getDate()}</b></span>${mk(d)}<span>${s || P ? `<h3>${s ? esc(s.name) : P.label}</h3>` : '<span class="sub">Rest</span>'}${s ? `<span class="lb">Done, ${one(setCount(s), 'set', 'sets')}</span>` : P ? `<span class="lb ${x.missed ? 'warn' : ''}">${x.missed ? 'Missed. Open to do it today' : P.minutes + ' min, ' + mains(P)}</span>` : ''}</span>${ico('right')}</button>`; }).join('')}</div>
      <div class="col" style="gap:24px"><div><h2 style="margin-bottom:4px">Sets per muscle</h2><p class="lb" style="margin-bottom:16px">${done.length || cur || past ? 'Done and planned. Aim for 10 or more to grow.' : 'Planned. Aim for 10 or more to grow.'}</p>${muscles(pl, done.length || cur || past ? doneSets(done) : null)}${low(pl) ? `<p class="lb" style="margin-top:12px">${low(pl)}</p>` : ''}</div>
      ${cur ? `<div><h3 style="margin-bottom:8px">Type of week</h3>${seg('wk', [['normal', 'Normal'], ['recover', 'Recovery'], ['busy', 'Busy']], md)}<p class="lb" style="margin-top:8px">${{ normal: 'Your full plan.', recover: 'Half the sets with the same loads.', busy: 'Just enough sets to hold on to your muscle.' }[md]}</p></div>` : ''}</div></section>
      ${cur && rv.due && rv.rows.length ? `<section>${reviewBox(rv)}</section>` : ''}
      ${cur ? `<section style="max-width:560px"><h2>Weekly check-in</h2>${c && redo !== 'check' ? `<div class="mx" style="grid-template-columns:repeat(3,1fr)">${stat(c.sleep + '<small>/5</small>', 'sleep')}${stat(c.sore + '<small>/5</small>', 'soreness')}<div style="border:0"><div class="n">${c.drive}<small>/5</small></div><div class="lb">motivation</div></div></div><button class="tx" data-a="recheck">Change it</button>` : `<p class="sub" style="margin:4px 0 20px">Your answers decide whether a stalled muscle gets more sets or fewer.</p><div class="col" style="gap:20px">${[['sleep', 'Sleep', 'Poor', 'Great'], ['sore', 'Soreness', 'None', 'Severe'], ['drive', 'Motivation', 'Low', 'High']].map(([k, l, a, b]) => `<div><div class="row sp" style="margin-bottom:8px"><h3>${l}</h3><span class="lb">1 = ${a}, 5 = ${b}</span></div>${seg('chk-' + k, [1, 2, 3, 4, 5].map(n => [n, n]), chk[k])}</div>`).join('')}<button class="b go" data-a="checkin">Save check-in</button></div>`}</section>` : ''}`;
  }
  function month(p) {
    const d0 = new Date(cal.at); d0.setDate(1); const m = d0.getMonth(), pl = E.plan(p); let at = E.monday(d0.getTime()), h = DAYS.map(d => `<span class="lb">${d}</span>`).join(''), k = 0;
    do { for (const d of E.week(p, sessions(), at, now())) { const s = d.done[0], x = d.plan[0], n = s ? sn(s.name) : x && pl.days[x.n] ? sn(pl.days[x.n].label) : ''; k++; h += `<button class="${new Date(d.at).getMonth() === m ? '' : 'out'} ${d.today ? 'now' : ''}" data-a="goto" data-v="${d.at}" aria-label="${dt(d.at)}, ${n || sn('Rest')}, ${say(d)}"><b>${new Date(d.at).getDate()}</b>${mk(d)}<small>${short(n)}</small></button>`; } at = E.addDays(at, 7); } while (new Date(at).getMonth() === m && k < 42);
    return `<div class="mo">${h}</div><div class="meta" style="margin-top:20px"><span><span class="mk ok">${ico('check')}</span>Done</span><span><span class="mk"></span>Planned</span><span><span class="mk miss"></span>Missed</span></div>`;
  }

  /* ---------- Food ---------- */
  function food() {
    const p = profile(), f = E.food(p, weight()), W = weighs(), tr = E.weightTrend(p, W, now()), last = W[W.length - 1];
    const weigh = `<div><h2>Body weight</h2><div class="row sp" style="margin:8px 0 16px"><div class="n">${kg(weight())}<small>kg</small><div class="lb" style="font-family:inherit;letter-spacing:0">${last ? dt(last.at) : ''}</div></div>${spark(W.slice(-12).map(w => w.kg))}</div>${aim(p, 1)}<form id="weigh" style="margin-top:16px" class="row"><input class="f" id="wkg" inputmode="decimal" autocomplete="off" placeholder="Today’s weight, kg" aria-label="Weight, kg"><button class="b go">Save</button></form>
      ${f.ask ? '' : tr ? `<div class="card" style="margin-top:16px"><p>You are ${Math.abs(tr.kgWeek) < .05 ? 'holding steady' : `${tr.kgWeek > 0 ? 'gaining' : 'losing'} about ${Math.abs(tr.kgWeek).toFixed(1)} kg a week`}. ${tr.step ? `That is off target for your goal, so try ${tr.step > 0 ? '100 kcal more' : '100 kcal less'} a day.` : 'That fits your goal, so keep the same calories.'}</p>${tr.step ? `<button class="b go sm" data-a="kcal" data-v="${tr.step}" style="margin-top:12px">Change my calories</button>` : ''}</div>` : '<p class="lb" style="margin-top:12px">Weigh in once or twice a week, in the morning. After three weigh-ins over two weeks, the app checks if your calories fit your goal.</p>'}</div>`;
    main.innerHTML = L10n.html(`<div class="in"><h1 tabindex="-1">Food</h1>${f.ask ? `<section>${NOFOOD}</section><section class="two"><div class="col" style="gap:32px">${FD.tally(f)}${FD.extras}</div>${weigh}</section>` : `
      <section class="two"><div><p class="lb">Eat each day</p><div class="n" style="font-size:72px;line-height:80px">${N(f.kcal)}<small style="font-size:20px">kcal</small></div><p class="sub">${why(f, p)}</p></div><div class="col" style="align-self:end;gap:20px">${macros(f)}<div class="row wrap"><button class="b sm" data-a="kcal" data-v="-100">${ico('minus')}100 kcal</button><button class="b sm" data-a="kcal" data-v="100">${ico('plus')}100 kcal</button>${p.kcalAdj ? '<button class="tx" data-a="kcal" data-v="0">Reset</button>' : ''}</div></div></section>
      <section>${FD.tally(f)}</section>
      <section class="two"><div>${FD.sample(f)}</div><div class="col" style="gap:32px;align-content:start">${FD.extras}${weigh}</div></section>
      <section><h2>How sure is this number?</h2><p class="sub" style="margin-top:8px">It is a starting estimate from the <a href="https://doi.org/10.1093/ajcn/51.2.241">Mifflin-St Jeor equation</a> plus your activity. Real needs can differ by a few hundred calories, so let your weight trend correct it. The app never goes below what your body burns at rest, or more than 500 kcal under what you burn in a day.</p>${FD.credit}</section>`}</div>`);
    countUp(main);
  }

  const FD = Food({ S, E, L10n, main, $, esc, ico, sheet, close, toast, fmt, raw, sn, num, kg, seg, N, meter: v => meter(v), today, profile: () => profile(), target: () => E.food(profile(), weight()), again: () => { const y = scrollY; render(' '); scrollTo(0, y); } });

  /* ---------- Active workout ---------- */
  const SAY = {
    first: t => `First time. Pick a ${t.body ? 'version' : 'load'} you can lift ${t.lo}–${t.hi} times with ${t.rir[0]}–${t.rir[1]} reps left.`, load: () => 'You hit the top of the range last time, so the load goes up.', reps: t => `The next weight up is a big jump, so aim for up to ${t.hi} reps first.`,
    bwreps: t => `You hit the top of the range, so aim for up to ${t.hi} reps.`, harder: () => 'You reached 30 reps. Add weight or swap to a harder exercise.', hold: () => 'Same load. Try to add one rep.', low: () => 'You fell below the range last time. Repeat this load once more.',
    drop: () => 'Two sessions below the range, so the load comes down.', break: () => 'Four weeks or more since last time, so start about 10% lighter.', other: () => 'Worked out from your last sets of this exercise, for the new reps.'
  };
  function disks(w) {
    if (!(w > 20)) return `<div class="disks"><span class="lb">${w === 20 ? 'Empty 20 kg bar' : 'Loads include a 20 kg bar'}</span></div>`;
    const { out, left } = E.plates(w, 20);
    return `<div class="disks">${out.map(p => `<i class="${p < 15 ? 'q' : ''}" style="height:${{ 25: 48, 20: 48, 15: 42, 10: 36, 5: 30 }[p] || 24}px">${p}</i>`).join('')}<span class="lb">each side${left ? `, ${left} kg short` : ''}</span></div>`;
  }
  const others = () => draft.id ? sessions().filter(s => s.id !== draft.id && s.at < draft.at) : sessions();
  const tgt = i => { const it = draft.items[i], x = E.BY[it.ex], t = E.target(it.ex, others(), profile(), draft.at || now(), it.rg); t.body = x.eq === 'bw' || x.eq === 'band'; return t; };
  function groups() { // supersets share a screen
    const g = [], used = new Set();
    draft.items.forEach((it, i) => { if (used.has(i)) return; used.add(i); const j = it.pair ? draft.items.findIndex((x, k) => !used.has(k) && x.ex === it.pair) : -1; if (j >= 0) used.add(j); g.push(j >= 0 ? [i, j] : [i]); });
    return g;
  }
  const part = g => { const s = g.flatMap(i => draft.items[i].sets); return s.filter(x => x.ok).length / s.length; };
  // The set being worked on: the one the person opened, or the next one not done. Supersets alternate.
  function active(g) {
    if (open && g.includes(open[0]) && draft.items[open[0]].sets[open[1]]) return open;
    const L = Math.max(...g.map(i => draft.items[i].sets.length));
    for (let j = 0; j < L; j++) for (const i of g) { const s = draft.items[i].sets[j]; if (s && !s.ok) return [i, j]; }
    return null;
  }
  function dflt(i, j, k, t) {
    const s = draft.items[i].sets[j]; if (num(s[k]) !== null) return String(s[k]);
    if (k === 'w') return t.body ? '0' : '';
    if (k === 'rir') return String(t.rir[0]);
    return String(t.last && t.why === 'hold' ? Math.min(t.hi, t.last.sets[Math.min(j, t.last.sets.length - 1)].r + 1) : t.lo);
  }
  const clock = () => { const s = Math.max(0, Math.floor((now() - (draft.t0 || now())) / 1000)), h = Math.floor(s / 3600); return (h ? h + ':' + String(Math.floor(s / 60) % 60).padStart(2, '0') : Math.floor(s / 60)) + ':' + String(s % 60).padStart(2, '0'); };

  function setsHTML(i, a) {
    const it = draft.items[i], x = E.BY[it.ex], t = tgt(i), u = x.eq === 'db' ? 'kg each' : t.body ? 'added kg' : 'kg';
    return it.sets.map((s, j) => {
      if (a && a[0] === i && a[1] === j) {
        const w = dflt(i, j, 'w', t), r = dflt(i, j, 'r', t), l = Math.min(4, +dflt(i, j, 'rir', t)), sp = (k, v, un, st, n) => `<div class="stp"><button data-a="bump" data-k="${k}" data-i="${i}" data-j="${j}" data-v="${-st}" aria-label="Less ${n}">${ico('minus')}</button><label><input id="${k}-${i}-${j}" data-k="${k}" data-i="${i}" data-j="${j}" inputmode="${k === 'w' ? 'decimal' : 'numeric'}" autocomplete="off" value="${esc(v)}" placeholder="0" aria-label="${n}, set ${j + 1}"><span class="lb">${un}</span></label><button data-a="bump" data-k="${k}" data-i="${i}" data-j="${j}" data-v="${st}" aria-label="More ${n}">${ico('plus')}</button></div>`;
        return `<div class="ed"><div class="row sp"><h3>Set ${j + 1} of ${it.sets.length}</h3><span class="lb">Target ${t.lo}–${t.hi} reps</span></div><div class="pair">${sp('w', w, u, x.step, 'weight')}${sp('r', r, 'reps', 1, 'reps')}</div><div><span class="lb">Reps you had left</span><div class="seg">${[0, 1, 2, 3, 4].map(n => `<button data-a="rir" data-i="${i}" data-j="${j}" data-v="${n}" aria-pressed="${n === l}">${n === 4 ? '4+' : n}</button>`).join('')}</div></div><button class="b go full" style="min-height:56px" data-a="done" data-i="${i}" data-j="${j}">${ico('check')}${s.ok ? 'Save set' : 'Complete set'}</button></div>`;
      }
      const jst = just && just[0] === i && just[1] === j;
      return s.ok ? `<button class="sl ok ${jst ? 'just' : ''}" data-a="openset" data-i="${i}" data-j="${j}" aria-label="Set ${j + 1} done. Edit"><span class="c">${ico('check')}</span><b>${num(s.w) ? kg(num(s.w)) + ' kg × ' : ''}${esc(s.r)}</b><span class="lb">${esc(s.rir)} left</span></button>`
        : `<button class="sl" data-a="openset" data-i="${i}" data-j="${j}" aria-label="Set ${j + 1}, to do"><span class="c">${j + 1}</span><b>${num(s.w) ? kg(num(s.w)) + ' kg × ' : ''}${t.lo}–${t.hi}</b><span></span></button>`;
    }).join('');
  }
  function workout(dir) {
    if (!draft) { location.hash = 'home'; return; }
    const G = groups(); draft.cur = Math.min(draft.cur || 0, G.length - 1); const cur = draft.cur, g = G[cur], a = active(g);
    const label = x => x.map(k => nm(draft.items[k].ex)).join(' and ');
    main.innerHTML = L10n.html(`<div class="in" id="wk"><div class="top"><div class="row sp"><button class="ib" data-a="leave" aria-label="Close workout">${ico('x')}</button><div style="text-align:center"><h3>${esc(draft.name)}</h3><p class="lb" id="clock">${draft.id ? 'Editing ' + dt(draft.at) : clock()}</p></div><button class="tx" data-a="finish" style="min-width:44px">${draft.id ? 'Save' : 'Finish'}</button></div>
      <div class="segs">${G.map((x, i) => `<button data-a="step" data-v="${i}" class="${part(x) === 1 ? 'all' : ''}" style="--f:${part(x) * 100}%" aria-label="${label(x)}, ${Math.round(part(x) * 100)}% done" ${i === cur ? 'aria-current="step"' : ''}></button>`).join('')}</div></div>
      <div class="side"><div class="col" style="gap:4px">${G.map((x, i) => `<button class="li" data-a="step" data-v="${i}" ${i === cur ? 'aria-current="step"' : ''}>${thumb(draft.items[x[0]].ex)}<span class="g"><b>${label(x)}</b><br><span class="lb">${x.reduce((n, k) => n + draft.items[k].sets.filter(s => s.ok).length, 0)} of ${x.reduce((n, k) => n + draft.items[k].sets.length, 0)} sets</span></span>${part(x) === 1 ? `<span class="mk ok">${ico('check')}</span>` : ''}</button>`).join('')}</div></div>
      <div class="main ${dir || 'up'}">${g.length > 1 ? '<p class="lb sky" style="margin-bottom:12px">Superset. Alternate one set of each.</p>' : ''}${g.map((i, n) => {
        const it = draft.items[i], x = E.BY[it.ex], t = tgt(i);
        return `<div style="${n ? 'margin-top:40px' : ''}"><div class="exh"><div><h1 tabindex="-1">${nm(it.ex)}</h1><p style="margin-top:4px;font-weight:600">${it.sets.length} × ${t.lo}–${t.hi} reps <span class="sub" style="font-weight:400">with ${t.rir[0]}–${t.rir[1]} left</span></p><p class="sub" style="margin-top:8px">${SAY[t.why](t)}${t.last ? ` Last time: ${raw(L10n.local(t.last.sets.map(s => (s.w ? kg(s.w) + ' × ' : '') + s.r).join(sep())))}.` : ''}</p></div>${Moves.has(it.ex) ? `<button class="demo" data-a="how" data-ex="${it.ex}" aria-label="How to do it">${Moves.draw(it.ex)}<i>${ico('play')}</i></button>` : thumb(it.ex)}</div><div class="pills"><button data-a="how" data-ex="${it.ex}">${ico('play')}How to do it</button><button data-a="note" data-ex="${it.ex}">${ico('edit')}${note(it.ex) ? 'Edit note' : 'Add a note'}</button></div>${note(it.ex) ? `<p class="nt">${raw(esc(note(it.ex)))}</p>` : ''}${x.eq === 'bb' ? `<div id="disks-${i}"></div>` : ''}<div class="sets" id="sets-${i}">${setsHTML(i, a)}</div>
        <div class="tools"><button data-a="set+" data-i="${i}">${ico('plus')}Add set</button><button data-a="set-" data-i="${i}">${ico('minus')}Remove</button><button data-a="swap" data-i="${i}">${ico('swap')}Swap</button><button data-a="pain" data-i="${i}">${ico('pain')}It hurts</button></div></div>`;
      }).join('')}<button class="tx" data-a="addex" style="margin-top:12px">Add another exercise</button></div></div><div id="foot"><div class="in"></div></div>`);
    foot(); drawDisks(); tickClock();
  }
  function foot() {
    const G = groups(), cur = draft.cur, end = cur === G.length - 1, full = part(G[cur]) === 1;
    $('#foot .in').innerHTML = L10n.html(`${cur ? `<button class="b" data-a="step" data-v="${cur - 1}" aria-label="Previous exercise" style="padding:0 16px">${ico('left')}</button>` : ''}${end ? `<button class="b nx ${full ? 'go' : ''}" data-a="finish">${draft.id ? 'Save changes' : 'Finish workout'}</button>` : `<button class="b nx ${full ? 'go' : ''}" data-a="step" data-v="${cur + 1}">Next: ${nm(draft.items[G[cur + 1][0]].ex)}</button>`}`);
  }
  const drawDisks = () => { for (const el of $$('[id^=disks-]')) { const i = +el.id.slice(6), a = active(groups()[draft.cur]), j = a && a[0] === i ? a[1] : 0; el.innerHTML = L10n.html(disks(num(draft.items[i].sets[j].w))); } };
  function redrawSets() {
    const g = groups()[draft.cur], a = active(g); for (const i of g) $('#sets-' + i).innerHTML = L10n.html(setsHTML(i, a));
    groups().forEach((x, k) => { const b = $$('.segs button')[k]; b.style.setProperty('--f', part(x) * 100 + '%'); b.classList.toggle('all', part(x) === 1); const L = $$('.side .li')[k]; $('.lb', L).textContent = L10n.text(`${x.reduce((n, i) => n + draft.items[i].sets.filter(s => s.ok).length, 0)} of ${x.reduce((n, i) => n + draft.items[i].sets.length, 0)} sets`); });
    foot(); drawDisks(); return a;
  }
  let ck; function tickClock() { clearInterval(ck); if (draft && !draft.id) ck = setInterval(() => { const e = $('#clock'); if (!e || !draft) return clearInterval(ck); e.textContent = L10n.text(clock()); }, 1000); }

  const fresh = (ex, n, pair, o) => { const rg = o && (o.rg || o.lo && { lo: o.lo, hi: o.hi, ...(o.split ? { split: true } : {}) }), t = E.target(ex, sessions(), profile(), now(), rg); return { ex, pair, ...(rg ? { rg } : {}), ...(o && o.rest ? { rest: o.rest } : {}), sets: Array.from({ length: n }, () => ({ w: t.load > 0 ? kg(t.load) : '', r: '', rir: '' })) }; };
  function start(n) {
    if (draft) return location.hash = 'workout';
    const p = profile(), d = E.plan(p, mode(p, now())).days[n];
    draft = { day: n, ...(d.prog ? { prog: d.prog, pd: d.wd } : {}), name: d.label, cur: 0, t0: now(), items: d.items.map(i => fresh(i.ex, i.sets, i.pair, i)) }; open = null; just = null; keepDraft(); location.hash = 'workout';
  }
  function completeSet(i, j) {
    const it = draft.items[i], s = it.sets[j], x = E.BY[it.ex], t = tgt(i), was = s.ok;
    for (const k of ['w', 'r', 'rir']) s[k] = dflt(i, j, k, t);
    if (num(s.w) === null || (!t.body && num(s.w) === 0)) { s.w = ''; $(`#w-${i}-${j}`).focus(); return toast('Enter the weight for this set first.'); }
    if (!(num(s.r) >= 1)) { $(`#r-${i}-${j}`).focus(); return toast('Enter at least 1 rep.'); }
    s.w = kg(num(s.w)); s.r = String(Math.round(num(s.r))); s.rir = String(Math.min(10, Math.round(num(s.rir)))); s.ok = true;
    for (const n of it.sets.slice(j + 1)) if (!n.ok) n.w = s.w; // carry a changed load to the sets still to do
    open = null; just = [i, j]; keepDraft(); $('#toast').hidden = true; const a = redrawSets(); just = null;
    if (!draft.id && !was) { const L = (it.rest || (x.type === 'c' && profile().goal === 'strength' ? E.RULES.restHeavy : E.RULES.rest[x.type])) * 1000 * (it.pair ? .5 : 1); rest = { end: now() + L, len: L }; tick(); }
    const f = a ? $(`[data-a=done][data-i="${a[0]}"][data-j="${a[1]}"]`) : $('#foot .go'); if (f) f.focus({ preventScroll: true });
    const ed = $('.ed'); if (ed) ed.scrollIntoView({ block: 'nearest', behavior: still.matches ? 'auto' : 'smooth' });
  }
  function finish(sure) {
    const left = draft.items.flatMap(i => i.sets).filter(s => !s.ok).length, any = draft.items.some(i => i.sets.some(s => s.ok));
    if (!any) return toast('Complete at least one set first.');
    if (left && !sure && !draft.id) return sheet('Finish now?', `<div class="col"><button class="b go" data-a="finish!">Finish workout</button><button class="b" data-a="close">Keep training</button></div>`, `${one(left, 'set is', 'sets are')} not done. They will not be logged.`);
    const E2 = draft.items.map(it => ({ ex: it.ex, ...(it.rg ? { rg: [it.rg.lo, it.rg.hi] } : {}), sets: it.sets.filter(s => s.ok).map(s => ({ w: num(s.w) || 0, r: num(s.r) || 1, rir: num(s.rir) || 0 })) })).filter(e => e.sets.length);
    const at = draft.at || now(), id = draft.id || 's-' + at, edit = !!draft.id, name = draft.name, dur = edit ? draft.dur : draft.t0 ? Math.max(1, Math.round((now() - draft.t0) / 6e4)) : 0, all = draft.items.reduce((a, i) => a + i.sets.length, 0);
    const doc = { k: 's', id, at, day: draft.day, ...(draft.prog ? { prog: draft.prog, pd: draft.pd } : {}), name, entries: E2 }, rgs = Object.fromEntries(draft.items.map(i => [i.ex, i.rg])); if (dur) doc.dur = dur;
    S.save(id, doc); draft = null; open = null; rest = null; tick(); keepDraft(); close();
    if (edit) { const n = award(); location.hash = 'progress'; return toast(n.length ? 'Trophy earned: ' + sn(n[0].name) + '.' : 'Changes saved. Your targets are updated.'); }
    won = { id, name, dur, sets: setCount(doc), all, kg: lifted(doc), tro: award(), next: E2.map(e => ({ ex: e.ex, t: E.target(e.ex, sessions(), profile(), now(), rgs[e.ex]) })) };
    view = 'won'; render(); scrollTo(0, 0);
  }
  function wonScreen() {
    const up = won.next.filter(x => ['load', 'reps', 'bwreps'].includes(x.t.why)).length;
    main.innerHTML = L10n.html(`<div class="in" style="max-width:720px"><div class="row up" style="gap:24px;margin-top:16px"><div style="width:120px;flex:none">${ring(won.sets / won.all * 100, `<span class="good">${ico('check').replace('class="i"', 'class="i" style="width:44px;height:44px;transform:none"')}</span>`, true)}</div><div><h1 tabindex="-1">Workout complete</h1><p class="sub" style="margin-top:4px">${sn(won.name)}, ${won.sets} of ${won.all} sets</p></div></div>
      <div class="st up" style="--n:3;margin-top:24px">${stat(N(won.sets), won.sets === 1 ? 'hard set' : 'hard sets')}${won.kg ? stat(tons(won.kg), 'lifted') : ''}${won.dur ? stat(N(won.dur) + '<small>min</small>', 'duration') : ''}${up ? stat(N(up), up === 1 ? 'exercise moves up' : 'exercises move up') : ''}</div>${won.id ? `<button class="b full up" style="--n:4;margin-top:8px" data-a="share" data-id="${esc(won.id)}">Share this workout</button>` : ''}
      ${(won.tro || []).map((t, i) => `<section class="panel win up" style="--n:${4 + i}">${T.cup(t.mark, t.tier)}<div><p class="lb sky">Trophy earned</p><h2>${esc(t.name)}</h2></div><div class="ban">${skin(t.skin)}</div><button class="b" data-a="useskin" data-v="${t.skin}">${skinId() === t.skin ? 'Banner in use' : 'Use this banner'}</button></section>`).join('')}
      <section class="up" style="--n:5"><h2>Next time</h2><div class="list" style="margin-top:4px">${won.next.map(x => `<div class="li">${thumb(x.ex)}<span class="g"><b>${nm(x.ex)}</b><br><span class="lb">${SAY[x.t.why]({ ...x.t, body: 0 })}</span></span><b class="r ${x.t.why === 'load' ? 'good' : ''}">${x.t.load > 0 ? kg(x.t.load) + ' kg<br>' : ''}${x.t.lo}–${x.t.hi}</b></div>`).join('')}</div></section><section><button class="b go full" data-a="open">Done</button></section></div>`);
    countUp(main);
  }
  let tk;
  function tick() {
    clearTimeout(tk); const el = $('#rest'), on = rest && draft && view === 'app' && tab() === 'workout'; document.body.classList.toggle('resting', !!on); document.body.classList.toggle('free', !!on && !active(groups()[draft.cur]));
    if (!on) { el.hidden = true; return; }
    const ms = rest.end - now(), s = Math.ceil(ms / 1000);
    if (s < -20) { rest = null; return tick(); }
    if (s <= 0 && !rest.rang) { rest.rang = 1; if (S.disk && s > -3) S.disk.buzz(); }
    el.hidden = false; $('#rest-t').textContent = L10n.text(s > 0 ? Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0') : 'Go'); $('#rest-h').textContent = L10n.text(s > 0 ? 'Rest' : 'Time to lift');
    const a = active(groups()[draft.cur]); $('#rest-n').textContent = L10n.text(a ? `Next: set ${a[1] + 1}${groups()[draft.cur].length > 1 ? ', ' + nmLow(draft.items[a[0]].ex) : ''}` : 'Next exercise');
    $('#rest-v').style.strokeDashoffset = 100 - Math.max(0, Math.min(1, ms / rest.len)) * 100; $('#rest-v').style.opacity = ms > 0 ? 1 : 0; tk = setTimeout(tick, 200);
  }

  /* ---------- Progress ---------- */
  function progress() {
    const p = profile(), ss = sessions(), used = E.EX.filter(e => ss.some(s => s.entries.some(x => x.ex === e.id)));
    if (!ss.length) { main.innerHTML = L10n.html(`<div class="in"><h1 tabindex="-1">Progress</h1><div class="panel" style="margin-top:24px;display:grid;justify-items:start;gap:8px"><h2>Your charts start with one workout</h2><p class="sub">Finish a session to see strength trends, records and weekly sets here.</p><button class="b go" data-a="open" style="margin-top:12px">Go to today’s workout</button></div></div>`); return; }
    if (!used.some(e => e.id === pickEx)) pickEx = used.slice().sort((a, b) => E.history(b.id, ss).length - E.history(a.id, ss).length)[0].id;
    const first = E.monday(Math.min(p.since || now(), ss[0].at)), t0 = range ? Math.max(first, E.addDays(E.monday(now()), -7 * (range - 1))) : first, inR = ss.filter(s => s.at >= t0), wks = Math.min(26, Math.round((E.monday(now()) - t0) / WEEK) + 1);
    let missed = 0; const bars = [], plan = E.plan(p), goal = plan.days.reduce((a, d) => a + d.items.reduce((b, i) => b + i.sets, 0), 0);
    for (let w = wks - 1; w >= 0; w--) { const at = E.addDays(E.monday(now()), -7 * w), W = E.week(p, ss, at, now()); missed += W.reduce((a, d) => a + d.plan.filter(x => x.missed).length, 0); const D = W.flatMap(d => d.done); bars.push({ at, sets: D.reduce((a, s) => a + setCount(s), 0), n: D.length }); }
    const comp = inR.length + missed ? Math.round(inR.length / (inR.length + missed) * 100) : 0, durs = inR.filter(s => s.dur), sel = wsel !== null && bars[wsel] ? wsel : bars.length - 1, top = Math.max(goal, ...bars.map(b => b.sets), 1), B = bars[sel];
    const h = E.history(pickEx, ss).filter(x => x.at >= t0), H = h.length ? h : E.history(pickEx, ss).slice(-1), v = H.map(x => E.best(x.sets)), g = v.length > 1 ? (v[v.length - 1] / v[0] - 1) * 100 : null, loaded = H.some(x => x.sets.some(s => s.w > 0)), tg = E.target(pickEx, ss, p, now());
    const prs = used.map(e => { let b = null; for (const x of E.history(e.id, ss)) for (const s of x.sets) if (s.w > 0 && (!b || E.e1rm(s.w, s.r, s.rir) > b.e)) b = { e: E.e1rm(s.w, s.r, s.rir), s, at: x.at }; return b && { ex: e, ...b }; }).filter(Boolean).sort((a, b) => b.at - a.at || b.e - a.e).slice(0, 5);
    const W = E.week(p, ss, now(), now()), dn = doneSets(W.flatMap(d => d.done)), rv = E.review(p, ss, checks(), now()), lv = {}; for (const m in dn) lv[m] = dn[m] / Math.max(1, plan.totals[m]);
    main.innerHTML = L10n.html(`<div class="in"><div class="row sp wrap" style="gap:16px"><h1 tabindex="-1">Progress</h1><div style="flex:0 1 340px">${seg('range', [[4, '4 weeks'], [12, '12 weeks'], [0, 'All time']], range)}</div></div>
      <section class="row up" style="gap:24px;align-items:center"><div style="width:120px;flex:none">${ring(comp, `<div class="n" style="font-size:28px;line-height:32px">${N(comp)}%</div>`, comp >= 100)}</div><div><h2>${comp >= 80 ? 'You are staying consistent' : 'Sessions completed'}</h2><p class="sub" style="margin-top:4px">You did ${inR.length} of ${one(inR.length + missed, 'planned session', 'planned sessions')}${range ? ' in this period' : ''}.</p></div></section>
      <div class="st up" style="margin-top:8px;--n:1">${stat(N(inR.length), inR.length === 1 ? 'workout' : 'workouts')}${stat(N(inR.reduce((a, s) => a + setCount(s), 0)), 'hard sets')}${stat(tons(inR.reduce((a, s) => a + lifted(s), 0)), 'lifted')}${stat(durs.length ? N(Math.round(durs.reduce((a, s) => a + s.dur, 0) / durs.length)) + '<small>min</small>' : '–', 'average workout')}</div>
      <section class="up" style="--n:2"><button class="row" data-a="pickex" style="min-height:44px" aria-label="Choose exercise. Now ${nm(pickEx)}"><h2>${nm(pickEx)}</h2><span class="sky dn" style="rotate:90deg;display:grid">${ico('right')}</span></button>
        <div class="row wrap" style="gap:8px 40px;margin-top:8px;align-items:end">${loaded ? stat(N(Math.round(v[v.length - 1] * 10) / 10) + '<small>kg</small>', 'estimated one-rep max') : stat(Math.max(...H[H.length - 1].sets.map(s => s.r)), 'best reps last time')}${g === null ? '' : stat(`<span class="${g > 0 ? 'good' : ''}">${g >= 0 ? '+' : '−'}${Math.abs(g).toFixed(1)}%</span>`, 'in this period')}${stat(`${tg.load > 0 ? kg(tg.load) + '<small>kg ×</small> ' : ''}${tg.lo}–${tg.hi}`, 'next target')}</div>
        ${v.length > 1 && loaded ? '<div class="ch" id="chart"></div>' : '<p class="none">The chart starts after a second session with weight in this period.</p>'}<p class="lb" style="margin-top:8px">The estimate uses load, reps and reps left. It is less accurate above about 10 reps.</p></section>
      <section class="two"><div><h2>Weekly sets</h2><p class="sub" style="margin-top:4px" id="wk-say">${wkSay(B, goal)}</p><div class="wks"><u style="bottom:${goal / top * 100}%"></u>${bars.map((b, i) => `<button data-a="bar" data-v="${i}" class="${i === sel ? 'sel' : ''}" aria-label="Week of ${dm(b.at)}, ${one(b.sets, 'set', 'sets')}"><i style="height:${b.sets / top * 100}%"></i></button>`).join('')}</div><div class="row sp lb" style="margin-top:8px"><span>${dm(bars[0].at)}</span><span>This week</span></div><p class="lb" style="margin-top:4px">The dashed line is your plan of ${goal} sets.</p></div>
      <div><h2>Personal records</h2>${prs.length ? `<div class="list" style="margin-top:4px">${prs.map(x => `<button class="li" data-a="lift" data-v="${x.ex.id}">${thumb(x.ex.id)}<span class="g"><b>${nm(x.ex.id)}</b><br><span class="lb">${dm(x.at)}</span></span><span class="r"><b>${kg(x.s.w)} kg × ${x.s.r}</b><br><span class="lb">${x.e.toFixed(1)} kg max</span></span></button>`).join('')}</div>` : '<p class="none">Records show here once you log sets with weight.</p>'}</div></section>
      <section class="two"><div><h2>Muscles this week</h2><p class="lb" style="margin:4px 0 16px">Sets done and planned</p>${muscles(plan, dn)}</div><div class="map" style="max-width:340px;width:100%;justify-self:center;align-self:center">${body(lv)}</div></section>
      <section>${rv.due && rv.rows.length ? reviewBox(rv) : `<h2>Four-week review</h2><p class="sub" style="margin-top:4px">${rv.due ? 'Log an exercise at least four times to get your review.' : `Your next review is on ${dt(rv.dueAt, { weekday: 'long', day: 'numeric', month: 'long' })}. It checks each muscle and suggests more, fewer or the same number of sets.`}</p>`}</section>
      <section><h2>All workouts</h2><div class="list" style="margin-top:4px">${ss.slice().reverse().slice(0, 60).map(sessionRow).join('')}</div></section></div>`);
    if ($('#chart')) line($('#chart'), H.map((x, i) => ({ t: x.at, v: v[i], label: dm(x.at), sub: dm(x.at) + ', ' + (s => kg(s.w) + ' kg × ' + s.r)(x.sets.slice().sort((a, b) => E.e1rm(b.w, b.r, b.rir) - E.e1rm(a.w, a.r, a.rir))[0]) })), 'kg');
    progress.bars = bars; progress.goal = goal; countUp(main);
  }
  const wkSay = (b, goal) => `${b.at === E.monday(now()) ? 'This week' : 'Week of ' + dm(b.at)}: ${one(b.sets, 'set', 'sets')} in ${one(b.n, 'workout', 'workouts')}`;

  /* ---------- Trophies, banners and picture ---------- */
  const me = () => S.docs.me || {}, who = () => me().name || S.name, got = () => (S.docs.tro && S.docs.tro.got) || {}, goals = () => S.list('g');
  const saveMe = f => { const m = copy(me()); f(m); S.save('me', { ...m, k: 'm', at: now() }); };
  const face = () => me().img ? `<img src="${esc(me().img)}" alt="">` : who() ? raw(esc(who()[0].toUpperCase())) : ico('user');
  const owns = id => id === 'base' || !!got()[id] || goals().some(g => g.id === id && g.ok), skinId = () => owns(me().skin) ? me().skin : 'base';
  const skin = (id = skinId(), plain) => { const L = goals(), i = L.findIndex(g => g.id === id); return i < 0 ? T.draw(id) : T.draw('goal', { ...L[i], plain }, i); };
  const sep = () => L10n.lang === 'ar' ? '، ' : ', ';
  const goalName = g => `${nm(g.ex)}: ${g.w ? kg(g.w) + '\u00a0kg\u00a0×\u00a0' + g.r : g.r + ' reps'}`;
  // Adds newly earned trophies to the record and returns them. A trophy is never taken back.
  function award() {
    const p = profile(), r = T.check(E, sessions(), checks(), p), have = got(), add = T.LIST.filter(t => r[t.id].at !== null && !have[t.id]).map(t => ({ ...t, skin: t.id }));
    if (add.length) S.save('tro', { k: 't', at: now(), got: { ...have, ...Object.fromEntries(add.map(t => [t.id, r[t.id].at])) } });
    for (const g of goals()) if (!g.ok) { const x = T.goal(E, g, sessions()); if (x.at) { S.save(g.id, { ...g, ok: x.at }); add.unshift({ id: g.id, name: goalName(g), mark: '★', tier: 3, skin: g.id }); } }
    return add;
  }
  const amount = (t, v) => t.of === 1 && t.unit !== 'sessions' ? 'Not yet' : `${Math.min(t.of, Math.floor(v * 10) / 10)} of ${t.of}${t.unit === '%' ? '%' : ' ' + t.unit}`;
  const meter = v => `<span class="mt"><i style="width:${Math.max(2, Math.min(100, v * 100))}%"></i></span>`;
  const goalRow = g => { const x = T.goal(E, g, sessions()); return `<button class="li" data-a="goal" data-id="${esc(g.id)}"><span class="cw">${T.cup('★', 3, !g.ok)}</span><span class="g"><b>${esc(goalName(g))}</b><br><span class="lb">${g.ok ? 'Done on ' + dm(g.ok) : x.n ? `Best so far ${kg(x.n)} of ${kg(x.of)} ${x.unit}` : 'No sets logged yet'}</span>${g.ok ? '' : meter(x.n / x.of)}</span>${ico('right')}</button>`; };
  const troRow = (t, r) => `<button class="li" data-a="trophy" data-id="${t.id}"><span class="cw">${T.cup(t.mark, t.tier, true)}</span><span class="g"><b>${t.name}</b><br><span class="lb">${t.of === 1 && t.unit !== 'sessions' ? t.how : amount(t, r.n)}</span>${meter(r.n / t.of)}</span>${ico('right')}</button>`;
  function nextUps() {
    const r = T.check(E, sessions(), checks(), profile()), L = T.LIST.filter(t => !got()[t.id]).sort((a, b) => r[b.id].n / b.of - r[a.id].n / a.of), G = goals().filter(g => !g.ok).slice(-2);
    return L.length || G.length ? `<div class="list" style="margin-top:4px">${G.map(goalRow).join('')}${L.slice(0, 3 - G.length).map(t => troRow(t, r[t.id])).join('')}</div>` : '<p class="none">You earned every trophy. Set a goal of your own to win another banner.</p>';
  }
  const shelf = () => { const h = got(), L = T.LIST.filter(t => h[t.id]).sort((a, b) => h[b.id] - h[a.id] || b.tier - a.tier); return `<span class="cups">${[...goals().filter(g => g.ok).slice(-1).map(() => T.cup('★', 3)), ...L.map(t => T.cup(t.mark, t.tier)), ...T.LIST.filter(t => !h[t.id]).map(t => T.cup(t.mark, t.tier, true))].slice(0, 4).join('')}</span><b>${L.length}<span class="sub"> of ${T.LIST.length}</span></b>`; };
  function trophies() {
    const h = got(), r = T.check(E, sessions(), checks(), profile()), n = Object.keys(h).filter(k => T.BY[k]).length, G = goals().slice().sort((a, b) => !!a.ok - !!b.ok || b.at - a.at);
    main.innerHTML = L10n.html(`<div class="in"><div class="row" style="gap:12px"><a class="ib" href="#profile" aria-label="Back to Profile" style="color:inherit">${ico('left')}</a><h1 tabindex="-1">Trophies</h1></div>
      <p class="sub" style="margin-top:12px">Every trophy unlocks a banner for your profile. You have ${n} of ${T.LIST.length}.</p>
      <section class="up"><div class="row sp"><h2>Your goals</h2><button class="tx" data-a="newgoal">Add a goal</button></div>${G.length ? `<div class="list" style="margin-top:4px">${G.map(goalRow).join('')}</div>` : '<div class="panel" style="margin-top:8px;display:grid;justify-items:start;gap:12px"><p class="sub">Pick a lift and a weight to reach. When you do it in a workout, you win a blue trophy and a banner with your number on it.</p><button class="b go sm" data-a="newgoal">Set my first goal</button></div>'}</section>
      <section class="up" style="--n:2"><h2>All trophies</h2><div class="tg">${T.LIST.map(t => `<button data-a="trophy" data-id="${t.id}" class="${h[t.id] ? '' : 'off'}">${T.cup(t.mark, t.tier, !h[t.id])}<b>${t.name}</b><span class="lb">${h[t.id] ? dm(h[t.id]) : amount(t, r[t.id].n)}</span></button>`).join('')}</div></section>
      <p class="lb" style="margin-top:24px">Trophies reward training that fits your plan. There are none for losing weight, training on rest days or training through pain.</p></div>`);
  }
  function trophySheet(t, when, how, n, extra) {
    sheet(esc(t.name), `<div class="ban ${when ? '' : 'off'}" style="margin-top:16px">${skin2(t)}${when ? '' : `<span class="lk">${ico('lock')}</span>`}</div><p class="lb" style="margin-top:8px">Banner: ${sn(t.skinName)}</p><p style="margin-top:12px">${how}</p>${when ? '' : `<p class="sub" style="margin-top:4px">${n}</p>`}<div class="col">${when ? `<button class="b go" data-a="useskin" data-v="${esc(t.skin)}">${skinId() === t.skin ? 'Banner in use' : 'Use this banner'}</button>` : ''}${extra || ''}</div>`, when ? 'Earned on ' + dt(when, { day: 'numeric', month: 'long', year: 'numeric' }) : 'Not earned yet');
  }
  const skin2 = t => { const i = goals().findIndex(g => g.id === t.skin); return i < 0 ? T.draw(t.skin) : T.draw('goal', goals()[i], i); };
  function bannerSheet() {
    const L = [['base', 'Midnight', true], ...goals().filter(g => g.ok).map(g => [g.id, goalName(g), true]), ...T.LIST.slice().sort((a, b) => !!got()[b.id] - !!got()[a.id]).map(t => [t.id, t.skin, !!got()[t.id]])], cur = skinId();
    sheet('Your banner', `<div class="bans">${L.map(([id, n, ok]) => `<button data-a="${ok ? 'useskin' : 'trophy'}" data-v="${esc(id)}" data-id="${esc(id)}" aria-pressed="${id === cur}" aria-label="${sn(n)}${ok ? '' : ', locked'}"><span class="ban ${ok ? '' : 'off'}">${skin(id)}${ok ? (id === cur ? `<span class="lk on">${ico('check')}</span>` : '') : `<span class="lk">${ico('lock')}</span>`}</span><span class="lb">${esc(n)}</span></button>`).join('')}</div>`, 'Win trophies to unlock more.');
  }
  // A starting point for a new goal: 10% above the heaviest set so far
  function goalHint(ex) {
    const x = E.BY[ex], s = E.history(ex, sessions()).flatMap(h => h.sets), top = s.filter(y => y.w > 0).sort((a, b) => b.w - a.w || b.r - a.r)[0];
    if (top) return { w: kg(Math.max(top.w + x.step, Math.round(top.w * 1.1 / x.step) * x.step)), r: String(Math.min(top.r, 8)) };
    return s.length ? { w: '0', r: String(Math.max(...s.map(y => y.r)) + 5) } : { w: x.eq === 'bw' ? '0' : '', r: x.eq === 'bw' ? '10' : '5' };
  }
  function goalSheet() {
    if (goals().filter(g => !g.ok).length >= 5) return toast('Finish or remove one of your 5 goals first.');
    const list = [...new Set([...E.plan(profile()).days.flatMap(d => d.items.map(i => i.ex)), ...sessions().slice(-20).flatMap(s => s.entries.map(e => e.ex))])].filter(x => E.BY[x]), opt = x => `<option value="${x.id}">${nm(x.id)}</option>`, h = goalHint(list[0]);
    sheet('New goal', `<form id="goalf" class="col" style="margin-top:16px"><label class="fl"><span class="lb">Exercise</span><select class="f" id="gl-ex"><optgroup label="Your exercises">${list.map(x => opt(E.BY[x])).join('')}</optgroup><optgroup label="More exercises">${E.EX.filter(x => !x.off && !list.includes(x.id)).map(opt).join('')}</optgroup></select></label><div class="row" style="align-items:end"><label class="fl" style="flex:1"><span class="lb">Weight, kg</span><input class="f" id="gl-w" inputmode="decimal" autocomplete="off" value="${h.w}"></label><label class="fl" style="flex:1"><span class="lb">Reps</span><input class="f" id="gl-r" inputmode="numeric" autocomplete="off" value="${h.r}"></label></div><p class="lb">Use 0 kg for body weight only.</p><p class="err" id="gl-m" role="alert"></p><button class="b go">Save goal</button></form>`, 'Reach it in a workout to win its trophy and banner.');
  }
  function saveGoal() {
    const ex = $('#gl-ex').value, w = num($('#gl-w').value), r = num($('#gl-r').value), bad = m => { $('#gl-m').textContent = L10n.text(m); };
    if (w === null || w > 500) return bad('Enter a weight from 0 to 500 kg.'); if (!(r >= 1 && r <= 50)) return bad('Enter 1 to 50 reps.');
    if (w === 0 && E.BY[ex].eq !== 'bw') return bad('Enter the weight you want to lift.');
    const g = { k: 'g', id: 'g-' + now(), at: now(), ex, w: Math.round(w * 100) / 100, r: Math.round(r) };
    if (sessions().some(s => T.reach(g, s))) return bad('You already did this. Aim a little higher.');
    S.save(g.id, g); close(); render(' '); toast('Goal saved. Good luck.');
  }
  // Some names bring a surprise, and every trophy with it.
  async function named(name) {
    const id = Extra.which(name); if (!id) return false;
    close(); await Extra.play(id, still.matches);
    S.save('tro', { k: 't', at: now(), got: { ...Object.fromEntries(T.LIST.map(t => [t.id, now()])), ...got() } });
    if (tab() === 'trophies') render(' '); else location.hash = 'trophies'; toast('You unlocked every trophy.'); return true;
  }
  /* Picture: chosen on the device, cropped here, and saved as a small square without its location data */
  let pic = null;
  function meSheet() {
    pic = null;
    sheet('Edit profile', `<form id="mef" class="col" style="margin-top:16px"><div class="row" style="gap:16px"><span class="av xl">${face()}</span><div class="col" style="gap:8px;flex:1"><label class="b sm" style="cursor:pointer">${me().img ? 'Choose another photo' : 'Choose a photo'}<input type="file" id="phf" accept="image/*" class="vh"></label>${me().img ? '<button type="button" class="tx err" data-a="nophoto">Remove photo</button>' : ''}</div></div><p class="err" id="ph-m" role="alert"></p><label class="fl"><span class="lb">Name</span><input class="f" id="me-n" maxlength="24" autocomplete="given-name" value="${esc(who() || '')}" placeholder="Your first name"></label><button class="b go">Save</button></form>`, S.disk ? 'Your picture and name stay on this phone.' : 'Only you can see your picture and name.');
  }
  function pickPhoto(file) {
    const bad = () => { const m = $('#ph-m'); if (m) m.textContent = L10n.text('This file could not be opened as a picture. Try a JPG or PNG.'); }, rd = new FileReader();
    rd.onerror = bad; rd.onload = () => { const im = new Image(); im.onerror = bad; im.onload = () => im.naturalWidth ? cropSheet(im) : bad(); im.src = rd.result; }; rd.readAsDataURL(file);
  }
  const SIDE = 256;
  function drawPic() { // keeps the picture covering the whole square
    const s = SIDE / Math.min(pic.im.naturalWidth, pic.im.naturalHeight) * pic.z, w = pic.im.naturalWidth * s, h = pic.im.naturalHeight * s;
    pic.x = Math.min(0, Math.max(SIDE - w, pic.x)); pic.y = Math.min(0, Math.max(SIDE - h, pic.y));
    const c = $('#crop').getContext('2d'); c.fillStyle = '#111722'; c.fillRect(0, 0, SIDE, SIDE); c.imageSmoothingQuality = 'high'; c.drawImage(pic.im, pic.x, pic.y, w, h);
  }
  function zoomPic(z) { const k = z / pic.z; pic.x = SIDE / 2 - (SIDE / 2 - pic.x) * k; pic.y = SIDE / 2 - (SIDE / 2 - pic.y) * k; pic.z = z; drawPic(); }
  function cropSheet(im) {
    const nameNow = $('#me-n') ? $('#me-n').value : '';
    const s = SIDE / Math.min(im.naturalWidth, im.naturalHeight); pic = { im, z: 1, x: (SIDE - im.naturalWidth * s) / 2, y: (SIDE - im.naturalHeight * s) / 2, name: nameNow };
    sheet('Move and zoom', `<div class="crop"><canvas id="crop" width="${SIDE}" height="${SIDE}" aria-label="Your picture. Drag to move it."></canvas></div><input type="range" id="zoom" min="1" max="4" step=".01" value="1" style="--f:0%;margin-top:16px" aria-label="Zoom"><div class="col"><button class="b go" data-a="savephoto">Use this photo</button><button class="b" data-a="me">Cancel</button></div>`, 'Drag the photo until your face is in the circle.');
    drawPic(); const c = $('#crop'), on = new Map();
    c.addEventListener('pointerdown', e => { c.setPointerCapture(e.pointerId); on.set(e.pointerId, [e.clientX, e.clientY]); });
    c.addEventListener('pointermove', e => {
      const o = on.get(e.pointerId); if (!o || !pic) return; const k = SIDE / c.clientWidth, P = [...on.values()], far = () => { const [a, b] = [...on.values()]; return Math.hypot(a[0] - b[0], a[1] - b[1]); }, d0 = P.length > 1 ? far() : 0;
      pic.x += (e.clientX - o[0]) * k / P.length; pic.y += (e.clientY - o[1]) * k / P.length; on.set(e.pointerId, [e.clientX, e.clientY]);
      if (d0) { zoomPic(Math.min(4, Math.max(1, pic.z * far() / d0))); $('#zoom').value = pic.z; $('#zoom').style.setProperty('--f', (pic.z - 1) / 3 * 100 + '%'); } else drawPic();
    });
    for (const t of ['pointerup', 'pointercancel']) c.addEventListener(t, e => on.delete(e.pointerId));
  }
  function savePhoto() {
    let img = ''; for (const ql of [.86, .7, .5]) { img = $('#crop').toDataURL('image/jpeg', ql); if (img.length < 45000) break; }
    const n = pic.name.trim().slice(0, 24); pic = null; saveMe(m => { m.img = img; if (n && n !== S.name) m.name = n; }); close(); render(' '); named(n).then(y => y || toast('Profile picture saved.'));
  }

  /* ---------- Profile ---------- */
  const PAPERS = [['Weekly sets per muscle matter most, with shrinking returns', 'Pelland 2025', '10.1007/s40279-025-02344-w'], ['Ten or more sets per muscle per week is the growth guideline', 'Currier 2026', '10.1249/mss.0000000000003897'], ['Beyond about 8 direct sets in one session, extra benefit is hard to detect', 'Remmert 2026', '10.1007/s40279-026-02590-6'], ['Sets that end closer to failure grow slightly more muscle', 'Robinson 2024', '10.1007/s40279-024-02069-2'], ['Adding reps works about as well as adding load', 'Plotkin 2022', '10.7717/peerj.14142'], ['Resting more than 60 seconds gives a small advantage', 'Singer 2024', '10.3389/fspor.2024.1429789'], ['A planned week off did not improve growth, so none is scheduled', 'Coleman 2024', '10.7717/peerj.16777'], ['Protein gains level off near 1.6 g per kg per day', 'Morton 2017', '10.1136/bjsports-2017-097608'], ['A deficit of about 500 kcal a day prevented muscle gain', 'Murphy 2021', '10.1111/sms.14075'], ['Resting calories come from sex, age, height and weight', 'Mifflin 1990', '10.1093/ajcn/51.2.241']];
  function answer(x, p) {
    const v = p[x.id]; if (x.id === 'bw') return kg(weight()) + ' kg';
    if (x.days) return v.map(i => DAYS[i]).join(', '); if (x.many) return (v || []).map(m => E.MUSCLES[m]).join(', ') || 'None'; if (x.n) return v ? v + ' ' + x.n.u : 'Not set';
    return x.id === 'risk' ? (v ? 'Condition reported, cleared' : 'Nothing reported') : (x.o.find(o => o[0] === v) || [, ''])[1];
  }
  function prof() {
    const p = profile(), row = x => `<button class="li" style="min-height:56px" data-a="change" data-v="${x.id}"><span class="g">${x.name}</span><b class="r">${esc(answer(x, p))}</b>${ico('right')}</button>`, own = !!E.using(p), vis = Q.filter(x => x.id !== 'ok' && (!x.show || x.show(p)) && !(own && ['wd', 'min', 'cur', 'prio'].includes(x.id)));
    main.innerHTML = L10n.html(`<div class="in"><div class="pf"><div class="ban">${skin()}</div><div class="row" style="gap:16px;align-items:flex-end"><button class="av xl" data-a="me" aria-label="Change your picture or name">${face()}<span class="cam">${ico('camera')}</span></button><div style="padding-bottom:4px"><h1 tabindex="-1">${who() ? raw(esc(who())) : 'Profile'}</h1></div><button class="ib" data-a="me" aria-label="Change your name" style="margin-inline-start:auto">${ico('edit')}</button></div><p class="sub" style="margin-top:8px">Training since ${dt(p.since, { day: 'numeric', month: 'long', year: 'numeric' })}</p><div class="row" style="margin-top:16px"><button class="b sm" style="flex:1" data-a="me">Edit profile</button><button class="b sm" style="flex:1" data-a="banners">Change banner</button></div></div>
      <section><div class="row sp"><h2>Trophies</h2><a class="tx row" href="#trophies" style="text-decoration:none">See all</a></div><a class="shelf" href="#trophies" aria-label="${Object.keys(got()).length} of ${T.LIST.length} trophies earned">${shelf()}</a></section>
      <section class="two"><div>${['Plan'].map(g => `<h2>Your plan</h2><div class="list"><a class="li" href="#programs" style="min-height:56px;color:inherit;text-decoration:none"><span class="g">Training program</span><b class="r">${PG.name()}</b>${ico('right')}</a>${vis.filter(x => x.g === g).map(row).join('')}</div>`).join('')}</div><div><h2>Your body</h2><div class="list">${vis.filter(x => x.g !== 'Plan').map(row).join('')}</div><p class="lb" style="margin-top:12px">Tap an answer to change it. Your calories and plan update at once.</p></div></section>
      <section><h2>Your own exercises</h2>${mine().some(x => !x.off) ? `<div class="list">${mine().filter(x => !x.off).map(x => `<button class="li" data-a="ownex" data-id="${esc(x.id)}">${thumb(x.id)}<span class="g"><b>${nm(x.id)}</b><br><span class="lb">${E.MUSCLES[x.main]}</span></span>${ico('right')}</button>`).join('')}</div>` : '<p class="sub" style="margin-top:4px">Add a machine or a lift that is not in the list.</p>'}<button class="b sm" data-a="newex" style="margin-top:12px">${ico('plus')}Create my own exercise</button></section>
      <section class="two"><div><h2>What the plan is based on</h2><div class="list">${PAPERS.map(([t, a, d]) => `<div class="li" style="min-height:52px"><span class="g">${t}</span><a class="r" href="https://doi.org/${d}" style="white-space:nowrap">${a}</a></div>`).join('')}</div><p class="lb" style="margin-top:12px">Starting sets, load steps, activity factors and calorie changes are sensible defaults. No trial has tested this full plan. This is general information for healthy adults, not medical advice.</p></div>
      <div><h2>Language</h2><div class="list" style="margin:4px 0 32px"><button class="li" style="min-height:56px" data-a="lang"><span class="g">App language</span><b class="r">${raw(L10n.NAMES[L10n.lang])}</b>${ico('right')}</button></div><h2>Your data</h2><p id="where" class="sub" style="margin:4px 0 16px"></p>${S.disk && S.read(':bk', 0) ? `<p class="lb" style="margin:-8px 0 16px">Last backup: ${dt(S.read(':bk', 0), { day: 'numeric', month: 'long', year: 'numeric' })}</p>` : ''}<div class="col" style="gap:8px"><button class="b" data-a="export">${S.disk ? 'Save a backup file' : 'Copy all my data'}</button><button class="b" data-a="restore">Restore a backup</button>${S.disk ? '' : '<button class="b" data-a="logout">Log out</button>'}<button class="b red" data-a="wipe">Delete all my data</button></div><p class="lb" style="margin-top:16px">Jimsoap ${VERSION}</p></div></section></div>`);
    status();
  }
  function status() {
    const el = $('#where'), local = S.where === 'local';
    if (el) el.textContent = L10n.text(S.disk ? 'Saved only on this phone. Save a backup file now and then, because deleting the app deletes your log.' : S.where === 'cloud' ? 'Saved to your private storage. It follows you to other devices.' : S.where === 'retry' ? 'Some changes are only on this device. They will be sent when the connection is back.' : S.where === 'opening' ? 'Connecting to your private storage.' : 'Saved only in this browser. Sign in to Claude to keep your log on every device.');
    if (S.where === 'opening') return;
    const b = $('#login'); b.disabled = false; b.textContent = L10n.text(S.disk ? 'Get started' : local ? 'Continue on this device' : S.name ? 'Continue as ' + raw(S.name) : 'Continue with your Claude account');
    $('#acct').textContent = L10n.text(S.disk ? 'Your log stays on this phone. There is no account to create.' : local ? 'You are not signed in to Claude, so your log stays in this browser.' : 'You are signed in through Claude, so there is no password to create. Only you can see your log.');
    $('#hello').textContent = L10n.text(complete(profile()) ? 'Welcome back. Your next workout is ready.' : 'Your training week, your calories and your next weight, worked out for you.');
  }

  /* ---------- Moving around ---------- */
  const tab = () => { const h = location.hash.slice(1); return TABS.includes(h) ? h : 'home'; };
  function render(dir) {
    learn();
    if (view === 'login') { scene('full'); return status(); }
    if (view === 'ask') { scene('ask'); return drawQ(dir || 'up'); }
    if (!complete(profile())) return enter();
    const t = tab(), nav = ['programs', 'build'].includes(t) ? 'train' : ['foods', 'supps'].includes(t) ? 'food' : t === 'trophies' ? 'profile' : t; scene('app'); tick(); if (S.disk) S.disk.awake(view === 'app' && t === 'workout');
    $$('#nav a').forEach(a => a.hash === '#' + nav ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
    if (view === 'ready') return ready();
    if (view === 'won') return wonScreen();
    ({ home, train, programs: () => PG.programs(), build: () => PG.build(), progress, profile: prof, food, foods: () => FD.foods(), supps: () => FD.supps(), workout, trophies })[t](dir);
  }
  function enter() {
    S.write(':in', 1); const p = profile();
    if (complete(p)) { view = 'app'; const old = !S.docs.tro, n = award(); render('up'); if (n.length) toast(old && n.length > 1 ? `You already earned ${n.length} trophies. See them in Profile.` : 'Trophy earned: ' + sn(n[0].name) + '.'); return; }
    if (p) return begin('missing', lacking(p).length ? lacking(p).map(x => x.id) : ['ok']);
    begin('full');
  }
  function toast(msg, back) {
    undo = back || null; clearTimeout(toastT); const el = $('#toast'); el.hidden = false; el.textContent = L10n.text(msg); el.classList.remove('up'); void el.offsetWidth; el.classList.add('up');
    if (back) { const b = document.createElement('button'); b.className = 'tx'; b.dataset.a = 'undo'; b.textContent = L10n.text('Undo'); el.append(b); }
    toastT = setTimeout(() => { el.hidden = true; undo = null; }, back ? 8000 : 4000);
  }
  function shift(by) {
    const d = new Date(cal.at); if (cal.view === 'month') { d.setDate(1); d.setMonth(d.getMonth() + by); } else d.setDate(d.getDate() + by * (cal.view === 'week' ? 7 : 1));
    cal.at = E.dayStart(d); train(by > 0 ? 'from-r' : 'from-l');
  }
  function move(at, n, to) {
    const key = E.weekKey(at), before = copy(profile()), day = E.addDays(E.monday(at), to);
    setP(p => { const m = p.moves || {}; p.moves = Object.fromEntries(Object.entries(m).filter(([k]) => k >= E.weekKey(now()))); p.moves[key] = { ...(m[key] || {}), [n]: to }; });
    close(); if (tab() === 'train') { cal = { view: 'day', at: day }; train('from-r'); } else render(' ');
    toast('Moved to ' + dt(day, { weekday: 'long' }) + '.', () => S.save('profile', before));
  }
  function resetDial(v) { const x = list()[q.i]; $('#q-range').value = v; $('#q-range').style.setProperty('--f', pctOf(x, Math.min(x.n.max, Math.max(x.n.min, v)))); $('#q-msg').textContent = ''; }
  function dial(by) { const x = list()[q.i], el = $('#q-' + x.id), v = Math.min(x.n.max, Math.max(x.n.min, (num(el.value) ?? x.n.d) + by * x.n.s)); el.value = L10n.dec(kg(v)); resetDial(v); }

  const ACT = {
    close, login: () => { if (location.hash !== '#workout') location.hash = 'home'; $('#hero').classList.add('lift'); $('#login').disabled = true; setTimeout(() => { $('#hero').classList.remove('lift'); enter(); }, still.matches ? 0 : 1000); },
    logout: () => { S.write(':in', null); view = 'login'; close(); $('#hero').innerHTML = L10n.html(UI.scene()); render(); scrollTo(0, 0); },
    opt: b => {
      if (busy) return; const x = list()[q.i], v = x.o[+b.dataset.v][0];
      if (x.many) { const a = ans[x.id] || []; if (a.includes(v)) ans[x.id] = a.filter(k => k !== v); else if (a.length < x.many) ans[x.id] = [...a, v]; else return $('#q-msg').textContent = L10n.text('You can choose up to 3.'); $('#q-msg').textContent = ''; b.setAttribute('aria-pressed', ans[x.id].includes(v)); return; }
      busy = true; ans[x.id] = v; $$('#ask .opt').forEach(o => o.setAttribute('aria-pressed', o === b)); setTimeout(nextQ, still.matches ? 0 : 320);
    },
    wd: b => { const i = +b.dataset.v, a = ans.wd || []; if (a.includes(i)) ans.wd = a.filter(k => k !== i); else if (a.length < 6) ans.wd = [...a, i]; else return $('#q-msg').textContent = L10n.text('Keep at least one rest day.'); $('#q-msg').textContent = ''; b.setAttribute('aria-pressed', ans.wd.includes(i)); S.write(':ans', ans); },
    less: () => dial(-1), plus: () => dial(1), next: nextQ,
    skipq: () => { const x = list()[q.i]; delete ans[x.id]; if (x.id === 'cur') ans.cur = 0; if (q.i + 1 < list().length) { q.i++; drawQ('from-r'); } else saveAnswers(); },
    back: () => { if (q.i) { q.i--; return drawQ('from-l'); } if (q.mode === 'full') { view = 'login'; $('#hero').innerHTML = L10n.html(UI.scene()); return render(); } if (complete(profile())) { ans = {}; S.write(':ans', null); view = 'app'; return render('from-l'); } view = 'login'; render(); },
    change: b => begin('one', [b.dataset.v]), open: () => { view = 'app'; won = null; if (tab() === 'home') { render('up'); scrollTo(0, 0); } else location.hash = 'home'; },
    cal: b => { const v = b.dataset.v, w = { day: 0, week: 1, month: 2 }, old = cal.at + w[cal.view], at = v === 'today' ? today() : v === 'tomorrow' ? E.addDays(today(), 1) : cal.at; cal = { view: w[v] ? v : 'day', at }; redo = null; train(at + w[cal.view] >= old ? 'from-r' : 'from-l'); $(`[data-a=cal][data-v=${v}]`).focus({ preventScroll: true }); },
    shift: b => { shift(+b.dataset.v); $(`[data-a=shift][data-v="${b.dataset.v}"]`).focus({ preventScroll: true }); },
    goto: b => { const at = +b.dataset.v, d = at < cal.at ? 'from-l' : 'from-r', was = cal.view, t = tab(); cal = { view: 'day', at }; if (t !== 'train') return location.hash = 'train'; train(d); if (was !== 'day') scrollTo(0, 0); else $(`.strip [data-v="${at}"]`).focus({ preventScroll: true }); },
    move: b => move(+b.dataset.at, +b.dataset.n, +b.dataset.to),
    moveask: b => { const at = +b.dataset.at, W = E.week(profile(), sessions(), at, now()); sheet('Move this session', `<div class="col">${W.map((o, i) => o.at >= today() && o.at !== at ? `<button class="b" style="justify-content:space-between" data-a="move" data-at="${at}" data-n="${b.dataset.n}" data-to="${i}"><span>${o.today ? 'Today' : dt(o.at, { weekday: 'long' })}</span><span class="lb">${o.plan.length || o.done.length ? 'Has a session' : 'Free'}</span></button>` : '').join('')}</div>`, 'It moves for this week only.'); },
    start: b => start(+b.dataset.n), resume: () => { location.hash = 'workout'; },
    detail: b => { const s = S.docs[b.dataset.id]; sheet(esc(s.name), `<div style="margin-top:12px">${entries(s)}</div><div class="row" style="margin-top:16px"><button class="b" style="flex:1" data-a="edit" data-id="${esc(s.id)}">${ico('edit')}Edit</button><button class="b red" style="flex:1" data-a="del" data-id="${esc(s.id)}">Delete</button></div><button class="b full" style="margin-top:8px" data-a="share" data-id="${esc(s.id)}">Share this workout</button>`, dt(s.at, { weekday: 'long', day: 'numeric', month: 'long' }) + (s.dur ? `, ${s.dur} minutes` : '')); },
    lift: b => { pickEx = b.dataset.v; if (tab() === 'progress') { progress(); $('[data-a=pickex]').scrollIntoView({ block: 'start', behavior: still.matches ? 'auto' : 'smooth' }); } else location.hash = 'progress'; },
    pickex: () => { const ss = sessions(); sheet('Choose an exercise', `<div class="list" style="margin-top:12px">${E.EX.filter(e => ss.some(s => s.entries.some(x => x.ex === e.id))).map(e => `<button class="li" data-a="setex" data-v="${e.id}">${thumb(e.id)}<b class="g">${nm(e.id)}</b>${e.id === pickEx ? `<span class="sky">${ico('check')}</span>` : ''}</button>`).join('')}</div>`); },
    setex: b => { pickEx = b.dataset.v; close(); const y = scrollY; progress(); scrollTo(0, y); },
    range: b => { range = +b.dataset.v; wsel = null; progress(); $(`[data-a=range][data-v="${range}"]`).focus({ preventScroll: true }); },
    bar: b => { wsel = +b.dataset.v; $$('.wks button').forEach((x, i) => x.classList.toggle('sel', i === wsel)); $('#wk-say').textContent = L10n.text(wkSay(progress.bars[wsel], progress.goal)); },
    wk: b => { setP(p => { p.wk = { key: E.weekKey(now()), mode: b.dataset.v }; }); train(' '); $(`.seg [data-a=wk][data-v=${b.dataset.v}]`).focus({ preventScroll: true }); },
    checkin: () => { if (!chk.sleep || !chk.sore || !chk.drive) return toast('Answer all three first.'); S.save('c-' + E.weekKey(now()), { k: 'c', at: now(), ...chk }); chk = {}; redo = null; train(' '); const n = award(); toast(n.length ? 'Trophy earned: ' + sn(n[0].name) + '. See it in Profile.' : 'Check-in saved.'); },
    recheck: () => { const c = S.docs['c-' + E.weekKey(now())]; chk = { sleep: c.sleep, sore: c.sore, drive: c.drive }; redo = 'check'; train(' '); },
    apply: () => { const before = copy(profile()), rv = E.review(before, sessions(), checks(), now()), g = E.using(before), g0 = g && copy(g); if (g) { S.save(g.id, E.retune(g, rv.rows)); setP(p => { p.blockStart = now(); }); render(' '); return toast('New block started.', () => { S.save(g0.id, g0); S.save('profile', before); learn(); }); } setP(p => { p.adj = p.adj || {}; for (const r of rv.rows) if (r.f !== 1) p.adj[r.m] = (p.adj[r.m] || 1) * r.f; p.blockStart = now(); }); render(' '); toast('New block started.', () => S.save('profile', before)); },
    kcal: b => { const v = +b.dataset.v, a = E.food(profile(), weight()), before = profile().kcalAdj || 0; setP(p => { p.kcalAdj = v ? before + v : 0; }); if (v && E.food(profile(), weight()).kcal === a.kcal) { setP(p => { p.kcalAdj = before; }); return toast(v < 0 ? 'This is the lowest safe target for you.' : 'This is the highest change available.'); } food(); },
    done: b => completeSet(+b.dataset.i, +b.dataset.j), openset: b => { open = [+b.dataset.i, +b.dataset.j]; redrawSets(); $('.ed').scrollIntoView({ block: 'nearest', behavior: still.matches ? 'auto' : 'smooth' }); },
    bump: b => { const { i, j, k } = b.dataset, t = tgt(+i), el = $(`#${k}-${i}-${j}`), v = Math.max(k === 'r' ? 1 : 0, (num(el.value) ?? num(dflt(+i, +j, k, t)) ?? 0) + +b.dataset.v); el.value = L10n.dec(kg(v)); draft.items[+i].sets[+j][k] = kg(v); keepDraft(); if (k === 'w') drawDisks(); },
    rir: b => { draft.items[+b.dataset.i].sets[+b.dataset.j].rir = b.dataset.v; keepDraft(); b.parentNode.querySelectorAll('button').forEach(o => o.setAttribute('aria-pressed', o === b)); },
    'set+': b => { const s = draft.items[+b.dataset.i].sets; s.push({ w: s[s.length - 1].w, r: '', rir: '' }); keepDraft(); redrawSets(); },
    'set-': b => { const s = draft.items[+b.dataset.i].sets; if (s.length < 2) return toast('Keep at least one set, or swap the exercise.'); s.pop(); open = null; keepDraft(); redrawSets(); },
    step: b => { const v = +b.dataset.v, d = v >= draft.cur ? 'from-r' : 'from-l'; draft.cur = v; open = null; keepDraft(); workout(d); scrollTo(0, 0); },
    swap: b => swapSheet(+b.dataset.i, false), pain: b => swapSheet(+b.dataset.i, true),
    swapto: b => {
      const i = +b.dataset.i, old = draft.items[i], to = b.dataset.to;
      if (!draft.id && !b.dataset.pain && draft.prog) PG.swapped(draft.prog, draft.pd, old.ex, to); else if (!draft.id && !b.dataset.pain) setP(p => { p.swaps = p.swaps || {}; const slot = Object.keys(p.swaps).find(k => p.swaps[k] === old.ex) || old.ex; if (slot === to) delete p.swaps[slot]; else p.swaps[slot] = to; });
      draft.items.forEach(x => { if (x.pair === old.ex) x.pair = to; }); draft.items[i] = fresh(to, old.sets.length, old.pair, old); open = null; close(); keepDraft(); workout('from-r');
    },
    skip: b => { const x = draft.items.splice(+b.dataset.i, 1)[0]; draft.items.forEach(y => { if (y.pair === x.ex) delete y.pair; }); if (!draft.items.length) draft = null; open = null; close(); keepDraft(); workout('from-r'); },
    leave: () => draft.id ? ACT.discard() : sheet('Leave this workout?', '<div class="col"><button class="b go" data-a="later">Keep for later</button><button class="b" data-a="close">Go back</button><button class="b red" data-a="discard">Discard workout</button></div>', 'Your completed sets are saved on this device until you finish.'),
    later: () => { close(); location.hash = 'home'; }, discard: () => { const e = draft.id; draft = null; open = null; rest = null; tick(); keepDraft(); close(); location.hash = e ? 'progress' : 'home'; }, finish: () => finish(), 'finish!': () => finish(true),
    trophy: b => { const t = T.BY[b.dataset.id], r = T.check(E, sessions(), checks(), profile())[t.id]; trophySheet({ name: t.name, skin: t.id, skinName: t.skin }, got()[t.id], t.how, amount(t, r.n)); },
    goal: b => { const g = S.docs[b.dataset.id], x = T.goal(E, g, sessions()); trophySheet({ name: goalName(g), skin: g.id, skinName: 'your own number' }, g.ok, `Lift this in one set during a workout.`, x.n ? `Best so far: ${kg(x.n)} ${x.unit}.` : 'No sets logged yet.', g.ok ? '' : `<button class="b red" data-a="delgoal" data-id="${esc(g.id)}">Remove goal</button>`); },
    delgoal: b => { const g = copy(S.docs[b.dataset.id]); S.drop(g.id); close(); render(' '); toast('Goal removed.', () => S.save(g.id, g)); },
    newgoal: goalSheet, banners: bannerSheet, me: meSheet, savephoto: savePhoto, nophoto: () => { saveMe(m => { delete m.img; }); render(' '); meSheet(); },
    useskin: b => { const v = b.dataset.v; saveMe(m => { m.skin = v; }); if (view === 'won') { $$('.win [data-a=useskin]').forEach(o => { o.textContent = L10n.text(o.dataset.v === v ? 'Banner in use' : 'Use this banner'); }); return toast('Banner changed.'); } close(); render(' '); toast('Banner changed.'); },
    lang: () => sheet('Language', `<div class="list" style="margin-top:12px">${Object.entries(L10n.NAMES).map(([k, n]) => `<button class="li" data-a="setlang" data-v="${k}" lang="${k}"><b class="g">${raw(n)}</b>${k === L10n.lang ? `<span class="sky">${ico('check')}</span>` : ''}</button>`).join('')}</div>`),
    setlang: b => { L10n.set(b.dataset.v); close(); $('#lg').textContent = L10n.NAMES[L10n.lang]; status(); if (view !== 'login') render(' '); toast('Language changed.'); },
    'rest+': () => { rest.rang = 0; rest.end = Math.max(rest.end, now()) + 30000; rest.len = Math.max(rest.len, rest.end - now()); tick(); }, rest0: () => { rest = null; tick(); },
    edit: b => { close(); if (draft) { location.hash = 'workout'; return toast('Finish or discard this workout first.'); } const s = S.docs[b.dataset.id]; draft = { id: s.id, at: s.at, dur: s.dur, day: s.day, ...(s.prog ? { prog: s.prog, pd: s.pd } : {}), name: s.name, cur: 0, items: s.entries.map(e => ({ ex: e.ex, ...(e.rg ? { rg: { lo: e.rg[0], hi: e.rg[1] } } : {}), sets: e.sets.map(x => ({ w: kg(x.w), r: String(x.r), rir: String(x.rir), ok: true })) })) }; open = null; keepDraft(); location.hash = 'workout'; },
    del: b => { const s = copy(S.docs[b.dataset.id]); S.drop(s.id); close(); render(' '); toast('Workout deleted.', () => S.save(s.id, s)); },
    how: b => howSheet(b.dataset.ex), note: b => noteSheet(b.dataset.ex), newex: newEx, addex: addSheet, share: b => shareSheet(b.dataset.id), sendcard: sendCard, see: b => { const k = b.dataset.v; see[k] = !see[k]; b.setAttribute('aria-checked', see[k]); drawCard(); },
    addto: b => { draft.items.push(fresh(b.dataset.ex, 3)); draft.cur = groups().length - 1; open = null; close(); keepDraft(); workout('from-r'); scrollTo(0, 0); },
    ownex: b => { const x = S.docs[b.dataset.id]; sheet(raw(x.name), `<p class="sub" style="margin-top:8px">Works your ${ml(x.main)}</p><div class="col"><button class="b red" data-a="delex" data-id="${esc(x.id)}">Remove exercise</button></div>`, 'Workouts you already did keep it.'); },
    delex: b => { const id = b.dataset.id, x = copy(S.docs[id]), used = sessions().some(s => s.entries.some(e => e.ex === id)) || goals().some(g => g.ex === id) || S.list('r').some(g => g.days.some(d => d.items.some(i => i.ex === id))) || draft && draft.items.some(i => i.ex === id); setP(p => { for (const k in p.swaps || {}) if (p.swaps[k] === id) delete p.swaps[k]; }); if (used) S.save(id, { ...x, off: true }); else S.drop(id); close(); render(' '); toast('Exercise removed.', () => S.save(id, x)); },
    holdkg: () => { setP(p => { p.goal = 'hold'; p.kcalAdj = 0; }); render(' '); toast('Your calories now hold this weight.'); },
    undo: () => { if (undo) undo(); undo = null; $('#toast').hidden = true; render(' '); },
    bklater: () => { S.write(':bks', now()); home(); toast('We will ask again in a week.'); },
    export: async () => { if (S.disk) { if (await S.disk.backup('jimsoap-backup-' + E.dayKey(now()) + '.json', JSON.stringify(Object.values(S.docs))) !== false) { S.write(':bk', now()); if (view === 'app' && ['home', 'profile'].includes(tab())) { const y = scrollY; render(' '); scrollTo(0, y); } } return; } try { await navigator.clipboard.writeText(JSON.stringify(Object.values(S.docs), null, 1)); toast('Copied. Paste it into any text file.'); } catch { toast('Copying was blocked by the browser.'); } },
    restore: () => sheet('Restore a backup', '<div class="col"><textarea class="f" id="bk" rows="4" aria-label="Backup text" placeholder="Paste your copied data here" style="padding:14px 16px;font-size:15px;font-weight:400;resize:vertical"></textarea><label class="b" style="cursor:pointer">Choose a backup file<input type="file" id="bkf" accept=".json,.txt,application/json,text/plain" style="position:absolute;opacity:0;width:1px;height:1px"></label><p class="err" id="bk-m" role="alert"></p><button class="b go" data-a="restore!">Restore</button></div>', 'Workouts and weigh-ins are added to this log. Your answers are replaced by the ones in the backup.'),
    'restore!': () => { const n = S.restore($('#bk').value); if (n === null) return $('#bk-m').textContent = L10n.text('This is not a Jimsoap backup. Paste the whole text or choose the file.'); close(); if (complete(profile())) { S.write(':ans', null); ans = {}; S.write(':in', 1); view = 'app'; award(); render('up'); } else enter(); toast(`Restored ${one(n, 'workout', 'workouts')}.`); },
    wipe: () => sheet('Delete all your data?', '<div class="col"><button class="b red" data-a="wipe!">Delete all my data</button><button class="b" data-a="close">Keep my data</button></div>', 'This removes your answers, weigh-ins, check-ins, trophies, picture and every workout. It cannot be undone.'),
    'wipe!': () => { S.wipe(); S.write(':bk', null); S.write(':bks', null); draft = null; ans = {}; rest = null; keepDraft(); PG.wipe(); learn(); S.write(':ans', null); ACT.logout(); }
  };
  Object.assign(ACT, FD.act, { ownplan: () => { view = 'app'; if (tab() === 'programs') render('up'); else location.hash = 'programs'; } });
  /* How to do it, notes, and exercises the person adds */
  function howSheet(ex) {
    const x = E.BY[ex], also = Object.keys(x.m).filter(m => m !== x.main), nt = Moves.note(ex);
    sheet(nm(ex), `${Moves.has(ex) ? `<div class="mv">${Moves.draw(ex)}</div>${nt ? `<p class="lb" style="margin-top:8px">${nt}</p>` : ''}<ol class="tips">${Moves.tips(ex).map(t => `<li>${t}</li>`).join('')}</ol>` : `<div class="row" style="gap:16px;margin-top:16px">${thumb(ex)}<p class="sub">You added this exercise, so there is no demo for it.</p></div>`}<p class="sub" style="margin-top:16px">Works your ${raw([x.main].map(ml).join(sep()))}</p>${also.length ? `<p class="sub">Also trains your ${raw(also.map(ml).join(sep()))}</p>` : ''}${note(ex) ? `<p class="nt">${raw(esc(note(ex)))}</p>` : ''}<div class="col"><button class="b full" data-a="note" data-ex="${ex}">${ico('edit')}${note(ex) ? 'Edit note' : 'Add a note'}</button></div>`);
  }
  const noteSheet = ex => sheet('Your note', `<form id="notef" data-ex="${ex}" class="col" style="margin-top:16px"><textarea class="f" id="nt-t" rows="3" maxlength="200" aria-label="Your note" placeholder="Seat on hole 4, narrow grip" style="padding:14px 16px;font-weight:500;resize:none">${esc(note(ex))}</textarea><button class="b go">Save note</button></form>`, 'It shows every time you do this exercise.');
  const KINDS = [['bb', 'Barbell'], ['db', 'Dumbbells'], ['mc', 'Machine or cable'], ['bw', 'Body weight'], ['band', 'Band']]; let ownFor = null;
  const PG = Program({ S, E, L10n, main, $, esc, ico, thumb, seg, sheet, close, toast, raw, nm, nmLow, muscles, dt, one, profile, setP, learn, now, today, KINDS, sep: () => sep(), again: () => { const y = scrollY; render(' '); scrollTo(0, y); } }); Object.assign(ACT, PG.act);
  function newEx(b) {
    ownFor = b.dataset.p ? { prog: 1 } : b.dataset.i ? { swap: +b.dataset.i } : draft && tab() === 'workout' ? { add: 1 } : null; const opts = (L, v) => L.map(([k, l]) => `<option value="${k}" ${k === v ? 'selected' : ''}>${l}</option>`).join(''), M = Object.entries(E.MUSCLES), sel = (id, l, o) => `<label class="fl"><span class="lb">${l}</span><select class="f" id="${id}">${o}</select></label>`;
    if (mine().filter(x => !x.off).length >= 40) return toast('You can add up to 40 exercises. Remove one first.');
    sheet('Create my own exercise', `<form id="ownf" class="col" style="margin-top:16px"><label class="fl"><span class="lb">Name</span><input class="f" id="ox-n" maxlength="40" autocomplete="off" placeholder="Glute bridge machine"></label>${sel('ox-m', 'Main muscle', opts(M, b.dataset.m || 'chest'))}${sel('ox-a', 'Also trains', '<option value="">Nothing else</option>' + opts(M))}${sel('ox-e', 'Equipment', opts(KINDS, 'mc'))}${sel('ox-t', 'Type', '<option value="i">Small lift, like a curl</option><option value="c">Big lift, like a press or a squat</option>')}<p class="err" id="ox-x" role="alert"></p><button class="b go">Save exercise</button></form>`, 'The app plans your reps, rest and next weight for it too.');
  }
  function saveOwn() {
    const name = $('#ox-n').value.replace(/[<>&"'`{}\u2061\u2062]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 40), main = $('#ox-m').value, also = $('#ox-a').value, bad = t => { $('#ox-x').textContent = L10n.text(t); };
    if (name.length < 2) return bad('Give it a name first.'); if (E.EX.some(x => !x.off && (x.name.toLowerCase() === name.toLowerCase() || L10n.text(x.name).toLowerCase() === name.toLowerCase()))) return bad('There is already an exercise with this name.');
    const id = 'x-' + now(); S.save(id, { k: 'x', id, at: now(), name, eq: $('#ox-e').value, type: $('#ox-t').value, main, ...(also && also !== main ? { also } : {}) }); learn(); const f = ownFor; ownFor = null; if (f && f.prog) return PG.add(id);
    if (draft && f && f.swap !== undefined) return ACT.swapto({ dataset: { i: String(f.swap), to: id } }); if (draft && f && f.add) return ACT.addto({ dataset: { ex: id } }); close(); render(' '); toast('Exercise added. Find it under Swap or Add in a workout.');
  }
  function addSheet() {
    const has = new Set(draft.items.map(i => i.ex)); sheet('Add another exercise', `<button class="b full" data-a="newex" style="margin-top:16px">${ico('plus')}Create my own exercise</button>${Object.keys(E.MUSCLES).map(m => { const L = E.options(m, profile().eq, 1).filter(o => !has.has(o.id)); return L.length ? `<h3 style="margin-top:20px">${E.MUSCLES[m]}</h3><div class="list">${L.map(o => `<button class="li" data-a="addto" data-ex="${o.id}">${thumb(o.id)}<b class="g">${nm(o.id)}</b>${ico('plus')}</button>`).join('')}</div>` : ''; }).join('')}`, 'It is added to this workout only.');
  }
  /* A picture of the workout, only when the person asks for it */
  let shot = null; const see = { name: true, kg: true };
  function shareSheet(id) {
    shot = { id, blob: null }; const sw = (k, l) => `<button class="li" data-a="see" data-v="${k}" role="switch" aria-checked="${see[k]}"><span class="g">${l}</span><span class="tg2"></span></button>`;
    sheet('Share this workout', `<canvas id="card" role="img" aria-label="Picture of your workout"></canvas><div class="list" style="margin-top:8px">${who() ? sw('name', 'Show my name') : ''}${sw('kg', 'Show my weights')}</div><div class="col"><button class="b go" data-a="sendcard">Share picture</button></div>`, 'Nothing is sent until you choose where to share it.'); drawCard();
  }
  function drawCard() {
    const s = S.docs[shot.id], x = L10n.text, L = goals(), i = L.findIndex(g => g.id === skinId()), g = L[i], h = got(), tro = [...T.LIST.filter(t => h[t.id] === s.at).map(t => x(t.name)), ...L.filter(o => o.ok === s.at).map(o => x(goalName(o)))], me1 = shot; s.at;
    const top = s.entries.map(e => { const b = e.sets.slice().sort((a, c) => E.e1rm(c.w, c.r, c.rir) - E.e1rm(a.w, a.r, a.rir))[0]; return [x(nm(e.ex)), see.kg && b.w ? x(`${kg(b.w)} kg × ${b.r}`) : x(`${e.sets.length} sets`)]; }), t = lifted(s);
    Card.draw($('#card'), { rtl: L10n.rtl, banner: i < 0 ? { b: skinId() } : { b: 'goal', h: String(i % 6), n: see.kg ? (g.w ? kg(g.w) : '×' + g.r) : '' }, name: see.name ? who() || '' : '', title: x(s.name), date: x(dt(s.at, { weekday: 'long', day: 'numeric', month: 'long' })), stats: [[String(setCount(s)), x('hard sets')], ...(see.kg && t ? [[x(t >= 10000 ? `${Math.round(t / 100) / 10} t` : `${fmt(t)} kg`), x('lifted')]] : []), ...(s.dur ? [[x(`${s.dur} min`), x('duration')]] : [])], lifts: top, tro: tro.length ? '★ ' + x('Trophy earned') + ': ' + tro.join(', ') : '', say: x('Trained with Jimsoap') });
    me1.blob = null; $('#card').toBlob(b => { me1.blob = b; }, 'image/png');
  }
  async function sendCard() {
    if (!shot || !shot.blob) return toast('One moment, the picture is almost ready.'); const f = new File([shot.blob], 'jimsoap-workout.png', { type: 'image/png' });
    let can = false; try { can = navigator.canShare && navigator.canShare({ files: [f] }) && matchMedia('(pointer:coarse)').matches; } catch {}
    if (can) try { await navigator.share({ files: [f] }); return close(); } catch (e) { if (e.name === 'AbortError') return; }
    const a = document.createElement('a'), u = URL.createObjectURL(f); a.href = u; a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(u), 60000); toast('Picture saved to your downloads.');
  }
  function swapSheet(i, pain) {
    const x = E.BY[draft.items[i].ex], L = E.options(x.main, profile().eq, 1).filter(o => !draft.items.some(y => y.ex === o.id));
    sheet(pain ? 'Stop this exercise' : 'Swap exercise', `<div class="list" style="margin-top:12px">${L.map(o => `<button class="li" data-a="swapto" data-i="${i}" data-to="${o.id}" ${pain ? 'data-pain="1"' : ''}>${thumb(o.id)}<span class="g"><b>${nm(o.id)}</b></span>${ico('right')}</button>`).join('') || '<p class="none">There is no other exercise for this muscle with your equipment.</p>'}</div>${pain ? '' : `<button class="b full" data-a="newex" data-i="${i}" data-m="${x.main}" style="margin-top:16px">${ico('plus')}Create my own exercise</button>`}${pain ? `<button class="b full" data-a="skip" data-i="${i}" style="margin-top:16px">Skip it today</button>` : ''}`, pain ? 'Try another exercise that feels fine. See a doctor or physiotherapist if the pain stays.' : `Choose another exercise for your ${ml(x.main)}. Your plan remembers it.`);
  }

  document.addEventListener('click', e => {
    const b = e.target.closest('[data-a]'); if (!b || b.disabled) return;
    if (b.dataset.a.startsWith('chk-')) { chk[b.dataset.a.slice(4)] = +b.dataset.v; b.parentNode.querySelectorAll('button').forEach(o => o.setAttribute('aria-pressed', o === b)); return; }
    ACT[b.dataset.a](b);
  });
  document.addEventListener('input', e => {
    const t = e.target; if (FD.input(t) || PG.input(t)) return;
    if (t.dataset.k) { draft.items[+t.dataset.i].sets[+t.dataset.j][t.dataset.k] = t.value; keepDraft(); if (t.dataset.k === 'w') drawDisks(); }
    else if (t.id === 'zoom') { t.style.setProperty('--f', (t.value - 1) / 3 * 100 + '%'); zoomPic(+t.value); }
    else if (t.id === 'q-range') { $('#q-' + list()[q.i].id).value = t.value; resetDial(+t.value); } else if (t.id.startsWith('q-') && num(t.value) !== null) resetDial(num(t.value));
  });
  document.addEventListener('focusin', e => { if (e.target.closest('.stp') && e.target.select) e.target.select(); });
  document.addEventListener('keydown', e => {
    if (e.key !== 'Enter' || e.target.tagName !== 'INPUT') return;
    if (e.target.id === 'fs' || e.target.id === 'px-s' || e.target.closest('#pb')) return e.target.blur(); if (e.target.id === 'fg') { e.preventDefault(); return FD.act.eat(); } if (view === 'ask') { e.preventDefault(); nextQ(); } else if (e.target.dataset.k) { e.preventDefault(); completeSet(+e.target.dataset.i, +e.target.dataset.j); }
  });
  document.addEventListener('change', async e => { if (e.target.id === 'phf' && e.target.files[0]) return pickPhoto(e.target.files[0]); if (e.target.id === 'gl-ex') { const h = goalHint(e.target.value); $('#gl-w').value = L10n.dec(h.w); $('#gl-r').value = h.r; $('#gl-m').textContent = ''; return; } if (e.target.id === 'bkf' && e.target.files[0]) { $('#bk').value = await e.target.files[0].text(); $('#bk-m').textContent = ''; ACT['restore!'](); } });
  document.addEventListener('submit', e => {
    e.preventDefault(); if (e.target.id === 'goalf') return saveGoal(); if (e.target.id === 'ownf') return saveOwn(); if (e.target.id === 'foodf') return FD.saveFood(); if (e.target.id === 'codef') return PG.useCode(); if (e.target.id === 'notef') { const ex = e.target.dataset.ex, t = $('#nt-t').value.trim().slice(0, 200), id = 'n-' + ex; if (t) S.save(id, { k: 'n', id, at: now(), ex, text: t }); else if (S.docs[id]) S.drop(id); close(); const y = scrollY; render(' '); scrollTo(0, y); return toast(t ? 'Note saved.' : 'Note removed.'); } if (e.target.id === 'mef') { const n = $('#me-n').value.trim().slice(0, 24); saveMe(m => { if (n) m.name = n; else delete m.name; }); close(); render(' '); return named(n).then(y => y || toast('Profile saved.')); }
    const v = num($('#wkg').value); if (v === null || v < 35 || v > 250) return toast('Enter a weight from 35 to 250 kg.');
    S.save('w-' + E.dayKey(now()), { k: 'w', at: now(), kg: Math.round(v * 10) / 10 }); food(); toast('Weight saved.');
  });
  // Swipe between days, weeks or months
  let sx = 0, sy = 0;
  main.addEventListener('touchstart', e => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
  main.addEventListener('touchend', e => { const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy; if (view === 'app' && tab() === 'train' && Math.abs(dx) > 70 && Math.abs(dy) < 50) shift(dx < 0 === !L10n.rtl ? 1 : -1); }, { passive: true });
  let lastTab = tab(), lastW = 0;
  // Changing page: the old page and the new one move together, side by side, under the tab bar.
  // Safari starts the clock before the new page is drawn, so the slide waits, paused, until it has been.
  let runs = [], ghost = null;
  function slide(way, draw) {
    for (const r of runs) r.cancel(); runs = []; if (ghost) ghost.remove(); ghost = null;
    if (!main.animate || !main.firstChild) return draw();
    const app = $('#app'), box = main.getBoundingClientRect(), g = ghost = document.createElement('div'); g.id = 'ghost'; g.inert = true; g.setAttribute('aria-hidden', 'true');
    g.append(...main.childNodes); // same place and same build as the page itself, so Safari draws both alike
    main.classList.add('slid'); draw(); scrollTo(0, 0); app.append(g); app.classList.add('sw'); g.style.top = box.top + 'px'; g.style.width = main.clientWidth + 'px';
    const o = { duration: 480, easing: 'cubic-bezier(.4,.08,.12,1)', fill: 'both' }, x = v => ({ transform: `translate3d(${v * 100}%,0,0)` });
    if (still.matches) runs = [g.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 220, fill: 'both' }), main.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 220, fill: 'both' })]; // Reduce Motion: a fade instead
    else runs = [g.animate([x(0), x(-way)], o), main.animate([x(way), x(0)], o)];
    const mine = runs; for (const r of mine) { r.pause(); r.currentTime = 0; }
    // Starts once frames arrive on time again, which means that both pages have been drawn.
    const t0 = performance.now(); let last = t0, n = 0;
    const step = t => {
      if (ghost !== g) return; const gap = t - last; last = t;
      if (++n > 2 && (gap < 40 || t - t0 > 260)) { for (const r of mine) { r.currentTime = 0; r.play(); } } else requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
    mine[1].onfinish = () => { if (ghost !== g) return; for (const r of mine) r.cancel(); g.remove(); ghost = null; runs = []; app.classList.remove('sw'); };
  }
  addEventListener('hashchange', () => {
    close(); redo = null; const t = tab(), was = lastTab, way = (TABS.indexOf(t) >= TABS.indexOf(was) ? 1 : -1) * (L10n.rtl ? -1 : 1); lastTab = t; if (!['app', 'won', 'ready'].includes(view)) return;
    const plain = view !== 'app' || t === was || t === 'workout' || was === 'workout'; view = 'app';
    if (plain) { main.classList.remove('slid'); render(way > 0 === !L10n.rtl ? 'from-r' : 'from-l'); scrollTo(0, 0); } else slide(way, () => render(' '));
  });
  addEventListener('online', S.send);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { S.send(); if (rest) tick(); } });
  const wide = new ResizeObserver(() => { if (main.clientWidth !== lastW) { lastW = main.clientWidth; if ($('#chart')) progress(); } }); wide.observe(main);

  // Android's back button. Returns false when the app should close.
  window.OverloadBack = () => {
    if (dlg.open) { close(); return true; }
    if (view === 'ask') { ACT.back(); return true; }
    if (view === 'login') return false;
    if (view !== 'app') { ACT.open(); return true; }
    if (tab() === 'workout' && draft) { ACT.leave(); return true; }
    if (['foods', 'supps'].includes(tab())) { location.hash = 'food'; return true; }
    if (['programs', 'build'].includes(tab())) { location.hash = tab() === 'build' ? 'programs' : 'train'; return true; }
    if (tab() !== 'home') { location.hash = 'home'; return true; }
    return false;
  };
  window.OverloadSay = toast;

  /* ---------- Opening ---------- */
  $('#nav').innerHTML = `<span class="brand"><svg class="logo" viewBox="0 0 390 114" role="img" aria-label="Jimsoap"><use href="#logo"/></svg></span><div>${MAINTABS.map(([h, l, i]) => `<a href="#${h}">${ico(i)}${l}</a>`).join('')}</div>`;
  L10n.page(document.body); $('#lg').textContent = L10n.NAMES[L10n.lang];
  S.onstatus = () => { status(); if (view === 'app' && tab() === 'home' && S.name && !$('#main h1')?.textContent.includes(S.name)) home(); };
  $('#hero').innerHTML = L10n.html(UI.scene());
  const hot = window.claude && window.claude.hot;
  if (hot && hot.snapshot) hot.snapshot(() => ({ v: 3, view, ans, q, cal, draft, pickEx, rest, won, range }));
  const boot = d => {
    if (d && (d.v === 3 || d.v === 2)) { ({ view, ans, q, cal, draft, pickEx, rest, won } = d); range = d.range ?? 12; if (won && !won.all) { won = null; view = 'app'; } if (view !== 'login') render(); }
    else if (S.read(':in', 0) && profile()) enter(); else render();
    const late = setTimeout(() => { if (S.where === 'opening') { S.where = 'local'; status(); } }, 10000);
    S.open().then(changed => {
      status(); const p = profile();
      if (view === 'login') { if (S.read(':in', 0) && p) enter(); } else if (changed && view === 'ask' && q.mode === 'full' && complete(p)) enter(); else if (changed && view === 'app' && tab() !== 'workout') render(' ');
    }).catch(() => { S.where = 'local'; status(); }).finally(() => clearTimeout(late));
  };
  hot && hot.ready ? hot.ready(boot) : boot((hot && hot.data) || {});
}
