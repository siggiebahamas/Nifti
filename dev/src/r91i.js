/* ===== Round 91: Import data =====
   One page. Five big tabs (Utang, Sales, What I owe suppliers, Expenses, Stock count).
   Type into a table that shows the columns and an example. Save keeps you on this page:
   the lines land straight in the page you use every day, and the list below shows
   everything imported so far, with Edit and Remove. No notebook reading, no other screens. */
const NF91I_K = {
  utang: {n: 1, label: 'Utang', sub: 'Customers who owe you', goes: 'Getting paid', page: 'collections', ic: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M19 8v6M22 11h-6"/>',
    cols: [{k: 'who', l: 'Customer name', ex: 'Aling Nena Store', req: 1}, {k: 'amt', l: 'Amount owed (₱)', ex: '600', t: 'n', req: 1}, {k: 'date', l: 'Date of utang', ex: '10/15/2026', t: 'd', req: 1}, {k: 'due', l: 'Pay by', ex: '12/15/2026', t: 'd', req: 1}, {k: 'phone', l: 'Phone (optional)', ex: '0917 123 4567'}]},
  sales: {n: 2, label: 'Sales', sub: 'Sales from before Nifti', goes: 'Walk-in sales', page: 'sales', ic: '<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><path d="M3 6h18M16 10a4 4 0 0 1-8 0"/>',
    cols: [{k: 'date', l: 'Date', ex: '11/03/2026', t: 'd', req: 1}, {k: 'item', l: 'Item sold', ex: 'Portland Cement 40kg', req: 1}, {k: 'q', l: 'Qty', ex: '10', t: 'n', req: 1}, {k: 'price', l: 'Price each (₱)', ex: '228', t: 'n', req: 1}, {k: 'who', l: 'Customer (blank = walk-in)', ex: 'Mang Bert'}, {k: 'paid', l: 'Paid or utang?', ex: 'Paid', opts: ['Paid', 'Utang']}]},
  bills: {n: 3, label: 'What I owe suppliers', sub: 'Unpaid supplier bills', goes: 'Expenses (bills to pay)', page: 'expenses', ic: '<rect x="1" y="3" width="15" height="13"/><path d="M16 8h4l3 3v5h-7V8z"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/>',
    cols: [{k: 'who', l: 'Supplier', ex: 'Metro Steel Co.', req: 1}, {k: 'amt', l: 'Amount you owe (₱)', ex: '30800', t: 'n', req: 1}, {k: 'date', l: 'Bill date', ex: '11/10/2026', t: 'd', req: 1}, {k: 'due', l: 'Pay by (optional)', ex: '12/10/2026', t: 'd'}, {k: 'item', l: 'Bill no. or note (optional)', ex: 'Invoice 4471'}]},
  exp: {n: 4, label: 'Expenses', sub: 'Money you spent', goes: 'Expenses', page: 'expenses', ic: '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/>',
    cols: [{k: 'date', l: 'Date', ex: '11/01/2026', t: 'd', req: 1}, {k: 'item', l: 'What for', ex: 'Electricity', req: 1}, {k: 'amt', l: 'Amount (₱)', ex: '8940', t: 'n', req: 1}, {k: 'who', l: 'Paid to (optional)', ex: 'Meralco'}, {k: 'how', l: 'Paid how', ex: 'Cash', opts: ['Cash', 'Bank', 'GCash']}]},
  stock: {n: 5, label: 'Stock count', sub: 'What you have now', goes: 'Stock', page: 'inventory', ic: '<path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><path d="M3.3 7 12 12l8.7-5M12 22V12"/>',
    cols: [{k: 'item', l: 'Item', ex: 'Portland Cement 40kg', req: 1}, {k: 'q', l: 'How many you have now', ex: '12', t: 'n', req: 1}, {k: 'unit', l: 'Unit', ex: 'bags'}, {k: 'price', l: 'Selling price (optional)', ex: '228', t: 'n'}, {k: 'cost', l: 'Cost each (optional)', ex: '205', t: 'n'}]}
};
const NF91I = {kind: (() => { try{ return localStorage.getItem('nf91-imp-kind') || 'utang'; }catch(e){ return 'utang'; } })(), rows: {}, edit: {}, err: {}, saving: false};
function nf91E(s){ return escapeHtml(String(s == null ? '' : s)); }
function nf91P(n){ return '₱' + (Math.round((Number(n) || 0) * 100) / 100).toLocaleString('en-PH', {maximumFractionDigits: 2}); }
function nf91Real(){ return typeof myBusiness !== 'undefined' && !!myBusiness; }
function nf91Rows(k){ if(!NF91I.rows[k]) NF91I.rows[k] = Array.from({length: 5}, () => ({})); return NF91I.rows[k]; }
function nf91Num(v){ const s = String(v == null ? '' : v).replace(/[₱,\s]|php/gi, ''); if(s === '') return null; const n = Number(s); return isFinite(n) ? n : NaN; }
/* mm/dd/yyyy only — anything else is flagged, so nobody saves 03/11 meaning 11 March */
function nf91Date(v){ const m = String(v || '').trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/); if(!m) return null; const mo = +m[1], d = +m[2], y = +m[3];
  if(mo < 1 || mo > 12 || d < 1 || d > 31 || y < 1990 || y > 2100) return null; const dt = new Date(Date.UTC(y, mo - 1, d)); if(dt.getUTCMonth() !== mo - 1) return null;
  return `${y}-${String(mo).padStart(2, '0')}-${String(d).padStart(2, '0')}`; }
function nf91Fmt(iso){ if(!iso) return ''; const [y, m, d] = String(iso).slice(0, 10).split('-'); return `${m}/${d}/${y}`; }
function nf91Filled(r){ return Object.keys(r).some(k => !/^_/.test(k) && String(r[k] || '').trim()); }

/* ---------- what's already imported (the masterlist) ---------- */
function nf91List(k){
  const out = [];
  try{
    if(k === 'sales') BK.sales.filter(s => s.note === 'Imported' && !s.voidedAt).forEach(s => { const l = (s.lines || [])[0] || {}; const credit = s.paidWith === 'credit';
      out.push({id: s.id, date: s.date, cells: [nf91Fmt(s.date), l.product || 'Item', String(l.qty || 1), nf91P(l.unitPrice), s.customer || 'Walk-in', credit ? 'Utang' : 'Paid'], amt: s.total,
        row: {date: nf91Fmt(s.date), item: l.product || '', q: String(l.qty || 1), price: String(l.unitPrice || ''), who: s.customer === 'Walk-in' ? '' : s.customer, paid: credit ? 'Utang' : 'Paid'}}); });
    if(k === 'exp' || k === 'bills') BK.expenses.filter(e => /^Imported/.test(e.note || '') && !e.deletedAt && ((k === 'bills') === (e.category === 'Supplier bill' && e.paidFrom === 'credit'))).forEach(e => {
      const due = ((e.note || '').match(/Pay by (\d{2}\/\d{2}\/\d{4})/) || [])[1] || '', ref = ((e.note || '').match(/· (.+)$/) || [])[1] || '';
      if(k === 'bills') out.push({id: e.id, date: e.date, cells: [e.vendor || '—', nf91P(e.amount), nf91Fmt(e.date), due || '—', ref || '—'], amt: e.amount, row: {who: e.vendor || '', amt: String(e.amount), date: nf91Fmt(e.date), due, item: ref}});
      else { const how = e.paidFrom === 'bank' ? 'Bank' : e.paidFrom === 'gcash' ? 'GCash' : 'Cash'; out.push({id: e.id, date: e.date, cells: [nf91Fmt(e.date), e.category, nf91P(e.amount), e.vendor || '—', how], amt: e.amount, row: {date: nf91Fmt(e.date), item: e.category, amt: String(e.amount), who: e.vendor || '', how}}); } });
    if(k === 'utang') (purchaseOrders || []).filter(po => po.invoice && po.invoice.opening && po.status !== 'cancelled' && /^IMP-/.test(String(po.customerRef || po.invoice.number || ''))).forEach(po => { const amt = Number(po.invoice.statedTotal) || (po.lineItems || []).reduce((a, l) => a + l.qty * l.unitPrice, 0);
      const b = (typeof buyersData !== 'undefined' ? buyersData : []).find(x => x.id === po.buyerId) || {}; const phone = b.phone || (b.outsideContact || {}).phone || '';
      const on = String(po.customerRef || po.invoice.number || '').match(/^IMP-(\d{8})/); const day = on ? `${on[1].slice(0, 4)}-${on[1].slice(4, 6)}-${on[1].slice(6, 8)}` : po.createdDate;
      const paid = (po.invoice.payments || []).length > 0;
      out.push({id: po.id, date: day, cells: [po.buyerName || b.name || '—', nf91P(amt), nf91Fmt(day), nf91Fmt(po.invoice.dueDate), phone || '—'], amt, locked: paid ? 'A payment is already recorded, so it stays.' : '',
        row: {who: po.buyerName || b.name || '', amt: String(amt), date: nf91Fmt(day), due: nf91Fmt(po.invoice.dueDate), phone}}); });
    if(k === 'stock') (inventoryData || []).filter(i => i._nf91imp || (i.meta && i.meta.imported)).forEach(i => { const m = i._nf91imp || i.meta.imported;
      out.push({id: i.id || i.code, date: m.at, cells: [i.name, String(i.onHand) + (i.unit ? ' ' + i.unit : ''), i.unit || '—', i.sellPrice ? nf91P(i.sellPrice) : '—', i.unitCost ? nf91P(i.unitCost) : '—'], amt: 0,
        row: {item: i.name, q: String(i.onHand), unit: i.unit || '', price: i.sellPrice ? String(i.sellPrice) : '', cost: i.unitCost ? String(i.unitCost) : ''}}); });
  }catch(e){ console.warn('nf91List', e); }
  return out.sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')));
}

/* ---------- the page ---------- */
function nf91Imp(kind){
  if(kind && NF91I_K[kind]){ NF91I.kind = kind; try{ localStorage.setItem('nf91-imp-kind', kind); }catch(e){} }
  const k = NF91I.kind, K = NF91I_K[k], rows = nf91Rows(k), mine = nf91List(k).map(x => Object.assign({src: 'Imported'}, x)), list = mine.concat(typeof nf92OnFile === 'function' ? nf92OnFile(k) : []), ed = NF91I.edit[k], err = NF91I.err[k] || {}, shown = (NF91I.show || {})[k] || 25;
  const tabs = Object.entries(NF91I_K).map(([key, x]) => { const n = nf91List(key).length;
    return `<button type="button" class="nf91-tab${key === k ? ' on' : ''}" onclick="nf91Imp('${key}')" aria-pressed="${key === k}"><span class="no">${x.n}</span><span class="ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${x.ic}</svg></span><span class="tl">${nf91E(x.label)}</span><span class="sb">${nf91E(x.sub)}</span><em>${n ? n + ' imported' : 'Nothing yet'}</em></button>`; }).join('');
  const filled = rows.filter(nf91Filled), tot = filled.reduce((a, r) => a + (k === 'sales' ? (nf91Num(r.q) || 0) * (nf91Num(r.price) || 0) : k === 'stock' ? 0 : (nf91Num(r.amt) || 0)), 0);
  const head = K.cols.map(c => `<th class="${c.t === 'n' ? 'n' : ''}">${nf91E(c.l)}${c.req ? '<i class="rq" title="Needed">*</i>' : ''}${c.t === 'd' ? '<span class="df">(mm/dd/yyyy)</span>' : ''}</th>`).join('');
  const cell = (r, i, c) => { const v = r[c.k] || '', bad = err[i + ':' + c.k];
    if(c.opts) return `<td><select data-r="${i}" data-k="${c.k}" onchange="nf91Set(${i}, '${c.k}', this.value)" aria-label="${nf91E(c.l)}">${c.opts.map(o => `<option ${(v || c.opts[0]) === o ? 'selected' : ''}>${o}</option>`).join('')}</select></td>`;
    return `<td${bad ? ' class="bad"' : ''}><input data-r="${i}" data-k="${c.k}" value="${nf91E(v)}" ${c.t === 'n' ? 'inputmode="decimal"' : ''} ${c.t === 'd' ? 'inputmode="numeric" maxlength="10"' : ''} placeholder="${c.t === 'd' ? 'mm/dd/yyyy' : ''}" aria-label="${nf91E(c.l)} line ${i + 1}" oninput="nf91Set(${i}, '${c.k}', this.value, this)" onkeydown="nf91Key(event, ${i}, '${c.k}')">${bad ? `<span class="em">${nf91E(bad)}</span>` : ''}</td>`; };
  const listHtml = list.length ? `<div class="nf91-tw"><table class="nf91-t nf91-ml" data-nf86all="1"><thead><tr>${K.cols.map(c => `<th class="${c.t === 'n' ? 'n' : ''}">${nf91E(c.l.replace(/ \(optional\)| \(blank = walk-in\)/, ''))}</th>`).join('')}<th>From</th><th class="act"></th></tr></thead>
      <tbody data-nf86all="1">${list.slice(0, shown).map(x => `<tr class="${x.src === 'Imported' ? 'imp' : ''}">${x.cells.map((c, j) => `<td class="${K.cols[j] && K.cols[j].t === 'n' ? 'n' : ''}">${nf91E(c)}</td>`).join('')}<td class="src"><span class="${x.src === 'Imported' ? 'is-imp' : ''}">${nf91E(x.src || '')}</span></td><td class="act">${x.locked ? `<small>${nf91E(x.locked)}</small>` : `<button type="button" class="nf91-lk" onclick="nf91Edit('${k}', '${x.id}')">Edit</button><button type="button" class="nf91-lk rm" onclick="nf91Remove('${k}', '${x.id}')">Remove</button>`}</td></tr>`).join('')}</tbody></table></div>${list.length > shown ? `<button type="button" class="nf91-lk nf92-more" onclick="NF91I.show = NF91I.show || {}; NF91I.show['${k}'] = ${shown} + 50; nf91Imp()">Show ${Math.min(50, list.length - shown)} more of ${list.length}</button>` : ''}`
    : `<p class="nf91-none">Nothing on file here yet. What you save above shows up in this list, so you can check and fix it any time.</p>`;
  const done = (() => { try{ return localStorage.getItem('nf91-setup-done-' + ((typeof myBusiness !== 'undefined' && myBusiness && myBusiness.id) || 'demo')) === '1'; }catch(e){ return false; } })();
  const body = `
    <div class="nf91-help"><div><b>Moving from a notebook or Excel?</b><span>Type your old records here once. Each kind goes straight to the page you'll use every day.</span></div>
      <div class="a"><button type="button" class="btn btn-outline" onclick="nf91SetupForMe()">We'll set it up for you</button>${done ? '' : `<button type="button" class="btn btn-outline" onclick="nf91SetupDone()">I'm done setting up</button>`}</div></div>
    <h2 class="nf91-q">1. What are you typing in?</h2>
    <div class="nf91-tabs" data-nf86all="1" role="group" aria-label="What are you typing in">${tabs}</div>
    <div class="nf91-now"><span class="no">${K.n}</span><div><span class="tl">You're typing: ${nf91E(K.label)}</span><span class="sb">${nf91E(K.sub)}. Saves to <strong>${nf91E(K.goes)}</strong>.</span></div></div>
    <h2 class="nf91-q">2. Type one line per entry</h2>
    ${ed ? `<div class="nf91-editing">Editing an entry. Saving replaces the old one. <button type="button" class="nf91-lk" onclick="nf91CancelEdit()">Cancel editing</button></div>` : ''}
    <div class="nf91-tw"><table class="nf91-t nf91-in" data-nf86all="1"><thead><tr><th class="no">#</th>${head}</tr></thead>
      <tbody data-nf86all="1"><tr class="ex"><td class="no">Example</td>${K.cols.map(c => `<td class="${c.t === 'n' ? 'n' : ''}">${nf91E(c.ex)}</td>`).join('')}</tr>
        ${rows.map((r, i) => `<tr><td class="no">${i + 1}</td>${K.cols.map(c => cell(r, i, c)).join('')}</tr>`).join('')}</tbody></table></div>
    <div class="nf91-bar"><button type="button" class="nf91-lk" onclick="nf91More()">+ Add 5 more lines</button><span class="tt" id="nf91Tot">${filled.length} line${filled.length === 1 ? '' : 's'}${tot ? ' · ' + nf91P(tot) : ''}</span>
      <button type="button" class="btn btn-primary" onclick="nf91Save()" ${NF91I.saving ? 'disabled' : ''}>${NF91I.saving ? 'Saving…' : `Save to ${nf91E(K.goes.replace(/ \(.*\)$/, ''))}`}</button></div>
    <p class="nf91-tpl">Have it in a spreadsheet already? <button type="button" class="nf91-lk" onclick="nf91Template()">Download this table</button>, fill it in, then <label class="nf91-lk">load it here<input type="file" accept=".csv,text/csv" hidden onchange="nf91Load(this)"></label>. The lines appear in the table above for you to check.</p>
    <h2 class="nf91-q">3. Everything on file: ${nf91E(K.label.toLowerCase())} <small>${list.length}</small></h2><p class="nf91-tpl">Every record Nifti has, imported or not. Lines you imported can be edited or removed here; the rest are changed on their own page.</p>
    ${listHtml}`;
  nf45Pop('nf45Old', 'Import data', body, '', {wide: true});
  const pg = document.getElementById('nf45Old'); if(pg) pg.classList.add('nf91-imp');
}
window.nf91Imp = nf91Imp;
function nf91Set(i, k, v, el){ const r = nf91Rows(NF91I.kind)[i]; if(!r) return; r[k] = v;
  if(el){ const td = el.closest('td'); if(td && td.classList.contains('bad')){ td.classList.remove('bad'); const em = td.querySelector('.em'); if(em) em.remove(); delete (NF91I.err[NF91I.kind] || {})[i + ':' + k]; } }
  const c = NF91I_K[NF91I.kind].cols.find(x => x.k === k); if(el && c && c.t === 'd'){ const d = String(v).replace(/[^\d]/g, ''); if(/^\d{2}$/.test(v) || /^\d{2}\/\d{2}$/.test(v)){ el.value = v + '/'; r[k] = el.value; } else if(d.length === 8 && !v.includes('/')){ el.value = d.slice(0, 2) + '/' + d.slice(2, 4) + '/' + d.slice(4); r[k] = el.value; } }
  const t = document.getElementById('nf91Tot'); if(t){ const kd = NF91I.kind, f = nf91Rows(kd).filter(nf91Filled), tot = f.reduce((a, x) => a + (kd === 'sales' ? (nf91Num(x.q) || 0) * (nf91Num(x.price) || 0) : kd === 'stock' ? 0 : (nf91Num(x.amt) || 0)), 0); t.textContent = `${f.length} line${f.length === 1 ? '' : 's'}${tot ? ' · ' + nf91P(tot) : ''}`; } }
function nf91Key(e, i, k){ if(e.key !== 'Enter') return; e.preventDefault(); const rows = nf91Rows(NF91I.kind); if(i + 1 >= rows.length){ rows.push({}, {}, {}); nf91Imp(); }
  setTimeout(() => { const n = document.querySelector(`#nf45Old .nf91-in [data-r="${i + 1}"][data-k="${NF91I_K[NF91I.kind].cols[0].k}"]`); if(n) n.focus(); }, 30); }
function nf91More(){ nf91Rows(NF91I.kind).push({}, {}, {}, {}, {}); nf91Imp(); }
function nf91CancelEdit(){ delete NF91I.edit[NF91I.kind]; NF91I.rows[NF91I.kind] = null; NF91I.err[NF91I.kind] = {}; nf91Imp(); }

/* ---------- check every line before anything is saved ---------- */
function nf91Check(k){
  const K = NF91I_K[k], err = {}, good = [];
  nf91Rows(k).forEach((r, i) => { if(!nf91Filled(r)) return; const o = {};
    K.cols.forEach(c => { const v = String(r[c.k] == null ? '' : r[c.k]).trim();
      if(c.opts){ o[c.k] = v || c.opts[0]; return; }
      if(!v){ if(c.req) err[i + ':' + c.k] = 'Needed'; return; }
      if(c.t === 'n'){ const n = nf91Num(v); if(!isFinite(n) || n < 0) err[i + ':' + c.k] = 'Numbers only'; else if(c.req && c.k !== 'q' && n <= 0) err[i + ':' + c.k] = 'More than 0'; else o[c.k] = n; return; }
      if(c.t === 'd'){ const d = nf91Date(v); if(!d) err[i + ':' + c.k] = 'Use mm/dd/yyyy'; else if(d > addDaysIso(APP_TODAY, c.k === 'due' ? 730 : 0)) err[i + ':' + c.k] = 'Date is in the future'; else o[c.k] = d; return; }
      o[c.k] = v.slice(0, 120); });
    if(k === 'sales' && o.q != null && o.q <= 0) err[i + ':q'] = 'More than 0';
    if(k === 'stock' && o.q != null && o.q < 0) err[i + ':q'] = '0 or more';
    if((k === 'utang' || k === 'bills') && o.due && o.date && o.due < o.date) err[i + ':due'] = 'Before the date';
    o._i = i; good.push(o); });
  return {err, good};
}
async function nf91Save(){
  const k = NF91I.kind, K = NF91I_K[k]; if(NF91I.saving) return;
  const {err, good} = nf91Check(k); NF91I.err[k] = err;
  if(!good.length){ showToast('Type at least one line first. The Example row shows what goes in each box.', 'warn'); return nf91Imp(); }
  if(Object.keys(err).length){ const n = new Set(Object.keys(err).map(x => x.split(':')[0])).size; nf91Imp(); showToast(`Fix the ${n === 1 ? 'line' : n + ' lines'} marked in red, then save again.`, 'error');
    setTimeout(() => { const b = document.querySelector('#nf45Old .nf91-in td.bad input'); if(b) b.focus(); }, 40); return; }
  NF91I.saving = true; nf91Imp();
  let ok = false, msg = '';
  try{
    const ed = NF91I.edit[k]; if(ed){ await nf91DoRemove(k, ed.id, true); }
    await nf91Write(k, good); ok = true;
  }catch(e){ msg = (e && e.message) || String(e); }
  NF91I.saving = false;
  if(!ok){ nf91Imp(); showToast(/closed/i.test(msg) ? 'That month is closed in your books. Reopen it first, or change the dates.' : "Couldn't save: " + msg, 'error'); return; }
  delete NF91I.edit[k]; NF91I.rows[k] = null; NF91I.err[k] = {};
  try{ nf91AfterWrite(k); }catch(e){}
  nf91Imp();
  showToast(`Saved ${good.length} line${good.length === 1 ? '' : 's'}. You'll see ${good.length === 1 ? 'it' : 'them'} in ${K.goes}, and in the list below.`, 'success');
  setTimeout(() => { const l = document.querySelector('#nf45Old .nf91-ml'); if(l) l.scrollIntoView({behavior: 'smooth', block: 'nearest'}); }, 120);
}
function nf91Me(){ try{ return (myTeamMember && myTeamMember.name) || selfName(); }catch(e){ return 'You'; } }
async function nf91Write(k, lines){
  const real = nf91Real(), biz = real ? myBusiness.id : null, stamp = new Date().toISOString();
  if(k === 'sales'){
    const rows = lines.map(l => { const amt = Math.round(l.q * l.price * 100) / 100, credit = l.paid === 'Utang';
      return {business_id: biz, sale_date: l.date, customer_name: l.who || 'Walk-in', line_items: [{product: l.item, qty: l.q, unitPrice: l.price, unitCost: 0}], payments: credit ? [] : [{method: 'cash', amount: amt, date: l.date}], total: amt, paid_with: credit ? 'credit' : 'cash', note: 'Imported'}; });
    if(real){ const {data, error} = await sb.from('downstream_sales').insert(rows).select(); if(error) throw error; (data || []).forEach(r => BK.sales.push(bkRowSale(r))); }
    else rows.forEach((r, i) => BK.sales.push(bkRowSale(Object.assign({id: 'imp-s-' + Date.now() + i, created_at: stamp, created_by_name: nf91Me()}, r))));
  } else if(k === 'exp' || k === 'bills'){
    const rows = lines.map(l => k === 'bills'
      ? {business_id: biz, spent_on: l.date, category: 'Supplier bill', amount: l.amt, paid_from: 'credit', vendor: l.who, note: 'Imported' + (l.due ? ' · Pay by ' + nf91Fmt(l.due) : '') + (l.item ? ' · ' + l.item : ''), status: 'approved'}
      : {business_id: biz, spent_on: l.date, category: l.item.slice(0, 40), amount: l.amt, paid_from: l.how === 'Bank' ? 'bank' : l.how === 'GCash' ? 'gcash' : 'cash', vendor: l.who || null, note: 'Imported', status: 'approved'});
    if(real){ const {data, error} = await sb.from('expenses').insert(rows).select(); if(error) throw error; (data || []).forEach(r => BK.expenses.push(bkRowExpense(r))); }
    else rows.forEach((r, i) => BK.expenses.push(bkRowExpense(Object.assign({id: 'imp-e-' + Date.now() + i, created_at: stamp, created_by_name: nf91Me()}, r))));
  } else if(k === 'utang'){
    const rows = lines.map((l, i) => ({buyer_id: null, name: l.who, phone: l.phone || null, email: null, amount: l.amt, due: l.due, ref: 'IMP-' + l.date.replace(/-/g, '') + '-' + String(Date.now()).slice(-5) + i}));
    if(real){ const {data, error} = await sb.rpc('record_opening_balances', {p_rows: rows}); if(error) throw error;
      try{ await loadMyConnections(); }catch(e){} try{ await refreshPOsById(((data && data.rows) || []).map(x => x.po_id)); }catch(e){} }
    else rows.forEach((r, i) => { let b = (buyersData || []).find(x => x.name.toLowerCase() === r.name.toLowerCase());
      if(!b){ b = {id: 'buy_imp_' + Date.now() + '_' + i, name: r.name, category: 'Customer', score: null, tier: 'mid', orders: 0, lastOrder: '—', since: APP_TODAY, isOutside: true, phone: r.phone}; buyersData.push(b); }
      const poNumber = 'PO-2026-0' + (600 + Math.floor(Math.random() * 99));
      purchaseOrders.push({id: 'po_imp_' + Date.now() + '_' + i, poNumber, buyerId: b.id, buyerName: b.name, supplierId: ME_SUPPLIER, supplierName: selfName(), type: 'local', status: 'invoiced', currency: 'PHP', taxRate: 0,
        lineItems: [{product: 'Balance from before Nifti', qty: 1, unitPrice: r.amount}], createdDate: APP_TODAY, requestedDeliveryDate: null, deliveryAddress: null, notes: 'Balance carried over from before Nifti.', customerRef: r.ref, shipping: null, customs: null, counter: null, deliveryConfirmation: null, atRisk: false, riskNote: '', documents: [],
        invoice: {number: r.ref, dueDate: r.due, issuedDate: APP_TODAY, status: 'unpaid', statedTotal: r.amount, payments: [], opening: true, attachmentName: null},
        history: [{date: APP_TODAY, time: 'Just now', actor: 'supplier', action: `📒 Balance from before Nifti: ${fmtPHP(r.amount)}, due ${stmtDate(r.due)}`}]}); });
  } else if(k === 'stock'){
    for(const l of lines){ const it = (inventoryData || []).find(x => String(x.name).trim().toLowerCase() === l.item.toLowerCase());
      const info = {at: APP_TODAY, before: it ? Number(it.onHand) || 0 : null, created: !it};
      if(real){
        if(it && it.id){ const meta = Object.assign({}, it.meta || {}, {imported: Object.assign({}, info, it.meta && it.meta.imported ? {before: it.meta.imported.before} : {})}); const up = {on_hand: l.q, meta}; if(l.unit) up.unit = l.unit; if(l.price != null) up.sell_price = l.price; if(l.cost != null) up.unit_cost = l.cost;
          const {error} = await sb.from('inventory_items').update(up).eq('id', it.id); if(error) throw error; it.onHand = l.q; it.meta = meta; if(l.unit) it.unit = l.unit; if(l.price != null) it.sellPrice = l.price; if(l.cost != null) it.unitCost = l.cost; }
        else { const {data, error} = await sb.from('inventory_items').insert({business_id: biz, sku_code: 'SKU-' + String(Date.now()).slice(-6), name: l.item, warehouse: 'main', on_hand: l.q, unit: l.unit || null, rop: 0, max_level: 0, status: 'healthy', rop_enabled: false, max_level_enabled: false, sell_price: l.price, unit_cost: l.cost, meta: {imported: info}}).select('id').single(); if(error) throw error; info.id = data && data.id; }
      } else {
        if(it){ if(!it._nf91imp) it._nf91imp = info; it.onHand = l.q; if(l.unit) it.unit = l.unit; if(l.price != null) it.sellPrice = l.price; if(l.cost != null) it.unitCost = l.cost; }
        else inventoryData.push({id: 'inv-imp-' + Date.now(), code: generateUniqueSkuCode('SKU-', inventoryData, 1000, 8999), name: l.item, warehouse: (inventoryData[0] && inventoryData[0].warehouse) || 'main', onHand: l.q, unit: l.unit || '', rop: 0, maxLevel: 0, lot: null, exp: null, status: 'healthy', supplier: 'Not set', daysLeft: null, leadTime: 5, sellPrice: l.price, unitCost: l.cost, ropEnabled: false, maxLevelEnabled: false, _nf91imp: info});
      } }
    if(real){ try{ if(typeof loadRealInventory === 'function') await loadRealInventory(); }catch(e){} }
  }
}
function nf91AfterWrite(k){ try{ if(!nf91Real()) bkSaveDemo(); }catch(e){} try{ if(typeof scheduleNiftiSave === 'function') scheduleNiftiSave(); }catch(e){} try{ if(typeof obRefreshViews === 'function') obRefreshViews(); }catch(e){} try{ nf91SyncStatus(); }catch(e){} }

/* ---------- edit and remove ---------- */
function nf91Edit(k, id){ const x = nf91List(k).find(y => String(y.id) === String(id)); if(!x) return; NF91I.kind = k; NF91I.edit[k] = {id};
  NF91I.rows[k] = [Object.assign({}, x.row), {}, {}]; NF91I.err[k] = {}; nf91Imp(); setTimeout(() => { const i = document.querySelector('#nf45Old .nf91-in [data-r="0"]'); if(i){ i.scrollIntoView({behavior: 'smooth', block: 'center'}); i.focus(); } }, 60); }
async function nf91DoRemove(k, id, quiet){
  const real = nf91Real(), now = new Date().toISOString(); let undo = null;
  if(k === 'sales'){ const s = BK.sales.find(x => String(x.id) === String(id)); if(!s) return;
    if(real){ const {error} = await sb.from('downstream_sales').update({voided_at: now, voided_by_name: nf91Me(), void_reason: 'Removed in Import data'}).eq('id', id); if(error) throw error; }
    s.voidedAt = now; undo = async () => { if(real) await sb.from('downstream_sales').update({voided_at: null, voided_by_name: null, void_reason: null}).eq('id', id); s.voidedAt = null; }; }
  else if(k === 'exp' || k === 'bills'){ const e = BK.expenses.find(x => String(x.id) === String(id)); if(!e) return;
    if(real){ const {error} = await sb.from('expenses').update({deleted_at: now, deleted_by_name: nf91Me(), delete_reason: 'Removed in Import data'}).eq('id', id); if(error) throw error; }
    e.deletedAt = now; undo = async () => { if(real) await sb.from('expenses').update({deleted_at: null, deleted_by_name: null, delete_reason: null}).eq('id', id); e.deletedAt = null; }; }
  else if(k === 'utang'){ const po = purchaseOrders.find(x => String(x.id) === String(id)); if(!po) return; const x = nf91List('utang').find(y => String(y.id) === String(id));
    if(real){ const {error} = await sb.rpc('remove_opening_balance', {p_po: id}); if(error) throw error; }
    const i = purchaseOrders.indexOf(po); if(i >= 0) purchaseOrders.splice(i, 1);
    undo = async () => { const r = x.row; await nf91Write('utang', [{who: r.who, amt: nf91Num(r.amt), date: nf91Date(r.date) || APP_TODAY, due: nf91Date(r.due) || APP_TODAY, phone: r.phone}]); }; }
  else if(k === 'stock'){ const it = inventoryData.find(x => String(x.id || x.code) === String(id)); if(!it) return; const m = it._nf91imp || (it.meta && it.meta.imported) || {}; const was = Object.assign({}, it);
    if(m.created){ if(real && it.id){ const {error} = await sb.from('inventory_items').delete().eq('id', it.id); if(error) throw error; } inventoryData.splice(inventoryData.indexOf(it), 1);
      undo = async () => { if(real){ await nf91Write('stock', [{item: was.name, q: was.onHand, unit: was.unit, price: was.sellPrice, cost: was.unitCost}]); } else inventoryData.push(was); }; }
    else { const before = m.before != null ? m.before : it.onHand, meta = Object.assign({}, it.meta || {}); delete meta.imported;
      if(real && it.id){ const {error} = await sb.from('inventory_items').update({on_hand: before, meta}).eq('id', it.id); if(error) throw error; }
      const prevOn = it.onHand, prevMeta = it.meta, prevImp = it._nf91imp; it.onHand = before; it.meta = meta; delete it._nf91imp;
      undo = async () => { if(real && it.id) await sb.from('inventory_items').update({on_hand: prevOn, meta: prevMeta}).eq('id', it.id); it.onHand = prevOn; it.meta = prevMeta; if(prevImp) it._nf91imp = prevImp; }; } }
  nf91AfterWrite(k);
  return undo;
}
async function nf91Remove(k, id){
  let undo = null; try{ undo = await nf91DoRemove(k, id); }catch(e){ showToast("Couldn't remove it: " + ((e && e.message) || e), 'error'); return; }
  nf91Imp(); const where = NF91I_K[k].goes;
  if(typeof nf84Undo === 'function') nf84Undo(`Removed. It's gone from ${where} too.`, async () => { try{ if(undo) await undo(); nf91AfterWrite(k); nf91Imp(); showToast('Brought back.', 'success'); }catch(e){ showToast("Couldn't bring it back: " + ((e && e.message) || e), 'error'); } }, 8, 'Undo');
  else showToast('Removed.', 'success');
}

/* ---------- spreadsheet template (same columns as the table) ---------- */
function nf91Csv(v){ const s = String(v == null ? '' : v); return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; }
function nf91Template(){ const K = NF91I_K[NF91I.kind]; const csv = [K.cols.map(c => nf91Csv(c.l + (c.t === 'd' ? ' (mm/dd/yyyy)' : ''))).join(','), K.cols.map(c => nf91Csv(c.ex)).join(',')].join('\r\n') + '\r\n';
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], {type: 'text/csv'})); a.download = 'Nifti - ' + K.label + ' template.csv'; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  showToast('Template saved. Keep the first row, replace the example line with yours, then load it here.', 'success'); }
async function nf91Load(input){ const f = input.files && input.files[0]; if(!f) return; let rows = [];
  try{ rows = colParseCsv(String(await f.text())); }catch(e){ showToast("Couldn't read that file. Save it as CSV and try again.", 'error'); return; }
  const K = NF91I_K[NF91I.kind]; rows = (rows || []).map(r => (r || []).map(c => String(c == null ? '' : c).trim())).filter(r => r.some(Boolean));
  if(rows.length && rows[0].join(' ').toLowerCase().includes(K.cols[0].l.toLowerCase().split(' ')[0])) rows.shift();
  rows = rows.filter(r => !(r.every((c, j) => !K.cols[j] || c === K.cols[j].ex)));
  if(!rows.length){ showToast('No lines found under the header row.', 'warn'); return; }
  const mine = nf91Rows(NF91I.kind).filter(nf91Filled); NF91I.rows[NF91I.kind] = mine.concat(rows.slice(0, 500).map(r => { const o = {}; K.cols.forEach((c, j) => { o[c.k] = r[j] || ''; }); return o; })); nf91Rows(NF91I.kind).push({}, {});
  NF91I.err[NF91I.kind] = {}; nf91Imp(); showToast(`${rows.length} line${rows.length === 1 ? '' : 's'} loaded into the table. Check them, then save.`, 'success'); }

/* ---------- setup help (moved here from Home) ---------- */
function nf91SetupForMe(){ try{ nf26OpenStart(); setTimeout(() => { const s = document.getElementById('nf30Setup'); if(s) s.scrollIntoView({behavior: 'smooth', block: 'center'}); }, 400); }catch(e){ showToast('Message us from Help and we will set it up with you.', 'success'); } }
function nf91SetupDone(){ try{ localStorage.setItem('nf91-setup-done-' + ((typeof myBusiness !== 'undefined' && myBusiness && myBusiness.id) || 'demo'), '1'); }catch(e){}
  nf91Side(); nf91Imp(); showToast('Done. Import data now lives in Settings, out of your daily menu.', 'success'); }
function nf91SetupIsDone(){ try{ return localStorage.getItem('nf91-setup-done-' + ((typeof myBusiness !== 'undefined' && myBusiness && myBusiness.id) || 'demo')) === '1'; }catch(e){ return false; } }

/* the old entry points all open this page; the notebook reader is gone */
nf45Old = function(){ nf91Imp(); }; window.nf45Old = nf45Old;
nf45OldType = function(){ nf91Imp(); }; window.nf45OldType = nf45OldType;
nf22NbOpen = function(){ nf91Imp(); }; window.nf22NbOpen = nf22NbOpen;
if(typeof nf47Read === 'function'){ nf47Read = function(){ nf91Imp(); }; window.nf47Read = nf47Read; }
try{ NF50P.oldrecords.name = 'Import data'; }catch(e){}
function nf91NoNotebook(){ const nb = document.getElementById('nf22Nb'); if(nb) nb.remove(); }
/* sidebar: "Import data" under Others while setting up; after "I'm done setting up" it lives in Settings */
function nf91Side(){ const b = document.getElementById('nf73RecLink'); if(!b) return; const done = nf91SetupIsDone();
  const want = done ? 'none' : ''; if(b.style.display !== want) b.style.display = want;
  const lb = b.querySelector('b'); if(lb && lb.textContent !== 'Import data'){ lb.textContent = 'Import data'; }
  if(!done && !b.querySelector('.nf91-chip')){ const c = document.createElement('span'); c.className = 'nf91-chip'; c.textContent = 'Setup'; b.appendChild(c); }
  if(b.title !== 'Type in your old records') b.title = 'Type in your old records'; }
function nf91SettingsLink(){ const pg = document.getElementById('page-settings'); if(!pg || !pg.classList.contains('active') || document.getElementById('nf91SetImp')) return;
  const host = document.getElementById('nf90Pages') || pg.querySelector('.panel-card, .card'); if(!host) return;
  const d = document.createElement('div'); d.id = 'nf91SetImp'; d.className = 'panel-card nf91-setimp';
  d.innerHTML = `<div><b>Import data</b><span>Type in old utang, sales, supplier bills, expenses and stock counts.</span></div><button type="button" class="btn btn-outline" onclick="nf91Imp()">Open Import data</button>`;
  host.after(d); }
setInterval(() => { try{ nf91NoNotebook(); nf91Side(); nf91SettingsLink(); }catch(e){} }, 1000);
try{ NF45_AFTER.push(() => { try{ nf91NoNotebook(); nf91Side(); }catch(e){} }); }catch(e){}
try{ NF26_FIND.forEach(f => { if(f.p === '@records'){ f.t = 'Import data'; f.d = 'Type in old utang, sales, bills, expenses and stock'; } }); }catch(e){}
