/* Food: everyday foods for each goal, an example day that fits the target, a search in the full Ciqual list,
   what was eaten today, and supplements. Nutrition values come from Ciqual 2025 (ANSES); see basics.js and foods.js. */
(function (root) {
  /* key: name, level (0 meat or fish, 1 vegetarian, 2 vegan), kind, usual portion [grams, min, max, step] */
  const B = {
    chicken: ['Chicken breast, cooked', 0, 'p'], turkey: ['Turkey escalope, cooked', 0, 'p'], mince: ['Beef mince, 5% fat, cooked', 0, 'p'], steak: ['Beef steak, cooked', 0, 'p'], lamb: ['Leg of lamb, roasted', 0, 'p'], chleg: ['Chicken leg without skin, cooked', 0, 'p'],
    tuna: ['Tuna in water, drained', 0, 'p', [110, 80, 220, 10]], salmon: ['Salmon, cooked', 0, 'p'], cod: ['Cod, cooked', 0, 'p'], sardine: ['Sardines in olive oil, drained', 0, 'p', [100, 60, 180, 10]], shrimp: ['Shrimp, cooked', 0, 'p'],
    egg: ['Hard-boiled eggs', 1, 'p', [110, 55, 165, 55]], eggw: ['Egg white, cooked', 1, 'p', [100, 60, 240, 10]], quark: ['Quark, 0% fat', 1, 'p', [250, 100, 400, 50]], yog: ['Plain yogurt', 1, 'p', [125, 125, 375, 125]], greek: ['Greek-style yogurt', 1, 'd', [125, 125, 375, 125]], milk: ['Semi-skimmed milk', 1, 'd', [250, 100, 400, 50]], milkw: ['Whole milk', 1, 'd', [250, 100, 400, 50]],
    mozz: ['Mozzarella', 1, 'd', [60, 30, 120, 10]], feta: ['Feta', 1, 'd', [40, 20, 80, 10]], emmental: ['Emmental', 1, 'd', [30, 20, 60, 10]],
    tofu: ['Tofu', 2, 'p'], tempeh: ['Tempeh', 2, 'p'], seitan: ['Seitan', 2, 'p'], tvp: ['Soya mince, soaked', 2, 'p'], soyd: ['Soya drink, unsweetened', 2, 'd', [250, 100, 400, 50]],
    lentil: ['Lentils, cooked', 2, 'l'], chickp: ['Chickpeas, canned', 2, 'l'], rbean: ['Kidney beans, canned', 2, 'l'], wbean: ['White beans, canned', 2, 'l'], fava: ['Broad beans, cooked', 2, 'l'],
    rice: ['White rice, cooked', 2, 's'], basmati: ['Basmati rice, cooked', 2, 's'], pasta: ['Pasta, cooked', 2, 's'], pastaw: ['Wholewheat pasta, cooked', 2, 's'], potato: ['Potatoes, boiled', 2, 's', [250, 80, 480, 10]], sweetp: ['Sweet potato, cooked', 2, 's', [250, 80, 480, 10]], couscous: ['Couscous, cooked', 2, 's'], bulgur: ['Bulgur, cooked', 2, 's'], quinoa: ['Quinoa, cooked', 2, 's'], corn: ['Sweetcorn, canned', 2, 's', [100, 50, 150, 10]],
    oats: ['Oats, dry', 2, 's', [60, 30, 130, 10]], muesli: ['Muesli without added sugar', 2, 's', [60, 30, 130, 10]], breadw: ['Wholemeal bread', 2, 's', [80, 30, 180, 10]], baguette: ['Baguette', 2, 's', [80, 30, 180, 10]], pita: ['Pita bread', 2, 's', [80, 40, 160, 10]],
    broccoli: ['Broccoli, cooked', 2, 'v'], gbean: ['Green beans, cooked', 2, 'v'], spinach: ['Spinach, cooked', 2, 'v'], zucchini: ['Courgette, cooked', 2, 'v'], tomato: ['Tomato', 2, 'v'], cucumber: ['Cucumber', 2, 'v'], carrot: ['Carrots, raw', 2, 'v', [120, 120, 120, 10]], pepper: ['Sweet pepper, raw', 2, 'v'], lettuce: ['Lettuce', 2, 'v', [80, 80, 80, 10]], cauli: ['Cauliflower, cooked', 2, 'v'], mushroom: ['Mushrooms, raw', 2, 'v'], eggplant: ['Aubergine, cooked', 2, 'v'], peas: ['Peas, cooked', 2, 'v'], cveg: ['Couscous vegetables, cooked', 2, 'v'], soup: ['Vegetable soup', 2, 'v', [300, 300, 300, 10]],
    banana: ['Banana', 2, 'f', [120, 120, 240, 120]], apple: ['Apple', 2, 'f'], orange: ['Orange', 2, 'f'], strawb: ['Strawberries', 2, 'f'], blueb: ['Blueberries', 2, 'f', [120, 120, 120, 10]], kiwi: ['Kiwi', 2, 'f'], grapes: ['Grapes', 2, 'f'], pear: ['Pear', 2, 'f'], melon: ['Watermelon', 2, 'f', [250, 250, 250, 10]], mango: ['Mango', 2, 'f'], pineap: ['Pineapple', 2, 'f'], clem: ['Clementines', 2, 'f'], dates: ['Dates', 2, 'k', [30, 20, 70, 10]], raisins: ['Raisins', 2, 'k', [30, 20, 60, 10]],
    oil: ['Olive oil', 2, 'o', [10, 5, 20, 5]], rapeseed: ['Rapeseed oil', 2, 'o', [10, 5, 20, 5]], almond: ['Almonds', 2, 'n'], walnut: ['Walnuts', 2, 'n'], hazel: ['Hazelnuts', 2, 'n'], cashew: ['Cashews', 2, 'n'], peanut: ['Peanuts, unsalted', 2, 'n'], pb: ['Peanut butter', 2, 'n', [20, 10, 50, 5]], tahini: ['Tahini', 2, 'n', [20, 10, 50, 5]], avocado: ['Avocado', 2, 'o', [80, 40, 160, 20]], chia: ['Chia seeds', 2, 'n', [20, 10, 30, 5]], hummus: ['Hummus', 2, 'n', [50, 30, 120, 10]], honey: ['Honey', 1, 'k', [10, 10, 30, 5]], choc: ['Dark chocolate, 70%', 2, 'k', [20, 10, 40, 10]]
  };
  const PORTION = { p: [140, 80, 280, 10], d: [125, 125, 250, 125], l: [150, 80, 300, 10], s: [180, 80, 420, 10], v: [180, 180, 180, 10], f: [150, 150, 150, 10], n: [20, 10, 60, 5], o: [10, 5, 20, 5], k: [30, 20, 60, 10] };
  const size = k => B[k][3] || PORTION[B[k][2]], val = k => root.FOOD_BASICS[k].slice(3), BYCODE = Object.fromEntries(Object.keys(B).map(k => [root.FOOD_BASICS[k][0], k]));

  /* Example meals: level, then foods. The first food carries most of the protein. */
  const DAY = [
    ['Breakfast', .25, ['1 quark oats banana almond', '1 egg breadw tomato orange milk', '1 quark muesli blueb walnut', '1 egg breadw avocado clem yog', '2 soyd oats banana pb', '2 tofu breadw tomato kiwi oil', '2 soyd muesli apple almond', '2 soyd breadw hummus cucumber orange']],
    ['Lunch', .3, ['0 chicken rice gbean oil apple', '0 tuna pasta tomato oil clem', '0 mince potato broccoli oil kiwi', '0 turkey couscous cveg chickp oil', '0 lamb bulgur eggplant oil orange', '1 lentil rice egg carrot oil', '1 egg quinoa chickp cucumber feta oil', '2 tofu rice broccoli oil apple', '2 tvp pasta tomato oil pear', '2 seitan couscous cveg chickp oil']],
    ['Snack', .15, ['1 quark apple walnut', '1 milk breadw pb', '1 quark strawb honey hazel', '1 yog dates almond', '2 soyd dates almond', '2 hummus pita carrot', '2 soyd banana cashew']],
    ['Dinner', .3, ['0 salmon potato spinach oil', '0 cod basmati zucchini oil', '0 chleg sweetp lettuce oil', '0 shrimp pasta pepper oil', '0 sardine breadw tomato soup', '0 steak potato gbean oil', '1 egg potato lettuce emmental oil', '1 lentil soup breadw quark', '1 quark pastaw mozz tomato oil', '2 tempeh rice zucchini oil', '2 tvp rice rbean pepper corn', '2 seitan lentil soup breadw oil', '2 tofu quinoa pepper oil']]
  ];
  const sum = (L, get) => L.reduce((a, x) => { const v = get(x); for (let i = 0; i < 4; i++) a[i] += v[i] * x.g / 100; return a; }, [0, 0, 0, 0]);
  function pick(diet, seed) {
    const used = new Set();
    return DAY.map(([name, share, all], m) => {
      const L = all.map(s => s.split(' ')).filter(([l]) => diet === 2 ? +l === 2 : diet === 1 ? +l >= 1 : +l === (m % 2 ? 0 : 1)); let i = seed % L.length;
      for (let n = 0; n < L.length && used.has(L[i][1]); n++) i = (i + 1) % L.length;
      used.add(L[i][1]); return { name, share, items: L[i].slice(1).map(k => ({ k, g: size(k)[0] })) };
    });
  }
  // Changes the portions, one small step at a time, until the day is as close as it gets to the calories, protein and fat.
  function build(t, diet, seed) {
    const M = pick(diet, seed), all = M.flatMap(m => m.items), v = x => val(x.k);
    const cost = () => {
      const s = sum(all, v); let c = ((s[0] - t.kcal) / t.kcal * 30) ** 2 + (Math.min(0, s[1] - t.protein) / t.protein * 22) ** 2 + (Math.max(0, s[1] - t.protein) / t.protein * 8) ** 2 + ((s[3] - t.fat) / t.fat * 3) ** 2;
      for (const m of M) c += ((sum(m.items, v)[0] - t.kcal * m.share) / (t.kcal * m.share) * 1.5) ** 2;
      for (const x of all) { const [d, lo, hi] = size(x.k); if (hi > lo) c += ((x.g - d) / (hi - lo)) ** 2 * .12; }
      return c;
    };
    let now = cost();
    for (let n = 0; n < 400; n++) {
      let best = null;
      for (const x of all) { const [, lo, hi, st] = size(x.k), was = x.g; for (const by of [-st, st, -3 * st, 3 * st]) { const g = was + by; if (g < lo || g > hi) continue; x.g = g; const c = cost(); if (c < now - 1e-6 && (!best || c < best.c)) best = { x, g, c }; } x.g = was; }
      if (!best) break; best.x.g = best.g; now = best.c;
    }
    return { meals: M.map(m => ({ ...m, sum: sum(m.items, v) })), sum: sum(all, v) };
  }

  /* What to eat, by goal. `by` sorts and says what each row shows. */
  const EASY = 'broccoli gbean spinach zucchini tomato cucumber pepper lettuce cauli mushroom eggplant carrot soup strawb melon clem orange kiwi peas potato'.split(' ');
  const PROT = 'chicken turkey mince steak chleg tuna cod shrimp salmon sardine lamb egg eggw quark yog tofu tempeh seitan tvp lentil fava'.split(' '), CARB = 'rice basmati pasta pastaw potato sweetp oats muesli couscous bulgur quinoa breadw baguette pita corn banana'.split(' ');
  const RICH = 'pb almond walnut cashew hazel tahini oil avocado hummus muesli oats dates raisins choc milkw emmental mozz salmon'.split(' '), GOODFAT = 'oil rapeseed almond walnut hazel cashew peanut pb tahini avocado chia salmon sardine'.split(' ');
  const WATCH = 'oil almond walnut pb emmental avocado hummus muesli dates choc baguette'.split(' '), FV = 'broccoli gbean spinach tomato carrot pepper peas soup banana apple orange strawb blueb kiwi mango'.split(' ');
  const lean = k => -val(k)[1] / val(k)[0], few = k => val(k)[0], most = k => -val(k)[0] * size(k)[0], none = () => 0, prot = k => -val(k)[1] * size(k)[0];
  const ADVICE = {
    cut: [['Protein that protects your muscle', 'Most protein for the fewest calories comes first.', PROT, lean, 'lean'], ['Big plates, few calories', 'Fill half your plate with these.', EASY, few, 'per'], ['Good food, but weigh it', 'Healthy, but small amounts carry a lot of calories.', WATCH, most, 'por']],
    gain: [['Easy extra calories', 'A small amount adds a lot. Useful when you are not hungry.', RICH, most, 'por'], ['Protein to build with', 'Spread it over your meals.', PROT, prot, 'por'], ['Carbs to train hard', 'They fuel your sets. Eat them around your workout if you like.', CARB, none, 'por'], ['Still on your plate', 'More food does not mean less fruit and vegetables.', FV, none, 'per']],
    hold: [['Protein', 'Have some at every meal.', PROT, prot, 'por'], ['Carbs to train hard', 'They fuel your sets. Eat them around your workout if you like.', CARB, none, 'por'], ['Fruit and vegetables', 'Vary them through the week.', FV, none, 'per'], ['Good fats', 'Mostly unsaturated. Small portions are enough.', GOODFAT, none, 'por']]
  };
  ADVICE.recomp = ADVICE.cut; ADVICE.strength = ADVICE.hold;
  const doi = (d, t) => `<a href="https://doi.org/${d}">${t}</a>`;

  const plain = s => String(s).toLowerCase().replace(/œ/g, 'oe').normalize('NFD').replace(/[\u0300-\u036f\u064b-\u0652\u0640]/g, '').replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه');
  let full = null, waiting = null;
  function load() { // the full list is only read when somebody searches
    if (full) return Promise.resolve(full); if (waiting) return waiting;
    waiting = new Promise((ok, no) => { if (root.FOOD_LIST) return ok(); const s = document.createElement('script'); s.src = 'foods.js'; s.onload = () => ok(); s.onerror = () => { s.remove(); no(); }; document.head.append(s); })
      .then(() => full = root.FOOD_LIST.split('\n').map(l => { const p = l.split('|'), v = p.slice(3).map(x => x === '' ? null : +x); return { c: p[0], en: p[1], fr: p[2], v, b: BYCODE[p[0]], s: ' ' + plain(p[1] + ' ' + p[2]).replace(/[^\p{L}\p{N}%]+/gu, ' ') + ' ' }; })).finally(() => { waiting = null; });
    return waiting;
  }

  root.Food = Object.assign(api => {
    const { S, E, L10n, main, $, esc, ico, sheet, close, toast, fmt, raw, sn, num, kg, seg, meter, profile, target, today, again } = api;
    const $m = v => { const r = Math.round(v * 10) / 10; return r >= 10 ? String(Math.round(v)) : r % 1 ? r.toFixed(1) : String(r); };
    const own = () => S.list('e'), base = k => { const b = root.FOOD_BASICS[k]; return { c: b[0], en: b[1], fr: b[2], v: b.slice(3), b: k }; }, mineRec = d => ({ c: d.id, en: d.name, fr: d.name, v: [...d.v, null], o: 1 });
    const name = r => r.b && B[r.b] ? sn(B[r.b][0]) : raw(esc(!r.o && L10n.lang === 'fr' ? r.fr : r.en));
    const day = () => S.docs['f-' + E.dayKey(today())] || { L: [] }, eaten = () => sum(day().L, x => x.v);
    const save = L => { const id = 'f-' + E.dayKey(today()); if (L.length) S.save(id, { k: 'f', id, at: today(), L }); else if (S.docs[id]) S.drop(id); };
    const entry = (r, g) => ({ c: r.c, en: r.en, fr: r.fr, v: r.v.slice(0, 4), g, ...(r.b ? { b: r.b } : {}), ...(r.o ? { o: 1 } : {}) });
    function eat(L, say) { const was = day().L.slice(); if (was.length + L.length > 80) return toast('That is a full day already. Remove something first.'); save([...was, ...L]); toast(say, () => save(was)); }
    const grams = (k, g) => k === 'egg' && g % 55 === 0 ? `${g / 55} ${g === 55 ? 'egg' : 'eggs'}` : `${g} g`;
    let diet = Math.max(0, Math.min(2, S.read(':diet', 0))), seed = S.read(':meal', 0), found = null, all = {}, cur = null, asked = '';

    /* ---------- On the Food page ---------- */
    function tally(f) {
      const s = eaten(), L = day().L, row = (l, a, b) => `<div><div class="row sp"><span>${l}</span><span class="lb">${Math.round(a)} of ${b} g</span></div>${meter(b ? a / b : 0)}</div>`;
      if (!L.length) return `<div class="card eat"><h2>Eaten today</h2><p class="sub" style="margin-top:4px">Optional. Add what you eat to see it against your target.</p><a class="b go sm" href="#foods" style="margin-top:12px">${ico('plus')}Add food</a></div>`;
      const left = f.ask ? 0 : f.kcal - s[0];
      return `<div class="card eat"><h2>Eaten today</h2><div class="n" style="font-size:40px;line-height:48px;margin-top:4px">${api.N(Math.round(s[0]))}<small>kcal</small></div>${f.ask ? '' : `<p class="lb">${left >= 0 ? `${fmt(left)} kcal left of ${fmt(f.kcal)}` : `${fmt(-left)} kcal over ${fmt(f.kcal)}. One day changes little, so just carry on tomorrow.`}</p>${meter(s[0] / f.kcal)}<div class="eat3">${row('Protein', s[1], f.protein)}${row('Carbs', s[2], f.carbs)}${row('Fat', s[3], f.fat)}</div>`}
        <div class="list" style="margin-top:12px">${L.map((x, i) => `<button class="li" data-a="ate" data-v="${i}" style="min-height:52px"><span class="g">${name(x)}<br><span class="lb">${grams(x.b, x.g)}</span></span><b class="r">${fmt(x.v[0] * x.g / 100)} kcal</b></button>`).join('')}</div><div class="row wrap" style="margin-top:12px"><a class="b go sm" href="#foods">${ico('plus')}Add food</a></div></div>`;
    }
    const DIET = [[0, 'Everything'], [1, 'Vegetarian'], [2, 'Vegan']];
    function sample(f) {
      const d = build(f, diet, seed), short = f.protein - d.sum[1];
      return `<div id="sample"><h2>An example day</h2><p class="sub" style="margin-top:4px">About ${fmt(Math.round(d.sum[0] / 10) * 10)} kcal and ${Math.round(d.sum[1])} g of protein, to fit your target. Tap a food for its details.</p><div style="margin-top:12px">${seg('diet', DIET, diet)}</div>
        ${d.meals.map((m, i) => `<div class="card meal"><div class="row sp"><h3>${m.name}</h3><span class="lb">${fmt(Math.round(m.sum[0] / 10) * 10)} kcal, ${Math.round(m.sum[1])} g protein</span></div>${m.items.map(x => `<button class="ml" data-a="food" data-b="${x.k}" data-g="${x.g}"><span>${sn(B[x.k][0])}</span><b>${grams(x.k, x.g)}</b></button>`).join('')}<button class="tx row" data-a="meal" data-v="${i}">${ico('plus')}Add to today</button></div>`).join('')}
        ${short > f.protein * .08 ? `<p class="lb" style="margin-top:12px">This day is ${Math.round(short)} g of protein short. Add a protein food from the list.</p>` : ''}<div class="row wrap" style="margin-top:16px"><button class="b sm" data-a="other">${ico('swap')}Another idea</button><a class="b sm" href="#foods">${ico('food')}See all foods</a></div><p class="lb" style="margin-top:12px">Weights are for cooked, ready to eat food, except oats and muesli. Leave out anything you are allergic to.</p></div>`;
    }
    const extras = '<a class="card more" href="#supps"><span class="g"><b>Supplements</b><br><span class="lb">Optional. What the research says, and what to skip.</span></span>' + ico('right') + '</a>';
    const credit = '<p class="lb src">Nutrition values: <a href="https://ciqual.anses.fr">Ciqual 2025, ANSES</a>, the French food composition table. Average values, so your product’s label comes first.</p>';

    /* ---------- What to eat ---------- */
    const line = (r, how, g) => { const v = r.v; return how === 'lean' ? `${Math.round(v[1] / v[0] * 100)} g of protein per 100 kcal` : how === 'por' ? `${grams(r.b, g)}: ${fmt(v[0] * g / 100)} kcal, ${$m(v[1] * g / 100)} g protein` : `100 g: ${fmt(v[0])} kcal, ${$m(v[1])} g protein`; };
    const item = (r, how = 'per', i = '') => `<button class="li" data-a="food" ${r.b ? `data-b="${r.b}"` : `data-c="${esc(r.c)}"`} style="min-height:60px"><span class="g"><b>${name(r)}</b><br><span class="lb">${line(r, how, r.b ? size(r.b)[0] : 100)}</span></span>${ico('right')}</button>`;
    const MAIN = {
      cut: () => `<p class="sub">You are eating less than you burn. Keep protein high and choose food that fills you up.</p>`, recomp: () => `<p class="sub">You are eating a little less than you burn. Keep protein high and choose food that fills you up.</p>`,
      gain: () => `<p class="sub">You are eating a little more than you burn. Add calories with food that also brings protein, fibre and good fats.</p>`, strength: () => `<p class="sub">You are eating as much as you burn. Enough carbs and protein keep your sets heavy.</p>`, hold: () => `<p class="sub">You are eating as much as you burn. Aim for variety and enough protein.</p>`
    };
    const WHY = {
      cut: `<p>In a <a href="https://doi.org/10.1093/ajcn/85.6.1465">one-year trial</a> with 97 women with obesity, the group that added more fruit and vegetables felt less hungry and lost a little more weight: 7.9 kg against 6.4 kg.</p><p>A <a href="https://doi.org/10.1123/ijsnem.2013-0054">review of 6 studies</a> suggests that people who lift need more protein while they cut calories.</p>`,
      gain: `<p>Extra calories help you build muscle, but <a href="https://doi.org/10.3389/fnut.2019.00131">no study has found the perfect amount</a>. The app keeps your surplus small so that you gain less fat.</p><p>Protein stops adding muscle at <a href="https://doi.org/10.1136/bjsports-2017-097608">around 1.6 g per kg of body weight a day</a>. Your target already covers it.</p>`,
      hold: `<p>Protein stops adding muscle at <a href="https://doi.org/10.1136/bjsports-2017-097608">around 1.6 g per kg of body weight a day</a>. Your target already covers it, so fill the rest with food you enjoy.</p>`
    }; WHY.recomp = WHY.cut; WHY.strength = WHY.hold;
    function groups() {
      const p = profile(), A = ADVICE[p.risk ? 'hold' : p.goal], used = [], O = own();
      for (const id of Object.keys(S.docs).filter(k => k.startsWith('f-')).sort().reverse().slice(0, 14)) for (const x of S.docs[id].L) if (used.length < 6 && !used.some(u => u.c === x.c)) used.push(x);
      return `${p.risk ? '' : `<div style="margin-top:16px">${MAIN[p.goal]()}</div>`}<div style="margin-top:16px">${seg('diet', DIET, diet)}</div>${used.length ? `<section><h2>Eaten recently</h2><div class="list">${used.map(x => item(x)).join('')}</div></section>` : ''}
        ${A.map(([t, sub, keys, by, how], i) => { const L = keys.filter(k => B[k][1] >= diet).sort((a, b) => by(a) - by(b)), n = all[i] ? L.length : 6; return `<section><h2>${t}</h2><p class="lb" style="margin-top:4px">${sub}</p><div class="list" style="margin-top:4px">${L.slice(0, n).map(k => item(base(k), how)).join('')}</div>${L.length > n ? `<button class="tx" data-a="allof" data-v="${i}">Show all ${L.length}</button>` : ''}</section>`; }).join('')}
        <section><h2>Your own foods</h2><p class="lb" style="margin-top:4px">For a product that is not in the list, like a protein powder. Copy the numbers from its label.</p>${O.length ? `<div class="list" style="margin-top:4px">${O.map(d => item(mineRec(d))).join('')}</div>` : ''}<button class="b sm" data-a="newfood" style="margin-top:12px">${ico('plus')}Add my own food</button></section>
        ${p.risk ? '' : `<section class="col why"><h2>Why this advice</h2>${WHY[p.goal]}</section>`}${credit}`;
    }
    const head = (back, label, title) => `<div class="row" style="gap:12px"><a class="ib" href="${back}" aria-label="${label}" style="color:inherit">${ico('left')}</a><h1 tabindex="-1">${title}</h1></div>`;
    function foods() {
      main.innerHTML = L10n.html(`<div class="in">${head('#food', 'Back to Food', 'What to eat')}<input class="f" id="fs" type="search" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search" placeholder="Search 3,000 foods" aria-label="Search foods" style="margin-top:20px" value="${esc(asked)}"><div id="fl"></div></div>`); results();
    }
    const score = (r, W) => { // every word must be there; whole words, everyday foods and short names come first
      const words = t => ' ' + plain(t).replace(/[^\p{L}\p{N}%]+/gu, ' '), s = r.b ? words(L10n.text(B[r.b][0])) + r.s : L10n.lang === 'fr' && !r.o ? words(r.fr) + words(r.en) + ' ' : r.s; let n = r.b ? Object.keys(B).indexOf(r.b) / 50 - 7 : r.o ? -20 : 0;
      for (const w of W) { const i = s.indexOf(' ' + w); if (i < 0) return null; const whole = s.includes(' ' + w + ' ') || s.includes(' ' + w + 's '); n += (whole ? 0 : 8) + (i === 0 ? 0 : Math.min(4, i / 20)); }
      return n + s.length / 40;
    };
    async function results() {
      const box = $('#fl'); if (!box) return; const t = asked.trim();
      if (plain(t).replace(/[^\p{L}\p{N}]/gu, '').length < 2) { found = null; box.innerHTML = L10n.html(groups()); return; }
      if (!full) { box.innerHTML = L10n.html('<p class="none">Opening the food list…</p>'); try { await load(); } catch { if ($('#fl')) $('#fl').innerHTML = L10n.html('<p class="none">The food list did not open. Check your connection and search again.</p>'); return; } if (asked.trim() !== t || !$('#fl')) return results(); }
      const W = plain(t).split(/[^\p{L}\p{N}%]+/u).filter(Boolean), O = own().map(d => ({ ...mineRec(d), s: ' ' + plain(d.name) + ' ' }));
      const L = [...O, ...full].map(r => [score(r, W), r]).filter(x => x[0] !== null).sort((a, b) => a[0] - b[0]).map(x => x[1]); found = L; const more = `<button class="b sm" data-a="newfood" style="margin-top:16px">${ico('plus')}Add my own food</button>`;
      $('#fl').innerHTML = L10n.html(L.length ? `<p class="lb" style="margin-top:16px">${L.length > 40 ? `The 40 best matches of ${fmt(L.length)}. Add a word to narrow them down.` : `${L.length} ${L.length === 1 ? 'food' : 'foods'}`}</p><div class="list" style="margin-top:4px">${L.slice(0, 40).map(r => item(r)).join('')}</div>${more}${credit}` : `<p class="none">Nothing found for “${raw(esc(t))}”. ${['en', 'fr'].includes(L10n.lang) ? 'Try a simpler word, like the main ingredient.' : 'Everyday foods are in your language. For the others, search in English or French.'}</p>${more}`);
    }

    /* ---------- One food ---------- */
    const lookup = b => b.dataset.b ? base(b.dataset.b) : (found || []).find(r => r.c === b.dataset.c) || own().filter(d => d.id === b.dataset.c).map(mineRec)[0] || Object.values(S.docs).filter(d => d.k === 'f').flatMap(d => d.L).find(x => x.c === b.dataset.c);
    function vals() {
      const g = cur.g, v = cur.r.v, f = target(), c = i => v[i] === null || v[i] === undefined ? '–' : $m(v[i] * g / 100) + ' g';
      return `<div class="n" style="font-size:40px;line-height:48px;margin-top:16px">${fmt(v[0] * g / 100)}<small>kcal</small></div>${f.ask ? '' : `<p class="lb">${Math.round(v[0] * g / 100 / f.kcal * 100)}% of your calories, ${Math.round(v[1] * g / 100 / f.protein * 100)}% of your protein for the day</p>`}<div class="nut">${[['Protein', 1], ['Carbs', 2], ['Fat', 3], ['Fibre', 4]].filter(([, i]) => i < 4 || v[4] !== undefined).map(([l, i]) => `<div><b>${c(i)}</b><span class="lb">${l}</span></div>`).join('')}</div>`;
    }
    function open(r, g, at) {
      if (!r) return; cur = { r, g, at }; const st = r.b ? size(r.b)[3] : 10;
      sheet(name(r), `<div class="stp" style="margin-top:16px;background:var(--s2)"><button data-a="fg" data-v="${-st}" aria-label="Less">${ico('minus')}</button><label><input id="fg" inputmode="decimal" autocomplete="off" value="${kg(g)}" aria-label="Grams"><span class="lb">${r.b === 'egg' ? 'grams, 55 g is one egg' : r.b === 'milk' || r.b === 'milkw' || r.b === 'soyd' ? 'grams, about the same as ml' : 'grams'}</span></label><button data-a="fg" data-v="${st}" aria-label="More">${ico('plus')}</button></div><div id="fv">${vals()}</div><div class="col">${at === undefined ? '<button class="b go" data-a="eat">Add to today</button>' : '<button class="b go" data-a="eat">Save</button><button class="b red" data-a="uneat">Remove from today</button>'}${r.o && own().some(d => d.id === r.c) && at === undefined ? '<button class="b" data-a="delfood">Delete this food</button>' : ''}</div><p class="lb" style="margin-top:12px">${r.o ? 'You added this food yourself.' : `Source: Ciqual 2025, ANSES${r.b ? `. Listed there as “${raw(esc(L10n.lang === 'fr' ? r.fr : r.en))}”.` : '.'}`}</p>`);
    }
    const setG = g => { cur.g = Math.max(0, Math.min(2000, g)); $('#fv').innerHTML = L10n.html(vals()); };
    function newFood() {
      const n = (id, l) => `<label class="fl"><span class="lb">${l}</span><input class="f" id="${id}" inputmode="decimal" autocomplete="off" placeholder="0"></label>`;
      sheet('Add my own food', `<form id="foodf" class="col" style="margin-top:16px"><label class="fl"><span class="lb">Name</span><input class="f" id="nf-n" maxlength="50" autocomplete="off" placeholder="Protein powder"></label><div class="g2">${n('nf-0', 'Calories, kcal')}${n('nf-1', 'Protein, g')}${n('nf-2', 'Carbs, g')}${n('nf-3', 'Fat, g')}</div><p class="err" id="nf-x" role="alert"></p><button class="b go">Save food</button></form>`, 'Copy the values per 100 g from the label.');
    }
    function saveFood() {
      const nm = $('#nf-n').value.replace(/[<>&"'`{}|\u2061\u2062]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 50), v = [0, 1, 2, 3].map(i => $('#nf-' + i).value.trim() === '' && i ? 0 : num($('#nf-' + i).value)), bad = t => { $('#nf-x').textContent = L10n.text(t); };
      if (nm.length < 2) return bad('Give it a name first.'); if (v[0] === null || v[0] > 900) return bad('Enter the calories per 100 g, from 0 to 900.'); if (v.slice(1).some(x => x === null || x > 100) || v[1] + v[2] + v[3] > 101) return bad('Protein, carbs and fat cannot be more than 100 g together.');
      if (Math.abs(v[0] - (4 * v[1] + 4 * v[2] + 9 * v[3])) > 60 + v[0] * .25) return bad('These numbers do not fit together. Check that they are all per 100 g and that the calories are in kcal, not kJ.');
      if (own().length >= 60) return bad('You can add up to 60 foods. Delete one first.');
      const id = 'e-' + Date.now(); S.save(id, { k: 'e', id, at: Date.now(), name: nm, v: v.map(x => Math.round(x * 10) / 10) }); again(); open(mineRec(S.docs[id]), 30); toast('Food saved.');
    }

    /* ---------- Supplements ---------- */
    const STRONG = '<span class="ev s">Strong evidence</span>', SOME = '<span class="ev m">Some evidence</span>', WEAK = '<span class="ev w">Not worth it</span>';
    function supps() {
      const p = profile(), f = target(), hide = p.risk, card = (t, ev, does, how, care, links) => `<div class="card sup"><div class="row sp wrap"><h3>${t}</h3>${ev}</div><p>${does}</p>${how && !hide ? `<p><b>How much:</b> ${how}</p>` : ''}${care ? `<p class="sub">${care}</p>` : ''}<p class="lb">${links.map(([d, l]) => doi(d, raw(l))).join(' ')}</p></div>`;
      main.innerHTML = L10n.html(`<div class="in">${head('#food', 'Back to Food', 'Supplements')}<p class="sub" style="margin-top:16px">All of this is optional. You can reach every goal in this app with food, sleep and training. The app earns nothing from supplements.</p>
        <div class="card warnbox"><h2>Read this first</h2><ul><li>Ask a doctor or pharmacist before you start, above all if you take medicine.</li><li>Do not take them if you have heart, kidney, liver, neurological or mental health problems, or if you are pregnant, breastfeeding or under 18.</li><li>Do not combine several supplements. Be careful with “pre-workout” mixes, which do exactly that.</li><li>Avoid buying online. Look for the EN 17444 standard on the label, which covers doping substances.</li></ul><p class="lb">This is the advice of <a href="https://www.anses.fr/fr/content/complements-alimentaires-et-aliments-enrichis-pour-sportifs-des-consommations-risque">ANSES</a>, the French food safety agency. It received 154 new reports of side effects from sports supplements between 2016 and February 2024, 18 of them very serious.</p></div>
        ${hide ? '<p class="card" style="margin-top:16px">You told us about a health condition, injury or pregnancy, so amounts are hidden here. Your doctor can tell you what is safe for you.</p>' : ''}
        <section><h2>These can help</h2>
        ${card('Protein powder', STRONG, `Useful only if your meals do not reach your protein target${f.ask ? '' : `, ${f.protein} g a day`}. It is food in powder form, not better than eggs, fish or lentils. Across 49 studies, extra protein added about 0.3 kg of lean mass, and nothing more above around 1.6 g per kg a day.`, 'only what is missing from your day. A 30 g scoop often holds 20 to 25 g of protein, so check the label.', '', [['10.1136/bjsports-2017-097608', 'Morton 2018'], ['10.1039/c9fo00182d', 'Li 2019']])}
        ${card('Creatine monohydrate', STRONG, 'The best studied one for muscle and strength. In adults under 50 who lifted, it added about 1.1 kg of lean mass compared with training alone. Some of that can be water in the muscle.', '3 to 5 g a day, every day, at any time. You do not need a loading phase.', 'No kidney harm was seen in healthy people at this dose, though very long use is less studied. It can raise creatinine in a blood test, so tell your doctor that you take it.', [['10.1519/JSC.0000000000004862', 'Desai 2024'], ['10.1080/15502783.2026.2718316', 'Wang 2026'], ['10.1186/s12970-021-00412-w', 'Antonio 2021'], ['10.1053/j.jrn.2026.04.010', 'Tsiaras 2026']])}
        ${card('Caffeine', STRONG, 'It makes strength and endurance a little better on the day. It does not build muscle by itself.', 'one or two coffees about an hour before you train. A filter coffee has about 90 mg. Stay under 200 mg at once and 400 mg a day.', 'ANSES advises against caffeine supplements before and during sport, so a coffee is enough. Close to bedtime it can cost you sleep.', [['10.1136/bjsports-2018-100278', 'Grgic 2020'], ['10.1186/s12970-020-00383-4', 'Guest 2021'], ['10.2903/j.efsa.2015.4102', 'EFSA 2015']])}</section>
        <section><h2>Small effects</h2>
        ${card('Citrulline malate', SOME, 'About 3 more reps out of 50, in 8 small studies. Whether that builds more muscle is not known.', '6 to 8 g, 40 to 60 minutes before training.', '', [['10.1123/ijsnem.2020-0295', 'Vårvik 2021']])}
        ${card('Beta-alanine', SOME, 'It helps hard efforts that last 1 to 4 minutes, so it does little for normal sets. It can make your skin tingle.', '4 to 6 g a day in small doses, for at least 4 weeks.', '', [['10.1186/s12970-015-0090-y', 'Trexler 2015']])}</section>
        <section><h2>Save your money</h2>
        ${card('BCAA', WEAK, 'If you eat enough protein, you already get them. A review found no good support for the claim that they build muscle.', '', '', [['10.1186/s12970-017-0184-9', 'Wolfe 2017']])}
        ${card('HMB', WEAK, 'In young people who lift, it did not improve muscle, fat or strength.', '', '', [['10.3390/nu12051523', 'Jakubowski 2020']])}
        ${card('Testosterone boosters', WEAK, 'Most of the ones tested do not raise testosterone.', '', '', [['10.1038/s41443-023-00763-9', 'Morgado 2024']])}
        ${card('Fat burners', WEAK, 'In studies they did less than eating well and exercising.', '', '', [['10.1177/0260106020982362', 'Clark 2021']])}
        ${card('Omega-3 for muscle', WEAK, 'It showed no effect on muscle mass and a very small one on strength. Oily fish is still good food.', '', '', [['10.1016/j.advnut.2022.11.005', 'Santo André 2023']])}</section>
        <p class="lb src">Studies found through <a href="https://pubmed.ncbi.nlm.nih.gov">PubMed</a>. This page gives general information, not medical advice.</p></div>`);
    }

    const act = {
      diet: b => { diet = +b.dataset.v; S.write(':diet', diet); redraw(); }, other: () => { seed = (seed + 1) % 420; S.write(':meal', seed); redraw(); },
      food: b => open(lookup(b), +b.dataset.g || (b.dataset.b ? size(b.dataset.b)[0] : 100)), ate: b => { const x = day().L[+b.dataset.v]; open({ ...x, v: x.v }, x.g, +b.dataset.v); },
      fg: b => { const i = $('#fg'), g = Math.max(0, Math.min(2000, (num(i.value) || 0) + +b.dataset.v)); i.value = L10n.dec(kg(g)); setG(g); },
      eat: () => { const g = Math.round(cur.g); if (!(g >= 1)) return toast('Enter how many grams.'); close(); if (cur.at !== undefined) { save(day().L.map((x, i) => i === cur.at ? { ...x, g } : x)); again(); return toast('Saved.'); } eat([entry(cur.r, g)], 'Added to today.'); again(); },
      uneat: () => { const was = day().L.slice(); close(); save(was.filter((_, i) => i !== cur.at)); again(); toast('Removed.', () => save(was)); },
      meal: b => { eat(build(target(), diet, seed).meals[+b.dataset.v].items.map(x => entry(base(x.k), x.g)), 'Meal added to today.'); again(); },
      allof: b => { all[b.dataset.v] = 1; again(); }, newfood: newFood, delfood: () => { const d = S.docs[cur.r.c]; close(); S.drop(d.id); again(); toast('Food deleted.', () => S.save(d.id, d)); }
    };
    function redraw() { const s = $('#sample'); if (s) { s.outerHTML = L10n.html(sample(target())); } else results(); }
    const input = t => { if (t.id === 'fs') { asked = t.value; clearTimeout(input.t); input.t = setTimeout(results, full ? 60 : 200); return true; } if (t.id === 'fg') { setG(num(t.value) || 0); return true; } };
    return { tally, sample, extras, credit, foods, supps, act, input, saveFood, eaten, fresh: () => { asked = ''; all = {}; }, any: () => day().L.length > 0 };
  }, { build, B, DAY, size, val, ADVICE });
})(typeof window === 'undefined' ? globalThis : window);
