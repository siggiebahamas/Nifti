/* ================= Round 111 ================= */
const nf111E = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const nf111P = n => (Number(n) < -0.5 ? '−' : '') + '₱' + Math.round(Math.abs(Number(n) || 0)).toLocaleString('en-PH');
const nf111Ic = (p, s) => `<svg viewBox="0 0 24 24" width="${s || 20}" height="${s || 20}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const NF111I = {
  cash: '<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/><path d="M6 12h.01M18 12h.01"/>',
  cust: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M17 8v6M14 11h6"/>',
  stock: '<path d="M21 8 12 3 3 8v8l9 5 9-5z"/><path d="m3 8 9 5 9-5M12 13v8"/>',
  bill: '<path d="M6 2h12v20l-3-2-3 2-3-2-3 2z"/><path d="M9 7h6M9 11h6M9 15h4"/>',
  tax: '<path d="M4 21V5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v16"/><path d="m9 15 6-6M9.5 9.5h.01M14.5 14.5h.01"/>',
  team: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><circle cx="17.5" cy="9" r="2.5"/><path d="M16 14.5a5 5 0 0 1 6 5"/>',
  card: '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/>',
  up: '<path d="m6 15 6-6 6 6"/>', down: '<path d="m6 9 6 6 6-6"/>'
};

/* ---------- 1. Have & Owe: what you have now against what you still have to pay ----------
   Replaces the Monthly Summary tabs. "Have" is only real money and goods: cash in the drawer, GCash/Maya and bank, money
   customers owe you, and stock on the shelves. "Owe" is everything you still have to pay: supplier bills, other unpaid bills,
   VAT for the BIR (VAT collected minus VAT paid), and staff contributions. Compare with yesterday, last week or last month;
   a 30-day trend; tap any line to see where the number comes from. The accountant's full books stay one link away. */
const NF111 = {cmp: 'day', open: ''};
function nf111Snap(d){
  const s = lgSums(null, d), b = c => lgR(lgBal(s, c));
  const cash = {drawer: b('1000'), ewallet: b('1010'), bank: b('1020')}, cashT = cash.drawer + cash.ewallet + cash.bank;
  const vatOut = b('2100'), vatIn = b('1400'), vat = Math.max(0, lgR(vatOut - vatIn));
  const have = {cash: cashT, cust: b('1100'), stock: b('1200')};
  const owe = {sup: b('2000'), bills: b('2050'), card: b('2060'), vat, team: lgR(b('2300') + b('2310'))};
  const tH = lgR(have.cash + have.cust + have.stock), tO = lgR(Object.values(owe).reduce((a, x) => a + x, 0));
  return {d, cash, have, owe, tH, tO, net: lgR(tH - tO), vatOut, vatIn};
}
function nf111CmpDate(){ return addDaysIso(APP_TODAY, NF111.cmp === 'week' ? -7 : NF111.cmp === 'month' ? -30 : -1); }
function nf111CmpLabel(){ return NF111.cmp === 'week' ? 'last week' : NF111.cmp === 'month' ? 'last month' : 'yesterday'; }
function nf111Chg(now, was, goodUp){ const d = Math.round(now - was); if(Math.abs(d) < 1) return '<span class="chg same">Same</span>';
  const good = goodUp ? d > 0 : d < 0; return `<span class="chg ${good ? 'good' : 'bad'}">${nf111Ic(d > 0 ? NF111I.up : NF111I.down, 14)}${nf111P(Math.abs(d))}</span>`; }
function nf111Trend(){
  const pts = []; for(let i = 29; i >= 0; i--){ try{ const s = nf111Snap(addDaysIso(APP_TODAY, -i)); pts.push(s); }catch(e){} }
  if(pts.length < 2) return '';
  const W = 640, H = 170, P = 8, vals = pts.flatMap(p => [p.tH, p.tO]), mx = Math.max(...vals, 1), mn = Math.min(0, ...vals);
  const x = i => P + i * (W - 2 * P) / (pts.length - 1), y = v => H - P - (v - mn) / (mx - mn || 1) * (H - 2 * P);
  const line = k => pts.map((p, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(p[k]).toFixed(1)}`).join(' ');
  const area = k => `${line(k)} L${x(pts.length - 1).toFixed(1)},${H - P} L${x(0).toFixed(1)},${H - P} Z`;
  const first = pts[0], last = pts[pts.length - 1];
  const day = d => new Date(d + 'T00:00:00').toLocaleDateString('en-PH', {month: 'short', day: 'numeric'});
  return `<section class="nf111-card nf111-trend"><div class="th"><h3>Last 30 days</h3><span class="lg"><i class="g"></i>You have<i class="r"></i>You owe</span></div>
    <svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="What you have and owe over the last 30 days">
      <defs><linearGradient id="nf111gG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#16A34A" stop-opacity=".22"/><stop offset="1" stop-color="#16A34A" stop-opacity="0"/></linearGradient>
        <linearGradient id="nf111gR" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F87171" stop-opacity=".2"/><stop offset="1" stop-color="#F87171" stop-opacity="0"/></linearGradient></defs>
      <path d="${area('tH')}" fill="url(#nf111gG)"/><path d="${area('tO')}" fill="url(#nf111gR)"/>
      <path d="${line('tH')}" fill="none" stroke="#16A34A" stroke-width="3" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>
      <path d="${line('tO')}" fill="none" stroke="#F87171" stroke-width="3" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>
      ${pts.map((p, i) => `<g><title>${day(p.d)}: you have ${nf111P(p.tH)}, you owe ${nf111P(p.tO)}</title><rect x="${(x(i) - (W / pts.length) / 2).toFixed(1)}" y="0" width="${(W / pts.length).toFixed(1)}" height="${H}" fill="transparent"/></g>`).join('')}
    </svg>
    <div class="tx"><span>${nf111E(day(first.d))}</span><span>Today</span></div>
    <p class="say">${last.net >= first.net ? `What's yours grew by <b class="good">${nf111P(last.net - first.net)}</b> in 30 days.` : `What's yours went down by <b class="bad">${nf111P(first.net - last.net)}</b> in 30 days.`}</p></section>`;
}
function nf111Detail(k, now){
  const row = (a, b) => `<div class="dr"><span>${a}</span><b>${b}</b></div>`;
  if(k === 'cash') return row('Cash in the drawer', nf111P(now.cash.drawer)) + row('GCash & Maya', nf111P(now.cash.ewallet)) + row('Bank', nf111P(now.cash.bank));
  if(k === 'cust'){ let r = []; try{ r = nf83Rows().slice().sort((a, b) => b.total - a.total); }catch(e){}
    return (r.slice(0, 5).map(g => row(nf111E(g.name), nf111P(g.total))).join('') || row('Nobody owes you', '₱0')) + `<button type="button" class="go" onclick="go('collections')">See everyone in Payments ›</button>`; }
  if(k === 'stock'){ const inv = (typeof inventoryData !== 'undefined' ? inventoryData : []).map(i => ({n: i.name, v: Math.max(0, Number(i.onHand) || 0) * (Number(i.unitCost) || 0), q: Number(i.onHand) || 0})).filter(i => i.v > 0).sort((a, b) => b.v - a.v);
    return inv.slice(0, 5).map(i => row(`${nf111E(i.n)} <small>${i.q.toLocaleString('en-PH')} on hand</small>`, nf111P(i.v))).join('') + `<p class="nt">Valued at what you paid for it.</p><button type="button" class="go" onclick="go('inventory')">See Stock Levels ›</button>`; }
  if(k === 'sup'){ let r = []; try{ r = unpaidInvoicesFor('buyer'); }catch(e){} const by = {}; r.forEach(x => { by[x.po.supplierName] = (by[x.po.supplierName] || 0) + x.balance; });
    return (Object.entries(by).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([n, v]) => row(nf111E(n), nf111P(v))).join('') || row('No unpaid supplier bills', '₱0')) + `<button type="button" class="go" onclick="go('collections')">Pay in Payments ›</button>`; }
  if(k === 'vat') return row('VAT you collected from customers', nf111P(now.vatOut)) + row('− VAT you paid on purchases', nf111P(now.vatIn)) + `<div class="dr tot"><span>To pay the BIR</span><b>${nf111P(now.owe.vat)}</b></div>`;
  if(k === 'team') return row('Taken from staff pay, waiting to be sent', nf111P(now.owe.team)) + `<button type="button" class="go" onclick="go('payroll')">Open Payroll ›</button>`;
  if(k === 'bills') return row('Bills you recorded but have not paid', nf111P(now.owe.bills)) + `<button type="button" class="go" onclick="go('expenses')">Open Expenses ›</button>`;
  if(k === 'card') return row('Spent on the credit card, not paid yet', nf111P(now.owe.card));
  return '';
}
function nf111Html(){
  const now = nf111Snap(APP_TODAY), was = nf111Snap(nf111CmpDate()), lab = nf111CmpLabel();
  const H = [['cash', 'Cash you have', 'Drawer, GCash, Maya and bank', NF111I.cash, now.have.cash, was.have.cash],
    ['cust', 'Customers owe you', 'Comes in when they pay', NF111I.cust, now.have.cust, was.have.cust],
    ['stock', 'Stock on your shelves', 'What you paid for it', NF111I.stock, now.have.stock, was.have.stock]];
  const O = [['sup', 'Supplier bills', 'For goods you already got', NF111I.bill, now.owe.sup, was.owe.sup], ['bills', 'Other unpaid bills', 'Recorded, not paid yet', NF111I.bill, now.owe.bills, was.owe.bills],
    ['card', 'Credit card', 'To pay the bank', NF111I.card, now.owe.card, was.owe.card], ['vat', 'VAT to pay the BIR', 'Collected minus what you paid', NF111I.tax, now.owe.vat, was.owe.vat],
    ['team', 'SSS, PhilHealth, Pag-IBIG', 'From staff pay, to send', NF111I.team, now.owe.team, was.owe.team]].filter(r => Math.abs(r[4]) >= 1 || Math.abs(r[5]) >= 1);
  const line = (r, side) => { const [k, t, sub, ic, v, w] = r, tot = side === 'h' ? now.tH : now.tO, pct = tot > 0 ? Math.max(2, Math.round(v / tot * 100)) : 0, on = NF111.open === k;
    return `<div class="ln${on ? ' on' : ''}"><button type="button" class="lh" aria-expanded="${on}" onclick="NF111.open = NF111.open === '${k}' ? '' : '${k}'; nf111Paint()">
      <span class="ic">${nf111Ic(ic, 22)}</span><span class="w"><b>${t}</b><small>${sub}</small></span><span class="v"><b>${nf111P(v)}</b>${nf111Chg(v, w, side === 'h')}</span>
      <i class="bar" aria-hidden="true"><s style="width:${pct}%"></s></i></button>${on ? `<div class="dt">${nf111Detail(k, now)}</div>` : ''}</div>`; };
  const big = Math.max(now.tH, now.tO, 1);
  return `<div class="nf111">
    <div class="tb"><span class="as">Today, ${nf111E(new Date(APP_TODAY + 'T00:00:00').toLocaleDateString('en-PH', {month: 'long', day: 'numeric'}))}</span>
      <div class="cmp" role="tablist" aria-label="Compare with">${[['day', 'vs yesterday'], ['week', 'vs last week'], ['month', 'vs last month']].map(([k, l]) => `<button type="button" role="tab" aria-selected="${NF111.cmp === k}" class="${NF111.cmp === k ? 'on' : ''}" onclick="NF111.cmp='${k}'; nf111Paint()">${l}</button>`).join('')}</div></div>
    <section class="nf111-hero">
      <div class="side h"><small>You have</small><b>${nf111P(now.tH)}</b>${nf111Chg(now.tH, was.tH, true)}<span class="since">since ${lab}</span></div>
      <div class="side o"><small>You owe</small><b>${nf111P(now.tO)}</b>${nf111Chg(now.tO, was.tO, false)}<span class="since">since ${lab}</span></div>
      <div class="scale" aria-hidden="true"><span>Have</span><div><i class="h" style="width:${(now.tH / big * 100).toFixed(1)}%"></i></div><span>Owe</span><div><i class="o" style="width:${(now.tO / big * 100).toFixed(1)}%"></i></div></div>
      <div class="left ${now.net < 0 ? 'neg' : ''}"><span class="lb">${now.net < 0 ? 'You owe more than you have by' : 'Yours after you collect and pay everything'}</span><b>${nf111P(Math.abs(now.net))}</b>${nf111Chg(now.net, was.net, true)}</div>
    </section>
    <div class="nf111-cols">
      <section class="nf111-card"><h3><span class="dot g"></span>What you have<em>${nf111P(now.tH)}</em></h3>${H.map(r => line(r, 'h')).join('')}</section>
      <section class="nf111-card"><h3><span class="dot r"></span>What you owe<em>${nf111P(now.tO)}</em></h3>${O.length ? O.map(r => line(r, 'o')).join('') : '<p class="none">Nothing. Every bill is paid.</p>'}</section>
    </div>
    ${nf111Trend()}
    <p class="nf111-acct"><button type="button" onclick="window._nfAcct = true; renderLedgerPage()">For your accountant: the full books ›</button></p>
  </div>`;
}
function nf111Paint(){ const body = document.getElementById('lgBody'); if(!body) return; const y = window.scrollY; try{ body.innerHTML = nf111Html(); }catch(e){ console.warn('nf111', e); return; } window.scrollTo(0, y); }
window.nf111Paint = nf111Paint;
try{ const _rl = renderLedgerPage; renderLedgerPage = async function(){
    if(window._nfAcct) return _rl.apply(this, arguments);
    const body = document.getElementById('lgBody'); if(!body) return;
    if(typeof booksCanSeeTotals === 'function' && !booksCanSeeTotals()){ body.innerHTML = bkLockedForStaff('money'); return; }
    if(!LG.loaded){ body.innerHTML = bkLoadingHtml(); await lgLoad(); if(!document.getElementById('lgBody')) return; }
    nf111Paint(); }; window.renderLedgerPage = renderLedgerPage; }catch(e){ console.warn('nf111 ledger', e); }
function nf111LedgerChrome(){ const pg = document.querySelector('#page-ledger.active'); if(!pg) return; pg.classList.toggle('nf111-on', !window._nfAcct);
  const h1 = pg.querySelector('h1'); if(h1){ const n = [...h1.childNodes].find(x => x.nodeType === 3 && x.textContent.trim()); if(n && n.textContent.trim() !== 'What You Have & Owe') n.textContent = 'What You Have & Owe '; }
  [...pg.querySelectorAll('.page-head p, h1 ~ p')].slice(0, 1).forEach(p => { const t = 'Your cash, what customers owe you and your stock, against everything you still have to pay.'; if(p.textContent !== t) p.textContent = t; });
  if(window._nfAcct && !pg.querySelector('.nf111-back')){ const b = document.createElement('p'); b.className = 'nf111-acct nf111-back'; b.innerHTML = '<button type="button" onclick="window._nfAcct = false; renderLedgerPage()">‹ Back to the simple view</button>'; (pg.querySelector('#lgBody') || pg).before(b); }
  if(!window._nfAcct) pg.querySelectorAll('.nf111-back, .nf-acct').forEach(x => x.remove()); }
try{ NF45_AFTER.push(nf111LedgerChrome); }catch(e){}
setInterval(() => { try{ nf111LedgerChrome(); }catch(e){} }, 900);
try{ NF20_GROUPS.forEach(g => g.items.forEach(it => { if(it[0] === 'ledger') it[1] = 'Have & Owe'; })); if(typeof NF43_NAV !== 'undefined') NF43_NAV.ledger = 'Have & Owe'; if(typeof NF110_NAMES !== 'undefined') NF110_NAMES.ledger = 'Have & Owe'; }catch(e){}

/* ---------- 2. Payments: the page draws in one go (no boxes popping in and pushing the lists down) ---------- */
function nf111PayFinish(){ ['nf93PayTheme', 'nf107Pay', 'nf108Pay', 'nf109Bills', 'nf110BillCards', 'nf110AllPaysLink', 'nf96PayAlign', 'nf111Cards'].forEach(f => { try{ if(typeof window[f] === 'function') window[f](); }catch(e){} }); }
try{ const _rc = renderCollectionsPage; renderCollectionsPage = function(){ const r = _rc.apply(this, arguments); const fin = () => { try{ const pg = document.getElementById('page-collections'); if(pg) pg._nf96sig = ''; }catch(e){} nf111PayFinish(); };
    if(r && typeof r.then === 'function') r.then(fin, fin); else fin(); return r; }; window.renderCollectionsPage = renderCollectionsPage; }catch(e){ console.warn('nf111 pay', e); }
try{ NF45_AFTER.unshift(() => { if(document.querySelector('#page-collections.active')) nf111PayFinish(); }); }catch(e){}

/* ---------- 3. Payments: customer and supplier cards share one shape: name + one big status pill, big amount + caption ---------- */
function nf111Cards(){ document.querySelectorAll('#page-collections.active .nf85-pc:not(.nf110-bc)').forEach(c => { if(c.dataset.nf111) return; const k = c.querySelector('.hd .nm .st .k'), am = c.querySelector('.hd .am');
  if(k && am && !am.querySelector('.k')){ am.appendChild(k); } c.dataset.nf111 = '1'; }); }
setInterval(() => { try{ nf111Cards(); }catch(e){} }, 700);
try{ const _rp = nf82Repaint; nf82Repaint = function(){ const r = _rp.apply(this, arguments); try{ nf111Cards(); }catch(e){} return r; }; window.nf82Repaint = nf82Repaint; }catch(e){}

/* ---------- 4. Prices: short labels for the "back to the usual price" presets so they fit beside the date ---------- */
function nf111PcWhen(){ document.querySelectorAll('#page-profit .nf86-when .fld .qk button').forEach(b => { const m = {'After 1 week': '1 week', 'After 2 weeks': '2 weeks', 'End of the month': 'Month end', 'After 3 days': '3 days'}[b.textContent.trim()]; if(m) b.textContent = m; }); }
try{ const _pw = nf75PcWhen; nf75PcWhen = function(){ const r = _pw.apply(this, arguments); try{ nf111PcWhen(); }catch(e){} return r; }; window.nf75PcWhen = nf75PcWhen; }catch(e){}
try{ NF45_AFTER.push(nf111PcWhen); }catch(e){}

/* ---------- 5. Cash register setup: every step on screen, with pictures, in plain words ----------
   The steps always show (also after the first time). "Get help" shows the exact message before you send it.
   Google Sheet has its own screen that says what happens after: Nifti checks the sheet each time Walk-in sales opens and adds
   new sales by itself. Nobody from Nifti types anything; there is nothing to upload every day. */
const NF111R_IC = {open: '<rect x="5" y="2" width="14" height="20" rx="2"/><path d="M11 18h2"/>', rep: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>', exp: '<path d="M12 3v12M7 10l5 5 5-5"/><path d="M4 21h16"/>',
  up: '<path d="M12 16V4M7 9l5-5 5 5"/><path d="M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3"/>', share: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4"/>',
  link: '<path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/>', sheet: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M4 9h16M4 15h16M10 3v18"/>',
  copy: '<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/>', sync: '<path d="M21 12a9 9 0 0 1-15.5 6.3L3 16"/><path d="M3 12a9 9 0 0 1 15.5-6.3L21 8"/><path d="M21 3v5h-5M3 21v-5h5"/>',
  person: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>', reg: '<rect x="3" y="9" width="18" height="11" rx="2"/><path d="M7 9V5h10v4M7 14h4M15 14h2M7 17h10"/>', check: '<path d="M20 6 9 17l-5-5"/>'};
function nf111StepIc(i, n){ return i === n - 1 ? NF111R_IC.exp : i === 0 ? NF111R_IC.open : NF111R_IC.rep; }
try{ const _rb = nf110RegBody; nf110RegBody = function(){
  const R = NF108R, S = nf109RegGet(), brandName = (NF110_BRANDS.find(x => x[0] === R.brand) || [])[1] || 'your register', g = NF110_GUIDE[R.brand] || NF110_GUIDE.mosaic;
  if(NF110R.view === 'brand'){ const v = _rb.apply(this, arguments); v.b = v.b.replace('<p class="lead">', `<div class="nf111-rhero"><span>${nf111Ic(NF111R_IC.reg, 30)}</span><div><b>Your register's sales, in Nifti</b><small>Stock, profit and the cash count fill in by themselves.</small></div></div><p class="lead" hidden>`)
      .replace('<button type="button" class="lk" onclick="nf108Sample()">', `<button type="button" class="nf111-gsc" onclick="NF110R.view='sheet'; nf108Pop()"><span>${nf111Ic(NF111R_IC.sheet, 22)}</span><b>My sales are in a Google Sheet</b><i>›</i></button><button type="button" class="lk" onclick="nf108Sample()">`); return v; }
  if(NF110R.view === 'sheet') return { t: 'Sales from a Google Sheet', b: `<div class="nf110-reg">
      <div class="nf111-how"><b>How it works</b>
        <div class="hw"><span>${nf111Ic(NF111R_IC.sheet, 22)}</span><p><b>Your sales go into a Google Sheet.</b> Your staff types them in, or your register adds them.</p></div>
        <div class="hw"><span>${nf111Ic(NF111R_IC.link, 22)}</span><p><b>You give Nifti the sheet's link.</b> Only once.</p></div>
        <div class="hw"><span>${nf111Ic(NF111R_IC.sync, 22)}</span><p><b>Nifti adds new sales by itself</b> every time you open Walk-in sales. Nothing to upload, nothing to type. Sales already brought in are never added twice.</p></div></div>
      <b class="q">Set it up (1 minute)</b>
      <ol class="nf111-st">
        <li><span class="ic">${nf111Ic(NF111R_IC.sheet, 20)}</span><span>Open your sales sheet in Google Sheets.</span></li>
        <li><span class="ic">${nf111Ic(NF111R_IC.share, 20)}</span><span>Tap <b>Share</b> (top right corner).</span></li>
        <li><span class="ic">${nf111Ic(NF111R_IC.person, 20)}</span><span>Under <b>General access</b>, change "Restricted" to <b>Anyone with the link</b>.</span></li>
        <li><span class="ic">${nf111Ic(NF111R_IC.copy, 20)}</span><span>Tap <b>Copy link</b>, then paste it here:</span></li></ol>
      <div class="nf111-gl"><input id="nf109GsU" type="url" placeholder="Paste the sheet link here" value="${nf111E(S.sheet || '')}"><button type="button" class="nf82-btn p" onclick="nf109SheetLink()">Connect sheet</button></div>
      <p class="nf111-sm">The sheet needs a row for each item sold, with columns like Date, Item, Qty and Price. Nifti shows you the sales before anything is added.</p>
      <button type="button" class="lk" onclick="NF110R.view='brand'; nf108Pop()">‹ Back</button></div>` };
  if(NF110R.view !== 'get') return _rb.apply(this, arguments);
  const steps = g.steps.concat(['Come back here and tap Choose the file.']), first = !S.brand, help = nf110HelpText();
  return { t: first ? `Get your sales from ${brandName}` : `Bring in sales from ${brandName}`, b: `<div class="nf110-reg">${first ? nf110Dots(2) : ''}
      <ol class="nf111-st">${steps.map((s, i) => `<li><span class="n">${i + 1}</span><span class="ic">${nf111Ic(i === steps.length - 1 ? NF111R_IC.up : nf111StepIc(i, steps.length - 1), 20)}</span><span>${nf111E(s).replace('Choose the file', '<b>Choose the file</b>')}</span></li>`).join('')}</ol>
      ${g.link ? `<a class="nf110-ext" href="${g.link[1]}" target="_blank" rel="noopener">${nf111E(g.link[0])} ↗</a>` : ''}
      <label class="nf110-big"><input type="file" accept=".csv,.tsv,.txt,.xlsx,.xls,.ods" data-nf-cam="1" hidden onchange="nf108File(this)"><span class="ic">${nf111Ic(NF111R_IC.up, 26)}</span><b>Choose the file</b><small>The sales file you saved from ${nf111E(brandName)}</small></label>
      ${nf110Mobile() ? `<p class="nf110-tip">${nf111Ic(NF111R_IC.share, 18)}<span>On your phone? After you export, tap <b>Share</b> and pick <b>Nifti</b>. It opens here by itself.</span></p>` : ''}
      <details class="nf111-help"><summary><span>${nf111Ic(NF111R_IC.person, 20)}</span><b>Someone else handles the register?</b><i>Send them the steps</i></summary>
        <p>This is the message they get:</p><pre>${nf111E(help)}</pre>
        <div class="bx"><button type="button" class="nf82-btn s" onclick="nf110Help('copy')">${nf111Ic(NF111R_IC.copy, 16)} Copy message</button><button type="button" class="nf82-btn p" onclick="nf110Help('viber')">Send on Viber</button></div></details>
      <button type="button" class="nf111-gsc" onclick="NF110R.view='sheet'; nf108Pop()"><span>${nf111Ic(NF111R_IC.sheet, 22)}</span><b>My sales are in a Google Sheet</b><i>›</i></button>
      <details class="nf110-more"><summary>Type or paste the sales instead</summary><div class="gs"><textarea id="nf108Paste" rows="4" placeholder="Date, Item, Qty, Price"></textarea><button type="button" class="nf82-btn s" onclick="nf108Paste()">Use these lines</button></div></details>
      <button type="button" class="lk" onclick="NF110R.view='brand'; nf108Pop()">${first ? '‹ Pick a different register' : 'Using a different register?'}</button></div>` };
}; window.nf110RegBody = nf110RegBody; }catch(e){ console.warn('nf111 reg', e); }
// after a Google Sheet is linked: say plainly that it now runs by itself
try{ const _imp3 = nf108Import; nf108Import = async function(){ const wasSheet = !!NF108R.sheetPending, before = (BK.sales || []).length; const r = await _imp3.apply(this, arguments); const n = (BK.sales || []).length - before;
  if(n > 0 && wasSheet) setTimeout(() => { nf98Pop('nf108Reg', 'Google Sheet connected', `<div class="nf110-reg"><div class="nf110-ok big">${nf111Ic(NF111R_IC.check, 34)}<b>${n} sale${n === 1 ? ' is' : 's are'} in Walk-in sales.</b><span>From now on this runs by itself.</span></div>
      <div class="nf110-next"><b>What happens next</b><ol><li>Keep adding sales to the sheet, like you do now.</li><li>Open Walk-in sales. Nifti checks the sheet and adds the new sales. The bar at the top shows when it last checked.</li><li>Want them in right away? Tap <b>Sync now</b> on that bar.</li></ol></div>
      <div class="nf110-two"><button type="button" class="nf82-btn p" onclick="slClose('nf108Reg')">Got it</button></div></div>`, '', {}); }, 450);
  return r; }; window.nf108Import = nf108Import; }catch(e){}
// the bar says when the sheet was last checked
try{ const _bar2 = nf109RegBar; nf109RegBar = function(){ const r = _bar2.apply(this, arguments); try{ const S = nf109RegGet(); const sm = document.querySelector('#page-sales .nf109-regbar .tx small'); if(S.sheet && sm && S.checked){ const t = 'Checks the sheet each time you open this page · last checked ' + new Date(S.checked).toLocaleTimeString('en-PH', {hour: 'numeric', minute: '2-digit'}); if(sm.textContent !== t) sm.textContent = t; } }catch(e){} return r; }; window.nf109RegBar = nf109RegBar; }catch(e){}
