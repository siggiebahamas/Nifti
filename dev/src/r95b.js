/* ===== Round 95 · Payroll =====
   - Ticking or changing anything never moves the popup (no redraw animation, scroll kept where you are).
   - "Where this money goes": every payroll shows what it does to your cash, costs, government money and advances.
   - A paid payroll opens in the same layout it was made in, read-only, with Payslip, Edit and Delete.
   - Delete a paid payroll: it leaves the books (cash back, cost gone, advances owed again) and can be brought back.
   - Edit a paid payroll: the same form, filled in. Paying it replaces the old one, so nothing counts twice. */
const nf95E = s => escapeHtml(String(s == null ? '' : s));
function nf95Demo(){ return !(typeof myBusiness !== 'undefined' && myBusiness); }
const NF95_PIC = {cash: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/><path d="M6 10v4M18 10v4"/></svg>`, cost: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7l6 6 4-4 8 8"/><path d="M15 17h6v-6"/></svg>`, gov: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10l9-6 9 6"/><path d="M5 10v8M9 10v8M15 10v8M19 10v8M3 20h18"/></svg>`, adv: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c1-3.5 3.5-5 6.5-5s5.5 1.5 6.5 5"/><path d="M17 11l2 2 4-4"/></svg>`, oth: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M8 12h8"/></svg>`};
const NF95_FROM = {cash: 'Cash drawer', gcash: 'GCash', bank: 'Bank'};

/* deleted payrolls are kept aside: out of every total, still listed so they can be brought back */
(function(){ const base = prLoad; prLoad = async function(){ const before = PR.runs; const r = await base.apply(this, arguments);
  if(PR.runs !== before){ const ids = new Set(PR.runs.filter(x => x.status === 'voided').map(x => x.id));
    PR.voided = PR.runs.filter(x => ids.has(x.id)); PR.vlines = PR.lines.filter(l => ids.has(l.run_id));
    PR.runs = PR.runs.filter(x => !ids.has(x.id)); PR.lines = PR.lines.filter(l => !ids.has(l.run_id)); }
  return r; }; window.prLoad = prLoad; })();
prSaveDemo = function(){ try{ localStorage.setItem(PR_DEMO_KEY, JSON.stringify({runs: PR.runs.concat(PR.voided || []), lines: PR.lines.concat(PR.vlines || [])})); }catch(e){} };
window.prSaveDemo = prSaveDemo;

/* demo: one pay rate (no rate B / rate C examples) */
(function(){ const base = nf94PrInit; nf94PrInit = function(){ const r = base.apply(this, arguments);
  if(nf95Demo() && PRF && !PRF.orig && !PRF.replaces && NF94P.g.length > 1){ const g0 = NF94P.g.find(g => Number(g.rate) > 0) || NF94P.g[0]; NF94P.g = [g0]; NF94P.p.forEach(pp => { pp.g = 0; }); }
  return r; }; window.nf94PrInit = nf94PrInit; })();

/* what a payroll does to the rest of Nifti, in plain words */
function nf95PrSums(lines){ const s = {gross: 0, net: 0, contrib: 0, other: 0, adv: 0, er: 0};
  (lines || []).forEach(l => { const c = prCalc(l); s.gross += c.gross; s.net += c.net; s.contrib += Number(String(l.contrib_employee || 0).replace(/,/g, '')) || 0; s.other += Number(String(l.other_deduct || 0).replace(/,/g, '')) || 0; s.adv += Number(String(l.vale_deduct || 0).replace(/,/g, '')) || 0; s.er += Number(String(l.contrib_employer || 0).replace(/,/g, '')) || 0; });
  return s; }
function nf95PrWhere(lines, from, day, done){ const s = nf95PrSums(lines), mon = (() => { try{ return bkMonthLabel(String(day || APP_TODAY).slice(0, 7)); }catch(e){ return 'this month'; } })();
  const row = (ic, k, v, cls, txt) => `<div class="w ${cls}"><span class="ic" aria-hidden="true">${ic}</span><div class="t"><b>${k}</b><small>${txt}</small></div><b class="v">${v}</b></div>`;
  return `<section class="nf95-where"><div class="hd"><h3>${done ? 'Where this money went' : 'Where this money goes'}</h3><small>${done ? 'This payroll is already in these places.' : 'When you press Pay, Nifti puts it in these places for you. Nothing else to type.'}</small></div>
    ${row(NF95_PIC.cash, `${done ? 'Paid out' : 'Pays out'} from ${NF95_FROM[from] || NF95_FROM.cash}`, bkPeso(s.net), 'cash', `Your ${from === 'bank' ? 'bank' : from === 'gcash' ? 'GCash' : 'cash drawer'} balance goes down by this. You see it in Payments → Cash &amp; bank and in Money overview.`)}
    ${row(NF95_PIC.cost, 'Staff pay, counted as a cost', bkPeso(s.gross + s.er), 'cost', `Added to your costs for ${nf95E(mon)}. It lowers that month's profit in Money overview and Home. Don't add salaries again in Expenses.`)}
    ${s.contrib ? row(NF95_PIC.gov, "Gov't contributions you keep for now", bkPeso(s.contrib + s.er), 'hold', 'Taken from their pay. You hold it until you pay SSS, PhilHealth and Pag-IBIG.') : ''}
    ${s.adv ? row(NF95_PIC.adv, 'Advances taken back', bkPeso(s.adv), 'adv', 'What they still owe you goes down by this. You see it under Cash advances to collect.') : ''}
    ${s.other ? row(NF95_PIC.oth, 'Other deductions', bkPeso(s.other), 'hold', 'Kept by the business (for example, a shortage or a uniform).') : ''}</section>`; }

/* the popup keeps its place: no open animation on redraw, scroll restored */
function nf95Path(el, root){ const p = []; while(el && el !== root){ const par = el.parentElement; if(!par) return null; p.unshift([...par.children].indexOf(el)); el = par; } return p; }
function nf95At(root, p){ let e = root; for(const i of p || []){ e = e && e.children[i]; } return e; }
function nf95Keep(id, fn){ const m = document.getElementById(id); const keep = [], act = document.activeElement;
  if(m) m.querySelectorAll('*').forEach(e => { if(e.scrollTop > 0) keep.push([nf95Path(e, m), e.scrollTop]); });
  const actP = m && act && m.contains(act) ? nf95Path(act, m) : null, sel = act && typeof act.selectionStart === 'number' ? [act.selectionStart, act.selectionEnd] : null;
  const r = fn(); const n = document.getElementById(id);
  if(n && m){ n.classList.add('nf95-still'); keep.forEach(([p, t]) => { const e = nf95At(n, p); if(e) e.scrollTop = t; });
    if(actP){ const e = nf95At(n, actP); if(e && e.focus && /INPUT|SELECT|TEXTAREA/.test(e.tagName) && e.type !== 'checkbox'){ try{ e.focus({preventScroll: true}); if(sel && e.setSelectionRange) e.setSelectionRange(sel[0], sel[1]); }catch(x){} } } }
  return r; }
(function(){ const base = prFormRender; const w = function(){ const self = this, args = arguments; return nf95Keep('prModal', () => { const r = base.apply(self, args); try{ nf95PrDecor(); }catch(e){ console.warn('nf95 pr', e); } return r; }); };
  Object.keys(base).forEach(k => { w[k] = base[k]; }); prFormRender = w; window.prFormRender = w; })();
function nf95PrDecor(){ const m = document.getElementById('prModal'); if(!m || !PRF || PRF.orig) return; const box = m.querySelector('.nf94-pr'); if(!box) return;
  /* where the money goes, just above "Paid from" */
  const pf = box.querySelector('.pf'); if(pf && !box.querySelector('.nf95-where')){ pf.insertAdjacentHTML('beforebegin', `<div id="nf95PrW">${nf95PrWhere(PRF.lines, PRF.payFrom || 'cash', APP_TODAY, false)}</div>`); }
  if(PRF.replaces){ const r = PR.runs.find(x => x.id === PRF.replaces); const h = m.querySelector('.sl-sheet-h b'); if(h && h.textContent !== 'Edit paid payroll') h.textContent = 'Edit paid payroll';
    if(!box.querySelector('.nf95-rep')) box.insertAdjacentHTML('afterbegin', `<div class="nf95-rep"><b>You're changing the payroll paid ${r ? nf95E(bkDayLabel(r.paid_on)) : ''}.</b> Fix what was wrong, then press Pay. The old payroll is deleted and this one takes its place, so your cash and costs are counted once.</div>`);
    const dr = box.querySelector('.ac .btn-outline'); if(dr) dr.remove(); const pb = box.querySelector('.ac .btn-primary'); if(pb && !PRF.saving){ const t = `Save changes · pay ${bkPeso(nf95PrSums(PRF.lines).net)}`; if(pb.textContent !== t) pb.textContent = t; } }
  if(PRF.id && !box.querySelector('.nf95-deldraft')){ const ac = box.querySelector('.ac'); if(ac) ac.insertAdjacentHTML('afterbegin', `<button type="button" class="btn nf95-deldraft" onclick="nf95PrDropDraft('${PRF.id}')">Delete draft</button>`); }
}
(function(){ const base = nf94PrLive; nf94PrLive = function(){ const r = base.apply(this, arguments); try{ const w = document.getElementById('nf95PrW'); if(w && PRF){ const h = nf95PrWhere(PRF.lines, PRF.payFrom || 'cash', APP_TODAY, false); if(w._h !== h){ w.innerHTML = h; w._h = h; } }
  if(PRF && PRF.replaces){ const pb = document.querySelector('#prModal .nf94-pr .ac .btn-primary'); if(pb && !PRF.saving){ const t = `Save changes · pay ${bkPeso(nf95PrSums(PRF.lines).net)}`; if(pb.textContent !== t) pb.textContent = t; } } }catch(e){} return r; }; window.nf94PrLive = nf94PrLive; })();

/* edit a paid payroll: same form, filled in; paying it replaces the old one */
function nf95PrEdit(id){ const r = PR.runs.find(x => x.id === id); if(!r || r.status !== 'paid') return; const msg = bkClosedMsg(r.paid_on); if(msg){ showToast(msg, 'warn'); return; }
  const s = v => v == null ? '' : String(v);
  PRF = {id: null, replaces: id, from: r.period_from, to: r.period_to, err: '', saving: false, payFrom: r.paid_from || 'cash', sat: true, sun: true, hol: 0,
    lines: PR.lines.filter(l => l.run_id === id).map(l => ({staff_name: l.staff_name, basis: l.basis || 'day', rate: s(l.rate), days: s(l.days), extra: s(l.extra || ''), vale_deduct: s(l.vale_deduct || ''), contrib_employee: s(l.contrib_employee || ''), contrib_employer: s(l.contrib_employer || ''), other_deduct: s(l.other_deduct || ''), note: l.note || ''}))};
  slClose('prPaid'); try{ NF94P.run = null; }catch(e){} prFormRender(); }
(function(){ const base = prSave; prSave = async function(pay){ const rep = PRF && PRF.replaces;
  if(rep){ const old = PR.runs.find(x => x.id === rep); const er = m => { PRF.err = m; const e = document.getElementById('prErr'); if(e) e.textContent = m; };
    if(!pay) return er('Press Save changes to replace the old payroll.'); if(!old) return er('The old payroll was already deleted.'); const m = bkClosedMsg(old.paid_on); if(m) return er(m); }
  const r = await base.apply(this, arguments);
  if(rep && PRF === null){ const ok = await nf95PrVoid(rep, 'Replaced by an edited payroll', true); showToast(ok ? 'Payroll changed. The old one was replaced, so your cash and costs are counted once.' : 'New payroll saved, but the old one could not be removed. Delete it from the list.', ok ? 'success' : 'warn'); }
  return r; }; window.prSave = prSave; })();

/* delete a paid payroll (kept aside, can be brought back) */
function nf95PrNet(id, vl){ return (vl ? (PR.vlines || []) : PR.lines).filter(l => l.run_id === id).reduce((a, l) => a + (Number(l.net) || prCalc(l).net || 0), 0); }
function nf95PrAsk(id){ const r = PR.runs.find(x => x.id === id); if(!r) return; if(r.status !== 'paid'){ nf95PrDropDraft(id); return; }
  const ls = PR.lines.filter(l => l.run_id === id), s = nf95PrSums(ls); slClose('prPaid');
  nf45Pop('nf95PrDel', 'Delete this payroll?', `<div class="nf95-del"><div class="sm"><div><span>Pay period</span><b>${nf95E(bkDayLabel(r.period_from))} – ${nf95E(bkDayLabel(r.period_to))}</b></div><div><span>Take-home paid</span><b>${bkPeso(s.net)}</b></div><div><span>People</span><b>${ls.length}</b></div></div>
      <p><b>What changes:</b></p><ul><li>Your ${nf95E((NF95_FROM[r.paid_from] || 'cash drawer').toLowerCase())} goes back up by ${bkPeso(s.net)}.</li><li>${bkPeso(s.gross)} comes out of your costs for ${nf95E(bkMonthLabel(String(r.paid_on || r.period_to).slice(0, 7)))}, so profit goes back up.</li>${s.adv ? `<li>${bkPeso(s.adv)} of advances is owed to you again.</li>` : ''}${s.contrib ? `<li>${bkPeso(s.contrib)} of government contributions is no longer held.</li>` : ''}</ul>
      <label class="why"><span>Why? (optional)</span><input id="nf95PrWhy" maxlength="200" placeholder="e.g. wrong days for Rico"></label>
      <p class="sm2">You can bring it back from <b>Deleted payroll</b> on the Payroll page.</p></div>`,
    `<button type="button" class="btn btn-outline" onclick="slClose('nf95PrDel'); prOpenRun('${id}')">Keep it</button><button type="button" class="btn nf95-red" onclick="const w=(document.getElementById('nf95PrWhy')||{}).value||''; slClose('nf95PrDel'); nf95PrVoid('${id}', w)">Delete payroll</button>`); }
function nf95PrBooks(){ try{ lgInvalidate(); }catch(e){} try{ if(typeof bkRefreshViews === 'function') bkRefreshViews(); }catch(e){} }
async function nf95PrVoid(id, why, quiet){ const r = PR.runs.find(x => x.id === id); if(!r || r.status !== 'paid') return false;
  const msg = bkClosedMsg(r.paid_on); if(msg){ showToast(msg, 'warn'); return false; } const net = nf95PrNet(id);
  if(myBusiness){ const { error } = await sb.from('payroll_runs').update({status: 'voided', void_reason: String(why || '').slice(0, 200) || null}).eq('id', id); if(error){ showToast(error.message, 'error'); return false; } await prLoad(true); }
  else { Object.assign(r, {status: 'voided', voided_at: new Date().toISOString(), voided_by_name: bkMe(), void_reason: String(why || '').slice(0, 200) || null});
    PR.runs = PR.runs.filter(x => x !== r); PR.voided = (PR.voided || []).concat([r]); PR.vlines = (PR.vlines || []).concat(PR.lines.filter(l => l.run_id === id)); PR.lines = PR.lines.filter(l => l.run_id !== id); prSaveDemo(); }
  nf95PrBooks(); if(!quiet) nf84Undo(`Payroll deleted · ${bkPeso(net)} is back in your cash and out of your costs.`, () => nf95PrRestore(id), 12, 'Bring back');
  try{ renderPayrollPage(); }catch(e){} return true; }
async function nf95PrRestore(id){ const r = (PR.voided || []).find(x => x.id === id); if(!r) return;
  const msg = bkClosedMsg(r.paid_on); if(msg){ showToast(msg, 'warn'); return; }
  if(myBusiness){ const { error } = await sb.from('payroll_runs').update({status: 'paid'}).eq('id', id); if(error){ showToast(error.message, 'error'); return; } await prLoad(true); }
  else { Object.assign(r, {status: 'paid', voided_at: null, voided_by_name: null, void_reason: null}); PR.voided = PR.voided.filter(x => x !== r); PR.runs.push(r);
    const ls = (PR.vlines || []).filter(l => l.run_id === id); PR.vlines = PR.vlines.filter(l => l.run_id !== id); PR.lines = PR.lines.concat(ls); prSaveDemo(); }
  nf95PrBooks(); showToast(`Payroll brought back · ${bkPeso(nf95PrNet(id))} is counted again.`, 'success'); try{ renderPayrollPage(); }catch(e){} }
async function nf95PrDropDraft(id){ const r = PR.runs.find(x => x.id === id); if(!r || r.status === 'paid') return;
  const keepR = Object.assign({}, r), keepL = PR.lines.filter(l => l.run_id === id).map(l => Object.assign({}, l));
  if(myBusiness){ const { error: le } = await sb.from('payroll_lines').delete().eq('run_id', id); const { error } = await sb.from('payroll_runs').delete().eq('id', id); if(error || le){ showToast((error || le).message, 'error'); return; } await prLoad(true); }
  else { PR.runs = PR.runs.filter(x => x.id !== id); PR.lines = PR.lines.filter(l => l.run_id !== id); prSaveDemo(); }
  slClose('prModal'); PRF = null; try{ renderPayrollPage(); }catch(e){}
  nf84Undo('Draft payroll deleted.', async () => {
    if(myBusiness){ const { data, error } = await sb.from('payroll_runs').insert({business_id: myBusiness.id, period_from: keepR.period_from, period_to: keepR.period_to}).select().single(); if(error){ showToast(error.message, 'error'); return; }
      const strip = ({id: _i, run_id: _r, business_id: _b, gross: _g, net: _n, created_at: _c, ...x}) => x; await sb.from('payroll_lines').insert(keepL.map(l => Object.assign(strip(l), {run_id: data.id, business_id: myBusiness.id}))); await prLoad(true); }
    else { PR.runs.push(keepR); PR.lines = PR.lines.concat(keepL); prSaveDemo(); }
    showToast('Draft brought back.', 'success'); try{ renderPayrollPage(); }catch(e){} }, 12, 'Bring back'); }

/* a paid payroll opens in the same layout it was made in, read-only */
function nf95PrGroups(ls){ const by = {}, g = []; ls.forEach(l => { const k = [l.basis || 'day', Number(l.rate) || 0, Number(l.contrib_employee) || 0, Number(l.other_deduct) || 0].join('|');
    if(by[k] == null){ by[k] = g.length; g.push({basis: l.basis || 'day', rate: Number(l.rate) || 0, contrib: Number(l.contrib_employee) || 0, other: Number(l.other_deduct) || 0, n: 0}); }
    g[by[k]].n++; l._g = by[k]; }); return g; }
function nf95PrViewHtml(r, ls, voided){ const g = nf95PrGroups(ls), s = nf95PrSums(ls), L = i => String.fromCharCode(65 + (i % 26)), per = b => b === 'month' ? '/month' : '/day';
  const tile = (k, v, cls) => `<div class="ro ${cls}"><small>${k}</small><b>${v}</b></div>`;
  const card = (x, i) => `<div class="gr"><div class="gh"><b>${g.length > 1 ? 'Rate ' + L(i) : 'Pay rate'}</b><span class="ct">${x.n} ${x.n === 1 ? 'person' : 'people'}</span><span class="chip">${x.basis === 'month' ? 'Per month' : 'Per day'}</span></div>
      <div class="in4">${tile(x.basis === 'month' ? 'Monthly rate' : 'Daily rate', bkPeso(x.rate), 'pos')}${tile("Gov't contributions (each)", bkPeso(x.contrib), 'neg')}${tile('Other deductions (each)', bkPeso(x.other), 'neg')}</div></div>`;
  const rows = ls.map(l => { const c = prCalc(l); return `<div class="tr"><span class="ck">✓</span><b class="nm"><span>${nf95E(l.staff_name)}</span>${g.length > 1 ? `<small class="rt">Rate ${L(l._g)}</small>` : ''}</b><span class="dy">${nf95E(l.days)} ${l.basis === 'month' ? 'mo' : 'days'}<small>${bkPeso(l.rate)}${per(l.basis)}</small></span><span class="ot">${Number(l.extra) ? '+ ' + bkPeso(l.extra) : '—'}</span><span class="av">${Number(l.vale_deduct) ? '− ' + bkPeso(l.vale_deduct) : '—'}</span><b class="th">${bkPeso(Number(l.net) || c.net)}</b><span class="rm">${voided ? '' : `<button type="button" class="nf95-ps" onclick="prPayslip('${r.id}', ${nf95E(JSON.stringify(l.staff_name))})">Payslip</button>`}</span></div>`; }).join('');
  return `<div class="nf86-prf nf92-prf nf94-pr nf95-ro">
    ${voided ? `<div class="nf95-voided"><b>Deleted ${nf95E(bkDayLabel(String(r.voided_at || '').slice(0, 10) || APP_TODAY))}${r.voided_by_name ? ' by ' + nf95E(r.voided_by_name) : ''}.</b> Not counted anywhere.${r.void_reason ? ' Reason: “' + nf95E(r.void_reason) + '”' : ''}</div>` : `<div class="nf95-paid"><span class="ok">✓</span><div><b>Paid ${nf95E(bkDayLabel(r.paid_on))} from ${nf95E(NF95_FROM[r.paid_from] || r.paid_from)}</b><small>${r.paid_by_name ? 'by ' + nf95E(r.paid_by_name) : ''}</small></div></div>`}
    <section class="per"><div class="dr"><span class="k">Start</span><b class="w">${nf94PrWords(r.period_from)}</b></div><div class="dr"><span class="k">End</span><b class="w">${nf94PrWords(r.period_to)}</b></div></section>
    <div class="pills"><div class="pl"><span>People paid</span><b>${ls.length}</b></div><div class="pl"><span>Total pay</span><b>${bkPeso(s.gross)}</b></div><div class="pl"><span>Deductions</span><b>− ${bkPeso(s.gross - s.net)}</b></div><div class="pl big"><span>Take-home paid out</span><b>${bkPeso(s.net)}</b></div></div>
    <section class="grs"><div class="hd"><h3>${g.length > 1 ? 'Pay rates' : 'Pay rate'}</h3></div>${g.map(card).join('')}</section>
    <section class="ros"><div class="hd"><h3>Who got paid</h3></div><div class="tbl"><div class="hr"><span></span><span>Name</span><span>Days</span><span>Overtime</span><span>Advance</span><span>Take home</span><span></span></div>${rows}</div></section>
    ${voided ? '' : nf95PrWhere(ls, r.paid_from, r.paid_on, true)}
    <div class="ac">${voided ? `<button type="button" class="btn btn-primary" onclick="slClose('prPaid'); nf95PrRestore('${r.id}')">Bring it back</button>`
      : `<button type="button" class="btn nf95-red" onclick="nf95PrAsk('${r.id}')">Delete</button><button type="button" class="btn btn-outline" onclick="nf95PrEdit('${r.id}')">Edit</button><button type="button" class="btn btn-primary" onclick="nf95PrAll('${r.id}')">Print all payslips</button>`}</div></div>`; }
prShowPaid = function(r){ if(typeof r === 'string') r = PR.runs.find(x => x.id === r) || (PR.voided || []).find(x => x.id === r); if(!r) return; const voided = r.status === 'voided';
  const ls = (voided ? (PR.vlines || []) : PR.lines).filter(l => l.run_id === r.id);
  slModal('prPaid', `<div class="sl-sheet-h"><b>Payroll · ${nf95E(bkDayLabel(r.period_from))} – ${nf95E(bkDayLabel(r.period_to))}</b><button class="sl-x" onclick="slClose('prPaid')" aria-label="Close">✕</button></div>${nf95PrViewHtml(r, ls, voided)}`);
  const sh = document.querySelector('#prPaid .sl-sheet'); if(sh) sh.classList.add('nf86-sheet', 'nf92-sheet', 'nf94-prs', 'nf95-prv'); };
window.prShowPaid = prShowPaid;
function nf95PrAll(id){ const ls = PR.lines.filter(l => l.run_id === id); ls.forEach((l, i) => setTimeout(() => prPayslip(id, l.staff_name), i * 700)); }

/* payroll list: View / Delete for paid, Edit / Delete for drafts; deleted ones listed with Bring back */
nf44PrRows = function(){ const body = document.getElementById('prBody'); if(!body || !PR.loaded) return;
  body.querySelectorAll('tr[onclick*="prOpenRun"], .bk-row[onclick*="prOpenRun"]').forEach(row => {
    if(row.querySelector('.nf44-pra')) return; const id = ((row.getAttribute('onclick') || '').match(/prOpenRun\('([^']+)'\)/) || [])[1]; const r = PR.runs.find(x => x.id === id); if(!r) return;
    const a = document.createElement('span'); a.className = 'nf44-pra';
    a.innerHTML = r.status === 'paid' ? `<button type="button" class="btn btn-outline">View</button><button type="button" class="btn btn-outline nf44-del">Delete</button>` : `<button type="button" class="btn btn-primary">Edit</button><button type="button" class="btn btn-outline nf44-del">Delete</button>`;
    const [b1, b2] = a.querySelectorAll('button');
    b1.addEventListener('click', e => { e.stopPropagation(); prOpenRun(id); });
    b2.addEventListener('click', e => { e.stopPropagation(); if(r.status === 'paid') nf95PrAsk(id); else nf95PrDropDraft(id); });
    if(row.tagName === 'TR'){ const td = document.createElement('td'); td.className = 'a'; td.setAttribute('data-l', ''); td.appendChild(a); row.appendChild(td);
      const th = row.closest('table').querySelector('thead tr'); if(th && th.children.length < row.children.length){ const h = document.createElement('th'); h.textContent = ''; th.appendChild(h); } }
    else row.appendChild(a); });
  nf95PrPageExtras(body); };
window.nf44PrRows = nf44PrRows;
function nf95PrPageExtras(body){ const v = (PR.voided || []).slice().sort((a, b) => String(b.voided_at || '').localeCompare(String(a.voided_at || '')));
  const key = v.map(r => r.id).join('|'); let box = body.querySelector('.nf95-prdel');
  if(!v.length){ if(box) box.remove(); } else if(!box || box.dataset.k !== key){ if(box) box.remove(); box = document.createElement('section'); box.className = 'panel-card nf95-prdel'; box.dataset.k = key;
    box.innerHTML = `<div class="panel-head"><h2>Deleted payroll</h2><span>Not counted anywhere. Deleted by mistake? Bring it back.</span></div>${v.map(r => `<div class="r"><div><b>${nf95E(bkDayLabel(r.period_from))} – ${nf95E(bkDayLabel(r.period_to))} · ${bkPeso(nf95PrNet(r.id, true))}</b><small>deleted ${nf95E(bkDayLabel(String(r.voided_at || '').slice(0, 10) || APP_TODAY))}${r.voided_by_name ? ' by ' + nf95E(r.voided_by_name) : ''}${r.void_reason ? ' · “' + nf95E(r.void_reason) + '”' : ''}</small></div><button type="button" class="btn btn-outline" onclick="prShowPaid('${r.id}')">View</button><button type="button" class="btn btn-primary" onclick="nf95PrRestore('${r.id}')">Bring back</button></div>`).join('')}`;
    const note = body.querySelector('.bk-note'); if(note) note.before(box); else body.appendChild(box); }
  if(!body.querySelector('.nf95-prlink')){ const m = APP_TODAY.slice(0, 7), paid = PR.runs.filter(r => r.status === 'paid' && String(r.paid_on || '').startsWith(m)), tot = paid.reduce((a, r) => a + PR.lines.filter(l => l.run_id === r.id).reduce((x, l) => x + (Number(l.gross) || prCalc(l).gross), 0), 0);
    const s = document.createElement('div'); s.className = 'nf95-prlink';
    s.innerHTML = `<span class="ic" aria-hidden="true">${NF95_PIC.cost}</span><div><b>Where payroll shows up</b><span>Each paid payroll lowers your cash (Payments → Cash &amp; bank) and counts as staff pay in your costs (Money overview, Home profit). ${paid.length ? `This month: ${bkPeso(tot)} of staff pay so far.` : 'Nothing paid yet this month.'}</span></div><button type="button" class="btn btn-outline" onclick="go('money')">See it in Money overview</button>`;
    const lst = body.querySelector('.nf44-prs'); if(lst) lst.after(s); else body.prepend(s); } }

/* Expenses: payroll is shown there too, so staff pay is never a mystery */
function nf95ExpPayroll(){ const pg = document.getElementById('page-expenses'); if(!pg || !pg.classList.contains('active') || typeof PR === 'undefined' || !PR.loaded) return;
  if(typeof booksCanSeeTotals === 'function' && !booksCanSeeTotals()) return;
  const m = (typeof bkExpMonth === 'function' ? bkExpMonth() : null) || APP_TODAY.slice(0, 7);
  const paid = PR.runs.filter(r => r.status === 'paid' && String(r.paid_on || '').startsWith(m)), last = PR.runs.filter(r => r.status === 'paid').sort((a, b) => String(b.paid_on).localeCompare(String(a.paid_on)))[0];
  const tot = paid.reduce((a, r) => a + PR.lines.filter(l => l.run_id === r.id).reduce((x, l) => x + (Number(l.gross) || prCalc(l).gross), 0), 0);
  const html = `<span class="ic" aria-hidden="true">${NF95_PIC.adv}</span><div><b>Staff pay (from Payroll): ${bkPeso(tot)} this month</b><span>${paid.length ? `${paid.length} payroll${paid.length === 1 ? '' : 's'} paid. Already counted in your costs and profit, so don't add salaries here too.` : last ? `Last paid ${nf95E(bkDayLabel(last.paid_on))}. When you pay staff in Payroll, it is counted in your costs by itself.` : 'Pay your staff in Payroll and it is counted in your costs by itself.'}</span></div><button type="button" class="btn btn-outline" onclick="nf95GoPayroll()">Open payroll</button>`;
  let box = pg.querySelector('.nf95-exppr'); if(box && box._h === html) return;
  if(!box){ box = document.createElement('div'); box.className = 'nf95-prlink nf95-exppr'; const anchor = pg.querySelector('.nf45-tw, table, .panel-card'); if(anchor && anchor.closest('.panel-card')) anchor.closest('.panel-card').before(box); else pg.appendChild(box); }
  box.innerHTML = html; box._h = html; }
NF45_AFTER.push(() => { try{ if(document.querySelector('#page-expenses.active')){ if(!PR.loaded) prLoad().then(nf95ExpPayroll); else nf95ExpPayroll(); } }catch(e){} });
function nf95GoPayroll(){ try{ if(typeof nf82Hidden === 'function' && nf82Hidden().includes('payroll') && typeof nf89PageSet === 'function') nf89PageSet('payroll', true); }catch(e){} setTimeout(() => go('payroll'), 60); }
