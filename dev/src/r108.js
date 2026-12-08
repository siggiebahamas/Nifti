/* ================= Round 108 ================= */
const nf108E = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const nf108P = n => '₱' + Math.round(Math.abs(Number(n) || 0)).toLocaleString('en-PH');

/* ---------- 1. Pages settle at once: the demo "3 examples" trim runs right after a page draws, not a second later ---------- */
try{ NF45_AFTER.unshift(() => { try{ if(typeof nf86Cap === 'function'){ NF86C.key = ''; NF86C.at = Date.now(); nf86Cap(); } }catch(e){} }); }catch(e){}
try{ const _g = go; go = function(){ const r = _g.apply(this, arguments); try{ requestAnimationFrame(() => { try{ NF86C.key = ''; nf86Cap(); nf107Pay && nf107Pay(); nf108Pay(); }catch(e){} }); }catch(e){} return r; }; window.go = go; }catch(e){}

/* ---------- 2. Menu: Deliveries is now Shipping routes (not confused with Delivery orders) ---------- */
try{ NF20_GROUPS.forEach(g => g.items.forEach(it => { if(it[0] === 'routes') it[1] = 'Shipping routes'; })); }catch(e){}
function nf108Names(){
  document.querySelectorAll('#view-app .nav-item[data-page="routes"] span:not(.nav-badge)').forEach(s => { if(s.textContent !== 'Shipping routes') s.textContent = 'Shipping routes'; });
  const h = document.querySelector('#page-routes .page-head h1'); if(h){ const n = [...h.childNodes].find(x => x.nodeType === 3); if(n && n.textContent.trim() !== 'Shipping routes') n.textContent = 'Shipping routes '; }
}

/* ---------- 3. Payments: Owed to you shows who is due right under the total; both sides mirror ---------- */
function nf108Pay(){
  const pg = document.querySelector('#page-collections.active'); if(!pg) return;
  pg.classList.add('nf108-pay');
  pg.querySelectorAll('.nf-half-buyer section.panel-card').forEach(sc => { if(!sc.classList.contains('nf108-bills') && /Bills, oldest first/.test((sc.querySelector('h2, .panel-head') || sc).textContent)) sc.classList.add('nf108-bills'); });
  pg.querySelectorAll('.nf107-see').forEach(e => { if(e.parentNode) e.parentNode.removeChild(e); });
  // supplier bills sit right under "You owe suppliers"; a note explains money already sent
  const sup = pg.querySelector('.nf-half-buyer .nf93-th');
  if(sup && !sup.querySelector('.nf108-sent')){
    const sx = [...sup.querySelectorAll('.nf96-sx > div')].find(d => /Sent, not confirmed/i.test(d.textContent));
    const v = sx ? Number(((sx.querySelector('b') || {}).textContent || '').replace(/[^\d.]/g, '')) : 0;
    const tot = Number(((sup.querySelector('.top span') || {}).textContent || '').replace(/[^\d.]/g, ''));
    if(v > 0 && tot > 0) sup.querySelector('.top').insertAdjacentHTML('afterend', `<p class="nf108-sent">${nf108P(v)} of this is already paid and waiting for the supplier to confirm. Once they do, you owe <b>${nf108P(tot - v)}</b>.</p>`);
  }
}

/* ---------- 4. Walk-in: Pending days can be counted later or marked "No sales"; today is clearly today ---------- */
const NF108 = {countDay: null};
function nf108PendLabel(){
  document.querySelectorAll('#mhDrawer .nf104-d.s-none .ss').forEach(ss => { const t = [...ss.childNodes].find(n => n.nodeType === 3); if(t && /Not counted/.test(t.textContent)) t.textContent = 'Pending'; });
  document.querySelectorAll('#mhDrawer .nf104-d.s-none:not(.nf104-today)').forEach(d => { if(d.dataset.nf108) return; const dn = Number((d.querySelector('.dn') || {}).textContent) || 0; if(!dn || typeof MH === 'undefined') return;
    const k = MH.cal.y + '-' + String(MH.cal.m).padStart(2, '0') + '-' + String(dn).padStart(2, '0'); if(k >= APP_TODAY) return; d.dataset.nf108 = '1'; d.classList.add('nf108-pendday'); d.style.cursor = 'pointer';
    d.addEventListener('click', e => { e.preventDefault(); try{ NF30C.day = k; NF108.countDay = null; nf108Redraw(); const b = document.getElementById('nf30Day'); if(b) b.scrollIntoView({behavior: 'smooth', block: 'nearest'}); }catch(er){} }); });
  document.querySelectorAll('#mhDrawer .nf104-sum .s-none .tx b').forEach(b => { if(b.textContent !== 'Pending') b.textContent = 'Pending'; });
  // days marked "No sales" read as such
  let by = {}; try{ by = mhCounts(); }catch(e){}
  document.querySelectorAll('#mhDrawer .nf104-d:not(.s-none)').forEach(d => { const dn = Number((d.querySelector('.dn') || {}).textContent) || 0; if(!dn || typeof MH === 'undefined') return;
    const k = MH.cal.y + '-' + String(MH.cal.m).padStart(2, '0') + '-' + String(dn).padStart(2, '0'), c = by[k]; if(!c) return;
    const ns = c.recs.some(r => /no sales/i.test(String(r.note || r.reviewNote || ''))); if(!ns) return;
    d.classList.add('nf108-nosale'); const t = [...(d.querySelector('.ss') || {childNodes: []}).childNodes].find(n => n.nodeType === 3); if(t && t.textContent !== 'No sales') t.textContent = 'No sales'; });
}
try{ const _d = nf30DayHtml; nf30DayHtml = function(k){
  let c = null; try{ c = mhCounts()[k]; }catch(e){}
  if(c && c.recs.some(r => /no sales/i.test(String(r.note || r.reviewNote || '')))){ const lab0 = typeof mhLabel === 'function' ? mhLabel(k) : k; return `<div class="nf30-dh"><b>${nf108E(lab0)}</b><span class="nf30-st n">No sales</span></div><div class="nf108-pend"><p>Marked as a day with no sales by ${nf108E((typeof mhFull === 'function' ? mhFull(c.by) : c.by) || 'staff')}.</p></div>`; }
  if(c || k >= APP_TODAY) { if(k === APP_TODAY) NF108.countDay = null; return _d.apply(this, arguments); }
  const lab = typeof mhLabel === 'function' ? mhLabel(k) : k;
  if(NF108.countDay === k) return `<div class="nf30-dh"><b>${nf108E(lab)}</b><span class="nf30-st n">Counting now</span></div><p class="nf108-ph">Count what was in the drawer at closing on ${nf108E(lab)}, then save.</p><div id="nf30FormHost"></div>`;
  return `<div class="nf30-dh"><b>${nf108E(lab)}</b><span class="nf30-st n">Pending</span></div>
    <div class="nf108-pend"><p>Nobody counted the drawer on ${nf108E(lab)}. You can still fix it.</p>
      <div class="nf105-btns"><button type="button" class="btn btn-primary" onclick="nf108CountLate('${k}')">Count it now</button><button type="button" class="btn btn-outline" onclick="nf108NoSales('${k}')">No sales this day</button></div></div>`;
}; window.nf30DayHtml = nf30DayHtml; }catch(e){}
function nf108Redraw(){ const b = document.getElementById('nf30Day'); if(b) b.dataset.k = ''; try{ const pg = document.getElementById('page-sales'); nf30Drawer(pg); }catch(e){} }
function nf108CountLate(k){ try{ NF108.countDay = k; CC.day = k; CC.typed = false; CC.total = ''; CC.note = ''; CC.err = ''; CC.done = null; CC.den = {}; CC.coins = ''; renderCashCountPage(); }catch(e){} nf108Redraw(); }
async function nf108NoSales(k){
  try{ const ex = cashExpected(k) || {}; CC.day = k; CC.typed = true; CC.total = String(Math.max(0, Math.round((ex.cash || 0) * 100) / 100)); CC.note = 'No sales this day'; CC.err = ''; CC.done = null; await ccSave(); CC.day = APP_TODAY; CC.note = ''; CC.total = ''; CC.typed = false;
    showToast('Marked as no sales. The day shows as done.', 'success'); try{ renderCashCountPage(); }catch(e){} nf108Redraw(); }catch(e){ showToast("Couldn't save that day. Try again.", 'warn'); }
}
window.nf108CountLate = nf108CountLate; window.nf108NoSales = nf108NoSales;

/* ---------- 5. Expenses: brighter colours (no brown), labels back on the bar ---------- */
try{ if(typeof NF82_COL !== 'undefined'){ const C = ['#3B82F6', '#F59E0B', '#10B981', '#EC4899', '#8B5CF6', '#06B6D4', '#84CC16']; C.forEach((c, i) => { NF82_COL[i] = c; }); } }catch(e){}

/* ---------- 6. Cash register import: bring in sales from any register's export, no Excel needed ---------- */
const NF108R = {brand: 'loyverse', rows: null, head: [], map: {}, file: '', step: 1, last: null};
const NF108_BRANDS = [
  ['loyverse', 'Loyverse', 'Back office → Reports → Receipts → Export. Pick "Receipts by item".'],
  ['utak', 'UTAK', 'Reports → Sales → Item sales → Download CSV.'],
  ['storehub', 'StoreHub', 'BackOffice → Reports → Transactions → Export (CSV).'],
  ['square', 'Square', 'Dashboard → Reports → Item sales → Export → Detail CSV.'],
  ['mosaic', 'Mosaic / others', 'Look for "Export", "Download" or "Item sales report" in your register\'s reports.'],
  ['paper', 'Z-reading / sheet', 'Type or paste your daily item list from a Google Sheet or the register printout.']];
const NF108_KEYS = {date: /date|time|day|petsa/i, receipt: /receipt|transaction|trans\b|order|ticket|invoice|or\s*no|^#|resibo/i, item: /item|product|name|description|sku name|produkto/i, qty: /qty|quantity|count|pcs|dami/i, price: /unit\s*price|price|presyo/i, amount: /total|amount|gross|net sales|sales|halaga/i, pay: /payment|tender|method|paid|bayad/i};
function nf108Csv(text){
  const rows = []; let row = [], cur = '', q = false; const sep = (text.split('\n')[0].match(/\t/g) || []).length > (text.split('\n')[0].match(/,/g) || []).length ? '\t' : (text.split('\n')[0].match(/;/g) || []).length > (text.split('\n')[0].match(/,/g) || []).length ? ';' : ',';
  for(let i = 0; i < text.length; i++){ const ch = text[i];
    if(q){ if(ch === '"'){ if(text[i + 1] === '"'){ cur += '"'; i++; } else q = false; } else cur += ch; continue; }
    if(ch === '"') q = true; else if(ch === sep){ row.push(cur); cur = ''; } else if(ch === '\n' || ch === '\r'){ if(ch === '\r' && text[i + 1] === '\n') i++; row.push(cur); cur = ''; if(row.some(x => String(x).trim())) rows.push(row); row = []; } else cur += ch; }
  row.push(cur); if(row.some(x => String(x).trim())) rows.push(row); return rows;
}
function nf108Num(v){ const n = Number(String(v == null ? '' : v).replace(/[₱,\s]|PHP/gi, '')); return isFinite(n) ? n : 0; }
function nf108Date(v){
  if(v instanceof Date && !isNaN(v)) return v.toLocaleDateString('en-CA');
  const s = String(v || '').trim(); if(!s) return '';
  if(/^\d{5}(\.\d+)?$/.test(s)){ const d = new Date(Math.round((Number(s) - 25569) * 86400000)); return d.toISOString().slice(0, 10); } // spreadsheet serial
  let m = s.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})/); if(m) return `${m[1]}-${m[2].padStart(2, '0')}-${m[3].padStart(2, '0')}`;
  m = s.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{2,4})/); if(m){ let y = m[3].length === 2 ? '20' + m[3] : m[3], a = Number(m[1]), b = Number(m[2]); const mm = a > 12 ? b : a, dd = a > 12 ? a : b; return `${y}-${String(mm).padStart(2, '0')}-${String(dd).padStart(2, '0')}`; }
  const d = new Date(s); return isNaN(d) ? '' : d.toLocaleDateString('en-CA');
}
function nf108Guess(head){ const map = {}; Object.keys(NF108_KEYS).forEach(k => { const i = head.findIndex((h, j) => NF108_KEYS[k].test(String(h)) && !Object.values(map).includes(j) && !(k === 'amount' && /unit/i.test(h)) && !(k === 'price' && /total/i.test(h))); if(i >= 0) map[k] = i; }); return map; }
async function nf108XlsxLib(){ if(window.XLSX) return window.XLSX; await new Promise((res, rej) => { const s = document.createElement('script'); s.src = 'https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js'; s.onload = res; s.onerror = rej; document.head.appendChild(s); }); return window.XLSX; }
async function nf108File(input){
  const f = input.files && input.files[0]; if(!f) return; NF108R.file = f.name;
  try{ let rows;
    if(/\.(xlsx|xls|ods)$/i.test(f.name)){ const X = await nf108XlsxLib(); const wb = X.read(await f.arrayBuffer(), {type: 'array', cellDates: true}); rows = X.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], {header: 1, raw: false, defval: ''}); }
    else rows = nf108Csv(await f.text());
    nf108Load(rows); }catch(e){ showToast("Couldn't read that file. Save it as CSV from your register and try again.", 'warn'); }
}
function nf108Paste(){ const t = (document.getElementById('nf108Paste') || {}).value || ''; if(!t.trim()) return showToast('Paste your rows first.', 'warn'); NF108R.file = 'Pasted rows'; nf108Load(nf108Csv(t)); }
function nf108Sample(){
  const inv = (inventoryData || []).filter(i => Number(i.sellPrice) > 0).slice(0, 4), d0 = typeof addDaysIso === 'function' ? addDaysIso(APP_TODAY, -1) : APP_TODAY; let n = 1201;
  const lines = [['Date', 'Receipt number', 'Item', 'Quantity', 'Price', 'Total', 'Payment type']];
  [['Cash', [0, 1]], ['GCash', [2]], ['Cash', [1, 3]], ['Card', [0]], ['Cash', [2, 3]]].forEach(([pay, ix]) => { const r = '#' + (n++); ix.forEach(i => { const it = inv[i % inv.length]; const q = 1 + ((n + i) % 3); lines.push([d0 + ' 1' + (n % 9) + ':2' + i, r, it.name, q, it.sellPrice, q * it.sellPrice, pay]); }); });
  NF108R.file = 'Sample register export.csv'; nf108Load(lines);
}
function nf108Load(rows){
  rows = (rows || []).filter(r => r && r.some(x => String(x).trim())); if(rows.length < 2) return showToast('That file has no rows of sales.', 'warn');
  const hi = rows.slice(0, 6).findIndex(r => r.filter(x => /[a-z]/i.test(String(x))).length >= 3); const h = hi >= 0 ? hi : 0;
  NF108R.head = rows[h].map(x => String(x).trim()); NF108R.rows = rows.slice(h + 1);
  let saved = null; try{ saved = JSON.parse(localStorage.getItem('nf108-map-' + NF108R.brand) || 'null'); }catch(e){}
  NF108R.map = saved && saved.head === NF108R.head.join('|') ? saved.map : nf108Guess(NF108R.head); NF108R.step = 2; nf108Pop();
}
function nf108Sales(){
  const M = NF108R.map, get = (r, k) => M[k] != null ? r[M[k]] : '';
  const out = {}; (NF108R.rows || []).forEach((r, i) => { const item = String(get(r, 'item') || '').trim(); if(!item || /^(total|subtotal|grand total)/i.test(item)) return;
    const date = nf108Date(get(r, 'date')) || APP_TODAY, qty = nf108Num(get(r, 'qty')) || 1, amt = nf108Num(get(r, 'amount')), price = nf108Num(get(r, 'price')) || (amt && qty ? amt / qty : 0);
    const rc = String(get(r, 'receipt') || '').trim() || ('row' + i), key = date + '|' + rc, pay = String(get(r, 'pay') || 'Cash').trim();
    const s = out[key] = out[key] || {date, receipt: rc, pay, lines: []}; s.lines.push({product: item, qty, unitPrice: Math.round(price * 100) / 100}); });
  return Object.values(out);
}
function nf108PayKey(p){ p = String(p || '').toLowerCase(); return /gcash/.test(p) ? 'gcash' : /maya|paymaya/.test(p) ? 'maya' : /card|visa|master|debit|credit card/.test(p) ? 'card' : /bank|transfer|instapay|pesonet/.test(p) ? 'bank' : 'cash'; }
function nf108Pop(){
  const R = NF108R, brand = NF108_BRANDS.find(b => b[0] === R.brand) || NF108_BRANDS[0];
  let body;
  if(R.step === 1){
    body = `<div class="nf108-reg"><p class="lead">Keep your cash register. Nifti reads what it already records and adds your stock, profit and trends. No Excel needed.</p>
      <b class="sub">1. Which register do you use?</b><div class="br">${NF108_BRANDS.map(b => `<button type="button" class="${b[0] === R.brand ? 'on' : ''}" onclick="NF108R.brand='${b[0]}'; nf108Pop()">${nf108E(b[1])}</button>`).join('')}</div>
      <div class="how"><b>How to get the file from ${nf108E(brand[1])}</b><span>${nf108E(brand[2])}</span><small>Menus can differ by version. Any CSV or spreadsheet file works.</small></div>
      <b class="sub">2. Bring the file in</b>
      <label class="drop"><input type="file" accept=".csv,.tsv,.txt,.xlsx,.xls,.ods" data-nf-cam="1" hidden onchange="nf108File(this)"><span class="ic">⬆</span><b>Choose the file from your register</b><small>CSV, Excel or Google Sheets download. Works on a phone too.</small></label>
      <details class="pst"><summary>Or paste rows from Google Sheets or the printout</summary><textarea id="nf108Paste" rows="5" placeholder="Date, Receipt, Item, Qty, Price, Payment"></textarea><button type="button" class="btn btn-outline" onclick="nf108Paste()">Use these rows</button></details>
      <button type="button" class="lk" onclick="nf108Sample()">No file yet? Try it with a sample register export</button></div>`;
  } else {
    const sales = nf108Sales(), lines = sales.reduce((a, s) => a + s.lines.length, 0), tot = sales.reduce((a, s) => a + s.lines.reduce((b, l) => b + l.qty * l.unitPrice, 0), 0);
    const known = new Set((inventoryData || []).map(i => String(i.name).toLowerCase())), unk = [...new Set(sales.flatMap(s => s.lines.map(l => l.product)).filter(p => !known.has(String(p).toLowerCase())))];
    const days = [...new Set(sales.map(s => s.date))].sort(), have = new Set((BK.sales || []).map(s => String(s.note || '')).filter(n => /^Register /.test(n)));
    const dup = sales.filter(s => have.has('Register ' + s.receipt + ' · ' + s.date)).length;
    const opt = k => `<select onchange="NF108R.map.${k} = this.value === '' ? null : Number(this.value); nf108Pop()"><option value="">(none)</option>${R.head.map((h, i) => `<option value="${i}" ${R.map[k] === i ? 'selected' : ''}>${nf108E(h || 'Column ' + (i + 1))}</option>`).join('')}</select>`;
    body = `<div class="nf108-reg"><div class="fl"><span class="ic">✓</span><div><b>${nf108E(R.file)}</b><small>${R.rows.length} rows read</small></div><button type="button" class="lk" onclick="NF108R.step=1; nf108Pop()">Use another file</button></div>
      <div class="sum"><div><b>${sales.length}</b><small>receipts</small></div><div><b>${lines}</b><small>items sold</small></div><div><b>${nf108P(tot)}</b><small>in sales</small></div><div><b>${days.length}</b><small>day${days.length === 1 ? '' : 's'}${days.length ? ' · ' + nf108E(days[0].slice(5)) + (days.length > 1 ? '–' + nf108E(days[days.length - 1].slice(5)) : '') : ''}</small></div></div>
      <b class="sub">Nifti matched your columns. Change any that look wrong:</b>
      <div class="mp">${[['date', 'Date'], ['receipt', 'Receipt no.'], ['item', 'Item'], ['qty', 'Qty'], ['price', 'Price each'], ['amount', 'Line total'], ['pay', 'Paid with']].map(([k, l]) => `<label><span>${l}</span>${opt(k)}</label>`).join('')}</div>
      <b class="sub">First receipts, as they will appear in Walk-in sales</b>
      <div class="pv">${sales.slice(0, 3).map(s => `<div class="rc"><div class="h"><b>${nf108E(s.receipt)}</b><span>${nf108E(s.date)} · ${nf108E(s.pay)}</span></div>${s.lines.map(l => `<div class="l"><span>${l.qty} × ${nf108E(l.product)}</span><b>${nf108P(l.qty * l.unitPrice)}</b></div>`).join('')}</div>`).join('') || '<p>No sales found. Check the Item column.</p>'}</div>
      ${unk.length ? `<p class="warn">${unk.length} item${unk.length > 1 ? 's are' : ' is'} not in your Stock yet (${nf108E(unk.slice(0, 3).join(', '))}${unk.length > 3 ? '…' : ''}). Sales still come in; add them to Stock later to track counts.</p>` : ''}
      ${dup ? `<p class="warn">${dup} receipt${dup > 1 ? 's were' : ' was'} brought in before and will be skipped.</p>` : ''}
      <div class="nf105-btns"><button type="button" class="btn btn-primary" ${sales.length - dup > 0 ? '' : 'disabled'} onclick="nf108Import()">Bring in ${sales.length - dup} receipt${sales.length - dup === 1 ? '' : 's'}</button></div>
      <p class="tip">Do this once a day after closing. Nifti remembers your columns, so next time it's two taps.</p></div>`;
  }
  nf98Pop('nf108Reg', 'Bring in sales from your cash register', body, '', {wide: true});
}
async function nf108Import(){
  const have = new Set((BK.sales || []).map(s => String(s.note || ''))); const sales = nf108Sales().filter(s => !have.has('Register ' + s.receipt + ' · ' + s.date));
  if(!sales.length) return;
  try{ localStorage.setItem('nf108-map-' + NF108R.brand, JSON.stringify({head: NF108R.head.join('|'), map: NF108R.map})); }catch(e){}
  const real = typeof nf91Real === 'function' ? nf91Real() : !!myBusiness, biz = real ? myBusiness.id : null, stamp = new Date().toISOString();
  const rows = sales.map(s => { const amt = Math.round(s.lines.reduce((a, l) => a + l.qty * l.unitPrice, 0) * 100) / 100, m = nf108PayKey(s.pay);
    return {business_id: biz, sale_date: s.date, customer_name: 'Walk-in', line_items: s.lines.map(l => Object.assign({unitCost: 0}, l)), payments: [{method: m, amount: amt, date: s.date}], total: amt, paid_with: m, note: 'Register ' + s.receipt + ' · ' + s.date}; });
  const added = [];
  try{
    if(real){ const {data, error} = await sb.from('downstream_sales').insert(rows).select(); if(error) throw error; (data || []).forEach(r => { const x = bkRowSale(r); BK.sales.push(x); added.push(x.id); }); }
    else rows.forEach((r, i) => { const x = bkRowSale(Object.assign({id: 'reg-' + Date.now() + i, created_at: stamp, created_by_name: 'Cash register'}, r)); BK.sales.push(x); added.push(x.id); });
  }catch(e){ return showToast("Couldn't save: " + ((e && e.message) || e), 'error'); }
  try{ slClose('nf108Reg'); }catch(e){}
  try{ renderSalesPage && renderSalesPage(); }catch(e){} try{ go('sales'); }catch(e){}
  const undo = async () => { try{ if(real) await sb.from('downstream_sales').delete().in('id', added); }catch(e){} BK.sales = BK.sales.filter(s => !added.includes(s.id)); try{ renderSalesPage && renderSalesPage(); }catch(e){} };
  try{ nf84Undo(`Brought in ${rows.length} receipt${rows.length === 1 ? '' : 's'} from your register.`, undo, 10); }catch(e){ showToast(`Brought in ${rows.length} receipts.`, 'success'); }
}
window.nf108Pop = nf108Pop; window.nf108File = nf108File; window.nf108Paste = nf108Paste; window.nf108Sample = nf108Sample; window.nf108Import = nf108Import; window.NF108R = NF108R;
function nf108RegBtn(){ const pg = document.querySelector('#page-sales.active'); if(!pg || pg.querySelector('.nf108-regbtn')) return; const h = pg.querySelector('.page-head');
  if(!h) return; const b = document.createElement('button'); b.type = 'button'; b.className = 'nf108-regbtn';
  b.innerHTML = '<span class="ic"><svg viewBox="0 0 24 24"><rect x="3" y="9" width="18" height="11" rx="2"/><path d="M7 9V5h10v4M7 14h4M15 14h2M7 17h10"/></svg></span><span><b>Using a cash register?</b><small>Bring its sales in. No Excel needed.</small></span><em>Start ›</em>';
  b.onclick = () => { NF108R.step = 1; nf108Pop(); }; h.after(b); }

/* ---------- loop ---------- */
function nf108All(){ try{ nf108Names(); nf108Pay(); nf108PendLabel(); nf108RegBtn(); }catch(e){} }
try{ NF45_AFTER.push(nf108All); }catch(e){}
setInterval(nf108All, 800);
