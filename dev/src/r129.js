/* ===== Round 129: links from the email reports open the right screen =====
   #do-* opens the page AND the exact step the report button names. Plain page links (#coach, #orders …)
   keep working as before. Nothing here saves or sends by itself: the owner still taps Save or Remind.
   Signed out? The link waits (30 minutes, this tab only) and continues after login. */
const NF129_DO = ['do-today', 'do-week', 'do-coach', 'do-prices', 'do-chase', 'do-slow', 'do-order', 'do-emails'];
const NF129_KEY = 'nifti-open-after-login';
let NF129_BOOT = false;
(function(){ const b = nf19AfterBoot; nf19AfterBoot = function(){ try{ return b.apply(this, arguments); } finally{ NF129_BOOT = true; } }; window.nf19AfterBoot = nf19AfterBoot; })();
function nf129In(){ try{ return !!myBusiness || !!document.getElementById('demoModeBanner'); }catch(e){ return false; } } // a real account, or the demo someone chose to open
function nf129Wait(test, ms){ return new Promise(res => { const t0 = Date.now(), t = setInterval(() => { let ok = false; try{ ok = test(); }catch(e){} if(ok || Date.now() - t0 > ms){ clearInterval(t); res(!!ok); } }, 200); }); }
async function nf129Coach(tab){
  nf126Go('coach');
  const ok = await nf129Wait(() => NF126.C && document.querySelector('#page-coach.active #nf126Tab'), 15000);
  if(ok && NF126.tab !== tab) nf126Tab(tab);
  return ok;
}
async function nf129Run(h){
  const admin = nf126Admin();
  if(h === 'do-today') return go('dashboard');
  if(h === 'do-week'){ go('dashboard'); return nf126Week(); }
  if(h === 'do-order') return openCreatePOModal();
  if(h === 'do-chase'){ go('collections'); if(hasFeature('chase_ladder')) await nf126Chase(); return; }
  if(/^do-(coach|prices|slow|emails)$/.test(h) && !admin){ go('dashboard'); showToast('Only the owner or general manager can open this.', 'warn'); return; }
  if(h === 'do-coach') return nf129Coach('plan');
  if(h === 'do-emails') return nf129Coach('setup');
  if(h === 'do-prices'){ if(!await nf129Coach('plan')) return;
    const x = NF126.C.top.concat(NF126.C.rest || []).find(m => ['below', 'rise', 'test', 'leak'].includes(m.key) && m.prices && m.prices.length);
    if(x) nf126PriceOpen(x.key); else showToast('No price needs changing right now.', 'success'); return; }
  if(h === 'do-slow'){ if(!await nf129Coach('plan')) return;
    const find = () => document.querySelector('#page-coach .nf127-mv[data-k="slow"]');
    if(!find()){ showToast('No slow items right now.', 'success'); return; }
    if(!NF126.open.slow) nf126Toggle('slow');
    for(let d = find().closest('details'); d; d = d.parentElement && d.parentElement.closest('details')) d.open = true;
    for(let k = 0; k < 5; k++){ await nf129Wait(() => false, 350); const n = find(); if(n && Math.abs(n.getBoundingClientRect().top - 96) > 8) window.scrollTo({top: Math.max(0, n.getBoundingClientRect().top + window.scrollY - 96), behavior: 'instant'}); } // the page is still settling
    return; }
}
let NF129_SEQ = 0; // the newest link wins
async function nf129Open(h){
  const me = ++NF129_SEQ;
  try{
    await nf129Wait(() => NF129_BOOT, 45000); // a real account loads its records first, then opens Home
    if(!nf129In()){
      try{ sessionStorage.setItem(NF129_KEY, JSON.stringify({h, t: Date.now()})); }catch(e){}
      navigate('login'); showToast('Log in and we will take you straight there.', 'info');
      // a login reloads the page and the load handler below continues; here we only wait for someone opening the demo instead
      if(!await nf129Wait(() => me !== NF129_SEQ || document.getElementById('demoModeBanner'), 30 * 60000)) return;
    }
    await nf129Wait(() => false, 600);
    if(me !== NF129_SEQ) return;
    try{ sessionStorage.removeItem(NF129_KEY); }catch(e){}
    await nf129Run(h);
  }catch(e){ console.warn('report link', h, e); }
}
function nf129Hash(){
  const h = String(location.hash || '').slice(1); if(!NF129_DO.includes(h)) return false;
  try{ history.replaceState(null, '', location.pathname + location.search); }catch(e){}
  nf129Open(h); return true;
}
window.addEventListener('hashchange', nf129Hash);
window.addEventListener('load', () => setTimeout(() => {
  if(nf129Hash()) return;
  // back from a login: the page reloaded, so pick the link up again
  try{ const w = JSON.parse(sessionStorage.getItem(NF129_KEY) || 'null'); if(w && NF129_DO.includes(w.h) && Date.now() - w.t < 30 * 60000) nf129Open(w.h); else sessionStorage.removeItem(NF129_KEY); }catch(e){}
}, 300));
