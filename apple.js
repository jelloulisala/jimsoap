/* iPhone and iPad behaviour: a title bar that appears on scroll, and sheets you can drag down. Styles are under html.ios in index.html. */
(function () {
  if (!document.documentElement.classList.contains('ios')) return;
  const $ = s => document.querySelector(s), main = $('#main'), dlg = $('#sheet');
  const bar = document.createElement('div'); bar.id = 'bar'; bar.setAttribute('aria-hidden', 'true'); document.body.append(bar);
  const title = () => {
    const h = main.offsetParent && main.querySelector('h1'), on = !!h && h.getBoundingClientRect().bottom < bar.offsetHeight - 6;
    if (on && bar.textContent !== h.textContent) bar.textContent = h.textContent;
    bar.classList.toggle('on', on);
  };
  addEventListener('scroll', title, { passive: true }); addEventListener('resize', title);
  new MutationObserver(title).observe(main, { childList: true });

  let y0 = null, t0 = 0, dy = 0;
  dlg.addEventListener('touchstart', e => { y0 = dlg.scrollTop <= 0 && e.touches.length === 1 && !e.target.closest('input,textarea') ? e.touches[0].clientY : null; t0 = e.timeStamp; dy = 0; }, { passive: true });
  dlg.addEventListener('touchmove', e => {
    if (y0 === null) return;
    dy = e.touches[0].clientY - y0;
    if (dy <= 0) { if (dlg.style.transform) dlg.style.transform = ''; if (dy < -4) y0 = null; return; }
    if (e.cancelable) e.preventDefault();
    dlg.style.transition = 'none'; dlg.style.transform = `translateY(${dy}px)`;
  }, { passive: false });
  const end = e => {
    if (y0 === null || dy <= 0) return void (y0 = null);
    const shut = e.type === 'touchend' && (dy > 110 || (dy > 24 && dy / (e.timeStamp - t0) > .6)); y0 = null;
    dlg.style.transition = 'transform .22s cubic-bezier(.2,.7,.2,1)'; dlg.style.transform = shut ? 'translateY(110%)' : '';
    setTimeout(() => { if (shut) dlg.close(); dlg.style.transition = dlg.style.transform = ''; }, 220);
  };
  dlg.addEventListener('touchend', end); dlg.addEventListener('touchcancel', end);

  // Floating tab bar: the lens follows the open tab, or a finger sliding along the bar.
  const nav = $('#nav'), row = nav.querySelector('div'), tabs = [...row.querySelectorAll('a')], lens = document.createElement('i');
  lens.className = 'lens'; lens.setAttribute('aria-hidden', 'true'); row.prepend(lens);
  const small = matchMedia('(max-width:1023px)'); let timer = 0, held = null, slid = false, skip = false;
  const at = i => row.style.setProperty('--at', i);
  // The lens stretches along its way and settles, like a drop of liquid.
  const glide = i => {
    const w = lens.offsetWidth, m = getComputedStyle(lens).transform, a = w && m !== 'none' ? new DOMMatrix(m).m41 / w : i, far = Math.abs(i - a); at(i);
    if (!w || far < .02 || !lens.animate || matchMedia('(prefers-reduced-motion:reduce)').matches) return;
    const f = (x, sx, sy) => ({ transform: `translateX(${x * 100}%) scale(${sx},${sy})` }), s = Math.sign(i - a);
    for (const r of lens.getAnimations()) r.cancel();
    lens.animate([f(a, 1, 1), { ...f(a + (i - a) * .5, 1.18 + far * .16, .88), offset: .34 }, { ...f(i + s * .05, .93, 1.07), offset: .72 }, f(i, 1, 1)], { duration: 460 + far * 40, easing: 'cubic-bezier(.35,.1,.25,1)' });
    nav.classList.add('go'); clearTimeout(timer); timer = setTimeout(() => nav.classList.remove('go'), 300);
  };
  const sync = () => { const i = tabs.findIndex(t => t.hasAttribute('aria-current')); if (i >= 0 && held === null && +row.style.getPropertyValue('--at') !== i) glide(i); };
  new MutationObserver(sync).observe(row, { subtree: true, attributes: true, attributeFilter: ['aria-current'] }); sync();
  const spot = e => { const b = row.getBoundingClientRect(); return Math.max(0, Math.min(tabs.length - 1, (e.clientX - b.left) / b.width * tabs.length - .5)); };
  row.addEventListener('pointerdown', e => { if (small.matches && e.isPrimary && !e.button) { held = e.clientX; slid = false; } });
  addEventListener('pointermove', e => {
    if (held === null || !e.isPrimary || (!slid && Math.abs(e.clientX - held) < 8)) return;
    slid = true; nav.classList.add('drag'); const p = spot(e); at(p); tabs.forEach((t, i) => t.classList.toggle('at', i === Math.round(p)));
  });
  const drop = e => {
    if (held === null) return;
    held = null; nav.classList.remove('drag'); tabs.forEach(t => t.classList.remove('at'));
    if (slid && e.type === 'pointerup') { const i = Math.round(spot(e)); glide(i); location.hash = tabs[i].hash; skip = true; setTimeout(() => { skip = false; }, 60); } else if (slid) sync();
  };
  addEventListener('pointerup', drop); addEventListener('pointercancel', drop);
  // On a tap the lens leaves first, so drawing the next page never holds it up.
  row.addEventListener('click', e => {
    if (skip) { e.preventDefault(); e.stopPropagation(); return; }
    const i = tabs.indexOf(e.target.closest('a')); if (i < 0 || !small.matches || e.metaKey || e.ctrlKey) return;
    e.preventDefault(); if (location.hash === tabs[i].hash) return scrollTo({ top: 0, behavior: 'smooth' });
    glide(i); requestAnimationFrame(() => requestAnimationFrame(() => { location.hash = tabs[i].hash; }));
  }, true);
  row.addEventListener('dragstart', e => e.preventDefault());

  // Shrinks after scrolling down a little, and comes back on the way up or at either end.
  let last = 0, turn = 0;
  addEventListener('scroll', () => {
    const y = scrollY, end = document.documentElement.scrollHeight - innerHeight;
    if ((y > last) !== (last > turn)) turn = last;
    if (y < 40 || y > end - 30 || y < turn - 24) nav.classList.remove('mini'); else if (y > turn + 40) nav.classList.add('mini');
    last = y;
  }, { passive: true });
  addEventListener('hashchange', () => { nav.classList.remove('mini'); last = turn = 0; });
})();
