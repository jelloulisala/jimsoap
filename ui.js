/* Drawing kit: icons, body maps, barbell, rings, charts, dialogs. No app state here. */
(function () {
  const E = Engine, $ = (s, r = document) => r.querySelector(s), still = matchMedia('(prefers-reduced-motion:reduce)');
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');

  const P = {
    home: 'M4 11l8-7 8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z', train: 'M7 7v10M17 7v10M4 9.5v5M20 9.500v5M7 12h10', chart: 'M4 20h16M7 16v-4M12 16V6M17 16v-7', user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM5 20c.500-3.600 3.300-5.500 7-5.500s6.500 1.900 7 5.500',
    play: 'M8 5.500v13l10.500-6.500z', check: 'M5 12.500l4.500 4.500L19 7.500', clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7.500V12l3 2', up: 'M6 14.500l6-6 6 6', down: 'M6 9.500l6 6 6-6', left: 'M14.500 6l-6 6 6 6', right: 'M9.500 6l6 6-6 6', swap: 'M4 8h14l-3.500-3.500M20 16H6l3.500 3.500', plus: 'M12 5v14M5 12h14', minus: 'M5 12h14',
    pain: 'M12 4L2.800 19.500h18.400zM12 10v4.500M12 17.200v.1', x: 'M6 6l12 12M18 6L6 18', list: 'M9 7h11M9 12h11M9 17h11M4.500 7v.1M4.500 12v.1M4.500 17v.1', move: 'M5 6h14v14H5zM5 10h14M9 4v3M15 4v3', edit: 'M5 19l1-4L16 5l3 3L9 18z', camera: 'M4 8h3.500L9 5.500h6L16.500 8H20v11H4zM12 16.500a3.200 3.200 0 1 0 0-6.400 3.200 3.200 0 0 0 0 6.400z', lock: 'M6 11h12v9H6zM8.500 11V8a3.500 3.500 0 0 1 7 0v3', food: 'M7 4v16M4.500 4v4.500a2.500 2.500 0 0 0 5 0V4M17 20v-7M17 13c-2 0-2.500-2-2.500-4.500S15.500 4 17 4z', trophy: 'M8 4h8v5a4 4 0 0 1-8 0zM8 6H4.500c0 3 1.500 4.500 3.800 4.500M16 6h3.500c0 3-1.500 4.500-3.800 4.500M12 13v4M8.500 20h7M10 20l.5-3h3l.5 3'
  };
  const ico = n => `<svg class="i${n === 'left' || n === 'right' ? ' fl' : ''}" viewBox="0 0 24 24" aria-hidden="true"><path d="${P[n]}"/></svg>`;

  /* ---------- Body map ---------- */
  // Right half of each figure. It is mirrored to make the left half.
  const FRONT = [
    [0, 'M60 34L67 37Q75 43 84 45L61 49z'], ['shoulders', 'M81 45.500Q95 45 97.500 60Q98 69 93 73Q87 63 79.500 57Q77 50 81 45.500z'], ['chest', 'M61.200 51Q71 47 78 51.500L80 59Q86 64 84 72Q75 81 61.200 75z'],
    ['biceps', 'M87 73.500Q92 76.500 96.500 74.500Q101.500 87 98 100Q93 103.500 89.500 100Q84.500 87 87 73.500z'], [0, 'M90 103Q95 106 99 102.500Q105.500 118 103 137L97.500 138Q90.500 121 90 103z'], [0, 'M97.500 140.500L103.500 139.500Q107 147 103 154Q98 154 97 148z'],
    ['abs', 'M61.200 79Q67 81 72 79.500L72 87.500H61.200zM61.200 89.500H72V98H61.200zM61.200 100H72L71.500 110H61.200zM61.200 112H71Q69.500 124 61.200 131z'], [0, 'M74.500 79Q81 78 84 74Q81.500 94 84 114Q79 122 73 121Q75 99 74.500 79z'],
    ['quads', 'M65 134Q73 125 85 118Q92 140 87.500 164Q84 182 77.500 184Q70 180 66 164Q62.500 148 65 134z'], [0, 'M61.200 135L63.500 136Q62 150 64 160L61.200 156z'], [0, 'M72 188Q77 184 83 187Q84 192 82 196Q77 198 73 195z'], [0, 'M72 199Q78 202 84 198.500Q88.500 213 83 232L76 233Q70 215 72 199z'], [0, 'M76 235.500L83.500 235Q86 241 90 244H75z']];
  const BACK = [
    ['back', 'M60.800 34L67 37Q75 43 82 45.500Q74 53 71 62Q67 74 60.800 84z'], ['shoulders', 'M84 45.500Q95 46 97.500 60Q98 69 93 73Q88 63 78 57Q79 50 84 45.500z'], ['back', 'M61.200 88Q71 74 74 60Q83 63 86 71Q85 92 74 110L61.200 114z'],
    ['triceps', 'M88 73.500Q93 76.500 96.800 74.500Q102 87 98.500 100Q93.500 103.500 90 100Q86 87 88 73.500z'], [0, 'M90.500 103Q95 106 99.500 102.500Q105.500 118 103 137L97.500 138Q90.500 121 90.500 103z'], [0, 'M97.500 140.500L103.500 139.500Q107 147 103 154Q98 154 97 148z'], [0, 'M61.200 117L75 112.500L82 104Q81 113 83.500 119Q72 119 61.200 127z'],
    ['glutes', 'M61.200 130Q72 121 85 122Q92 137 86 150Q73 158 61.200 149z'], ['hams', 'M64 154Q75 160 87 153Q90.500 168 85 185Q77 191 70 185Q63.500 170 64 154z'], ['calves', 'M70.500 192Q78 187 85.500 192Q90 206 83.500 221Q77 226 72.500 219Q67.500 206 70.500 192z'], [0, 'M74.500 225.500Q78 227.500 82 225L83 236H75.500z'], [0, 'M75 238.500H84L88 244H74z']];
  function figure(side, lv, x) {
    const half = (side === 'front' ? FRONT : BACK).map(([m, d]) => { const v = m ? Math.min(1, lv[m] || 0) : 0; return `<path d="${d}" fill="${v ? `color-mix(in srgb,#3478F6 ${Math.round(30 + v * 70)}%,#22304a)` : '#22304a'}"/>`; }).join('');
    return `<g transform="translate(${x} 0)"><ellipse cx="60" cy="18" rx="10.500" ry="13" fill="#22304a"/><path d="M54.500 29h11v6l-5.500 3-5.500-3z" fill="#1c283c"/>${half}<g transform="matrix(-1 0 0 1 120 0)">${half}</g></g>`;
  }
  const names = lv => Object.keys(lv).filter(m => lv[m] > 0).map(m => L10n.lower(L10n.text(E.MUSCLES[m]))).join(L10n.rtl ? '، ' : ', ');
  const body = lv => `<svg viewBox="8 0 224 248" role="img" aria-label="Muscles highlighted: ${L10n.raw(names(lv) || L10n.text('none'))}">${figure('front', lv, 0)}${figure('back', lv, 118)}</svg>`;
  const SIDE = { back: 1, triceps: 1, hams: 1, glutes: 1, calves: 1 }, BOX = { quads: '22 112 76 76', hams: '22 120 76 76', glutes: '22 100 76 76', calves: '22 172 76 76', abs: '22 62 76 76' };
  function thumb(ex) { const e = E.BY[ex], m = e.main; return `<span class="th"><svg viewBox="${BOX[m] || '16 28 88 88'}" aria-hidden="true">${figure(SIDE[m] ? 'back' : 'front', e.m, 0)}</svg></span>`; }

  /* ---------- Barbell: one plate a side for each step ---------- */
  function bell(k, from = 0) {
    let s = '';
    for (let i = 0; i < k; i++) {
      const h = i < 4 ? 176 : i < 8 ? 148 : 112, y = 112 - h / 2, c = i < 4 ? ['#3478F6', '#2B66D6'][i % 2] : ['#24334d', '#1b273b'][i % 2];
      for (const [d, x] of [['L', 243 - i * 19], ['R', 540 + i * 19]]) s += `<g class="pt ${i >= from ? 'new ' : ''}${d}" style="--n:${i - from}"><rect x="${x}" y="${y}" width="17" height="${h}" rx="4.500" fill="${c}"/><rect x="${x + 1}" y="${y + 1}" width="15" height="2" rx="1" fill="#fff" opacity=".35"/><rect x="${x + 3}" y="${y + 6}" width="2" height="${h - 12}" rx="1" fill="#fff" opacity=".2"/></g>`;
    }
    return `<svg class="bar" viewBox="0 0 800 200" aria-hidden="true"><rect x="6" y="104" width="788" height="16" rx="4" fill="#3b475a"/><rect x="6" y="105" width="788" height="2" fill="#fff" opacity=".22"/><rect x="262" y="104" width="276" height="16" fill="#0b101a"/><rect x="262" y="107" width="276" height="10" fill="#4a5870"/><rect x="262" y="108" width="276" height="1.500" fill="#fff" opacity=".28"/>${s}<rect x="260" y="93" width="11" height="38" rx="3" fill="#6b7a92"/><rect x="529" y="93" width="11" height="38" rx="3" fill="#6b7a92"/></svg>`;
  }

  // Login scene: the lifter behind the loaded bar
  const scene = () => `<svg class="man" viewBox="8 0 104 246" aria-hidden="true">${figure('front', { quads: .5, shoulders: .3, chest: .3 }, 0)}</svg>` + bell(5);

  const ring = (pct, inner, done) => `<div class="ring"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="45"/>${pct > 0 ? `<circle class="v ${done ? 'done' : ''}" cx="50" cy="50" r="45" pathLength="100" style="stroke-dashoffset:${100 - Math.min(100, pct)}"/>` : ''}</svg><div>${inner}</div></div>`;

  function spark(v) {
    if (v.length < 2) return '';
    const lo = Math.min(...v), hi = Math.max(...v), y = x => 26 - (x - lo) / Math.max(1e-6, hi - lo) * 22, pts = v.map((x, i) => i / (v.length - 1) * 68 + 2 + ',' + (hi === lo ? 15 : y(x)));
    return `<svg width="76" height="30" viewBox="0 0 76 30" aria-hidden="true" style="flex:none"><polyline points="${pts.join(' ')}" fill="none" stroke="#3478F6" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="${pts[pts.length - 1].split(',')[0]}" cy="${pts[pts.length - 1].split(',')[1]}" r="3" fill="#55A5FF"/></svg>`;
  }

  // Interactive line: drag or hover to read any point. pts = [{t, v, label, sub}]
  function line(host, pts, unit) {
    const W = host.clientWidth || 600, H = 248, L = 40, R = 16, T = 64, B = 28, vs = pts.map(p => p.v), lo = Math.min(...vs), hi = Math.max(...vs), pad = Math.max(1, (hi - lo) * .18);
    const t0 = pts[0].t, t1 = pts[pts.length - 1].t, X = t => L + (t - t0) / Math.max(1, t1 - t0) * (W - L - R), Y = v => T + (hi + pad - v) / (hi - lo + 2 * pad) * (H - T - B), xy = pts.map(p => [X(p.t), Y(p.v)]), D = xy.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('');
    const ticks = hi - lo > 1 ? [lo, hi] : [hi];
    host.innerHTML = L10n.html(`<svg height="${H}" role="img" aria-label="From ${vs[0].toFixed(1)} to ${vs[vs.length - 1].toFixed(1)} ${unit}">${ticks.map(v => `<line x1="${L}" x2="${W - R}" y1="${Y(v)}" y2="${Y(v)}" stroke="rgb(255 255 255/.07)"/><text x="${L - 10}" y="${Y(v) + 4}" text-anchor="end">${Math.round(v)}</text>`).join('')}
      <path d="${D}L${xy[xy.length - 1][0]} ${H - B}L${xy[0][0]} ${H - B}z" fill="#3478F6" opacity=".1"/><path d="${D}" fill="none" stroke="#3478F6" stroke-width="2.500" stroke-linejoin="round" stroke-linecap="round" pathLength="1" style="stroke-dasharray:1;animation:ln .6s ease-out"/><text x="${L}" y="${H - 6}">${pts[0].label}</text><text x="${W - R}" y="${H - 6}" text-anchor="end">${pts[pts.length - 1].label}</text><line id="lx" y1="${T}" y2="${H - B}" stroke="rgb(255 255 255/.18)"/><circle id="lp" r="6" fill="#55A5FF" stroke="#080B12" stroke-width="3"/></svg><div class="tip"></div>`);
    const tip = $('.tip', host), show = i => { const [x, y] = xy[i]; $('#lp', host).setAttribute('cx', x); $('#lp', host).setAttribute('cy', y); $('#lx', host).setAttribute('x1', x); $('#lx', host).setAttribute('x2', x); tip.innerHTML = L10n.html(`<b>${pts[i].v.toFixed(1)} ${unit}</b>${esc(pts[i].sub || pts[i].label)}`); const w = tip.offsetWidth / 2; tip.style.left = Math.min(W - w, Math.max(w, x)) + 'px'; tip.style.top = Math.max(44, y - 12) + 'px'; };
    show(pts.length - 1);
    const near = e => { const x = e.clientX - host.getBoundingClientRect().left; let b = 0; xy.forEach((p, i) => { if (Math.abs(p[0] - x) < Math.abs(xy[b][0] - x)) b = i; }); show(b); };
    host.onpointermove = near; host.onpointerdown = near; host.onpointerleave = () => show(pts.length - 1);
  }
  document.head.insertAdjacentHTML('beforeend', '<style>@keyframes ln{from{stroke-dashoffset:1}}</style>');

  function countUp(root) {
    if (still.matches || root.classList.contains('slid')) return;
    for (const el of root.querySelectorAll('[data-count]')) {
      const to = +el.dataset.count, t0 = performance.now(), dp = to % 1 ? 1 : 0;
      const f = t => { const x = Math.min(1, (t - t0) / 700), v = to * (1 - (1 - x) ** 4); el.textContent = L10n.text(dp ? v.toFixed(1) : Math.round(v).toLocaleString('en-GB')); if (x < 1 && el.isConnected) requestAnimationFrame(f); };
      requestAnimationFrame(f);
    }
  }
  const N = n => `<span data-count="${n}">${n % 1 ? n.toFixed(1) : Math.round(n).toLocaleString('en-GB')}</span>`;

  const dlg = $('#sheet');
  const sheet = (title, html, sub) => { dlg.innerHTML = L10n.html(`<div class="row sp" style="align-items:start"><h2 id="sh-t" tabindex="-1">${title}</h2><button class="ib" data-a="close" aria-label="Close" style="margin-block-start:-8px;margin-inline-end:-8px;background:var(--s2)">${ico('x')}</button></div>${sub ? `<p class="sub" style="margin-top:8px">${sub}</p>` : ''}${html}`); dlg.setAttribute('aria-labelledby', 'sh-t'); if (!dlg.open) dlg.showModal(); $('#sh-t').focus(); };
  const close = () => { if (dlg.open) dlg.close(); };
  dlg.addEventListener('click', e => { if (e.target === dlg) close(); });

  window.UI = { $, esc, ico, body, thumb, bell, scene, ring, spark, line, countUp, N, sheet, close, still, dlg };
})();
