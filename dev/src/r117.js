/* ===================== Round 117 ===================== */

/* ---------- 1. Order popup: built completely in the same frame it opens ----------
   Root cause of the "opens small, then suddenly expands" glitch: the popup card was 560px wide when it appeared and a
   500 ms polling timer (nf89PoDecor) widened it to 1160px later; the timeline, photo grid and avatars were also filled in
   by timers, and two "wait until settled" layers (R112, R116) hid it for up to ~400 ms to cover that up.
   Now: the width is fixed in CSS from the first frame, every decorator runs synchronously right after the popup renders,
   and the popup shows at once with a short fade. No holds, no timers. */
function nf117OdSync(){ const m = document.getElementById('orderDetailModal'); if(!m || m.classList.contains('hidden')) return;
  try{ if(typeof nfOpRenderGrid === 'function' && document.getElementById('nfOpGrid') && NFF && NFF.id) nfOpRenderGrid(NFF.id); }catch(e){}
  try{ nf91TlPaint(true); }catch(e){}
  try{ nf89PoDecor(); }catch(e){}
  try{ nfAvatars(); }catch(e){}
  try{ nf116Prog(); }catch(e){}
  try{ nf117OdType(m); }catch(e){} }
// Readable popup text: regular text gets a medium stroke (500), nothing under 16px for reading text or 15px for labels
function nf117OdType(m){ m.querySelectorAll('.nff *').forEach(e => { if(e.dataset.nf117t === '1' || !e.childNodes.length) return; const own = [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()); if(!own) return;
    const cs = getComputedStyle(e), fs = parseFloat(cs.fontSize), fw = parseInt(cs.fontWeight, 10) || 400; e.dataset.nf117t = '1';
    if(fw < 500) e.style.setProperty('font-weight', '500', 'important');
    if(fw < 600 && fs < 16) e.style.setProperty('font-size', '16px', 'important'); else if(fs < 15) e.style.setProperty('font-size', '15px', 'important'); }); }
try{ nf116Hold = function(){}; window.nf116Hold = nf116Hold; }catch(e){}
try{ const _s112 = nf112Settle; nf112Settle = function(el){ if(el && (el.id === 'orderDetailModal' || (el.closest && el.closest('#orderDetailModal')))) return; return _s112.apply(this, arguments); }; window.nf112Settle = nf112Settle; }catch(e){}
try{ const _od17 = openOrderDetailModal; openOrderDetailModal = function(){ const m = document.getElementById('orderDetailModal'), was = m && !m.classList.contains('hidden') && getComputedStyle(m).display !== 'none';
    const r = _od17.apply(this, arguments); nf117OdSync();
    if(!was && m){ m.classList.remove('nf117-in'); void m.offsetWidth; m.classList.add('nf117-in'); } return r; }; window.openOrderDetailModal = openOrderDetailModal; }catch(e){ console.warn('nf117 od', e); }
try{ const _nr17 = nffRender; nffRender = function(){ const r = _nr17.apply(this, arguments); nf117OdSync(); return r; }; window.nffRender = nffRender; }catch(e){}

/* ---------- 2. No more "draws, then reshapes a frame later" anywhere (root fix for the shaking tables) ----------
   Phone card-tables, avatars and lane tabs were applied by observers that waited for the NEXT animation frame, so every
   table was painted once in its raw shape and then rebuilt. These passes are idempotent, so they now also run in the same
   microtask turn as the change that triggered them: before the browser paints. Max 4 passes per turn (no loops). */
(function(){ let queued = false, n = 0;
  let tidyBusy = false;
  // loop-breaker: a tidy step that changes the page on 6 passes in a row is not idempotent; it stops running in this pass
  const probe = new MutationObserver(() => {}), streak = new Map(); window.NF_TIDY_OFF = [];
  const tidy = () => { if(tidyBusy || !window.NF_TIDY) return; tidyBusy = true; probe.observe(document.body, {subtree: true, childList: true, attributes: true, characterData: true});
    try{ for(const f of NF_TIDY){ if(f._nfOff) continue; probe.takeRecords(); try{ f(); }catch(e){} const ch = probe.takeRecords().length;
        const k = (streak.get(f) || 0); if(ch){ streak.set(f, k + 1); if(k + 1 >= 6){ f._nfOff = true; NF_TIDY_OFF.push(String(f).slice(0, 80)); } } else streak.set(f, 0); } }
    finally{ probe.disconnect(); tidyBusy = false; } };
  window.nf117Tidy = tidy;
  try{ NF45_AFTER.push(() => { (window.NF_TIDY || []).forEach(f => { f._nfOff = false; }); streak.clear(); }); }catch(e){}
  // run once the current render batch (the NF43 timer guard) has finished, still in the same task (before paint)
  let spins = 0; const ready = () => typeof NF43P === 'undefined' || !NF43P.on;
  // budget: one tidy when content first changes in a frame, one more just before that frame paints if anything changed since
  let frameOpen = false, dirty = false;
  const endFrame = () => { frameOpen = false; if(dirty){ dirty = false; tidy(); try{ if(typeof nfIsPhone === 'function' && nfIsPhone()) nfCardTables(); nfAvatars(); }catch(e){} } };
  const pass = () => { if(!ready() && ++spins < 5000){ queueMicrotask(pass); return; } spins = 0; queued = false; if(++n > 40) return;
    if(!frameOpen){ frameOpen = true; requestAnimationFrame(endFrame); tidy(); } else dirty = true; try{ if(typeof nfCardTables === 'function' && typeof nfIsPhone === 'function' && nfIsPhone()) nfCardTables(); }catch(e){}
    try{ if(typeof nfAvatars === 'function') nfAvatars(); }catch(e){} try{ if(typeof nfLaneTabs === 'function') nfLaneTabs(); }catch(e){} };
  const mo = new MutationObserver(() => { if(!queued){ queued = true; queueMicrotask(pass); } });
  const go = () => { mo.observe(document.body, {childList: true, subtree: true}); };
  setInterval(() => { n = 0; }, 50); if(document.body) go(); else document.addEventListener('DOMContentLoaded', go); })();

/* ---------- 3. Never jump to the top after fixing / confirming / resolving something ----------
   A redraw after an action (e.g. "It cleared" on Payments) used to rebuild the page and land the user at the top.
   For any action button (not navigation), the scroll position is kept: if the same page jumps up within 1.2 s, it is put back. */
const NF117_ACT = /clear|confirm|resolve|settle|paid|approve|reject|done|mark|record|save|undo|bring back|ok\b|yes|fix|accept|send it|remind|update|apply|add|remove|delete|archive|restore|count it|it arrived|received/i;
document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('button, [role=button], a.btn'); if(!b || b.closest('nav, .sidebar, .nf-bottom-nav, .mob-nav, [data-nav]')) return;
  const txt = (b.textContent || '').trim(); if(!NF117_ACT.test(txt) || /^(open|see|view|go to|back)\b/i.test(txt)) return;
  const pg = (document.querySelector('#view-app .app-page.active') || {}).id, y = window.scrollY; if(y < 120) return; const t0 = performance.now();
  const keep = () => { const now = (document.querySelector('#view-app .app-page.active') || {}).id; if(now !== pg) return; if(document.querySelector('#orderDetailModal:not(.hidden), .sl-modal.open, .sl-ov.open')) return;
    if(window.scrollY < y - 300) window.scrollTo({top: Math.min(y, document.documentElement.scrollHeight - innerHeight), behavior: 'instant'}); if(performance.now() - t0 < 1200) requestAnimationFrame(keep); };
  requestAnimationFrame(keep); }, true);
function nf117Top(sel){ const el = document.querySelector(sel || '.nf114-rep'); const y = el ? el.getBoundingClientRect().top + window.scrollY - 90 : 0; if(Math.abs(window.scrollY - y) > 4) window.scrollTo({top: Math.max(0, y), behavior: 'instant'}); }

/* ---------- 4. Accountant reports: built final in one pass, bigger text, even columns, "Net Profit/Loss" ---------- */
nf114Tbl = function(head, rows, foot){ const ph = typeof nfIsPhone === 'function' && nfIsPhone(), lab = i => ` data-label="${String(head[i] || '').replace(/<[^>]+>/g, '').replace(/"/g, '&quot;')}"`;
  const cols = head.length, first = cols <= 2 ? 62 : cols === 3 ? 46 : 40, rest = ((100 - first) / Math.max(1, cols - 1)).toFixed(2);
  return `<div class="nf114-tw nf117-tw"><table class="nf114-t nf117-t c${cols}${ph ? ' nf-cardtable' : ''}"${ph ? ' data-nf-card="1"' : ''}><colgroup><col style="width:${first}%">${head.slice(1).map(() => `<col style="width:${rest}%">`).join('')}</colgroup>
    <thead><tr>${head.map((h, i) => `<th${i ? ' class="n"' : ''}>${h}</th>`).join('')}</tr></thead>
    <tbody>${rows.map(r => `<tr class="${r.cls || ''}"${ph ? ` data-nf-l="${cols}"` : ''}>${r.c.map((c, i) => `<td${i ? ' class="n"' : ''}${lab(i)}>${c}</td>`).join('')}</tr>`).join('')}</tbody>
    ${foot ? `<tfoot><tr>${foot.map((c, i) => `<td${i ? ' class="n"' : ''}${lab(i)}>${c}</td>`).join('')}</tr></tfoot>` : ''}</table></div>`; };
window.nf114Tbl = nf114Tbl;
try{ const _p117 = nf116Pnl; nf116Pnl = function(){ return _p117.apply(this, arguments).replace(/(<tfoot><tr><td[^>]*>)Net profit(<\/td>)/, '$1Net Profit/Loss$2'); }; window.nf116Pnl = nf116Pnl; }catch(e){}
try{ const _h117 = nf111Html; nf111Html = function(){ return _h117.apply(this, arguments).replace(/window\.scrollTo\(0, 0\)/g, 'nf117Top()'); }; window.nf111Html = nf111Html; }catch(e){}

/* ---------- 5. Shipping routes: clearer stats, tight who/when box, a confirmation you can't miss ---------- */
const NF117_RI = {money: '<path d="M3 7h18v10H3z"/><circle cx="12" cy="12" r="2.6"/><path d="M6 10v4M18 10v4"/>', box: '<path d="M21 8 12 3 3 8v8l9 5 9-5z"/><path d="m3 8 9 5 9-5M12 13v8"/>', pin: '<path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>', ok: '<path d="M20 6 9 17l-5-5"/>'};
function nf117Ic(p, s){ return `<svg viewBox="0 0 24 24" width="${s || 22}" height="${s || 22}" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`; }
function nf117Ready(){ try{ const box = document.querySelector('#page-routes.active .nf76-ready'); if(!box) return; const ch = box.querySelector('.nf116-rh .chips'); if(ch && !ch.classList.contains('nf117-stats')){ const v = [...ch.querySelectorAll('span')].map(s => [(s.querySelector('b') || {}).textContent || '', s.textContent.replace((s.querySelector('b') || {}).textContent || '', '').trim()]);
      const ic = [NF117_RI.money, NF117_RI.box, NF117_RI.pin]; ch.className = 'chips nf117-stats'; ch.innerHTML = v.map(([b, l], i) => `<div class="st s${i}"><div class="i">${nf117Ic(ic[i], 22)}</div><div class="t"><b>${b}</b><small>${l}</small></div></div>`).join(''); }
    const s = document.getElementById('nf116Sum'); if(s && !s.classList.contains('nf117-conf')) s.classList.add('nf117-conf'); nf117Conf(); }catch(e){} }
function nf117Conf(){ const s = document.getElementById('nf116Sum'), r = document.getElementById('nf76Rider'), w = document.getElementById('nf76When'); if(!s || !r || !w) return;
  const name = (r.options[r.selectedIndex] || {}).text || 'The rider', n = nf75Ready().length, today = w.value === APP_TODAY, d = new Date(w.value + 'T00:00:00').toLocaleDateString('en-PH', {weekday: 'long', month: 'short', day: 'numeric'});
  const html = `<span class="av">${nf116Ini(name)}</span><span class="tx"><small>Ready to send</small><b>${nf76E(name.split(' ')[0])} takes ${n === 1 ? 'this order' : 'these ' + n + ' orders'} ${today ? 'today' : 'tomorrow'}</b><em>${nf76E(d)}</em></span><span class="ok">${nf117Ic(NF117_RI.ok, 22)}</span>`;
  if(s.dataset.k !== html){ s.dataset.k = html; s.innerHTML = html; s.classList.remove('pop'); void s.offsetWidth; s.classList.add('pop'); } }
try{ const _ws = nf116WhoSum; nf116WhoSum = function(){ _ws.apply(this, arguments); nf117Conf(); }; window.nf116WhoSum = nf116WhoSum; }catch(e){}
try{ const _b17 = nf75Board; nf75Board = function(){ const x = _b17.apply(this, arguments); nf117Ready(); return x; }; window.nf75Board = nf75Board; NF45_AFTER.push(nf117Ready); }catch(e){}

/* ---------- 6. Payments: confirming keeps your place and shows it done; every payment in its own page ---------- */
const NF117D = {}; // data-k -> {html, idx, label}
document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('#page-collections .nf79-cr .nf77-b.p'); if(!b) return; const row = b.closest('.nf79-cr'); if(!row || !row.dataset.k) return;
  const list = [...row.parentElement.querySelectorAll(':scope > .nf79-cr')]; const t = b.textContent.trim();
  NF117D[row.dataset.k] = {html: row.outerHTML, idx: list.indexOf(row), label: /check/i.test(t) ? 'Check cleared' : 'Received', at: Date.now()}; }, true);
function nf117DoneRows(){ const conf = document.querySelector('#page-collections.active #nf77Conf, #page-collections.active .nf77-conf'); if(!conf) return;
  Object.entries(NF117D).forEach(([k, d]) => { if(conf.querySelector(`[data-k="${CSS.escape(k)}"]`)) return; const tmp = document.createElement('div'); tmp.innerHTML = d.html; const row = tmp.firstElementChild; if(!row) return;
    row.classList.add('nf117-done'); row.classList.remove('why'); const ft = row.querySelector('.ft'); if(ft) ft.innerHTML = `<span class="nf117-dp"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>${d.label} · done</span><small class="when">Counted in your money. Nice work.</small>`; row.querySelectorAll('.nf79-why').forEach(x => x.remove());
    const rows = [...conf.querySelectorAll(':scope > .nf79-cr')]; const ref = rows[d.idx]; if(ref) ref.before(row); else if(rows.length) rows[rows.length - 1].after(row); else conf.appendChild(row); }); }
try{ const _rc17 = renderCollectionsPage; renderCollectionsPage = function(){ const y = window.scrollY, r = _rc17.apply(this, arguments);
    const fin = () => { try{ nf117DoneRows(); nf117ApLink(); if(NF117P.on) nf117ApPaint(); }catch(e){} if(Math.abs(window.scrollY - y) > 2) window.scrollTo({top: y, behavior: 'instant'}); };
    fin(); if(r && typeof r.then === 'function') r.then(fin, fin); return r; }; window.renderCollectionsPage = renderCollectionsPage; }catch(e){ console.warn('nf117 col', e); }
try{ NF45_AFTER.push(pg => { if(!document.querySelector('#page-collections.active')){ Object.keys(NF117D).forEach(k => delete NF117D[k]); NF117P.on = false; delete document.body.dataset.nf117ap; const v = document.getElementById('nf117Ap'); if(v) v.remove(); } else { nf117DoneRows(); nf117ApLink(); } }); }catch(e){}

// All payments page (inside Payments): search, period, status and method filters, grouped by month, 40 at a time, download
const NF117P = {on: false, q: '', per: 'month', st: 'all', m: 'all', n: 40};
function nf117ApLink(){ const conf = document.querySelector('#page-collections.active .nf77-conf'); if(!conf) return; conf.querySelectorAll('.nf110-apl').forEach(x => x.remove());
  if(!conf.querySelector('.nf117-apl')) conf.insertAdjacentHTML('beforeend', '<button type="button" class="nf117-apl" onclick="nf117ApOpen()"><span>See all payments received</span><small>Every payment, searchable, by month</small><b>›</b></button>'); }
nf110AllPays = function(){ nf117ApOpen(); }; window.nf110AllPays = nf110AllPays;
nf110AllPaysLink = function(){ nf117ApLink(); }; window.nf110AllPaysLink = nf110AllPaysLink;
function nf117ApOpen(){ NF117P.on = true; NF117P.n = 40; nf117ApPaint(); window.scrollTo({top: 0, behavior: 'instant'}); }
function nf117ApClose(){ NF117P.on = false; const pg = document.getElementById('page-collections'); if(pg) pg.classList.remove('nf117-apon'); delete document.body.dataset.nf117ap; const v = document.getElementById('nf117Ap'); if(v) v.remove(); window.scrollTo({top: 0, behavior: 'instant'}); }
function nf117M(m){ m = String(m || '').toLowerCase(); return /bank|transfer|instapay|pesonet/.test(m) ? 'bank_transfer' : /gcash/.test(m) ? 'gcash' : /maya/.test(m) ? 'maya' : /check|cheque/.test(m) ? 'check' : /card/.test(m) ? 'card' : m || 'other'; }
function nf117ApRows(){ let led = []; try{ led = colLedger().slice(); }catch(e){} const t = APP_TODAY, m0 = t.slice(0, 7), pm = typeof bkPrevMonth === 'function' ? bkPrevMonth(m0) : m0;
  const inPer = d => { d = String(d || ''); return NF117P.per === 'month' ? d.slice(0, 7) === m0 : NF117P.per === 'last' ? d.slice(0, 7) === pm : NF117P.per === '90' ? slDaysAgo(d) <= 90 : NF117P.per === 'year' ? d.slice(0, 4) === t.slice(0, 4) : true; };
  const st = x => x.pending ? 'to' : !x.counted ? 'no' : 'ok', q = NF117P.q.trim().toLowerCase();
  return led.filter(x => inPer(x.date) && (NF117P.st === 'all' || st(x) === NF117P.st) && (NF117P.m === 'all' || nf117M(x.method) === NF117P.m) && (!q || [x.po && x.po.buyerName, x.ref, x.po && x.po.poNumber, PAYMENT_METHOD_LABELS[x.method] || x.method, x.amount].join(' ').toLowerCase().includes(q)))
    .sort((a, b) => String(b.date).localeCompare(String(a.date))); }
function nf117ApPaint(){ const pg = document.getElementById('page-collections'); if(!pg) return; pg.classList.add('nf117-apon'); document.body.dataset.nf117ap = '1'; let v = document.getElementById('nf117Ap'); if(!v){ v = document.createElement('div'); v.id = 'nf117Ap'; v.className = 'nf117-ap'; pg.prepend(v); }
  const E = nf110E, P = nf110P, rows = nf117ApRows(), tot = rows.reduce((a, x) => a + (Number(x.amount) || 0), 0), to = rows.filter(x => x.pending), ok = rows.filter(x => !x.pending && x.counted);
  let all = []; try{ all = colLedger(); }catch(e){} const meths = [...new Set(all.map(x => nf117M(x.method)).filter(Boolean))];
  const chip = (k, val, lab) => `<button type="button" class="${NF117P[k] === val ? 'on' : ''}" onclick="NF117P.${k}='${val}'; NF117P.n=40; nf117ApPaint()">${lab}</button>`;
  const stP = x => x.pending ? ['y', 'To confirm'] : !x.counted ? ['r', 'Not received'] : ['g', '✓ Received'];
  const shown = rows.slice(0, NF117P.n), groups = []; shown.forEach(x => { const k = String(x.date).slice(0, 7); let g = groups[groups.length - 1]; if(!g || g.k !== k){ g = {k, list: []}; groups.push(g); } g.list.push(x); });
  const mLab = k => { const d = new Date(k + '-01T00:00:00'); return d.toLocaleDateString('en-PH', {month: 'long', year: 'numeric'}); };
  const mTot = k => rows.filter(x => String(x.date).slice(0, 7) === k);
  const active = document.activeElement && document.activeElement.id === 'nf117ApQ', caret = active ? document.activeElement.selectionStart : null;
  v.innerHTML = `<button type="button" class="nf117-apback" onclick="nf117ApClose()">‹ Back to Payments</button>
   <div class="hd"><div><h2>All payments received</h2><p>Every payment customers sent you, newest first. Tap one to see its order.</p></div><button type="button" class="nf82-btn s" onclick="nf117ApCsv()">Download for Excel</button></div>
   <div class="tl"><div class="t g"><small>Received</small><b>${P(ok.reduce((a, x) => a + (Number(x.amount) || 0), 0))}</b><span>${ok.length} payment${ok.length === 1 ? '' : 's'}</span></div><div class="t y"><small>To confirm</small><b>${P(to.reduce((a, x) => a + (Number(x.amount) || 0), 0))}</b><span>${to.length} waiting for you</span></div><div class="t"><small>All shown</small><b>${P(tot)}</b><span>${rows.length} payment${rows.length === 1 ? '' : 's'}</span></div></div>
   <div class="fl"><label class="q"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg><input id="nf117ApQ" type="search" placeholder="Search name, reference or order" value="${E(NF117P.q)}" oninput="NF117P.q=this.value; NF117P.n=40; nf117ApPaint()"></label>
     <div class="ch"><span>When</span>${chip('per', 'month', 'This month')}${chip('per', 'last', 'Last month')}${chip('per', '90', 'Last 3 months')}${chip('per', 'year', 'This year')}${chip('per', 'all', 'All time')}</div>
     <div class="ch"><span>Status</span>${chip('st', 'all', 'All')}${chip('st', 'to', 'To confirm')}${chip('st', 'ok', 'Received')}${chip('st', 'no', 'Not received')}</div>
     ${meths.length > 1 ? `<div class="ch"><span>Paid by</span>${chip('m', 'all', 'All')}${meths.map(m => chip('m', m, E({bank_transfer: 'Bank transfer', gcash: 'GCash', maya: 'Maya', check: 'Check', card: 'Card', cash: 'Cash'}[m] || PAYMENT_METHOD_LABELS[m] || m))).join('')}</div>` : ''}</div>
   ${groups.length ? groups.map(g => { const mt = mTot(g.k); return `<section class="mo"><div class="mh"><b>${E(mLab(g.k))}</b><span>${mt.length} payment${mt.length === 1 ? '' : 's'} · <strong>${P(mt.reduce((a, x) => a + (Number(x.amount) || 0), 0))}</strong></span></div>
     ${g.list.map(x => { const [c, t] = stP(x); return `<button type="button" class="r" onclick="openOrderDetailModal('${E(x.po.id)}', true)"><span class="d"><b>${E(String(Number(String(x.date).slice(8, 10))))}</b><small>${E(new Date(String(x.date).slice(0, 10) + 'T00:00:00').toLocaleDateString('en-PH', {weekday: 'short'}))}</small></span><span class="w"><b>${E(x.po.buyerName || 'Customer')}</b><small>${E(PAYMENT_METHOD_LABELS[x.method] || x.method || '')}${x.ref ? ' · ref ' + E(x.ref) : ''} · Order ${E(String(x.po.poNumber || '').replace(/^PO-\d{4}-/, ''))}</small></span><span class="e"><b>${P(x.amount)}</b><em class="p ${c}">${t}</em></span></button>`; }).join('')}</section>`; }).join('')
     : `<div class="none"><b>No payments match.</b><span>Try another period or clear the search.</span></div>`}
   ${rows.length > NF117P.n ? `<button type="button" class="more" onclick="NF117P.n+=40; nf117ApPaint()">Show ${Math.min(40, rows.length - NF117P.n)} more <small>(${rows.length - NF117P.n} left)</small></button>` : ''}`;
  if(active){ const i = document.getElementById('nf117ApQ'); if(i){ i.focus({preventScroll: true}); try{ i.setSelectionRange(caret, caret); }catch(e){} } } }
function nf117ApCsv(){ const rows = nf117ApRows(), q = s => '"' + String(s == null ? '' : s).replace(/"/g, '""') + '"';
  const csv = [['Date', 'Customer', 'Order', 'Paid by', 'Reference', 'Amount', 'Status']].concat(rows.map(x => [x.date, x.po.buyerName, x.po.poNumber, PAYMENT_METHOD_LABELS[x.method] || x.method, x.ref || '', x.amount, x.pending ? 'To confirm' : !x.counted ? 'Not received' : 'Received'])).map(r => r.map(q).join(',')).join('\n');
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['﻿' + csv], {type: 'text/csv'})); a.download = 'payments-received.csv'; document.body.appendChild(a); a.click(); a.remove(); }

/* ---------- 7. Grow: your QR, big and ready (share / copy / save / show / print), like a messaging app's "my QR" ---------- */
const NF117G = {msg: ''};
function nf117GrowLink(){ try{ return nf100StoreLink('qr') || nf100StoreLink('share') || ''; }catch(e){ return ''; } }
function nf117Shop(){ try{ return (myBusiness && myBusiness.name) || nf22Shop().name || 'Your shop'; }catch(e){ return 'Your shop'; } }
function nf117Grow(){ try{ const sec = document.querySelector('#view-app .app-page.active .nf113-grow section.link'); if(!sec) return; const sh = sec.querySelector('.nf101-sh'); if(sh) sh.querySelectorAll('.r1, .r2').forEach(x => x.remove());
    if(sec.querySelector('.nf117-qr')){ nf117QrFill(); return; } const link = nf117GrowLink(); if(!link) return; sec.classList.add('nf117-link'); const name = nf117Shop();
    sec.insertAdjacentHTML('beforeend', `<aside class="nf117-qr"><div class="card"><div class="who"><span class="av">${nf116Ini(name)}</span><span><b>${nf111E(name)}</b><small>Scan to see prices and order</small></span></div>
      <div class="code"><img id="nf117QrImg" alt="QR code for your order link" width="230" height="230"></div><small class="url">${nf111E(link.replace(/^https?:\/\//, '').replace(/\?.*$/, ''))}</small></div>
      <div class="acts"><button type="button" class="a p" onclick="nf117QrShare()">${nf117Ic('<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4"/>', 19)}Share QR</button>
        <button type="button" class="a" onclick="nf117QrCopy()">${nf117Ic('<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/>', 19)}Copy QR</button>
        <button type="button" class="a" onclick="nf117QrSave()">${nf117Ic('<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>', 19)}Save image</button></div>
      <div class="acts2"><button type="button" onclick="nf117QrShow()">${nf117Ic('<path d="M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2"/>', 18)}Show to a customer</button><button type="button" onclick="nf98Kit()">${nf117Ic('<path d="M6 9V2h12v7M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/>', 18)}Print poster</button></div>
      <p class="st" id="nf117QrSt" role="status"></p></aside>`);
    nf117QrFill(); setTimeout(nf117QrFill, 0); setTimeout(nf117QrFill, 400); }catch(e){ console.warn('nf117 grow', e); } }
function nf117QrFill(){ const im = document.getElementById('nf117QrImg'); if(!im || (im.getAttribute('src') || '').startsWith('data:')) return; const link = nf117GrowLink(); if(!link){ setTimeout(nf117QrFill, 700); return; }
  if(NF117G.src && NF117G.link === link){ im.src = NF117G.src; return; } if(NF117G.busy) return; NF117G.busy = true;
  setTimeout(() => { NF117G.busy = false; }, 4000);
  qrDataUrl(link, 8).then(src => { NF117G.src = src; NF117G.link = link; NF117G.busy = false; const i = document.getElementById('nf117QrImg'); if(i) i.src = src; }).catch(() => { NF117G.busy = false; if((NF117G.tries = (NF117G.tries || 0) + 1) < 12) setTimeout(nf117QrFill, 800); }); }
function nf117QrSay(t){ const s = document.getElementById('nf117QrSt'); if(!s) return; s.innerHTML = `<span>✓</span>${t}`; s.classList.remove('on'); void s.offsetWidth; s.classList.add('on'); clearTimeout(s._t); s._t = setTimeout(() => s.classList.remove('on'), 4000); }
async function nf117QrBlob(){ return nf102QrBlob(nf117GrowLink()); }
async function nf117QrShare(){ const link = nf117GrowLink(), text = `Order from ${nf117Shop()} anytime: ${link}`;
  try{ const b = await nf117QrBlob(), f = new File([b], 'order-qr.png', {type: 'image/png'}); if(navigator.canShare && navigator.canShare({files: [f]})){ await navigator.share({files: [f], text}); nf117QrSay('Shared'); return; } }catch(e){ if(e && e.name === 'AbortError') return; }
  try{ if(navigator.share){ await navigator.share({text, url: link}); nf117QrSay('Shared'); return; } }catch(e){ if(e && e.name === 'AbortError') return; }
  nf117QrCopy(); }
async function nf117QrCopy(){ try{ const b = await nf117QrBlob(); await navigator.clipboard.write([new ClipboardItem({'image/png': b})]); nf117QrSay('QR copied. Paste it in Messenger, Viber, WhatsApp or an email.'); return; }catch(e){}
  try{ await navigator.clipboard.writeText(nf117GrowLink()); nf117QrSay('Your phone can\'t copy pictures, so the link was copied instead.'); }catch(e){ nf117QrSave(); } }
async function nf117QrSave(){ try{ const b = await nf117QrBlob(), a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'order-qr-' + nf117Shop().toLowerCase().replace(/[^a-z0-9]+/g, '-') + '.png'; document.body.appendChild(a); a.click(); a.remove(); nf117QrSay('Saved to your downloads or photos.'); }catch(e){ showToast('Could not save the picture. Try Copy QR.', 'warn'); } }
function nf117QrShow(){ const im = document.getElementById('nf117QrImg'); const ov = document.createElement('div'); ov.className = 'nf117-qrov'; ov.innerHTML = `<div class="in"><b>${nf111E(nf117Shop())}</b><span>Scan with your camera to see prices and order</span><img src="${im ? im.src : ''}" alt="QR code"><button type="button">Done</button></div>`;
  ov.addEventListener('click', e => { if(e.target === ov || e.target.tagName === 'BUTTON') ov.remove(); }); document.body.appendChild(ov); }
try{ NF45_AFTER.push(nf117Grow); (window.NF_TIDY = window.NF_TIDY || []).push(() => { if(document.querySelector('#view-app .app-page.active .nf113-grow')) nf117Grow(); }); }catch(e){}

/* ---------- 8. Pricing: even plan heads, clear upgrade reasons, bold "everything in" ribbon, beta receipt, built-in demo ---------- */
function nf117Pricing(){ try{ const v = document.getElementById('view-pricing'); if(!v || !v.dataset.nf116) return;
  v.querySelectorAll('.r72-save').forEach(s => { const m = s.textContent.match(/₱[\d,]+/); if(m) s.textContent = `Save ${m[0]}/month in beta`; });
  const free = [...v.querySelectorAll('.nf26-pl')].find(c => !c.classList.contains('pro') && !c.classList.contains('biz') && /Free/.test((c.querySelector('h3') || {}).textContent || ''));
  if(free){ free.classList.add('nf117-free'); const ph = free.querySelector('.p3-ph'); if(ph && !ph.querySelector('.nf117-fnote')) ph.insertAdjacentHTML('beforeend', '<small class="nf26-pl-alt nf117-fnote">No card. Yours to keep.</small>'); }
  v.querySelectorAll('p.nf106-miss').forEach(p => { if(p.dataset.nf117) return; p.dataset.nf117 = '1'; const b = p.querySelector('b'), lab = b ? b.textContent.replace(/,\s*$/, '') : ''; if(b) b.remove();
    const txt = p.textContent.trim().replace(/^[,\s]+/, ''); p.innerHTML = `<span class="ic"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 9v4M12 17h.01"/><path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/></svg></span><span class="t"><b>${lab}</b>${txt.charAt(0).toUpperCase() + txt.slice(1)}</span>`; });
  v.querySelectorAll('li.p3-all').forEach(li => { if(li.dataset.nf117) return; li.dataset.nf117 = '1'; const t = li.textContent.trim(); li.innerHTML = `<span class="ri"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m12 2 10 5-10 5L2 7z"/><path d="m2 12 10 5 10-5M2 17l10 5 10-5"/></svg></span><b>${t}</b><em>plus:</em>`; });
  nf117PlanEven();
  v.querySelectorAll('.p2-nx-cta .tm').forEach(x => x.remove());
  const fr = v.querySelector('.p3-ph-frame'); if(fr && !fr.dataset.nf117){ fr.dataset.nf117 = '1'; fr.classList.add('nf117-mock'); fr.innerHTML = nf117Mock(); }
  const calc = v.querySelector('.p4-calc'); if(calc && !v.querySelector('.p5-rcpt')){ const d = document.createElement('div'); d.innerHTML = nf117Receipt(); calc.replaceWith(d.firstElementChild); }
}catch(e){ console.warn('nf117 pricing', e); } }
function nf117PlanEven(){ const heads = [...document.querySelectorAll('#view-pricing .nf26-pl .p3-ph')]; if(heads.length < 2) return; heads.forEach(h => h.style.minHeight = '');
  if(innerWidth < 900) return; const mx = Math.max(...heads.map(h => h.getBoundingClientRect().height)); heads.forEach(h => h.style.minHeight = mx + 'px'); }
window.addEventListener('resize', () => { try{ nf117PlanEven(); }catch(e){} });
function nf117Mock(){ const ck = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>';
  return `<div class="mk"><div class="bar"><i></i><i></i><i></i><span>Dela Cruz Pet Supplies · sample shop</span></div>
    <div class="bd"><div class="hi"><b>Good morning!</b><span>Here's your shop today</span></div>
      <div class="tiles"><div class="t g"><small>Sales today</small><b>₱5,380</b><em>▲ 6% vs last week</em></div><div class="t y"><small>Owed to you</small><b>₱29,416</b><em>3 people late</em></div><div class="t r"><small>Running low</small><b>3 items</b><em>Order by Friday</em></div></div>
      <div class="todo"><b>Do these first</b><div class="i done"><span class="c">${ck}</span>Count the cash drawer<em>Done</em></div><div class="i"><span class="c"></span>Remind JM Pet Shop · ₱12,240<em class="go">Remind</em></div><div class="i"><span class="c"></span>Send 1 order to Mark<em class="go">Send</em></div></div></div></div>`; }
function nf117Receipt(){ const rows = [['Orders, utang and payment reminders', '₱0'], ['Books, profit and summaries for your bookkeeper', '₱0'], ['Payroll, checks, returns and credits', '₱0'], ['Delivery routes, drivers and branches', '₱0'], ['Online store and price announcements', '₱0']];
  return `<section class="p5-rcpt"><div class="p2-nx-wrap"><div class="l"><span class="p2-nx-tag">YOUR BETA RECEIPT</span><h2>Everything Nifti does.<br><span>₱0 on your receipt.</span></h2>
      <p>Every Business feature is on for you while Nifti is in beta. No card, no payment step, nothing to cancel.</p>
      <div class="sv"><div><small>Business plan, after beta</small><b>₱2,990<em>/month</em></b></div><div class="eq">→</div><div class="y"><small>You save during beta</small><b>₱35,880<em>/year</em></b></div></div></div>
    <div class="rc"><div class="paper"><div class="rh"><b>NIFTI</b><span>Official receipt · Beta</span></div><div class="ln">${rows.map(([a, b]) => `<div class="r"><span>${a}</span><b>${b}</b></div>`).join('')}</div>
      <div class="sub"><span>Business plan, regular</span><s>₱2,990</s></div><div class="sub"><span>Beta discount</span><b class="g">− ₱2,990</b></div>
      <div class="tot"><span>You pay this month</span><b>₱0.00</b></div><div class="stamp">PAID<br><small>BY BETA</small></div><div class="ft">Thank you for building with us</div></div></div></div></section>`; }
try{ const _p17 = nf116Pricing; nf116Pricing = function(){ const r = _p17.apply(this, arguments); nf117Pricing(); return r; }; window.nf116Pricing = nf116Pricing;
  [1300, 3000, 5200].forEach(t => setTimeout(nf117Pricing, t)); const _nv17 = navigate; navigate = function(p){ const r = _nv17.apply(this, arguments); if(p === 'pricing'){ setTimeout(nf117Pricing, 200); setTimeout(nf117Pricing, 700); } return r; }; window.navigate = navigate; }catch(e){}

/* ---------- 9. Google Sheet / register import: forgiving by default ----------
   - numbers are read from whatever is typed: "2 pcs", "P150", "₱150.00 each", "1,250" all work
   - a line with no price takes the price from Stock Levels when the item is there (only skipped if Nifti can't find one)
   - item names match your Stock list no matter the capitals, spaces or dashes, so stock goes down
   - more column names are understood (particulars, SRP, pieces, total sales ...)
   - fixing a price or Qty on a line already brought in never adds it twice: a line without a receipt no. is known by
     its date, item and how many times that item appears that day (same rule as the server, register-sync v5) */
Object.assign(NF108_KEYS, {item: /item|product|name|description|particular|sku|produkto|paninda/i, qty: /qty|quantity|count|pcs|pieces|units?\b|dami|ilan/i, price: /unit\s*price|price|presyo|srp|selling|each/i, amount: /total|amount|gross|net sales|sales|halaga|subtotal/i, pay: /payment|tender|method|paid|bayad|mode/i});
nf108Num = function(v){ if(typeof v === 'number') return isFinite(v) ? v : 0; let s = String(v == null ? '' : v).replace(/,/g, '').trim(); if(!s) return 0; const neg = /^\(.*\)$/.test(s) || /^-/.test(s.replace(/^[₱P\s]+/i, ''));
  const m = s.match(/\d+(\.\d+)?/); if(!m) return 0; const n = parseFloat(m[0]); return neg ? -n : n; }; window.nf108Num = nf108Num;
function nf117Norm(s){ return String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, ''); }
function nf117StockIx(){ const m = {}; (typeof inventoryData !== 'undefined' ? inventoryData : []).forEach(i => { const k = nf117Norm(i.name); if(k) m[k] = i; }); return m; }
nf108Sales = function(){ const M = NF108R.map || {}, rows = NF108R.rows || [], get = (r, k) => M[k] != null ? r[M[k]] : '';
  const dayFirst = M.date != null && nf116DayFirst(rows.map(r => get(r, 'date'))), tom = addDaysIso(APP_TODAY, 1), seen = {}, out = {}, ix = nf117StockIx();
  let skipped = 0, returns = 0, filled = 0; const unknown = new Set();
  rows.forEach(r => { let item = String(get(r, 'item') || '').trim(); if(!item || /^(total|subtotal|grand total)/i.test(item)) return;
    const st = ix[nf117Norm(item)]; if(st) item = st.name; else if(Object.keys(ix).length) unknown.add(item);
    const qRaw = String(get(r, 'qty') == null ? '' : get(r, 'qty')).trim(), qty = qRaw === '' ? 1 : nf108Num(qRaw), amt = nf108Num(get(r, 'amount'));
    let price = nf108Num(get(r, 'price')) || (amt && qty ? Math.abs(amt / qty) : 0); if(!(price > 0) && st && Number(st.sellPrice) > 0){ price = Number(st.sellPrice); filled++; }
    const date = nf116Date(get(r, 'date'), dayFirst) || APP_TODAY;
    if(qty < 0){ returns++; return; } if(!(price > 0) || qty === 0 || date > tom){ skipped++; return; }
    let rc = String(get(r, 'receipt') || '').trim(); if(!rc){ const base = 'L' + nf116Hash([date, nf117Norm(item)].join('|')); seen[base] = (seen[base] || 0) + 1; rc = base + '-' + seen[base]; }
    const key = date + '|' + rc, pay = String(get(r, 'pay') || 'Cash').trim();
    const s = out[key] = out[key] || {date, receipt: rc, pay, lines: []}; s.lines.push({product: item, qty, unitPrice: Math.round(price * 100) / 100}); });
  NF115S.skipped = skipped; NF115S.returns = returns; NF115S.unknown = [...unknown]; NF115S.dayFirst = dayFirst; NF115S.filled = filled; return Object.values(out); };
window.nf108Sales = nf108Sales;
try{ const _cb17 = nf110CheckBody; nf110CheckBody = function(){ const v = _cb17.apply(this, arguments); if(v && v.b && NF115S.filled && v.b.indexOf('nf117-fill') < 0){ const n = NF115S.filled;
      v.b = v.b.replace(/(<div class="nf116-notes">)/, `$1<p class="nf117-fill">${n} line${n === 1 ? ' had' : 's had'} no price, so Nifti used the price from your Stock list.</p>`);
      if(v.b.indexOf('nf117-fill') < 0) v.b = v.b.replace(/(<details class="nf110-cols")/, `<div class="nf116-notes"><p class="nf117-fill">${n} line${n === 1 ? ' had' : 's had'} no price, so Nifti used the price from your Stock list.</p></div>$1`); }
    if(v && v.b) v.b = v.b.replace(/no price yet, Qty 0, or a date after tomorrow/, 'no price anywhere, Qty 0, or a date after tomorrow'); return v; }; window.nf110CheckBody = nf110CheckBody; }catch(e){}
// friendlier sheet guide: fewer "don'ts"
try{ const _sg17 = nf114SheetGuide; nf114SheetGuide = function(){ let h = _sg17.apply(this, arguments);
    h = h.replace(/<div class="no"><b>Not this<\/b>[\s\S]*?<\/div><\/div>/, '<div class="no ok2"><b>Also fine</b><p>✓ <code>2 pcs</code> or <code>P180</code></p><p>✓ <code>₱180.00</code></p><p>✓ A blank price, if the item is in your Stock list</p><p>✓ Small letters or capitals</p></div></div>')
      .replace(/<p class="h"><b>Never delete or change a line Nifti already added.<\/b>[^<]*<\/p>/, '<p class="h"><b>Made a typo?</b> Fix it in the sheet. Nifti never adds the same line twice. If the sale was already brought in, fix it in Walk-in Sales too.</p>')
      .replace('A line with no price yet is skipped until you finish it.', 'A line with no price uses the price in your Stock list.');
    return h; }; window.nf114SheetGuide = nf114SheetGuide; }catch(e){}
