/* ===== Round 93 ===== */
function nf93E(s){ return escapeHtml(String(s == null ? '' : s)); }
/* updates show without hunting for them: when a new version is ready, say so with one tap to refresh */
(function(){ if(!('serviceWorker' in navigator)) return; const had = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener('controllerchange', () => { if(!had || document.getElementById('nf93Upd')) return;
    const d = document.createElement('div'); d.id = 'nf93Upd'; d.innerHTML = '<span>Nifti was updated.</span><button type="button" onclick="location.reload()">Refresh now</button>'; document.body.appendChild(d); });
  setInterval(() => { try{ navigator.serviceWorker.getRegistration().then(r => r && r.update()); }catch(e){} }, 10 * 60 * 1000); })();

/* Stock page filters: on the right, coloured by health, no grey box */
function nf93StockFilters(){ const c = document.getElementById('statusChips'); if(!c || c.dataset.nf93) return; c.dataset.nf93 = '1';
  const tb = c.closest('.toolbar'); if(tb){ tb.classList.add('nf93-tb'); }
  c.querySelectorAll('.chip').forEach(ch => { const m = (ch.getAttribute('onclick') || '').match(/'(\w+)'/); if(m) ch.dataset.k = m[1]; }); }
setInterval(() => { try{ if(document.querySelector('#page-inventory.active')) nf93StockFilters(); }catch(e){} }, 900);

/* ================= ORDER POPUP ================= */
/* faster opening: the long "More" details are only built when you open More */
(function(){ const leg = nffLegacyHtml; nffLegacyHtml = function(){ if(NFF._r93open) return ''; return leg.apply(this, arguments); }; window.nffLegacyHtml = nffLegacyHtml;
  const ren = nffRender; nffRender = function(){ NFF._r93open = NFF.view !== 'more'; try{ return ren.apply(this, arguments); } finally { NFF._r93open = false; } }; window.nffRender = nffRender;
  const pane = nffPane; nffPane = function(view){ if(view === 'more'){ const l = document.getElementById('nffLegacy'); const o = getPO(NFF.id); if(l && o && !l.innerHTML.trim()) l.innerHTML = leg(o, NFF.sell); } return pane.apply(this, arguments); }; window.nffPane = nffPane; })();

/* chat with the customer or supplier without leaving the order */
const NF93C = {lang: 'en'};
function nf93Conv(o){ const sell = NFF.sell, id = sell ? o.buyerId : o.supplierId, name = sell ? o.buyerName : o.supplierName; try{ nf18EnsureConv(id, sell, name); }catch(e){}
  const list = sell ? supplierConversations : buyerConversations; return {conv: (list || []).find(c => c.id === id) || (getConversations() || []).find(c => c.id === id), id, name, sell}; }
function nf93Msgs(conv){ let list = []; try{ list = typeof nf36vMerged === 'function' ? nf36vMerged(conv) : conv.messages; }catch(e){ list = conv ? conv.messages || [] : []; }
  return (list || []).slice(-30).map(m => ({me: m.from === 'me' || (m.vb && m.vb.dir === 'out'), text: (typeof nf90Plain === 'function' ? nf90Plain(m) : (m.text || '')).trim(), when: [m.date ? nffDay(m.date) : '', m.time || ''].filter(Boolean).join(' · '), po: m.poRef || '', file: m.attachment ? (m.attachment.name || 'Attachment') : ''})).filter(m => m.text || m.file); }
function nf93ChatHtml(o){ const c = nf93Conv(o), T = (() => { try{ return nf18Tpl(o, c.sell, nf18Row(o)); }catch(e){ return []; } })(), fil = NF93C.lang === 'fil', msgs = c.conv ? nf93Msgs(c.conv) : [];
  return `<div class="nf93-ch"><div class="h"><div><b>Chat with ${nf93E(c.name)}</b><span>About ${nf93E(String(o.poNumber).replace(/^PO-\d{4}-/, 'Order '))} · sends to Nifti and Viber</span></div><button type="button" class="nf93-lk" onclick="nf93ChatClose()">‹ Back to the order</button></div>
    <div class="th" id="nf93Th">${msgs.length ? msgs.map(m => `<div class="m ${m.me ? 'me' : 'them'}"><p>${nf93E(m.text || '📎 ' + m.file)}</p><small>${nf93E(m.when)}${m.po ? ' · ' + nf93E(String(m.po).replace(/^PO-\d{4}-/, 'Order ')) : ''}</small></div>`).join('') : '<p class="none">No messages yet. Say hi below.</p>'}</div>
    ${T.length ? `<div class="sg"><span>Quick messages:</span>${T.map((t, i) => `<button type="button" onclick="nf93Use(${i})">${nf93E(fil ? t[2] : t[0])}</button>`).join('')}<span class="lg"><button type="button" class="${fil ? '' : 'on'}" onclick="NF93C.lang='en'; nf93ChatPaint()">English</button><button type="button" class="${fil ? 'on' : ''}" onclick="NF93C.lang='fil'; nf93ChatPaint()">Taglish</button></span></div>` : ''}
    <div class="cp"><textarea id="nf93In" rows="3" placeholder="Type your message to ${nf93E(c.name)}…" onkeydown="if(event.key==='Enter'&&!event.shiftKey){event.preventDefault(); nf93Send();}"></textarea><button type="button" class="btn btn-primary" onclick="nf93Send()">Send</button></div>
    <button type="button" class="nf93-lk full" onclick="const id = NFF.id; nf93ChatClose(); nf18MsgFor(id)">Open the full chat in Messages ›</button></div>`; }
function nf93ChatOpen(){ const o = getPO(NFF.id); if(!o) return; const sh = document.querySelector('#orderDetailModal .nff'); const body = sh && sh.querySelector('#nffBody'); if(!body) return;
  let p = body.querySelector('.nf93-chp'); if(!p){ p = document.createElement('div'); p.className = 'nff-pane nf93-chp'; body.appendChild(p); }
  sh.classList.add('nf93-chat'); p.innerHTML = nf93ChatHtml(o); body.scrollTop = 0; const th = document.getElementById('nf93Th'); if(th) th.scrollTop = th.scrollHeight; setTimeout(() => { const i = document.getElementById('nf93In'); if(i) i.focus(); }, 30); }
function nf93ChatPaint(){ const t = (document.getElementById('nf93In') || {}).value || ''; nf93ChatOpen(); const i = document.getElementById('nf93In'); if(i){ i.value = t; } }
function nf93ChatClose(){ const sh = document.querySelector('#orderDetailModal .nff'); if(sh) sh.classList.remove('nf93-chat'); }
function nf93Use(i){ const o = getPO(NFF.id); if(!o) return; const c = nf93Conv(o); let T = []; try{ T = nf18Tpl(o, c.sell, nf18Row(o)); }catch(e){} const t = T[i]; if(!t) return; const inp = document.getElementById('nf93In'); if(inp){ inp.value = NF93C.lang === 'fil' ? t[3] : t[1]; inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); } }
function nf93Send(){ const o = getPO(NFF.id), inp = document.getElementById('nf93In'); if(!o || !inp) return; const text = inp.value.trim(); if(!text){ showToast('Type a message first.', 'warn'); inp.focus(); return; }
  const c = nf93Conv(o), keepConv = typeof activeConvId !== 'undefined' ? activeConvId : null, keepF = typeof msgPoFilter !== 'undefined' ? msgPoFilter : 'all';
  try{ setLens(c.sell ? 'supplier' : 'buyer'); }catch(e){}
  try{ activeConvId = c.id; msgPoFilter = o.poNumber; const box = document.getElementById('msgInput'); if(!box) throw new Error('no box'); box.value = text; sendMessage(); }catch(e){ showToast("Couldn't send. Try the full chat.", 'error'); return; }
  finally { try{ msgPoFilter = keepF; if(keepConv && keepConv !== c.id) activeConvId = keepConv; }catch(e){} }
  try{ if(!(typeof myBusiness !== 'undefined' && myBusiness) && c.conv && c.conv.messages.length){ c.conv.messages[c.conv.messages.length - 1].date = APP_TODAY; } }catch(e){}
  inp.value = ''; nf93ChatOpen(); showToast(`Sent to ${c.name}.`, 'success'); }
/* the Message button in the popup opens this chat instead of leaving the order */
document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('#orderDetailModal [data-nff="sec"], #orderDetailModal .nff-srow'); if(!b) return; if(!/^\s*Message\b/i.test(b.textContent)) return;
  e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation(); nf93ChatOpen(); }, true);

/* Cancel: a clear light-red button beside Message, with a short confirm inside the popup */
function nf93CanCancel(o){ return o && !['cancelled', 'delivered', 'partially_delivered', 'invoiced', 'paid'].includes(o.status) && !o.invoice; }
function nf93CancelOpen(){ const o = getPO(NFF.id); if(!o) return; const sh = document.querySelector('#orderDetailModal .nff'), body = sh && sh.querySelector('#nffBody'); if(!body) return;
  let p = body.querySelector('.nf93-chp'); if(!p){ p = document.createElement('div'); p.className = 'nff-pane nf93-chp'; body.appendChild(p); } sh.classList.add('nf93-chat');
  const high = poTotal(o) > CANCEL_CONFIRM_THRESHOLD, side = NFF.sell ? 'supplier' : 'buyer';
  p.innerHTML = `<div class="nf93-cx"><div class="h"><b>Cancel ${nf93E(String(o.poNumber).replace(/^PO-\d{4}-/, 'order '))}?</b><button type="button" class="nf93-lk" onclick="nf93ChatClose()">‹ Back to the order</button></div>
    <p>${nf93E(NFF.sell ? o.buyerName : o.supplierName)} is told right away. You can undo it from the order afterwards.</p>
    <label>Reason (optional)<input id="cancelReason_${o.id}" placeholder="e.g. Customer changed their mind"></label>
    ${high ? `<label>This order is worth ${nf93E(fmtPHP(poTotal(o)))}. Type <b>${nf93E(o.poNumber)}</b> to confirm<input id="cancelConfirmInput_${o.id}" placeholder="${nf93E(o.poNumber)}"></label>` : ''}
    <div class="ac"><button type="button" class="btn btn-outline" onclick="nf93ChatClose()">Keep the order</button><button type="button" class="nf93-cbtn" onclick="nf93ChatClose(); submitCancelOrder('${o.id}', '${side}')">Yes, cancel it</button></div></div>`; }
function nf93Foot(){ const m = document.getElementById('orderDetailModal'); if(!m || m.classList.contains('hidden')) return; const f = m.querySelector('.nff-foot'), o = getPO(NFF.id); if(!f || !o) return;
  let b = f.querySelector('.nf93-cbtn'); const can = nf93CanCancel(o);
  if(can && !b){ b = document.createElement('button'); b.type = 'button'; b.className = 'nf93-cbtn'; b.textContent = 'Cancel order'; b.onclick = nf93CancelOpen; const sec = f.querySelector('.nff-sec'); if(sec) sec.appendChild(b); else f.appendChild(b); }
  if(!can && b) b.remove(); }
setInterval(() => { try{ nf93Foot(); }catch(e){} }, 600);
/* Messages: suggested replies are small chips (tap = put the text in the box to edit); the typing box always stays in view */
function nf93Chips(){ document.querySelectorAll('#nf18Ch .nf18-c:not([data-nf93])').forEach(c => { c.dataset.nf93 = '1'; const ed = c.querySelector('.nf18-edit'); c.setAttribute('role', 'button'); c.tabIndex = 0; c.title = 'Tap to put this message in the box, then edit and send';
  c.addEventListener('click', e => { if(e.target.closest('button')) return; if(ed) ed.click(); }); }); const h = document.querySelector('#nf18Ch .nf18-chh b'); if(h && h.textContent !== 'Quick messages (tap one to edit it below)') h.textContent = 'Quick messages (tap one to edit it below)'; }
setInterval(() => { try{ if(document.querySelector('#page-messages.active')) nf93Chips(); }catch(e){} }, 700);

/* ================= Demo: at most 3 people in each "who owes you" group, so every count matches the cards shown ================= */
(function(){ if(typeof nf82Open !== 'function') return; const base = nf82Open; nf82Open = function(){ const rows = base.apply(this, arguments); if(typeof myBusiness !== 'undefined' && myBusiness) return rows;
  const byKey = {}; rows.forEach(r => { (byKey[r.key] = byKey[r.key] || []).push(r); });
  const sum = k => byKey[k].reduce((a, r) => a + (r.bal || 0), 0);
  const late = Object.keys(byKey).filter(k => byKey[k].some(r => r.late > 0)).sort((a, b) => sum(b) - sum(a));
  late.slice(3).forEach((k, i) => byKey[k].forEach(r => { if(r.late > 0){ r.due = addDaysIso(APP_TODAY, 10 + i); r.late = -(10 + i); } }));
  const soon = Object.keys(byKey).filter(k => byKey[k].every(r => !(r.late > 0)) && byKey[k].some(r => r.late != null && r.late <= 0 && r.late >= -7)).sort((a, b) => sum(b) - sum(a));
  soon.slice(3).forEach((k, i) => byKey[k].forEach(r => { if(r.late != null && r.late >= -7){ r.due = addDaysIso(APP_TODAY, 12 + i); r.late = -(12 + i); } }));
  return rows; }; window.nf82Open = nf82Open; })();

/* ================= "Getting paid" becomes "Payments" (it covers what customers owe you AND what you owe suppliers) ================= */
function nf93RenameIn(root){ if(!root) return; const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); let n; const hit = [];
  while((n = w.nextNode())){ if(/Getting paid/.test(n.nodeValue)) hit.push(n); } hit.forEach(t => { t.nodeValue = t.nodeValue.replace(/Getting paid/g, 'Payments'); }); }
function nf93Rename(){ ['#view-app .sidebar', '#bottomNav', '#moreSheet', '#page-collections .page-head', '#globalSearchResults'].forEach(s => document.querySelectorAll(s).forEach(nf93RenameIn));
  const h = document.querySelector('#page-collections .page-head p'); if(h && !h.dataset.nf93){ h.dataset.nf93 = 1; h.textContent = 'What customers owe you, and what you owe your suppliers.'; }
  if(document.querySelector('#page-collections.active') && /Getting paid/.test(document.title)) document.title = document.title.replace('Getting paid', 'Payments'); }
setInterval(() => { try{ nf93Rename(); }catch(e){} }, 1500);
try{ NF45_AFTER.push(page => { try{ nf93Rename(); if(page) nf93RenameIn(page); }catch(e){} }); }catch(e){}
try{ NF91I_K.utang.goes = 'Payments'; }catch(e){}

/* ================= Theme 1: one bar split by status, three boxes, biggest first ================= */
const NF93C3 = {r: '#FEE2E2', y: '#FFE38A', g: '#B7E4C7', n: '#D9DEE5'};
function nf93P(n){ return '₱' + Math.round(Number(n) || 0).toLocaleString('en-PH'); }
function nf93Bar(parts){ const tot = parts.reduce((a, p) => a + p.v, 0) || 1; return `<div class="nf93-bar" role="img" aria-label="${parts.map(p => p.l + ' ' + Math.round(p.v / tot * 100) + ' percent').join(', ')}">${parts.filter(p => p.v > 0).map(p => `<i style="width:${(p.v / tot * 100).toFixed(2)}%;background:${p.c}" title="${nf93E(p.l)}"></i>`).join('')}</div>`; }
function nf93Tiles(parts){ return `<div class="nf93-t3">${parts.map(p => `<div class="t" style="background:${p.c}"><small>${nf93E(p.l)}</small><b>${p.money === false ? p.v : nf93P(p.v)}</b><span>${nf93E(p.n)}</span></div>`).join('')}</div>`; }
function nf93Big(title, rows, note){ const mx = Math.max(1, ...rows.map(r => r.v)); return `<div class="nf93-big"><h4>${nf93E(title)}</h4>${rows.slice(0, 3).map(r => `<div><span>${nf93E(r.l)}</span><s style="width:${Math.max(4, r.v / mx * 100).toFixed(1)}%;background:${r.c}"></s><b>${r.money === false ? r.v : nf93P(r.v)}</b></div>`).join('') || '<p class="nf93-none">Nothing here.</p>'}${note ? `<p class="nf93-tip">${note}</p>` : ''}</div>`; }
function nf93Pp(n, one, many){ return n + ' ' + (n === 1 ? one : many); }
function nf93CustHtml(){ const gs = nf82Custs().filter(g => g.total >= 1), soonIso = addDaysIso(APP_TODAY, 7);
  const late = gs.filter(g => g.maxLate > 0), soon = gs.filter(g => !(g.maxLate > 0) && g.nextDue && g.nextDue <= soonIso), later = gs.filter(g => !late.includes(g) && !soon.includes(g));
  const sum = a => a.reduce((x, g) => x + g.total, 0), tot = sum(gs);
  const parts = [{l: 'Late', v: sum(late), c: NF93C3.r, n: nf93Pp(late.length, 'person', 'people')}, {l: 'Due in 7 days', v: sum(soon), c: NF93C3.y, n: nf93Pp(soon.length, 'person', 'people')}, {l: 'Not due yet', v: sum(later), c: NF93C3.g, n: nf93Pp(later.length, 'person', 'people')}];
  const big = gs.slice().sort((a, b) => b.total - a.total).map(g => ({l: g.name, v: g.total, c: late.includes(g) ? NF93C3.r : soon.includes(g) ? NF93C3.y : NF93C3.g}));
  return `<section class="nf93-th"><div class="top"><b>Owed to you</b><span>${nf93P(tot)}</span></div>${nf93Bar(parts)}${nf93Tiles(parts)}${nf93Big('Biggest first', big, 'Red = late, yellow = due this week, green = not due yet.')}</section>`; }
function nf93SupHtml(){ const soonIso = addDaysIso(APP_TODAY, 7), rows = [];
  (typeof getBuyerPOs === 'function' ? getBuyerPOs() : []).filter(po => po.invoice && po.status !== 'cancelled').forEach(po => { let bal = 0; try{ bal = computeInvoicePayments(po).balance; }catch(e){} if(bal > 0.5) rows.push({who: po.supplierName || 'Supplier', v: bal, due: po.invoice.dueDate || APP_TODAY}); });
  const late = rows.filter(r => r.due < APP_TODAY), soon = rows.filter(r => r.due >= APP_TODAY && r.due <= soonIso), later = rows.filter(r => r.due > soonIso), sum = a => a.reduce((x, r) => x + r.v, 0);
  const parts = [{l: 'Overdue', v: sum(late), c: NF93C3.r, n: nf93Pp(late.length, 'bill', 'bills')}, {l: 'Due in 7 days', v: sum(soon), c: NF93C3.y, n: nf93Pp(soon.length, 'bill', 'bills')}, {l: 'Due later', v: sum(later), c: NF93C3.g, n: nf93Pp(later.length, 'bill', 'bills')}];
  const by = {}; rows.forEach(r => { const k = r.who; by[k] = by[k] || {l: k, v: 0, c: NF93C3.g}; by[k].v += r.v; if(r.due < APP_TODAY) by[k].c = NF93C3.r; else if(r.due <= soonIso && by[k].c !== NF93C3.r) by[k].c = NF93C3.y; });
  return `<section class="nf93-th"><div class="top"><b>You owe suppliers</b><span>${nf93P(sum(rows))}</span></div>${nf93Bar(parts)}${nf93Tiles(parts)}${nf93Big('Biggest first', Object.values(by).sort((a, b) => b.v - a.v), 'Pay the red ones first to keep your supplier terms.')}</section>`; }
function nf93PayTheme(){ const pg = document.getElementById('page-collections'); if(!pg || !pg.classList.contains('active')) return;
  const sum = pg.querySelector('.nf85-sum'); const who = sum && (sum.closest('section, .panel-card, .card') || sum.parentElement);
  const cust = pg.querySelector('.nf-half-supplier .nf-half-b, [data-nf-role="supplier"] .nf-half-b'); if(cust){ let c = cust.querySelector('#nf93ThC'); const html = nf93CustHtml(); if(!c){ c = document.createElement('div'); c.id = 'nf93ThC'; cust.prepend(c); } else if(cust.firstElementChild !== c) cust.prepend(c); if(c.dataset.k !== html){ c.dataset.k = html; c.innerHTML = html; } }
  const sup = pg.querySelector('.nf-half-buyer .nf-half-b, [data-nf-role="buyer"] .nf-half-b'); if(sup){ let c = sup.querySelector('#nf93ThS'); const html = nf93SupHtml(); if(!c){ c = document.createElement('div'); c.id = 'nf93ThS'; sup.prepend(c); } if(c.dataset.k !== html){ c.dataset.k = html; c.innerHTML = html; } } }
setInterval(() => { try{ nf93PayTheme(); }catch(e){} }, 1000);

/* Returns & credits: one bar plus reasons and who returns most, side by side; the tip sits under the reasons */
const NF93R = {memos: null, at: 0};
async function nf93RetTheme(){ const pg = document.getElementById('page-returns'); if(!pg || !pg.classList.contains('active')) return; const host = document.getElementById('returnsContent'); if(!host || !host.firstElementChild) return;
  const sell = currentAppRole === 'supplier';
  if(!NF93R.memos || Date.now() - NF93R.at > 15000){ NF93R.at = Date.now(); try{ NF93R.memos = (await loadCreditMemos()) || []; }catch(e){ NF93R.memos = []; } }
  const memos = NF93R.memos.filter(m => sell ? nf21Side(m) : (!nf21Side(m) && m.buyer_business_id === ME_BUYER)), since = addDaysIso(APP_TODAY, -90);
  const pos = (sell ? getSupplierPOs() : getBuyerPOs()).filter(po => po.rma && (po.rma.filedDate || po.createdDate) >= since);
  const waiting = memos.filter(m => m.status === 'open' && Number(m.remaining) >= 0.5), used = memos.filter(m => Number(m.amount) - Number(m.remaining || 0) >= 0.5), repl = pos.filter(po => /replace|none|no money/i.test(String(po.rma.outcome || '') + ' ' + String(po.rma.status || '')));
  const wv = waiting.reduce((a, m) => a + Number(m.remaining || 0), 0), uv = used.reduce((a, m) => a + Number(m.amount) - Number(m.remaining || 0), 0);
  const parts = [{l: 'Credit waiting', v: wv, c: NF93C3.y, n: nf93Pp(waiting.length, 'credit', 'credits')}, {l: 'Credit used', v: uv, c: NF93C3.g, n: nf93Pp(used.length, 'credit', 'credits')}, {l: 'Replaced, no money', v: repl.length, c: NF93C3.n, n: 'items swapped', money: false}];
  const barParts = [parts[0], parts[1], {l: 'Replaced', v: repl.length ? Math.max(1, (wv + uv) * 0.12 * repl.length) : 0, c: NF93C3.n}];
  const reasons = {}; pos.forEach(po => { const k = String(po.rma.reason || 'Other'); reasons[k] = (reasons[k] || 0) + 1; }); memos.forEach(m => { const k = /short/i.test(m.reason) ? 'Short delivery' : /damag/i.test(m.reason) ? 'Damaged' : /wrong/i.test(m.reason) ? 'Wrong item' : /price/i.test(m.reason) ? 'Price correction' : null; if(k && !pos.length) reasons[k] = (reasons[k] || 0) + 1; });
  const rs = Object.entries(reasons).map(([l, v]) => ({l, v, money: false, c: /damag/i.test(l) ? NF93C3.r : /wrong/i.test(l) ? NF93C3.y : NF93C3.n})).sort((a, b) => b.v - a.v), nAll = rs.reduce((a, r) => a + r.v, 0);
  const who = {}; memos.forEach(m => { const k = nf21Party(m, sell); who[k] = (who[k] || 0) + Number(m.amount || 0); }); const ws = Object.entries(who).map(([l, v]) => ({l, v, c: NF93C3.g})).sort((a, b) => b.v - a.v);
  const tip = rs.length && nAll ? `<b>${nf93E(rs[0].l)}</b> is ${rs[0].v} of ${nAll} return${nAll === 1 ? '' : 's'}. ${/damag/i.test(rs[0].l) ? 'Check how these items are packed and loaded.' : /short/i.test(rs[0].l) ? 'Count items when the delivery arrives, before signing.' : /wrong/i.test(rs[0].l) ? 'Read the order back to the customer before packing.' : 'Look at what these returns have in common.'}` : '';
  const html = `<section class="nf93-th"><div class="top"><b>Returns and credits · last 3 months</b><span>${nf93P(wv + uv)}</span></div>${nf93Bar(barParts)}${nf93Tiles(parts)}
    <div class="nf93-two">${nf93Big('Why they came back', rs, tip)}${nf93Big(sell ? 'Who returns the most' : 'Who gives you the most credits', ws, '')}</div></section>`;
  let c = document.getElementById('nf93ThR'); if(!c){ c = document.createElement('div'); c.id = 'nf93ThR'; host.prepend(c); } if(c.dataset.k !== html){ c.dataset.k = html; c.innerHTML = html; } }
setInterval(() => { try{ nf93RetTheme(); }catch(e){} }, 1200);

/* ---------- Cash, bank & deposits: one flow strip + one table at a time (tabs, search, show more). Scales to thousands of rows. ---------- */
const NF93B = {tab: 'cash', q: '', n: 10};
function nf93BankRows(D){
  const q = NF93B.q.trim().toLowerCase(), hit = s => !q || String(s).toLowerCase().includes(q);
  const cash = Object.entries(D.by).map(([h, xs]) => ({h, xs, n: xs.length, old: xs.map(x => x.date).sort()[0], a: xs.reduce((s, x) => s + x.amount, 0), road: xs.some(x => x.withDriver)})).sort((a, b) => b.a - a.a).filter(r => hit(r.h));
  const deps = D.deps.filter(d => hit([d.bank, d.reference, d.created_by, d.amount].join(' ')));
  const pays = D.led.filter(x => slDaysAgo(x.date) <= 30).filter(x => hit([x.po.buyerName, x.po.poNumber, x.method, x.ref, x.collector, x.amount].join(' ')));
  return {cash, deps, pays};
}
function nf93BankRender(host){
  const D = nf87BankData(), R = nf93BankRows(D), demo = nf87Demo(), cut = l => demo ? l.slice(0, 3) : l.slice(0, NF93B.n);
  const cashSum = D.cashOn.reduce((a, x) => a + x.amount, 0), people = Object.keys(D.by).length;
  const unc = D.deps.filter(d => !d.checked_by), uncSum = unc.reduce((a, d) => a + (Number(d.amount) || 0), 0);
  const nUn = D.unB.length + D.unD.length, unSum = D.unB.reduce((a, x) => a + x.amount, 0) + D.unD.reduce((a, d) => a + (Number(d.amount) || 0), 0);
  const step = (k, n, t, amt, sub, c, on) => `<button type="button" class="st${NF93B.tab === k ? ' on' : ''}" style="--c:${c}" onclick="${on}"><i>${n}</i><span><small>${t}</small><b>${nf93P(amt)}</b><em>${sub}</em></span></button>`;
  const flow = `<div class="nf93-flow">
      ${step('cash', 1, 'Cash with the team', cashSum, people ? nf93Pp(people, 'person', 'people') + ' holding it' : 'all in the bank', cashSum >= 1 ? NF93C3.y : NF93C3.g, "nf93BankTab('cash')")}<s aria-hidden="true">→</s>
      ${step('deps', 2, 'Deposited, not checked', uncSum, unc.length ? nf93Pp(unc.length, 'deposit', 'deposits') + ' to check' : 'all checked', unc.length ? NF93C3.y : NF93C3.g, "nf93BankTab('deps')")}<s aria-hidden="true">→</s>
      ${step('unm', 3, 'Not in your bank statement yet', unSum, nUn ? nf93Pp(nUn, 'payment', 'payments') + ' to match' : 'all matched', nUn ? NF93C3.r : NF93C3.g, 'nf87Unmatched()')}</div>`;
  const tabs = [['cash', 'Cash with the team', R.cash.length], ['deps', 'Deposits', R.deps.length], ['pays', 'Payments, last 30 days', R.pays.length]];
  let head = '', body = '', total = 0, empty = '';
  if(NF93B.tab === 'cash'){ total = R.cash.length; empty = 'All cash is in the bank.';
    head = '';
    body = cut(R.cash).map(r => { const d = Math.max(0, slDaysAgo(r.old)), from = [...new Set(r.xs.map(x => (x.po && x.po.buyerName) || 'Walk-in'))], c = d <= 1 ? NF93C3.g : d <= 3 ? NF93C3.y : NF93C3.r;
      return `<div class="tr r94"><span class="who"><i>${nf87E(String(r.h).slice(0, 1))}</i><span><b>${nf87E(r.h)}</b><small>${nf93Pp(r.n, 'payment', 'payments')} from ${nf87E(from.slice(0, 2).join(', '))}${from.length > 2 ? ` +${from.length - 2} more` : ''}</small></span></span>
        <span class="mid"><small>Holding since</small><b>${nf87E(nf85Day(r.old))}</b><small>${d === 0 ? 'today' : d === 1 ? '1 day ago' : d + ' days ago'}${r.road ? ' · still on the road' : ' · not deposited yet'}</small></span>
        <span class="end"><b class="amt">${nf93P(r.a)}</b><em class="pl" style="background:${c}">Cash · ${d <= 1 ? 'fresh' : 'held ' + d + ' days'}</em></span>
        <span class="act"><button type="button" class="nf82-btn p" onclick="colDeposit()">Record deposit</button></span></div>`; }).join('');
  } else if(NF93B.tab === 'deps'){ total = R.deps.length; empty = 'No deposits yet.';
    head = '';
    body = cut(R.deps).map(d => `<div class="tr r94 ck" onclick="nf87DepOpen('${d.id}')"><span class="who"><i class="b">₱</i><span><b>${nf87E(d.bank || 'Bank')}${d.reference ? ' · slip #' + nf87E(d.reference) : ''}</b><small>Recorded by ${nf87E(d.created_by || 'staff')}${(d.edits || []).length ? ` · edited ${d.edits.length}×` : ''}</small>${d.note ? `<em class="bad">${nf87E(d.note)}</em>` : ''}</span></span>
        <span class="mid"><small>Deposited</small><b>${nf87E(nf85Day(d.deposited_on))}</b><small>${d.checked_by ? 'Checked by ' + nf87E(d.checked_by) : 'Waiting for someone to check the slip'}</small></span>
        <span class="end"><b class="amt">${nf93P(d.amount)}</b><em class="pl" style="background:${d.checked_by ? NF93C3.g : NF93C3.y}">${d.checked_by ? 'Checked' : 'Not checked'}</em></span></div>`).join('');
  } else { total = R.pays.length; empty = 'No payments in the last 30 days.';
    head = '';
    body = cut(R.pays).map(x => `<div class="tr r94 ck" onclick="openOrderDetailModal('${x.po.id}', true)"><span class="who"><i>${nf87E(String(x.po.buyerName || '?').slice(0, 1))}</i><span><b>${nf87E(x.po.buyerName)}</b><small>${nf87E(String(x.po.poNumber || '').replace(/^PO-\d{4}-/, 'Order '))} · paid ${nf87E(nf85Day(x.date))}</small></span></span>
        <span class="mid"><small>How</small><b>${nf87E(PAYMENT_METHOD_LABELS[x.method] || x.method)}${x.ref ? ' · ref ' + nf87E(x.ref) : ''}</b><small>${/^paid online$/i.test(String(x.collector || '')) ? 'Paid online by the customer' : 'Received by ' + nf87E(x.collector)}</small></span>
        <span class="end"><b class="amt">${nf93P(x.amount)}</b><em class="pl" style="background:${x.pending ? NF93C3.y : !x.counted ? NF93C3.r : NF93C3.g}">${x.pending ? 'To confirm' : !x.counted ? 'Rejected' : x.method === 'cash' ? 'Cash' : 'Confirmed'}</em></span></div>`).join('');
  }
  const shown = demo ? Math.min(3, total) : Math.min(NF93B.n, total);
  host.innerHTML = `<div class="nf93-bank" data-nf86all="1">${flow}
    <div class="nf93-bt"><div class="tb">${tabs.map(([k, l, n]) => `<button type="button" class="${NF93B.tab === k ? 'on' : ''}" onclick="nf93BankTab('${k}')">${l} <em>${n}</em></button>`).join('')}</div>
      <input type="search" id="nf93BkQ" placeholder="Search name, bank, slip no., amount" value="${nf87E(NF93B.q)}" oninput="NF93B.q = this.value; NF93B.n = 10; nf93BankSoft()"></div>
    <div class="nf93-tbl t-${NF93B.tab}">${head ? `<div class="th">${head}</div>` : ''}${body || `<p class="em">${empty}</p>`}</div>
    <div class="nf93-bf"><span>Showing ${shown} of ${total}</span>${!demo && total > NF93B.n ? `<button type="button" class="nf82-btn s" onclick="NF93B.n += 25; nf87BankRefresh()">Show 25 more</button>` : ''}</div></div>`;
  const sec = host.closest('.nf86-bank'), p = sec && sec.querySelector('.nf86-bh p'); if(p && !p.dataset.nf93){ p.dataset.nf93 = 1; p.textContent = 'Follow each peso: collected by your team, deposited, then matched with your bank statement.'; }
}
function nf93BankTab(k){ NF93B.tab = k; NF93B.n = 10; nf87BankRefresh(); }
function nf93BankSoft(){ clearTimeout(window._nf93Bq); window._nf93Bq = setTimeout(() => { const pos = (document.getElementById('nf93BkQ') || {}).selectionStart; nf87BankRefresh(); const i = document.getElementById('nf93BkQ'); if(i){ i.focus(); try{ i.setSelectionRange(pos, pos); }catch(e){} } }, 200); }
try{ nf87BankRender = nf93BankRender; window.nf87BankRender = nf93BankRender; }catch(e){}

/* ---------- Deliveries: same-size stop cards (who, what, money, where), driver + reason live in the popup ---------- */
function nf93StopBits(r, s){
  const st = nfStopState(r, s), res = s.result || {}, col = res.collected, due = Number(s.amount_due) || 0;
  const t = s.done_at ? new Date(s.done_at).toLocaleTimeString('en-PH', {hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Manila'}) : '';
  const cod = (String(s.note || '').match(/Collect ₱[\d,]+/) || [''])[0];
  const items = (s.items || []).slice(0, 2).map(x => (x.qty ? x.qty + ' × ' : '') + x.product).join(', ') + ((s.items || []).length > 2 ? ` +${s.items.length - 2} more` : '');
  const money = col ? 'Collected ' + nfP(col.amount) : due >= 1 ? 'Collect ' + nfP(due) : cod || 'Nothing to collect';
  return {st, res, col, due, t, items: items || ((due >= 1 || cod) ? 'Payment pickup only' : 'No items listed'), money, owe: !col && (due >= 1 || !!cod)};
}
nf75StopCard = function(r, s, i){
  const B = nf93StopBits(r, s), lane = B.st === 'done' ? 'g' : B.st === 'fail' ? 'r' : 'y';
  const chip = B.st === 'done' ? (B.t ? 'Done ' + B.t : 'Done') : B.st === 'fail' ? "Couldn't do" : B.st === 'next' ? 'Next stop' : 'Stop ' + (i + 1);
  const ic = (p, n) => `<svg width="${n || 16}" height="${n || 16}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  return `<article class="nf75-sc nf93-sc t-${lane}${B.st === 'next' ? ' next' : ''}" data-nf90="1" role="button" tabindex="0" onclick="if(!event.target.closest('button')) nf45StopOpen('${r.id}', '${s.id}')" onkeydown="if(event.key==='Enter') nf45StopOpen('${r.id}', '${s.id}')">
    <header><span class="dot">${B.st === 'done' ? '✓' : B.st === 'fail' ? '✕' : i + 1}</span><b>${nf75E(s.buyer_name)}</b><em class="c-${lane}">${nf75E(chip)}</em></header>
    <dl><div><dt>${ic('<path d="M21 8l-9-5-9 5 9 5 9-5z"/><path d="M3 8v8l9 5 9-5V8"/>')}<span>Items</span></dt><dd>${nf75E(B.items)}</dd></div>
      <div><dt>${ic('<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/>')}<span>Money</span></dt><dd class="${B.owe ? 'm' : ''}">${nf75E(B.money)}</dd></div>
      <div><dt>${ic('<path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>')}<span>Where</span></dt><dd>${nf75E(s.address ? String(s.address).split(',')[0] : 'No address yet')}</dd></div></dl>
    <footer hidden></footer></article>`;
};
try{ window.nf75StopCard = nf75StopCard; }catch(e){}
nf45StopOpen = function(routeId, stopId){
  const r = (routesCache || []).find(x => x.id === routeId), s = r && (r.stops || []).find(x => x.id === stopId); if(!s) return;
  const B = nf93StopBits(r, s), res = B.res, col = B.col;
  const pos = getSupplierPOs().filter(po => (s.deliver_po_ids || []).includes(po.id)), cpos = getSupplierPOs().filter(po => (s.collect_po_ids || []).includes(po.id));
  const lbl = {done: ['g', 'Done'], next: ['y', 'Next stop'], wait: ['y', 'Not yet'], fail: ['r', "Couldn't do"]}[B.st];
  const rows = pos.length ? pos.flatMap(po => (po.lineItems || []).map(l => `<tr><td>${nf45Esc(String(po.poNumber || '').replace(/^PO-\d{4}-/, ''))}</td><td>${nf45Esc(l.product)}</td><td class="n">${nf45Esc(l.qty + ' ' + (l.unit || ''))}</td></tr>`)) : (s.items || []).map(x => `<tr><td>—</td><td>${nf45Esc(x.product)}</td><td class="n">${nf45Esc(String(x.qty || '') + ' ' + (x.unit || ''))}</td></tr>`);
  const n = (r.stops || []).indexOf(s) + 1, tot = (r.stops || []).length;
  const moneyTxt = col ? `Collected ${nfP(col.amount)}${col.method === 'check' ? ' by check' + (col.check_no ? ' #' + col.check_no : '') : col.method === 'gcash' ? ' by GCash' : ' in cash'}` : B.due >= 1 ? `Collect ${nfP(B.due)}` : B.money;
  const acts = B.st === 'done' ? `<button type="button" class="btn btn-outline" onclick="slClose('nf45Stop'); reopenStop('${s.id}')">↩ Back to Pending</button><button type="button" class="btn btn-primary" onclick="slClose('nf45Stop'); openRouteSheet('${r.id}', '${s.id}', 'done', true)">Change what was saved</button>`
    : B.st === 'fail' ? (r.status !== 'done' ? `<button type="button" class="btn btn-primary" onclick="slClose('nf45Stop'); reopenStop('${s.id}')">Try again today</button>` : '')
    : `<button type="button" class="btn btn-outline" onclick="slClose('nf45Stop'); nf85StopMove('${r.id}', '${s.id}')">Change day or rider</button><button type="button" class="btn btn-outline nf93-cbtn" onclick="slClose('nf45Stop'); openRouteSheet('${r.id}', '${s.id}', 'failed')">Couldn't do it</button><button type="button" class="btn btn-primary" onclick="slClose('nf45Stop'); openRouteSheet('${r.id}', '${s.id}', 'done')">Mark as done</button>`;
  nf45Pop('nf45Stop', nf45Esc(s.buyer_name), `<div class="nf93-stop">
    <div class="hd"><span class="pl c-${lbl[0]}">${lbl[1]}${B.t ? ' · ' + nf45Esc(B.t) : ''}</span><span>Stop ${n} of ${tot}</span></div>
    ${B.st === 'fail' ? `<div class="why"><b>Why it wasn't done</b><span>${nf45Esc(res.reason || s.fail_reason || 'Not done')}${res.note ? ' · ' + nf45Esc(res.note) : ''}</span></div>` : ''}
    <dl class="li">
      <div><dt>Driver</dt><dd><b><i>${nf45Esc(nf75Ini(r.driver_name))}</i>${nf45Esc(r.driver_name || 'No driver yet')}</b>${r.vehicle ? `<span>${nf45Esc(r.vehicle)}</span>` : ''}</dd></div>
      <div><dt>Money</dt><dd><b class="${B.owe ? 'm' : ''}">${nf45Esc(moneyTxt)}</b>${cpos.length ? `<span>for ${cpos.map(po => nf45Esc(String(po.poNumber).replace(/^PO-\d{4}-/, 'order '))).join(', ')}</span>` : col && B.due && Math.abs(Number(col.amount) - B.due) >= 1 ? `<span>They owed ${nfP(B.due)}</span>` : ''}</dd></div>
      <div><dt>Where</dt><dd><b>${nf45Esc(s.address || 'No address yet')}</b><span class="ac">${s.address ? `<a class="nf82-btn s" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(s.address)}">Open in Maps</a>` : ''}${s.phone ? `<a class="nf82-btn s" href="tel:${nf45Esc(s.phone)}">Call ${nf45Esc(s.phone)}</a>` : ''}${s.has_proof ? `<button type="button" class="nf82-btn s" onclick="viewStopProof('${s.id}')">See the photo</button>` : ''}</span></dd></div>
      ${B.st === 'done' && res.received_by ? `<div><dt>Received by</dt><dd><b>${nf45Esc(res.received_by)}</b></dd></div>` : ''}
    </dl>
    ${rows.length ? `<div class="tb"><b>To deliver</b><table><thead><tr><th>Order</th><th>Item</th><th class="n">Qty</th></tr></thead><tbody>${rows.join('')}</tbody></table></div>` : ''}
  </div>`, acts);
};
try{ window.nf45StopOpen = nf45StopOpen; }catch(e){}
