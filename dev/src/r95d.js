/* R95 Deliveries: centred card header, 3 action pills, Review details, Retry delivery with safeguards,
   failed-deliveries notice, numbered ready table, clearer progress, run popup, map pins */
const NF95D_IC = {
  pin: '<path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
  shop: '<path d="M3 9l1.5-5h15L21 9"/><path d="M4 9v11h16V9"/><path d="M3 9h18"/><path d="M9 20v-6h6v6"/>',
  edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
  x: '<circle cx="12" cy="12" r="9"/><path d="M15 9l-6 6M9 9l6 6"/>',
  ok: '<circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.8 2.8L16 10"/>',
  eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  redo: '<path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v5h5"/>',
  warn: '<path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18h.01"/>',
  truck: '<path d="M1 6h13v10H1z"/><path d="M14 9h4l3 3v4h-7"/><circle cx="5.5" cy="17.5" r="1.8"/><circle cx="17.5" cy="17.5" r="1.8"/>'
};
function nf95DI(k, n){ return `<svg width="${n || 16}" height="${n || 16}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${NF95D_IC[k] || ''}</svg>`; }
function nf95DE(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'})[c]); }
function nf95Map(addr){ return 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(addr); }
function nf95Pin(addr, cls){ if(!addr) return `<span class="nf95-pin none">${nf95DI('pin', 15)}No address yet</span>`;
  return `<a class="nf95-pin ${cls || ''}" href="${nf95Map(addr)}" target="_blank" rel="noopener" title="Open ${nf95DE(addr)} in Google Maps" onclick="event.stopPropagation()">${nf95DI('pin', 15)}<span>${nf95DE(addr)}</span></a>`; }
function nf95Retried(){ try{ return JSON.parse(localStorage.getItem('nf95-retried') || '[]'); }catch(e){ return []; } }
function nf95MarkRetried(id, on){ try{ const a = nf95Retried().filter(x => x !== id); if(on !== false) a.push(id); localStorage.setItem('nf95-retried', JSON.stringify(a.slice(-200))); }catch(e){} }
function nf95FindStop(rid, sid){ const r = (routesCache || []).find(x => x.id === rid), s = r && (r.stops || []).find(x => x.id === sid); return {r, s}; }
/* failed stops from today and the last 7 days that nobody has retried yet */
function nf95Failed(routes){ const from = addDaysIso(APP_TODAY, -7), done = nf95Retried(), out = [];
  (routes || routesCache || []).filter(r => r.route_date >= from && r.route_date <= APP_TODAY).forEach(r => (r.stops || []).forEach(s => {
    if(nfStopState(r, s) !== 'fail' || done.includes(s.id)) return;
    const later = (routes || routesCache || []).some(o => o.route_date >= r.route_date && o.id !== r.id && (o.stops || []).some(x => x.buyer_name === s.buyer_name && x.status !== 'failed' && (s.deliver_po_ids || []).some(id => (x.deliver_po_ids || []).includes(id))));
    if(!later) out.push({r, s}); }));
  return out; }
function nf95FailNotice(list){ if(!list.length) return '';
  return `<div class="nf95-fail" role="alert"><span class="ic">${nf95DI('warn', 22)}</span><div class="tx"><b>${list.length} deliver${list.length === 1 ? 'y' : 'ies'} couldn't be done</b><span>Retry or move ${list.length === 1 ? 'it' : 'them'} so the customer still gets the order.</span>
    <ul>${list.slice(0, 3).map(({r, s}) => { const res = s.result || {}; return `<li><b>${nf95DE(s.buyer_name)}</b><span>${nf95DE(res.reason || s.fail_reason || 'Not done')}${r.route_date !== APP_TODAY ? ' · ' + nf95DE(nf85Day(r.route_date)) : ''}</span><button type="button" class="nf82-btn p" onclick="nf95Retry('${r.id}', '${s.id}')">${nf95DI('redo', 15)}Retry delivery</button></li>`; }).join('')}</ul>${list.length > 3 ? `<small>+${list.length - 3} more below</small>` : ''}</div></div>`; }
/* ---- Retry: pick the day and rider, with the reason in view; undo afterwards ---- */
const NF95R = {};
function nf95Retry(rid, sid){ const {r, s} = nf95FindStop(rid, sid); if(!s) return; Object.assign(NF95R, {rid, sid, date: APP_TODAY, driver: r.driver_member_id}); nf95RetryPaint(); }
function nf95RetryPaint(){ const {r, s} = nf95FindStop(NF95R.rid, NF95R.sid); if(!s) return; const res = s.result || {};
  const team = (typeof nf75Team === 'function' ? nf75Team() : []).filter(m => m.id && m.status !== 'removed');
  const days = [['Today', APP_TODAY], ['Tomorrow', addDaysIso(APP_TODAY, 1)], ['In 2 days', addDaysIso(APP_TODAY, 2)]];
  const items = (s.items || []).map(x => (x.qty ? x.qty + ' × ' : '') + x.product).join(', ');
  nf45Pop('nf95Rt', `Retry delivery to ${nf95DE(s.buyer_name)}`, `<div class="nf85-ed nf95-rt">
    <div class="why"><b>Why it wasn't done</b><span>${nf95DE(res.reason || s.fail_reason || 'Not done')}${res.note ? ' · ' + nf95DE(res.note) : ''}</span></div>
    <dl class="nf95-rtd"><div><dt>Items</dt><dd>${nf95DE(items || 'Payment pickup only')}</dd></div><div><dt>Where</dt><dd>${nf95Pin(s.address)}</dd></div>${s.phone ? `<div><dt>Call first</dt><dd><a class="nf82-btn s" href="tel:${nf95DE(s.phone)}">Call ${nf95DE(s.phone)}</a></dd></div>` : ''}</dl>
    <div class="f"><span>When</span><div class="nf85-chips">${days.map(([l, d]) => `<button type="button" class="${NF95R.date === d ? 'on' : ''}" onclick="NF95R.date='${d}'; nf95RetryPaint()"><b>${l}</b><small>${nf95DE(nf85Day(d))}</small></button>`).join('')}<label class="nf85-dp ${!days.some(x => x[1] === NF95R.date) ? 'on' : ''}"><b>${!days.some(x => x[1] === NF95R.date) ? nf95DE(nf85Day(NF95R.date)) : 'Pick a date'}</b><small>calendar</small><input type="date" min="${APP_TODAY}" value="${NF95R.date}" onchange="if(this.value){ NF95R.date=this.value; nf95RetryPaint(); }"></label></div></div>
    <div class="f"><span>Rider</span><div class="nf85-chips">${team.map(m => `<button type="button" class="${NF95R.driver === m.id ? 'on' : ''}" onclick="NF95R.driver='${m.id}'; nf95RetryPaint()"><b>${nf95DE(String(m.name).replace(/\s*\(You\)/, '').split(' ')[0])}</b><small>${nf95DE(m.role || 'Team')}</small></button>`).join('')}</div></div>
    <p class="lead">${NF95R.date === APP_TODAY && NF95R.driver === r.driver_member_id && r.route_date === APP_TODAY ? 'It goes back to Pending on today\'s run.' : `A new stop is added for ${NF95R.date === APP_TODAY ? 'today' : nf95DE(nf85Day(NF95R.date))}. The failed try stays in the history.`}</p></div>`,
    `<button type="button" class="btn btn-primary" onclick="nf95RetrySave()">${nf95DI('redo', 16)}Retry delivery</button>`); }
async function nf95RetrySave(){ const {r, s} = nf95FindStop(NF95R.rid, NF95R.sid); if(!s) return; const res = Object.assign({}, s.result || {}), name = s.buyer_name;
  const same = NF95R.date === APP_TODAY && NF95R.driver === r.driver_member_id && r.route_date === APP_TODAY;
  if(same){ await reopenStop(s.id); slClose('nf95Rt');
    nf84Undo(`${name} is back on today's run.`, async () => { const x = nf95FindStop(r.id, s.id); if(!x.s) return; const back = {outcome: 'failed', reason: res.reason || s.fail_reason || 'Not done', note: res.note || ''};
      if(!myBusiness){ demoCompleteStop(x.r, x.s, back, null); renderRoutesPage(); return; }
      const { error } = await sb.rpc('complete_route_stop', {p_stop: s.id, p_result: back, p_proof: null}); if(error){ showToast(error.message, 'error'); return; } await loadRoutes(true); renderRoutesPage(); });
    return; }
  const payload = {buyer_business_id: s.buyer_business_id, buyer_name: s.buyer_name, address: s.address || '', phone: s.phone || '', deliver_po_ids: s.deliver_po_ids || [], collect_po_ids: s.collect_po_ids || [], items: s.items || [], note: ('Retry · ' + (res.reason || '')).trim()};
  if(!(await nf75AddStops(NF95R.date, NF95R.driver, [payload]))) return;
  nf95MarkRetried(s.id); slClose('nf95Rt'); renderRoutesPage();
  const who = ((typeof nf75Team === 'function' ? nf75Team() : []).find(m => m.id === NF95R.driver) || {}).name || 'the rider';
  nf84Undo(`${name} will be tried again ${NF95R.date === APP_TODAY ? 'today' : nf85Day(NF95R.date)} with ${String(who).split(' ')[0]}.`, async () => {
    const rt = (routesCache || []).find(x => x.route_date === NF95R.date && x.driver_member_id === NF95R.driver), ns = rt && (rt.stops || []).slice().reverse().find(x => x.buyer_name === name && x.status === 'pending');
    nf95MarkRetried(s.id, false); if(ns){ Object.assign(NF85M, {rid: rt.id, sid: ns.id, date: rt.route_date, driver: rt.driver_member_id}); const c = window.confirm; window.confirm = () => true; try{ await nf85StopMoveSave(true); }finally{ window.confirm = c; } } else renderRoutesPage(); }); }
/* ---- Run popup: all stops, change rider, copy the list ---- */
const NF95RUN = {};
function nf95RunOpen(rid){ const r = (routesCache || []).find(x => x.id === rid); if(!r) return; NF95RUN.rid = rid; NF95RUN.driver = r.driver_member_id; nf95RunPaint(); }
function nf95RunPaint(){ const r = (routesCache || []).find(x => x.id === NF95RUN.rid); if(!r) return; const t = routeTotals(r), planner = typeof isRoutePlanner !== 'function' || isRoutePlanner();
  const team = (typeof nf75Team === 'function' ? nf75Team() : []).filter(m => m.id && m.status !== 'removed'), open = r.status !== 'done';
  const lbl = {done: ['g', 'Done'], next: ['y', 'Next stop'], wait: ['y', 'Pending'], fail: ['r', "Couldn't do"]};
  nf45Pop('nf95Run', `${nf95DE(r.driver_name || 'No rider yet')}'s run · ${nf95DE(r.route_date === APP_TODAY ? 'today' : nf85Day(r.route_date))}`, `<div class="nf95-run">
    <div class="sum"><div><small>Stops done</small><b>${(r.stops || []).filter(s => nfStopState(r, s) === 'done').length} of ${t.n}</b></div><div><small>Collected</small><b class="g">${nfP(t.got)}</b></div><div><small>Still to collect</small><b>${nfP(Math.max(0, t.due - t.got))}</b></div></div>
    <ol>${(r.stops || []).map((s, i) => { const st = nfStopState(r, s), L = lbl[st] || lbl.wait; return `<li><span class="n">${i + 1}</span><div class="w"><b>${nf95DE(s.buyer_name)}</b>${nf95Pin(s.address)}</div><em class="pl c-${L[0]}">${L[1]}</em>${planner && st !== 'done' && st !== 'fail' && open ? `<button type="button" class="nf82-btn s" onclick="slClose('nf95Run'); nf85StopMove('${r.id}', '${s.id}')">Edit</button>` : st === 'fail' ? `<button type="button" class="nf82-btn s" onclick="slClose('nf95Run'); nf95Retry('${r.id}', '${s.id}')">Retry</button>` : `<button type="button" class="nf82-btn s" onclick="slClose('nf95Run'); nf45StopOpen('${r.id}', '${s.id}')">View</button>`}</li>`; }).join('')}</ol>
    ${planner && open && team.length ? `<div class="f"><span>Rider for this run</span><div class="nf85-chips">${team.map(m => `<button type="button" class="${NF95RUN.driver === m.id ? 'on' : ''}" onclick="NF95RUN.driver='${m.id}'; nf95RunPaint()"><b>${nf95DE(String(m.name).replace(/\s*\(You\)/, '').split(' ')[0])}</b><small>${nf95DE(m.role || 'Team')}</small></button>`).join('')}</div></div>` : ''}
  </div>`, `<button type="button" class="btn btn-outline" onclick="shareRouteText('${r.id}')">Copy the stop list</button>${planner && open && NF95RUN.driver !== r.driver_member_id ? `<button type="button" class="btn btn-primary" onclick="nf95RunRider()">Save new rider</button>` : ''}`); }
async function nf95RunRider(){ const r = (routesCache || []).find(x => x.id === NF95RUN.rid); if(!r) return; const old = {id: r.driver_member_id, name: r.driver_name}, m = (nf75Team() || []).find(x => x.id === NF95RUN.driver); if(!m) return;
  const set = async (id, name) => { if(!myBusiness){ r.driver_member_id = id; r.driver_name = name; return true; }
    const keep = (r.stops || []).filter(x => x.status === 'pending').map(x => ({buyer_business_id: x.buyer_business_id, buyer_name: x.buyer_name, address: x.address || '', phone: x.phone || '', deliver_po_ids: x.deliver_po_ids || [], collect_po_ids: x.collect_po_ids || [], items: x.items || [], note: x.note || ''}));
    const { error } = await sb.rpc('save_route', {p_route: r.id, p_date: r.route_date, p_driver: id, p_vehicle: r.vehicle || null, p_stops: keep}); if(error){ showToast(error.message, 'error'); return false; } await loadRoutes(true); return true; };
  const nm = String(m.name).replace(/\s*\(You\)/, ''); if(!(await set(m.id, nm))) return; slClose('nf95Run'); renderRoutesPage();
  nf84Undo(`Run now with ${nm.split(' ')[0]}.`, async () => { if(await set(old.id, old.name)) renderRoutesPage(); }); }
/* ---- page pieces ---- */
function nf95ReadyTable(){ const ready = nf75Ready(); if(!ready.length) return '';
  const rows = ready.map((po, i) => { const b = (buyersData || []).find(x => x.id === po.buyerId) || {}, addr = po.deliveryAddress || b.location || '', ls = po.lineItems || [], q = ls.reduce((a, l) => a + (Number(l.qty) || 0), 0), amt = typeof poTotal === 'function' ? poTotal(po) : 0;
    return `<div class="tr" role="button" tabindex="0" onclick="if(!event.target.closest('a')) openOrderDetailModal('${po.id}', true)"><span class="n">${i + 1}</span><span class="c"><b>${nf95DE(po.buyerName)}</b><small>Order ${nf95DE(String(po.poNumber || '').replace(/^PO-\d{4}-/, ''))}</small></span>
      <span class="it">${ls.slice(0, 3).map(l => `<i><b>${nf95DE(l.qty)}</b> ${nf95DE(l.unit || '')} ${nf95DE(l.product)}</i>`).join('')}${ls.length > 3 ? `<i>+${ls.length - 3} more</i>` : ''}</span>
      <span class="q"><b>${q}</b><small>pcs</small></span><span class="a">${nfP(amt)}</span><span class="wh">${nf95Pin(addr)}</span></div>`; }).join('');
  return `<div class="nf95-rt-tbl"><div class="th"><span>#</span><span>Customer</span><span>Items</span><span class="q">Qty</span><span class="a">Amount</span><span>Where</span></div>${rows}</div>`; }
function nf95Prog(today){ const tot = today.reduce((a, r) => { const t = routeTotals(r); a.n += t.n; a.due += t.due; a.got += t.got; return a; }, {n: 0, due: 0, got: 0});
  const st = []; today.forEach(r => (r.stops || []).forEach(s => st.push(nfStopState(r, s))));
  const d = st.filter(x => x === 'done').length, f = st.filter(x => x === 'fail').length, p = st.length - d - f, left = Math.max(0, tot.due - tot.got), pc = tot.due ? Math.min(100, Math.round(tot.got / tot.due * 100)) : 0;
  return `<div class="nf95-prog"><div class="tile s"><div class="hd"><span class="ic">${nf95DI('truck', 20)}</span><small>Stops done</small></div><b class="big">${d}<span> of ${st.length}</span></b>
      <div class="seg">${st.map(x => `<i class="${x === 'done' ? 'g' : x === 'fail' ? 'r' : 'y'}"></i>`).join('')}</div>
      <div class="lg"><span><i class="g"></i>${d} done</span><span><i class="y"></i>${p} pending</span><span><i class="r"></i>${f} couldn't do</span></div></div>
    <div class="tile m"><div class="hd"><span class="ic">₱</span><small>Money collected</small></div><b class="big">${nfP(tot.got)}<span> of ${nfP(tot.due)}</span></b>
      <div class="bar"><u style="width:${pc}%"></u></div><div class="lg"><span><b>${pc}%</b> collected</span>${left >= 1 ? `<span class="left">${nfP(left)} still to collect</span>` : `<span class="okk">All collected</span>`}</div></div></div>`; }
function nf95RunCard(r){ const t = routeTotals(r), canRemit = t.n && t.done === t.n && (t.cash > 0 || t.cheque > 0) && !r.remit, chip = r.status === 'done' ? ['g', 'Finished'] : r.status === 'on_road' ? ['b', 'On the road'] : ['n', 'Planned'];
  return `<div class="nf95-runc" role="button" tabindex="0" onclick="if(!event.target.closest('button')) nf95RunOpen('${r.id}')" onkeydown="if(event.key==='Enter') nf95RunOpen('${r.id}')"><span class="av">${nf95DE(nf75Ini(r.driver_name))}</span>
    <div class="w"><b>${nf95DE(r.driver_name || 'No rider yet')}${r.vehicle ? `<small> · ${nf95DE(r.vehicle)}</small>` : ''}</b><span>${(() => { const ss = (r.stops || []).map(s => nfStopState(r, s)), d = ss.filter(x => x === 'done').length, f = ss.filter(x => x === 'fail').length; return `${ss.length} stops · ${d} done${f ? ` · ${f} couldn't do` : ''} · ${nfP(t.got)} collected`; })()}</span></div>
    <em class="nf45-chipk t-${chip[0]}">${chip[1]}</em>${canRemit ? `<button type="button" class="btn btn-primary btn-sm" onclick="nf45RemitOpen('${r.id}')">Count the cash handed over</button>` : ''}<button type="button" class="btn btn-outline btn-sm" onclick="nf95RunOpen('${r.id}')">See the run ›</button></div>`; }
function nf95CardFix(card, routes){ const m = (card.getAttribute('onclick') || '').match(/nf45StopOpen\('([^']+)', '([^']+)'\)/); if(!m || card.dataset.nf95) return; card.dataset.nf95 = 1;
  const [, rid, sid] = m, rt = (routes || []).find(x => x.id === rid), s = rt && (rt.stops || []).find(x => x.id === sid); if(!s) return;
  const st = nfStopState(rt, s), planner = typeof isRoutePlanner !== 'function' || isRoutePlanner(), hd = card.querySelector('header');
  if(hd){ const em = hd.querySelector('em'), dot = hd.querySelector('.dot'); hd.className = 'nf95-sch'; hd.innerHTML = `<span class="nm">${dot ? dot.outerHTML : ''}${dot ? '' : `<span class="sh">${nf95DI('shop', 18)}</span>`}<b>${nf95DE(s.buyer_name)}</b></span>${em ? em.outerHTML : ''}`; }
  const wh = card.querySelectorAll('dl dd')[2]; if(wh) wh.innerHTML = nf95Pin(s.address, 'in');
  card.querySelectorAll('.nf85-sa').forEach(x => x.remove()); const a = document.createElement('div'); a.className = 'nf95-sa';
  if(st === 'done') a.innerHTML = `<button type="button" class="one" onclick="event.stopPropagation(); nf45StopOpen('${rid}', '${sid}')">${nf95DI('eye')}Review details</button>`;
  else if(st === 'fail') a.innerHTML = `<button type="button" class="one rt" onclick="event.stopPropagation(); nf95Retry('${rid}', '${sid}')">${nf95DI('redo')}Retry delivery</button>`;
  else if(planner || rt.mine) a.innerHTML = `${planner ? `<button type="button" class="e" onclick="event.stopPropagation(); nf85StopMove('${rid}', '${sid}')">Edit</button>` : ''}<button type="button" class="f" onclick="event.stopPropagation(); openRouteSheet('${rid}', '${sid}', 'failed')">Couldn't do it</button><button type="button" class="d" onclick="event.stopPropagation(); openRouteSheet('${rid}', '${sid}', 'done')">Done</button>`;
  if(a.innerHTML) card.appendChild(a); }
if(typeof nf75Board === 'function'){ const _b95 = nf75Board;
  nf75Board = function(body, routes){ const out = _b95.apply(this, arguments);
    try{ routes = routes || routesCache || []; const today = routes.filter(r => r.route_date === APP_TODAY);
      const rb = body.querySelector('.nf76-ready .list'); if(rb){ const t = nf95ReadyTable(); if(t) rb.outerHTML = t; }
      const pg = body.querySelector('.nf75-prog'); if(pg && today.length) pg.outerHTML = nf95Prog(today);
      body.querySelectorAll('.nf75-run').forEach((el, i) => { if(today[i]) el.outerHTML = nf95RunCard(today[i]); });
      body.querySelectorAll('.nf75-sc').forEach(c => nf95CardFix(c, routes));
      body.querySelectorAll('.nf75-lane.t-r header small').forEach(s => { s.textContent = 'Retry or move to another day'; });
      const fl = nf95Failed(routes), old = body.querySelector('.nf95-fail'); if(old) old.remove();
      if(fl.length){ const top = body.querySelector('.nf75-rtop'); if(top) top.insertAdjacentHTML('afterend', nf95FailNotice(fl)); }
    }catch(e){ console.warn('nf95 board', e); }
    return out; };
  window.nf75Board = nf75Board; }
/* the stop popup: Review details / Retry delivery wording, pins */
if(typeof nf45StopOpen === 'function'){ const _so = nf45StopOpen;
  nf45StopOpen = function(rid, sid){ const r = _so.apply(this, arguments);
    try{ const {s, r: rt} = nf95FindStop(rid, sid), st = s && nfStopState(rt, s), pop = document.querySelector('.nf93-stop'), box = pop && (pop.closest('.sl-modal, .nf45-pop, [role=dialog]') || pop.parentElement.parentElement);
      if(box && st === 'fail'){ box.querySelectorAll('button').forEach(b => { if(/Try again today/.test(b.textContent)){ b.textContent = 'Retry delivery'; b.setAttribute('onclick', `slClose('nf45Stop'); nf95Retry('${rid}', '${sid}')`); } }); }
      if(box && st === 'done'){ box.querySelectorAll('button').forEach(b => { if(/Back to Pending/.test(b.textContent)){ b.textContent = 'Undo: back to Pending'; const on = b.getAttribute('onclick'); b.setAttribute('onclick', `if(confirm('Move ${nf95DE(s.buyer_name).replace(/'/g, '')} back to Pending? What was saved for this stop is cleared.')){ ${on} }`); } }); }
    }catch(e){}
    return r; };
  window.nf45StopOpen = nf45StopOpen; }
