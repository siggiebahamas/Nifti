/* ===== Round 133 =====
   1) No more page jumps. Root causes found and fixed:
      a) After a reload the browser put you back where you were while the page was still being built, so you landed near the
         bottom. The app now always opens at the top (deep links still go where they point).
      b) Money Overview ran a never-ending loop: the R125 check-up card kept being added (it sat in two task lists by reference,
         so switching it off by name did nothing) and the R127 banner kept removing it. ~17 freezes every 4 seconds. Removed.
      c) The whole site used animated ("smooth") scrolling, so every programmatic scroll became a visible slide. Now instant
         inside the app.
      d) Guard: code may only move the page within a second and a half of something you did (tap, key, wheel); anything else
         keeps your place. Pages that redraw keep their height for a moment so the browser doesn't pull you up or down.
   2) Moves: the number sits under the icon as a numbered circle.
   3) Reports load at once: all three are built together and kept for the day.
   4) Pickup map: Add on the left, Edit and Delete on the right; picking an address (even the same one) puts the pin back. */

/* ---------- 1b. the Money Overview loop ---------- */
(function(){ const drop = a => { if(!Array.isArray(a)) return; for(let i = a.length - 1; i >= 0; i--){ const f = a[i]; if(f && /nf125-ckc/.test(String(f)) && /insertAdjacentHTML/.test(String(f))) a.splice(i, 1); } };
  try{ drop(window.NF45_AFTER); drop(window.NF_TIDY); if(typeof NF45_AFTER !== 'undefined') drop(NF45_AFTER); }catch(e){} })();

/* ---------- 1a. always open at the top after a reload ---------- */
try{ if('scrollRestoration' in history) history.scrollRestoration = 'manual'; }catch(e){}
(function(){ const top = () => { if(!/^#do-/.test(location.hash)) window.scrollTo(0, 0); }; if(document.readyState === 'complete') top(); else window.addEventListener('load', top); top(); })();

/* ---------- 1c + 1d. instant scrolling in the app, and no unasked-for jumps ---------- */
const NF133 = {act: 0, nav: 0, hash: location.hash};
(function(){
  ['pointerdown', 'keydown', 'wheel', 'touchstart'].forEach(ev => window.addEventListener(ev, () => { NF133.act = performance.now(); }, {capture: true, passive: true}));
  const asked = () => performance.now() - NF133.act < 1500 || performance.now() - NF133.nav < 800 || (performance.now() < 20000 && /^#do-/.test(location.hash || NF133.hash || ''));
  const inApp = () => nf133InApp();
  const setBehavior = () => { document.documentElement.style.scrollBehavior = inApp() ? 'auto' : ''; };
  if(typeof go === 'function' && !go._n133){ const g = go; go = function(){ NF133.nav = performance.now(); const r = g.apply(this, arguments); setBehavior(); return r; }; go._n133 = go._n132 = go._n131 = 1; window.go = go; }
  setInterval(setBehavior, 1500); setBehavior();
  const keep = (fn) => function(){ if(asked() || !inApp()) return fn.apply(this, arguments); const y = window.scrollY, r = fn.apply(this, arguments); if(Math.abs(window.scrollY - y) > 2) nfRealTo(y); return r; };
  const realTo = window.scrollTo.bind(window); window.nfRealTo = y => realTo({top: y, behavior: 'instant'});
  window.scrollTo = keep(window.scrollTo); window.scroll = keep(window.scroll); window.scrollBy = keep(window.scrollBy);
  const sIV = Element.prototype.scrollIntoView;
  Element.prototype.scrollIntoView = function(o){ if(asked() || !inApp() || this.closest('.sl-sheet, .sl-modal, [role="dialog"], #orderDetailModal, #createPoModal, #threadBody, .msg-thread, .nf130-view')){ return sIV.apply(this, arguments); }
    const y = window.scrollY; sIV.call(this, typeof o === 'object' && o ? Object.assign({}, o, {behavior: 'instant'}) : o); if(Math.abs(window.scrollY - y) > 2) nfRealTo(y); };
  const foc = HTMLElement.prototype.focus;
  HTMLElement.prototype.focus = function(o){ if(asked() || !inApp() || (o && o.preventScroll)) return foc.apply(this, arguments); return foc.call(this, Object.assign({}, o || {}, {preventScroll: true})); };
  // a redraw never pulls the page: the content keeps its height until the new one is in
  let lastH = 0, t = 0; const content = () => document.querySelector('#view-app .content') || document.querySelector('#view-app main');
  const ro = new ResizeObserver(() => { lastH = document.documentElement.scrollHeight; }); const tryObs = () => { const c = content(); if(c){ ro.observe(c); return true; } return false; };
  const mo = new MutationObserver(() => { if(!inApp() || !lastH) return; const b = document.body; if(!b.style.minHeight) b.style.minHeight = lastH + 'px'; const RT = (window.NF43P && NF43P.rt) || setTimeout, RC = (window.NF43P && NF43P.rc) || clearTimeout; RC(t); t = RT(() => { b.style.minHeight = ''; lastH = document.documentElement.scrollHeight; }, 700); });
  const arm = () => { const c = content(); if(c && !c.dataset.n133){ c.dataset.n133 = '1'; tryObs(); mo.observe(c, {childList: true, subtree: true}); } };
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', arm); else arm(); setTimeout(arm, 2500);
})();

/* ---------- 2. Moves: a numbered circle under the icon (like the weekly report's numbered steps) ---------- */
(function(){ if(typeof nf126MoveHtml !== 'function') return; const mh = nf126MoveHtml;
  nf126MoveHtml = function(x, n){ let h = mh.apply(this, arguments);
    h = h.replace(/<span class="no">Move \d+<\/span>/, '');
    const a = h.indexOf('<span class="ic">'), b = a < 0 ? -1 : h.indexOf('</svg></span>', a);
    if(a >= 0 && b > a){ const ic = h.slice(a, b + 13); h = h.slice(0, a) + `<div class="nf133-lc">${ic}<span class="nf133-n" aria-label="Move ${n}"><b>${n}</b></span></div>` + h.slice(b + 13); }
    return h; };
  window.nf126MoveHtml = nf126MoveHtml; })();

/* ---------- 3. Reports: build all three at once, keep them for the day ---------- */
(function(){ if(typeof nf130Html !== 'function') return; const base = nf130Html; const P = {};
  const key = k => 'nf133r:' + nf130Biz() + ':' + k + ':' + APP_TODAY;
  nf130Html = function(kind){ const k = key(kind); if(NF130.cache[nf130Biz() + kind + APP_TODAY]) return Promise.resolve(NF130.cache[nf130Biz() + kind + APP_TODAY]);
    try{ const s = sessionStorage.getItem(k); if(s){ NF130.cache[nf130Biz() + kind + APP_TODAY] = s; return Promise.resolve(s); } }catch(e){}
    if(!P[k]) P[k] = base.call(this, kind).then(h => { try{ sessionStorage.setItem(k, h); }catch(e){} return h; }).catch(e => { delete P[k]; throw e; });
    return P[k]; };
  window.nf130Html = nf130Html;
  window.nf133Prefetch = () => { try{ if(nf126Real() && (!nf126Admin() || !nf126Pro())) return; }catch(e){ return; } NF130_K.forEach(([k]) => { nf130Html(k).catch(() => {}); }); };
  if(typeof nf130Open === 'function'){ const op = nf130Open; nf130Open = function(){ window.nf133Prefetch(); return op.apply(this, arguments); }; window.nf130Open = nf130Open; }
  // get them ready quietly once Profit coach has been opened
  if(typeof go === 'function'){ const g = go; go = function(pg){ const r = g.apply(this, arguments); if(pg === 'coach'){ const RT = (window.NF43P && NF43P.rt) || setTimeout; RT(() => { const run = () => window.nf133Prefetch(); 'requestIdleCallback' in window ? requestIdleCallback(run, {timeout: 4000}) : run(); }, 1800); } return r; }; Object.assign(go, {_n133: 1, _n132: 1, _n131: 1}); window.go = go; }
})();

/* ---------- 4. Pickup: Add on the left, Edit and Delete on the right; picking an address puts the pin back ---------- */
(function(){ if(typeof nf95PickHtml !== 'function') return; const ph = nf95PickHtml;
  nf95PickHtml = function(st){ let h = ph.apply(this, arguments);
    h = h.replace(/<div class="ed" id="nf132PickEd"([^>]*)>([\s\S]*?)<\/div><\/div>/, (m, attrs, inner) => `<div class="ed nf133-ed" id="nf132PickEd"${attrs}><button type="button" class="nf82-btn s nf133-add" onclick="nf133PickAdd()">+ Add address</button><span class="r">${inner}</span></div></div>`);
    h = h.replace('onchange="nf132PickSel(this.value)"', 'onchange="nf132PickSel(this.value, true)" onclick="nf133Recenter()"');
    return h; };
  window.nf95PickHtml = nf95PickHtml;
  const sel = nf132PickSel; nf132PickSel = function(v, force){ if(force){ const m = document.getElementById('nf95PickMap'); if(m) m.dataset.k = ''; } return sel.apply(this, arguments); };
  window.nf132PickSel = nf132PickSel; window.nf95PickPick = v => nf132PickSel(v, true);
})();
function nf133PickAdd(){ const s = document.getElementById('nf95PickSel'); if(s){ s.disabled = false; s.value = 'new'; } nf132PickSel('new', true); }
// the map can be dragged; touching the address list (or the round button) puts it back on the pin
function nf133Recenter(){ const s = document.getElementById('nf95PickSel'); if(!s || s.value === 'new') return; const m = document.getElementById('nf95PickMap'), f = m && m.querySelector('iframe'); if(!f) return; const src = f.getAttribute('src'); f.setAttribute('src', 'about:blank'); requestAnimationFrame(() => f.setAttribute('src', src)); }
(function(){ const mh = nf132MapHtml; nf132MapHtml = function(a){ const h = mh.apply(this, arguments); if(!a || a.length < 5) return h; return h.replace('<span class="ring"', '<button type="button" class="nf133-back" onclick="nf133Recenter()" aria-label="Back to the pin" title="Back to the pin"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="12" r="3.2"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/><circle cx="12" cy="12" r="7.5"/></svg></button><span class="ring"'); }; window.nf132MapHtml = nf132MapHtml; })();

/* ---------- 5. Speed: landing-page layout work never runs while you're inside the app ----------
   Every page change inside the app was re-styling the landing's plan cards and price boxes (~290 ms each time). */
function nf133InApp(){ const va = document.getElementById('view-app'); return !!(va && !va.classList.contains('hidden') && va.style.display !== 'none'); }
(function(){ const wrap = n => { const f = window[n]; if(typeof f !== 'function' || f._n133) return; const w = function(){ if(nf133InApp()) return; return f.apply(this, arguments); }; w._n133 = 1; window[n] = w; try{ eval(n + ' = w'); }catch(e){} };
  ['nf119Land', 'nf122Plans', 'nf124PlanStyle', 'nf122Extras', 'nf123Extras'].forEach(wrap); })();

/* ---------- 6. Delivery stop sheet: Escape closes it (it only closed by tapping outside) ---------- */
document.addEventListener('keydown', e => { if(e.key !== 'Escape') return; if(document.querySelector('.rt-dim') && typeof closeRouteSheet === 'function'){ e.stopPropagation(); try{ closeRouteSheet(); }catch(x){} } }, true);
(function(){ if(typeof renderRouteSheet !== 'function') return; const r = renderRouteSheet;
  renderRouteSheet = function(){ const out = r.apply(this, arguments); try{ const sh = document.querySelector('#routeSheetHost .rt-sheet'); if(sh && !sh.querySelector('.nf132-x')){ const b = document.createElement('button'); b.type = 'button'; b.className = 'nf132-x nf133-rtx'; b.setAttribute('aria-label', 'Close'); b.textContent = '✕'; b.onclick = () => closeRouteSheet(); sh.prepend(b); } }catch(e){} return out; };
  window.renderRouteSheet = renderRouteSheet; })();
