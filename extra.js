/* A few drawn scenes. Everything is painted from the time alone, so each frame is always the same. */
(function (root) {
  const P = (t, a, b) => Math.max(0, Math.min(1, (t - a) / (b - a))), out = x => 1 - (1 - x) ** 3, io = x => x * x * (3 - 2 * x), inn = x => x ** 3, mix = (a, b, x) => a + (b - a) * x;
  const seed = n => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); }, V = { hi: '#b79bff', a: '#8b4dff', b: '#6d28d9', c: '#4c1d95', d: '#2e1065' };
  const lin = (c, x0, y0, x1, y1, ...s) => { const g = c.createLinearGradient(x0, y0, x1, y1); s.forEach(([o, k]) => g.addColorStop(o, k)); return g; }, rad = (c, x, y, r, ...s) => { const g = c.createRadialGradient(x, y, 0, x, y, r); s.forEach(([o, k]) => g.addColorStop(o, k)); return g; };
  const fill = (c, d, f) => { c.fillStyle = f; c.fill(typeof d === 'string' ? new Path2D(d) : d); }, line = (c, d, s, w) => { c.strokeStyle = s; c.lineWidth = w; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke(new Path2D(d)); };
  const rr = (x, y, w, h, r) => `M${x + r} ${y}h${w - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${h - 2 * r}a${r} ${r} 0 0 1 ${-r} ${r}h${2 * r - w}a${r} ${r} 0 0 1 ${-r} ${-r}v${2 * r - h}a${r} ${r} 0 0 1 ${r} ${-r}z`;
  const puff = (c, x, y, r, a) => { if (a <= .004) return; c.fillStyle = rad(c, x, y, r, [0, `rgba(226,218,244,${a})`], [.55, `rgba(196,184,226,${a * .55})`], [1, 'rgba(170,160,210,0)']); c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };

  const lerp = (a, b, q) => a.map(([x, y], i) => [mix(x, b[i][0], q), mix(y, b[i][1], q)]);
  const curve = (p, open) => { const n = p.length, d = new Path2D(), g = i => open ? p[Math.max(0, Math.min(n - 1, i))] : p[(i + n) % n]; d.moveTo(...p[0]); for (let i = 0; i < (open ? n - 1 : n); i++) { const [a, b, e, h] = [g(i - 1), g(i), g(i + 1), g(i + 2)]; d.bezierCurveTo(b[0] + (e[0] - a[0]) / 6, b[1] + (e[1] - a[1]) / 6, e[0] - (h[0] - b[0]) / 6, e[1] - (h[1] - b[1]) / 6, e[0], e[1]); } return d; };

  /* The car from above, nose to the right: a long-roofed hatchback with four doors */
  function top(c, steer) {
    c.fillStyle = lin(c, 64, 0, 336, 0, [0, 'rgba(255,240,196,.5)'], [1, 'rgba(255,240,196,0)']); for (const s of [-1, 1]) { c.beginPath(); c.moveTo(64, s * 20); c.lineTo(336, s * 20 - 58); c.lineTo(336, s * 20 + 58); c.fill(); }
    fill(c, rr(-78, -29, 156, 58, 16), 'rgba(0,0,0,.4)');
    for (const [x, y, w] of [[46, -28, steer], [46, 28, steer], [-48, -28, 0], [-48, 28, 0]]) { c.save(); c.translate(x, y); c.rotate(w); fill(c, rr(-13, -5, 26, 10, 3), '#07080c'); c.restore(); }
    fill(c, 'M-75 -21Q-75 -29 -66 -29H48Q70 -28 75 -13V13Q70 28 48 29H-66Q-75 29 -75 21z', lin(c, 0, -29, 0, 29, [0, V.a], [.5, V.b], [1, V.c]));
    fill(c, 'M32 -23Q44 0 32 23L14 19Q20 0 14 -19z', '#0d1020'); fill(c, 'M-70 -20L-60 -18Q-63 0 -60 18L-70 20Q-73 0 -70 -20z', '#0d1020');
    fill(c, 'M12 -20Q18 0 12 20H-58Q-61 0 -58 -20z', lin(c, 0, -20, 0, 20, [0, V.hi], [.4, V.a], [1, V.b])); fill(c, 'M10 -24L28 -26 20 -22H-54L-50 -25zM10 24L28 26 20 22H-54L-50 25z', '#0d1020');
    line(c, 'M-18 -26V-21M-18 26V21M-40 -26V-21M-40 26V21', V.b, 2.4); line(c, 'M40 -18Q52 -14 68 -13M40 18Q52 14 68 13', 'rgba(255,255,255,.25)', 1.6); fill(c, rr(-75, -23, 5, 46, 2), V.d);
    fill(c, 'M62 -26Q72 -23 74 -13L66 -14Q62 -19 62 -26zM62 26Q72 23 74 13L66 14Q62 19 62 26z', '#fff4cf'); fill(c, rr(-76, -27, 5, 14, 2) + rr(-76, 13, 5, 14, 2), '#ff3b5c'); fill(c, 'M20 -29l6 -8 6 1 -4 8zM20 29l6 8 6 -1 -4 -8z', V.b);
  }
  /* The car from the side, nose to the right, wheels on y = 0 */
  function side(c, spin, turn, inside, shine) {
    c.save(); c.scale(1, .16); c.fillStyle = rad(c, 0, 0, 198, [0, 'rgba(0,0,0,.75)'], [.8, 'rgba(0,0,0,.45)'], [1, 'rgba(0,0,0,0)']); c.beginPath(); c.arc(0, 0, 198, 0, 7); c.fill(); c.restore();
    const glass = new Path2D('M-134 -82L-120 -104Q-114 -113 -101 -114.500Q-50 -118 2 -116Q18 -115 29 -107L69 -82z');
    fill(c, 'M-158 -20L-160 -45Q-160 -57 -155 -67L-139 -106Q-134 -118 -120 -120.500Q-60 -128 4 -125Q24 -124 38 -114L84 -83 134 -73Q153 -69 157 -50L160 -27Q160 -17 151 -16H-148Q-157 -15 -158 -20z', lin(c, 0, -126, 0, -14, [0, V.hi], [.2, V.a], [.6, V.b], [1, V.c]));
    fill(c, 'M-140 -106L-133 -116 -124 -114 -141 -80 -149 -80z', '#0b0e1c'); fill(c, 'M-126 -121L-150 -117 -147 -111 -130 -113z', V.c); fill(c, 'M-157 -30H159L160 -25Q160 -15 151 -15H-148Q-157 -15 -157 -24z', '#170a38');
    c.save(); c.clip(glass); c.fillStyle = lin(c, 0, -116, 0, -82, [0, '#1a2140'], [1, '#0a0d1b']); c.fillRect(-140, -120, 215, 42); fill(c, rr(-66, -103, 15, 40, 7), '#1b2036'); inside();
    if (shine > 0) { c.fillStyle = `rgba(200,214,255,${.1 * shine})`; for (const x of [0, 62]) { c.beginPath(); c.moveTo(x - 72, -82); c.lineTo(x - 48, -118); c.lineTo(x - 34, -118); c.lineTo(x - 58, -82); c.fill(); } } c.restore();
    c.strokeStyle = '#090713'; c.lineWidth = 1.5; c.lineJoin = 'round'; c.stroke(glass); line(c, 'M-134 -81.200H70', 'rgba(222,212,255,.55)', 1.2);
    fill(c, 'M-22 -117H-13L-10 -81H-20zM-101 -115L-95 -115.500 -86 -81H-93z', '#07080f'); // the pillars between four doors
    line(c, 'M-15 -80Q-18 -48 -13 -27M71 -80Q73 -46 66 -27M-13 -27H66M-15 -27H-62Q-66 -56 -84 -62L-88 -80', 'rgba(20,6,60,.6)', 1.7); fill(c, rr(-9, -70, 18, 4.5, 2) + rr(-82, -71, 18, 4.5, 2), V.d); line(c, 'M-8 -70.500H8M-81 -71.500H-65', 'rgba(230,220,255,.45)', 1.2);
    line(c, 'M-154 -63Q-20 -74 140 -62', 'rgba(255,255,255,.34)', 2); line(c, 'M-60 -38Q10 -44 62 -40', 'rgba(20,6,60,.4)', 2.4);
    fill(c, 'M70 -87L83 -89Q88 -89 88 -83T81 -77L70 -79z', V.c); fill(c, 'M126 -69Q148 -67 155 -52L134 -56Q126 -60 126 -69z', '#fff3c9'); line(c, 'M129 -67Q146 -65 153 -54', '#fff', 1.6); fill(c, 'M-157 -68L-128 -70 -131 -63 -146 -61 -148 -51 -160 -50z', '#ff3658'); fill(c, 'M118 -38H158L159 -28H122z', '#120a26');
    c.fillStyle = rad(c, 154, -58, 90, [0, 'rgba(255,240,190,.75)'], [.3, 'rgba(255,236,180,.22)'], [1, 'rgba(255,236,180,0)']); c.beginPath(); c.arc(154, -58, 90, 0, 7); c.fill();
    for (const [x, w] of [[-102, 1], [102, turn]]) {
      c.save(); c.translate(x, -27); c.beginPath(); c.arc(0, -2, 34, Math.PI, 0); c.lineTo(34, 12); c.lineTo(-34, 12); c.fillStyle = '#0a0616'; c.fill(); c.scale(w, 1);
      c.fillStyle = '#0b0c12'; c.beginPath(); c.arc(0, 0, 28, 0, 7); c.fill(); c.fillStyle = '#c9cede'; c.beginPath(); c.arc(0, 0, 20, 0, 7); c.fill(); c.fillStyle = '#23283a'; c.beginPath(); c.arc(0, 0, 17.5, 0, 7); c.fill();
      c.rotate(spin); for (let i = 0; i < 5; i++) { c.rotate(Math.PI * .4); fill(c, 'M-3 -3L-5 -18H-1L1 -4zM0 -4L1 -18H5L3 -3z', '#dfe3f0'); } c.fillStyle = V.a; c.beginPath(); c.arc(0, 0, 4.5, 0, 7); c.fill(); c.restore();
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
    smoke(false); const [x, y, h] = at(t); c.save(); c.translate(x, y); c.rotate(h); c.scale(k * 1.2, k * 1.2); top(c, .6); c.restore(); smoke(true);
  }
  /* The driver, seen from his window. q 1: he watches the road, to the right. q 0: he looks at you. sm: the smile. */
  const FACE = [[[-76, -70], [-77, -20], [-70, 22], [-50, 62], [0, 86], [30, 79], [50, 62], [62, 44], [67, 32], [70, 22], [73, 8], [76, -20], [76, -70]], [[-34, -70], [-42, -20], [-38, 20], [-18, 56], [36, 87], [58, 85], [70, 70], [69, 55], [77, 45], [74, 32], [95, 18], [76, -16], [78, -70]]];
  const HAIR = [[[-74, -60], [-74, -10], [-66, 8], [0, 10], [66, 8], [60, -60]], [[-88, -50], [-86, 0], [-66, 34], [-34, 36], [-20, 0], [-20, -60]]];
  const CAP = [[[-86, -44], [-86, -100], [-56, -147], [0, -164], [56, -147], [86, -100], [86, -44], [0, -58]], [[-93, -26], [-94, -92], [-64, -144], [-8, -163], [46, -147], [76, -102], [82, -50], [0, -38]]];
  const BRIM = [[[-98, -46], [-50, -60], [0, -65], [50, -60], [98, -46], [107, -28], [98, -14], [50, -25], [0, -28], [-50, -25], [-98, -14], [-107, -28]], [[-14, -48], [22, -58], [62, -63], [112, -58], [156, -44], [168, -34], [156, -27], [110, -33], [62, -36], [22, -34], [-10, -30], [-22, -39]]];
  function capHead(c, q, sm, gl) {
    c.save(); c.rotate(mix(-.05 + sm * .03, .05, q)); const head = curve(lerp(...FACE, q)), cap = curve(lerp(...CAP, q)), X = x => mix(x, 62 + x * .5, q);
    const ear = (x, w) => { fill(c, curve([[x - w, -30], [x + w, -32], [x + w, 0], [x, 20], [x - w, 4]]), lin(c, 0, -34, 0, 16, [0, '#3a2219'], [1, '#a26c4a'])); };
    if (q < .3) { ear(mix(-82, -56, q), 10); ear(82 - q * 30, 10); } fill(c, curve(lerp(...HAIR, q)), '#15101a');
    fill(c, head, lin(c, -80, 0, 90, 0, [0, '#8d5a3c'], [.45, '#cb9068'], [1, '#e0a67c']));
    c.save(); c.clip(head); c.fillStyle = lin(c, 0, 34, 0, 88, [0, 'rgba(40,22,18,0)'], [.5, 'rgba(40,22,18,.2)'], [1, 'rgba(40,22,18,.44)']); c.fillRect(-90, 20, 200, 80); // stubble
    const L = -27 - sm * 6, R = 27 + sm * 12, yl = 50 - sm, yr = 50 - sm * 12, m = 51 + sm * 13, a = Math.max(0, (sm - .25) / .75); // mouth
    if (a) { fill(c, `M${X(L)} ${yl}Q${X(2)} ${m - 6 * a} ${X(R)} ${yr}Q${X(8)} ${m + 9 * a} ${X(L)} ${yl}z`, '#f6f2ee'); line(c, `M${X(L)} ${yl}Q${X(8)} ${m + 9 * a} ${X(R)} ${yr}`, '#7b3b32', 3); }
    line(c, `M${X(L)} ${yl}Q${X(2)} ${m - 6 * a} ${X(R)} ${yr}`, '#5b2a24', 3.8); c.globalAlpha = sm; line(c, `M${X(R + 6)} ${yr - 9}Q${X(R + 13)} ${yr} ${X(R + 7)} ${yr + 10}`, 'rgba(84,44,30,.8)', 3); c.globalAlpha = 1;
    const nx = mix(0, 80, q); line(c, `M${nx - 9} 22Q${nx} 29 ${nx + 9} 22`, 'rgba(70,36,24,.75)', 3.4);
    c.fillStyle = lin(c, 0, -40, 0, 30, [0, 'rgba(6,4,14,1)'], [.42, 'rgba(8,5,18,.94)'], [1, 'rgba(10,6,20,0)']); c.fillRect(-90, -90, 200, 122); c.restore(); // shade under the cap
    if (q >= .3) ear(mix(-82, -30, q), mix(8, 14, q));
    fill(c, cap, lin(c, -90, -160, 90, -40, [0, '#30354f'], [.55, '#181a2c'], [1, '#0c0d18']));
    c.save(); c.clip(cap); const sx = (x, e) => mix(x, e, q); line(c, `M${sx(0, -8)} -163Q${sx(-3, 66)} ${mix(-110, -140, q)} ${sx(0, 82)} -52M${sx(-44, -30)} -154Q${sx(-58, -36)} -104 ${sx(-54, -30)} -34M${sx(44, 14)} -154Q${sx(58, 46)} -104 ${sx(54, 48)} -44`, 'rgba(255,255,255,.09)', 2);
    c.globalAlpha = 1 - q; c.translate(q * 78, 0); c.scale(1 - q * .8, 1); fill(c, 'M-15 -128L0 -97 15 -128H6L0 -114 -6 -128z', V.a); c.restore(); // a small violet V
    c.fillStyle = '#2b2f48'; c.beginPath(); c.arc(mix(0, -8, q), -164, 6, 0, 7); c.fill();
    const br = lerp(...BRIM, q); fill(c, curve(br), lin(c, 0, -70, 0, -8, [0, '#1f2338'], [.7, '#0b0c16'], [1, '#05060c'])); c.strokeStyle = 'rgba(178,150,255,.45)'; c.lineWidth = 2.4; c.stroke(curve(br.slice(0, 5).map(([x, y]) => [x * .97, y + 5]), true));
    const s = Math.sin(gl * Math.PI) * 20; if (s > .2) { c.save(); c.translate(R - 14, yr + 9); c.rotate(gl * .9); fill(c, `M0 ${-s}Q1.500 -1.500 ${s} 0Q1.500 1.500 0 ${s}Q-1.500 1.500 ${-s} 0Q-1.500 -1.500 0 ${-s}z`, '#fff'); c.restore(); }
    c.restore();
  }
  function driver(c, t, q, sm, gl) {
    c.fillStyle = lin(c, 0, -200, 0, 200, [0, '#231651'], [.6, '#150e31'], [1, '#0a0716']); c.fillRect(-420, -300, 900, 800);
    [[-250, -110, 60, '255,190,110'], [-120, -150, 46, '170,120,255'], [150, -120, 64, '120,180,255'], [250, -80, 50, '255,110,150']].forEach(([x, y, r, k]) => { c.fillStyle = rad(c, x, y, r, [0, `rgba(${k},.4)`], [.6, `rgba(${k},.2)`], [1, `rgba(${k},0)`]); c.fillRect(x - r, y - r, r * 2, r * 2); }); // the city on the far side
    fill(c, rr(-172, -120, 74, 128, 30), '#262b47'); fill(c, 'M-214 400L-196 60Q-190 10 -140 8T-84 60L-60 400z', '#1d2138'); // seat
    c.strokeStyle = '#090a13'; c.lineWidth = 17; c.save(); c.translate(178, 168); c.rotate(-.34); c.beginPath(); c.ellipse(0, 0, 30, 112, 0, 0, 7); c.stroke(); c.strokeStyle = 'rgba(178,150,255,.3)'; c.lineWidth = 2.4; c.beginPath(); c.ellipse(-4, 0, 30, 112, 0, 1.9, 4.4); c.stroke(); c.restore(); // steering wheel
    c.save(); c.translate(0, Math.sin(t * 1.5) * 1.4);
    const b = .45 + q * .55; // his shoulders stay half turned to the road
    fill(c, curve(lerp([[-186, 420], [-168, 190], [-96, 122], [-44, 98], [44, 98], [96, 122], [168, 190], [186, 420]], [[-170, 420], [-150, 176], [-108, 116], [-58, 88], [30, 104], [70, 136], [104, 210], [120, 420]], b)), lin(c, 0, 90, 0, 340, [0, '#2a2e47'], [1, '#0f101c']));
    fill(c, curve(lerp([[-42, 34], [-44, 92], [-26, 116], [0, 124], [26, 116], [44, 92], [42, 34]], [[-56, 20], [-56, 84], [-34, 106], [-6, 116], [20, 110], [36, 94], [28, 34]], q)), lin(c, 0, 50, 0, 126, [0, '#6a412b'], [1, '#93603f'])); // neck
    fill(c, curve(lerp([[-66, 112], [-50, 82], [-30, 114], [0, 126], [30, 114], [50, 82], [66, 112], [0, 160]], [[-84, 96], [-64, 68], [-38, 104], [-6, 118], [20, 112], [38, 92], [54, 120], [0, 152]], q)), '#191b2d'); // collar
    const st = 26 * b; line(c, `M${-20 + st} 146Q${-26 + st} 180 ${-22 + st} 214M${22 + st} 144Q${30 + st} 176 ${26 + st} 204`, '#d9dcec', 4);
    capHead(c, q, sm, gl);
    line(c, 'M20 330Q90 290 136 204', '#121422', 64); line(c, 'M20 330Q90 290 136 204', '#282c45', 58); // sleeve, then the hand on the wheel
    fill(c, curve([[126, 172], [140, 140], [166, 128], [186, 138], [188, 168], [176, 200], [148, 212], [130, 200]]), '#c0855f'); line(c, 'M160 142L184 148M158 158L186 164M156 174L182 180', 'rgba(90,50,34,.55)', 3); c.restore();
  }
  /* Shot 2: the car slides to a stop. In the same move the camera goes to the driver, closer and closer, until he looks over and smiles. */
  function stop(c, W, H, t) {
    const k = W / 390, K = k * .98, G = H * .64, u = out(P(t, 0, 1.55)), z = io(P(t, 1.4, 4.2)), S = Math.exp(z * Math.log(21)) * (1 + .05 * P(t, 4, 7)), x = mix(-W * .75, W * .5, u), v = 1 - P(t, 0, 1.55), lean = Math.sin(P(t, 1.25, 1.9) * 9) * (1 - P(t, 1.25, 1.9)) * .028 - v * .05;
    const fx = W * .5 + 18.5 * K, fy = G - 99 * K, sh = v * 3, view = s => { c.translate(mix(fx, W / 2, io(P(z, 0, .5))), mix(fy, H * .49, z)); c.scale(s, s); c.translate(-fx + Math.sin(t * 71) * sh, -fy + Math.sin(t * 93) * sh); };
    c.save(); view(S ** .6); // sky and city are far away, so they grow slower
    c.fillStyle = lin(c, 0, 0, 0, G, [0, '#0b0a1f'], [.6, '#26134f'], [1, '#5b2a86']); c.fillRect(-W, -H, W * 3, H * 3); for (let i = 0; i < 60; i++) { c.fillStyle = `rgba(255,255,255,${.2 + seed(i + 9) * .6})`; c.fillRect(seed(i) * W, seed(i + 70) * H * .42, 1.6, 1.6); }
    const mx = W * .74, my = H * .25; c.fillStyle = rad(c, mx, my, 130 * k, [0, 'rgba(250,236,255,.5)'], [1, 'rgba(250,236,255,0)']); c.fillRect(0, 0, W * 1.3, H * .6); c.fillStyle = '#f7ecff'; c.beginPath(); c.arc(mx, my, 34 * k, 0, 7); c.fill();
    for (const [o, col, n, m] of [[0, '#1d0f42', 11, .26], [40, '#130a2e', 9, .17]]) for (let i = 0; i < n; i++) { const w = W / n * 1.25, h = H * m * (.45 + seed(i + o) * .55), bx = i * W / n - 6; c.fillStyle = col; c.fillRect(bx, G - 26 * k - h, w, h + H); for (let j = 0; j < 9; j++) if (seed(i * 9 + j + o) > .55) { c.fillStyle = 'rgba(255,214,140,.55)'; c.fillRect(bx + 6 + (j % 3) * w * .27, G - 14 * k - h + 10 * k + Math.floor(j / 3) * 17 * k, 5 * k, 7 * k); } }
    c.restore(); c.save(); view(S);
    c.fillStyle = lin(c, 0, G - 26 * k, 0, H, [0, '#262a3f'], [.25, '#171a29'], [1, '#0a0b13']); c.fillRect(-W, G - 26 * k, W * 3, H); c.fillStyle = '#8f97b5'; c.fillRect(-W, G - 50 * k, W * 3, 7 * k); for (let i = -1; i < 7; i++) c.fillRect(i * 70 * k, G - 50 * k, 5 * k, 24 * k);
    c.fillStyle = 'rgba(255,255,255,.35)'; for (let i = -1; i < 5; i++) c.fillRect(i * 120 * k, G + 74 * k, 66 * k, 6 * k);
    c.strokeStyle = 'rgba(3,3,8,.6)'; c.lineWidth = 7 * k; for (const w of [-102, 102]) { c.beginPath(); c.moveTo(-W, G + 1); c.lineTo(x + w * K, G + 1); c.stroke(); }
    const smoke = lo => { for (let i = 0; i < 64; i++) { const s = i * .027, age = t - s; if (age < 0 || age > 1.9 || (i % 3 === 0) !== lo) continue; const sx = mix(-W * .75, W * .5, out(P(s, 0, 1.55))) - 108 * K; puff(c, sx - (6 + seed(i) * 30) * age * k, G - (8 + 44 * seed(i + 30) * age) * k, (22 + 78 * out(age / 1.9)) * k, .62 * (1 - age / 1.9) * (1 - P(s, 1.2, 1.7) * .8)); } };
    smoke(false); c.save(); c.translate(x, G); c.rotate(lean); c.scale(K * mix(.8, 1, P(t, 0, .9)), K);
    side(c, x / (27 * k) * (1.6 - .6 * u), mix(.62, .9, P(t, 1, 1.7)), () => { const r = .108 * (1 - .42 * z * z); c.save(); c.translate(18.5, -97); c.scale(r, r); c.translate(0, 34); driver(c, t, 1 - io(P(t, 3.05, 3.95)), io(P(t, 4.1, 4.9)), P(t, 5, 5.6)); c.restore(); }, 1 - P(z, .2, .7));
    c.restore(); smoke(true); c.restore();
  }
  function drift(c, W, H, t) {
    if (t < 2.1) corner(c, W, H, t); else stop(c, W, H, t - 2.1);
    hazy(c, W, H, t - 2.1); // his smoke covers the change of shot
  }
  /* Second scene, in a gym. A thin guy with a coat hanger on his T-shirt fights an empty bar and loses. The driver walks in and helps. */
  const SKIN = '#e3ab86', EDGE = '#b87d5b';
  const dot = (c, x, y, r, f, ry) => { c.fillStyle = f; c.beginPath(); c.ellipse(x, y, r, ry || r, 0, 0, 7); c.fill(); };
  const limb = (c, p, w, col, edge) => { const d = `M${p[0]}Q${p[1]} ${p[2]}`; line(c, d, edge, w + 3); line(c, d, col, w); };
  const plate = (c, x, y, r, col) => { dot(c, x + 3, y + 5, r, 'rgba(0,0,0,.3)'); dot(c, x, y, r, '#0d1118'); dot(c, x, y, r - 3, col); dot(c, x, y, r * .72, 'rgba(0,0,0,.22)'); dot(c, x, y, r * .3, '#c9d0db'); dot(c, x, y, r * .15, '#10141c'); };
  const hazy = (c, W, H, d) => { const f = 1 - Math.abs(d) / .3; if (f > 0) for (let i = 0; i < 16; i++) puff(c, (seed(i + 3) * 1.3 - .15 + d * 1.4) * W, seed(i + 60) * H, W * .75, Math.min(1, f * 1.5)); };
  function room(c, dim) {
    c.fillStyle = lin(c, 0, -480, 0, -50, [0, '#0f2536'], [1, '#235067']); c.fillRect(-420, -700, 840, 660);
    for (const x of [-196, -64, 68]) { c.fillStyle = lin(c, x, -390, x + 128, -130, [0, '#3b7288'], [.45, '#2b5a70'], [.5, '#3f7a91'], [.6, '#2b5a70'], [1, '#24505f']); c.fillRect(x, -392, 126, 262); } // mirrors
    for (const x of [-400, 206]) for (const y of [-330, -230]) { plate(c, x + 40, y, 42, '#2f6fe0'); plate(c, x + 140, y, 42, '#e0a92f'); }
    plate(c, -150, -338, 40, '#d8404f'); plate(c, 150, -338, 40, '#2f6fe0'); plate(c, -150, -246, 34, '#e0a92f'); plate(c, 150, -246, 34, '#3aa66a'); // all the weight he is not using
    for (const x of [-120, 120]) { line(c, `M${x} -700V-424`, '#0a1722', 3); fill(c, `M${x - 26} -404Q${x - 22} -428 ${x} -430T${x + 26} -404z`, '#0c1a26'); c.fillStyle = lin(c, 0, -404, 0, -40, [0, 'rgba(255,226,170,.3)'], [1, 'rgba(255,226,170,0)']); c.beginPath(); c.moveTo(x - 24, -404); c.lineTo(x + 24, -404); c.lineTo(x + 120, -40); c.lineTo(x - 120, -40); c.fill(); dot(c, x, -404, 22, '#fff0c8', 5); }
    c.fillStyle = lin(c, 0, -50, 0, 440, [0, '#2b3140'], [1, '#12151d']); c.fillRect(-420, -50, 840, 800); c.strokeStyle = 'rgba(0,0,0,.28)'; c.lineWidth = 2; c.beginPath(); for (let i = -7; i < 8; i++) { c.moveTo(i * 50, -50); c.lineTo(i * 130, 700); } for (const y of [-10, 50, 140, 270, 440]) { c.moveTo(-420, y); c.lineTo(420, y); } c.stroke();
    for (let i = 0; i < 70; i++) { c.fillStyle = ['rgba(120,190,255,.22)', 'rgba(255,255,255,.14)'][i % 2]; c.fillRect(seed(i + 5) * 700 - 350, -40 + seed(i + 95) * 520, 3, 2); }
    for (const s of [-1, 1]) { for (const y of [-112, -72]) { fill(c, rr(s * 134 - 66, y + 12, 132, 7, 2), '#0b1019'); for (let i = 0; i < 3; i++) { const x = s * 134 - 44 + i * 44, r = 10 + i * 1.500; fill(c, rr(x - 17, y - r + 2, 11, r * 2 - 2, 3) + rr(x + 6, y - r + 2, 11, r * 2 - 2, 3), ['#d8404f', '#2f6fe0', '#e0a92f'][i]); line(c, `M${x - 6} ${y + 1}H${x + 6}`, '#aeb7c6', 4); } } line(c, `M${s * 134 - 62} -98V-34M${s * 134 + 62} -98V-34`, '#0b1019', 6); }
    if (dim > 0) { c.fillStyle = `rgba(9,5,28,${.5 * dim})`; c.fillRect(-420, -700, 840, 1500); c.fillStyle = rad(c, 0, -220, 260, [0, `rgba(139,77,255,${.6 * dim})`], [1, 'rgba(139,77,255,0)']); c.fillRect(-300, -500, 600, 560); }
  }
  /* His head. sq: straining, wow: shocked, joy: pleased, red: flushed, lx/ly: where he looks */
  function thin(c, { sq = 0, wow = 0, joy = 0, red = 0, lx = 0, ly = 0 }) {
    for (const s of [-1, 1]) { fill(c, curve([[s * 33, -14], [s * 46, -20], [s * 52, -6], [s * 45, 12], [s * 33, 14]]), '#cf9470'); line(c, `M${s * 39} -9Q${s * 47} -8 ${s * 41} 6`, EDGE, 2.2); }
    fill(c, curve([[-33, -40], [-37, -10], [-31, 22], [-17, 48], [0, 56], [17, 48], [31, 22], [37, -10], [33, -40], [0, -62]]), lin(c, -36, 0, 36, 0, [0, '#d39a76'], [.5, '#e8b18c'], [1, '#f0bf9b']));
    if (red > 0) for (const s of [-1, 1]) { c.fillStyle = rad(c, s * 19, 14, 26, [0, `rgba(226,48,44,${.62 * red})`], [1, 'rgba(226,48,44,0)']); c.fillRect(s * 19 - 20, -14, 40, 54); }
    line(c, 'M-31 14Q-25 22 -23 32M31 14Q25 22 23 32', 'rgba(150,88,60,.5)', 2.2); // hollow cheeks
    fill(c, curve([[-38, -24], [-42, -50], [-30, -72], [-10, -70], [0, -84], [12, -72], [32, -74], [42, -52], [38, -24], [30, -40], [14, -46], [4, -38], [-10, -47], [-26, -40]]), '#3a2418'); line(c, 'M-24 -58Q-10 -66 -4 -60M8 -60Q20 -66 30 -56', 'rgba(255,255,255,.12)', 3);
    const up = wow * 8 + joy * 4; for (const s of [-1, 1]) {
      if (sq > .55) line(c, `M${s * 25} -13L${s * 9} -5L${s * 25} 2`, '#2a1710', 3.6);
      else { const r = 9 + wow * 4; dot(c, s * 15, -7, r, '#fff', r * (1 - sq * .7)); dot(c, s * 15 + lx * 4, -7 + ly * 4, 4.2 - wow * 1.4, '#24150f', (4.2 - wow * 1.4) * (1 - sq * .5)); if (joy > .5 && !wow) line(c, `M${s * 15 - 9} 2Q${s * 15} -3 ${s * 15 + 9} 2`, '#d39a76', 4); }
      line(c, `M${s * 25} ${-23 - up + sq * 2}Q${s * 16} ${-28 - up + sq * 5} ${s * 7} ${-23 - up + sq * 10}`, '#3a2418', 4.4);
    }
    line(c, 'M-2 -2Q-9 12 -5 15T5 15', EDGE, 2.8);
    if (wow > .3) { dot(c, 0, 35, 8 + wow * 2, '#4a1518', 5 + wow * 8); dot(c, 0, 40 + wow * 3, 6, '#e06a6a', 4); }
    else if (sq > .3) { fill(c, rr(-15, 26, 30, 13, 5), '#fff'); line(c, 'M-15 32.500H15M-8 27V38M0 27V38M8 27V38', '#8d8078', 1.5); c.strokeStyle = '#6b2a22'; c.lineWidth = 2.6; c.stroke(new Path2D(rr(-15, 26, 30, 13, 5))); }
    else if (joy > .2) { fill(c, 'M-17 26Q0 32 17 26Q14 45 0 45T-17 26z', '#5a1a1c'); fill(c, 'M-15 27Q0 33 15 27L13 32Q0 36 -13 32z', '#fff'); }
    else line(c, 'M-10 32Q2 37 12 29', '#7b3b2c', 3.4);
  }
  /* His neck, T-shirt and shorts. 0,0 is the collar. */
  function shirt(c) {
    fill(c, 'M-9 -30H9V6Q0 14 -9 6z', '#c78c68'); fill(c, 'M-38 158H38L46 214 6 220 0 186 -6 220 -46 214z', '#27304a'); line(c, 'M-41 170L-46 210M41 170L46 210', '#55a5ff', 3);
    fill(c, 'M-15 -2Q0 14 15 -2L41 7Q54 13 69 51L46 63L40 46Q37 100 45 168Q0 177 -45 168Q-37 100 -40 46L-46 63L-69 51Q-54 13 -41 7z', lin(c, -60, 0, 60, 0, [0, '#d9d6cd'], [.4, '#fbf9f3'], [1, '#ece8de']));
    line(c, 'M-15 -1Q0 15 15 -1', '#c6c0b2', 3.4); line(c, 'M-34 20Q-26 60 -31 104M34 20Q28 50 32 96M-22 166Q-18 140 -24 126M20 166Q18 146 25 134', 'rgba(110,104,90,.32)', 2.4);
    c.save(); c.translate(0, 96); line(c, 'M0 -7V-12Q0 -16 5 -18Q11 -22 8 -28Q4 -34 -3 -31Q-7 -29 -7 -24', '#1d2433', 3.6); line(c, 'M0 -7L-28 10Q-33 15 -26 16H26Q33 15 28 10z', '#1d2433', 3.8); c.restore(); // the coat hanger
  }
  function iron(c, x, y, rot, s) { // an empty bar
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); const g = lin(c, 0, -9, 0, 9, [0, '#f5f8fc'], [.45, '#a9b3c2'], [1, '#4d5666']);
    fill(c, rr(-134, -4, 268, 8, 3), g); fill(c, rr(-178, -8, 46, 16, 4) + rr(132, -8, 46, 16, 4), g); fill(c, rr(-136, -13, 9, 26, 3) + rr(127, -13, 9, 26, 3), lin(c, 0, -13, 0, 13, [0, '#dfe5ee'], [1, '#3e4654'])); line(c, 'M-104 0H-58M58 0H104', 'rgba(30,36,48,.35)', 4); c.restore();
  }
  function showOff(c, k, t) {
    const z = io(P(t, .35, 1.65)), S = Math.exp(mix(Math.log(6.2), Math.log(1.62), z)), fl = out(P(t, 1.45, 1.85)) * (1 - io(P(t, 2.25, 2.5))), pop = P(t, 1.85, 2.2), b = fl * (pop ? 1 + Math.exp(-5 * pop) * Math.sin(pop * 16) * .8 : 0), cl = inn(P(t, 2.42, 2.74));
    c.save(); c.scale(1.18 + z * .06, 1.18 + z * .06); c.translate(0, 60); room(c, 0); c.restore(); c.save(); c.scale(S, S); c.translate(0, -mix(88, 52, z));
    line(c, 'M-24 214L-26 330M24 214L26 330', EDGE, 15); line(c, 'M-24 214L-26 330M24 214L26 330', SKIN, 12); shirt(c);
    c.save(); c.translate(0, -78 + Math.sin(t * 3) * 1.2); c.rotate(fl * .1); thin(c, { joy: Math.max(fl, cl), lx: fl, ly: fl * .3 }); c.restore();
    const L = lerp([[-58, 54], [-70, 108], [-60, 152]], [[-58, 54], [-86, 92], [-9, 58]], cl), R = lerp(lerp([[58, 54], [70, 108], [60, 152]], [[58, 54], [128, 72], [94, 6]], fl), [[58, 54], [86, 92], [9, 58]], cl);
    limb(c, L, 11, SKIN, EDGE); if (b > 0) dot(c, 84, 50 - b * 2, 6 + b * 3, SKIN, 3 + b * 6); limb(c, R, 11, SKIN, EDGE); if (b > .3) { c.globalAlpha = Math.min(1, b); line(c, 'M78 41Q84 36 91 41', EDGE, 2); line(c, 'M74 27L70 19M85 24V15M96 28L101 20', '#ffd36b', 3); c.globalAlpha = 1; } // the muscle
    for (const p of [L[2], R[2]]) { dot(c, ...p, 9.5, EDGE); dot(c, ...p, 8, SKIN); } c.restore();
  }
  function rescue(c, t) {
    const A = 6.35, hit = 6.5, on = io(P(t, 7.55, 8.35)), le = io(P(t, 8.35, 8.8)) * (1 - io(P(t, 9.05, 9.6))), up = io(P(t, 8.95, 9.7)), sm = io(P(t, 9.85, 10.45)), gl = P(t, 10.55, 11.15), joy = P(t, 9.75, 10.05);
    const h = (.06 + .94 * out(P(t, 3.5, 5.5)) - .16 * Math.sin(P(t, 4.2, 4.9) * Math.PI)) * (1 - inn(P(t, A, hit))), load = P(t, 3.5, 4.6) * (t < hit ? 1 : 0), sh = load * (1 + P(t, 4.8, 6.3) * 1.8), jx = Math.sin(t * 61) * sh * 1.1, jy = Math.sin(t * 47) * sh * 1.3, down = t >= hit, a = t - hit, quake = down ? Math.exp(-a * 7) * 13 : 0;
    const z = 1.1 - .1 * io(P(t, 2.8, 3.8)) + .05 * P(t, 4.5, 6.3) * (1 - P(t, hit, hit + .3)) + .13 * io(P(t, 9.4, 10.6)); c.scale(z, z); c.translate(Math.sin(t * 83) * quake * .6, mix(18, 92, io(P(t, 9.2, 10.4))) + Math.sin(t * 97) * quake);
    room(c, on);
    // The driver, behind the bench
    const X = mix(-330, 0, on), step = Math.abs(Math.sin(P(t, 7.55, 8.35) * Math.PI * 3)) * 5 * (on < 1 ? 1 : 0), Y = -268 + le * 58 - step; const by = down ? mix(112, -92, up) : 112 - 56 * h, HX = 26;
    if (on > 0) {
      c.save(); c.translate(X, Y); const sw = on < 1 ? Math.sin(P(t, 7.55, 8.35) * Math.PI * 3) * 16 : 0;
      dot(c, 0, 312, 80, 'rgba(0,0,0,.4)', 12); for (const s of [-1, 1]) { limb(c, [[s * 24, 180], [s * 28 + s * sw, 240], [s * 28 + s * sw, 296]], 40, '#171a28', '#0a0b13'); fill(c, rr(s * 28 + s * sw - 24, 292, 48, 18, 8), '#e9ebf3'); }
      limb(c, [[-72, 92], [-108, 150], [-52, 186]], 36, '#262a42', '#121422');
      fill(c, curve([[-96, 110], [-84, 78], [-34, 56], [34, 56], [84, 78], [96, 110], [74, 160], [68, 214], [0, 222], [-68, 214], [-74, 160]]), lin(c, 0, 56, 0, 220, [0, '#30354f'], [1, '#171a2a'])); line(c, 'M-44 206L-32 172H32L44 206', 'rgba(0,0,0,.35)', 3); // hoodie
      c.save(); c.scale(.56, .56); fill(c, 'M-42 34L-44 92Q0 150 44 92L42 34z', lin(c, 0, 50, 0, 126, [0, '#6a412b'], [1, '#93603f'])); fill(c, curve([[-66, 112], [-50, 82], [-30, 114], [0, 126], [30, 114], [50, 82], [66, 112], [0, 160]]), '#191b2d'); line(c, 'M-20 146Q-26 180 -22 214M22 144Q30 176 26 204', '#d9dcec', 5); capHead(c, (1 - io(P(t, 8.1, 8.5))) * .95, sm, gl); c.restore(); c.restore();
    }
    // The bench and the thin guy on it, seen from above his feet
    dot(c, 0, 250, 130, 'rgba(0,0,0,.35)', 60); for (const s of [-1, 1]) { const x = s * 112; fill(c, rr(x - 24, -6, 48, 11, 4), '#0b0e16'); fill(c, rr(x - 7, -150, 14, 150, 4), lin(c, x - 7, 0, x + 7, 0, [0, '#7d8798'], [.4, '#c3cbd8'], [1, '#4a5363'])); for (let i = 0; i < 6; i++) dot(c, x, -134 + i * 21, 2.4, '#141821'); line(c, `M${x} -104H${x - s * 17}V-117`, '#e0a92f', 6); } // the rack
    fill(c, rr(-74, 236, 148, 15, 5), '#0b0e16'); fill(c, rr(-62, -98, 124, 372, 24), '#070a12'); fill(c, rr(-57, -98, 114, 362, 21), lin(c, -57, 0, 57, 0, [0, '#1a54bd'], [.5, '#2f7bf0'], [1, '#174ca6'])); c.strokeStyle = 'rgba(255,255,255,.22)'; c.lineWidth = 1.6; c.setLineDash([6, 5]); c.stroke(new Path2D(rr(-49, -90, 98, 346, 15))); c.setLineDash([]); line(c, 'M-42 -92H42', 'rgba(255,255,255,.28)', 3);
    c.fillStyle = 'rgba(4,10,30,.32)'; c.beginPath(); c.ellipse(5, 2, 48, 66, 0, 0, 7); c.fill(); fill(c, 'M-40 84Q-52 180 -44 262H52Q58 180 48 84z', 'rgba(4,10,30,.32)');
    const kick = down ? Math.exp(-a * 1.3) * (t < 9 ? 1 : 0) : 0; for (const s of [-1, 1]) { const w = Math.sin(a * 17 + s * 1.6) * 26 * kick - (down ? Math.exp(-a * 5) * 40 : 0) + sh * Math.sin(t * 39 + s) * .8, p = [[s * 24, 276], [s * 82, 292 + w * .4], [s * 60, 356 + w]]; limb(c, p, 12, SKIN, EDGE); fill(c, rr(p[2][0] - 17, p[2][1] - 4, 34, 30, 11), '#f2f4f9'); fill(c, rr(p[2][0] - 17, p[2][1] + 14, 34, 12, 6), '#e5484d'); }
    const sq = down ? Math.exp(-a * 6) * .16 : 0; c.save(); c.translate(0, 66); c.scale(1 + sq, 1 - sq); shirt(c); c.restore();
    const wow = down ? 1 - P(t, 9.55, 9.75) : 0; c.save(); c.translate(jx * .5, -12 + jy * .4 - (down ? Math.exp(-a * 6) * 12 : 0)); c.rotate(Math.sin(t * 23) * sh * .012 + (down && t < 9 ? Math.sin(a * 9) * .05 : 0)); thin(c, { sq: load, wow, joy: down ? joy : .1, red: Math.max(load, down ? .8 * (1 - P(t, 7, 10)) : 0), ly: down && t > 8 ? -1 : t < 3.6 ? 1 : 0, lx: t > 7.5 && t < 8.2 ? -1 : 0 }); c.restore();
    if (load > .5) for (let i = 0; i < 7; i++) { const q = (t * 1.3 + seed(i)) % 1, s = i % 2 ? 1 : -1; c.globalAlpha = 1 - q; dot(c, s * (42 + q * 34 + seed(i + 8) * 10), -52 + seed(i + 20) * 40 + q * q * 60, 3, '#9fd8ff', 4.5); c.globalAlpha = 1; }
    // Arms, then the bar in front of them
    const rot = down ? Math.sin(a * 20) * Math.exp(-a * 5) * .06 * (up ? 0 : 1) + Math.sin(up * Math.PI) * .07 : Math.sin(t * 5.3) * sh * .012 + Math.sin(t * 31) * sh * .004, bx = down ? 0 : jx, y = by + (down ? 0 : jy), hands = [];
    for (const s of [-1, 1]) { const hy = y + s * 84 * rot; let p = [[s * 58, 120], [s * mix(122, 112, h), mix(166, 116, h)], [s * 84 + bx, hy]];
      if (down) { const f = P(t, hit, hit + .25), wv = Math.sin(a * 15 + s) * 20 * (t < 9 ? 1 : 1 - P(t, 9, 9.4)), calm = io(P(t, 9.7, 10.1)); p = lerp(p, [[s * 58, 120], [s * 122, 112], [s * 116 + wv * .5, 44 + wv]], f); p = lerp(p, s < 0 ? [[-58, 120], [-128, 116], [-104, 34]] : [[58, 120], [104, 158], [96, 216]], calm); }
      hands.push(p[2]); limb(c, p, 11, SKIN, EDGE); }
    if (!down || up < .5) { c.globalAlpha = .28; line(c, `M-60 ${128 + h * 6}H60`, '#4b4a55', 7); c.globalAlpha = 1; }
    if (up > 0 || le > 0 || on === 1) { // his arm: one hand is enough
      const reach = io(P(t, 8.35, 8.85)), hx = mix(X + 96, HX, reach), hy = mix(Y + 205, by, reach), ex = mix(X + 108, mix(116, 128, up), reach), ey = mix(Y + 150, mix((Y + 92 + by) / 2 - 10, by - 12, up), reach); const d = `M${X + 74} ${Y + 94}L${ex} ${ey}L${hx + 9} ${hy - 4}`; line(c, d, '#0f1120', 39); line(c, d, '#30354f', 33); line(c, `M${ex - 12} ${ey - 9}Q${ex - 2} ${ey - 2} ${ex + 9} ${ey - 5}`, 'rgba(0,0,0,.3)', 3); dot(c, hx, hy, 17, '#8d5a3c'); dot(c, hx, hy, 15.5, '#c0855f');
      iron(c, bx, y, rot, 1 + up * .04); if (reach > .8) { for (let i = 0; i < 4; i++) fill(c, rr(hx - 16 + i * 8, hy - 9, 7.4, 19, 3.6), i % 2 ? '#c98e67' : '#c0855f'); }
    } else iron(c, bx, y, rot, 1 + h * .05);
    hands.forEach((p, i) => { const s = i ? 1 : -1, open = down; dot(c, ...p, 9.5, EDGE); dot(c, ...p, 8, SKIN); if (!open) fill(c, rr(p[0] - 9, p[1] - 7, 18, 14, 6), SKIN); else if (joy > .5 && s < 0) { c.save(); c.translate(...p); c.rotate(-.12); fill(c, 'M-9 -8Q-7 -14 -7 -22Q-6 -28 0 -27Q5 -26 4 -19L3 -9z', EDGE); fill(c, 'M-7.500 -8Q-5.500 -14 -5.500 -21.500Q-5 -26 -.5 -25.500Q3 -25 2.500 -19L1.500 -8z', SKIN); fill(c, rr(-13, -11, 27, 24, 8), EDGE); fill(c, rr(-11.500, -9.500, 24, 21, 7), SKIN); line(c, 'M-1 -4H11M-1 1H11.500M-1 6H11', EDGE, 1.6); c.restore(); } else if (t < 9.7) for (const g of [-.6, 0, .6]) line(c, `M${p[0]} ${p[1]}l${Math.sin(g + s * .3) * 15} ${-Math.cos(g) * 15}`, SKIN, 4.4); });
    if (down && a < .5) { const q = a / .5; c.globalAlpha = 1 - q; for (let i = 0; i < 12; i++) { const g = i / 12 * 6.28 + .2, r = 92 + out(q) * 60; line(c, `M${Math.cos(g) * r * 1.2} ${112 + Math.sin(g) * r * .8}L${Math.cos(g) * (r + 26 * (1 - q)) * 1.2} ${112 + Math.sin(g) * (r + 26 * (1 - q)) * .8}`, '#fff', 5); } c.globalAlpha = 1; }
    if (down && a < 1.1) for (let i = 0; i < 14; i++) { const s = i % 2 ? 1 : -1, q = a / 1.1; puff(c, s * (46 + out(q) * (50 + seed(i) * 90)), 130 + (seed(i + 9) - .5) * 90 - q * 40, 16 + 40 * q, .55 * (1 - q)); }
  }
  function gym(c, W, H, t) {
    const k = Math.min(W / 390, H / 780); c.save(); c.translate(W / 2, H / 2); c.scale(k, k); if (t < 2.85) showOff(c, k, t); else rescue(c, t); c.restore(); hazy(c, W, H, t - 2.85); // the chalk from his hands covers the change of shot
  }

  const SCENES = { a: [drift, 8.7, 6.05, 'extra.mp3'], b: [gym, 11.9, 8.5, 'extra2.mp3'] };
  const sum = s => { let a = 0xdeadbeef, b = 0x41c6ce57; for (const ch of s) { const n = ch.charCodeAt(0); a = Math.imul(a ^ n, 2654435761); b = Math.imul(b ^ n, 1597334677); } a = Math.imul(a ^ a >>> 16, 2246822507) ^ Math.imul(b ^ b >>> 13, 3266489909); b = Math.imul(b ^ b >>> 16, 2246822507) ^ Math.imul(a ^ a >>> 13, 3266489909); return ((b >>> 0).toString(36) + (a >>> 0).toString(36)); };
  const KEYS = { 'pn6emaafpu6w': 'a', '1p7gd2g118daz0': 'b' };
  const which = name => KEYS[sum(String(name || '').toLowerCase().replace(/\s+/g, ''))] || null;
  // The phone only lets sound start from a tap, so this has to run inside it. go(from) starts it, off(d) fades it out.
  // 'playback' is heard even when an iPhone is on silent. Afterwards the app goes back to 'ambient', which leaves music alone.
  function sound(src) {
    let ctx, out, buf = null, node = null, t0 = null, from = 0, over = false; if (!src) return { ready: Promise.resolve(), go() {}, off() {} };
    const mode = m => { try { if (navigator.audioSession) navigator.audioSession.type = m; } catch {} }; mode('playback');
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); out = ctx.createGain(); out.connect(ctx.destination); const b = ctx.createBufferSource(); b.buffer = ctx.createBuffer(1, 1, 22050); b.connect(ctx.destination); b.start(0); } catch { mode('ambient'); return sound(); }
    const wake = () => { if (!over && ctx.state !== 'running') ctx.resume().catch(() => {}); }; wake(); addEventListener('touchend', wake); addEventListener('click', wake);
    // Starts at the right moment of the picture, even if the phone was slow to load or allow it
    const begin = () => { if (node || over || t0 === null || !buf || ctx.state !== 'running') return; const at = from + (performance.now() - t0) / 1000, n = ctx.currentTime; if (at >= buf.duration) return; node = ctx.createBufferSource(); node.buffer = buf; node.connect(out); if (at > .05) { out.gain.setValueAtTime(0, n); out.gain.linearRampToValueAtTime(1, n + .15); } node.start(0, at); };
    const load = fetch(src).then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(b => new Promise((ok, no) => { const p = ctx.decodeAudioData(b, ok, no); if (p) p.catch(() => {}); })).then(b => { buf = b; begin(); }).catch(() => {});
    const runs = new Promise(ok => { const f = () => { if (ctx.state === 'running') { ok(); begin(); } else wake(); }; ctx.onstatechange = f; if (ctx.state === 'running') ok(); });
    return {
      ready: Promise.race([Promise.all([load, runs]), new Promise(r => setTimeout(r, 900))]),
      go(at) { from = at; t0 = performance.now(); begin(); },
      off(d) { over = true; removeEventListener('touchend', wake); removeEventListener('click', wake); const n = ctx.currentTime; out.gain.cancelScheduledValues(n); out.gain.setValueAtTime(out.gain.value, n); out.gain.linearRampToValueAtTime(0, n + d); setTimeout(() => { ctx.close().catch(() => {}); mode('ambient'); }, d * 1000 + 200); }
    };
  }
  // Plays over everything. A tap skips it. Resolves when it has gone.
  function play(id, still) {
    const [draw, len, from, src] = SCENES[id], snd = sound(src);
    return new Promise(done => {
      const box = document.createElement('div'), cv = document.createElement('canvas'), c = cv.getContext('2d'); box.id = 'extra'; box.append(cv); box.style.cssText = 'position:fixed;inset:0;z-index:99;background:#06050e;touch-action:none'; cv.style.cssText = 'display:block;width:100%;height:100%'; document.body.append(box);
      const W = box.clientWidth, H = box.clientHeight, w = Math.min(W, H * .75), d = Math.min(2.5, devicePixelRatio || 1); cv.width = W * d; cv.height = H * d; let t0 = null, over = false; const paint = t => { c.setTransform(d, 0, 0, d, (W - w) / 2 * d, 0); c.clearRect(-W, 0, W * 3, H); c.save(); c.beginPath(); c.rect(0, 0, w, H); c.clip(); draw(c, w, H, t); c.restore(); }; paint(still ? from : 0); box.animate([{ opacity: 0 }, { opacity: 1 }], 260);
      const end = e => { if (over) return; over = true; const d = e === true ? .75 : .35; snd.off(d); document.removeEventListener('visibilitychange', hid); const a = box.animate([{ opacity: 1 }, { opacity: 0 }], { duration: d * 1000, fill: 'both' }); a.onfinish = () => { box.remove(); }; done(); };
      const hid = () => { if (document.hidden) end(); }; document.addEventListener('visibilitychange', hid);
      const f = now => { if (over) return; if (t0 === null) { t0 = now; snd.go(still ? from : 0); } const t = (now - t0) / 1000 + (still ? from : 0); if (t >= len) return end(true); paint(t); requestAnimationFrame(f); };
      snd.ready.then(() => requestAnimationFrame(f)); setTimeout(() => box.addEventListener('pointerup', end), 600);
    });
  }
  root.Extra = { which, play, SCENES, sum };
})(window);
