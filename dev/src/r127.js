/* ================= Round 127 ================= */
const NF127_OLD = {mc: typeof nf126MoneyCard === 'function' ? nf126MoneyCard : null, hc: typeof nf126HomeCard === 'function' ? nf126HomeCard : null};
const nf127E = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const nf127P = n => (Number(n) < 0 ? '−' : '') + '₱' + Math.round(Math.abs(Number(n) || 0)).toLocaleString('en-US');

/* ---------- 1. Features page plans = the Pricing page plans, exactly ----------
   The cards are copied from Pricing with every computed style. Pricing is laid out off screen first, so its
   "same header height" rule has run, and the old Features cards never flash while the copy is made. */
function nf127Offscreen(fn){
  const v = document.getElementById('view-pricing'); if(!v || !v.classList.contains('hidden')) return fn();
  const st = v.getAttribute('style'); v.classList.remove('hidden');
  v.style.cssText = (st || '') + ';position:absolute!important;left:-30000px!important;top:0!important;width:' + document.documentElement.clientWidth + 'px!important;opacity:0!important;pointer-events:none!important;display:block!important';
  try{ try{ nf117PlanEven(); }catch(e){} try{ v.querySelectorAll('.nf119-win b').forEach(x => nf121Fit(x, 12.5)); }catch(e){} return fn(); }
  finally{ v.classList.add('hidden'); if(st == null) v.removeAttribute('style'); else v.setAttribute('style', st); }
}
try{ const _ps = nf124PlanStyle; nf124PlanStyle = function(force){ return nf127Offscreen(() => { const r = _ps.call(this, true);
    try{ const src = document.querySelector('#view-pricing .nf26-pls'), cl = document.querySelector('#view-index .nf122-pz .nf26-pls.nf122-clone'); if(src && cl){ const w = src.getBoundingClientRect().width; if(w > 200) cl.style.setProperty('max-width', Math.round(w) + 'px', 'important'); } }catch(e){} return r; }); }; window.nf124PlanStyle = nf124PlanStyle; }catch(e){}
(function(){ try{ document.body.classList.add('nf127-plwait'); }catch(e){} let n = 0;
  const tick = () => { n++; try{ nf122Plans(); }catch(e){} const ok = document.querySelector('#view-index .nf122-pz .nf26-pls.nf122-clone[data-n124]');
    if(ok || n > 60){ document.body.classList.remove('nf127-plwait'); if(!ok){ const old = document.querySelector('#view-index .nf26-pls.nf122-old'); if(old) old.hidden = false; } return; } setTimeout(tick, 300); };
  setTimeout(tick, 200); })();
try{ const _n127 = navigate; navigate = function(p){ const r = _n127.apply(this, arguments); if(p === 'index' || p === 'features' || p === 'landing') setTimeout(() => { try{ nf122Plans(); nf124PlanStyle(true); }catch(e){} }, 120); return r; }; window.navigate = navigate; }catch(e){}

/* ---------- 2. Free records. Pro thinks and chases. (plan cards, everywhere) ---------- */
try{ NF119_PLAN.free = ['For one shop, day to day.', 'Records everything, free forever']; NF119_PLAN.pro = ['For owners who want control.', 'Thinks and chases for you'];
  if(typeof nf120Plans === 'function') [300, 1500, 4000].forEach(t => setTimeout(() => { try{ nf120Plans(); }catch(e){} }, t)); }catch(e){}

/* ---------- 3. The coach banner: the most visible card on Money and Home ---------- */
function nf127CoachBanner(where){
  const real = nf126Real(), pro = !real || nf126Pro(), C = NF126.C;
  if(pro && C){ const done = C.top.filter(x => nf126St(x.key) === 'done').length, sum = C.top.reduce((a, x) => a + x.worth, 0);
    return `<div class="nf127-cb" data-w="${where}"><span class="ring" style="--p:${C.top.length ? Math.round(done / C.top.length * 100) : 0}">${done}/${C.top.length || 0}</span>
      <div class="tx"><span class="k">Profit coach</span><b>${C.top.length ? `${C.top.length} money moves ready: about <em>+${nf127P(sum)} a month</em>` : 'No big leaks this month'}</b><span>${C.top.length ? (done ? `${done} done. ${C.top.length - done ? 'Keep going.' : 'All done, nice work.'}` : `Out of every ₱100 you sold, you kept ${C.K.keep == null ? '—' : nf127P(C.K.keep)}. Here's how to keep more.`) : 'Your prices, stock and collections look healthy.'}</span></div>
      <button type="button" class="go" onclick="nf126Go('coach')">${done && done === C.top.length ? 'See my coach' : 'Open my moves'} →</button></div>`; }
  if(pro) return `<div class="nf127-cb" data-w="${where}"><span class="ring ic">${nf126Ic(NF126I.coach, 28)}</span><div class="tx"><span class="k">Profit coach</span><b>Where your profit leaks, and how to fix it</b><span>Your moves this month, worked out from your own sales, costs and stock.</span></div><button type="button" class="go" onclick="nf126Go('coach')">Open my coach →</button></div>`;
  const t = NF126.teaser || {}, f = Number(t.found) || 0, n = (t.cats || []).length;
  return `<div class="nf127-cb" data-w="${where}"><span class="ring ic">${nf126Ic(NF126I.coach, 28)}</span><div class="tx"><span class="k">Profit coach · Pro</span><b>${t.has_data && f >= 100 ? `We found about <em>${nf127P(f)}</em> leaking this month` : t.has_data && n ? `We found ${n} place${n === 1 ? '' : 's'} where profit leaks` : 'See how much of every sale you keep'}</b><span>${t.has_data ? 'See where it goes. Pro shows which items and customers, and how to fix each one.' : 'Record sales and costs for two weeks, and the coach shows what leaks.'}</span></div><button type="button" class="go" onclick="nf126Go('coach')">See what it found →</button></div>`;
}
async function nf127EnsureCoachData(){ if(NF126.C || NF126.loading) return; if(nf126Real() && !nf126Pro()){ if(!NF126.teaser && !NF126._tq){ NF126._tq = true; try{ const {data} = await sb.rpc('my_profit_teaser'); NF126.teaser = data || {}; }catch(e){ NF126.teaser = {}; } } return; } await nf126Load(); }
function nf127PlaceBanner(pgSel, where){
  const pg = document.querySelector(pgSel); if(!pg || !nf126Admin()) return; pg.querySelectorAll(`:scope > .nf127-cb[data-w="${where}"]`).forEach(x => { if(where === 'home') x.remove(); }); const old = pg.querySelector(`.nf127-cb[data-w="${where}"]`);
  const html = nf127CoachBanner(where); if(old){ const a = nf127Anchor(pg, where); if(a && a !== old && old.previousElementSibling !== a) a.insertAdjacentElement('afterend', old);
    if(old._h !== html){ const t = document.createElement('div'); t.innerHTML = html; const n = t.firstElementChild; n._h = html; old.replaceWith(n); } return; }
  const anchor = nf127Anchor(pg, where); if(anchor){ anchor.insertAdjacentHTML('afterend', html); const n = anchor.nextElementSibling; if(n) n._h = html; }
}
// Home's content lives inside #mhHome: go after the greeting and the Getting started card, never at the bottom
function nf127Anchor(pg, where){ if(where === 'home'){ const mh = pg.querySelector('#mhHome') || pg; const gs = mh.querySelector(':scope > #nf82StartW'); return (gs && gs.offsetHeight ? gs : null) || mh.querySelector(':scope > .page-head, :scope > .hero') || mh.firstElementChild; }
  return pg.querySelector(':scope > .page-head') || pg.firstElementChild; }
nf126MoneyCard = function(){ try{ const pg = document.querySelector('#page-money.active'); if(!pg) return; pg.querySelectorAll('.nf126-ckc, .nf125-ckc').forEach(x => x.remove()); nf127PlaceBanner('#page-money.active', 'money'); nf127EnsureCoachData().then(() => nf127PlaceBanner('#page-money.active', 'money')); }catch(e){} };
window.nf126MoneyCard = nf126MoneyCard;
function nf127HomeBanner(){ try{ if(!document.querySelector('#page-dashboard.active')) return; nf127PlaceBanner('#page-dashboard.active', 'home'); nf127EnsureCoachData().then(() => nf127PlaceBanner('#page-dashboard.active', 'home')); }catch(e){} }
try{ NF45_AFTER.push(nf127HomeBanner); (window.NF_TIDY = window.NF_TIDY || []).push(nf127HomeBanner); }catch(e){}
// marking a move done updates the banners too
try{ const _mk = nf126Mark; nf126Mark = async function(){ const r = await _mk.apply(this, arguments); try{ document.querySelectorAll('.nf127-cb').forEach(b => { const w = b.dataset.w, h = nf127CoachBanner(w); if(b._h === h) return; const t = document.createElement('div'); t.innerHTML = h; const n = t.firstElementChild; n._h = h; b.replaceWith(n); }); }catch(e){} return r; }; window.nf126Mark = nf126Mark; }catch(e){}
// "Alert me sooner" opens the settings tab instead of another popup
nf126Alerts = function(){ try{ slClose('nf126Pop'); }catch(e){} NF126.tab = 'setup'; if(document.querySelector('#page-coach.active')) nf126Tab('setup'); else nf126Go('coach'); }; window.nf126Alerts = nf126Alerts;

/* ---------- 4. Credit limits and the who-pays-late list are Pro ---------- */
function nf127ProGate(feat, what){ if(!nf126Real()) return true; let ok = true; try{ ok = hasFeature(feat); }catch(e){} if(ok) return true;
  nf45Pop('nf127Gate', `${what} come${/s$/.test(what) ? '' : 's'} with Pro`, `<div class="nf127-gt"><p>Free keeps recording every sale, utang and order. <b>Pro thinks and chases for you:</b> utang limits that warn whoever is selling, a who-to-chase list that gets firmer by itself, and the profit coach.</p></div>`,
    `<button type="button" class="nf127-btn s" onclick="slClose('nf127Gate')">Not now</button><button type="button" class="nf127-btn p" onclick="slClose('nf127Gate'); nf26OpenPlans('pro')">See Pro · ₱990 a month</button>`); return false; }
try{ const _sl = nf82SaveLimit; nf82SaveLimit = async function(name, val){ if(!nf127ProGate('credit_limits', 'Utang limits')) return; return _sl.apply(this, arguments); }; window.nf82SaveLimit = nf82SaveLimit; }catch(e){}
try{ const _lm = nf126Limits; nf126Limits = function(){ if(!nf127ProGate('credit_limits', 'Utang limits')) return; return _lm.apply(this, arguments); }; window.nf126Limits = nf126Limits; }catch(e){}
try{ const _ch = nf126Chase; nf126Chase = function(){ if(!nf127ProGate('chase_ladder', 'The who-to-chase list')) return; return _ch.apply(this, arguments); }; window.nf126Chase = nf126Chase; }catch(e){}
try{ if(typeof colOpenCreditTerms === 'function'){ const _ct = colOpenCreditTerms; colOpenCreditTerms = function(){ if(!nf127ProGate('credit_limits', 'Credit limits')) return; return _ct.apply(this, arguments); }; window.colOpenCreditTerms = colOpenCreditTerms; } }catch(e){}

/* ---------- 5. A full Pro month after the beta ---------- */
function nf127Trial(){ try{ const i = (typeof myPlanInfo !== 'undefined' && myPlanInfo) || {}; return i.in_trial ? i : null; }catch(e){ return null; } }
try{ const _pc = nf125PlanCardHtml; nf125PlanCardHtml = function(){ const t = nf127Trial(); if(!t) return _pc.apply(this, arguments);
    const d = Math.max(0, Number(t.trial_days_left) || 0);
    return `<div class="nf125-pc"><div class="hd"><span class="pill y">Pro month</span><b>Pro is on, free, for ${d} more day${d === 1 ? '' : 's'}</b></div><p>Until ${nf125Day(t.trial_until)} you have the profit coach, alerts, the who-to-chase list and the Monday summary. After that you're on Free: your records all stay, and Pro pages turn read-only.</p>
      <div class="bt"><button type="button" class="btn btn-primary" onclick="nf26OpenPlans('pro')">Keep Pro · ₱990 a month</button><button type="button" class="btn btn-outline" onclick="nf126Go('coach')">See what Pro found</button></div></div>`; }; window.nf125PlanCardHtml = nf125PlanCardHtml; }catch(e){}
function nf127TrialBar(){ try{ const t = nf127Trial(); const old = document.getElementById('nf127Tr'); const pg = document.querySelector('#page-dashboard.active');
    if(!t || !pg || !nf126Admin()){ if(old && !t) old.remove(); return; } const d = Math.max(0, Number(t.trial_days_left) || 0); if(old && old.dataset.d === String(d)) return;
    const key = 'nf127tr:' + APP_TODAY; try{ if(localStorage.getItem(key)) return; }catch(e){}
    const html = `<div class="nf127-tr" id="nf127Tr" data-d="${d}"><span class="ring">${d}<br><small>days</small></span><div class="tx"><b>${d <= 7 ? `Your free Pro month ends in ${d} day${d === 1 ? '' : 's'}` : 'You have Pro free for a month'}</b><span>${d <= 7 ? 'Keep the coach, alerts and chase list for ₱990 a month. Your records stay either way.' : 'The profit coach, alerts, the who-to-chase list and the Monday summary are all on. Try them.'}</span></div><button type="button" class="nf127-btn p" onclick="${d <= 7 ? "nf26OpenPlans('pro')" : "nf126Go('coach')"}">${d <= 7 ? 'Keep Pro' : 'Open my coach'}</button><button type="button" class="nf127-btn g" onclick="try{localStorage.setItem('${key}','1')}catch(e){} this.parentElement.remove()">Hide today</button></div>`;
    if(old) old.remove(); const anchor = pg.querySelector('.nf127-cb[data-w="home"]') || nf127Anchor(pg, 'home'); if(anchor) anchor.insertAdjacentHTML('afterend', html); }catch(e){} }
try{ NF45_AFTER.push(nf127TrialBar); }catch(e){}

/* ---------- 6. Coaching extra: Pro has the coach, so the extra is now a person ---------- */
try{ if(typeof NF123_EX === 'object' && NF123_EX.check){ Object.assign(NF123_EX.check, {t: 'A coach call', p: 'The profit coach tells you what to fix. On a coach call, a Nifti coach goes through your moves with you and your team, agrees who does what, and sends you a written plan.',
  li: ['45 minutes on a video or phone call', 'Your moves, explained on your own numbers', 'Prices, staff and suppliers: who does what by when', 'A one-page written plan after the call', 'Book one when you want one. No monthly fee'], foot: 'Most useful right after your monthly coach email arrives.', price: '₱1,500', per: 'per call'}); } }catch(e){}
try{ document.querySelectorAll('.f6-extras').forEach(x => { x.dataset.n122 = ''; x.dataset.n123 = ''; }); setTimeout(() => { try{ if(typeof nf123Extras === 'function') nf123Extras(); else if(typeof nf122Extras === 'function') nf122Extras(); }catch(e){} }, 600); }catch(e){}

nf126HomeCard = function(){ try{ const pg = document.querySelector('#page-dashboard.active'); if(!pg || !nf126Admin()) return; pg.querySelectorAll(':scope > .nf126-hc').forEach(x => x.remove());
  const day = new Date(APP_TODAY + 'T00:00:00').getDay(), old = pg.querySelector('.nf126-hc'); if(day !== 1 && day !== 2){ if(old) old.remove(); return; } if(old) return;
  let pro = true; try{ pro = !nf126Real() || hasFeature('weekly_owner'); }catch(e){} if(!pro) return; try{ if(localStorage.getItem('nf127wk:' + APP_TODAY)) return; }catch(e){}
  const anchor = pg.querySelector('.nf127-cb[data-w="home"]') || nf127Anchor(pg, 'home'); if(!anchor) return;
  anchor.insertAdjacentHTML('afterend', `<div class="nf126-hc"><span class="ic">${nf126Ic(NF126I.calendar, 20)}</span><div class="tx"><b>Your week in one screen</b><span>Last week's sales, what you kept, and what to do this week.</span></div><button type="button" class="btn btn-primary" onclick="nf126Week()">See last week</button><button type="button" class="x" aria-label="Hide for today" onclick="try{localStorage.setItem('nf127wk:${APP_TODAY}','1')}catch(e){} this.parentElement.remove()">✕</button></div>`); }catch(e){} };
window.nf126HomeCard = nf126HomeCard;

// the hook lists still hold the old card functions; swap in the new ones
(function(){ [window.NF45_AFTER || (typeof NF45_AFTER !== 'undefined' ? NF45_AFTER : null), window.NF_TIDY].forEach(a => { if(!Array.isArray(a)) return; a.forEach((f, i) => { if(f && f === NF127_OLD.mc) a[i] = () => nf126MoneyCard(); if(f && f === NF127_OLD.hc) a[i] = () => nf126HomeCard(); }); }); })();
// the copied Features cards keep the Pricing font sizes; the auto-fit only runs on the originals
try{ const _fit = nf121Fit; nf121Fit = function(el){ if(el && el.closest && el.closest('.nf122-clone')) return; return _fit.apply(this, arguments); }; window.nf121Fit = nf121Fit; }catch(e){}

/* ---------- "Email me this": the same newsletter the 1st-of-month email uses ---------- */
nf126Email = async function(){
  const C = NF126.C; if(!C) return;
  if(!nf126Real()){ showToast('In your own account, this sends this month\'s coach email to your login email. (Demo)', 'success'); return; }
  const b = document.querySelector('.nf127-mail'); const t = b ? b.innerHTML : ''; if(b){ b.disabled = true; b.textContent = 'Sending…'; }
  try{ const {data, error} = await sb.functions.invoke('coach-mail', {body: {mode: 'self'}}); if(error) throw error; if(data && data.error) throw new Error(data.error); showToast(`Sent to ${data && data.to ? data.to : 'your email'}. Check your inbox.`, 'success'); }
  catch(e){ let msg = e.message || String(e); try{ if(e.context && e.context.json){ const j = await e.context.json(); if(j && j.error) msg = j.error; } }catch(er){} showToast("Couldn't email it: " + msg, 'error'); }
  if(b){ b.disabled = false; b.innerHTML = t; }
};
window.nf126Email = nf126Email;
