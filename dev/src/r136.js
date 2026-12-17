/* ===== Round 136: a real shop starts at zero, everywhere =====
   Found by replaying a real visitor's history (dev/tests/regression.cjs "returning visitor"): someone who tried the sample
   shop and then signed in still saw sample money in their own shop (Money ₱164,878 sales, Payroll ₱15,650, Expenses
   ₱16,550, Home ₱16,360) because:
   a) payroll, the books, deposits, bank matches, routes, credits, reminders… were loaded as samples for the website preview
      and marked "loaded", so the shop's own (empty) records were never fetched;
   b) an older version had saved sample customers, sales, team activity and notifications into the shop's browser storage.
   nf136Reset() runs once, the moment a real shop is known (inside nf135Purge), and removes every sample source. */

const NF136_CACHES = ['priceChangesCache', 'creditMemosCache', 'leadsCache', 'taxFormsCache', 'shareLinksCache', 'routesCache', 'incomingPricesCache', 'depositsCache', 'reorderDueCache', 'remLogCache', 'promisesCache', 'nudgesCache', 'capsCache', 'bankMatchesCache', 'shopOrdersCache', 'wkCache', 'storeStatsCache', 'payToDetailsCache'];
const NF136_SAMPLE_ID = /^(nf-(task|chat|act|rt|cm|pc|po|st)-[\w-]+|n[1-3]|cust[1-3]|sale[1-3])$/;
function nf136IsSample(x){ return !!(x && typeof x === 'object' && x.id != null && NF136_SAMPLE_ID.test(String(x.id))); }
function nf136Reset(){
  // payroll and the books (ledger) fetch the shop's own records next time they are opened
  try{ if(typeof PR !== 'undefined'){ PR.runs = []; PR.lines = []; PR.loaded = false; } }catch(e){}
  try{ if(typeof LG !== 'undefined'){ LG.accounts = []; LG.entries = []; LG.lines = []; LG.periods = []; LG.loaded = false; LG.loading = null; LG.at = 0; LG.demo = false; } }catch(e){}
  // every list that a page keeps after its first load
  NF136_CACHES.forEach(n => { try{ (0, eval)(n + ' = null'); }catch(e){} try{ if(n in window) window[n] = null; }catch(e){} });
  // sample stores the preview hung on window (_demoDeposits, _demoBank, _demoStore, …)
  try{ Object.keys(window).filter(k => /^_demo|^_nf\w*Seeded$/.test(k)).forEach(k => { try{ delete window[k]; }catch(e){ window[k] = undefined; } }); }catch(e){}
  // local-only lists: a real shop keeps its customers and sales on the server, never in these
  ['downstreamSales', 'downstreamCustomers'].forEach(n => { try{ (0, eval)(n + ' = []'); }catch(e){} });
  // lists a real shop does use: keep its own entries, drop the sample ones (they carry sample ids)
  ['teamActivityLog', 'notificationsData', 'teamTasks', 'teamChatMessages', 'supportMessages', 'teamHandoffs'].forEach(n => {
    try{ const a = (0, eval)(n); if(Array.isArray(a) && a.some(nf136IsSample)) (0, eval)(n + ' = ' + n + '.filter(x => !nf136IsSample(x))'); }catch(e){} });
  try{ if(typeof renderNotifications === 'function') renderNotifications(); }catch(e){}
  // Home's to-do memory ("Finished today") remembered sample to-dos shown before this fix: cleared once per shop
  try{ const id = myBusiness && myBusiness.id, flag = 'nf136-clean:' + id;
    if(id && !localStorage.getItem(flag)){ Object.keys(localStorage).filter(k => /^nifti-(seen|wtd-[a-z]+):/.test(k) && k.indexOf(':' + id + ':') > 0).forEach(k => localStorage.removeItem(k)); localStorage.setItem(flag, '1'); } }catch(e){}
  // the cleaned lists are what gets saved for this shop from now on
  try{ if(typeof scheduleNiftiSave === 'function') scheduleNiftiSave(); }catch(e){}
}
(function(){ if(typeof nf135Purge !== 'function') return; const p = nf135Purge;
  nf135Purge = function(){ const r = p.apply(this, arguments); try{ nf136Reset(); }catch(e){ console.warn('nf136', e); } return r; };
  window.nf135Purge = nf135Purge; })();
// payroll / books opened before a real shop finished loading would mark samples as "loaded": never for a signed-in visitor
(function(){ if(typeof prLoad !== 'function') return; const pl = prLoad;
  prLoad = async function(force){ if(typeof myBusiness !== 'undefined' && !myBusiness && nf135Signed() && !NF135.demoTab){ PR.runs = []; PR.lines = []; return; } return pl.apply(this, arguments); };
  window.prLoad = prLoad; })();

/* ---------- 2. A brand-new real shop: no made-up to-dos, no made-up cash ---------- */
function nf136Real(){ try{ return !!myBusiness && !NF135.demoTab; }catch(e){ return false; } }
// has this shop recorded anything at all yet? (sales, costs, counts, stock, orders, items, chats)
function nf136HasData(){
  try{
    if(typeof BK !== 'undefined' && (BK.sales.length || BK.expenses.length || BK.counts.length || BK.moves.length)) return true;
    if(typeof purchaseOrders !== 'undefined' && purchaseOrders.length) return true;
    if(typeof inventoryData !== 'undefined' && inventoryData.length) return true;
    if(typeof supplyData !== 'undefined' && supplyData.length) return true;
    if(typeof getConversations === 'function' && getConversations().length) return true;
  }catch(e){}
  return false;
}
window.nf136HasData = nf136HasData;
// Today's list: "count the cash and close the day" and "grow your best customer" mean nothing before the first sale
(function(){ if(typeof nf99Items !== 'function') return; const it = nf99Items;
  nf99Items = function(){ const r = it.apply(this, arguments); return (nf136Real() && !nf136HasData()) ? [] : r; };
  window.nf99Items = nf99Items; })();
// starting cash in the drawer: ₱0 until the owner sets it (the ₱1,000 default is only for the sample shop)
(function(){ if(typeof bkSettings !== 'function') return; const bs = bkSettings;
  bkSettings = function(){ const s = bs.apply(this, arguments); try{ if(nf136Real()){ const own = (myBusiness && myBusiness.books_settings) || {}; if(own.change_fund == null || own.change_fund === '') s.change_fund = 0; } }catch(e){} return s; };
  window.bkSettings = bkSettings; })();
// Profit coach before the first sale: say so plainly instead of "your prices look healthy"
function nf136NoSales(){ try{ const C = NF126.C; return nf136Real() && (!C || !C.K || !(Number(C.K.sales) > 0)); }catch(e){ return false; } }
(function(){ if(typeof nf127CoachBanner !== 'function') return; const cb = nf127CoachBanner;
  nf127CoachBanner = function(where){ if(nf136NoSales() && NF126.C) return `<div class="nf127-cb" data-w="${where}"><span class="ring ic">${nf126Ic(NF126I.coach, 28)}</span><div class="tx"><span class="k">Profit coach</span><b>Your first money moves come after your first sales</b><span>The coach reads your own sales, costs and stock. Record a few days of sales and it shows where profit leaks.</span></div><button type="button" class="go" onclick="nf126Go('coach')">Open my coach →</button></div>`; return cb.apply(this, arguments); };
  window.nf127CoachBanner = nf127CoachBanner; })();
(function(){ if(typeof nf126Render !== 'function') return; const rr = nf126Render;
  nf126Render = async function(){ const r = await rr.apply(this, arguments);
    try{ if(nf136NoSales()){ document.querySelectorAll('#page-coach .nf126-empty').forEach(e => { e.innerHTML = '<b>Nothing to check yet.</b><span>Record your sales and costs for a few days. Your money moves show up here by themselves.</span>'; }); } }catch(e){}
    return r; };
  window.nf126Render = nf126Render; })();

/* ---------- 3. Menu: the founder's dashboard is a special item under Others; empty groups don't show ---------- */
const NF136_SHIELD = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></svg>';
function nf136Menu(){
  const sb = document.querySelector('#view-app .sidebar'); if(!sb) return;
  // a group whose pages are all hidden from the menu shows no heading (it used to show an empty "Taxes & Checks")
  sb.querySelectorAll('.nf20-g').forEach(g => {
    const items = [...g.querySelectorAll('.nav-item')];
    if(!items.length) return;
    const any = items.some(n => !n.hidden && !n.classList.contains('nf18-off') && !n.classList.contains('nf47-hid') && n.dataset.page !== 'admin' && getComputedStyle(n).display !== 'none');
    if(g.classList.contains('nf136-empty') === any) g.classList.toggle('nf136-empty', !any);
  });
  // the founder's own dashboard: one special button at the top of Others, never inside the shop menu
  const foot = document.getElementById('nf26Foot'); if(!foot) return;
  let b = document.getElementById('nf136Founder');
  if(!b){ b = document.createElement('button'); b.type = 'button'; b.id = 'nf136Founder'; b.className = 'nf26-help nf136-fd'; b.setAttribute('onclick', "location.href='founder.html'"); b.innerHTML = NF136_SHIELD + '<span><b>Founder dashboard</b></span><span class="nf136-tag">Only you</span>'; }
  const head = foot.querySelector('.nf90-oth');
  if(head && b.previousElementSibling !== head) head.after(b); else if(!head && b.parentElement !== foot) foot.prepend(b);
}
window.nf136Menu = nf136Menu;
try{ NF45_AFTER.push(nf136Menu); }catch(e){}
(function(){ const nv = window.navigate; if(typeof nv !== 'function') return;
  const w = function(){ const r = nv.apply(this, arguments); try{ (window.NF43P && NF43P.rt || setTimeout)(nf136Menu, 0); }catch(e){} return r; };
  w._nf7 = nv._nf7; window.navigate = w; try{ navigate = w; }catch(e){} })();

/* ---------- 4. Returns & credits header: same tile style as every other page ---------- */
const NF136_RI = {
  wait: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
  used: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>',
  swap: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17 3l4 4-4 4"/><path d="M3 11V9a2 2 0 0 1 2-2h16"/><path d="M7 21l-4-4 4-4"/><path d="M21 13v2a2 2 0 0 1-2 2H3"/></svg>'};
function nf136Returns(){
  const pg = document.getElementById('page-returns'); if(!pg || !pg.classList.contains('active')) return;
  pg.querySelectorAll('.nf93-t3 .t').forEach((t, i) => {
    if(t.querySelector(':scope > .nf136-ri')) return;
    const k = ['wait', 'used', 'swap'][i] || 'wait';
    t.classList.add('nf136-rt', 'nf136-' + k); t.style.background = '';
    t.insertAdjacentHTML('afterbegin', `<i class="nf136-ri" aria-hidden="true">${NF136_RI[k]}</i>`);
  });
  const st = pg.querySelector(':scope > .nf-steps');
  if(st && !st.classList.contains('nf136-steps')){ st.classList.add('nf136-steps'); st.insertAdjacentHTML('afterbegin', '<b class="nf136-sl">How credits work</b>'); }
}
try{ NF45_AFTER.push(nf136Returns); }catch(e){}
