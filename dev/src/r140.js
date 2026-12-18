/* ===== Round 140: clean real shop on every load, bookmarkable /login/, keep me signed in ===== */
(function(){ try{
  const tokKeys = Object.keys(localStorage).filter(k => /^sb-.*-auth-token$/.test(k) && /access_token/.test(localStorage.getItem(k) || ''));
  const demoTab = /[?&]demo=1\b/.test(location.search);
  // "Keep me signed in" was switched off: a new browser session starts signed out
  if(tokKeys.length && localStorage.getItem('nf140-keep') === '0' && !sessionStorage.getItem('nf140-live')){
    tokKeys.forEach(k => localStorage.removeItem(k)); return;
  }
  if(tokKeys.length) sessionStorage.setItem('nf140-live', '1');
  // Every signed-in load: no copy of the sample shop or old saved screen state survives in this browser
  if(tokKeys.length && !demoTab){
    Object.keys(localStorage).forEach(k => { if(/^nifti-app-state-v1:biz-|^nifti-app-state-v2$|^nifti-(ledger|payroll|books)-demo|^nifti-(seen|wtd-)|^nf98-visits|^nf126|^nf130|^nf98q/.test(k)) localStorage.removeItem(k); });
  }
}catch(e){} })();
function nf140Keep(){
  const btn = document.querySelector('#view-login .btn-submit[onclick*="handleSignIn"]');
  if(!btn || document.getElementById('nf140Keep')) return;
  let on = true; try{ on = localStorage.getItem('nf140-keep') !== '0'; }catch(e){}
  const l = document.createElement('label'); l.id = 'nf140KeepL';
  l.style.cssText = 'display:flex;align-items:center;justify-content:center;gap:8px;margin:4px 0 12px;font-size:15px;color:#111;cursor:pointer';
  l.innerHTML = '<input type="checkbox" id="nf140Keep" style="width:18px;height:18px;accent-color:#16a34a"' + (on ? ' checked' : '') + '> Keep me signed in';
  btn.parentNode.insertBefore(l, btn);
  l.querySelector('input').addEventListener('change', e => { try{ localStorage.setItem('nf140-keep', e.target.checked ? '1' : '0'); sessionStorage.setItem('nf140-live', '1'); }catch(_){} });
}
(function(){ const hs = window.handleSignIn; if(typeof hs !== 'function') return;
  const w = async function(){ try{ const c = document.getElementById('nf140Keep'); localStorage.setItem('nf140-keep', (!c || c.checked) ? '1' : '0'); sessionStorage.setItem('nf140-live', '1'); }catch(e){} return hs.apply(this, arguments); };
  window.handleSignIn = w; try{ handleSignIn = w; }catch(e){} })();
document.addEventListener('DOMContentLoaded', nf140Keep); setTimeout(nf140Keep, 0);
// /login/ bookmark (?login=1): signed in → Home; signed out → the sign-in form
(function(){ if(!/[?&]login=1\b/.test(location.search)) return;
  let n = 0; const t = setInterval(function(){ n++;
    try{ if(typeof myBusiness !== 'undefined' && myBusiness){ clearInterval(t); navigate('dashboard'); return; }
      if(n > 6 && typeof navigate === 'function' && document.getElementById('view-login')){ clearInterval(t); navigate('login'); const b = document.querySelector('#view-login .tabs button'); if(b && typeof setLoginTab === 'function') setLoginTab('signin', b); nf140Keep(); }
    }catch(e){} if(n > 40) clearInterval(t); }, 250);
  try{ history.replaceState(null, '', location.pathname); }catch(e){} })();
// R142a: a real shop with no cash activity that day has nothing to count (the change fund alone is not "cash to count")
(function(){ const ce = window.cashExpected; if(typeof ce !== 'function') return;
  const w = function(){ const r = ce.apply(this, arguments);
    try{ if(typeof nf136Real === 'function' && nf136Real() && r && r.parts){ const p = r.parts;
      const act = ['sales','collections','expenses','suppliers','owner','bank','ownerIn','gcash'].some(k => Math.abs(Number(p[k]) || 0) > 0) || (Number(p.n_sales) || 0) > 0;
      if(!act){ r.cash = 0; r.gcash = 0; p.fund = 0; } } }catch(e){}
    return r; };
  window.cashExpected = w; try{ cashExpected = w; }catch(e){} })();
// R142b: signed in = the marketing page is never drawn. "Opening your shop…" until the account loads, then Home.
(function(){ try{
  if(/[?&]demo=1\b/.test(location.search)) return;
  const signed = () => Object.keys(localStorage).some(k => /^sb-.*-auth-token$/.test(k) && /access_token/.test(localStorage.getItem(k) || ''));
  if(!signed()) return;
  const H = document.documentElement; H.classList.add('nf142-in');
  const st = document.createElement('style'); st.id = 'nf142St';
  st.textContent = 'html.nf142-in #view-index,html.nf142-in #view-login,html.nf142-in .landing-nav,html.nf142-in #nf135Bar{display:none!important}' +
    '#nf142Wait{position:fixed;inset:0;z-index:99990;background:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;font:600 16px system-ui,sans-serif;color:#111}' +
    '#nf142Wait i{width:34px;height:34px;border:4px solid #d7eadf;border-top-color:#1f6b45;border-radius:50%;animation:nf142r .8s linear infinite}@keyframes nf142r{to{transform:rotate(360deg)}}';
  (document.head || H).appendChild(st);
  const mk = () => { if(document.getElementById('nf142Wait') || !document.body) return; const d = document.createElement('div'); d.id = 'nf142Wait'; d.innerHTML = '<i></i><span>Opening your shop…</span>'; document.body.appendChild(d); };
  const done = () => { H.classList.remove('nf142-in'); const d = document.getElementById('nf142Wait'); if(d) d.remove(); };
  let n = 0; const t = setInterval(() => { n++; mk();
    try{
      if(typeof myBusiness !== 'undefined' && myBusiness){
        const app = document.getElementById('view-app'), ix = document.getElementById('view-index');
        const onSite = (ix && !ix.classList.contains('hidden')) || (app && app.classList.contains('hidden'));
        if(onSite && typeof navigate === 'function'){ try{ navigate._out = false; }catch(e){} navigate('dashboard'); }
        if(app && !app.classList.contains('hidden')){ const pg = document.getElementById('page-dashboard'); const tx = pg ? (pg.innerText || '') : '';
          const clean = !/Dela Cruz|JM Pet|Bayview|Kuya Ramil|Mang Bert|Cebu Pet|Metro Pet|Aling Nena|Cat Litter|Adult Dog Food/.test(tx);
          H.dataset.nf144 = (+H.dataset.nf144 || 0) + (clean ? 1 : 0);
          if(+H.dataset.nf144 >= 4 || n > 40){ clearInterval(t); done(); } }
        return; }
      if(!signed() || n > 40){ clearInterval(t); done(); }   // session gone or 15s: show the sign-in page normally
    }catch(e){ clearInterval(t); done(); }
  }, 200);
}catch(e){} })();
// R143a: a reset-password or confirm-email link signs you in from the link itself. Reload once, clean, so nothing the
// website had loaded (sample shop) is ever on screen in a real account; then ask for the new password.
(function(){ try{
  const h = location.hash || '';
  if(!/access_token=|type=(recovery|signup|magiclink|invite)/.test(h)) return;
  const rec = /type=recovery/.test(h);
  let n = 0; const t = setInterval(() => { n++;
    const ok = Object.keys(localStorage).some(k => /^sb-.*-auth-token$/.test(k) && /access_token/.test(localStorage.getItem(k) || ''));
    if(ok || n > 50){ clearInterval(t); if(ok){ try{ if(rec) sessionStorage.setItem('nf143-setpw', '1'); sessionStorage.setItem('nf140-live', '1'); }catch(e){} location.replace(location.pathname + location.search); } }
  }, 200);
}catch(e){} })();
(function(){ try{ if(!sessionStorage.getItem('nf143-setpw')) return; }catch(e){ return; }
  let n = 0; const t = setInterval(() => { n++;
    if(typeof myBusiness !== 'undefined' && myBusiness && typeof openSetNewPasswordModal === 'function'){ clearInterval(t); let k = 0; const keep = setInterval(() => { k++;
      if(!document.getElementById('newPasswordModal')){ try{ document.querySelectorAll('#nf82Onb,#nf26StartOv').forEach(x => x.remove()); }catch(e){} openSetNewPasswordModal(); }
      const m = document.getElementById('newPasswordModal'); if(m){ m.style.zIndex = '100000'; m.classList.remove('hidden'); m.style.display = 'flex'; }
      if(k > 40){ clearInterval(keep); try{ sessionStorage.removeItem('nf143-setpw'); }catch(e){} } }, 250); }
    if(n > 100) clearInterval(t); }, 200); })();
// R143b: new password box gets a show/hide eye
(function(){ const o = window.openSetNewPasswordModal; if(typeof o !== 'function') return;
  const w = function(){ const r = o.apply(this, arguments); try{ const i = document.getElementById('newPasswordInput'); if(i && !document.getElementById('nf143Eye')){
      const wrap = document.createElement('div'); wrap.style.cssText = 'position:relative'; i.parentNode.insertBefore(wrap, i); wrap.appendChild(i); i.style.paddingRight = '78px';
      const b = document.createElement('button'); b.type = 'button'; b.id = 'nf143Eye'; b.textContent = 'Show';
      b.style.cssText = 'position:absolute;right:6px;top:50%;transform:translateY(-50%);border:1px solid #cfe5d8;background:#e9f6ee;color:#111;font:600 14px system-ui,sans-serif;border-radius:8px;padding:6px 12px;cursor:pointer';
      b.onclick = () => { const s = i.type === 'password'; i.type = s ? 'text' : 'password'; b.textContent = s ? 'Hide' : 'Show'; };
      wrap.appendChild(b); i.focus(); } }catch(e){} return r; };
  window.openSetNewPasswordModal = w; try{ openSetNewPasswordModal = w; }catch(e){} })();
// R143c: reset link — "Sending…" right away, then a clear popup that it was sent (or why not)
(function(){ const s = window.sendPasswordReset; if(typeof s !== 'function') return;
  const w = async function(){ const out = document.getElementById('recoveryResult'); const em = ((document.getElementById('resetEmail') || {}).value || '').trim();
    const btn = document.querySelector('[onclick*="sendPasswordReset"]');
    if(em && out){ out.style.color = '#111'; out.textContent = 'Sending the reset link…'; }
    if(btn) btn.disabled = true;
    try{ await s.apply(this, arguments); } finally { if(btn) btn.disabled = false; }
    try{ const ok = out && /Check your email/.test(out.textContent);
      if(em && out){ const m = document.createElement('div'); m.className = 'share-modal-backdrop'; m.id = 'nf143Sent';
        const esc = String(em).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
        m.innerHTML = `<div class="share-modal" style="text-align:center;max-width:420px"><div style="font-size:20px;font-weight:800;margin-bottom:8px;color:#111">${ok ? 'Reset link sent ✓' : 'Not sent yet'}</div>
          <div style="font-size:16px;color:#111;line-height:1.5;margin-bottom:16px">${ok ? `We sent a link to <b>${esc}</b>. Open it on this device to set a new password. Check Spam if you do not see it in a minute.` : out.textContent.replace(/[<>]/g, '')}</div>
          <button type="button" class="btn btn-primary" style="min-width:140px" onclick="document.getElementById('nf143Sent').remove()">OK</button></div>`;
        const old = document.getElementById('nf143Sent'); if(old) old.remove(); document.body.appendChild(m); } }catch(e){}
  };
  window.sendPasswordReset = w; try{ sendPasswordReset = w; }catch(e){} })();
// R143d: a wrong password says what to do next
(function(){ const hs = window.handleSignIn; if(typeof hs !== 'function') return;
  const w = async function(){ const r = await hs.apply(this, arguments);
    try{ const e = document.getElementById('signinError'); if(e && /invalid login credentials/i.test(e.textContent)) e.textContent = 'That email and password do not match. Check for typos (tap the eye to see your password), or use "Reset it" below to set a new one.';
      if(e && /email not confirmed/i.test(e.textContent)) e.textContent = 'Please confirm your email first: open the link we emailed you, then sign in.'; }catch(x){}
    return r; };
  window.handleSignIn = w; try{ handleSignIn = w; }catch(e){} })();
// R143e: safety net. If anything from the sample shop ever appears inside a real account, wipe the browser copies and reload clean (once per tab).
(function(){ if(/[?&]demo=1\b/.test(location.search)) return;
  const SAMPLE = /Dela Cruz|JM Pet|Bayview|Kuya Ramil|Mang Bert|Cebu Pet|Metro Pet|Aling Nena|Marikina Pet|Cat Litter|Dog Shampoo|Adult Dog Food|Cat Food Pouch/;
  setInterval(() => { try{
    if(typeof myBusiness === 'undefined' || !myBusiness || (typeof NF135 !== 'undefined' && NF135.demoTab)) return;
    const app = document.getElementById('view-app'); if(!app || app.classList.contains('hidden')) return;
    const pg = app.querySelector('.app-page.active'); if(!pg || pg.id !== 'page-dashboard') return; const tl = [...pg.querySelectorAll('.nf43-pills, [id*="Today"], [class*="today"], #mhHome')].map(e => e.innerText || '').join(' '); if(!SAMPLE.test(tl)) return;
    if(sessionStorage.getItem('nf143-healed')) return; sessionStorage.setItem('nf143-healed', '1');
    Object.keys(localStorage).forEach(k => { if(/^nifti-app-state-v1:biz-|^nifti-app-state-v2$|^nifti-(ledger|payroll|books)-demo|^nifti-(seen|wtd-)|^nf98-visits|^nf126|^nf130|^nf98q|:demo\b|^nifti-demo/.test(k)) localStorage.removeItem(k); });
    location.reload();
  }catch(e){} }, 2500); })();
// R144a: Home's Today list in a real shop never invents "Finished today" rows. Only to-dos that are on the list now,
// or that you ticked yourself, show. (Sample to-dos computed for a split second while the shop loaded were being
// remembered and then shown as "done".)
(function(){ if(typeof nf101List !== 'function') return; const L = nf101List;
  const w = function(){ const rows = L.apply(this, arguments);
    try{ if(typeof nf136Real === 'function' && nf136Real()){
      const man = (typeof nf99Done === 'function') ? nf99Done() : new Set();
      return rows.filter(r => !r.gone || (man && man.has && man.has(r.x.k))); } }catch(e){}
    return rows; };
  window.nf101List = w; try{ nf101List = w; }catch(e){} })();
// once per shop per device: forget the to-do memory built before this fix
(function(){ let n = 0; const t = setInterval(() => { n++; try{
  if(typeof myBusiness !== 'undefined' && myBusiness && myBusiness.id){ clearInterval(t); const id = myBusiness.id, f = 'nf144-clean:' + id;
    if(!localStorage.getItem(f)){ Object.keys(localStorage).filter(k => /^nifti-(seen|wtd-[a-z]+):/.test(k)).forEach(k => localStorage.removeItem(k)); localStorage.setItem(f, '1'); } }
  }catch(e){} if(n > 100) clearInterval(t); }, 150); })();
