/* ===== Round 139: signed-in owners stay in their shop; a real shop never shows sample data ===== */
// 1. Before anything loads: if someone is signed in, clear (once) every copy of the sample shop and every old
//    saved copy of a shop's screen state kept in this browser. Real records live in the database and load fresh.
(function(){ try{
  const signed = Object.keys(localStorage).some(k => /^sb-.*-auth-token$/.test(k) && /access_token/.test(localStorage.getItem(k) || ''));
  const demoTab = /[?&]demo=1\b/.test(location.search);
  if(!signed || demoTab || localStorage.getItem('nf139-clean-v1')) return;
  Object.keys(localStorage).forEach(k => { if(/^nifti-app-state-v1:biz-|^nifti-app-state-v2$|^nifti-(ledger|payroll|books)-demo|^nifti-(seen|wtd-)|^nf98-visits|^nf126|^nf130|^nf98q/.test(k)) localStorage.removeItem(k); });
  localStorage.setItem('nf139-clean-v1', '1');
}catch(e){} })();
// 2. Signed in: the marketing page is never shown; any way back to it goes to Home instead (signing out still works)
(function(){ const nv = window.navigate; if(typeof nv !== 'function') return;
  const w = function(page){ try{ if(page === 'index' && typeof myBusiness !== 'undefined' && myBusiness && typeof nf135Signed === 'function' && nf135Signed() && !w._out) page = 'dashboard'; }catch(e){} return nv.apply(this, [page].concat([].slice.call(arguments, 1))); };
  w._nf7 = nv._nf7; window.navigate = w; try{ navigate = w; }catch(e){} })();
(function(){ const lo = window.logOut; if(typeof lo !== 'function') return;
  const w = async function(){ try{ navigate._out = true; }catch(e){} return lo.apply(this, arguments); }; window.logOut = w; try{ logOut = w; }catch(e){} })();
