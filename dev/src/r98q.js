/* ===== Round 98: Do these 3 now · one inbox · one-tap confirm · close the day · faster selling · tucked pages ===== */
const NF98Q = {sig: null, sigT: 0, step: 1, close: null};
const NF98QI = {
  peso: '<path d="M7 20V4h6a4 4 0 0 1 0 8H7M4 8h12M4 11h12"/>',
  box: '<path d="M21 8 12 3 3 8v8l9 5 9-5z"/><path d="m3 8 9 5 9-5M12 13v8"/>',
  hand: '<path d="M2 12h3l3-3h5a2 2 0 0 1 0 4h-3"/><path d="M5 18h9l6-6a2 2 0 0 0-3-3l-3 3"/>',
  chat: '<path d="M21 11.5a8.4 8.4 0 0 1-12.3 7.4L3 21l2.1-5.7A8.4 8.4 0 1 1 21 11.5z"/>',
  truck: '<path d="M1 4h14v12H1zM15 9h4l3 3v4h-7"/><circle cx="6" cy="18" r="2"/><circle cx="18" cy="18" r="2"/>',
  list: '<path d="M9 6h12M9 12h12M9 18h12M4 6h.01M4 12h.01M4 18h.01"/>',
  bell: '<path d="M6 8a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10 21a2 2 0 0 0 4 0"/>',
  moon: '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>',
  cash: '<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/><path d="M6 10v4M18 10v4"/>',
  bill: '<path d="M6 2h12v20l-3-2-3 2-3-2-3 2z"/><path d="M9 7h6M9 11h6M9 15h4"/>',
  tag: '<path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8z"/><circle cx="7.5" cy="7.5" r="1.5"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  spark: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.8 2.8M15.6 15.6l2.8 2.8M5.6 18.4l2.8-2.8M15.6 8.4l2.8-2.8"/>',
  phone: '<rect x="6" y="2" width="12" height="20" rx="2"/><path d="M11 18h2"/>'
};
function nf98qE(s){ return escapeHtml(String(s == null ? '' : s)); }
function nf98qP(n){ return typeof bkPeso === 'function' ? bkPeso(n) : fmtPHP(n); }
function nf98qOwner(){ try{ return typeof booksCanSeeTotals !== 'function' || booksCanSeeTotals(); }catch(e){ return true; } }
function nf98qShort(n){ n = Number(n) || 0; return n >= 1e6 ? '₱' + (n / 1e6).toFixed(1).replace(/\.0$/, '') + 'M' : n >= 1e4 ? '₱' + Math.round(n / 1000) + 'K' : nf98qP(n); }
function nf98qFirst(name){ const w = String(name || '').trim().split(/\s+/); return w.length > 2 && /^(tindahan|sari-sari|store|the)$/i.test(w[0]) ? w.slice(-1)[0] : w.slice(0, 2).join(' '); }

/* ---------- money that came in: GCash / Maya / bank alerts read by the Android app ---------- */
async function nf98SigLoad(force){
  if(!nf98Real()){ if(!NF98Q.sig) NF98Q.sig = nf98SigDemo(); return NF98Q.sig; }
  if(NF98Q.sig && !force && Date.now() - NF98Q.sigT < 60000) return NF98Q.sig;
  try{ const { data, error } = await sb.from('payment_signals').select('*').eq('business_id', myBusiness.id).eq('status', 'new').order('received_at', {ascending: false}).limit(50); if(!error){ NF98Q.sig = data || []; NF98Q.sigT = Date.now(); } }catch(e){}
  return NF98Q.sig || [];
}
function nf98SigDemo(){
  let rows = []; try{ rows = nf83Rows().filter(g => g.total >= 1); }catch(e){}
  const g = rows.find(x => x.src === 'ut') || rows[0]; if(!g) return [];
  return [{id: 'demo-sig-1', app: 'gcash', amount: Math.round(g.total), payer: String(g.name).toUpperCase(), reference: '5012345678901', received_at: new Date(Date.now() - 25 * 60000).toISOString(), status: 'new', _demo: true}];
}
const NF98_STOP = ['the', 'and', 'shop', 'store', 'inc', 'corp', 'pet', 'pets', 'sari', 'tindahan', 'trading', 'enterprises', 'supply', 'supplies', 'mart', 'mini'];
function nf98Toks(s){ return String(s || '').toLowerCase().replace(/[^a-zñ0-9 ]/g, ' ').split(/\s+/).filter(w => w.length >= 3 && !NF98_STOP.includes(w)); }
function nf98SigMatch(s){
  const amt = Number(s.amount) || 0, pt = nf98Toks(s.payer), hit = n => nf98Toks(n).some(t => pt.includes(t)), out = [];
  try{ nf82Claims().forEach(c => { const near = Math.abs(Number(c.amount) - amt) < 1, nm = hit(c.customer_name) || hit(c.payer_name); if(near || nm) out.push({k: 'claim', id: c.id, name: c.customer_name, owed: nf82UtOwes(c.customer_name), why: near ? 'said they paid this amount' : 'said they paid', score: (near ? 60 : 0) + (nm ? 35 : 0) + 6}); }); }catch(e){}
  try{ nf43Claims().forEach(c => { const near = Math.abs(Number(c.p.amount) - amt) < 1, n = c.po.buyerName || '', nm = hit(n); if(near || nm) out.push({k: 'po', po: c.po.id, kind: c.kind, key: c.key, name: n, owed: Number(c.p.amount) || 0, why: near ? 'said they paid this amount' : 'said they paid', score: (near ? 58 : 0) + (nm ? 35 : 0) + 5}); }); }catch(e){}
  let rows = []; try{ rows = nf83Rows(); }catch(e){}
  rows.forEach(g => { const nm = hit(g.name), exact = Math.abs(g.total - amt) < 1, fits = g.total >= amt - .5;
    out.push({k: g.src === 'ut' ? 'ut' : 'cust', id: g.src === 'ut' ? g.name : (g.key || g.id), name: g.name, owed: g.total, why: exact ? 'owes exactly this' : nm ? 'same name' : 'owes you', score: (nm ? 45 : 0) + (exact ? 30 : 0) + (fits ? 4 : 0)}); });
  const best = {}; out.forEach(o => { const n = String(o.name).toLowerCase(); if(!best[n] || best[n].score < o.score) best[n] = o; });
  return Object.values(best).sort((a, b) => b.score - a.score || b.owed - a.owed);
}
const NF98_APP = {gcash: ['GCash', '#0A5BD8', '#EAF1FF'], maya: ['Maya', '#0E8A4A', '#E6F6EC'], bank: ['Bank', '#5B21B6', '#F3EEFF']};

/* record a payment against shop utang (oldest first), with an undo that puts every sale back */
async function nf98PayUt(name, amount, method, ref, via){
  const k = nf82Norm(name);
  const open = (BK.sales || []).filter(s => !s.voidedAt && !s.deletedAt && nf82Norm(s.customer) === k && bkSaleBalance(s) >= 0.01).sort((a, b) => String(nf82Due(a)).localeCompare(String(nf82Due(b))) || String(a.date).localeCompare(String(b.date)));
  if(open.some(s => s.pending)) throw new Error('One of their sales is still waiting to upload. Try again when the internet is back.');
  let left = Math.round((Number(amount) || 0) * 100) / 100; const before = [];
  for(const s of open){ if(left < 0.01) break; const use = Math.min(left, bkSaleBalance(s)), old = s.payments || [];
    const payments = old.concat([{method, amount: Math.round(use * 100) / 100, date: APP_TODAY, by: bkMe(), ref: ref || null, via: via || 'alert'}]);
    if(myBusiness){ const { error } = await sb.from('downstream_sales').update({payments}).eq('id', s.id); if(error) throw error; }
    before.push([s, old]); s.payments = payments; left = Math.round((left - use) * 100) / 100; }
  try{ bkSaveDemo(); }catch(e){} try{ bkRefreshViews(); }catch(e){}
  const undo = async () => { for(const [s, old] of before){ if(myBusiness){ const { error } = await sb.from('downstream_sales').update({payments: old}).eq('id', s.id); if(error){ showToast(error.message, 'error'); return false; } } s.payments = old; } try{ bkSaveDemo(); }catch(e){} try{ bkRefreshViews(); }catch(e){} return true; };
  return {saved: Math.round(((Number(amount) || 0) - left) * 100) / 100, left, undo};
}
/* record a payment against a customer's delivery bills (oldest due first), with undo */
function nf98PayPo(key, amount, method, ref){
  let invs = []; try{ invs = unpaidInvoicesFor('supplier'); }catch(e){}
  invs = String(key).startsWith('po:') ? invs.filter(r => r.po.id === String(key).slice(3)) : invs.filter(r => r.po.buyerId === key);
  invs.sort((a, b) => String(a.due || '9999').localeCompare(String(b.due || '9999')));
  let left = Math.round((Number(amount) || 0) * 100) / 100; const before = [];
  invs.forEach(r => { if(left <= 0.004) return; const room = Math.max(0, roundPeso(r.balance - (r.pending || 0))), use = Math.min(left, room > 0 ? room : r.balance); if(use <= 0) return;
    const po = r.po, L = paymentListFor(po, 'invoice'); before.push([po, JSON.parse(JSON.stringify(L))]);
    const entry = {id: newRecordId(), method, amount: roundPeso(use), reference: ref || null, checkDate: null, date: APP_TODAY, proofUrl: null, proofName: null, submittedBy: 'supplier', recordedBy: typeof slMemberName === 'function' ? slMemberName() : null, confirmStatus: 'confirmed', confirmedAt: APP_TODAY};
    L.push(entry); settleInvoiceStatus(po); poLogHistory(po, 'supplier', `Payment received — ${paymentSummaryText(entry)} (matched from a payment alert)`); afterPaymentChange(po); left = roundPeso(left - use); });
  const undo = async () => { before.forEach(([po, old]) => { const L = paymentListFor(po, 'invoice'); L.splice(0, L.length, ...old); settleInvoiceStatus(po); poLogHistory(po, 'supplier', 'Payment taken back (undo)'); afterPaymentChange(po); }); return true; };
  return {saved: Math.round(((Number(amount) || 0) - left) * 100) / 100, left, undo};
}
async function nf98ClaimOk(id){
  const c = (NF82G.claims || []).find(x => x.id === id); if(!c || c.status !== 'pending') return;
  if(typeof requirePermission === 'function' && !requirePermission('markInvoicePaid')) return;
  const r = await nf98PayUt(c.customer_name, Number(c.amount) || 0, nf82SaleMethod(c.method), c.reference, 'link');
  if(myBusiness){ const { error } = await sb.from('utang_claims').update({status: 'confirmed', decided_by: bkMe()}).eq('id', id); if(error){ await r.undo(); throw error; } }
  c.status = 'confirmed'; c.decided_at = new Date().toISOString();
  r.undo2 = async () => { if(!(await r.undo())) return false; if(myBusiness){ const { error } = await sb.from('utang_claims').update({status: 'pending', decided_by: null}).eq('id', id); if(error){ showToast(error.message, 'error'); return false; } } c.status = 'pending'; c.decided_at = null; return true; };
  return r;
}

/* ---------- one popup to confirm money: alerts from your phone + people who say they paid ---------- */
function nf98ConfItems(){
  const out = [];
  (NF98Q.sig || []).forEach(s => { out.push({t: 'sig', id: s.id, s, amt: Number(s.amount) || 0, who: s.payer || 'Someone', at: s.received_at}); });
  try{ nf82Claims().forEach(c => out.push({t: 'claim', id: c.id, c, amt: Number(c.amount) || 0, who: c.customer_name, at: c.created_at})); }catch(e){}
  try{ nf43Claims().forEach(c => out.push({t: 'po', id: c.po.id + ':' + c.key, c, amt: Number(c.p.amount) || 0, who: c.po.buyerName || c.po.customerName || 'Customer', at: c.p.date})); }catch(e){}
  return out;
}
function nf98When(at){ try{ const d = new Date(at); if(isNaN(d)) return ''; const mins = Math.round((Date.now() - d) / 60000); if(mins < 1) return 'just now'; if(mins < 60) return mins + ' min ago'; if(mins < 600) return Math.round(mins / 60) + ' hr ago'; return d.toLocaleDateString('en-PH', {month: 'short', day: 'numeric'}); }catch(e){ return ''; } }
function nf98ConfRow(x, i, focus){
  const hl = focus && (focus === x.id || focus === x.t || (x.t === 'po' && focus === 'po')) ? ' hl' : '';
  if(x.t === 'sig'){ const s = x.s, a = NF98_APP[s.app] || NF98_APP.bank, m = s._m || (s._m = nf98SigMatch(s)), pick = s._pick != null ? s._pick : (m[0] && m[0].score >= 30 ? 0 : -1), c = m[pick];
    return `<div class="nf98-cr sig${hl}" data-i="${i}"><span class="app" style="color:${a[1]};background:${a[2]}">${nf98qE(a[0])}</span>
      <div class="w"><b>${nf98qP(s.amount)} came in${s.payer ? ' from ' + nf98qE(s.payer) : ''}</b><small>${nf98qE(a[0])} alert on your phone · ${nf98qE(nf98When(s.received_at))}${s.reference ? ' · ref ' + nf98qE(s.reference) : ''}</small>
        <label class="mt"><span>${c ? 'Looks like' : 'Whose payment is it?'}</span><select onchange="nf98SigPick('${nf98qE(s.id)}', this.value)">${c ? '' : '<option value="-1">Pick who paid…</option>'}${m.map((o, j) => `<option value="${j}"${j === pick ? ' selected' : ''}>${nf98qE(o.name)} · owes ${nf98qP(o.owed)}${o.why && j === 0 && o.score >= 30 ? ' · ' + nf98qE(o.why) : ''}</option>`).join('')}</select></label></div>
      <div class="bt"><button type="button" class="nf82-btn p" ${c ? '' : 'disabled'} onclick="nf98SigOk('${nf98qE(s.id)}')">${nf98Ic(NF98QI.check, 16)}${c ? `Confirm ${nf98qP(s.amount)} from ${nf98qE(nf98qFirst(c.name))}` : 'Confirm'}</button><button type="button" class="nf82-btn s" onclick="nf98SigSkip('${nf98qE(s.id)}')">Not for a bill</button></div></div>`; }
  const how = x.t === 'claim' ? `${(typeof NF82_MI === 'object' && NF82_MI[x.c.method]) || x.c.method || 'Payment'}${x.c.reference ? ' · ref ' + x.c.reference : ''} · from their pay link` : `${(PAYMENT_METHOD_LABELS || {})[x.c.p.method] || String(x.c.p.method || 'Payment').replace(/^./, c => c.toUpperCase())}${x.c.p.reference ? ' · ref ' + x.c.p.reference : ''} · ${String(x.c.po.poNumber || '').replace(/^PO-\d{4}-/, 'Order ')}`;
  const isChk = x.t === 'po' && String(x.c.p.method || '').toLowerCase() === 'check';
  return `<div class="nf98-cr${hl}" data-i="${i}"><span class="app say">${nf98Ic(NF98QI.hand, 18)}</span><div class="w"><b>${nf98qE(x.who)} says they paid ${nf98qP(x.amt)}</b><small>${nf98qE(how)}${x.at ? ' · ' + nf98qE(nf98When(x.at)) : ''}</small>
    ${x.t === 'claim' && x.c.proof_path ? `<button type="button" class="nf98-lk2" onclick="nf82ShowProof('${nf98qE(x.c.proof_path)}')">See their screenshot</button>` : ''}</div>
    <div class="bt"><button type="button" class="nf82-btn p" onclick="nf98ConfOk(${i})">${nf98Ic(NF98QI.check, 16)}${isChk ? 'Check cleared' : `Confirm ${nf98qP(x.amt)} from ${nf98qE(nf98qFirst(x.who))}`}</button><button type="button" class="nf82-btn s" onclick="nf98ConfNo(${i})">${isChk ? 'Bounced' : 'Not in yet'}</button></div></div>`;
}
function nf98AndroidPay(){
  const A = window.NiftiAndroid;
  if(A && typeof A.payMatchOn === 'function'){ let on = true; try{ on = !!A.payMatchOn(); }catch(e){}
    return `<label class="nf98-tip nf98-sw"><input type="checkbox" ${on ? 'checked' : ''} onchange="try{ NiftiAndroid.payMatch(this.checked); showToast(this.checked ? 'Nifti will read GCash, Maya and bank alerts on this phone.' : 'Stopped. Nifti no longer reads payment alerts on this phone.', 'success'); }catch(e){}"><span><b>Read GCash, Maya and bank alerts on this phone</b><br>Only money-in alerts are read. Sent, paid and other notifications stay on the phone.</span></label>`; }
  return `<p class="nf98-tip">${nf98Ic(NF98QI.phone, 16)}<span>With the Nifti app on your Android phone, GCash, Maya and bank alerts show up here by themselves, already matched to who owes you.</span></p>`; }
async function nf98Confirm(focus){
  if(focus !== undefined) NF98Q.focus = focus || null;
  await nf98SigLoad();
  try{ if(typeof nf82GLoad === 'function') await nf82GLoad(); }catch(e){}
  const items = nf98ConfItems(); NF98Q.conf = items;
  const f = NF98Q.focus || '', fid = f.replace(/^(claim|link):/, ''), focusKey = f === 'signals' ? 'sig' : /^claim:/.test(f) ? fid : /^link:/.test(f) ? 'po' : '';
  const order = items.map((x, i) => [x, i]).sort((a, b) => (Number(b[0].id === focusKey || b[0].t === focusKey) - Number(a[0].id === focusKey || a[0].t === focusKey)) || ({sig: 0, claim: 1, po: 2}[a[0].t] - {sig: 0, claim: 1, po: 2}[b[0].t]));
  const tot = items.reduce((a, x) => a + x.amt, 0), sigN = items.filter(x => x.t === 'sig').length;
  const body = items.length ? `<div class="nf98-conf"><p class="nf98-lead">Open your GCash, Maya or bank first. When you see the money, one tap records it and takes it off what they owe.</p>
      <div class="sum"><span><b>${items.length}</b> to confirm</span><span><b>${nf98qP(tot)}</b> in all</span></div>
      ${order.map(([x, i]) => nf98ConfRow(x, i, focusKey)).join('')}
      ${nf98AndroidPay()}</div>`
    : `<div class="nf98-empty2">${nf98Ic(NF98QI.check, 26)}<b>Nothing to confirm</b><span>When someone pays through their link, or a GCash, Maya or bank alert comes in on your phone, it shows up here.</span></div>`;
  nf98Pop('nf98Conf', 'Confirm payments', body, '', {wide: true});
}
window.nf98Confirm = nf98Confirm;
function nf98SigPick(id, v){ const s = (NF98Q.sig || []).find(x => x.id === id); if(!s) return; s._pick = Number(v); nf98Confirm(); }
async function nf98SigSet(s, status, name){ if(s._demo || !nf98Real()) return true; const { error } = await sb.rpc('payment_signal_set', {p_id: s.id, p_status: status, p_matched: name || null}); if(error){ showToast(error.message, 'error'); return false; } return true; }
async function nf98SigOk(id){
  const s = (NF98Q.sig || []).find(x => x.id === id); if(!s || NF98Q.busy) return; const m = s._m || nf98SigMatch(s), pick = s._pick != null ? s._pick : 0, c = m[pick]; if(!c) return;
  if(typeof requirePermission === 'function' && !requirePermission('markInvoicePaid')) return;
  NF98Q.busy = true; const meth = s.app === 'maya' ? 'maya' : s.app === 'gcash' ? 'gcash' : 'bank';
  try{
    let r;
    if(c.k === 'claim') r = await nf98ClaimOk(c.id);
    else if(c.k === 'po'){ confirmPaymentReceived(c.po, c.kind, c.key); r = {saved: Number(s.amount), left: 0, undo: null}; }
    else if(c.k === 'ut') r = await nf98PayUt(c.id, Number(s.amount), meth, s.reference, 'alert');
    else r = nf98PayPo(c.id, Number(s.amount), meth === 'bank' ? 'bank_transfer' : meth, s.reference);
    if(!r) throw new Error('Nothing to record');
    if(!(await nf98SigSet(s, 'matched', c.name))){ if(r.undo2) await r.undo2(); else if(r.undo) await r.undo(); NF98Q.busy = false; return; }
    NF98Q.sig = (NF98Q.sig || []).filter(x => x !== s);
    const undo = r.undo2 || r.undo;
    nf84Undo(`${nf98qP(r.saved)} from ${c.name} saved${r.left >= 0.01 ? `. ${nf98qP(r.left)} more than they owe was not recorded` : ''}.`, undo ? async () => { if(await undo()){ await nf98SigSet(s, 'new'); delete s._m; NF98Q.sig = [s].concat(NF98Q.sig || []); nf98Refresh(); showToast('Undone. The payment is back to confirm.', 'success'); } } : null, 8);
  }catch(e){ showToast("Couldn't save it: " + (e.message || 'try again'), 'error'); }
  NF98Q.busy = false; nf98Refresh();
}
async function nf98SigSkip(id){
  const s = (NF98Q.sig || []).find(x => x.id === id); if(!s) return;
  if(!(await nf98SigSet(s, 'dismissed'))) return;
  NF98Q.sig = (NF98Q.sig || []).filter(x => x !== s); nf98Refresh();
  nf84Undo(`Kept out of your bills: ${nf98qP(s.amount)}${s.payer ? ' from ' + s.payer : ''}.`, async () => { if(await nf98SigSet(s, 'new')){ NF98Q.sig = [s].concat(NF98Q.sig || []); nf98Refresh(); } }, 8);
}
async function nf98ConfOk(i){
  const x = (NF98Q.conf || [])[i]; if(!x || NF98Q.busy) return; NF98Q.busy = true;
  try{
    if(x.t === 'claim'){ const r = await nf98ClaimOk(x.c.id); if(r){ nf84Undo(`${nf98qP(r.saved)} from ${x.who} saved.`, async () => { if(await r.undo2()){ nf98Refresh(); showToast('Undone. It is back to confirm.', 'success'); } }, 8); try{ nf82Receipt({name: x.c.customer_name, key: 'ut:' + nf82Norm(x.c.customer_name), amt: r.saved, method: nf82SaleMethod(x.c.method), left: nf82UtOwes(x.c.customer_name)}); }catch(e){} } }
    else if(x.t === 'po') confirmPaymentReceived(x.c.po.id, x.c.kind, x.c.key);
  }catch(e){ showToast("Couldn't save it: " + (e.message || 'try again'), 'error'); }
  NF98Q.busy = false; setTimeout(nf98Refresh, 80);
}
function nf98ConfNo(i){
  const x = (NF98Q.conf || [])[i]; if(!x) return;
  if(x.t === 'claim'){ const body = `<p class="nf98-lead">${nf98qE(x.who)} says they paid ${nf98qP(x.amt)}. What's wrong?</p><div class="nf98-why">${["Not in my account yet", "Wrong amount", "Can't find this payment"].map(w => `<button type="button" class="nf82-btn s" onclick="slClose('nf98No'); nf82ClaimNo('${nf98qE(x.c.id)}', ${nf98qE(JSON.stringify(w))}).then(() => setTimeout(nf98Refresh, 120))">${nf98qE(w)}</button>`).join('')}</div>`;
    return nf98Pop('nf98No', 'Not received', body, ''); }
  slClose('nf98Conf'); navigate('orders'); setTimeout(() => { try{ nfoOpen(x.c.po.id); }catch(e){} }, 120);
}
function nf98Refresh(){ try{ if(document.getElementById('nf98Conf')) nf98Confirm(); }catch(e){} try{ if(document.getElementById('nf98Inbox')) nf98Inbox(); }catch(e){} try{ nf98NowPaint(true); }catch(e){} try{ renderCollectionsPage(); }catch(e){} }

/* ---------- one ranked inbox: Home alerts + messages to answer + payments to confirm ---------- */
function nf98Items(){
  const it = []; let b = {}; try{ b = window._nf86B = nf85Brief(); }catch(e){}
  const conf = nf98ConfItems(), ctot = conf.reduce((a, x) => a + x.amt, 0);
  if(conf.length){ const one = conf[0], c1 = one.t === 'sig' ? (one.s._m || (one.s._m = nf98SigMatch(one.s)))[0] : null;
    it.push({k: 'confirm', cat: 'pay', ic: NF98QI.peso, tone: 'g', score: 100 + Math.min(20, ctot / 2000), t: conf.length === 1 ? `Confirm ${nf98qP(one.amt)} from ${nf98qFirst(c1 && c1.score >= 30 ? c1.name : one.who)}` : `Confirm ${conf.length} payments · ${nf98qP(ctot)}`, s: conf.length === 1 ? (one.t === 'sig' ? `${(NF98_APP[one.s.app] || NF98_APP.bank)[0]} alert · check your account, then one tap` : 'They say they paid · check your account, then one tap') : 'Check your GCash, Maya or bank, then one tap each', b: 'Confirm', a: 'nf98Confirm()'}); }
  if(b.yShort) it.push({k: 'cash', cat: 'cash', ic: NF98QI.cash, tone: 'r', score: 92, t: `Yesterday's cash was ${nf98qP(-b.yShort.difference)} short`, s: `Counted by ${b.yShort.by || 'staff'} · ask about it today`, b: 'Check', a: "nf86Task('cash')"});
  if(b.late && b.late.length) it.push({k: 'late', cat: 'utang', ic: NF98QI.hand, tone: 'r', score: 86 + Math.min(10, (b.lateAmt || 0) / 5000), t: `Collect ${nf98qP(b.lateAmt)} late utang`, s: `${b.late.length} ${b.late.length === 1 ? 'person' : 'people'} · ${b.late[0].name} owes the most (${nf98qP(b.late[0].total)})`, b: 'Collect', a: "nf86Task('late')"});
  if(b.need) it.push({k: 'orders', cat: 'orders', ic: NF98QI.list, tone: 'y', score: 82, t: `${b.need} order${b.need === 1 ? '' : 's'} need${b.need === 1 ? 's' : ''} you`, s: 'Bill, confirm or answer them', b: 'Do it', a: "nf86Task('orders')"});
  if(b.dueToday && b.dueToday.length) it.push({k: 'due', cat: 'utang', ic: NF98QI.bell, tone: 'y', score: 78, t: `${b.dueToday.length} ${b.dueToday.length === 1 ? 'person is' : 'people are'} due to pay today`, s: b.dueToday.slice(0, 2).map(g => g.name).join(', '), b: 'Remind', a: "nf86Task('due')"});
  if(b.low && b.low.length){ const f = b.low[0]; it.push({k: 'reorder', cat: 'stock', ic: NF98QI.box, tone: 'y', score: 72 + (b.low.length > 2 ? 4 : 0), t: b.low.length === 1 ? `${f.name} is running out` : `${b.low.length} items are running out`, s: b.low.length === 1 ? `${f.onHand} ${typeof nf98Unit === 'function' ? nf98Unit(f.unit || 'pc', f.onHand) : (f.unit || 'left')} left · order before it's gone` : b.low.slice(0, 3).map(i => i.name).join(', '), b: 'Reorder', a: "nf86Task('reorder')"}); }
  if(b.bills && b.bills.length) it.push({k: 'bills', cat: 'bills', ic: NF98QI.bill, tone: 'y', score: 68, t: `${b.bills.length} supplier bill${b.bills.length === 1 ? '' : 's'} due within 3 days`, s: nf98qP(b.bills.reduce((a, r) => a + (Number(r.balance) || 0), 0)) + ' to pay', b: 'Pay', a: "nf86Task('bills')"});
  if(b.stops) it.push({k: 'deliveries', cat: 'deliv', ic: NF98QI.truck, tone: 'b', score: 66, t: `${b.stops} deliver${b.stops === 1 ? 'y' : 'ies'} to send out today`, s: 'Check the rider has the list and the items', b: 'Check', a: "nf86Task('deliveries')"});
  let convs = []; try{ convs = (getConversations() || []).filter(c => c && Number(c.unread) > 0 && !c.isTeam); }catch(e){}
  convs.sort((a, b2) => Number(b2.unread) - Number(a.unread)).forEach(c => it.push({k: 'msg:' + c.id, cat: 'msg', ic: NF98QI.chat, tone: 'b', score: 60 + Math.min(6, Number(c.unread)), t: `Reply to ${c.name}`, s: `${c.unread} new message${Number(c.unread) === 1 ? '' : 's'}`, b: 'Reply', a: `nf98GoChat('${nf98qE(String(c.id)).replace(/'/g, '')}')`}));
  if(b.incoming && b.incoming.length) it.push({k: 'prices', cat: 'prices', ic: NF98QI.tag, tone: 'b', score: 56, t: `${b.incoming.length} supplier price increase${b.incoming.length === 1 ? '' : 's'} coming`, s: `Order ${b.incoming[0].product} before ${nf85Day(b.incoming[0].effective_date)} to keep today's price`, b: 'Review', a: "nf86Task('prices')"});
  const h = new Date().getHours(); if(h >= 16 && !nf98ClosedToday()) it.push({k: 'close', cat: 'close', ic: NF98QI.moon, tone: 'n', score: h >= 19 ? 84 : 58, t: 'Close the day in 3 taps', s: "Count the cash, check who didn't pay, see tomorrow", b: 'Close the day', a: 'nf98Close()'});
  return it.sort((a, c) => c.score - a.score);
}
function nf98Top3(items){ const pref = ['pay', 'utang', 'stock'], out = [];
  pref.forEach(c => { const x = items.find(i => i.cat === c && !out.includes(i)); if(x) out.push(x); });
  items.forEach(i => { if(out.length < 3 && !out.includes(i)) out.push(i); });
  return out.slice(0, 3).sort((a, c) => c.score - a.score); }
function nf98Row(x, n){ return `<div class="nf98-ir t-${x.tone}">${n ? `<span class="no">${n}</span>` : ''}<span class="ic">${nf98Ic(x.ic, 19)}</span><div class="w"><b>${nf98qE(x.t)}</b><small>${nf98qE(x.s)}</small></div><button type="button" class="nf82-btn ${n === 1 || x.cat === 'pay' ? 'p' : 's'}" onclick="${x.a}">${nf98qE(x.b)}</button></div>`; }
async function nf98Inbox(){
  await nf98SigLoad(); const items = nf98Items();
  const groups = [['Money', ['pay', 'cash', 'utang', 'bills']], ['Orders & stock', ['orders', 'stock', 'deliv', 'prices']], ['Messages', ['msg']], ['End of day', ['close']]];
  const body = items.length ? `<div class="nf98-inbox"><p class="nf98-lead">Everything that needs you today, most important first. Payments to confirm, Home alerts and messages are all here.</p>
      ${groups.map(([g, cats]) => { const l = items.filter(i => cats.includes(i.cat)); return l.length ? `<h4>${g}<span>${l.length}</span></h4>${l.map(x => nf98Row(x)).join('')}` : ''; }).join('')}</div>`
    : `<div class="nf98-empty2">${nf98Ic(NF98QI.check, 26)}<b>All clear</b><span>Nothing needs you right now. New payments, orders and messages land here.</span></div>`;
  nf98Pop('nf98Inbox', `Your inbox${items.length ? ' · ' + items.length : ''}`, body, '', {wide: true});
}
window.nf98Inbox = nf98Inbox;
function nf98GoChat(id){ document.querySelectorAll('.share-modal-backdrop').forEach(m => m.remove()); try{ go('messages'); }catch(e){} setTimeout(() => { try{ selectConversation(id); }catch(e){} }, 300); }

/* ---------- Home: "Do these 3 now" on top, everything else folded under "More on today" ---------- */
const NF98_SECS = [['brief', 'Briefing', () => document.getElementById('nf85Brief')], ['todo', 'What to do', () => [...document.querySelectorAll('#mhHome > .rows > section')].find(s => /What to do/.test((s.querySelector('h2,h3,b') || {}).textContent || s.textContent.slice(0, 40)))],
  ['owed', 'Who owes you', () => document.getElementById('nf82Home')], ['stock', 'What runs out', () => document.getElementById('srCard')], ['board', 'Where every order is', () => [...document.querySelectorAll('#mhHome > .rows > section')].find(s => /Where every order is/.test(s.textContent.slice(0, 80)))]];
function nf98Open(){ try{ return new Set(JSON.parse(sessionStorage.getItem('nf98-open') || '[]')); }catch(e){ return new Set(); } }
function nf98OpenSet(s){ try{ sessionStorage.setItem('nf98-open', JSON.stringify([...s])); }catch(e){} }
function nf98Unfold(k){ const s = nf98Open(); if(k === 'all'){ const all = NF98_SECS.every(([x]) => s.has(x)); NF98_SECS.forEach(([x]) => all ? s.delete(x) : s.add(x)); } else if(s.has(k)) s.delete(k); else s.add(k);
  nf98OpenSet(s); nf98NowPaint(true); if(k !== 'all' && s.has(k)){ const sec = NF98_SECS.find(x => x[0] === k), el = sec && sec[2](); if(el) setTimeout(() => el.scrollIntoView({behavior: 'smooth', block: 'start'}), 60); } }
window.nf98Unfold = nf98Unfold;
function nf98StartState(){ try{ const st = nf82Steps(), act = st.filter(s => !s.skipped), done = act.filter(s => s.done).length; return {done, n: act.length}; }catch(e){ return null; } }
function nf98ChipMeta(k){ try{
  if(k === 'owed'){ const t = nf83Rows().reduce((a, g) => a + g.total, 0); return t >= 1 ? nf98qShort(t) : ''; }
  if(k === 'stock'){ const b = window._nf86B; return b && b.low && b.low.length ? String(b.low.length) : ''; }
  if(k === 'todo'){ const el = NF98_SECS[1][2](); const m = el && el.textContent.match(/Act Today\s*(\d+)/); return m ? m[1] : ''; }
  if(k === 'board'){ let n = 0; try{ n = nfoAll().filter(r => r.band !== 'done').length; }catch(e){} return n ? String(n) : ''; }
  }catch(e){} return ''; }
function nf98NowPaint(force){
  const home = document.getElementById('mhHome'); if(!home || !document.querySelector('#page-dashboard.active')) return;
  if(!nf98qOwner()){ home.classList.remove('nf98-fold'); const o = document.getElementById('nf98Now'); if(o) o.remove(); return; }
  const items = nf98Items(), top = nf98Top3(items), open = nf98Open(), ss = nf98StartState(), showStart = window._nf98StartOpen;
  const chips = NF98_SECS.filter(([, , f]) => f()).map(([k, l]) => { const m = nf98ChipMeta(k); return `<button type="button" class="${open.has(k) ? 'on' : ''}" aria-pressed="${open.has(k)}" onclick="nf98Unfold('${k}')">${nf98qE(l)}${m ? ` <em>${nf98qE(m)}</em>` : ''}</button>`; });
  if(ss && ss.done >= 5 && ss.done < ss.n) chips.push(`<button type="button" class="${showStart ? 'on' : ''}" onclick="window._nf98StartOpen=!window._nf98StartOpen; nf82StartPaint(true); nf98NowPaint(true)">Finish setup <em>${ss.done}/${ss.n}</em></button>`);
  const allOpen = NF98_SECS.filter(([, , f]) => f()).every(([k]) => open.has(k));
  const html = `<section class="nf98-now panel-card" id="nf98Now" aria-labelledby="nf98NowH"><div class="h"><div><h2 id="nf98NowH">${top.length ? `Do ${top.length === 1 ? 'this' : 'these ' + top.length} now` : 'All clear for now'}</h2><p>${top.length ? 'Most money and most urgent first. Done ones drop off by themselves.' : 'Nothing needs you right now. New payments, orders and messages show up here.'}</p></div>
      <button type="button" class="nf98-all" onclick="nf98Inbox()">${nf98Ic(NF98QI.list, 16)}See all${items.length ? ` <em>${items.length}</em>` : ''}</button></div>
    ${top.length ? `<div class="l">${top.map((x, i) => nf98Row(x, i + 1)).join('')}</div>` : `<div class="nf98-clear">${nf98Ic(NF98QI.spark, 22)}<span>You're on top of everything.</span></div>`}
    <div class="more"><b>More on today</b><div class="chips">${chips.join('')}${chips.length > 1 ? `<button type="button" class="all${allOpen ? ' on' : ''}" onclick="nf98Unfold('all')">${allOpen ? 'Fold all' : 'Show all'}</button>` : ''}</div></div></section>`;
  let el = document.getElementById('nf98Now');
  if(!el || force || el.dataset.k !== html){ if(el){ if(el.dataset.k !== html){ el.outerHTML = html; el = document.getElementById('nf98Now'); } } else { const a = home.querySelector('.hero, .page-head'); if(a) a.insertAdjacentHTML('afterend', html); else home.insertAdjacentHTML('afterbegin', html); el = document.getElementById('nf98Now'); } if(el) el.dataset.k = html; }
  if(el){ const a = home.querySelector('.hero, .page-head'); if(a && a.nextElementSibling !== el) a.insertAdjacentElement('afterend', el); }
  home.classList.add('nf98-fold');
  NF98_SECS.forEach(([k, , f]) => { const s = f(); if(s){ s.classList.add('nf98-sec'); s.classList.toggle('nf98-open', open.has(k)); } });
  const tip = document.getElementById('nf26Tip'); if(tip) tip.classList.add('nf98-sec');
}
NF45_AFTER.push(page => { try{ if(page && page.id === 'page-dashboard') nf98NowPaint(); }catch(e){ console.warn('nf98 now', e); } });
setInterval(() => { try{ if(document.querySelector('#page-dashboard.active') && !document.querySelector('.share-modal-backdrop')) nf98NowPaint(); }catch(e){} }, 4000);
window.addEventListener('load', () => setTimeout(() => { nf98SigLoad().then(() => { try{ nf98NowPaint(true); }catch(e){} }); }, 2500));

/* Start here goes away at 5 of 7 steps (a "Finish setup" chip brings it back) */
try{ if(typeof nf82StartPaint === 'function' && !nf82StartPaint._nf98){ const o = nf82StartPaint; nf82StartPaint = function(force){ const ss = nf98StartState();
  if(ss && ss.done >= 5 && ss.done < ss.n && !window._nf98StartOpen){ const w = document.getElementById('nf82StartW'); if(w) w.remove(); return; }
  return o.apply(this, arguments); }; nf82StartPaint._nf98 = 1; window.nf82StartPaint = nf82StartPaint; } }catch(e){}

/* ---------- Close the day in 3 taps: cash (expected filled in) → unpaid today → tomorrow's deliveries ---------- */
function nf98ClosedToday(){ try{ const t = bkCashSummary(String(APP_TODAY).slice(0, 7)).today; return !!t; }catch(e){ return false; } }
function nf98Unpaid(){ try{ return bkLiveSales().filter(s => s.date === APP_TODAY && bkSaleBalance(s) >= 1).map(s => ({s, name: s.customer && s.customer !== 'Walk-in' ? s.customer : 'Walk-in', bal: bkSaleBalance(s)})); }catch(e){ return []; } }
function nf98Tomorrow(){ const tom = addDaysIso(APP_TODAY, 1), out = [];
  try{ const routes = (typeof routesCache !== 'undefined' && routesCache) || (typeof demoRoutes !== 'undefined' ? demoRoutes : []); routes.filter(r => r.route_date === tom).forEach(r => (r.stops || []).filter(s => s.status !== 'done' && s.status !== 'delivered').forEach(s => out.push({who: s.buyer_name || s.name || 'Stop', rider: r.driver_name || r.rider || '', what: s.items_text || s.note || '', amt: Number(s.amount) || 0}))); }catch(e){}
  try{ getSupplierPOs().filter(o => String(o.neededBy || o.needed_by || o.deliveryDate || '').slice(0, 10) === tom && !['draft', 'cancelled', 'delivered', 'paid', 'closed'].includes(o.status)).forEach(o => { if(!out.some(x => x.who === o.buyerName)) out.push({who: o.buyerName || 'Customer', rider: '', what: String(o.poNumber || '').replace(/^PO-\d{4}-/, 'Order '), amt: typeof poTotal === 'function' ? poTotal(o) : 0}); }); }catch(e){}
  return out; }
function nf98CashWhy(exp){ const p = exp.parts || {}, out = [];
  [['fund', 'Starting cash', '+'], ['sales', 'cash sales', '+'], ['collections', 'cash collected', '+'], ['ownerIn', 'owner put in', '+'], ['expenses', 'spent', '−'], ['suppliers', 'paid suppliers', '−'], ['owner', 'owner took', '−'], ['bank', 'deposited', '−']]
    .forEach(([k, l, sg]) => { const v = Number(p[k]) || 0; if(v >= 1) out.push(`${out.length ? sg + ' ' : ''}${l} ${nf98qP(v)}`); });
  return out.join(' ') + (Number(exp.gcash) >= 1 ? ` · GCash/Maya ${nf98qP(exp.gcash)} is not in the drawer` : ''); }
function nf98Close(step){
  const C = NF98Q.close || (NF98Q.close = {});
  if(step) NF98Q.step = step; else if(!document.getElementById('nf98Close')){ NF98Q.step = nf98ClosedToday() ? 2 : 1; C.saved = null; }
  const s = NF98Q.step, boss = nf98qOwner();
  let exp = null; try{ exp = cashExpected(APP_TODAY, (typeof bkHereBranch === 'function' && bkHereBranch()) || 'Main'); }catch(e){}
  const counted = (() => { try{ return bkCashSummary(String(APP_TODAY).slice(0, 7)).today; }catch(e){ return null; } })();
  const steps = [['Cash', 1], ['Unpaid today', 2], ['Tomorrow', 3]];
  const bar = `<ol class="nf98-steps">${steps.map(([l, n]) => `<li class="${n === s ? 'on' : (n === 1 ? counted : n < s) ? 'done' : ''}"><span>${n !== s && (n === 1 ? counted : n < s) ? nf98Ic(NF98QI.check, 14) : n}</span>${l}</li>`).join('')}</ol>`;
  let body = '';
  if(s === 1){
    const e = exp ? Math.round(exp.cash) : 0;
    body = counted && !C.recount ? `<div class="nf98-cd"><div class="ok">${nf98Ic(NF98QI.check, 20)}<div><b>Cash is already counted today</b><span>${boss && counted.counted ? `Counted ${nf98qP((counted.counted || {}).cash || 0)}` : 'Saved'}${boss && counted.difference ? ` · ${counted.difference < 0 ? nf98qP(-counted.difference) + ' short' : nf98qP(counted.difference) + ' over'}` : ''}</span></div></div>
        <div class="acts"><button type="button" class="nf82-btn p" onclick="nf98Close(2)">Next: unpaid today</button><button type="button" class="nf82-btn s" onclick="NF98Q.close.recount=1; nf98Close(1)">Count again</button></div></div>`
      : `<div class="nf98-cd"><p class="q">${boss ? `Nifti expects <b>${nf98qP(e)}</b> in the drawer.` : 'Count every peso in the drawer.'}</p>
        ${boss && exp && exp.parts ? `<p class="sub">${nf98qE(nf98CashWhy(exp))}</p>` : ''}
        <label class="amt"><span>Cash counted</span><div><i>₱</i><input id="nf98Cash" inputmode="decimal" value="${boss ? e : ''}" placeholder="0" onfocus="this.select()"></div></label>
        <div class="acts">${boss ? `<button type="button" class="nf82-btn p" onclick="nf98CashSave(true)">${nf98Ic(NF98QI.check, 16)}It matches · save</button><button type="button" class="nf82-btn s" onclick="nf98CashSave(false)">Save what I typed</button>` : `<button type="button" class="nf82-btn p" onclick="nf98CashSave(false)">Save the count</button>`}</div>
        <p class="err" id="nf98CashErr"></p></div>`;
  } else if(s === 2){
    const un = nf98Unpaid(), tot = un.reduce((a, x) => a + x.bal, 0);
    body = `<div class="nf98-cd">${un.length ? `<p class="q"><b>${un.length}</b> sale${un.length === 1 ? '' : 's'} today ${un.length === 1 ? "wasn't" : "weren't"} paid in full · <b>${nf98qP(tot)}</b></p>
        <div class="nf98-ul">${un.map((x, i) => `<div class="r"><div class="w"><b>${nf98qE(x.name)}</b><small>${nf98qE((x.s.lines || []).slice(0, 2).map(l => l.product).join(', '))}</small></div><b class="a">${nf98qP(x.bal)}</b>
          <div class="b">${x.name !== 'Walk-in' ? `<button type="button" class="nf82-btn s" onclick="nf98PaidNow(${i})">Paid now</button><button type="button" class="nf82-btn s" onclick="nf98DueTom(${i})">Remind tomorrow</button>` : ''}</div></div>`).join('')}</div>
        <p class="sub">Anything left here stays as utang and shows up in Who owes you.</p>`
      : `<div class="ok">${nf98Ic(NF98QI.check, 20)}<div><b>Everyone paid today</b><span>No new utang from today's sales.</span></div></div>`}
      <div class="acts"><button type="button" class="nf82-btn p" onclick="nf98Close(3)">${un.length ? 'All good · next' : 'Next: tomorrow'}</button><button type="button" class="nf82-btn s" onclick="nf98Close(1)">Back</button></div></div>`;
  } else if(s === 3){
    const tm = nf98Tomorrow();
    body = `<div class="nf98-cd">${tm.length ? `<p class="q"><b>${tm.length}</b> deliver${tm.length === 1 ? 'y' : 'ies'} for tomorrow</p><div class="nf98-ul">${tm.map(x => `<div class="r"><div class="w"><b>${nf98qE(x.who)}</b><small>${nf98qE([x.what, x.rider ? 'rider ' + x.rider : 'no rider yet'].filter(Boolean).join(' · '))}</small></div>${x.amt ? `<b class="a">${nf98qP(x.amt)}</b>` : '<span></span>'}<div class="b"></div></div>`).join('')}</div>`
      : `<div class="ok">${nf98Ic(NF98QI.check, 20)}<div><b>No deliveries tomorrow</b><span>Nothing to pack tonight.</span></div></div>`}
      <div class="acts"><button type="button" class="nf82-btn p" onclick="nf98Close(4)">${nf98Ic(NF98QI.check, 16)}Looks right · close the day</button>${tm.length ? `<button type="button" class="nf82-btn s" onclick="slClose('nf98Close'); go('routes')">Open Deliveries</button>` : ''}<button type="button" class="nf82-btn s" onclick="nf98Close(2)">Back</button></div></div>`;
  } else {
    const un = nf98Unpaid(), tm = nf98Tomorrow(); try{ localStorage.setItem('nf98-closed:' + ((myBusiness && myBusiness.id) || 'demo'), APP_TODAY); }catch(e){}
    body = `<div class="nf98-done2"><span class="big">${nf98Ic(NF98QI.moon, 28)}</span><b>Day closed</b><p>${counted ? 'Cash counted' : 'Cash not counted'} · ${un.length ? `${un.length} unpaid (${nf98qP(un.reduce((a, x) => a + x.bal, 0))}) kept as utang` : 'everyone paid'} · ${tm.length} deliver${tm.length === 1 ? 'y' : 'ies'} tomorrow.</p><p class="sub">Rest well. Tomorrow at 7 AM Nifti sends your 3 things for the day.</p>
      <div class="acts"><button type="button" class="nf82-btn p" onclick="slClose('nf98Close'); nf98NowPaint(true)">Done</button></div></div>`;
  }
  nf98Pop('nf98Close', 'Close the day', (s <= 3 ? bar : '') + body, '', {wide: true});
  if(s === 1){ const i = document.getElementById('nf98Cash'); if(i && !boss) setTimeout(() => i.focus(), 60); }
}
window.nf98Close = nf98Close;
async function nf98CashSave(asIs){
  const i = document.getElementById('nf98Cash'), err = document.getElementById('nf98CashErr'); const v = String((i || {}).value || '').replace(/[,₱\s]/g, '');
  if(v === '' || !(Number(v) >= 0)){ if(err) err.textContent = 'Type how much cash is in the drawer (₱0 is fine).'; if(i) i.focus(); return; }
  try{ ccStart(APP_TODAY); CC.typed = true; CC.total = v; CC.note = asIs ? 'Matched what Nifti expected (Close the day)' : 'Counted in Close the day'; await ccSave(); }catch(e){ if(err) err.textContent = e.message || "Couldn't save. Try again."; return; }
  if(CC.err){ if(err) err.textContent = CC.err; return; }
  NF98Q.close.recount = 0; nf98Close(2);
}
async function nf98PaidNow(i){ const x = nf98Unpaid()[i]; if(!x) return; try{ const r = await nf98PayUt(x.name, x.bal, 'cash', null, 'close'); nf84Undo(`${nf98qP(r.saved)} cash from ${x.name} saved.`, async () => { if(await r.undo()) nf98Close(2); }, 8); }catch(e){ showToast(e.message || "Couldn't save it.", 'error'); } nf98Close(2); }
async function nf98DueTom(i){ const x = nf98Unpaid()[i]; if(!x) return; const tom = addDaysIso(APP_TODAY, 1), was = x.s.dueDate || null;
  try{ if(typeof nf82SetDue === 'function') await nf82SetDue(x.s.id, tom); else x.s.dueDate = tom; nf84Undo(`${x.name} gets a reminder tomorrow.`, async () => { try{ if(was) await nf82SetDue(x.s.id, was); else { if(myBusiness){ const { error } = await sb.from('downstream_sales').update({due_date: null}).eq('id', x.s.id); if(error) throw error; } x.s.dueDate = null; try{ bkSaveDemo(); }catch(e){} } }catch(e){ showToast(e.message || "Couldn't undo.", 'error'); } }, 8); }catch(e){ showToast(e.message || "Couldn't save it.", 'error'); } }

/* ---------- links from pushes: #confirm=…, #close, #inbox ---------- */
function nf98Hash(h){
  h = String(h || location.hash || '').replace(/^#/, ''); if(!h) return false;
  const go2 = fn => { let n = 0; const t = setInterval(() => { const app = document.getElementById('view-app'); if((app && app.offsetParent !== null) || ++n > 40){ clearInterval(t); if(app && app.offsetParent !== null) fn(); } }, 400); };
  if(/^confirm(=|$)/.test(h)){ const f = decodeURIComponent(h.split('=')[1] || ''); go2(() => { NF98Q.sig = null; nf98SigLoad(true).then(() => nf98Confirm(f)); }); }
  else if(h === 'close') go2(() => nf98Close());
  else if(h === 'inbox') go2(() => nf98Inbox());
  else return false;
  try{ history.replaceState(null, '', location.pathname + location.search); }catch(e){}
  return true;
}
window.addEventListener('load', () => setTimeout(() => nf98Hash(), 900));
window.addEventListener('hashchange', () => nf98Hash());
try{ navigator.serviceWorker && navigator.serviceWorker.addEventListener('message', e => { if(e.data && e.data.type === 'nifti-open'){ try{ nf98Hash(new URL(e.data.url).hash); }catch(x){} } }); }catch(e){}

/* ---------- New order: last 5 customers as one-tap chips; "Same as last time" for walk-in regulars too ---------- */
function nf98Recent(walk){ const seen = new Set(), out = [];
  const add = n => { n = String(n || '').trim(); const k = n.toLowerCase(); if(!n || k === 'walk-in' || seen.has(k)) return; seen.add(k); out.push(n); };
  const ev = [];
  try{ (BK.sales || []).filter(s => !s.voidedAt && !s.deletedAt && s.customer && s.customer !== 'Walk-in').forEach(s => ev.push([s.at || s.date, s.customer])); }catch(e){}
  if(!walk){ try{ purchaseOrders.filter(p => p.supplierId === ME_SUPPLIER && !['draft', 'cancelled'].includes(p.status)).forEach(p => ev.push([p.createdDate, p.buyerName])); }catch(e){} }
  ev.sort((a, b) => String(b[0]).localeCompare(String(a[0]))).forEach(([, n]) => { if(out.length < 5) add(n); });
  if(!walk){ const ppl = (typeof nf95People === 'function' ? nf95People() : buyersData || []).map(b => b.name.toLowerCase()); return out.filter(n => ppl.includes(n.toLowerCase())).slice(0, 5); }
  return out.slice(0, 5); }
function nf98LastSale(name){ const k = String(name || '').toLowerCase(); try{ return (BK.sales || []).filter(s => !s.voidedAt && !s.deletedAt && String(s.customer || '').toLowerCase() === k && (s.lines || []).length).sort((a, b) => String(b.at || b.date).localeCompare(String(a.at || a.date)))[0] || null; }catch(e){ return null; } }
function nf98SameSale(){ const s = NF88O; if(!s) return; const last = nf98LastSale(s.name); if(!last) return;
  const before = JSON.parse(JSON.stringify(s.lines || {}));
  (last.lines || []).forEach(l => { if(!l.product || !(Number(l.qty) > 0)) return; s.lines[l.product] = {qty: Number(l.qty), price: Number(l.unitPrice) || (nf88Price(l.product) || {}).price, unit: l.unit || (nf88Price(l.product) || {}).unit}; });
  nf88Paint(); nf84Undo('Filled in what they bought last time. Change anything you need.', () => { if(NF88O){ NF88O.lines = before; nf88Paint(); } }, 6); }
window.nf98SameSale = nf98SameSale;
function nf98OrdExtras(){
  const s = NF88O, el = document.getElementById('nf88OB'); if(!s || !el || s.done || s.inline) return;
  const who = el.querySelector('.nf95-who'); if(!who) return;
  let chips = el.querySelector('.nf98-rc');
  if(!s.name && !s.who){ const r = nf98Recent(!!s.walkin); const html = r.length ? `<span>Recent</span>${r.map(n => `<button type="button" onclick='nf95WhoSet(${nf98qE(JSON.stringify(n))})'>${nf98qE(n)}</button>`).join('')}` : '';
    if(html){ if(!chips){ chips = document.createElement('div'); chips.className = 'nf98-rc'; who.appendChild(chips); } if(chips.innerHTML !== html) chips.innerHTML = html; } else if(chips) chips.remove(); }
  else if(chips) chips.remove();
  const tools = el.querySelector('.nf95-tools'); if(!tools) return;
  // a richer "Same as last time" label (date · items · amount), and the same button for walk-in regulars
  const ex = tools.querySelector('.q[onclick="nf88Usual()"]');
  if(ex && !ex.dataset.nf98){ ex.dataset.nf98 = '1'; let last = null; try{ last = purchaseOrders.filter(p => p.supplierId === ME_SUPPLIER && p.buyerId === s.who && !['draft', 'cancelled'].includes(p.status)).sort((a, b) => String(b.createdDate).localeCompare(String(a.createdDate)))[0]; }catch(e){}
    if(last){ const n = (last.lineItems || last.items || last.lines || []).length; ex.innerHTML = `↻ Same as last time <small>${nf98qE(typeof nffShort === 'function' ? nffShort(last.createdDate) : last.createdDate)}${n ? ` · ${n} item${n === 1 ? '' : 's'}` : ''}${typeof poTotal === 'function' ? ' · ' + nf98qShort(poTotal(last)) : ''}</small>`; } }
  if(s.walkin && s.name && !tools.querySelector('.nf98-same')){ const last = nf98LastSale(s.name); if(last){ const b = document.createElement('button'); b.type = 'button'; b.className = 'q nf98-same'; b.onclick = nf98SameSale; const n = (last.lines || []).length;
    b.innerHTML = `↻ Same as last time <small>${nf98qE(typeof nffShort === 'function' ? nffShort(last.date) : last.date)} · ${n} item${n === 1 ? '' : 's'} · ${nf98qShort(last.total)}</small>`; tools.appendChild(b); } }
}
(function(){ if(typeof nf88Paint !== 'function' || nf88Paint._nf98) return; const base = nf88Paint; nf88Paint = function(){ const r = base.apply(this, arguments); try{ nf98OrdExtras(); }catch(e){ console.warn('nf98 ord', e); } return r; }; nf88Paint._nf98 = 1; window.nf88Paint = nf88Paint; })();

/* ---------- Pages you haven't opened in 14 days tuck themselves away (open one and it comes back) ---------- */
const NF98_KEEP = ['dashboard', 'orders', 'messages', 'settings', 'collections', 'inventory', 'sales'];
function nf98VisKey(){ return 'nf98-visits:' + ((typeof myBusiness !== 'undefined' && myBusiness && myBusiness.id) || 'demo'); }
function nf98Vis(){ try{ const v = JSON.parse(localStorage.getItem(nf98VisKey()) || 'null'); if(v && v.start) return v; }catch(e){}
  const v = {start: Date.now(), p: {}}; if(!nf98Real()){ v.start = Date.now() - 30 * 864e5; ['returns', 'cheques', 'books'].forEach(k => { v.p[k] = Date.now() - 20 * 864e5; }); }
  try{ localStorage.setItem(nf98VisKey(), JSON.stringify(v)); }catch(e){} return v; }
function nf98VisMark(page){ if(!page) return; const v = nf98Vis(); v.p[page] = Date.now(); try{ localStorage.setItem(nf98VisKey(), JSON.stringify(v)); }catch(e){} }
function nf98Tuck(){
  const sb2 = document.querySelector('#view-app .sidebar'); if(!sb2) return; const v = nf98Vis(), now = Date.now(), DAY = 864e5;
  if(now - v.start < 14 * DAY){ sb2.querySelectorAll('.nf98-tuck').forEach(x => x.classList.remove('nf98-tuck')); const g = sb2.querySelector('.nf98-tg'); if(g) g.remove(); return; }
  const items = [...sb2.querySelectorAll('.nav-item[data-page]')].filter(x => !x.classList.contains('nf47-hid') && !x.classList.contains('nf18-off') && !x.classList.contains('owner-only'));
  const tucked = [];
  items.forEach(x => { const p = x.dataset.page, badge = x.querySelector('.nav-badge, .badge, [class*="badge"]'), hasBadge = badge && badge.offsetParent !== null && /\d/.test(badge.textContent || ''), active = x.classList.contains('active');
    const last = v.p[p] || (nf98Real() ? v.start : now), t = !NF98_KEEP.includes(p) && !hasBadge && !active && now - last >= 14 * DAY;
    x.classList.toggle('nf98-tuck', t); if(t) tucked.push({p, l: (x.querySelector('.nav-label, span') || x).textContent.replace(/\d+$/, '').trim() || p}); });
  sb2.querySelectorAll('.nf20-g').forEach(gr => { const its = [...gr.querySelectorAll('.nav-item[data-page]')]; gr.classList.toggle('nf98-gtuck', its.length > 0 && its.every(x => x.classList.contains('nf98-tuck') || x.classList.contains('nf47-hid') || x.classList.contains('nf18-off'))); });
  let g = sb2.querySelector('.nf98-tg');
  if(!tucked.length){ if(g) g.remove(); return; }
  const key = tucked.map(t => t.p).join(','); if(g && g.dataset.k === key) return;
  const open = g && g.classList.contains('open'); if(g) g.remove();
  g = document.createElement('div'); g.className = 'nf98-tg' + (open ? ' open' : ''); g.dataset.k = key;
  g.innerHTML = `<button type="button" class="hd" aria-expanded="${!!open}" onclick="this.parentElement.classList.toggle('open'); this.setAttribute('aria-expanded', this.parentElement.classList.contains('open'))"><span>Tucked away</span><em>${tucked.length}</em></button>
    <div class="ls"><p>Not opened in 14 days. Open one and it comes back.</p>${tucked.map(t => `<button type="button" onclick="go('${t.p}')">${nf98qE(t.l)}</button>`).join('')}</div>`;
  const nav = sb2.querySelector('.nav-group') || sb2, lastG = [...nav.querySelectorAll(':scope > .nf20-g')].pop(); if(lastG) lastG.insertAdjacentElement('afterend', g); else nav.appendChild(g);
}
NF45_AFTER.push(page => { try{ if(!page || !page.id || page.id === NF45_AFTER._n98) return; NF45_AFTER._n98 = page.id; nf98VisMark(page.id.replace(/^page-/, '')); nf98Tuck(); }catch(e){} }); // R121: once per page change
setInterval(() => { try{ nf98Tuck(); }catch(e){} }, 5000);
