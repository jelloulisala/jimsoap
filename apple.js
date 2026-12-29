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
})();
