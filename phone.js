/* Web version of Jimsoap for phones: saves on this device, guides the install and keeps the app up to date. */
(function () {
  const root = document.documentElement, ios = root.classList.contains('ios'), KEY = 'overload:v1';
  const say = t => window.OverloadSay && window.OverloadSay(t);
  let ctx = null, lock = null, wanted = false;

  // Sound for the end of a rest. iPhones only allow sound after a first touch, and 'ambient' lets music keep playing.
  addEventListener('pointerup', () => {
    if (document.getElementById('extra')) return;
    try { if (navigator.audioSession) navigator.audioSession.type = 'ambient'; ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state !== 'running') ctx.resume(); } catch {}
  });
  const beep = () => {
    if (!ctx || ctx.state !== 'running') return;
    [0, .22, .44].forEach((d, i) => {
      const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + d;
      o.frequency.value = i === 2 ? 1175 : 880; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.35, t + .015); g.gain.exponentialRampToValueAtTime(.0001, t + .18);
      o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + .2);
    });
  };
  const wake = async () => { try { if (wanted && !lock && !document.hidden && navigator.wakeLock) { lock = await navigator.wakeLock.request('screen'); lock.onrelease = () => { lock = null; }; if (!wanted) lock.release(); } } catch {} };

  window.OverloadDisk = {
    get: k => localStorage.getItem(k),
    put(k, v) { try { localStorage.setItem(k, v); return true; } catch { say('This phone could not save. Free some space, then try again.'); return false; } },
    del: k => localStorage.removeItem(k),
    buzz() { if (navigator.vibrate) navigator.vibrate([200, 100, 200]); beep(); },
    awake(on) { wanted = on; if (on) wake(); else if (lock) lock.release(); },
    async backup(name, text) {
      const as = t => new File([text], t === 'text/plain' ? name.replace('.json', '.txt') : name, { type: t });
      const file = ['application/json', 'text/plain'].map(as).find(f => { try { return navigator.canShare && navigator.canShare({ files: [f] }); } catch { return false; } });
      if (file && matchMedia('(pointer:coarse)').matches) {
        try { await navigator.share({ files: [file] }); say('Backup shared.'); return true; } catch (e) { if (e.name === 'AbortError') return false; }
      }
      const a = document.createElement('a'), url = URL.createObjectURL(as('application/json'));
      a.href = url; a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(url), 60000); say('Backup file saved to your downloads.'); return true;
    }
  };
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});

  // Safari and the Home Screen app keep separate logs, so an iPhone is asked to install before anything is typed in.
  const app = navigator.standalone === true || matchMedia('(display-mode:standalone)').matches;
  const started = () => { try { return !!localStorage.getItem(KEY + ':in') || !!localStorage.getItem('jimsoap:browser'); } catch { return false; } };
  addEventListener('DOMContentLoaded', () => {
    const box = document.querySelector('#full .in');
    if (ios && !app && !started()) {
      const css = document.createElement('style');
      css.textContent = 'body.setup #login,body.setup #acct,body.setup #full [data-a=restore],body.setup #hello{display:none}#how{display:grid;gap:16px}#how ol{background:var(--s1);border-radius:16px;padding:0 16px}#how li{display:flex;gap:16px;align-items:center;min-height:60px;padding:10px 0;font-size:16px;line-height:22px}#how li+li{border-top:.5px solid var(--hair)}#how li svg{width:26px;height:26px;color:var(--sky)}#how small{display:block;font-size:14px;color:var(--t2)}body.setup #full{grid-template-rows:minmax(150px,1fr) auto}';
      document.head.append(css); document.body.classList.add('setup');
      const how = document.createElement('div'); how.id = 'how';
      const fill = () => { how.innerHTML = L10n.html(`<h2>Install it on your ${/iPad/.test(navigator.userAgent) || navigator.platform === 'MacIntel' ? 'iPad' : 'iPhone'}</h2><ol>
        <li><svg class="i" viewBox="0 0 24 24"><path d="M12 15V3M8 6.500L12 2.800l4 3.700M7.500 10H6a1.500 1.500 0 0 0-1.500 1.500v8A1.500 1.500 0 0 0 6 21h12a1.500 1.500 0 0 0 1.500-1.500v-8A1.500 1.500 0 0 0 18 10h-1.500"/></svg><div>Tap Share in Safari<small>Can’t see it? Tap ••• first.</small></div></li>
        <li><svg class="i" viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="16" rx="4"/><path d="M12 8.500v7M8.500 12h7"/></svg><div>Tap Add to Home Screen, then Add</div></li>
        <li><svg class="i" viewBox="0 0 98 98" style="stroke:none"><use href="#j"/></svg><div>Open Jimsoap from your Home Screen</div></li></ol>
        <button class="tx" id="stay" style="justify-self:start">Use it in Safari instead</button>`); };
      fill(); addEventListener('l10n', fill);
      box.append(how);
      how.onclick = e => { if (e.target.id !== 'stay') return; try { localStorage.setItem('jimsoap:browser', '1'); } catch {} document.body.classList.remove('setup'); how.remove(); };
    }
    let ask = null;
    addEventListener('beforeinstallprompt', e => {
      e.preventDefault(); ask = e; if (document.querySelector('#inst')) return;
      const b = document.createElement('button'); b.className = 'b'; b.id = 'inst'; b.textContent = L10n.text('Install the app'); document.querySelector('#login').after(b);
      b.onclick = async () => { if (!ask) return; const p = ask; ask = null; p.prompt(); await p.userChoice.catch(() => {}); b.remove(); };
    });
  });

  // Updates: a new version is fetched in the background and shown the next time the app comes back to the front.
  let reg = null, fresh = false;
  if ('serviceWorker' in navigator && isSecureContext) {
    const had = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(r => { reg = r; }).catch(() => {});
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (!had) return;
      // Just opened and nothing being typed or trained: show the new version at once. Otherwise wait for the next return.
      const busy = document.hidden || document.querySelector('dialog[open]') || location.hash === '#workout' || !document.querySelector('#ask').hidden || /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName);
      if (performance.now() < 30000 && !busy) location.reload(); else fresh = true;
    });
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) return;
    wake();
    if (fresh && !document.querySelector('dialog[open]')) return location.reload();
    if (reg) reg.update().catch(() => {});
  });
})();
