/* A few drawn scenes. Everything is painted from the time alone, so each frame is always the same. */
(function (root) {
  const P = (t, a, b) => Math.max(0, Math.min(1, (t - a) / (b - a))), out = x => 1 - (1 - x) ** 3, io = x => x * x * (3 - 2 * x), inn = x => x ** 3, mix = (a, b, x) => a + (b - a) * x;
  const seed = n => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); }, V = { hi: '#b79bff', a: '#8b4dff', b: '#6d28d9', c: '#4c1d95', d: '#2e1065' };
  const lin = (c, x0, y0, x1, y1, ...s) => { const g = c.createLinearGradient(x0, y0, x1, y1); s.forEach(([o, k]) => g.addColorStop(o, k)); return g; }, rad = (c, x, y, r, ...s) => { const g = c.createRadialGradient(x, y, 0, x, y, r); s.forEach(([o, k]) => g.addColorStop(o, k)); return g; };
  const fill = (c, d, f) => { c.fillStyle = f; c.fill(typeof d === 'string' ? new Path2D(d) : d); }, line = (c, d, s, w) => { c.strokeStyle = s; c.lineWidth = w; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke(new Path2D(d)); };
  const rr = (x, y, w, h, r) => `M${x + r} ${y}h${w - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${h - 2 * r}a${r} ${r} 0 0 1 ${-r} ${r}h${2 * r - w}a${r} ${r} 0 0 1 ${-r} ${-r}v${2 * r - h}a${r} ${r} 0 0 1 ${r} ${-r}z`;
  const puff = (c, x, y, r, a) => { if (a <= .004) return; c.fillStyle = rad(c, x, y, r, [0, `rgba(226,218,244,${a})`], [.55, `rgba(196,184,226,${a * .55})`], [1, 'rgba(170,160,210,0)']); c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };

  /* The car from above, nose to the right */
  function top(c, steer) {
    c.fillStyle = lin(c, 60, 0, 330, 0, [0, 'rgba(255,240,196,.5)'], [1, 'rgba(255,240,196,0)']); for (const s of [-1, 1]) { c.beginPath(); c.moveTo(58, s * 20); c.lineTo(330, s * 20 - 58); c.lineTo(330, s * 20 + 58); c.fill(); }
    fill(c, rr(-70, -29, 142, 58, 16), 'rgba(0,0,0,.4)');
    for (const [x, y, w] of [[40, -28, steer], [40, 28, steer], [-42, -28, 0], [-42, 28, 0]]) { c.save(); c.translate(x, y); c.rotate(w); fill(c, rr(-13, -5, 26, 10, 3), '#07080c'); c.restore(); }
    fill(c, 'M-66 -22Q-66 -29 -58 -29H44Q66 -28 69 -12V12Q66 28 44 29H-58Q-66 29 -66 22z', lin(c, 0, -29, 0, 29, [0, V.a], [.5, V.b], [1, V.c]));
    fill(c, 'M26 -23Q38 0 26 23L8 19Q14 0 8 -19z', '#0d1020'); fill(c, 'M-58 -20L-46 -18Q-49 0 -46 18L-58 20Q-61 0 -58 -20z', '#0d1020');
    fill(c, 'M6 -20Q12 0 6 20H-44Q-47 0 -44 -20z', lin(c, 0, -20, 0, 20, [0, V.hi], [.4, V.a], [1, V.b])); fill(c, 'M4 -24L22 -26 14 -22H-40L-36 -25zM4 24L22 26 14 22H-40L-36 25z', '#0d1020');
    line(c, 'M34 -18Q46 -14 62 -13M34 18Q46 14 62 13', 'rgba(255,255,255,.25)', 1.6); fill(c, rr(-71, -27, 7, 54, 3), V.d);
    fill(c, rr(60, -25, 8, 10, 3) + rr(60, 15, 8, 10, 3), '#fff4cf'); fill(c, rr(-69, -25, 5, 11, 2) + rr(-69, 14, 5, 11, 2), '#ff3b5c'); fill(c, 'M14 -29l6 -8 6 1 -4 8zM14 29l6 8 6 -1 -4 -8z', V.b);
  }
  /* The car from the side, nose to the right, wheels on y = 0 */
  function side(c, t, spin, turn) {
    c.save(); c.scale(1, .16); c.fillStyle = rad(c, 0, 0, 190, [0, 'rgba(0,0,0,.75)'], [.8, 'rgba(0,0,0,.45)'], [1, 'rgba(0,0,0,0)']); c.beginPath(); c.arc(0, 0, 190, 0, 7); c.fill(); c.restore();
    const glass = new Path2D('M-106 -78L-88 -107Q-84 -111 -76 -111.500H8Q18 -111.500 25 -105L57 -78z');
    fill(c, 'M-150 -20L-151 -47Q-151 -60 -144 -72L-119 -110Q-113 -119 -100 -120H12Q26 -120 36 -112L74 -80 126 -71Q146 -67 149 -48L151 -26Q151 -17 142 -16H-140Q-149 -15 -150 -20z', lin(c, 0, -120, 0, -14, [0, V.hi], [.22, V.a], [.62, V.b], [1, V.c]));
    fill(c, 'M-122 -113L-148 -112 -146 -105 -126 -103z', V.c); fill(c, 'M-148 -30H150L151 -24Q151 -15 142 -15H-140Q-149 -15 -149 -24z', V.d);
    fill(c, glass, lin(c, 0, -112, 0, -78, [0, '#1a2140'], [1, '#0a0d1b']));
    c.save(); c.clip(glass); // the driver: a seat, shoulders and a cap
    fill(c, rr(-33, -103, 17, 40, 7), '#20253c'); fill(c, 'M-22 -72Q-14 -86 0 -86T20 -70V-60H-24z', '#11131f'); fill(c, 'M-10 -97Q-10 -108 2 -108T13 -96Q13 -85 3 -84T-10 -97z', '#b97f5c'); fill(c, 'M-12 -97Q-13 -111 1 -111T13 -100L25 -97Q25 -94 21 -94L-11 -95z', '#0b0c14');
    line(c, 'M34 -74L28 -88', '#2b3150', 4); c.fillStyle = 'rgba(200,214,255,.1)'; c.beginPath(); c.moveTo(-70, -78); c.lineTo(-46, -112); c.lineTo(-30, -112); c.lineTo(-54, -78); c.fill(); c.restore();
    fill(c, 'M-44 -112H-35L-33 -77H-43z', V.b); line(c, 'M-38 -76Q-41 -45 -36 -26M62 -76Q64 -44 56 -26M-36 -26H56', 'rgba(20,6,60,.55)', 1.6); fill(c, rr(-28, -66, 17, 4.5, 2), V.d); line(c, 'M-142 -62Q0 -74 144 -56', 'rgba(255,255,255,.28)', 1.8);
    fill(c, 'M60 -84L72 -86Q77 -86 77 -80T70 -74L60 -76z', V.c); fill(c, 'M122 -66Q140 -64 146 -51L128 -52Q121 -56 122 -66z', '#fff3c9'); fill(c, 'M-149 -66L-138 -68Q-133 -61 -134 -52L-151 -50z', '#ff3658'); fill(c, 'M108 -36H149L150 -27H112z', '#120a26');
    c.fillStyle = rad(c, 146, -56, 90, [0, 'rgba(255,240,190,.75)'], [.3, 'rgba(255,236,180,.22)'], [1, 'rgba(255,236,180,0)']); c.beginPath(); c.arc(146, -56, 90, 0, 7); c.fill();
    for (const [x, w] of [[-92, 1], [94, turn]]) {
      c.save(); c.translate(x, -27); c.beginPath(); c.arc(0, -2, 34, Math.PI, 0); c.lineTo(34, 12); c.lineTo(-34, 12); c.fillStyle = '#0a0616'; c.fill(); c.scale(w, 1);
      c.fillStyle = '#0b0c12'; c.beginPath(); c.arc(0, 0, 28, 0, 7); c.fill(); c.fillStyle = '#c9cede'; c.beginPath(); c.arc(0, 0, 19, 0, 7); c.fill(); c.fillStyle = '#23283a'; c.beginPath(); c.arc(0, 0, 16.5, 0, 7); c.fill();
      c.rotate(spin); for (let i = 0; i < 5; i++) { c.rotate(Math.PI * .4); fill(c, 'M-3 -3L-2 -17H2L3 -3z', '#dfe3f0'); } c.fillStyle = V.a; c.beginPath(); c.arc(0, 0, 4.5, 0, 7); c.fill(); c.restore();
    }
  }

  /* Shot 1: a corner seen from above. The car slides through it, tail out. */
  function corner(c, W, H, t) {
    const k = W / 390, X = W * 1.02, Y = H * .27, R = 262 * k, T = 2.15, ang = s => mix(4.1, 1.3, io(P(s, -.35, T)) * .35 + P(s, -.35, T) * .65), slip = s => mix(.3, .8, out(P(s, 0, .9)));
    const at = s => { const a = ang(s); return [X + Math.cos(a) * R, Y + Math.sin(a) * R, a - Math.PI / 2 - slip(s) * .9]; };
    c.fillStyle = lin(c, 0, 0, 0, H, [0, '#171a2b'], [1, '#0d0f1a']); c.fillRect(0, 0, W, H);
    for (let i = 0; i < 90; i++) { c.fillStyle = `rgba(255,255,255,${.02 + seed(i) * .03})`; c.fillRect(seed(i + 200) * W, seed(i + 400) * H, 2, 2); }
    fill(c, (() => { const p = new Path2D(); p.arc(X, Y, R - 96 * k, 0, 7); return p; })(), '#12281f');
    for (let i = 0; i < 44; i++) { c.strokeStyle = i % 2 ? '#e8e9f2' : '#d6304f'; c.lineWidth = 13 * k; c.lineCap = 'butt'; c.beginPath(); c.arc(X, Y, R - 90 * k, i * .1428, (i + 1) * .1428); c.stroke(); }
    c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 4 * k; c.beginPath(); c.arc(X, Y, R + 108 * k, 0, 7); c.stroke(); c.setLineDash([34 * k, 30 * k]); c.strokeStyle = 'rgba(255,255,255,.2)'; c.beginPath(); c.arc(X, Y, R + 6 * k, 0, 7); c.stroke(); c.setLineDash([]);
    const wheel = (s, y) => { const [x, z, h] = at(s); return [x + (Math.cos(h) * -42 - Math.sin(h) * y) * k, z + (Math.sin(h) * -42 + Math.cos(h) * y) * k]; };
    c.lineCap = 'round'; for (const y of [-27, 27]) { c.strokeStyle = 'rgba(4,4,9,.62)'; c.lineWidth = 9 * k; c.beginPath(); for (let s = -.35, f = 1; s <= t; s += .03, f = 0) { const [a, b] = wheel(s, y); f ? c.moveTo(a, b) : c.lineTo(a, b); } c.stroke(); }
    const smoke = lo => { for (let i = 0, s = -.3; s < t; s += .035, i++) { const age = t - s; if (age > 1.5 || (age < .22) !== lo) continue; const [a, b] = wheel(s, i % 2 ? 27 : -27); puff(c, a + (seed(i) - .5) * 40 * age * k, b + (seed(i + 50) - .5) * 40 * age * k, (14 + 62 * out(age / 1.5)) * k, .5 * (1 - age / 1.5)); } };
    smoke(false); const [x, y, h] = at(t); c.save(); c.translate(x, y); c.rotate(h); c.scale(k * 1.28, k * 1.28); top(c, .6); c.restore(); smoke(true);
  }
  /* Shot 2: the same car slides to a stop, and the camera goes to the driver's window. */
  function stop(c, W, H, t) {
    const k = W / 390, G = H * .64, u = out(P(t, 0, 1.55)), z = inn(P(t, 1.65, 2.75)), S = 1 + z * 8.5, x = mix(-W * .75, W * .5, u), v = 1 - P(t, 0, 1.55), lean = Math.sin(P(t, 1.25, 1.9) * 9) * (1 - P(t, 1.25, 1.9)) * .028 - v * .05, K = k * 1.02;
    const fx = W * .5 + 2 * K, fy = G - 97 * K, sh = v * 3; c.save(); c.translate(W / 2, mix(fy, H * .47, z)); c.scale(S, S); c.translate(-fx + Math.sin(t * 71) * sh, -fy + Math.sin(t * 93) * sh);
    c.fillStyle = lin(c, 0, 0, 0, G, [0, '#0b0a1f'], [.6, '#26134f'], [1, '#5b2a86']); c.fillRect(-W, -H, W * 3, H * 3); for (let i = 0; i < 60; i++) { c.fillStyle = `rgba(255,255,255,${.2 + seed(i + 9) * .6})`; c.fillRect(seed(i) * W, seed(i + 70) * H * .42, 1.6, 1.6); }
    const mx = W * .74, my = H * .25; c.fillStyle = rad(c, mx, my, 130 * k, [0, 'rgba(250,236,255,.5)'], [1, 'rgba(250,236,255,0)']); c.fillRect(0, 0, W, H * .6); c.fillStyle = '#f7ecff'; c.beginPath(); c.arc(mx, my, 34 * k, 0, 7); c.fill();
    for (const [o, col, n, m] of [[0, '#1d0f42', 11, .26], [40, '#130a2e', 9, .17]]) for (let i = 0; i < n; i++) { const w = W / n * 1.25, h = H * m * (.45 + seed(i + o) * .55), bx = i * W / n - 6; c.fillStyle = col; c.fillRect(bx, G - 26 * k - h, w, h + 30 * k); for (let j = 0; j < 9; j++) if (seed(i * 9 + j + o) > .55) { c.fillStyle = 'rgba(255,214,140,.55)'; c.fillRect(bx + 6 + (j % 3) * w * .27, G - 14 * k - h + 10 * k + Math.floor(j / 3) * 17 * k, 5 * k, 7 * k); } }
    c.fillStyle = lin(c, 0, G - 26 * k, 0, H, [0, '#262a3f'], [.25, '#171a29'], [1, '#0a0b13']); c.fillRect(-W, G - 26 * k, W * 3, H); c.fillStyle = '#8f97b5'; c.fillRect(-W, G - 50 * k, W * 3, 7 * k); for (let i = -1; i < 7; i++) c.fillRect(i * 70 * k, G - 50 * k, 5 * k, 24 * k);
    c.fillStyle = 'rgba(255,255,255,.35)'; for (let i = -1; i < 5; i++) c.fillRect(i * 120 * k, G + 74 * k, 66 * k, 6 * k);
    c.strokeStyle = 'rgba(3,3,8,.6)'; c.lineWidth = 7 * k; for (const w of [-92, 94]) { c.beginPath(); c.moveTo(-W, G + 1); c.lineTo(x + w * K, G + 1); c.stroke(); }
    const smoke = lo => { for (let i = 0; i < 64; i++) { const s = i * .027, age = t - s; if (age < 0 || age > 1.9 || (i % 3 === 0) !== lo) continue; const sx = mix(-W * .75, W * .5, out(P(s, 0, 1.55))) - 100 * K; puff(c, sx - (6 + seed(i) * 30) * age * k, G - (8 + 44 * seed(i + 30) * age) * k, (22 + 78 * out(age / 1.9)) * k, .62 * (1 - age / 1.9) * (1 - P(s, 1.2, 1.7) * .8)); } };
    smoke(false); c.save(); c.translate(x, G); c.rotate(lean); c.scale(K * mix(.8, 1, P(t, 0, .9)), K); side(c, t, x / (27 * k) * (1.6 - .6 * u), mix(.62, .9, P(t, 1, 1.7))); c.restore(); smoke(true); c.restore();
    const d = P(t, 2.45, 2.75); if (d) { c.fillStyle = `rgba(7,6,16,${d})`; c.fillRect(0, 0, W, H); }
  }
  /* Shot 3: the driver. The cap hides his eyes. He smiles. */
  function driver(c, W, H, t) {
    const k = W / 390, sm = io(P(t, 1, 1.75)), z = mix(1, 1.09, P(t, 0, 3.6)), bob = Math.sin(t * 1.5) * 1.6;
    c.fillStyle = '#07060f'; c.fillRect(0, 0, W, H); c.save(); c.translate(W / 2, H * .5); c.scale(k * z, k * z);
    c.fillStyle = lin(c, 0, -260, 0, 260, [0, '#1c1240'], [.5, '#120d28'], [1, '#080611']); c.fillRect(-400, -700, 800, 1400);
    for (let i = 0; i < 4; i++) { const x = ((i * 190 - t * 120) % 760 + 760) % 760 - 380; c.fillStyle = rad(c, x, -150 + i * 24, 70, [0, ['rgba(255,190,110,.4)', 'rgba(170,120,255,.42)', 'rgba(255,110,150,.34)', 'rgba(120,180,255,.36)'][i]], [1, 'rgba(0,0,0,0)']); c.fillRect(-400, -400, 800, 500); }
    fill(c, rr(-74, -150, 148, 220, 44), '#1b1f33'); fill(c, rr(-58, -134, 116, 96, 30), '#252a44'); // seat
    c.save(); c.translate(0, bob);
    fill(c, 'M-196 330Q-190 150 -92 118Q-50 104 0 104T92 118Q190 150 196 330z', lin(c, 0, 100, 0, 330, [0, '#23263a'], [1, '#0d0e18'])); fill(c, 'M-60 112Q0 176 60 112L44 88H-44z', '#161828'); line(c, 'M-24 138L-28 214M24 138L28 206', '#d9dcec', 4); // hoodie
    fill(c, 'M-36 40H36V104Q0 142 -36 104z', lin(c, 0, 50, 0, 124, [0, '#6e432c'], [1, '#93603f']));
    c.save(); c.rotate(-.055 + sm * .035);
    fill(c, 'M-80 -28Q-92 -34 -90 -12T-72 18zM80 -28Q92 -34 90 -12T72 18z', '#a26c4a'); // ears
    const face = new Path2D('M-76 -70Q-80 0 -64 38Q-46 80 0 86Q46 80 64 38Q80 0 76 -70z'); fill(c, face, lin(c, -80, 0, 80, 0, [0, '#8d5a3c'], [.45, '#cb9068'], [1, '#e0a67c']));
    c.save(); c.clip(face); c.fillStyle = lin(c, 0, 34, 0, 88, [0, 'rgba(40,22,18,0)'], [.5, 'rgba(40,22,18,.2)'], [1, 'rgba(40,22,18,.44)']); c.fillRect(-90, 20, 180, 80); // stubble
    c.fillStyle = lin(c, 0, -40, 0, 30, [0, 'rgba(6,4,14,1)'], [.42, 'rgba(8,5,18,.94)'], [1, 'rgba(10,6,20,0)']); c.fillRect(-90, -90, 180, 122); c.restore(); // shade under the cap
    line(c, 'M-9 22Q0 29 9 22', 'rgba(70,36,24,.75)', 3.4);
    const L = -27 - sm * 6, Rr = 27 + sm * 12, yl = 50 - sm * 1, yr = 50 - sm * 12, m = 51 + sm * 13; // mouth
    if (sm > .25) { const a = (sm - .25) / .75; fill(c, `M${L} ${yl}Q2 ${m - 6 * a} ${Rr} ${yr}Q8 ${m + 9 * a} ${L} ${yl}z`, '#f6f2ee'); line(c, `M${L} ${yl}Q8 ${m + 9 * a} ${Rr} ${yr}`, '#7b3b32', 3); }
    line(c, `M${L} ${yl}Q2 ${m - 6 * Math.max(0, (sm - .25) / .75)} ${Rr} ${yr}`, '#5b2a24', 3.8); c.globalAlpha = sm; line(c, `M${Rr + 6} ${yr - 9}Q${Rr + 13} ${yr} ${Rr + 7} ${yr + 10}`, 'rgba(84,44,30,.8)', 3); c.globalAlpha = 1;
    fill(c, 'M-86 -44Q-98 -160 0 -164T86 -44Q0 -66 -86 -44z', lin(c, -90, -160, 90, -40, [0, '#2a2e45'], [.55, '#151726'], [1, '#0c0d18'])); // cap
    line(c, 'M0 -163Q-3 -110 0 -56M-44 -152Q-58 -104 -54 -52M44 -152Q58 -104 54 -52', 'rgba(255,255,255,.08)', 2); c.fillStyle = '#23263b'; c.beginPath(); c.arc(0, -164, 6, 0, 7); c.fill();
    fill(c, 'M-15 -128L0 -97 15 -128H6L0 -114 -6 -128z', V.a); // a small violet V
    fill(c, 'M-98 -46Q0 -84 98 -46Q112 -22 98 -14Q0 -42 -98 -14Q-112 -22 -98 -46z', lin(c, 0, -70, 0, -8, [0, '#1b1e30'], [.7, '#0b0c16'], [1, '#05060c'])); line(c, 'M-94 -40Q0 -76 94 -40', 'rgba(178,150,255,.4)', 2.4);
    const gl = P(t, 1.85, 2.45), s = Math.sin(gl * Math.PI) * 20; if (s > .2) { c.save(); c.translate(Rr - 14, yr + 9); c.rotate(gl * .9); fill(c, `M0 ${-s}Q1.500 -1.500 ${s} 0Q1.500 1.500 0 ${s}Q-1.500 1.500 ${-s} 0Q-1.500 -1.500 0 ${-s}z`, '#fff'); c.restore(); }
    c.restore(); c.restore();
    c.save(); c.translate(-96, 306); c.rotate(-.16); c.strokeStyle = '#0a0b14'; c.lineWidth = 27; c.beginPath(); c.ellipse(0, 0, 170, 118, 0, 0, 7); c.stroke(); c.strokeStyle = 'rgba(178,150,255,.28)'; c.lineWidth = 3; c.beginPath(); c.ellipse(0, -9, 170, 118, 0, 3.5, 5.9); c.stroke(); c.restore();
    fill(c, 'M22 206Q30 184 52 188L84 200Q100 210 94 230L70 262Q44 258 28 238z', '#c0855f'); line(c, 'M36 202L30 226M52 200L46 236M68 206L62 246', 'rgba(90,50,34,.55)', 3); fill(c, 'M66 262Q78 226 98 214L190 330H60z', '#1a1c2c');
    const sw = P(t, .1, 1.3); c.globalCompositeOperation = 'screen'; c.fillStyle = lin(c, -420 + sw * 900, -300, -260 + sw * 900, -240, [0, 'rgba(150,110,255,0)'], [.5, 'rgba(190,160,255,.2)'], [1, 'rgba(150,110,255,0)']); c.fillRect(-400, -700, 800, 1400); c.globalCompositeOperation = 'source-over'; c.restore();
    c.save(); const p = new Path2D(); const q = new Path2D(); const w = W, a = 20 * k, y0 = H * .5 - 262 * k, y1 = H * .5 + 268 * k; q.moveTo(a + 46 * k, y0); q.lineTo(w - a - 78 * k, y0); q.quadraticCurveTo(w - a - 34 * k, y0, w - a - 24 * k, y0 + 44 * k); q.lineTo(w - a, y1 - 24 * k); q.quadraticCurveTo(w - a, y1, w - a - 24 * k, y1); q.lineTo(a + 24 * k, y1); q.quadraticCurveTo(a, y1, a, y1 - 24 * k); q.lineTo(a + 14 * k, y0 + 34 * k); q.quadraticCurveTo(a + 20 * k, y0, a + 46 * k, y0); q.closePath(); p.rect(0, 0, W, H); p.addPath(q); // the door around the window
    c.fillStyle = lin(c, 0, 0, W, H, [0, V.a], [.3, V.b], [1, V.d]); c.fill(p, 'evenodd'); c.strokeStyle = '#0a0716'; c.lineWidth = 13 * k; c.lineJoin = 'round'; c.stroke(q); c.strokeStyle = 'rgba(210,190,255,.35)'; c.lineWidth = 2 * k; c.beginPath(); c.moveTo(0, y1 + 52 * k); c.lineTo(W, y1 + 34 * k); c.stroke(); c.restore();
  }
  function drift(c, W, H, t) {
    if (t < 2.1) corner(c, W, H, t); else if (t < 4.85) stop(c, W, H, t - 2.1); else driver(c, W, H, t - 4.85);
    const f = Math.max(1 - P(t, 0, .25), t < 4.85 ? 0 : 1 - P(t, 4.85, 5.15), P(t, 8.3, 9.1), Math.max(0, 1 - Math.abs(t - 2.1) / .09)); if (f > 0) { c.fillStyle = `rgba(6,5,14,${f})`; c.fillRect(0, 0, W, H); }
  }
  /* Rays, confetti and a cup */
  function party(c, W, H, t) {
    const k = W / 390, x = W / 2, y = H * .44, pop = P(t, .15, .8), s = pop ? 1 + Math.exp(-6 * pop) * Math.sin(pop * 13) * -.9 : 0; c.fillStyle = rad(c, x, y, H * .7, [0, '#2a4bb0'], [.5, '#101b46'], [1, '#070a18']); c.fillRect(0, 0, W, H);
    c.save(); c.translate(x, y); c.rotate(t * .25); for (let i = 0; i < 14; i++) { c.rotate(Math.PI / 7); c.fillStyle = lin(c, 0, 0, 0, -H * .8, [0, 'rgba(255,214,110,.34)'], [1, 'rgba(255,214,110,0)']); c.beginPath(); c.moveTo(0, 0); c.lineTo(-H * .06, -H * .8); c.lineTo(H * .06, -H * .8); c.fill(); } c.restore();
    c.save(); c.translate(x, y); c.scale(s * k * 3.4, s * k * 3.4); c.translate(-32, -32); const g = lin(c, 14, 6, 50, 56, [0, '#fff3c0'], [.4, '#f6c945'], [1, '#a26a0c']); c.strokeStyle = g; c.lineWidth = 4; c.stroke(new Path2D('M17 13H8.500c-.5 11 3.500 17 12 18.500M47 13h8.500c.5 11-3.500 17-12 18.500')); fill(c, 'M15 7h34v16c0 11-7 18-17 18S15 34 15 23z', g); fill(c, 'M28.500 40h7l1.500 9h-10z', '#a26a0c'); fill(c, rr(19, 48, 26, 9, 3), g); line(c, 'M19 10.500v12c0 5 1.500 8.500 4 11', 'rgba(255,255,255,.65)', 2.4); c.restore();
    for (let i = 0; i < 90; i++) { const a = t - .3 - seed(i) * .5; if (a < 0) continue; const h = seed(i + 9) * 6.28, v = (240 + 420 * seed(i + 40)) * k; c.save(); c.translate(x + Math.cos(h) * v * (1 - Math.exp(-2 * a)) * .7, y + Math.sin(h) * v * (1 - Math.exp(-2 * a)) * .7 + 130 * a * a * k); c.rotate(a * 5 + i); c.scale(1, Math.cos(a * 7 + i)); c.fillStyle = ['#55a5ff', '#ffd36b', '#35d49a', '#ff6b8f', '#b79bff'][i % 5]; c.fillRect(-5 * k, -3 * k, 10 * k, 6 * k); c.restore(); }
    const f = Math.max(1 - P(t, 0, .2), P(t, 3.2, 3.9)); if (f) { c.fillStyle = `rgba(7,10,24,${f})`; c.fillRect(0, 0, W, H); }
  }

  const SCENES = { a: [drift, 9.1, 4.85], b: [party, 3.9, 0] };
  const sum = s => { let a = 0xdeadbeef, b = 0x41c6ce57; for (const ch of s) { const n = ch.charCodeAt(0); a = Math.imul(a ^ n, 2654435761); b = Math.imul(b ^ n, 1597334677); } a = Math.imul(a ^ a >>> 16, 2246822507) ^ Math.imul(b ^ b >>> 13, 3266489909); b = Math.imul(b ^ b >>> 16, 2246822507) ^ Math.imul(a ^ a >>> 13, 3266489909); return ((b >>> 0).toString(36) + (a >>> 0).toString(36)); };
  const KEYS = { 'pn6emaafpu6w': 'a', '1p7gd2g118daz0': 'b' };
  const which = name => KEYS[sum(String(name || '').toLowerCase().replace(/\s+/g, ''))] || null;
  // Plays over everything. A tap skips it. Resolves when it has gone.
  function play(id, still) {
    const [draw, len, from] = SCENES[id];
    return new Promise(done => {
      const box = document.createElement('div'), cv = document.createElement('canvas'), c = cv.getContext('2d'); box.id = 'extra'; box.append(cv); box.style.cssText = 'position:fixed;inset:0;z-index:99;background:#06050e;touch-action:none'; cv.style.cssText = 'display:block;width:100%;height:100%'; document.body.append(box);
      const W = box.clientWidth, H = box.clientHeight, w = Math.min(W, H * .75), d = Math.min(2.5, devicePixelRatio || 1); cv.width = W * d; cv.height = H * d; let t0 = null, over = false;
      const end = () => { if (over) return; over = true; const a = box.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 380, fill: 'both' }); a.onfinish = () => { box.remove(); }; done(); };
      const f = now => { if (over) return; t0 = t0 ?? now; const t = (now - t0) / 1000 + (still ? from : 0); if (t >= len) return end(); c.setTransform(d, 0, 0, d, (W - w) / 2 * d, 0); c.clearRect(-W, 0, W * 3, H); c.save(); c.beginPath(); c.rect(0, 0, w, H); c.clip(); draw(c, w, H, t); c.restore(); requestAnimationFrame(f); };
      requestAnimationFrame(f); setTimeout(() => box.addEventListener('pointerup', end), 600);
    });
  }
  root.Extra = { which, play, SCENES, sum };
})(window);
