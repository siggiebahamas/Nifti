/* ===== Round 96 ===== */
/* ---------- New order: walk-in payment with utang built in ----------
   Pick how they paid (Cash, GCash, Maya, Bank, Card) and type how much they gave. Short = the rest is utang,
   tagged to the customer, with a pay-by date. Saving with utang shows one check-before-saving card, then a clear
   "Utang noted" screen with Undo. */
const NF96_PM = [['cash', 'Cash'], ['gcash', 'GCash'], ['maya', 'Maya'], ['bank', 'Bank'], ['card', 'Card']];
function nf96Num(v){ return Number(String(v == null ? '' : v).replace(/[,₱\s]/g, '')) || 0; }
function nf96Pay(){ const s = NF88O, total = Math.round(nf88Total() * 100) / 100;
  if(s.pay === 'credit'){ s.pay = 'cash'; s.received = '0'; }
  const m = s.pay || 'cash', blank = String(s.received == null ? '' : s.received).trim() === '';
  const rec = blank ? total : Math.max(0, nf96Num(s.received));
  const paid = Math.min(rec, total), utang = Math.max(0, Math.round((total - paid) * 100) / 100);
  const change = m === 'cash' && rec > total ? Math.round((rec - total) * 100) / 100 : 0;
  return {m, total, rec, paid: Math.round(paid * 100) / 100, utang: total > 0 ? utang : 0, change, blank}; }
function nf96DueKey(){ const s = NF88O; if(s.due) return s.due; let t = 15; try{ t = nf82TermsRaw(); }catch(e){} return t === 'payday' ? 'payday' : 'd' + t; }
function nf96DueDate(k){ k = k || nf96DueKey(); if(k === 'payday'){ try{ return nf82Payday(APP_TODAY); }catch(e){ return addDaysIso(APP_TODAY, 15); } } return addDaysIso(APP_TODAY, Number(String(k).slice(1)) || 15); }
function nf96Day(d){ try{ return new Date(String(d).slice(0, 10) + 'T00:00:00').toLocaleDateString('en-PH', {weekday: 'short', month: 'short', day: 'numeric'}); }catch(e){ return d; } }
function nf96MName(m){ const x = NF96_PM.find(p => p[0] === m); return x ? x[1] : m; }
function nf96Who(){ const s = NF88O, inp = document.getElementById('nf95Who'); const v = inp ? inp.value.trim() : String(s.name || '').trim(); return v === 'Walk-in' ? '' : v; }
function nf96ResHtml(){ const s = NF88O, p = nf96Pay(), who = nf96Who();
  if(!(p.total > 0)) return `<div class="nf96-res z"><span>Add items to see the total.</span></div>`;
  if(p.utang > 0){ const k = nf96DueKey(), opts = [['payday', 'Next payday'], ['d7', '1 week'], ['d15', '15 days'], ['d30', '30 days']];
    if(!opts.some(o => o[0] === k)) opts.splice(1, 0, [k, k.slice(1) + ' days']);
    return `<div class="nf96-ut" role="status">
      <div class="r1"><span class="tg">Utang</span><b>${nf88P(p.utang)}</b><span class="w">${who ? `${nf88E(who)} will owe this` : '<em>Type the customer’s name at the top</em>'}</span></div>
      <div class="r2"><span class="l">Pay by</span><div class="ch">${opts.map(([kk, l]) => `<button type="button" class="${k === kk ? 'on' : ''}" aria-pressed="${k === kk}" onclick="NF88O.due='${kk}'; nf94Change()">${l}</button>`).join('')}</div><span class="d">${nf96Day(nf96DueDate(k))}</span></div>
      <p>Saved under <b>Who owes you</b> on Home and Payments, with a reminder when it’s due.</p></div>`; }
  if(p.change > 0) return `<div class="nf96-res chg"><span>Give change (sukli)</span><b id="nf94Chg">${nf88P(p.change)}</b></div>`;
  return `<div class="nf96-res ok"><span>Paid in full</span><b>✓ ${nf88P(p.total)}</b></div>`; }
nf95PayHtml = function(){ const s = NF88O, p = nf96Pay(), m = p.m;
  const lab = m === 'cash' ? 'Cash received' : `Amount paid by ${nf96MName(m)}`;
  return `<section class="nf95-box nf96-pay"><div class="h"><b>Paid with</b><span class="hint">Short? The rest becomes utang.</span></div>
    <div class="o five">${NF96_PM.map(([k, l]) => `<button type="button" class="${m === k ? 'on' : ''}" aria-pressed="${m === k}" onclick="NF88O.pay='${k}'; nf88Paint()">${l}</button>`).join('')}</div>
    <div class="amt"><label class="f"><span>${lab}</span><span class="in"><em>₱</em><input id="nf96Rec" inputmode="decimal" value="${nf88E(s.received || '')}" placeholder="${p.total ? String(p.total) : '0'}" oninput="NF88O.received=this.value; nf94Change()" onfocus="this.select()" aria-label="${lab}"></span></label>
      <div class="qk"><button type="button" onclick="nf96Quick('full')">Exact amount</button><button type="button" onclick="nf96Quick('none')">Pays later · ₱0 now</button></div></div>
    <div id="nf96Res">${nf96ResHtml()}</div></section>`; };
window.nf95PayHtml = nf95PayHtml;
function nf96Quick(k){ const s = NF88O; if(!s) return; s.received = k === 'none' ? '0' : ''; const f = document.getElementById('nf96Rec'); if(f) f.value = s.received; nf94Change(); }
nf94Change = function(){ if(!NF88O || !NF88O.walkin) return; const r = document.getElementById('nf96Res'); if(r){ const h = nf96ResHtml(); if(r._h !== h){ r.innerHTML = h; r._h = h; } }
  const f = document.getElementById('nf95Ft'); if(f){ const h = nf95FootHtml(); if(f._h !== h){ f.innerHTML = h; f._h = h; } }
  const sm = document.querySelector('.nf95-who label small'); if(sm){ const t = nf96Pay().utang > 0 ? 'needed for utang' : 'optional'; if(sm.textContent !== t) sm.textContent = t; } };
window.nf94Change = nf94Change;
(function(){ const base = nf95FootHtml; nf95FootHtml = function(){ const s = NF88O; if(!s || !s.walkin) return base.apply(this, arguments);
  const chosen = nf95Chosen(), n = chosen.length, p = nf96Pay(), noPrice = chosen.filter(([, l]) => !(Number(l.price) > 0)).map(([pp]) => pp), can = n && !noPrice.length;
  return `${noPrice.length ? `<div class="nf94-warn">No selling price yet: ${noPrice.map(nf88E).join(', ')}. Set it in Prices &amp; profit, then save.</div>` : ''}
    ${!n ? '<div class="nf118-hint">Tap an item above to add it. The total adds up here, then Save sale turns on.</div>' : ''}
    <div class="bar"><div class="tot"><small>Total${n ? ` · ${n} item${n === 1 ? '' : 's'}` : ''}</small><b>${nf88P(p.total)}</b></div><div class="bt"><button type="button" class="nf82-btn p big" ${can ? '' : 'disabled'} onclick="nf96SaveClick()">${p.utang > 0 && n ? `<span class="nf96-sv">Save sale<small>${nf88P(p.utang)} utang</small></span>` : 'Save sale'}</button></div></div>
    ${s.err ? `<div class="sl-err" id="nf94Err">${nf88E(s.err)}</div>` : ''}`; }; window.nf95FootHtml = nf95FootHtml; })();
function nf96SaveClick(){ const s = NF88O; if(!s) return; const who = nf96Who(); s.name = who; const p = nf96Pay();
  if(p.utang > 0 && !who){ s.err = 'Type the customer’s name at the top. Utang needs a name.'; nf94Change(); const f = document.getElementById('nf95Who'); if(f){ f.focus(); const w = f.closest('.nf95-who'); if(w) w.classList.add('need'); } return; }
  if(p.utang > 0){ s.confirm = true; s.err = ''; nf88Paint(); return; }
  nf94SaveWalk(); }
function nf96ConfirmHtml(){ const s = NF88O, p = nf96Pay(), n = nf95Chosen().length;
  return `<div class="nf96-cf"><h3>Check before saving</h3>
    <dl><div><dt>Customer</dt><dd>${nf88E(s.name)}</dd></div>
      <div><dt>Total · ${n} item${n === 1 ? '' : 's'}</dt><dd>${nf88P(p.total)}</dd></div>
      <div><dt>Paid now</dt><dd>${p.paid > 0 ? `${nf88P(p.paid)} <small>${nf96MName(p.m)}</small>` : '₱0'}</dd></div>
      <div class="u"><dt>Utang</dt><dd>${nf88P(p.utang)}</dd></div>
      <div><dt>Pay by</dt><dd>${nf96Day(nf96DueDate())}</dd></div></dl>
    <p>${nf88E(s.name)} will show in <b>Who owes you</b> until this is paid.</p>
    <div class="ac"><button type="button" class="nf82-btn s" onclick="NF88O.confirm=false; nf88Paint()">Go back</button><button type="button" class="nf82-btn p" onclick="nf94SaveWalk()">Save sale</button></div></div>`; }
(function(){ const base = nf88Paint; nf88Paint = function(){ const el = document.getElementById('nf88OB'), s = NF88O;
  if(el && s && s.walkin && s.confirm && !s.done){ el.classList.add('nf95'); el.innerHTML = nf96ConfirmHtml(); return; }
  const r = base.apply(this, arguments);
  if(el && s && !s.done){ el.querySelectorAll('.nf95-ls > h4').forEach(h => h.remove());
    if(s.walkin){ const sm = el.querySelector('.nf95-who label small'); if(sm){ const t = nf96Pay().utang > 0 ? 'needed for utang' : 'optional'; if(sm.textContent !== t) sm.textContent = t; } const r2 = document.getElementById('nf96Res'); if(r2) r2._h = r2.innerHTML; } }
  return r; }; window.nf88Paint = nf88Paint; })();
(function(){ const base = nf95Row; nf95Row = function(i){ let h = base.apply(this, arguments); if(i && i.usual) h = h.replace('<small>', '<small><span class="nf96-often">★ Often</span> '); return h; }; window.nf95Row = nf95Row; })();
/* save: the paid part goes in as a payment, the rest is utang with its pay-by date (live and demo the same) */
nf94SaveWalk = async function(){ const s = NF88O; if(!s || s.saving) return; const chosen = nf95Chosen(); if(!chosen.length) return;
  const who = nf96Who(); s.name = who; const cust = who || 'Walk-in', p = nf96Pay();
  if(p.utang > 0 && cust === 'Walk-in'){ s.confirm = false; s.err = 'Type the customer’s name at the top. Utang needs a name.'; nf88Paint(); return; }
  QS = {mode: 'items', lines: chosen.map(([pp, l]) => ({product: pp, qty: Number(l.qty), price: String(l.price || '')})), total: '', customer: cust,
    paidWith: p.utang > 0 ? 'credit' : p.m, received: p.m === 'cash' ? String(p.rec) : '', note: '', saving: false, err: '', ask: null,
    nf96paid: p.utang > 0 ? p.paid : 0, nf96m: p.m, nf82due: nf96DueKey()};
  const before = (BK.sales || []).length, rr = window.qsRender, sn = window.bkSaleSnack; const quiet = function(){ if(QS && QS.err && NF88O){ NF88O.err = QS.err; NF88O.confirm = false; nf88Paint(); } };
  window.qsRender = quiet; try{ qsRender = quiet; }catch(e){} window.bkSaleSnack = function(){}; try{ bkSaleSnack = window.bkSaleSnack; }catch(e){}
  s.saving = true;
  try{ await qsSave(); }catch(e){ console.warn(e); s.err = "Couldn't save the sale. Try again."; }
  finally { s.saving = false; window.qsRender = rr; try{ qsRender = rr; }catch(e){} window.bkSaleSnack = sn; try{ bkSaleSnack = sn; }catch(e){} }
  if((BK.sales || []).length > before){ const sale = BK.sales[0], bal = typeof bkSaleBalance === 'function' ? bkSaleBalance(sale) : p.utang;
    NF88O.confirm = false; NF88O.done = {walk: true, poNumber: 'Sale', who: cust, total: sale.total, saleId: sale.id, paid: Math.round((sale.total - bal) * 100) / 100, utang: bal, method: p.m, change: p.change, due: sale.dueDate || '', pending: !!sale.pending}; nf88Paint(); }
  else { NF88O.confirm = false; if(QS && QS.err) s.err = QS.err; nf88Paint(); } };
window.nf94SaveWalk = nf94SaveWalk;
nf88DoneHtml = (function(base){ return function(){ const r = NF88O.done; if(!r || !r.walk) return base.apply(this, arguments);
  const ut = r.utang > 0;
  return `<div class="nf96-dn"><div class="top"><span class="ok">✓</span><div><b>Sale saved · ${nf88P(r.total)}</b><small>${nf88E(r.who)} · stock updated${r.pending ? ' · uploads when the internet is back' : ''}</small></div></div>
    ${ut ? `<div class="nf96-noted"><span class="ic">📒</span><div><b>Utang noted: ${nf88E(r.who)} owes ${nf88P(r.utang)}</b>
        <small>${r.paid > 0 ? `Paid ${nf88P(r.paid)} by ${nf96MName(r.method)} now · ` : ''}pay by ${nf96Day(r.due || nf96DueDate())}</small>
        <small>It’s in <b>Who owes you</b> on Home and Payments, marked New. You’ll get a reminder when it’s due.</small><button type="button" class="nf97-see" onclick="nf97SeeUt(this.dataset.n)" data-n="${nf88E(r.who)}">See it in Who owes you ›</button></div></div>`
      : r.change > 0 ? `<div class="nf96-res chg"><span>Give change (sukli)</span><b>${nf88P(r.change)}</b></div>` : `<div class="nf96-res ok"><span>Paid in full</span><b>✓ ${nf88P(r.total)}</b></div>`}
    <div class="ac"><button type="button" class="nf82-btn s nf96-undo" onclick="nf96Undo()">Undo sale</button><button type="button" class="nf82-btn s" onclick="bkReceipt('${nf88E(r.saleId)}')">Receipt</button><button type="button" class="nf82-btn s" onclick="nf88Close(); nf94NewSale()">New sale</button><button type="button" class="nf82-btn p" onclick="nf88Close()">Done</button></div></div>`; }; })(nf88DoneHtml);
window.nf88DoneHtml = nf88DoneHtml;
async function nf96Undo(){ const r = NF88O && NF88O.done; if(!r) return; const s = (BK.sales || []).find(x => x.id === r.saleId); if(!s) return;
  if(s.pending){ showToast('This sale is still waiting to upload. Try again when the internet is back.', 'warn'); return; }
  const why = 'Undone right after saving';
  if(myBusiness){ const { error } = await sb.from('downstream_sales').update({voided_at: new Date().toISOString(), void_reason: why}).eq('id', s.id); if(error){ showToast(error.message, 'error'); return; } }
  s.voidedAt = new Date().toISOString(); s.voidedBy = bkMe(); s.voidReason = why;
  const real = (s.lines || []).filter(l => !l.totalOnly); if(real.length) stockIn(bkStockLines(real), 'returned_in', 'Sale removed: ' + why, 'Void');
  bkSaveDemo(); try{ bkRefreshViews(); }catch(e){}
  /* back to the filled screen so they can fix it and save again */
  NF88O.done = null; NF88O.confirm = false; NF88O.err = ''; nf88Paint(); showToast('Sale undone. Stock is back. Fix it and save again.', 'success'); }
window.nf96Undo = nf96Undo;
