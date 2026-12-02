/* ===== Round 92 ===== */
function nf92E(s){ return escapeHtml(String(s == null ? '' : s)); }
function nf92Demo(){ return !(typeof myBusiness !== 'undefined' && myBusiness); }

/* ================= STOCK: bar = what's on the shelf out of YOUR full level; colour = status; label = "240 pcs" ================= */
/* reorder level you set also turns an item red, so changing it always does something */
nf91Risk = function(days, on, rop){ const L = srLevels(); if(days == null) return rop && on <= rop ? 'r' : 'n'; return days <= L.red ? 'r' : days <= L.yellow ? 'y' : 'g'; };
window.nf91Risk = nf91Risk;
function nf92Full(it){ const m = Number(it && it.maxLevel) || 0, on = Number(it && it.onHand) || 0; return m > 0 ? Math.max(m, 1) : Math.max(on, (Number(it && it.rop) || 0) * 2, 1); }
function nf92Pct(it, on){ return Math.max(2, Math.min(100, (Number(on) || 0) / nf92Full(it) * 100)); }
function nf92Unit(it){ return (it && it.unit) || 'pcs'; }
/* demo: shelves about 80% full (240 on hand → full level 300) */
const NF92_DEMO_DAYS = {'Portland Cement 40kg': 4, 'Structural I-Beams': 75};
function nf92DemoFull(){ if(!nf92Demo() || window._nf92Full || typeof inventoryData === 'undefined' || inventoryData.length > 6 || !inventoryData.length) return;
  inventoryData.forEach(i => { const want = NF92_DEMO_DAYS[i.name]; if(want){ let rate = null; try{ rate = srRate(i.name); }catch(e){} if(rate > 0) i.onHand = Math.max(1, Math.round(rate * want)); }
    const on = Number(i.onHand) || 0; if(on > 0){ i.maxLevel = Math.max(5, Math.round(on / 0.8 / 5) * 5); i.maxLevelEnabled = true; } }); window._nf92Full = true;
  try{ nf91SyncStatus(); }catch(e){} try{ if(document.querySelector('#page-inventory.active')) renderInventoryTable(); srRefresh(); }catch(e){} }
/* demo items show exactly the days asked for (rounding pieces can't hit it exactly) */
(function(){ const base = srRows; srRows = function(){ const rows = base.apply(this, arguments); if(!nf92Demo() || !window._nf92Full) return rows;
  return rows.map(r => { const want = NF92_DEMO_DAYS[r.name]; if(want && r.on > 0){ r.rate = r.on / want; r.days = want; r.risk = nf91Risk(want, r.on, 0); r.orderIn = Math.floor(want - srLevels().red); r.suggest = Math.max(0, Math.ceil(r.rate * (r.lead + 30) - r.on)); } return r; }); }; window.srRows = srRows; })();
setInterval(() => { try{ nf92DemoFull(); }catch(e){} }, 1000);
const NF92_COL = {r: '#D92D20', y: '#FFEF00', g: '#1F9D55', n: '#94A3B8'};
/* Home "What runs out": each row's bar becomes on hand ÷ full level, with a tick at the reorder level */
(function(){ const base = srSection; srSection = function(){ let h = base.apply(this, arguments); let rows = []; try{ rows = srRows(); }catch(e){ return h; }
  h = h.replace(/(srToggle\('([^']+)'\)">[\s\S]*?)<span class="sr-t"[^>]*>[\s\S]*?<\/span>/g, (m, pre, code) => { const r = rows.find(x => x.code === code), it = (inventoryData || []).find(i => i.code === code); if(!r || !it) return m;
      const pct = nf92Pct(it, r.on);
      return pre + `<span class="sr-t" aria-hidden="true"><i style="width:${pct.toFixed(1)}%"></i></span>`; });
  return h; }; window.srSection = srSection; })();
/* Home panel: full level + reorder level, both editable, saved straight away */
async function nf92SetLevel(code, field, v){ const it = (inventoryData || []).find(i => i.code === code); if(!it) return; const n = Math.max(0, Math.round(Number(v) || 0));
  if(field === 'max'){ it.maxLevel = n; it.maxLevelEnabled = n > 0; } else { it.rop = n; it.ropEnabled = true; }
  try{ if(!nf92Demo() && it.id){ await sb.from('inventory_items').update(field === 'max' ? {max_level: n, max_level_enabled: n > 0} : {rop: n, rop_enabled: true}).eq('id', it.id); } }catch(e){}
  try{ if(typeof scheduleNiftiSave === 'function') scheduleNiftiSave(); }catch(e){} try{ nf91SyncStatus(); }catch(e){} try{ srRefresh(); }catch(e){} try{ if(document.querySelector('#page-inventory.active')) renderInventoryTable(); }catch(e){}
  showToast(field === 'max' ? `Full level for ${it.name}: ${n} ${nf92Unit(it)}. The bar now measures against this.` : `${it.name} turns red at ${n} ${nf92Unit(it)} or less.`, 'success'); }
nf90SetRop = function(code, v){ return nf92SetLevel(code, 'rop', v); }; window.nf90SetRop = nf90SetRop;
(function(){ const base = srPanel; srPanel = function(r){ let h = base.apply(this, arguments); const it = (inventoryData || []).find(i => i.code === r.code) || {}, u = nf92E(nf92Unit(it));
  h = h.replace(/<div class="ed"><small>Reorder when down to<\/small>[\s\S]*?<\/b><\/div>/, `<div class="ed"><small>Full level (bar = 100%)</small><b><input type="number" min="0" inputmode="numeric" value="${nf92Full(it)}" aria-label="Full level" onchange="nf92SetLevel('${r.code}', 'max', this.value)"> ${u}</b></div>`);
  return h; }; window.srPanel = srPanel; })();
/* Stock table: one number ("240 pcs"), bar measured against the full level, colour = status */
function nf92StockCells(){ const tb = document.querySelector('#page-inventory table tbody'); if(!tb) return; let rows = []; try{ rows = srRows(); }catch(e){ return; }
  [...tb.querySelectorAll(':scope > tr')].forEach(tr => { const cell = tr.querySelector('.stock-cell'); if(!cell) return; const r = rows.find(x => tr.textContent.includes(x.name)); if(!r) return; const it = inventoryData.find(i => i.code === r.code); if(!it) return;
    const pct = nf92Pct(it, r.on), lab = `${r.on} ${nf92Unit(it)}`, fill = cell.querySelector('.bar-fill'), sub = cell.querySelector('.inv-row-sub');
    if(fill && fill.style.width !== pct.toFixed(1) + '%') fill.style.width = pct.toFixed(1) + '%';
    if(sub && /^\s*\d+(\.\d+)?\s*\/\s*\d+/.test(sub.textContent) && sub.textContent !== lab) sub.textContent = lab; }); }
(function(){ const b = renderInventoryTable; renderInventoryTable = function(){ const x = b.apply(this, arguments); try{ nf92StockCells(); nf92StockTidy(); }catch(e){} return x; }; window.renderInventoryTable = renderInventoryTable; })();
/* Stock page: no "Count all stock"; Add items = type or import only */
function nf92StockTidy(){ const pg = document.getElementById('page-inventory'); if(!pg) return;
  pg.querySelectorAll('button').forEach(b => { if(/^Count all stock$/.test(b.textContent.trim()) && b.style.display !== 'none') b.style.setProperty('display', 'none', 'important'); }); }
setInterval(() => { try{ if(document.querySelector('#page-inventory.active')){ nf92StockCells(); nf92StockTidy(); } nf92AddItemsTidy(); }catch(e){} }, 900);
function nf92AddItemsTidy(){ }

/* ================= Order popup "More": photos fold away (optional), the important parts first ================= */
(function(){ const base = nfOpCardHtml; nfOpCardHtml = function(o, sell){ return `<details class="nf92-ph"><summary><b>Photos and proof</b><span>Optional. Add a photo of the signed receipt if you have one.</span></summary>${base.apply(this, arguments)}</details>`; }; window.nfOpCardHtml = nfOpCardHtml; })();

/* ================= PAYROLL ================= */
/* the "People on payroll" box was being cut by the 3-example limit */
function nf92PayrollPills(){ const pg = document.getElementById('page-payroll'); if(!pg || !pg.classList.contains('active')) return;
  pg.querySelectorAll('.nf86-cut').forEach(e => { const c = e.parentElement; if(c && c.dataset.nf86all !== '1') c.dataset.nf86all = '1'; e.classList.remove('nf86-cut'); });
  pg.querySelectorAll('.nf86-seeall').forEach(b => b.remove()); }
setInterval(() => { try{ nf92PayrollPills(); }catch(e){} }, 800);
/* Pay your staff: entries. One entry = one pay (rate, days, extras, deductions) + the names it applies to. */
const NF92P = {g: null};
function nf92PrBlank(){ return {basis: 'day', rate: '', days: '', extra: '', contrib: '', other: '', names: []}; }
function nf92PrFrom(){ if(!PRF.id){ const g = nf92PrBlank(); g.names = PRF.lines.map(l => String(l.staff_name || '').trim()).filter(Boolean); return [g]; } const by = {}, out = [];
  PRF.lines.forEach(l => { const n = String(l.staff_name || '').trim(); if(!n) return; const filled = Number(l.rate) > 0;
    const k = filled ? [l.basis || 'day', l.rate, l.days, l.extra || '', l.contrib_employee || '', l.other_deduct || ''].join('|') : 'empty';
    if(!by[k]){ by[k] = {basis: l.basis || 'day', rate: filled ? String(l.rate) : '', days: filled ? String(l.days || '') : '', extra: filled ? String(l.extra || '') : '', contrib: filled ? String(l.contrib_employee || '') : '', other: filled ? String(l.other_deduct || '') : '', names: []}; out.push(by[k]); }
    by[k].names.push(n); });
  return out.length ? out : [nf92PrBlank()]; }
function nf92PrPeople(){ const s = new Set(); (NF92P.all || []).forEach(n => s.add(n)); PRF.lines.forEach(l => { if(String(l.staff_name || '').trim()) s.add(String(l.staff_name).trim()); }); return [...s]; }
function nf92PrSync(){ if(!NF92P.g) return; const keep = {}; (NF92P.base || []).forEach(l => { keep[l.staff_name] = l; });
  PRF.lines = NF92P.g.flatMap(g => g.names.map(n => Object.assign({contrib_employer: '', note: ''}, keep[n] || {}, {staff_name: n, basis: g.basis, rate: g.rate, days: g.days, extra: g.extra, contrib_employee: g.contrib, other_deduct: g.other, vale_deduct: keep[n] ? keep[n].vale_deduct || '' : ''}))); }
function nf92PrLine(g, n){ const k = (NF92P.base || []).find(l => l.staff_name === n) || {}; return {basis: g.basis, rate: g.rate, days: g.days, extra: g.extra, contrib_employee: g.contrib, other_deduct: g.other, vale_deduct: k.vale_deduct || ''}; }
(function(){ const old = prFormRender; prFormRender = function(){
  if(PRF.orig) return old.apply(this, arguments);   // corrections keep the per-person form with the old values shown
  if(!NF92P.g || NF92P.run !== PRF){ NF92P.run = PRF; NF92P.base = PRF.lines.map(l => Object.assign({}, l)); NF92P.all = PRF.lines.map(l => String(l.staff_name || '').trim()).filter(Boolean); NF92P.g = nf92PrFrom(); }
  nf92PrSync(); const tot = Math.max(0, PRF.lines.reduce((a, l) => a + Math.max(0, prCalc(l).net), 0)), inAny = new Set(NF92P.g.flatMap(g => g.names)), left = nf92PrPeople().filter(n => !inAny.has(n));
  const m = String(APP_TODAY).slice(0, 7), pm = bkPrevMonth(m), eomOf = mm => { const x = new Date(mm + '-01T00:00:00'); return new Date(x.getFullYear(), x.getMonth() + 1, 0).toLocaleDateString('en-CA'); };
  const periods = [[pm + '-16', eomOf(pm)], [m + '-01', m + '-15'], [m + '-16', eomOf(m)]], pl = ([a, b]) => new Date(a + 'T00:00:00').toLocaleDateString('en-PH', {month: 'short', day: 'numeric'}) + '–' + Number(b.slice(8, 10));
  const inp = (gi, k, ph, peso, lab) => `<label><small>${lab}</small><span class="nf86-pin">${peso ? '<em>₱</em>' : ''}<input inputmode="decimal" value="${nf92E(NF92P.g[gi][k] || '')}" placeholder="${ph}" oninput="NF92P.g[${gi}].${k}=this.value; nf92PrLive()"></span></label>`;
  const entry = (g, gi) => { const one = nf92PrLine(g, g.names[0] || ''), c = prCalc(Object.assign({}, one, {vale_deduct: ''})), sum = g.names.reduce((a, n) => a + Math.max(0, prCalc(nf92PrLine(g, n)).net), 0);
    return `<section class="nf92-pe"><div class="h"><b>Entry ${gi + 1}</b><span>${g.names.length} ${g.names.length === 1 ? 'person' : 'people'} · total <b id="nf92PeT${gi}">${bkPeso(sum)}</b></span>${NF92P.g.length > 1 ? `<button type="button" class="x" onclick="NF92P.g.splice(${gi},1); prFormRender()" aria-label="Remove entry">Remove entry</button>` : ''}</div>
      <div class="pay"><div class="seg"><button type="button" class="${g.basis !== 'month' ? 'on' : ''}" onclick="NF92P.g[${gi}].basis='day'; prFormRender()">Per day</button><button type="button" class="${g.basis === 'month' ? 'on' : ''}" onclick="NF92P.g[${gi}].basis='month'; prFormRender()">Per month</button></div>
        <div class="grps"><div class="grp add"><span class="gl">+ Pay</span><div class="g3">${inp(gi, 'rate', '0', 1, g.basis === 'month' ? 'Monthly rate' : 'Daily rate')}${inp(gi, 'days', g.basis === 'month' ? '0.5' : '0', 0, g.basis === 'month' ? 'Months (0.5 = half)' : 'Days worked')}${inp(gi, 'extra', '0', 1, 'Overtime or extra')}</div></div>
          <div class="grp sub"><span class="gl">− Takes off</span><div class="g2">${inp(gi, 'contrib', '0', 1, "Gov't contributions")}${inp(gi, 'other', '0', 1, 'Other deductions')}</div></div></div>
        <div class="each" id="nf92PeE${gi}">Each person: pay <b>${bkPeso(c.gross)}</b> − deductions <b>${bkPeso((Number(g.contrib) || 0) + (Number(g.other) || 0))}</b> = take home <b>${bkPeso(c.net)}</b></div></div>
      <div class="who"><span class="lb">Applies to</span>${g.names.map((n, ni) => { const v = Number(((NF92P.base || []).find(l => l.staff_name === n) || {}).vale_deduct) || 0; return `<span class="chip">${nf92E(n)}${v ? ` <small>− ${bkPeso(v)} advance</small>` : ''}<button type="button" onclick="NF92P.g[${gi}].names.splice(${ni},1); prFormRender()" aria-label="Remove ${nf92E(n)}">✕</button></span>`; }).join('')}
        ${left.length ? `<select onchange="if(this.value==='*'){ NF92P.g[${gi}].names.push(...nf92PrLeft()); } else if(this.value){ NF92P.g[${gi}].names.push(this.value); } prFormRender()" aria-label="Add a person"><option value="">+ Add people</option>${left.length > 1 ? `<option value="*">Everyone not in an entry (${left.length})</option>` : ''}${left.map(n => `<option>${nf92E(n)}</option>`).join('')}</select>` : ''}
        <span class="nw"><input placeholder="New name" aria-label="New name" onkeydown="if(event.key==='Enter'&&this.value.trim()){ NF92P.all.push(this.value.trim()); NF92P.g[${gi}].names.push(this.value.trim()); prFormRender(); }"></span></div></section>`; };
  slModal('prModal', `<div class="sl-sheet-h"><b>${PRF.id ? 'Payroll (draft)' : 'Pay your staff'}</b><button class="sl-x" onclick="slClose('prModal')">✕</button></div>
    <div class="nf86-prf nf92-prf">
      <div class="per"><span class="lb">Pay period</span><div class="qk">${periods.map(p => `<button type="button" class="${PRF.from === p[0] && PRF.to === p[1] ? 'on' : ''}" onclick="PRF.from='${p[0]}'; PRF.to='${p[1]}'; prFormRender()">${pl(p)}</button>`).join('')}</div>
        <div class="dt"><input type="date" value="${PRF.from}" onchange="PRF.from=this.value" aria-label="From"><span>to</span><input type="date" value="${PRF.to}" onchange="PRF.to=this.value" aria-label="To"></div></div>
      <p class="nf92-tip">People with the same pay go in one entry. Someone with a different rate or days? Remove them here and add a new entry for them.</p>
      ${NF92P.g.map(entry).join('')}
      <button type="button" class="nf86-add" onclick="NF92P.g.push(nf92PrBlank()); prFormRender()">+ Add an entry (different pay)</button>
      ${left.length ? `<div class="nf92-left"><b>Not in any entry, so not paid this time:</b> ${left.map(nf92E).join(', ')}</div>` : ''}
      <div class="tot"><span>Total take-home pay · ${inAny.size} ${inAny.size === 1 ? 'person' : 'people'}</span><b id="prTot">${bkPeso(tot)}</b></div>
      <div class="pf"><span class="lb">Paid from</span><span class="seg">${[['cash', 'Cash drawer'], ['gcash', 'GCash'], ['bank', 'Bank']].map(([k, l]) => `<button type="button" class="${(PRF.payFrom || 'cash') === k ? 'on' : ''}" onclick="PRF.payFrom='${k}'; prFormRender()">${l}</button>`).join('')}</span></div>
      <div class="sl-err" id="prErr">${nf92E(PRF.err || '')}</div>
      <div class="ac"><button class="btn btn-outline" onclick="nf92PrSync(); prSave(false)" ${PRF.saving ? 'disabled' : ''}>Save as draft</button><button class="btn btn-primary" onclick="nf92PrSync(); nf86PrPay()" ${PRF.saving ? 'disabled' : ''}>${PRF.saving ? 'Saving…' : `Pay ${bkPeso(tot)} now`}</button></div>
    </div>`);
  const sh = document.querySelector('#prModal .sl-sheet'); if(sh) sh.classList.add('nf86-sheet', 'nf92-sheet'); };
  prFormRender._nf86 = 1; window.prFormRender = prFormRender; })();
function nf92PrLeft(){ const inAny = new Set(NF92P.g.flatMap(g => g.names)); return nf92PrPeople().filter(n => !inAny.has(n)); }
function nf92PrLive(){ nf92PrSync(); NF92P.g.forEach((g, gi) => { const one = nf92PrLine(g, g.names[0] || ''), c = prCalc(Object.assign({}, one, {vale_deduct: ''})), sum = g.names.reduce((a, n) => a + Math.max(0, prCalc(nf92PrLine(g, n)).net), 0);
    const e = document.getElementById('nf92PeE' + gi); if(e) e.innerHTML = `Each person: pay <b>${bkPeso(c.gross)}</b> − deductions <b>${bkPeso((Number(g.contrib) || 0) + (Number(g.other) || 0))}</b> = take home <b>${bkPeso(c.net)}</b>`;
    const t = document.getElementById('nf92PeT' + gi); if(t) t.textContent = bkPeso(sum); });
  const tot = PRF.lines.reduce((a, l) => a + Math.max(0, prCalc(l).net), 0), t = document.getElementById('prTot'); if(t) t.textContent = bkPeso(tot);
  const b = document.querySelector('#prModal .nf92-prf .ac .btn-primary'); if(b && !PRF.saving) b.textContent = `Pay ${bkPeso(tot)} now`; }
(function(){ const s = prSave; prSave = function(){ try{ if(!PRF.orig) nf92PrSync(); }catch(e){} return s.apply(this, arguments); }; window.prSave = prSave; })();
(function(){ const n = prNew; prNew = function(){ NF92P.g = null; return n.apply(this, arguments); }; window.prNew = prNew; const o = prOpenRun; prOpenRun = function(){ NF92P.g = null; return o.apply(this, arguments); }; window.prOpenRun = prOpenRun; })();
/* Getting paid: status chips carry their word as a key so each gets its own colour */
function nf92Chips(){ document.querySelectorAll('#page-collections .rw > .chip:not([data-k])').forEach(c => { c.dataset.k = c.textContent.trim().toLowerCase(); }); }
setInterval(() => { try{ if(document.querySelector('#page-collections.active')) nf92Chips(); }catch(e){} }, 900);

/* ================= Import data: the list shows everything on file, not only what was imported ================= */
function nf92Fd(d){ try{ return nf91Fmt(String(d || '').slice(0, 10)); }catch(e){ return String(d || ''); } }
function nf92OnFile(k){ const out = [], P = n => nf91P(n);
  try{
    if(k === 'sales') bkLiveSales().filter(s => s.note !== 'Imported').forEach(s => { const l = (s.lines || [])[0] || {}, more = (s.lines || []).length > 1 ? ` +${s.lines.length - 1} more` : '';
      out.push({id: s.id, date: s.date, src: 'Walk-in sales', locked: '—', cells: [nf92Fd(s.date), (l.product || 'Item') + more, String(l.qty || ''), P(l.unitPrice), s.customer || 'Walk-in', s.paidWith === 'credit' ? 'Utang' : 'Paid']}); });
    if(k === 'exp') BK.expenses.filter(e => !e.deletedAt && !/^Imported/.test(e.note || '') && !(e.category === 'Supplier bill' && e.paidFrom === 'credit')).forEach(e => {
      out.push({id: e.id, date: e.date, src: 'Expenses', locked: '—', cells: [nf92Fd(e.date), e.category, P(e.amount), e.vendor || '—', e.paidFrom === 'bank' ? 'Bank' : e.paidFrom === 'gcash' ? 'GCash' : e.paidFrom === 'credit' ? 'Not paid yet' : 'Cash']}); });
    if(k === 'bills'){ BK.expenses.filter(e => !e.deletedAt && !/^Imported/.test(e.note || '') && e.category === 'Supplier bill' && e.paidFrom === 'credit').forEach(e => out.push({id: e.id, date: e.date, src: 'Expenses', locked: '—', cells: [e.vendor || '—', P(e.amount), nf92Fd(e.date), '—', e.note || '—']}));
      (typeof getBuyerPOs === 'function' ? getBuyerPOs() : []).filter(po => po.invoice && po.status !== 'cancelled').forEach(po => { let bal = 0; try{ bal = computeInvoicePayments(po).balance; }catch(e){} if(!(bal > 0.5)) return;
        out.push({id: po.id, date: po.invoice.issuedDate || po.createdDate, src: 'Delivery orders', locked: '—', cells: [po.supplierName || '—', P(bal), nf92Fd(po.invoice.issuedDate || po.createdDate), nf92Fd(po.invoice.dueDate) || '—', String(po.poNumber || '').replace(/^PO-\d{4}-/, 'Order ')]}); }); }
    if(k === 'utang'){ (typeof getSupplierPOs === 'function' ? getSupplierPOs() : []).filter(po => po.invoice && po.status !== 'cancelled' && !/^IMP-/.test(String(po.customerRef || po.invoice.number || ''))).forEach(po => { let bal = 0; try{ bal = computeInvoicePayments(po).balance; }catch(e){} if(!(bal > 0.5)) return;
        out.push({id: po.id, date: po.invoice.issuedDate || po.createdDate, src: po.invoice.opening ? 'Getting paid (balance from before)' : 'Delivery orders', locked: '—', cells: [po.buyerName || '—', P(bal), nf92Fd(po.invoice.issuedDate || po.createdDate), nf92Fd(po.invoice.dueDate) || '—', '—']}); });
      bkLiveSales().filter(s => s.paidWith === 'credit' && s.note !== 'Imported').forEach(s => { const paid = (s.payments || []).reduce((a, p) => a + (Number(p.amount) || 0), 0), bal = (Number(s.total) || 0) - paid; if(!(bal > 0.5)) return;
        out.push({id: s.id, date: s.date, src: 'Walk-in sales (utang)', locked: '—', cells: [s.customer || 'Walk-in', P(bal), nf92Fd(s.date), '—', '—']}); }); }
    if(k === 'stock') (inventoryData || []).filter(i => !(i._nf91imp || (i.meta && i.meta.imported))).forEach(i => out.push({id: i.code, date: '', src: 'Stock', locked: '—', cells: [i.name, String(i.onHand) + ' ' + (i.unit || 'pcs'), i.unit || 'pcs', i.sellPrice ? P(i.sellPrice) : '—', i.unitCost ? P(i.unitCost) : '—']}));
  }catch(e){ console.warn('nf92OnFile', e); }
  return out.sort((a, b) => String(b.date || '').localeCompare(String(a.date || ''))); }

/* ================= Links in reminders: set the official web address here once it's live (e.g. 'https://nifti.ph/').
   Every reminder, pay link and store link then uses it. Each customer's link stays unique (#ut/<their code>). ================= */
const NIFTI_PUBLIC_URL = '';
appBaseUrl = function(){ return NIFTI_PUBLIC_URL || (location.origin + location.pathname); }; window.appBaseUrl = appBaseUrl;
