/* A picture of one workout, to share. d: { banner, name, title, date, stats, lifts, tro, say } with every text already in the person's language. */
(function (root) {
  const W = 1080, H = 1350, F = '"Inter",-apple-system,system-ui,sans-serif';
  function draw(cv, d) {
    cv.width = W; cv.height = H; const c = cv.getContext('2d'), rtl = d.rtl, X = x => rtl ? W - x : x, L = rtl ? 'right' : 'left', E = rtl ? 'left' : 'right'; c.direction = rtl ? 'rtl' : 'ltr';
    const text = (s, x, y, size, w, f, al = L, room = W - 160) => { c.textAlign = al; c.textBaseline = 'alphabetic'; c.fillStyle = f; do { c.font = `${w} ${size}px ${F}`; size -= 2; } while (c.measureText(s).width > room && size > 20); c.fillText(s, X(x), y); return c.measureText(s).width; };
    const round = (x, y, w, h, r) => { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); };
    let g = c.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#0d1730'); g.addColorStop(1, '#080b12'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    const b = document.createElement('canvas'); b.width = W; b.height = 500; Object.assign(b.dataset, d.banner); root.Banners.draw(b, root.Banners.NICE[d.banner.b] ?? 2, true); c.drawImage(b, 0, 0);
    g = c.createLinearGradient(0, 230, 0, 502); g.addColorStop(0, 'rgba(9,14,28,0)'); g.addColorStop(1, 'rgba(10,17,36,1)'); c.fillStyle = g; c.fillRect(0, 230, W, 273);
    round(X(80) - (rtl ? 64 : 0), 56, 64, 64, 18); c.fillStyle = '#3478f6'; c.fill(); c.textAlign = 'center'; c.fillStyle = '#fff'; c.font = `900 44px ${F}`; c.fillText('J', X(80) + (rtl ? -32 : 32), 104); c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 14; text('Jimsoap', 162, 102, 38, 700, '#fff'); c.shadowBlur = 0;
    text(d.date, 80, 520, 34, 500, '#9fb2d4'); text(d.title, 80, 606, 84, 800, '#fff'); let y = 660; if (d.name) { text(d.name, 80, y, 38, 600, '#8cbcff'); y += 34; }
    const n = d.stats.length, w = (W - 160 - (n - 1) * 24) / n; y += 14; d.stats.forEach(([v, l], i) => { const x = 80 + i * (w + 24); round(rtl ? W - x - w : x, y, w, 160, 30); c.fillStyle = 'rgba(120,165,255,.1)'; c.fill(); text(v, x + 28, y + 84, 58, 800, '#fff', L, w - 50); text(l, x + 28, y + 128, 28, 500, '#9fb2d4', L, w - 50); }); y += 220;
    const rows = d.lifts.slice(0, d.tro.length ? 4 : 5), step = Math.min(78, (1262 - y - (d.tro.length ? 96 : 0)) / Math.max(1, rows.length)); rows.forEach(([a, v], i) => { const yy = y + i * step + 34; const vw = v ? text(v, W - 80, yy, 38, 700, '#fff', E, 360) : 0; text(a, 80, yy, 36, 500, '#d6e0f2', L, W - 200 - vw); c.fillStyle = 'rgba(150,180,235,.14)'; if (i < rows.length - 1) c.fillRect(80, yy + step * .36, W - 160, 2); });
    if (d.tro.length) { round(80, 1196, W - 160, 84, 26); g = c.createLinearGradient(80, 0, W - 80, 0); g.addColorStop(0, '#f6c945'); g.addColorStop(1, '#d99a20'); c.fillStyle = g; c.fill(); text(d.tro, 112, 1251, 36, 700, '#3b2602', L, W - 230); }
    text(d.say, 80, 1318, 26, 500, '#6f82a6');
  }
  root.Card = { draw };
})(window);
