/* Saving. Every record is kept in this browser first, then sent to the person's own private storage.
   Anything that could not be sent stays in `pending` and is sent again later. */
(function () {
  const KEY = 'overload:v1', copy = o => JSON.parse(JSON.stringify(o));
  // The Android app offers a file on the phone. Everywhere else this is the browser's own storage.
  const disk = window.OverloadDisk || null;
  let box = { uid: null, docs: {}, pending: {} }, cloud = null, path = '', sending = false;
  const read = (k, d) => { try { return JSON.parse((disk ? disk.get(KEY + k) : localStorage.getItem(KEY + k)) || 'null') ?? d; } catch { return d; } };
  const write = (k, v) => { if (disk) return void (v === null ? disk.del(KEY + k) : disk.put(KEY + k, JSON.stringify(v))); try { v === null ? localStorage.removeItem(KEY + k) : localStorage.setItem(KEY + k, JSON.stringify(v)); } catch {} };
  box = { ...box, ...read('', {}) };
  const keep = () => write('', box);

  async function send() {
    if (!cloud || sending) return;
    sending = true;
    for (const id of Object.keys(box.pending)) {
      const d = box.docs[id], mark = d && d.u;
      try {
        const ref = cloud.doc(path + '/' + id);
        await (d ? ref.set(copy(d)) : ref.delete());
        if ((box.docs[id] && box.docs[id].u) === mark) delete box.pending[id];
        Store.where = 'cloud';
      } catch { Store.where = 'retry'; break; }
    }
    keep(); sending = false; Store.onstatus();
    if (Store.where === 'cloud' && Object.keys(box.pending).length) send();
  }

  const Store = window.Store = {
    where: 'opening', name: '', disk, onstatus() {}, copy, read, write, send,
    get docs() { return box.docs; },
    list: k => Object.values(box.docs).filter(d => d.k === k).sort((a, b) => a.at - b.at),
    save(id, data) { box.docs[id] = { ...copy(data), u: Date.now() }; box.pending[id] = 1; keep(); send(); },
    drop(id) { delete box.docs[id]; box.pending[id] = 1; keep(); send(); },
    // Adds records from a backup. Returns how many workouts it held, or null if the text is not a backup.
    restore(text) {
      let a; try { a = JSON.parse(text); } catch { return null; }
      const E = window.Engine, one = (v, L) => L.split(' ').includes(v), n = (v, lo, hi) => typeof v === 'number' && isFinite(v) && v >= lo && v <= hi, out = {}, clean = s => s.replace(/[<>\u2061\u2062]/g, ' ').trim();
      if (!Array.isArray(a)) return null;
      for (const d of a) if (d && d.k === 'x' && /^x-\d{1,16}$/.test(d.id) && typeof d.name === 'string' && d.name.trim() && one(d.eq, 'bb db mc bw band') && one(d.type, 'c i') && Object.hasOwn(E.MUSCLES, d.main)) out[d.id] = { k: 'x', id: d.id, at: n(d.at, 1, 1e14) ? d.at : Date.now(), name: d.name.replace(/[<>&"'`{}\u2061\u2062]/g, ' ').trim().slice(0, 40) || 'Exercise', eq: d.eq, type: d.type, main: d.main, ...(Object.hasOwn(E.MUSCLES, d.also) && d.also !== d.main ? { also: d.also } : {}), ...(d.off === true ? { off: true } : {}) };
      const reps = (a, b) => n(a, 1, 50) && n(b, a, 50) && a % 1 === 0 && b % 1 === 0, word = (t, m) => clean(String(t)).replace(/[&"'`{}]/g, ' ').slice(0, m);
      E.own([...Store.list('x').filter(x => !out[x.id]), ...Object.values(out)]); // sessions below may use them
      for (const d of a) if (d && d.k === 'r' && /^r-\d{1,16}$/.test(d.id) && typeof d.name === 'string' && Array.isArray(d.days)) {
        const used = new Set(), days = d.days.filter(x => x && n(x.wd, 0, 6) && x.wd % 1 === 0 && !used.has(x.wd) && used.add(x.wd) && Array.isArray(x.items)).slice(0, 6).map(x => { const seen = new Set(); return { wd: x.wd, name: typeof x.name === 'string' && word(x.name, 24) || 'Workout', items: x.items.filter(i => i && Object.hasOwn(E.BY, i.ex) && !seen.has(i.ex) && seen.add(i.ex) && n(i.n, 1, 10) && i.n % 1 === 0 && reps(i.lo, i.hi)).slice(0, 14).map(i => ({ ex: i.ex, n: i.n, lo: i.lo, hi: i.hi, ...(n(i.rest, 15, 600) ? { rest: Math.round(i.rest) } : {}), ...(i.ss === true ? { ss: true } : {}) })) }; }).filter(x => x.items.length);
        if (days.length) out[d.id] = { k: 'r', id: d.id, at: n(d.at, 1, 1e14) ? d.at : Date.now(), name: word(d.name, 30) || 'My program', days };
      }
      for (const d of a) {
        if (!d || typeof d !== 'object') continue;
        if (d.k === 'p' && Array.isArray(d.wd) && d.wd.length && d.wd.every(x => n(x, 0, 6)) && n(d.years, 18, 90) && n(d.height, 130, 220) && n(d.bw, 35, 250) && n(d.min, 30, 90) && one(d.goal, 'gain cut recomp strength hold') && one(d.sex, 'm f') && one(d.act, 'sit mix feet heavy') && one(d.exp, 'new mid adv') && one(d.eq, 'gym db bw')) out.profile = { k: 'p', goal: d.goal, sex: d.sex, act: d.act, exp: d.exp, eq: d.eq, years: d.years, height: d.height, bw: d.bw, ...(n(d.tw, 35, 250) && d.twFrom && n(d.twFrom.kg, 35, 250) && n(d.twFrom.at, 1, 1e14) ? { tw: d.tw, twFrom: { kg: d.twFrom.kg, at: d.twFrom.at } } : {}), min: d.min, wd: [...new Set(d.wd)].slice(0, 6), days: Math.min(6, new Set(d.wd).size), age: d.years >= 60 ? 'c' : d.years >= 40 ? 'b' : 'a', risk: d.risk === true, ok: d.ok === true, cur: n(d.cur, 0, 40) ? d.cur : 0, kcalAdj: n(d.kcalAdj, -2000, 2000) ? d.kcalAdj : 0, prio: (Array.isArray(d.prio) ? d.prio : []).filter(m => E.MUSCLES[m]).slice(0, 3), adj: Object.fromEntries(Object.entries(d.adj || {}).filter(([m, v]) => E.MUSCLES[m] && n(v, .1, 10))), swaps: Object.fromEntries(Object.entries(d.swaps || {}).filter(([x, y]) => E.BY[x] && E.BY[y])), since: n(d.since, 1, 1e14) ? d.since : Date.now(), blockStart: n(d.blockStart, 1, 1e14) ? d.blockStart : Date.now(), ...(n(d.progAt, 1, 1e14) ? { progAt: d.progAt } : {}), ...(typeof d.prog === 'string' && (out[d.prog] || (box.docs[d.prog] || {}).k === 'r') ? { prog: d.prog, ...(d.auto && Array.isArray(d.auto.wd) && d.auto.wd.length && d.auto.wd.length < 7 && d.auto.wd.every(x => n(x, 0, 6)) ? { auto: { wd: [...new Set(d.auto.wd)] } } : {}) } : {}) };
        else if (d.k === 's' && n(d.at, 1, 1e14) && Array.isArray(d.entries)) {
          const entries = d.entries.filter(e => e && E.BY[e.ex] && Array.isArray(e.sets)).map(e => ({ ex: e.ex, ...(Array.isArray(e.rg) && reps(e.rg[0], e.rg[1]) ? { rg: [e.rg[0], e.rg[1]] } : {}), sets: e.sets.filter(x => x && n(x.w, 0, 2000) && n(x.r, 1, 1000) && n(x.rir, 0, 20)).map(x => ({ w: x.w, r: x.r, rir: x.rir })) })).filter(e => e.sets.length);
          if (entries.length) { const id = 's-' + Math.round(d.at); out[id] = { k: 's', id, at: d.at, day: n(d.day, 0, 6) ? d.day : 0, ...(/^r-\d{1,16}$/.test(d.prog) && n(d.pd, 0, 6) ? { prog: d.prog, pd: d.pd } : {}), name: String(d.name || 'Workout').slice(0, 60), entries, ...(n(d.dur, 1, 1440) ? { dur: d.dur } : {}) }; }
        } else if (d.k === 'w' && n(d.at, 1, 1e14) && n(d.kg, 35, 250)) out['w-' + E.dayKey(d.at)] = { k: 'w', at: d.at, kg: d.kg };
        else if (d.k === 'm') { const m = { k: 'm', at: Date.now() }; if (typeof d.name === 'string' && d.name.trim()) m.name = d.name.trim().slice(0, 24); if (typeof d.img === 'string' && d.img.length < 60000 && /^data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$/.test(d.img)) m.img = d.img; if (/^[a-z0-9-]{1,24}$/.test(d.skin)) m.skin = d.skin; out.me = m; }
        else if (d.k === 'g' && n(d.at, 1, 1e14) && E.BY[d.ex] && n(d.w, 0, 500) && n(d.r, 1, 50)) { const id = 'g-' + Math.round(d.at); out[id] = { k: 'g', id, at: d.at, ex: d.ex, w: d.w, r: d.r, ...(n(d.ok, 1, 1e14) ? { ok: d.ok } : {}) }; }
        else if (d.k === 'n' && E.BY[d.ex] && typeof d.text === 'string' && d.text.trim()) out['n-' + d.ex] = { k: 'n', id: 'n-' + d.ex, at: n(d.at, 1, 1e14) ? d.at : Date.now(), ex: d.ex, text: d.text.trim().slice(0, 200) };
        else if (d.k === 'e' && /^e-\d{1,16}$/.test(d.id) && typeof d.name === 'string' && d.name.trim() && Array.isArray(d.v) && d.v.length === 4 && d.v.every((x, i) => n(x, 0, i ? 100 : 900))) out[d.id] = { k: 'e', id: d.id, at: n(d.at, 1, 1e14) ? d.at : Date.now(), name: clean(d.name).slice(0, 50) || 'Food', v: d.v };
        else if (d.k === 'f' && /^f-[\d-]{8,10}$/.test(d.id) && n(d.at, 1, 1e14) && Array.isArray(d.L)) { const L = d.L.filter(x => x && /^[a-z0-9-]{1,20}$/.test(x.c) && typeof x.en === 'string' && typeof x.fr === 'string' && n(x.g, 1, 2000) && Array.isArray(x.v) && x.v.length === 4 && x.v.every((y, i) => n(y, 0, i ? 100 : 900))).slice(0, 80).map(x => ({ c: x.c, en: clean(x.en).slice(0, 160), fr: clean(x.fr).slice(0, 160), v: x.v, g: x.g, ...(Object.hasOwn(window.Food.B, x.b) ? { b: x.b } : {}), ...(x.o ? { o: 1 } : {}) })); if (L.length) out[d.id] = { k: 'f', id: d.id, at: d.at, L }; }
        else if (d.k === 't' && d.got && typeof d.got === 'object') out.tro = { k: 't', at: Date.now(), got: Object.fromEntries(Object.entries(d.got).filter(([i, v]) => Object.hasOwn(window.Trophies.BY, i) && n(v, 1, 1e14))) };
        else if (d.k === 'c' && n(d.at, 1, 1e14) && ['sleep', 'sore', 'drive'].every(x => n(d[x], 1, 5))) out['c-' + E.weekKey(d.at)] = { k: 'c', at: d.at, sleep: d.sleep, sore: d.sore, drive: d.drive };
      }
      const ids = Object.keys(out); if (!ids.length) return null;
      for (const id of ids) { box.docs[id] = { ...copy(out[id]), u: Date.now() }; box.pending[id] = 1; }
      keep(); send(); return ids.filter(i => i.startsWith('s-')).length;
    },
    wipe() { for (const id of Object.keys(box.docs)) { delete box.docs[id]; box.pending[id] = 1; } keep(); send(); },

    // Resolves to true when stored records differ from what this browser had.
    async open() {
      const use = n => window.claude && window.claude.use ? window.claude.use(n) : null;
      const [db, user] = await Promise.all([use('db'), use('user')]), uid = db && user ? await user.id() : null;
      if (!uid) throw new Error('signed out');
      if (box.uid && box.uid !== uid) box = { uid, docs: {}, pending: {} };
      box.uid = uid; path = 'data/users/' + uid;
      if (user.profiles) user.profiles([uid]).then(p => { Store.name = (p[uid] && p[uid].name || '').split(' ')[0]; Store.onstatus(); }).catch(() => {});
      const snap = await db.collection(path).get();
      // Stored records win, unless this device has a newer change still waiting to be sent.
      const docs = {};
      snap.docs.forEach(s => {
        const x = s.data(), mine = box.docs[s.id];
        if (!box.pending[s.id]) docs[s.id] = copy(x);
        else if (mine && mine.u < x.u) { docs[s.id] = copy(x); delete box.pending[s.id]; }
      });
      for (const id in box.pending) if (box.docs[id] && !docs[id]) docs[id] = box.docs[id];
      const sum = o => Object.entries(o).map(([k, x]) => k + x.u).sort().join();
      const changed = sum(docs) !== sum(box.docs);
      box.docs = docs; cloud = db; Store.where = 'cloud'; keep(); send(); Store.onstatus();
      return changed;
    }
  };
})();
