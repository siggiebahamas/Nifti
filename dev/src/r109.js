/* ================= Round 109 ================= */
const nf109E = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const nf109P = n => '₱' + Math.round(Math.abs(Number(n) || 0)).toLocaleString('en-PH');
const nf109Day = d => { try{ return new Date(String(d).slice(0, 10) + 'T00:00:00').toLocaleDateString('en-PH', {month: 'short', day: 'numeric'}); }catch(e){ return String(d || ''); } };
const nf109Ago = d => { try{ return Math.max(0, Math.round((new Date(APP_TODAY + 'T00:00:00') - new Date(String(d).slice(0, 10) + 'T00:00:00')) / 864e5)); }catch(e){ return 0; } };

/* ---------- 1. Payments: supplier bills show "waiting for supplier" clearly, and the owner can close it themselves ----------
   A supplier that isn't on Nifti can never tap "confirm". The bill row now highlights the unconfirmed payment, says how long
   it has waited, and offers "They confirmed": pick how they confirmed (message, call, receipt, bank statement), add a photo if
   you have one, and it counts. It is logged in the order history as confirmed by you, and can be undone. */
function nf109Pending(po){ return (((po && po.invoice && po.invoice.payments) || []).filter(p => typeof paymentNeedsSupplierAction === 'function' && paymentNeedsSupplierAction(p))); }
function nf109Bills(){
  const sec = document.querySelector('#page-collections.active .nf108-bills'); if(!sec) return;
  sec.querySelectorAll('tbody tr').forEach(tr => {
    const id = ((tr.getAttribute('onclick') || '').match(/openOrderDetailModal\('([^']+)'/) || [])[1]; if(!id) return;
    const po = typeof getPO === 'function' ? getPO(id) : null; if(!po) return;
    tr.dataset.nf109due = (po.invoice && po.invoice.dueDate) || '';
    const pend = nf109Pending(po), sig = pend.map(p => p.id + p.confirmStatus).join('|');
    if(tr.dataset.nf109 === sig) return; tr.dataset.nf109 = sig;
    tr.classList.toggle('nf109-unc', pend.length > 0);
    const l2 = tr.querySelector('td.w .nf26-l2'), act = tr.querySelector('td.a .bk-row-a') || tr.querySelector('td.a');
    tr.querySelectorAll('.nf109-cbtn').forEach(b => b.remove());
    if(!pend.length) return;
    const old = pend.reduce((m, p) => (!m || String(p.date) < m) ? String(p.date || APP_TODAY) : m, ''), d = nf109Ago(old);
    if(l2) l2.outerHTML = `<em class="nf109-wait">Not confirmed yet${d >= 1 ? ' · ' + d + (d === 1 ? ' day' : ' days') : ''}</em>`;
    if(act) act.insertAdjacentHTML('beforeend', `<button type="button" class="nf109-cbtn" onclick="event.stopPropagation(); nf109Conf('${id}')">They confirmed</button>`);
  });
  nf109BillFilter();
}
function nf109BillFilter(){
  const pg = document.querySelector('#page-collections.active'); if(!pg) return; const sec = pg.querySelector('.nf108-bills'); if(!sec) return;
  const f = pg.dataset.nf109bf || '', t7 = new Date(APP_TODAY + 'T00:00:00'); t7.setDate(t7.getDate() + 7); const in7 = t7.toISOString().slice(0, 10);
  let shown = 0;
  sec.querySelectorAll('tbody tr').forEach(tr => { const due = tr.dataset.nf109due || '9999', b = due < APP_TODAY ? '0' : due <= in7 ? '1' : '2', on = !f || f === b;
    if(tr.hidden === on) tr.hidden = !on; if(on) shown++; });
  let em = sec.querySelector('.nf109-none');
  if(f && !shown){ const lab = ['overdue', 'due in the next 7 days', 'due later'][+f];
    if(!em){ sec.insertAdjacentHTML('beforeend', '<p class="nf109-none"></p>'); em = sec.querySelector('.nf109-none'); }
    em.textContent = `No bills ${lab}.`; } else if(em) em.remove();
  pg.querySelectorAll('.nf-half-buyer .nf93-t3 .t').forEach((t, i) => t.classList.toggle('nf107-on', f === String(i)));
}
const NF109C = {via: 'msg', proof: null};
function nf109Conf(id){
  const po = getPO(id); if(!po) return; const pend = nf109Pending(po); if(!pend.length){ showToast('Nothing is waiting on this bill.', 'success'); return; }
  NF109C.via = 'msg'; NF109C.proof = null; const who = po.supplierName || 'The supplier';
  const lines = pend.map(p => `<div class="nf109-pl"><span><b>${nf109E(PAYMENT_METHOD_LABELS[p.method] || p.method)}${p.reference ? ' · ref ' + nf109E(p.reference) : ''}</b><small>Sent ${nf109E(nf109Day(p.date))} · waiting ${nf109Ago(p.date)} ${nf109Ago(p.date) === 1 ? 'day' : 'days'}</small></span><b>${nf109P(p.amount)}</b></div>`).join('');
  const via = [['msg', 'They messaged me'], ['call', 'They called'], ['receipt', 'They gave a receipt'], ['bank', 'My bank shows it went through']];
  nf98Pop('nf109C', 'Did the supplier confirm?', `<div class="nf109-c">
      <div class="nf109-pls">${lines}</div>
      <p class="nf109-why">If <b>${nf109E(who)}</b> isn't on Nifti, they can't tap confirm here. Once they tell you they got it, mark it yourself.</p>
      <div class="nf109-q"><b>How did they confirm?</b><div class="nf109-via">${via.map(([k, l]) => `<button type="button" class="${k === 'msg' ? 'on' : ''}" onclick="NF109C.via='${k}'; this.parentNode.querySelectorAll('button').forEach(b => b.classList.toggle('on', b === this))">${l}</button>`).join('')}</div></div>
      <div class="nf109-q"><b>Proof <span>(optional)</span></b><label class="nf109-up"><input type="file" accept="image/*" hidden data-nf-cam="1" onchange="nf109Proof(this)"><span id="nf109PfT">Add a screenshot or receipt photo</span></label></div>
      <div class="nf109-ask"><b>Not sure yet? Ask them first.</b><div><button type="button" class="nf82-btn s" onclick="nf109Ask('${id}', 'copy')">Copy message</button><button type="button" class="nf82-btn s" onclick="nf109Ask('${id}', 'viber')">Send on Viber</button></div></div>
    </div>`, `<button type="button" class="btn btn-primary" onclick="nf109ConfDo('${id}')">Mark as confirmed</button>`);
}
function nf109Proof(inp){
  const f = inp.files && inp.files[0]; if(!f) return; const r = new FileReader();
  r.onload = () => { const im = new Image(); im.onload = () => { const s = Math.min(1, 720 / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.round(im.width * s); c.height = Math.round(im.height * s);
    c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); NF109C.proof = c.toDataURL('image/jpeg', 0.6); const t = document.getElementById('nf109PfT'); if(t) t.textContent = '✓ ' + f.name; }; im.src = r.result; };
  r.readAsDataURL(f);
}
function nf109AskText(po){
  const p = nf109Pending(po), sum = p.reduce((a, x) => a + (Number(x.amount) || 0), 0), x = p[0] || {};
  return `Hi ${po.supplierName || ''}! We sent ${nf109P(sum)}${x.method ? ' by ' + String(PAYMENT_METHOD_LABELS[x.method] || x.method).toLowerCase() : ''}${x.reference ? ' (ref ' + x.reference + ')' : ''} on ${nf109Day(x.date)} for order ${String(po.poNumber || '').replace(/^PO-\d{4}-/, '#')}. Can you confirm you received it? Thank you!`;
}
function nf109Ask(id, how){ const po = getPO(id); if(!po) return; const t = nf109AskText(po);
  if(how === 'viber'){ window.location.href = 'viber://forward?text=' + encodeURIComponent(t); return; }
  try{ navigator.clipboard.writeText(t).then(() => showToast('Message copied. Paste it in your chat with them.', 'success'), () => showToast(t, 'info')); }catch(e){ showToast(t, 'info'); } }
function nf109ConfDo(id){
  const po = getPO(id); if(!po) return; const pend = nf109Pending(po); if(!pend.length){ slClose('nf109C'); return; }
  const was = JSON.stringify(po.invoice), wasStatus = po.status, via = {msg: 'they messaged', call: 'they called', receipt: 'they gave a receipt', bank: 'bank statement shows it'}[NF109C.via] || 'told directly';
  pend.forEach(p => { p.confirmStatus = 'confirmed'; p.confirmedAt = APP_TODAY; p.confirmedBy = 'buyer'; p.confirmVia = NF109C.via; if(NF109C.proof) p.confirmProof = NF109C.proof; if(p.method === 'check') p.checkStatus = 'cleared';
    try{ mirrorPaymentStatus(po, 'invoice', p); }catch(e){} });
  try{ settleInvoiceStatus(po); }catch(e){}
  const sum = pend.reduce((a, x) => a + (Number(x.amount) || 0), 0);
  try{ poLogHistory(po, 'buyer', `Marked ${nf109P(sum)} as received by ${po.supplierName || 'the supplier'} (${via})${NF109C.proof ? ' · proof attached' : ''}`); }catch(e){}
  slClose('nf109C'); nf109After(po);
  nf84Undo(`${nf109P(sum)} now counts as paid.`, () => { po.invoice = JSON.parse(was); po.status = wasStatus; try{ poLogHistory(po, 'buyer', `Undid: ${nf109P(sum)} back to waiting for the supplier`); }catch(e){} nf109After(po); }, 8);
}
function nf109After(po){ try{ afterPaymentChange(po); }catch(e){} try{ if(typeof renderCollectionsPage === 'function' && document.querySelector('#page-collections.active')){ const y = window.scrollY; Promise.resolve(renderCollectionsPage()).then(() => { window.scrollTo(0, y); nf109Bills(); }); } }catch(e){} }

/* ---------- 2. Cash, bank & deposits: only the three big steps; each opens its list right below ----------
   Fixes: the arrow between steps no longer swallows clicks; step 3 opens its list in place (no popup); the small tab row
   is gone; numbers 1/2/3 are gone; a green circle at the right shows how many need action; the demo counts match the rows. */
function nf109UnmRows(){
  const D = nf87BankData(), demo = typeof nf87Demo === 'function' && nf87Demo();
  let rows = D.unB.map(x => ({d: x.date, who: x.po.buyerName, how: (PAYMENT_METHOD_LABELS[x.method] || x.method) + (x.ref ? ' · ref ' + x.ref : ''), a: x.amount, oc: `openOrderDetailModal('${x.po.id}', true)`}))
    .concat(D.unD.map(d => ({d: d.deposited_on, who: 'Cash deposit', how: (d.bank || 'Bank') + (d.reference ? ' · slip #' + d.reference : ''), a: d.amount, oc: `nf87DepOpen('${d.id}')`})))
    .sort((a, b) => String(b.d).localeCompare(String(a.d)));
  if(demo) rows = rows.slice(0, 3);
  return rows;
}
function nf109BankUnm(host){
  const demo = typeof nf87Demo === 'function' && nf87Demo(); let rows = nf109UnmRows();
  const q = String((typeof NF93B !== 'undefined' && NF93B.q) || '').toLowerCase().trim();
  if(q) rows = rows.filter(r => (r.who + ' ' + r.how + ' ' + r.a).toLowerCase().includes(q));
  const all = rows.length;
  const tbl = host.querySelector('.nf93-tbl'); if(!tbl) return {n: all, sum: 0};
  tbl.className = 'nf93-tbl t-unm';
  tbl.innerHTML = rows.length ? rows.map(r => `<div class="tr r94 ck nf95-br" onclick="${r.oc}"><span class="who"><i class="b">₱</i><span><b>${nf109E(r.who)}</b><small>${nf109E(r.how)}</small></span></span>
      <span class="mid"><small>Paid</small><b>${nf109E(nf109Day(r.d))}</b><small>Not found in your statement yet</small></span>
      <span class="end"><b class="amt">${nf109P(r.a)}</b><em class="pl nf95-cr">To match</em></span></div>`).join('')
    + `<div class="nf109-match"><span>Have your bank or GCash statement?</span><button type="button" class="nf82-btn p" onclick="nf45BankMatch()">Match my statement</button></div>` : '<p class="em">Everything is matched.</p>';
  const bf = host.querySelector('.nf93-bf span'); if(bf) bf.textContent = `Showing ${rows.length} of ${all}`;
  return {n: demo ? rows.length : all, sum: rows.reduce((a, r) => a + (Number(r.a) || 0), 0)};
}
function nf109BankFix(host){
  if(!host) return; const flow = host.querySelector('.nf93-flow'); if(!flow) return;
  const tab = (typeof NF93B !== 'undefined' && NF93B.tab) || 'cash', keys = ['cash', 'deps', 'unm'], demo = typeof nf87Demo === 'function' && nf87Demo();
  let unm = null; if(tab === 'unm') unm = nf109BankUnm(host);
  const tbl = host.querySelector('.nf93-tbl'), shownRows = tbl ? tbl.querySelectorAll('.tr').length : 0;
  flow.querySelectorAll('button.st').forEach((b, i) => {
    const k = keys[i]; if(!k) return; b.setAttribute('onclick', `nf93BankTab('${k}')`); b.classList.toggle('on', k === tab);
    const n0 = b.querySelector('i'); if(n0) n0.remove();
    const em = b.querySelector('em'); let n = em ? (parseInt((em.textContent.match(/\d+/) || ['0'])[0], 10) || 0) : 0;
    if(demo && k === tab && k !== 'unm') n = shownRows; // the sample shows exactly what is listed
    if(demo && k === 'unm'){ const ur = nf109UnmRows(); n = ur.length; const bb = b.querySelector('b'); if(bb) bb.textContent = nf109P(ur.reduce((a, r) => a + (Number(r.a) || 0), 0)); }
    if(em){ em.className = 'nf109-n' + (n ? '' : ' z'); em.textContent = n ? String(n) : '✓'; em.title = n ? n + ' to act on' : 'Nothing to do'; }
  });
  const bt = host.querySelector('.nf93-bt .tb'); if(bt) bt.remove();
}
(function(){ const orig = nf87BankRender; nf87BankRender = function(host){ const r = orig.apply(this, arguments); try{ nf109BankFix(host); }catch(e){} return r; }; try{ window.nf87BankRender = nf87BankRender; }catch(e){} })();
try{ const _bt = nf93BankTab; nf93BankTab = function(k){ const y = window.scrollY; const r = _bt.apply(this, arguments); requestAnimationFrame(() => window.scrollTo(0, y)); return r; }; window.nf93BankTab = nf93BankTab; }catch(e){}


/* ---------- 3. Money overview: loss month reads in two even rows, the biggest cost in one short line ---------- */
function nf109Money(){
  document.querySelectorAll('.nft-side .nft-k > small').forEach(sm => { const t = sm.textContent.trim(), m = t.match(/^(Sales|Profit|Loss), 6 months$/); if(m) sm.textContent = 'Total ' + m[1].toLowerCase(); });
  document.querySelectorAll('.nft-side .nft-k.bad > span').forEach(sp => { if(sp.dataset.nf109) return; const t = sp.textContent.trim();
    const m = t.match(/^Biggest cost:\s*([^·₱]+?)\s*(?:·.*?)?\s*(₱[\d,]+)\s*$/); sp.dataset.nf109 = '1'; sp.classList.add('nf109-why');
    if(m) sp.innerHTML = `Biggest cost: <b>${nf109E(m[1].trim())} ${nf109E(m[2])}</b>`; });
}


/* ---------- 4. Walk-in sales: the cash register becomes part of the day, not a separate chore ----------
   A slim bar at the top of Walk-in sales. Before setup: one button to connect. After the first import it shows which
   register, when sales last came in, and whether yesterday is still missing; one tap brings them in with the saved columns.
   If the register saves to a Google Sheet, link it once: new sales come in by themselves each time Walk-in sales opens.
   A register file can also be dropped anywhere on the page. */
const NF109R_KEY = () => 'nf109-reg-' + ((typeof myBusiness !== 'undefined' && myBusiness && myBusiness.id) || 'demo');
function nf109RegGet(){ try{ return JSON.parse(localStorage.getItem(NF109R_KEY()) || 'null') || {}; }catch(e){ return {}; } }
function nf109RegSet(v){ try{ localStorage.setItem(NF109R_KEY(), JSON.stringify(Object.assign(nf109RegGet(), v))); }catch(e){} }
function nf109RegDays(){ const set = new Set(); (BK.sales || []).forEach(x => { const m = String(x.note || '').match(/^Register .* · (\d{4}-\d{2}-\d{2})$/); if(m) set.add(m[1]); }); return set; }
try{ nf108RegBtn = function(){ document.querySelectorAll('.nf108-regbtn').forEach(b => b.remove()); }; window.nf108RegBtn = nf108RegBtn; }catch(e){}
function nf109RegBar(){
  const pg = document.querySelector('#page-sales.active'); if(!pg) return; const body = pg.querySelector('#bkSalesBody'); if(!body) return; const bar0 = body.querySelector(':scope > .nf55-bar');
  const S = nf109RegGet(), brand = (NF108_BRANDS.find(b => b[0] === S.brand) || [])[1], days = nf109RegDays(), y = typeof addDaysIso === 'function' ? addDaysIso(APP_TODAY, -1) : '';
  const on = !!S.brand, missY = on && y && !days.has(y);
  const sig = [on, S.brand, S.last && S.last.at, S.sheet ? 1 : 0, missY].join('|');
  let el = body.querySelector('.nf109-regbar'); if(el && el.dataset.sig === sig && (bar0 ? el.previousElementSibling === bar0 : el === body.firstElementChild)) return;
  if(!el){ el = document.createElement('div'); el.className = 'nf109-regbar'; }
  el.dataset.sig = sig;
  const ic = '<span class="ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="9" width="18" height="11" rx="2"/><path d="M7 9V5h10v4M7 14h4M15 14h2M7 17h10"/></svg></span>';
  if(!on) el.innerHTML = `${ic}<span class="tx"><b>Using a cash register?</b><small>Its sales come in here with your stock and profit. No Excel.</small></span><span class="bt"><button type="button" class="nf82-btn p" onclick="NF108R.step=1; nf108Pop()">Connect my register</button></span>`;
  else { const L = S.last || {}; const when = L.day ? nf109Day(L.day) : '';
    el.innerHTML = `${ic}<span class="tx"><b>${nf109E(brand || 'Cash register')} connected${S.sheet ? ' · syncs from Google Sheets' : ''}</b><small>${L.at ? `Last brought in ${nf109E(when)}${L.n ? ' · ' + L.n + ' receipt' + (L.n === 1 ? '' : 's') : ''}` : 'Ready when you are'}</small></span>
      <span class="st ${missY ? 'w' : 'g'}">${missY ? 'Yesterday not in yet' : 'Up to date'}</span>
      <span class="bt">${S.sheet ? `<button type="button" class="nf82-btn p" onclick="nf109SheetSync(true)">Sync now</button>` : `<button type="button" class="nf82-btn p" onclick="NF108R.brand='${nf109E(S.brand)}'; NF108R.step=1; nf108Pop()">Bring in sales</button>`}<button type="button" class="nf82-btn s" onclick="nf109RegSettings()">Settings</button></span>`; }
  if(bar0) bar0.after(el); else body.prepend(el);
}
function nf109RegSettings(){ const S = nf109RegGet(), brand = (NF108_BRANDS.find(b => b[0] === S.brand) || [])[1] || 'Cash register';
  nf98Pop('nf109Rs', 'Cash register', `<div class="nf109-rs"><div class="r"><span>Register</span><b>${nf109E(brand)}</b></div><div class="r"><span>Google Sheet</span><b>${S.sheet ? 'Linked · new sales come in when you open Walk-in sales' : 'Not linked'}</b></div>
      <div class="r"><span>Last brought in</span><b>${S.last && S.last.day ? nf109E(nf109Day(S.last.day)) + ' · ' + (S.last.n || 0) + ' receipts' : 'Not yet'}</b></div>
      <div class="bx"><button type="button" class="nf82-btn s" onclick="slClose('nf109Rs'); NF108R.step=1; nf108Pop()">Change register or file</button>${S.sheet ? `<button type="button" class="nf82-btn s" onclick="nf109RegSet({sheet: null}); slClose('nf109Rs'); nf109RegBar(); showToast('Google Sheet unlinked.', 'success')">Unlink Google Sheet</button>` : ''}<button type="button" class="nf82-btn s nf109-dc" onclick="nf109RegOff()">Disconnect</button></div></div>`, '');
}
function nf109RegOff(){ const was = nf109RegGet(); try{ localStorage.removeItem(NF109R_KEY()); }catch(e){} slClose('nf109Rs'); document.querySelectorAll('.nf109-regbar').forEach(b => b.remove()); nf109RegBar();
  nf84Undo('Register disconnected. Sales already brought in stay.', () => { nf109RegSet(was); document.querySelectorAll('.nf109-regbar').forEach(b => b.remove()); nf109RegBar(); }, 8); }
// remember the register once a file comes in
try{ const _imp = nf108Import; nf108Import = async function(){ const before = (BK.sales || []).length; const r = await _imp.apply(this, arguments); const n = (BK.sales || []).length - before;
    if(n > 0){ const days = nf108Sales().map(x => x.date).sort(); nf109RegSet({brand: NF108R.brand, last: {at: new Date().toISOString(), n, day: days[days.length - 1] || APP_TODAY}, sheet: NF108R.sheetPending || nf109RegGet().sheet || null}); NF108R.sheetPending = null; }
    document.querySelectorAll('.nf109-regbar').forEach(b => b.dataset.sig = ''); setTimeout(nf109RegBar, 50); return r; }; window.nf108Import = nf108Import; }catch(e){}
// step 1 of the popup: brands in an even grid, upload button centred, and a Google Sheets link option
try{ const _pop = nf108Pop; nf108Pop = function(){ const r = _pop.apply(this, arguments); try{ const reg = document.querySelector('#nf108Reg .nf108-reg'); if(reg && NF108R.step === 1 && !reg.querySelector('.nf109-gs')){
      const pst = reg.querySelector('details.pst'); if(pst) pst.insertAdjacentHTML('beforebegin', `<div class="nf109-gs"><b>Register saves to Google Sheets?</b><span>Paste the sheet link once. New sales then come in by themselves each time you open Walk-in sales. In the sheet, set Share → Anyone with the link can view.</span><div class="r"><input id="nf109GsU" type="url" placeholder="https://docs.google.com/spreadsheets/d/…" value="${nf109E(nf109RegGet().sheet || '')}"><button type="button" class="nf82-btn p" onclick="nf109SheetLink()">Link sheet</button></div></div>`); } }catch(e){} return r; }; window.nf108Pop = nf108Pop; }catch(e){}
function nf109SheetUrl(u){ const m = String(u || '').match(/\/spreadsheets\/d\/([\w-]{20,})/); if(!m) return null; const g = (String(u).match(/[#&?]gid=(\d+)/) || [])[1]; return `https://docs.google.com/spreadsheets/d/${m[1]}/gviz/tq?tqx=out:csv${g ? '&gid=' + g : ''}`; }
async function nf109SheetFetch(u){ const url = nf109SheetUrl(u); if(!url) throw new Error('bad link'); const res = await fetch(url, {credentials: 'omit'}); if(!res.ok) throw new Error('http ' + res.status); const t = await res.text(); if(/<html/i.test(t.slice(0, 200))) throw new Error('private'); return nf108Csv(t); }
async function nf109SheetLink(){ const u = ((document.getElementById('nf109GsU') || {}).value || '').trim(); if(!nf109SheetUrl(u)) return showToast('Paste the full link of the Google Sheet.', 'warn');
  try{ const rows = await nf109SheetFetch(u); NF108R.file = 'Google Sheet'; NF108R.sheetPending = u; nf108Load(rows); }catch(e){ showToast(/private/.test(e.message) ? "Nifti can't open that sheet yet. In the sheet, tap Share → Anyone with the link → Viewer, then try again." : "Couldn't read that sheet. Check the link and try again.", 'warn'); } }
async function nf109SheetSync(manual){ const S = nf109RegGet(); if(!S.sheet) return; if(nf109SheetSync.busy) return; nf109SheetSync.busy = true;
  try{ const rows = await nf109SheetFetch(S.sheet); let saved = null; try{ saved = JSON.parse(localStorage.getItem('nf108-map-' + S.brand) || 'null'); }catch(e){}
    const hi = rows.slice(0, 6).findIndex(r => r.filter(x => /[a-z]/i.test(String(x))).length >= 3), h = hi >= 0 ? hi : 0, head = (rows[h] || []).map(x => String(x).trim());
    if(!saved || saved.head !== head.join('|')){ NF108R.brand = S.brand; NF108R.file = 'Google Sheet'; NF108R.sheetPending = S.sheet; nf108Load(rows); return; } // columns changed: let the person check them
    Object.assign(NF108R, {brand: S.brand, head, rows: rows.slice(h + 1), map: saved.map, file: 'Google Sheet'});
    const have = new Set((BK.sales || []).map(x => String(x.note || ''))), fresh = nf108Sales().filter(x => !have.has('Register ' + x.receipt + ' · ' + x.date));
    nf109RegSet({checked: Date.now()});
    if(fresh.length) await nf108Import(); else if(manual) showToast('All register sales are already in.', 'success');
  }catch(e){ if(manual) showToast("Couldn't reach the Google Sheet. Check that it is still shared with anyone with the link.", 'warn'); }
  finally{ nf109SheetSync.busy = false; } }
function nf109AutoSync(){ const pg = document.querySelector('#page-sales.active'); if(!pg) return; const S = nf109RegGet(); if(!S.sheet) return; if(Date.now() - (S.checked || 0) < 10 * 60 * 1000) return; nf109RegSet({checked: Date.now()}); nf109SheetSync(false); }
// drop a register file anywhere on Walk-in sales
(function(){ let depth = 0; const ov = () => { let o = document.getElementById('nf109Drop'); if(!o){ o = document.createElement('div'); o.id = 'nf109Drop'; o.innerHTML = '<div><b>Drop your register file</b><span>CSV or Excel. Nifti reads it and shows you the sales first.</span></div>'; document.body.appendChild(o); } return o; };
  const onSales = e => !!document.querySelector('#page-sales.active') && e.dataTransfer && [...(e.dataTransfer.types || [])].includes('Files');
  document.addEventListener('dragenter', e => { if(!onSales(e)) return; depth++; ov().classList.add('on'); });
  document.addEventListener('dragover', e => { if(onSales(e)) e.preventDefault(); });
  document.addEventListener('dragleave', e => { if(!onSales(e)) return; depth = Math.max(0, depth - 1); if(!depth) ov().classList.remove('on'); });
  document.addEventListener('drop', e => { if(!onSales(e)) return; e.preventDefault(); depth = 0; ov().classList.remove('on'); const f = e.dataTransfer.files && e.dataTransfer.files[0]; if(!f) return;
    if(!/\.(csv|tsv|txt|xlsx|xls|ods)$/i.test(f.name)) return showToast('Drop a CSV or Excel file from your register.', 'warn'); const S = nf109RegGet(); if(S.brand) NF108R.brand = S.brand; nf108File({files: [f]}); });
})();

/* ---------- loop ---------- */
function nf109All(){ try{ nf109Bills(); }catch(e){} try{ nf109Money(); }catch(e){} try{ nf109RegBar(); nf109AutoSync(); }catch(e){} }
try{ NF45_AFTER.push(nf109All); }catch(e){}
setInterval(nf109All, 800);
