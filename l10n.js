/* Languages. Screens are written in English; this file turns finished text into the chosen language.
   Numbers and marked parts (dates, exercise names, people's names) become {0}, {1}... so one entry covers every value.
   Plurals sit in the entry as [0:one|other], or [0:one|two|few|other] in Arabic, chosen by the number in {0}. */
(function (root) {
  const A = '\u2061', Z = '\u2062', KEY = 'overload:v1:lang', NAMES = { en: 'English', fr: 'Français', ar: 'العربية', es: 'Español', de: 'Deutsch' }, LOC = { en: 'en-GB', fr: 'fr-FR', ar: 'ar-u-nu-latn-ca-gregory', es: 'es-ES', de: 'de-DE' };
  const TOKEN = /\u2061([^\u2062]*)\u2062|\d{1,3}(?:,\d{3})+(?:\.\d+)?|\d+(?:\.\d+)?/g, WORDS = root.L10N || {};
  const disk = root.OverloadDisk, store = { get: () => { try { return JSON.parse((disk ? disk.get(KEY) : localStorage.getItem(KEY)) || 'null'); } catch { return null; } }, set: v => { try { disk ? disk.put(KEY, JSON.stringify(v)) : localStorage.setItem(KEY, JSON.stringify(v)); } catch {} } };
  const guess = () => { for (const l of (root.navigator && navigator.languages) || []) { const k = l.slice(0, 2).toLowerCase(); if (NAMES[k]) return k; } return 'en'; };
  let lang = NAMES[store.get()] ? store.get() : guess(), rules, dict, comma, days = {};
  const missing = new Set(), strip = s => s.replace(/[\u2061\u2062]/g, ''), raw = s => A + strip(String(s)) + Z;
  const EN = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], cap = s => s.charAt(0).toUpperCase() + s.slice(1);

  function load() {
    rules = new Intl.PluralRules(lang); dict = WORDS[lang] || {}; comma = ['fr', 'es', 'de'].includes(lang);
    days = Object.fromEntries(EN.map((d, i) => [d, date(new Date(2026, 0, 5 + i), { weekday: 'short' })]));
  }
  // English number text to the local form. Whole numbers stay as they are, so years and plate sizes never change.
  const number = t => { if (!comma || !/[.,]/.test(t)) return t; const n = +t.replace(/,/g, ''), dp = (t.split('.')[1] || '').length; return n.toLocaleString(LOC[lang], { minimumFractionDigits: dp, maximumFractionDigits: dp, useGrouping: n >= 10000 || /,/.test(t) ? 'always' : false }); };
  const local = s => s.replace(TOKEN, (m, r) => r !== undefined ? r : number(m)), sign = s => lang === 'ar' && /^\s*[+−]\d/.test(s) ? '\u2066' + s + '\u2069' : s;
  function fill(v, args) {
    const vals = args.map(a => a.r === undefined ? number(a.n) : lang === 'ar' ? (/\p{L}/u.test(a.r) ? '\u2068' : '\u2067') + a.r + '\u2069' : a.r); // Arabic: each name or date keeps its own direction
    return v.replace(/\[(\d):([^\]]*)\]/g, (_, i, f) => { const L = f.split('|'), a = args[i], c = rules.select(a && a.n ? +a.n.replace(/,/g, '') : 2); return lang === 'ar' ? L[{ one: 0, two: 1, few: 2 }[c] ?? 3] ?? L[L.length - 1] : L[c === 'one' ? 0 : 1] ?? L[0]; }).replace(/\{(\d)\}/g, (_, i) => vals[i] ?? '');
  }
  let names = new Set(); // names people typed themselves stay as they are
  function find(s) { // s has no outer spaces
    if (names.has(s)) return s;
    if (days[s]) return days[s];
    const args = [], key = s.replace(/\u00a0/g, ' ').replace(TOKEN, (m, r) => `{${args.push(r !== undefined ? { r } : { n: m }) - 1}}`);
    if (!/\p{L}/u.test(key.replace(/\{\d\}/g, ''))) return key === '{0}' && args[0].r !== undefined && lang !== 'ar' ? cap(args[0].r) : sign(local(s));
    if (Object.hasOwn(dict, key)) return fill(dict[key], args);
    const plural = key.replace(/(\{\d\}(?: hard| planned)?) (set|workout|week|session|exercise|rep|record|minute)\b/g, '$1 $2s'); if (plural !== key && Object.hasOwn(dict, plural)) return fill(dict[plural], args); // English singulars share the plural's entry
    const m = /^(.+) ([ABC])$/.exec(s); if (m && Object.hasOwn(dict, m[1])) return dict[m[1]] + ' ' + m[2];
    return null;
  }
  const cut = (s, re) => s.replace(re, (m, end) => end === undefined ? m : end + '\u0003').split('\u0003'); // splits, but never inside a marked part
  function text(str) {
    const s = String(str); if (lang === 'en') return strip(s);
    const m = /^(\s*)([^]*?)(\s*)$/.exec(s); if (!m[2]) return s;
    let t = find(m[2]);
    if (t === null) { // several sentences: translate the longest runs that have an entry
      const P = cut(m[2], /\u2061[^\u2062]*\u2062|([.!?]) +/g), out = []; let i = 0;
      while (i < P.length && P.length > 1) { let j = P.length, x = null; for (; j > i && x === null; j--) x = find(P.slice(i, j).join(' ')); if (x === null) break; out.push(x); i = j + 1; }
      if (P.length > 1 && i >= P.length) t = out.join(' ');
    }
    if (t === null) { const P = cut(m[2], /\u2061[^\u2062]*\u2062|(), /g), L = P.map(find); if (P.length > 1 && L.every(x => x !== null)) t = L.join(lang === 'ar' ? '، ' : ', '); }
    if (t === null) { missing.add(m[2].replace(/\u00a0/g, ' ').replace(TOKEN, () => '#')); t = local(m[2]); }
    return m[1] + strip(t) + m[3];
  }
  function html(str) {
    const s = String(str); if (lang === 'en') return strip(s);
    let svg = 0;
    return strip(s.split(/(<[^>]*>)/).map((p, i) => {
      if (!(i % 2)) return !p.trim() ? p : svg ? local(p) : text(p);
      if (p.startsWith('<svg')) svg++; else if (p === '</svg>') svg--;
      if (comma && p.startsWith('<input') && p.includes('"decimal"')) p = p.replace(/ value="(\d+)\.(\d+)"/, ' value="$1,$2"');
      return p.replace(/ (aria-label|placeholder|alt|label)="([^"]+)"/g, (_, k, v) => ` ${k}="${text(v)}"`);
    }).join(''));
  }
  function date(ms, o) {
    const d = new Date(ms), only = o && Object.keys(o).length === 1 && o.weekday === 'short';
    if (only && lang === 'ar') return ['أحد', 'اثن', 'ثلا', 'أرب', 'خمي', 'جمع', 'سبت'][d.getDay()];
    const t = d.toLocaleDateString(LOC[lang], o); return only ? cap(t.replace('.', '')) : lang === 'ar' ? '\u2067' + t + '\u2069' : t;
  }
  // Text that is already in the page: keeps the English beside each piece, so that it can change language later.
  let fixed = [];
  function page(el) {
    const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) if (n.data.trim() && !n.parentElement.closest('script,style,svg')) fixed.push([n, n.data]);
    for (const e of el.querySelectorAll('[aria-label]')) fixed.push([e.getAttributeNode('aria-label'), e.getAttribute('aria-label')]);
    apply();
  }
  function apply() {
    const h = document.documentElement; h.lang = lang; h.dir = lang === 'ar' ? 'rtl' : 'ltr';
    fixed = fixed.filter(([n]) => n.nodeType === 2 ? n.ownerElement && n.ownerElement.isConnected : n.isConnected); for (const [n, en] of fixed) n.nodeType === 2 ? n.value = text(en) : n.data = text(en);
  }
  load();
  root.L10n = { NAMES, mine: L => { names = new Set(L.filter(Boolean)); }, get lang() { return lang; }, get rtl() { return lang === 'ar'; }, raw, text, html, local: s => strip(local(String(s))), date, page, missing, dec: v => comma ? String(v).replace('.', ',') : String(v), lower: s => lang === 'de' ? s : s.toLowerCase(), set(l) { lang = l; store.set(l); load(); apply(); dispatchEvent(new Event('l10n')); } };
  if (typeof document !== 'undefined') { document.documentElement.lang = lang; document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'; }
})(typeof window === 'undefined' ? globalThis : window);
