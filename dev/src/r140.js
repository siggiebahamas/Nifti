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
