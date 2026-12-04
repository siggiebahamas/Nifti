/* ================= Round 102 ================= */
function nf102E(s){ return nf99E(s); }
const NF102 = {task: null, closed: {}};
const NF102_CK = '<path d="M20 6 9 17l-5-5"/>';

/* ---------- 1. Cash short days: one "resolved" state everywhere ----------
   A short day counts as resolved when the owner settled it on the cash drawer (reviewedAt) or explained it
   in the cash-short popup (nf84Why 'cash:<id>'). Resolving in either place now does both. */
function nf102CashShortDays(){
  try{ const m = bkMonth(APP_TODAY), c = bkCashSummary(m), why = nf84Why();
    return (c.list || []).filter(x => x.difference < 0).map(r => ({r, done: !!(why['cash:' + r.id] || r.reviewedAt)})); }catch(e){ return []; } }
async function nf102CashResolve(day, note){
  note = String(note || '').trim() || 'Resolved';
  const recs = (BK.counts || []).filter(r => r.day === day && !r.reviewedAt);
  for(const r of recs){
    if(typeof myBusiness !== 'undefined' && myBusiness){ try{ const { error } = await sb.rpc('review_cash_count', {p_id: r.id, p_note: note}); if(error) throw error; }catch(e){ showToast("Couldn't save. Check your internet and try again.", 'warn'); return false; } }
    else { r.reviewedAt = new Date().toISOString(); r.reviewedBy = typeof bkMe === 'function' ? bkMe() : 'Owner'; r.reviewNote = note; }
    try{ nf84WhySet('cash:' + r.id, note); }catch(e){}
  }
  (BK.counts || []).filter(r => r.day === day).forEach(r => { try{ if(!nf84Why()['cash:' + r.id]) nf84WhySet('cash:' + r.id, note); }catch(e){} });
  try{ if(typeof myBusiness !== 'undefined' && myBusiness) await bkLoad(true); else bkSaveDemo(); }catch(e){}
  try{ renderMistHome(); }catch(e){}
  nf102TodayRefresh(); return true;
}
async function nf102CashUnresolve(day){
  (BK.counts || []).filter(r => r.day === day).forEach(r => { try{ nf84WhySet('cash:' + r.id); }catch(e){} if(!(typeof myBusiness !== 'undefined' && myBusiness)){ r.reviewedAt = null; r.reviewNote = null; } });
  try{ if(!(typeof myBusiness !== 'undefined' && myBusiness)) bkSaveDemo(); }catch(e){}
  try{ renderMistHome(); }catch(e){} nf102TodayRefresh();
}
// the cash-short popup's "Mark as resolved" now settles the day too
try{ nf88CashOk = function(k, id){ const i = document.getElementById('nf88W_' + id), t = i ? i.value.trim().slice(0, 140) : '';
  const rec = (BK.counts || []).find(r => r.id === id); const day = rec ? rec.day : null;
  const done = () => { try{ if(document.querySelector('#nf84Cash')) nf84CashOpen(); }catch(e){} nf84Undo('Resolved. The day is green now.', async () => { if(day) await nf102CashUnresolve(day); else nf84WhySet(k); try{ if(document.querySelector('#nf84Cash')) nf84CashOpen(); }catch(e){} }); };
  if(day) nf102CashResolve(day, t || 'Resolved').then(done); else { nf84WhySet(k, t || 'Resolved'); done(); } }; window.nf88CashOk = nf88CashOk; }catch(e){}

/* ---------- 2. Cash drawer day: a small, clear popup instead of the full-page sheet ---------- */
const NF102_WHY = ['Recounted, the money is there', 'Wrong change given', 'Paid an expense from the drawer', 'Sale not recorded', 'Other'];
function nf102Day(k){
  let c; try{ c = mhCounts()[k]; }catch(e){} if(!c) return;
  const exp = c.recs.reduce((a, r) => a + (Number(r.expected && r.expected.cash) || 0), 0), got = c.recs.reduce((a, r) => a + (Number(r.counted && r.counted.cash) || 0), 0), df = Math.round(got - exp);
  const why = nf84Why(), res = c.recs.find(r => r.reviewedAt || why['cash:' + r.id]), note = res ? (res.reviewNote || (why['cash:' + res.id] || {}).why || 'Resolved') : '';
  const tone = df < 0 ? 'r' : df > 0 ? 'b' : 'g', who = String(c.by || 'staff');
  const cash = (typeof mhSalesOn === 'function' ? mhSalesOn(k, true) : []), gc = (typeof mhSalesOn === 'function' ? mhSalesOn(k, false) : []);
  const outs = (BK.expenses || []).filter(e => !e.deletedAt && e.date === k && e.paidFrom === 'cash');
  const sum = l => l.reduce((a, x) => a + x.qty * x.price, 0);
  const lines = l => l.length ? `<table class="t"><thead><tr><th>Item</th><th>Qty</th><th>Amount</th></tr></thead><tbody>${l.map(x => `<tr><td>${nf102E(x.item)}</td><td>${x.qty}</td><td>${bkPeso(x.qty * x.price)}</td></tr>`).join('')}</tbody></table>` : '<p class="none">None.</p>';
  const status = df === 0 ? `<div class="st g">${nf99Ic(NF102_CK, 18)}<span><b>Matched.</b> The drawer had exactly what sales said.</span></div>`
    : res ? `<div class="st g">${nf99Ic(NF102_CK, 18)}<span><b>Resolved.</b> ${nf102E(note)}</span><button type="button" class="lk" onclick="nf102CashUnresolve('${k}').then(() => nf102Day('${k}'))">Undo</button></div>`
    : `<div class="st ${tone}">${nf99Ic('<circle cx="12" cy="12" r="9"/><path d="M12 8v5M12 16h.01"/>', 18)}<span><b>${bkPeso(Math.abs(df))} ${df < 0 ? 'short' : 'extra'}.</b> Recount with ${nf102E(who.split(' ')[0])}, then resolve it below.</span></div>`;
  const resolve = df !== 0 && !res ? `<div class="rv" id="nf102Rv"><b>What happened?</b><div class="ch">${NF102_WHY.map((t, i) => `<button type="button" class="${i === 0 ? 'on' : ''}" onclick="this.parentNode.querySelectorAll('button').forEach(b => b.classList.toggle('on', b === this))">${nf102E(t)}</button>`).join('')}</div>
      <input type="text" id="nf102RvN" maxlength="140" placeholder="Add a note (optional)">
      <div class="ac"><button type="button" class="btn btn-primary" onclick="nf102DaySave('${k}')">${nf99Ic(NF102_CK, 16)}Resolve this day</button><button type="button" class="btn btn-outline" onclick="slClose('nf102Day'); MH.sheet = {type: 'day', k: '${k}', tab: 'tally'}; try{ mhStartEdit(); }catch(e){ mhRenderDay(); }">Fix the count instead</button></div></div>` : '';
  const body = `<div class="nf102-day">
    <div class="nums"><div><small>Should be in drawer</small><b>${bkPeso(exp)}</b></div><div><small>Counted by ${nf102E(who.split(' ')[0])}</small><b>${bkPeso(got)}</b></div><div class="${tone}"><small>Difference</small><b>${df === 0 ? 'Matched' : (df < 0 ? '−' : '+') + bkPeso(Math.abs(df))}</b></div></div>
    ${status}${resolve}
    <details class="sold"><summary><span>Sales that day</span><em>${bkPeso(sum(cash))} cash · ${bkPeso(sum(gc))} GCash/Maya${outs.length ? ` · ${outs.length} paid from drawer` : ''}</em></summary>
      <h5>Cash sales (in the drawer)</h5>${lines(cash)}<h5>GCash or Maya (not in the drawer)</h5>${lines(gc)}
      ${outs.length ? `<h5>Paid from the drawer</h5><table class="t"><tbody>${outs.map(e => `<tr><td>${nf102E(e.description || e.category || 'Expense')}</td><td></td><td>${bkPeso(e.amount)}</td></tr>`).join('')}</tbody></table>` : ''}</details></div>`;
  nf98Pop('nf102Day', `${typeof mhLabel === 'function' ? mhLabel(k) : k} · ${nf102E(who)}'s count`, body, '', {wide: true});
}
async function nf102DaySave(k){
  const box = document.getElementById('nf102Rv'); if(!box) return;
  const pick = box.querySelector('.ch button.on'), n = (document.getElementById('nf102RvN') || {}).value || '';
  const note = [pick ? pick.textContent : '', n.trim()].filter(Boolean).join(' · ');
  const ok = await nf102CashResolve(k, note); if(!ok) return;
  nf102Day(k); nf84Undo('Resolved. The day is green now.', async () => { await nf102CashUnresolve(k); if(document.getElementById('nf102Day')) nf102Day(k); });
}
window.nf102Day = nf102Day; window.nf102DaySave = nf102DaySave; window.nf102CashUnresolve = nf102CashUnresolve; window.nf102CashResolve = nf102CashResolve;
try{ mhOpenDay = nf102Day; window.mhOpenDay = nf102Day; }catch(e){}

/* ---------- 3. Today's list: tick = done (with Undo); done rows can be opened again ---------- */
function nf102TodayRefresh(){ const el = document.getElementById('nf99Today'); if(el){ el.dataset.k = ''; try{ nf99TodayPaint(true); }catch(e){} } }
window.nf102TodayRefresh = nf102TodayRefresh;
const _nf102Proven = nf101Proven;
nf101Proven = function(x){
  if(_nf102Proven(x)) return true;
  try{
    if(/^flag:Cashcount/.test(x.k)){ const d = nf102CashShortDays(); return d.length > 0 && d.every(z => z.done); }
    if(/^flag:Missingbadstock/.test(x.k)){ const m = bkMonth(APP_TODAY), why = nf84Why(); const mv = (BK.moves || []).filter(z => bkMonth(z.date) === m && z.kind === 'count' && z.qty < 0); return mv.length > 0 && mv.every(z => why['stock:' + z.id]); }
    if(x.k === 'cash'){ const d = nf102CashShortDays(); return d.length > 0 && d.every(z => z.done); }
  }catch(e){}
  return false; };
// any row can be ticked by hand; Nifti still ticks rows by itself when the job is really done
try{ nf101List = (function(orig){ return function(){ const rows = orig(), man = nf99Done();
  rows.forEach(r => { if(r.done && !r.byYou && /^flag:(Cashcount|Missingbadstock)/.test(r.x.k) && !r.gone) r.x = Object.assign({}, r.x, {s: 'All explained and resolved'});
    if(!r.done && man.has(r.x.k)){ r.done = true; r.byYou = true; r.x = Object.assign({}, r.x, {s: 'Marked done by you'}); } r.manual = true; });
  return rows; }; })(nf101List); }catch(e){}
try{ nf99Row = function(x, done, first, r){
  r = r || {}; const k = nf102E(x.k), act = x.a || '';
  const ck = `<button type="button" class="ck" role="checkbox" aria-checked="${done}" aria-label="${done ? 'Done. Tap to undo' : 'Mark done'}" onclick="nf99Tick('${k}')">${nf99Ic(NF102_CK, 15)}</button>`;
  const right = done ? `<span class="nf102-dr"><span class="nf101-dn">${nf99Ic(NF102_CK, 14)}Done</span>${act ? `<button type="button" class="nf102-see" onclick="${act}">Open</button>` : ''}</span>`
    : `<button type="button" class="nf82-btn ${first ? 'p' : 's'} go" onclick="${act}">${nf102E(x.b)}</button>`;
  return `<div class="nf99-r t-${x.tone}${done ? ' ok' : ''}${first ? ' nf101-first' : ''}" data-k="${k}">${ck}<span class="ic">${nf99Ic(x.ic, 18)}</span><div class="w"><b>${nf102E(x.t)}</b><small>${nf102E(x.s)}</small></div>${right}</div>`; }; }catch(e){}
try{ nf99Tick = function(k){
  const rows = nf101List(), r = rows.find(z => z.x.k === k), man = nf99Done();
  if(r && r.done && !r.byYou && !man.has(k)){ showToast('Nifti ticked this because the job is finished. Tap Open to see it.', 'info'); return; }
  const was = man.has(k); nf99SetDone(k, !was); nf102TodayRefresh();
  if(!was) nf84Undo('Done. Nice one!', () => { nf99SetDone(k, false); nf102TodayRefresh(); }, 6, 'Undo'); }; window.nf99Tick = nf99Tick; }catch(e){}
// the briefing popups' "Mark as done" ticks the same row on Today's list
try{ const _b = nf86BSet; nf86BSet = function(k, on){ const r = _b.apply(this, arguments); try{ nf99SetDone(k, !!on); }catch(e){} nf102TodayRefresh(); return r; }; window.nf86BSet = nf86BSet; }catch(e){}

/* ---------- 4. Utang popups (late / due today): every payment and reminder shows right away ---------- */
try{ const _t = nf86Task; nf86Task = function(k){ NF102.task = k; const r = _t.apply(this, arguments); if(k === 'late' || k === 'due') setTimeout(() => nf102UtDecorate(k), 30); return r; }; window.nf86Task = nf86Task; }catch(e){}
function nf102UtDecorate(k){
  const box = document.querySelector('#nf86T .nf86-tp'); if(!box || box.querySelector('.nf102-ut')) return;
  let rows = []; try{ rows = nf82CollectRows(); }catch(e){}
  const byName = n => rows.find(g => String(g.name).toLowerCase() === String(n).toLowerCase());
  let open = 0, reminded = 0; const paidOff = new Set((NF102.closed[k] || []).filter(x => x.left < 1).map(x => x.name.toLowerCase()));
  box.querySelectorAll('.nf86-ls > .it').forEach(it => { const nm = (it.querySelector('.w b') || {}).textContent || '', g = byName(nm); if(paidOff.has(nm.trim().toLowerCase())){ it.parentNode.removeChild(it); return; } open++;
    if(g && (g.sent || g.promised)){ reminded++; it.classList.add('nf102-sent'); const w = it.querySelector('.w'); if(w && !w.querySelector('.nf102-chip')) w.insertAdjacentHTML('beforeend', `<span class="nf102-chip b">${nf99Ic(NF102_CK, 13)}${g.promised ? 'Promised to pay' : 'Reminded today'}</span>`);
      it.querySelectorAll('button').forEach(b => { if(/Send reminder/.test(b.textContent)) b.lastChild && (b.lastChild.textContent = 'Remind again'); }); } });
  const closed = NF102.closed[k] || [];
  const coll = closed.reduce((a, x) => a + x.amt, 0);
  const head = `<div class="nf102-ut"><div class="s"><b>${closed.filter(x => x.left < 1).length}</b><small>paid in full today</small></div><div class="s"><b>${reminded}</b><small>reminded</small></div><div class="s"><b>${open}</b><small>still owing</small></div><div class="s g"><b>${bkPeso(coll)}</b><small>collected here</small></div></div>`;
  const done = closed.length ? `<div class="nf102-closed"><b class="h">${nf99Ic(NF102_CK, 15)}Closed out today</b>${closed.map(x => `<div class="c"><span><b>${nf102E(x.name)}</b><small>${x.left < 1 ? 'Paid in full. Nothing left to collect.' : `Paid ${bkPeso(x.amt)} · ${bkPeso(x.left)} still owed`}</small></span><em class="${x.left < 1 ? 'g' : 'y'}">${x.left < 1 ? 'Closed ✓' : 'Part paid'}</em></div>`).join('')}</div>` : '';
  const gd = box.querySelector('.gd'); if(gd) gd.insertAdjacentHTML('afterend', head + done); else box.insertAdjacentHTML('afterbegin', head + done);
  if(!open){ const ls = box.querySelector('.nf86-ls'); if(ls) ls.innerHTML = `<div class="nf102-allclear">${nf99Ic(NF102_CK, 22)}<b>Everyone here is settled.</b><span>Nothing left to collect from this list.</span></div>`; }
}
// after a payment is saved from these popups: remember it, refresh the popup and Today's list
function nf102AfterPay(btn, fn, args){
  const it = btn && btn.closest ? btn.closest('.it') : null, name = it ? ((it.querySelector('.w b') || {}).textContent || '').trim() : '';
  const f = btn && btn.closest ? btn.closest('.nf79-rp') : null, amt = f ? (nf79RpVals(f).amt || 0) : 0;
  let before = 0; try{ const g = nf82CollectRows().find(x => String(x.name).toLowerCase() === name.toLowerCase()); before = g ? g.total : 0; }catch(e){}
  const r = fn.apply(this, args);
  const k = NF102.task;
  if(name && amt > 0 && (k === 'late' || k === 'due') && document.getElementById('nf86T')){
    Promise.resolve(r).then(() => setTimeout(() => { let left = Math.max(0, before - amt); try{ const g = nf82CollectRows().find(x => String(x.name).toLowerCase() === name.toLowerCase()); left = g ? g.total : 0; }catch(e){}
      (NF102.closed[k] = NF102.closed[k] || []).push({name, amt, left});
      const sc = document.querySelector('#nf86T .sl-sheet'), y = sc ? sc.scrollTop : 0; nf86Task(k); setTimeout(() => { const s2 = document.querySelector('#nf86T .sl-sheet'); if(s2) s2.scrollTop = y; }, 60);
      nf102TodayRefresh(); }, 350));
  }
  return r;
}
try{ const _s = nf79RpSave; nf79RpSave = function(btn){ return nf102AfterPay.call(this, btn, _s, arguments); }; window.nf79RpSave = nf79RpSave; }catch(e){}
try{ const _u = nf79UtSave; nf79UtSave = function(btn){ return nf102AfterPay.call(this, btn, _u, arguments); }; window.nf79UtSave = nf79UtSave; }catch(e){}
// reminders: when the send sheet closes and this popup is on top again, its rows show "Reminded today"
setInterval(() => { try{ const t = document.getElementById('nf86T'); if(!t || !(NF102.task === 'late' || NF102.task === 'due')) return; const top = [...document.querySelectorAll('.share-modal-backdrop')].pop(); if(top !== t) return;
  let rows = []; try{ rows = nf82CollectRows(); }catch(e){} const sig = rows.filter(g => g.sent || g.promised).map(g => g.name).join('|'); if(t.dataset.nf102s === sig) return; const first = t.dataset.nf102s == null; t.dataset.nf102s = sig; if(first) return;
  const old = t.querySelector('.nf102-ut'); if(old) old.remove(); const c = t.querySelector('.nf102-closed'); if(c) c.remove(); nf102UtDecorate(NF102.task); }catch(e){} }, 1200);

/* ---------- 5. Stock page: "Days left" gets its own column; restock shows "20% of total" and updates as you type ---------- */
try{ nf101StockTidy = function(){
  const pg = document.querySelector('#page-inventory.active'); if(!pg) return;
  const tbl = pg.querySelector('#inventoryTable'); if(!tbl) return;
  // restock note
  tbl.querySelectorAll('td.nf94-rc').forEach(td => { const sm = td.querySelector(':scope > small'), inp = td.querySelector('input'); if(!sm || !inp) return;
    let full = Number(td.dataset.nf102full) || 0;
    if(!full){ const m = sm.textContent.match(/of\s+([\d,]+)/); if(m) full = Number(m[1].replace(/,/g, '')) || 0; if(full) td.dataset.nf102full = String(full); }
    if(!full) return;
    const pct = () => Math.max(0, Math.round((Number(inp.value) || 0) / full * 100)), want = `${pct()}% of total`;
    if(sm.textContent !== want){ sm.textContent = want; sm.title = `Restock when ${inp.value || 0} of ${full} (full level) is left`; }
    if(!inp.dataset.nf102){ inp.dataset.nf102 = '1'; inp.addEventListener('input', () => { sm.textContent = `${pct()}% of total`; }); } });
  // Days left column
  const hr = tbl.querySelector('thead tr'); if(!hr) return;
  const ths = [...hr.children], stIdx = ths.findIndex(th => /^Status$/i.test(th.textContent.trim()));
  if(stIdx < 0) return;
  if(!hr.querySelector('.nf102-dlh')){ const th = document.createElement('th'); th.className = 'nf102-dlh'; th.textContent = 'Days left'; ths[stIdx].after(th); }
  tbl.querySelectorAll('tbody tr').forEach(tr => { if(tr.querySelector('td.nf102-dl')) return; const tds = [...tr.children]; if(tds.length < stIdx + 1) return;
    const st = tds[stIdx], dl = st.querySelector('.nf91-dl'), td = document.createElement('td'); td.className = 'nf102-dl'; td.setAttribute('data-label', 'Days left');
    if(dl) td.appendChild(dl); else td.textContent = '—'; st.after(td); });
}; }catch(e){}

/* ---------- 6. Deliveries: table in the order the founder asked; one run card instead of two tiles + a strip ---------- */
try{ nf95ReadyTable = function(){ const ready = nf75Ready(); if(!ready.length) return '';
  const rows = ready.map((po, i) => { const b = (buyersData || []).find(x => x.id === po.buyerId) || {}, addr = po.deliveryAddress || b.location || '', ls = po.lineItems || [], amt = typeof poTotal === 'function' ? poTotal(po) : 0;
    const items = ls.length ? ls.map((l, j) => `<span class="ln">${j + 1}. ${nf95DE(l.product)}</span>`).join('') : '<span class="ln">No items yet</span>';
    const qty = ls.length ? ls.map(l => `<span class="ln"><b>${nf95DE(l.qty)}</b>${l.unit ? ` ${nf95DE(l.unit)}` : ''}</span>`).join('') : '<span class="ln">—</span>';
    return `<div class="tr" role="button" tabindex="0" onclick="if(!event.target.closest('a,button')) openOrderDetailModal('${po.id}', true)" onkeydown="if(event.key==='Enter') openOrderDetailModal('${po.id}', true)"><span class="n">${i + 1}</span><span class="c"><b>${nf95DE(po.buyerName)}</b></span><span class="it">${items}</span><span class="qy">${qty}</span><span class="od"><b>${nf95DE(String(po.poNumber || '').replace(/^PO-\d{4}-/, '') || '—')}</b></span><span class="a">${nfP(amt)}</span><span class="wh">${nf95Pin(addr)}</span></div>`; }).join('');
  return `<div class="nf95-rt-tbl nf102-rt"><div class="th"><span>#</span><span>Customer</span><span>Item</span><span>Qty</span><span>Order No.</span><span>Amount</span><span>Where</span></div>${rows}</div>`; }; window.nf95ReadyTable = nf95ReadyTable; }catch(e){}
try{ nf95Prog = function(){ return ''; }; window.nf95Prog = nf95Prog; }catch(e){}
try{ nf95RunCard = function(r){
  const t = routeTotals(r), ss = (r.stops || []).map(s => nfStopState(r, s)), d = ss.filter(x => x === 'done').length, f = ss.filter(x => x === 'fail').length, p = ss.length - d - f;
  const pc = t.due ? Math.min(100, Math.round(t.got / t.due * 100)) : 0, left = Math.max(0, t.due - t.got);
  const chip = r.status === 'done' ? ['g', 'Finished'] : r.status === 'on_road' ? ['b', 'On the road'] : ['n', 'Planned'];
  const canRemit = t.n && t.done === t.n && (t.cash > 0 || t.cheque > 0) && !r.remit, hasMap = (r.stops || []).some(s => s.address);
  const first = String(r.driver_name || 'rider').split(' ')[0];
  return `<div class="nf102-run"><div class="top"><span class="av">${nf95DE(nf75Ini(r.driver_name))}</span><div class="w"><b>${nf95DE(r.driver_name || 'No rider yet')}${r.vehicle ? `<small> · ${nf95DE(r.vehicle)}</small>` : ''}</b><em class="nf45-chipk t-${chip[0]}">${chip[1]}</em></div>
      <div class="cnt"><b>${d}<span> of ${ss.length}</span></b><small>stops done</small></div></div>
    <div class="seg">${ss.map(x => `<i class="${x === 'done' ? 'g' : x === 'fail' ? 'r' : 'y'}"></i>`).join('')}</div>
    <div class="lg"><span><i class="g"></i>${d} done</span><span><i class="y"></i>${p} to go</span>${f ? `<span><i class="r"></i>${f} couldn't do</span>` : ''}</div>
    ${t.due > 0 ? `<div class="mo"><div class="ml"><small>Money collected</small><b>${nfP(t.got)}<span> of ${nfP(t.due)}</span></b></div><div class="bar"><u style="width:${pc}%"></u></div><span class="${left >= 1 ? 'left' : 'okk'}">${left >= 1 ? `${nfP(left)} still to collect` : 'All collected ✓'}</span></div>` : ''}
    <div class="acts">${canRemit ? `<button type="button" class="btn btn-primary" onclick="nf45RemitOpen('${r.id}')">Count the cash ${nf95DE(first)} hands over</button>` : ''}${hasMap ? `<button type="button" class="btn btn-outline" onclick="nf96RunMap('${r.id}')">Map of stops</button>` : ''}<button type="button" class="btn btn-outline" onclick="nf95RunOpen('${r.id}')">Every stop ›</button></div></div>`; }; window.nf95RunCard = nf95RunCard; }catch(e){}

/* ---------- 7. Grow: send the QR and the message together, in one tap ---------- */
async function nf102QrBlob(link){ const src = await qrDataUrl(link, 9); const r = await fetch(src); return await r.blob(); }
async function nf102ShareBoth(link, msg){
  link = link || ''; msg = msg || link;
  let blob = null; try{ blob = await nf102QrBlob(link); }catch(e){}
  const file = blob ? new File([blob], 'order-qr.png', {type: 'image/png'}) : null;
  if(file && navigator.canShare && navigator.canShare({files: [file]}) && /Android|iPhone|iPad/i.test(navigator.userAgent)){
    try{ await navigator.share({files: [file], text: msg}); return; }catch(e){ if(e && e.name === 'AbortError') return; } }
  try{
    const src = blob ? await new Promise(res => { const fr = new FileReader(); fr.onload = () => res(fr.result); fr.readAsDataURL(blob); }) : '';
    const html = `${src ? `<img src="${src}" alt="QR code" width="220" height="220"><br>` : ''}${String(msg).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/\n/g, '<br>')}`;
    const item = {'text/plain': new Blob([msg], {type: 'text/plain'}), 'text/html': new Blob([html], {type: 'text/html'})};
    if(blob) item['image/png'] = blob;
    await navigator.clipboard.write([new ClipboardItem(item)]);
    showToast('QR and message copied. Paste them in Viber, Messenger, WhatsApp or email. Delete the QR there if you don\'t need it.', 'success', 7000); return;
  }catch(e){}
  try{ await navigator.clipboard.writeText(msg); }catch(e){}
  if(blob){ const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'order-qr.png'; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.parentNode && a.parentNode.removeChild(a); }, 800); }
  showToast('Message copied and QR saved. Attach the QR picture when you paste the message.', 'success', 7000);
}
window.nf102ShareBoth = nf102ShareBoth;
// every share row starts with the one-tap "QR + message" button
try{ const _o = nf100OutRow; nf100OutRow = function(link, msg){ const h = _o.apply(this, arguments), id = (h.match(/NF101_SH\['(S[a-z0-9]+)'\]/) || [])[1];
  if(!id) return h;
  return h.replace('<div class="nf101-sh">', `<div class="nf101-sh"><button type="button" class="nf102-both" onclick="nf102ShareBoth(NF101_SH['${id}'].link, NF101_SH['${id}'].msg)"><span class="qi">${nf100Ic('qr', 20)}</span><span><b>Send QR + message</b><small>Both in one go. Paste in any chat.</small></span></button>`); }; window.nf100OutRow = nf100OutRow; }catch(e){}
// the order link popup: the message is shown, editable, and every button sends what you see
try{ nf100StoreShare = async function(){
  const link = nf100StoreLink('share'), shop = nf98gShopName(), cs = nf100Customers();
  if(!link){ nf98Pop('nf100SsPop', 'Your order link', `<div class="nf100-ss"><div class="off">${nf99Ic(NF99I.alert, 20)}<div><b>Your online store is off</b><span>Turn it on and you get a link customers can order from. It takes a minute.</span><button type="button" class="btn btn-primary" onclick="slClose('nf100SsPop'); go('store')">Turn on my store</button></div></div></div>`, '', {wide: true}); return; }
  const msg = NF102.olMsg || `Hi po! Order from ${shop} anytime, even at night:\n${link}\nSee prices, order in a minute, and track your delivery. Salamat po!`;
  const row = nf100OutRow(link, msg), id = (row.match(/NF101_SH\['(S[a-z0-9]+)'\]/) || [])[1];
  const body = `<div class="nf100-ss nf102-ol">
    <div class="pair"><div class="qr"><div class="qb" id="nf102OlQr"><span class="nf98-empty2">Making your QR…</span></div><small>Scan to order</small><button type="button" class="lk" onclick="nf100SaveQr('${nf102E(link)}')">Save QR</button></div>
      <div class="mg"><label for="nf102OlMsg"><b>Message your customers get</b><small>Edit it if you like. Every button below sends this.</small></label>
        <textarea id="nf102OlMsg" rows="5" oninput="NF102.olMsg=this.value; ${id ? `NF101_SH['${id}'].msg=this.value;` : ''}">${nf102E(msg)}</textarea>
        <div class="lb"><input readonly value="${nf102E(link)}" onfocus="this.select()" aria-label="Your order link"><button type="button" class="btn btn-primary" onclick="nf98gCopy('${nf102E(link)}', 'Link copied.')">${nf100Ic('copy', 16)}Copy link</button></div></div></div>
    <b class="sub">Share it</b>${row}
    ${cs.length ? `<b class="sub">Or send it to one customer in their chat</b><div class="cl">${cs.map(c => `<button type="button" onclick="nf100ToChat('${nf102E(String(c.id)).replace(/'/g, '')}')"><span class="av">${nf102E(String(c.name || '?').replace(/<[^>]+>/g, '').trim().charAt(0).toUpperCase())}</span><span class="nm">${nf102E(String(c.name || '').replace(/<[^>]+>/g, ''))}</span><span class="ar">›</span></button>`).join('')}</div>` : ''}
    <p class="tip">Tip: post the QR by your counter and pin the link in your Viber group. Orders land in Delivery orders.</p></div>`;
  nf98Pop('nf100SsPop', 'Your order link', body, '', {wide: true});
  try{ const src = await qrDataUrl(link, 7); const q = document.getElementById('nf102OlQr'); if(q) q.innerHTML = `<img src="${src}" alt="QR code that opens your order page" width="160" height="160">`; }catch(e){}
}; window.nf100StoreShare = nf100StoreShare; }catch(e){}
// QR poster popup: one tap sends the QR with the message; share buttons sit under the message
try{ const _k = nf98Kit; nf98Kit = async function(){ const r = await _k.apply(this, arguments);
  const pop = document.getElementById('nf98KitPop'); if(!pop) return r; const slug = nf98gSlug(); if(!slug) return r; const link = storeUrl(slug, 'viber');
  pop.querySelectorAll('button').forEach(b => { if(/Send on Viber/.test(b.textContent)){ b.innerHTML = `${nf100Ic('qr', 16)}Send QR + message`; b.setAttribute('onclick', `nf102ShareBoth('${nf102E(link)}', NF98G.kitText)`); } });
  const msg = pop.querySelector('.nf98-kit .msg'); if(msg && !msg.querySelector('.nf101-sh')){ const w = document.createElement('div'); w.className = 'nf102-kitsh';
    const row = nf100OutRow(link, NF98G.kitText); w.innerHTML = row.replace(/<button type="button" class="nf102-both"[\s\S]*?<\/button>/, '').replace(/<div class="r2">[\s\S]*?<\/div><\/div>$/, '</div>'); msg.appendChild(w);
    const id = (row.match(/NF101_SH\['(S[a-z0-9]+)'\]/) || [])[1], ta = document.getElementById('nf98KitMsg'); if(id && ta) ta.addEventListener('input', () => { NF101_SH[id].msg = ta.value; }); }
  return r; }; window.nf98Kit = nf98Kit; }catch(e){}
