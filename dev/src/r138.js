/* ===== Round 138: sample shop without Getting started, hide a page from the page itself, plan beside the logo ===== */

/* ---------- 1. The sample shop doesn't show Getting started (real shops keep all of it) ---------- */
function nf138Demo(){ try{ return !(typeof myBusiness !== 'undefined' && myBusiness); }catch(e){ return true; } }
function nf138Mode(){ const d = nf138Demo(), h = document.documentElement; if(h.classList.contains('nf138-demo') !== d) h.classList.toggle('nf138-demo', d); }
nf138Mode(); setInterval(nf138Mode, 800);
try{ NF45_AFTER.push(nf138Mode); }catch(e){}
// nothing is changed or deleted: the checklist, its progress and its popups are only kept off screen while the sample shop is open

/* ---------- 2. Hide a page from its own page (bottom), with a check first ---------- */
function nf138HideBar(){
  document.querySelectorAll('.nf138-hide').forEach(x => { const pg = x.closest('.app-page'); if(!pg || !pg.classList.contains('active')) x.remove(); });
  const pg = document.querySelector('#view-app .app-page.active'); if(!pg) return;
  const k = pg.id.slice(5);
  let own = false; try{ own = nf137Owner(); }catch(e){}
  const nav = document.querySelector(`#view-app .sidebar .nav-item[data-page="${k}"]`);
  const hidden = (() => { try{ return nf82Hidden().includes(k); }catch(e){ return false; } })();
  let bar = pg.querySelector(':scope > .nf138-hide');
  if(!own || !nav || hidden || NF137_LOCK.includes(k) || k === 'admin'){ if(bar) bar.remove(); return; }
  if(bar && bar.dataset.k === k && !bar.nextElementSibling) return;
  if(!bar){ bar = document.createElement('div'); bar.className = 'nf138-hide'; }
  bar.dataset.k = k;
  bar.innerHTML = `<span>Don't use this page?</span><button type="button" onclick="nf138HideAsk('${k}')">Hide it from my menu</button>`;
  pg.appendChild(bar);
}
function nf138HideAsk(k){
  const l = nf137E(nf137Label(k));
  nf45Pop('nf138Hp', 'Hide this page?', `<p class="nf138-hp"><b>${l}</b> will leave your menu. Nothing is deleted: your records stay safe, and you can bring it back any time from <b>Edit menu</b> (at the bottom of the menu, above Settings).</p>`,
    `<button type="button" class="nf82-btn s" onclick="slClose('nf138Hp')">Keep it</button><button type="button" class="nf82-btn p" onclick="slClose('nf138Hp'); nf137Hide('${k}')">Hide it</button>`);
}
window.nf138HideAsk = nf138HideAsk;
try{ NF45_AFTER.push(() => setTimeout(() => { try{ nf138HideBar(); }catch(e){} }, 300)); }catch(e){}
setInterval(() => { try{ nf138HideBar(); }catch(e){} }, 1500);

/* ---------- 3. Your plan beside the Nifti logo ---------- */
function nf138Plan(){
  const brand = document.querySelector('#view-app .sidebar .brand'); if(!brand) return;
  let s = {}; try{ s = nf26PlanNow() || {}; }catch(e){}
  const k = s.plan === 'business' ? 'business' : s.plan === 'pro' ? 'pro' : 'free';
  const label = k === 'business' ? 'Business' : k === 'pro' ? 'Pro' : 'Free';
  let b = brand.querySelector('.nf138-plan');
  if(!b){ b = document.createElement('button'); b.type = 'button'; b.className = 'nf138-plan'; b.title = 'Your plan. Tap to see plans and pricing.'; b.onclick = e => { e.preventDefault(); e.stopPropagation(); try{ nf26OpenPlans(); }catch(x){} }; brand.appendChild(b); }
  if(b.textContent !== label){ b.textContent = label; }
  if(b.dataset.k !== k){ b.dataset.k = k; b.setAttribute('aria-label', 'Your plan: ' + label); }
}
try{ NF45_AFTER.push(nf138Plan); }catch(e){}
setInterval(() => { try{ nf138Plan(); }catch(e){} }, 2000);

/* ---------- 4. Returns & credits: "Why they came back" is a plain count list ---------- */
function nf138Returns(){
  const box = document.querySelector('#page-returns .nf93-two > .nf93-big:first-child'); if(!box || box.classList.contains('nf138-plain')) return;
  box.classList.add('nf138-plain');
}
try{ NF45_AFTER.push(() => setTimeout(() => { try{ nf138Returns(); }catch(e){} }, 80)); }catch(e){}
setInterval(() => { try{ nf138Returns(); }catch(e){} }, 1500);
