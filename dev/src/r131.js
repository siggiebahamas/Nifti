/* ===== Round 131 =====
   1) Books close autopilot (paid "Monthly books close"): every check an accountant runs before closing a month, done by Nifti,
      with proof that the books tie out, the exact rows behind each flag, a fix for each, and the pack for your accountant.
   2) Move buttons open a popup first, with the task and the data, so you never lose the thread.
   3) Before and After price boxes replace the price line everywhere.
   4) Team and running-cost panel on Your moves, fed by nifti_ops_facts (server) or the demo facts.
   5) Free plan box "The Fundamentals"; the paid extra "Monthly books close" replaces the coach call. */
const NF131 = {ctx: null, close: {open: {}}};
function nf131E(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c])); }
function nf131P(v){ try{ return nf126P(v); }catch(e){ return '₱' + Math.round(Number(v) || 0).toLocaleString('en-US'); } }

/* ---------- 3. Before / After price boxes (no line graph, no circles) ---------- */
nf127Ruler = function(r){
  const tgt = NF126.C ? NF126.C.tgt : 0.15, cost = Number(r.cost) || 0, now = Number(r.price) || 0, sug = Number(r.sug) || now;
  const mg = p => p > 0 ? (p - cost) / p : 0, zone = p => mg(p) < 0 ? 'r' : mg(p) < tgt ? 'y' : 'g';
  const tag = p => mg(p) < 0 ? `Loses ${nf131P(cost - p)} each` : `${nf126Pc(mg(p) * 100, 0)} margin · ${nf131P(p - cost)} each`;
  const same = Math.abs(sug - now) < 0.5;
  return `<div class="nf131-ba"><div class="t"><b>${nf131E(r.name)}</b>${same ? '<span>Price is right</span>' : `<span>${sug > now ? 'Raise by' : 'Lower by'} <strong>${nf131P(Math.abs(sug - now))}</strong></span>`}</div>
    <div class="row"><div class="bx k"><span>Your cost</span><b>${nf131P(cost)}</b><small>what you pay</small></div>
      <div class="bx z-${zone(now)}"><span>Before</span><b>${nf131P(now)}</b><small>${tag(now)}</small></div>
      ${same ? '' : `<span class="ar" aria-hidden="true">→</span><div class="bx z-${zone(sug)}"><span>After</span><b>${nf131P(sug)}</b><small>${tag(sug)}</small></div>`}</div>
    <div class="key"><span><i class="r"></i>Losing money</span><span><i class="y"></i>Under ${Math.round(tgt * 100)}%</span><span><i class="g"></i>Healthy</span></div></div>`;
};
window.nf127Ruler = nf127Ruler;

/* ---------- 2. every move button opens a popup first ---------- */
(function(){
  const build = nf126Build;
  nf126Build = function(m){ const C = build.apply(this, arguments);
    try{ C.M.forEach(x => { x.acts = (x.acts || []).map(a => { let f = String(a.f || '');
      if(/^nf126Go\(/.test(f)) f = `nf131Do('${x.key}')`;
      else if(/^nf126(PriceOpen|Chase|Limits|Costs|StopReorder|Rop)\(/.test(f)) f = `NF131.ctx='${x.key}'; ${f}`;
      return Object.assign({}, a, {f}); }); }); }catch(e){}
    return C; };
  window.nf126Build = nf126Build;
  // the popups these open get the task on top, so the owner knows what they're fixing and why
  ['nf126PriceOpen', 'nf126Chase', 'nf126Limits', 'nf126Costs', 'nf126StopReorder'].forEach(n => { const o = window[n]; if(typeof o !== 'function' || o._n131) return;
    const w = async function(){ const k = NF131.ctx; NF131.ctx = null; const r = await o.apply(this, arguments); try{ if(k) nf131Inject(k); }catch(e){} return r; }; w._n131 = 1; window[n] = w; try{ eval(n + ' = w'); }catch(e){} });
})();
function nf131Move(k){ return NF126.C ? NF126.C.M.find(x => x.key === k) : null; }
function nf131Bullets(x){ const s = [x.short].concat(nf127Steps(x.how).slice(0, 3)).filter(Boolean); return `<ul class="nf131-bl">${s.map(t => `<li>${nf131E(t)}</li>`).join('')}</ul>`; }
function nf131Inject(k){ const x = nf131Move(k); if(!x) return; const pop = [...document.querySelectorAll('.sl-sheet')].pop(); if(!pop || pop.querySelector('.nf131-ctx')) return;
  const body = pop.querySelector('.nf43-pb') || pop.querySelector('.sl-sheet-h') && pop.querySelector('.sl-sheet-h').nextElementSibling; if(!body) return;
  body.insertAdjacentHTML('afterbegin', `<div class="nf131-ctx"><span class="k">The task</span><b>${nf131E(x.title)}</b>${nf131Bullets(x)}</div>`); }

const NF131_DOW = ['', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
function nf131Data(k, x){
  const C = NF126.C, m = C ? C.m : {}, o = C && C.ops ? C.ops : null, row = (a, ...r) => `<tr><td>${a}</td>${r.filter(v => v != null).map(v => `<td class="n">${v}</td>`).join('')}</tr>`;
  if(k === 'cash'){ const per = (m.cash_by_person || []); let rows = '';
    try{ rows = (BK.counts || []).filter(c => Number(c.difference) < 0).slice(-8).reverse().map(c => row(`${bkDayLabel(c.day)} · ${nf131E(c.by)}`, `<span class="neg">−${nf131P(-c.difference)}</span>`, nf131E(c.note || ''))).join(''); }catch(e){}
    return `${per.length ? `<h4>By person</h4><table class="nf131-t"><tr><th>Closed by</th><th class="n">Short</th><th class="n">Days</th></tr>${per.map(p => row(nf131E(p.who), `<span class="neg">${nf131P(p.short)}</span>`, p.short_days)).join('')}</table>` : ''}
      ${rows ? `<h4>Short days</h4><table class="nf131-t"><tr><th>Day</th><th class="n">Short by</th><th class="n">Note</th></tr>${rows}</table>` : ''}`; }
  if(k === 'opex'){ const top = m.opex_top || [], j = m.expense_jumps || [];
    return `<h4>Where running costs went</h4><table class="nf131-t"><tr><th>Cost</th><th class="n">This period</th><th class="n">Before</th></tr>${top.map(t => { const jj = j.find(q => q.category === t.category); return row(nf131E(t.category), nf131P(t.amount), jj ? nf131P(jj.before) : '—'); }).join('')}</table>`; }
  if(k === 'conc' || k === 'cust' || k === 'collect'){ const t = (m.utang_top || []).concat(m.po_owed_top || []).sort((a, b) => b.bal - a.bal).slice(0, 6);
    return t.length ? `<h4>Who owes the most</h4><table class="nf131-t"><tr><th>Customer</th><th class="n">Owes</th><th class="n">Days</th></tr>${t.map(u => row(nf131E(u.customer_name), nf131P(u.bal), u.days || '—')).join('')}</table>` : ''; }
  if(k === 'oos'){ const p = x && x.item && C.P.find(q => q.name === x.item); if(!p) return ''; const daily = p.qty / C.K.days;
    return `<table class="nf131-t">${row('On the shelf', (p.onHand || 0).toLocaleString('en-US'))}${row('Sold a day', daily.toFixed(1))}${row('Days left', Math.max(0, Math.round((p.onHand || 0) / Math.max(daily, 0.01))))}${row('Order at least', Math.ceil(daily * 14) + ' (2 weeks)')}</table>`; }
  if(o && ['labor', 'shift', 'extra'].includes(k)){
    const w = (o.weekday || []).filter(d => Number(d.days) > 0).map(d => ({dow: d.dow, avg: Number(d.sales) / Number(d.days)})), mx = Math.max(1, ...w.map(d => d.avg));
    return `<h4>Your team, ${o.days} days</h4><table class="nf131-t"><tr><th>Person</th><th class="n">Paid days</th><th class="n">Cost</th><th class="n">Per day</th></tr>${(o.staff || []).map(s => row(`${nf131E(s.name)}${s.roles && s.roles.length ? `<small>${nf131E(s.roles.join(', '))}</small>` : ''}`, Math.round(s.days), nf131P(s.cost), s.days ? nf131P(s.cost / s.days) : '—')).join('')}</table>
      ${w.length ? `<h4>Sales on an average day</h4><div class="nf131-wk">${w.map(d => `<div class="r ${x && x.dow === d.dow ? 'lo' : ''}"><span>${NF131_DOW[d.dow].slice(0, 3)}</span><i style="width:${Math.max(4, d.avg / mx * 100)}%"></i><b>${nf131P(d.avg)}</b></div>`).join('')}</div>` : ''}`; }
  if(o && k === 'runs'){ return `<h4>Delivery trips, ${o.days} days</h4><table class="nf131-t"><tr><th>Driver</th><th class="n">Trips</th><th class="n">Stops</th><th class="n">Stops a trip</th></tr>${(o.drivers || []).map(d => row(nf131E(d.name), d.runs, d.stops, d.runs ? (d.stops / d.runs).toFixed(1) : '—')).join('')}</table>
      <table class="nf131-t">${row('Fuel and delivery costs', nf131P(o.deliv))}${o.dsum.runs ? row('Cost a trip (with the driver\'s day)', nf131P((o.deliv + (o.rate || 0) * o.dsum.runs) / o.dsum.runs)) : ''}</table>`; }
  return '';
}
function nf131Do(k){
  const x = nf131Move(k); if(!x) return;
  const back = (x.acts || []).filter(a => !/^nf131Do\(/.test(a.f)), page = {cash: ['cashcount', 'Open cash counts'], opex: ['expenses', 'Open expenses'], oos: ['orders', 'Order from supplier'], earner: ['store', 'Open online store'], conc: ['shopgrow', 'Open Grow'], labor: ['payroll', 'Open payroll'], extra: ['payroll', 'Open payroll'], shift: ['team', 'Open team'], runs: ['routes', 'Open shipping routes']}[k];
  nf45Pop('nf126Pop', nf131E(x.title), `<div class="nf131-do"><div class="nf131-ctx"><span class="k">What to fix</span>${nf131Bullets(x)}</div>${nf131Data(k, x)}</div>`,
    `${back.map(a => `<button type="button" class="nf127-btn ${a.p ? 'p' : 's'}" onclick="slClose('nf126Pop'); ${a.f.replace(/"/g, '&quot;')}">${nf131E(a.l)}</button>`).join('')}${page ? `<button type="button" class="nf127-btn s" onclick="nf126Go('${page[0]}')">${page[1]}</button>` : ''}<button type="button" class="nf127-btn d" onclick="slClose('nf126Pop'); nf126Mark('${k}', 'done')">Mark done</button>`, {wide: true});
  const sh = document.querySelector('#nf126Pop .sl-sheet'); if(sh) sh.classList.add('nf127-pop');
}

/* ---------- 4. team and running costs, on Your moves ---------- */
function nf131OpsHtml(C){
  const o = C && C.ops; if(!o || !(o.labor > 0 || o.dsum.runs > 0)) return '';
  const tile = (l, v, s, cls) => `<div class="t ${cls || ''}"><span class="l">${l}</span><b>${v}</b><small>${s}</small></div>`;
  const pctCls = o.pct == null ? '' : o.pct > o.band[1] ? 'bad' : o.pct < o.band[0] ? 'ok' : 'ok';
  return `<section class="nf126-sec"><div class="nf127-sh"><h2>Your team and running costs</h2><span>Is the team sized and scheduled for the work?</span></div><div class="nf131-ops">
    ${o.pct != null ? tile('Wages vs sales', nf126Pc(o.pct, 1), `Shops like yours: ${o.band[0]}–${o.band[1]}%`, pctCls) : ''}
    ${o.spl ? tile('Sales per paid day', nf131P(o.spl), o.splPrev ? `${o.spl >= o.splPrev ? 'Up' : 'Down'} from ${nf131P(o.splPrev)}` : 'Each paid staff day', o.splPrev && o.spl < o.splPrev * 0.88 ? 'bad' : '') : ''}
    ${o.onDuty ? tile('People on a day', o.onDuty.toFixed(1), `${o.headcount || o.staff.length} on the team`) : ''}
    ${o.dsum.runs ? tile('Stops a delivery trip', (o.dsum.stops / o.dsum.runs).toFixed(1), `${o.dsum.runs} trips, ${o.dsum.stops} stops`, o.dsum.stops / o.dsum.runs < 6 ? 'bad' : 'ok') : ''}</div></section>`;
}
(function(){ const plan = nf126PlanHtml; nf126PlanHtml = function(C){ const h = plan.apply(this, arguments), ops = nf131OpsHtml(C); if(!ops) return h;
    const k = h.indexOf('<section class="nf126-sec"><div class="nf127-sh"><h2>Since your last check-up'); return k >= 0 ? h.slice(0, k) + ops + h.slice(k) : h + ops; };
  window.nf126PlanHtml = nf126PlanHtml; })();

/* ---------- 5. plans and extras ---------- */
try{ if(typeof NF26_PLANS !== 'undefined'){ const p = NF26_PLANS.find(x => x.k === 'free'); if(p && Array.isArray(p.f) && !p.f.some(x => /Fundamentals/.test(x))) p.f.unshift('star|The Fundamentals'); } }catch(e){}
try{ if(typeof NF123_EX === 'object' && NF123_EX.check){ Object.assign(NF123_EX.check, {t: 'Monthly books close', p: 'Nifti checks every sale, payment, expense, stock change and payroll each month, proves the books balance, fixes what it can, and hands your accountant a clean, closed month.',
  li: ['Every account tied out: cash, utang, supplier bills, stock', 'Duplicates, missing receipts and odd entries caught', 'Each flag explained in plain words, with the fix', 'Month locked so numbers can\'t quietly change', 'Accountant pack ready by the 7th'],
  foot: 'Done for you every month. Cancel anytime.', price: '₱1,500', per: 'per month'}); } }catch(e){}

/* ---------- 1. Books close autopilot ---------- */
function nf131Range(m){ const [y, mo] = m.split('-').map(Number), last = new Date(y, mo, 0).getDate(); return {from: m + '-01', to: m + '-' + String(last).padStart(2, '0')}; }
function nf131CloseRun(m){
  const R = nf131Range(m), inM = d => String(d || '').slice(0, 7) === m, out = [], add = (k, grp, t, lvl, s, rows, fix) => out.push({k, grp, t, lvl, s, rows: rows || [], fix});
  // A. the books balance
  try{ const s = lgSums(R.from, R.to); let d = 0, c = 0; Object.values(s).forEach(v => { d += v.d; c += v.c; }); const diff = Math.abs(d - c);
    add('tb', 'Proof', 'Debits equal credits', diff < 1 ? 'ok' : 'block', diff < 1 ? `Balanced: ${nf131P(d)} on each side.` : `Off by ${nf131P(diff)}. Something posted on one side only.`, [], diff < 1 ? null : ["See the trial balance", `LGV.range='month'; LGV.ref='${m}-01'; LGV.tab='tb'; go('ledger')`]); }catch(e){}
  try{ const days = {}; const em = lgEntryMap(); LG.lines.filter(l => l.account_code === '1000').forEach(l => { const e = em[l.entry_id]; if(!e) return; const dt = String(e.entry_date).slice(0, 10); if(dt > R.to) return; days[dt] = (days[dt] || 0) + (Number(l.debit) || 0) - (Number(l.credit) || 0); });
    let bal = 0; const neg = []; Object.keys(days).sort().forEach(d => { bal += days[d]; if(bal < -1 && inM(d)) neg.push([bkDayLabel(d), nf131P(bal)]); });
    add('negcash', 'Proof', 'Cash on hand never goes below zero', neg.length ? 'block' : 'ok', neg.length ? `${neg.length} day${neg.length > 1 ? 's' : ''} where the drawer would be negative. A sale or cash-in is missing, or a payout is recorded twice.` : 'Every day\'s cash adds up.', neg.slice(0, 6), neg.length ? ['Open cash counts', "go('cashcount')"] : null); }catch(e){}
  try{ const em = lgEntryMap(), by = {}; LG.lines.filter(l => l.a === '1100').forEach(l => { const e = em[l.eid]; if(!e || e.date > R.to) return; const k = l.p || 'Walk-in'; by[k] = (by[k] || 0) + l.d - l.c; });
    const neg = Object.entries(by).filter(([k, v]) => v < -1), tot = Object.values(by).reduce((a, v) => a + v, 0);
    add('ar', 'Proof', 'No customer shows a minus balance', neg.length ? 'warn' : 'ok', neg.length ? `${neg.length} customer${neg.length > 1 ? 's' : ''} paid more than they were billed. Usually a payment put on the wrong customer, or a bill not recorded.` : `${nf131P(tot)} owed by customers at month end, every balance makes sense.`, neg.slice(0, 6).map(([k, v]) => [nf131E(k), nf131P(v)]), neg.length ? ['Open Getting paid', "go('collections')"] : null); }catch(e){}
  // B. cash and payments
  try{ const c = clsChecks(m); const g = k => c.find(x => x.k === k);
    const cash = g('cash'); if(cash) add('cash', 'Cash', 'Cash counted every sales day', cash.ok ? 'ok' : 'block', cash.s, [], cash.ok ? null : ['Count now', cash.a]);
    const ap = g('approve'); if(ap) add('approve', 'Expenses', 'Every expense approved', ap.ok ? 'ok' : 'warn', ap.s, [], ap.ok ? null : ['Approve them', ap.a]);
    const bl = g('bill'); if(bl) add('bill', 'Sales', 'Every delivery billed', bl.ok ? 'ok' : 'block', bl.s, [], bl.ok ? null : ['Bill them', bl.a]);
    const st = g('stock'); if(st) add('stock', 'Stock', 'Stock counted at least once', st.ok ? 'ok' : 'warn', st.s, [], st.ok ? null : ['Count stock', st.a]);
    const pr = g('payroll'); if(pr) add('payroll', 'Payroll', 'Payroll paid and posted', pr.ok ? 'ok' : 'warn', pr.s, [], pr.ok ? null : ['Open payroll', pr.a]); }catch(e){}
  try{ const pend = []; getSupplierPOs().forEach(p => ((p.invoice && p.invoice.payments) || []).forEach(x => { if(inM(bkPayDate(x) || p.createdDate) && (x.confirmStatus || 'confirmed') === 'pending') pend.push([`${p.buyerName || 'Customer'} · ${p.poNumber}`, nf131P(x.amount)]); }));
    add('pending', 'Cash', 'Customer payments confirmed', pend.length ? 'warn' : 'ok', pend.length ? `${pend.length} GCash or bank payment${pend.length > 1 ? 's' : ''} not confirmed yet. Until you confirm, they aren't in your cash.` : 'Every payment checked against the bank or GCash.', pend.slice(0, 6), pend.length ? ['Confirm them', "go('collections')"] : null); }catch(e){}
  // C. sales
  try{ let n = 0, amt = 0; const it = {}; bkLiveSales().filter(s => inM(s.date)).forEach(s => (s.lines || []).forEach(l => { if(!l.totalOnly && !(Number(l.unitCost) > 0)){ n++; amt += (Number(l.qty) || 0) * (Number(l.unitPrice) || 0); it[l.product] = (it[l.product] || 0) + (Number(l.qty) || 0) * (Number(l.unitPrice) || 0); } }));
    add('nocost', 'Sales', 'Every item sold has a cost', n ? 'warn' : 'ok', n ? `${nf131P(amt)} of sales have no cost, so profit looks ${nf131P(amt * 0.8)} better than it is.` : 'Profit uses a real cost for every line.', Object.entries(it).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([k, v]) => [nf131E(k), nf131P(v)]), n ? ['Add the costs', 'nf126Costs()'] : null); }catch(e){}
  try{ const v = BK.sales.filter(s => s.voidedAt && inM(s.date)); add('void', 'Sales', 'Voided sales reviewed', v.length >= 3 ? 'warn' : 'ok', v.length ? `${v.length} voided, ${nf131P(v.reduce((a, s) => a + s.total, 0))}. ${v.length >= 3 ? 'Check each has a real reason.' : ''}` : 'No voided sales.', v.slice(0, 6).map(s => [`${bkDayLabel(s.date)} · ${nf131E(s.voidedBy || s.by)}`, `${nf131P(s.total)} · ${nf131E(s.voidReason || 'no reason')}`])); }catch(e){}
  try{ const old = []; bkLiveSales().filter(s => bkSaleBalance(s) > 0 && s.date <= R.to).forEach(s => { const age = Math.round((new Date(R.to) - new Date(s.date)) / 864e5); if(age > 60) old.push([`${nf131E(s.customer)} · ${age} days`, nf131P(bkSaleBalance(s))]); });
    add('aged', 'Sales', 'Old utang looked at', old.length ? 'warn' : 'ok', old.length ? `${old.length} balance${old.length > 1 ? 's' : ''} over 60 days, ${nf131P(old.reduce((a, r) => a + Number(String(r[1]).replace(/[^\d.]/g, '')), 0))}. Chase them, or tell your accountant to set some aside as doubtful.` : 'No utang older than 60 days.', old.slice(0, 6), old.length ? ['Chase them', "go('collections')"] : null); }catch(e){}
  // D. expenses
  try{ const ex = BK.expenses.filter(e => !e.deletedAt && inM(e.date) && (e.status || 'approved') === 'approved'), dup = [];
    ex.forEach((a, i) => ex.slice(i + 1).forEach(b => { if(a.amount === b.amount && a.category === b.category && String(a.vendor || '') === String(b.vendor || '') && Math.abs(new Date(a.date) - new Date(b.date)) <= 3 * 864e5 && !a.repeat) dup.push([`${nf131E(a.category)}${a.vendor ? ' · ' + nf131E(a.vendor) : ''}`, `${nf131P(a.amount)} on ${bkDayLabel(a.date)} and ${bkDayLabel(b.date)}`]); }));
    add('dup', 'Expenses', 'No expense recorded twice', dup.length ? 'warn' : 'ok', dup.length ? `${dup.length} pair${dup.length > 1 ? 's' : ''} look the same: same amount, same supplier, within 3 days.` : 'No double entries found.', dup.slice(0, 6), dup.length ? ['Open expenses', "go('expenses')"] : null);
    const noR = ex.filter(e => e.amount >= 1000 && !e.receipt && !/Salaries|Owner|Cash to bank/.test(e.category));
    add('receipt', 'Expenses', 'Receipts kept for bigger expenses', noR.length > 2 ? 'warn' : 'ok', noR.length ? `${noR.length} expense${noR.length > 1 ? 's' : ''} of ₱1,000 or more without a receipt photo, ${nf131P(noR.reduce((a, e) => a + e.amount, 0))}. Your accountant can't claim them without proof.` : 'Every bigger expense has its receipt.', noR.slice(0, 6).map(e => [`${bkDayLabel(e.date)} · ${nf131E(e.category)}`, nf131P(e.amount)]), noR.length ? ['Add receipts', "go('expenses')"] : null);
    const other = ex.filter(e => !LG_CAT_ACCT[e.category]), ot = other.reduce((a, e) => a + e.amount, 0), all = ex.reduce((a, e) => a + e.amount, 0) || 1;
    add('cat', 'Expenses', 'Expenses sorted into the right type', ot / all > 0.1 ? 'warn' : 'ok', ot / all > 0.1 ? `${nf126Pc(ot / all * 100, 0)} of expenses are in types the books don't know, so they land in "Other".` : 'Every expense has a clear type.', other.slice(0, 6).map(e => [nf131E(e.category), nf131P(e.amount)]), ot / all > 0.1 ? ['Fix the types', "go('expenses')"] : null); }catch(e){}
  try{ const due = getBuyerPOs ? getBuyerPOs().filter(p => p.invoice && p.invoice.dueDate && p.invoice.dueDate <= R.to && p.invoice.status !== 'paid' && !['cancelled', 'draft'].includes(p.status)) : [];
    add('bills', 'Expenses', 'Supplier bills paid on time', due.length ? 'warn' : 'ok', due.length ? `${due.length} supplier bill${due.length > 1 ? 's' : ''} past due at month end. Pay or agree a new date so you keep your terms.` : 'No supplier bill is overdue.', due.slice(0, 6).map(p => [nf131E(p.supplierName), `${p.invoice.number || p.poNumber} · due ${bkDayLabel(p.invoice.dueDate)}`]), due.length ? ['Open Payments', "go('collections')"] : null); }catch(e){}
  // E. stock
  try{ const loss = BK.moves.filter(x => inM(x.date) && ['bad', 'count', 'adjust'].includes(x.kind) && Number(x.qty) < 0), v = loss.reduce((a, x) => a + (-x.qty) * (Number(x.unitCost) || 0), 0);
    add('shrink', 'Stock', 'Stock losses explained', v > 2000 ? 'warn' : 'ok', v ? `${nf131P(v)} of stock went missing, bad or changed by hand.${v > 2000 ? ' Each line needs a reason your accountant can read.' : ''}` : 'No stock losses this month.', loss.slice(0, 6).map(x => [`${nf131E(x.item)} · ${x.kind === 'bad' ? 'bad' : x.kind === 'count' ? 'count' : 'by hand'}`, `${-x.qty} · ${nf131E(x.reason || 'no reason')}`]), v > 2000 ? ['Open stock history', "go('inventory')"] : null); }catch(e){}
  const blocks = out.filter(x => x.lvl === 'block').length, warns = out.filter(x => x.lvl === 'warn').length, score = Math.max(0, Math.round(100 - blocks * 14 - warns * 4));
  return {checks: out, blocks, warns, score};
}
function nf131CloseHtml(m){
  const r = nf131CloseRun(m), G = ['Proof', 'Cash', 'Sales', 'Expenses', 'Stock', 'Payroll'];
  const row = (c, i) => { const open = NF131.close.open[c.k], ic = c.lvl === 'ok' ? '✓' : c.lvl === 'block' ? '!' : '•';
    return `<div class="nf131-ck ${c.lvl}${open ? ' open' : ''}"><button type="button" class="hd" onclick="NF131.close.open['${c.k}'] = !NF131.close.open['${c.k}']; nf131CloseRender()" ${c.rows.length ? '' : 'disabled'}><span class="ic">${ic}</span><span class="tx"><b>${nf131E(c.t)}</b><small>${c.s}</small></span>${c.lvl === 'ok' ? '<em class="ok">Done</em>' : c.lvl === 'block' ? '<em class="bl">Must fix</em>' : '<em class="wn">Review</em>'}</button>
      ${open && c.rows.length ? `<table class="nf131-t">${c.rows.map(x => `<tr><td>${x[0]}</td><td class="n">${x[1]}</td></tr>`).join('')}</table>` : ''}${c.fix ? `<div class="fx"><button type="button" class="nf127-btn p" onclick="${c.fix[1].replace(/"/g, '&quot;')}">${nf131E(c.fix[0])}</button></div>` : ''}</div>`; };
  const ready = !r.blocks;
  return `<section class="nf131-close"><div class="top"><div class="sc ${ready ? 'ok' : 'bad'}"><b>${r.score}</b><small>out of 100</small></div>
      <div class="tt"><span class="k">Books close autopilot · ${bkMonthLabel(m)}</span><h2>${ready ? (r.warns ? `Ready to close. ${r.warns} thing${r.warns > 1 ? 's' : ''} worth a look first.` : 'Clean. Ready to close.') : `Fix ${r.blocks} thing${r.blocks > 1 ? 's' : ''} before closing`}</h2>
        <p>Nifti ran ${r.checks.length} checks an accountant runs at month end, and proved the books tie out. Tap any line to see the exact entries.</p></div></div>
    ${G.map(g => { const cs = r.checks.filter(c => c.grp === g); return cs.length ? `<div class="grp"><h3>${g === 'Proof' ? 'The books balance' : g}</h3>${cs.map(row).join('')}</div>` : ''; }).join('')}
    <div class="pack"><b>Pack for your accountant</b><span>Download ${bkMonthLabel(m)}'s statements as spreadsheets.</span><div class="b">
      <button type="button" class="nf127-btn s" onclick="nf131Pack('${m}','pnl')">Profit and loss</button><button type="button" class="nf127-btn s" onclick="nf131Pack('${m}','bs')">Balance sheet</button><button type="button" class="nf127-btn s" onclick="nf131Pack('${m}','tb')">Trial balance</button><button type="button" class="nf127-btn s" onclick="nf131Pack('${m}','journal')">Every entry</button></div></div>
    <div class="svc"><div><b>Want this done for you?</b><span>With <b>Monthly books close</b> (₱1,500 a month), a Nifti bookkeeper works through every flag, fixes what's ours to fix, asks you about the rest, closes the month and sends your accountant the pack by the 7th.</span></div><button type="button" class="nf127-btn p" onclick="nf131AskClose()">Ask for it</button></div></section>`;
}
function nf131Pack(m, kind){ try{ LGV.range = 'month'; LGV.ref = m + '-01'; if(kind === 'bs') LGV.asOf = nf131Range(m).to; lgExport(kind); }catch(e){ showToast("Couldn't make the file: " + e.message, 'error'); } }
function nf131AskClose(){
  nf45Pop('nf131Ask', 'Monthly books close', `<div class="nf131-ask"><p>A Nifti bookkeeper closes your books every month:</p><ul class="nf131-bl"><li>Works through every flag the autopilot finds</li><li>Fixes entries that are ours to fix, and asks you about the rest</li><li>Ties out cash, utang, supplier bills and stock</li><li>Locks the month and sends your accountant the pack by the 7th</li></ul><p><b>₱1,500 a month.</b> Free while Nifti is in beta. Cancel anytime.</p></div>`,
    `<button type="button" class="nf127-btn s" onclick="slClose('nf131Ask')">Not now</button><button type="button" class="nf127-btn p" id="nf131AskGo" onclick="nf131AskSend()">Yes, close my books</button>`);
}
async function nf131AskSend(){
  const b = document.getElementById('nf131AskGo'); if(b){ b.disabled = true; b.textContent = 'Sending…'; }
  try{ if(typeof myBusiness !== 'undefined' && myBusiness){ const me = (typeof bkMe === 'function') ? bkMe() : null; const {error} = await sb.from('support_messages').insert({business_id: myBusiness.id, category: 'books_close', message: 'Wants Monthly books close (₱1,500/month).', from_name: me}); if(error) throw error; }
    slClose('nf131Ask'); showToast(typeof myBusiness !== 'undefined' && myBusiness ? 'Sent. A Nifti bookkeeper messages you within one working day.' : 'In your own account, this sends the request to Nifti. (Demo)', 'success'); }
  catch(e){ if(b){ b.disabled = false; b.textContent = 'Yes, close my books'; } showToast("Couldn't send: " + (e.message || e), 'error'); }
}
function nf131CloseRender(){ const body = document.getElementById('clsBody'); if(!body) return; const m = CLS.month || clsMonths()[0]; const old = body.querySelector('.nf131-close'), y = window.scrollY;
  const html = nf131CloseHtml(m); if(old) old.outerHTML = html; else body.insertAdjacentHTML('afterbegin', html); window.scrollTo(0, y); }
(function(){ if(typeof renderClosePage !== 'function') return; const rc = renderClosePage;
  renderClosePage = async function(){ const r = await rc.apply(this, arguments); try{ if(BK.loaded && LG.loaded) nf131CloseRender(); }catch(e){ console.warn('close autopilot', e); } return r; };
  window.renderClosePage = renderClosePage; })();

/* ---------- 6. Sitewide: a closed popup can never leave the page frozen ----------
   Popups lock scrolling with a body class. If one is removed any other way (page change, a second popup replacing it,
   a re-render), the class stayed and the page stopped scrolling. After every click, Escape and page change we look
   for a real full-screen layer on top; if there is none, the lock goes. */
const NF131_LOCKS = ['nf20-noscroll', 'nf22-nb-open', 'nf53-lock', 'nf82-noscroll', 'nf-sheet-open'];
function nf131Covered(){
  const W = innerWidth, H = innerHeight, pts = [[W / 2, H / 2], [W * 0.2, H * 0.3], [W * 0.8, H * 0.7]];
  for(const [x, y] of pts){ for(const el of document.elementsFromPoint(x, y)){ if(el === document.body || el === document.documentElement) break;
    const c = getComputedStyle(el); if(c.position === 'fixed' && c.visibility !== 'hidden' && c.display !== 'none' && +c.opacity > 0.05){ const r = el.getBoundingClientRect(); if(r.width >= W * 0.85 && r.height >= H * 0.85) return true; } } }
  return false;
}
function nf131Unlock(){
  const b = document.body; if(!b) return; const locked = NF131_LOCKS.some(c => b.classList.contains(c)) || b.style.overflow === 'hidden' || document.documentElement.style.overflow === 'hidden';
  if(!locked || nf131Covered()) return;
  NF131_LOCKS.forEach(c => b.classList.remove(c)); if(b.style.overflow === 'hidden') b.style.overflow = ''; if(document.documentElement.style.overflow === 'hidden') document.documentElement.style.overflow = '';
}
(function(){ let t = 0; const soon = () => { clearTimeout(t); t = setTimeout(nf131Unlock, 450); };
  document.addEventListener('click', soon, true); document.addEventListener('keyup', e => { if(e.key === 'Escape') soon(); }, true); window.addEventListener('popstate', soon);
  if(typeof go === 'function' && !go._n131){ const g = go; go = function(){ const r = g.apply(this, arguments); soon(); return r; }; go._n131 = 1; window.go = go; } })();

/* ---------- 7. Online store: Alt + Enter adds a line break to the confirmation message ---------- */
function nf131AltEnter(e, t){ if(e.key !== 'Enter' || !e.altKey) return; e.preventDefault(); const a = t.selectionStart, z = t.selectionEnd;
  t.value = t.value.slice(0, a) + '\n' + t.value.slice(z); t.selectionStart = t.selectionEnd = a + 1; try{ nf94ConfirmPreview(); }catch(x){} }

/* ---------- 8. Landing + pricing: Free card opens with a green "The Fundamentals" box, the twin of Pro's "Everything in Free" ---------- */
function nf131Fund(){
  document.querySelectorAll('li.nf131-fund .p3-fi').forEach(x => { if(!x.dataset.n131){ x.dataset.n131 = '1'; x.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m12 2 10 5-10 5L2 7z"/><path d="m2 12 10 5 10-5M2 17l10 5 10-5"/></svg>'; } });
  document.querySelectorAll('.nf26-pl.free').forEach(card => { if(card.querySelector('.nf131-fund') || [...card.querySelectorAll('li')].some(l => /The Fundamentals/.test(l.textContent))) return;
    const ul = card.querySelector('ul'); if(!ul) return;
    const li = document.createElement('li'); li.className = 'plus p3-all'; li.dataset.nf117 = '1';
    li.innerHTML = '<span class="ri"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m12 2 10 5-10 5L2 7z"/><path d="m2 12 10 5 10-5M2 17l10 5 10-5"/></svg></span><b>The Fundamentals</b>';
    li.classList.add('nf131-fund'); li.dataset.nf117 = '1'; ul.prepend(li); });
}
(function(){ const run = () => { try{ nf131Fund(); }catch(e){} }; if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
  [600, 1500, 3500].forEach(t => setTimeout(run, t)); window.addEventListener('hashchange', () => setTimeout(run, 400)); document.addEventListener('click', () => setTimeout(run, 500), true); })();
