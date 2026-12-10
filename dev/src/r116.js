/* ===== Round 116 ===== */

/* ---------- 1. Pricing: beta timeline instead of a repeat of the plans; a live "what slips through" calculator ---------- */
const NF116C = {cash: 150, stock: 1500, utang: 2000};
function nf116CalcPaint(){ const box = document.getElementById('nf116Calc'); if(!box) return; const P = n => '₱' + Math.round(n).toLocaleString('en-PH');
  const m = NF116C.cash * 26 + NF116C.stock * 4.3 + NF116C.utang, y = m * 12;
  const set = (k, v) => { const e = box.querySelector(`[data-o="${k}"]`); if(e) e.textContent = v; };
  set('cash', P(NF116C.cash)); set('cashm', P(NF116C.cash * 26) + ' a month'); set('stock', P(NF116C.stock)); set('stockm', P(NF116C.stock * 4.3) + ' a month'); set('utang', P(NF116C.utang)); set('utangm', P(NF116C.utang) + ' a month');
  set('m', P(m)); set('y', P(y)); }
function nf116Calc(){ const row = (k, ic, t, sub, max, step, fix) => `<div class="c-row"><span class="c-ic">${ic}</span><div class="c-main"><div class="c-top"><b>${t}</b><strong data-o="${k}"></strong></div>
    <input type="range" min="0" max="${max}" step="${step}" value="${NF116C[k]}" aria-label="${t}" oninput="NF116C['${k}']=+this.value; nf116CalcPaint()"><div class="c-bot"><span>${sub}</span><em data-o="${k}m"></em></div><p class="c-fix">${fix}</p></div></div>`;
  const svg = p => `<svg viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
  return `<section class="p4-calc"><div class="p2-nx-wrap"><div class="p4-head"><span class="p2-nx-tag">YOUR SHOP, YOUR NUMBERS</span><h2>What slips through <span>every month?</span></h2><p>Move the sliders to match your shop. This is your own math, not a promise.</p></div>
    <div class="p4-grid" id="nf116Calc"><div class="c-rows">
      ${row('cash', svg('<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="3"/>'), 'Cash short at closing, per day', 'Most days the drawer is a little off', 1000, 10, 'Nifti counts the drawer with you every night and shows who was on shift when it was short.')}
      ${row('stock', svg('<path d="M21 8l-9-5-9 5v8l9 5 9-5z"/><path d="M3 8l9 5 9-5M12 13v8"/>'), 'Sales lost because an item ran out, per week', 'Customers who walked away empty-handed', 10000, 100, 'Nifti warns you days before an item runs out, with how many to order.')}
      ${row('utang', svg('<circle cx="12" cy="12" r="9"/><path d="M9 7h4a3 3 0 0 1 0 6H9V7zM9 13v4M7 10h8"/>'), 'Utang that never gets paid, per month', 'Forgotten, or too awkward to ask for', 20000, 100, 'Nifti keeps every utang and sends a polite reminder with your pay link on the due date.')}
    </div><div class="c-total"><small>Slipping through right now</small><b data-o="m"></b><span>a month</span><div class="c-year"><em data-o="y"></em> a year</div>
      <a class="p2-nx-btn p" onclick="navigate('login'); try{ nf20ToSignup(); }catch(e){}">Stop the leaks, free<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a><p>Free while Nifti is in beta.</p></div></div></div></section>`; }
function nf116Pricing(){ try{ const v = document.getElementById('view-pricing'); if(!v || !v.dataset.nf115 || v.dataset.nf116) return; v.dataset.nf116 = '1';
  const strip = v.querySelector('.p3-strip'); const chk = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.2 4.2L19 7"/></svg>';
  if(strip) strip.outerHTML = `<div class="p4-tl"><div class="st on"><span class="dot">1</span><b>Today</b><p>Sign up in 2 minutes. Every feature is on. ₱0, no card.</p></div><i class="ln"></i>
    <div class="st"><span class="dot">2</span><b>While in beta</b><p>Run your shop on Nifti every day. Your records are backed up every week.</p></div><i class="ln"></i>
    <div class="st"><span class="dot">3</span><b>Before the beta ends</b><p>We tell you first. Pick a plan or stay on Free. Your records stay either way.</p></div></div>`;
  const sub = v.querySelector('.p3-sub'); if(sub) sub.textContent = 'How the beta works. No surprises later.';
  const roi = v.querySelector('.f6-roi'); if(roi){ const holder = roi.closest('section') && roi.closest('section') !== v.querySelector('.p2-pick') ? roi.closest('section') : roi; const wrap = document.createElement('div'); wrap.innerHTML = nf116Calc(); holder.replaceWith(wrap.firstElementChild); nf116CalcPaint(); }
}catch(e){ console.warn('nf116 pricing', e); } }
try{ [1100, 2700, 4800].forEach(t => setTimeout(nf116Pricing, t)); const _nv16 = navigate; navigate = function(p){ const r = _nv16.apply(this, arguments); if(p === 'pricing') setTimeout(nf116Pricing, 160); return r; }; window.navigate = navigate; }catch(e){}

/* ---------- 2. "Send QR + message" now copies the link and message (no image download), with a copied state on the button ---------- */
function nf116Decorate(root){ (root || document).querySelectorAll('.nf102-both:not([data-nf116])').forEach(b => { b.dataset.nf116 = '1';
    const t = b.querySelector('b'), s = b.querySelector('small'); if(t) t.textContent = 'Copy link + message'; if(s) s.textContent = 'Then paste it in any chat or group.';
    b.insertAdjacentHTML('beforeend', '<span class="nf116-st"><i>Tap to copy</i></span>'); });
  (root || document).querySelectorAll('button[onclick*="nf102ShareBoth"]:not(.nf102-both):not([data-nf116])').forEach(b => { b.dataset.nf116 = '1'; b.childNodes.forEach(n => { if(n.nodeType === 3 && /Send QR/.test(n.textContent)) n.textContent = 'Copy link + message'; }); }); }
nf102ShareBoth = async function(link, msg){ link = link || ''; msg = String(msg || link); if(link && msg.indexOf(link) < 0) msg += '\n' + link;
  const btn = (window.event && window.event.currentTarget && window.event.currentTarget.tagName === 'BUTTON') ? window.event.currentTarget : (document.activeElement && document.activeElement.tagName === 'BUTTON' ? document.activeElement : null);
  let ok = false; try{ await navigator.clipboard.writeText(msg); ok = true; }catch(e){ try{ const ta = document.createElement('textarea'); ta.value = msg; ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.appendChild(ta); ta.select(); ok = document.execCommand('copy'); ta.remove(); }catch(er){} }
  if(!ok){ showToast('Copy did not work here. Press and hold the message to copy it.', 'warn'); return; }
  if(btn){ nf116Decorate(btn.parentNode); btn.classList.add('nf116-done'); const st = btn.querySelector('.nf116-st'); if(st) st.innerHTML = '<i>✓ Link and message copied</i>'; else if(!btn.dataset.lab){ btn.dataset.lab = btn.innerHTML; btn.innerHTML = '✓ Link and message copied'; }
    clearTimeout(btn._t16); btn._t16 = setTimeout(() => { btn.classList.remove('nf116-done'); const s2 = btn.querySelector('.nf116-st'); if(s2) s2.innerHTML = '<i>Tap to copy</i>'; else if(btn.dataset.lab){ btn.innerHTML = btn.dataset.lab; delete btn.dataset.lab; } }, 3500); }
  showToast('Copied. Paste it in Viber, Messenger or any chat.', 'success'); };
window.nf102ShareBoth = nf102ShareBoth;
try{ NF45_AFTER.push(() => nf116Decorate()); document.addEventListener('click', () => setTimeout(() => nf116Decorate(), 120), true); }catch(e){}

/* ---------- 3. Google Sheet / register import: one rulebook shared with the server ---------- */
// - rows with no receipt no. get a key from what is on the row (not the row number), so inserting or deleting
//   rows never adds a sale twice, and the app and the server always agree
// - a date column written day-first (13/05/2026) is read day-first for the whole column
// - returns (negative Qty), lines with no price yet, Qty 0 and future dates are left out and counted
function nf116Hash(s){ let h = 5381; s = String(s); for(let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return (h >>> 0).toString(36); }
function nf116DayFirst(vals){ return vals.some(v => { const m = String(v || '').trim().match(/^(\d{1,2})[-/.](\d{1,2})[-/.]\d{2,4}/); return m && +m[1] > 12 && +m[2] <= 12; }); }
function nf116Date(v, dayFirst){ const s = String(v == null ? '' : v).trim(); const m = s.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{2,4})/);
  if(m && dayFirst){ const y = m[3].length === 2 ? '20' + m[3] : m[3]; return `${y}-${String(m[2]).padStart(2, '0')}-${String(m[1]).padStart(2, '0')}`; }
  return nf108Date(v); }
nf108Sales = function(){ const M = NF108R.map || {}, rows = NF108R.rows || [], get = (r, k) => M[k] != null ? r[M[k]] : '';
  const dayFirst = M.date != null && nf116DayFirst(rows.map(r => get(r, 'date'))), tom = addDaysIso(APP_TODAY, 1), seen = {}, out = {};
  let skipped = 0, returns = 0; const inv = new Set((typeof inventoryData !== 'undefined' ? inventoryData : []).map(i => String(i.name || '').trim().toLowerCase())), unknown = new Set();
  rows.forEach(r => { const item = String(get(r, 'item') || '').trim(); if(!item || /^(total|subtotal|grand total)/i.test(item)) return;
    const qRaw = String(get(r, 'qty') == null ? '' : get(r, 'qty')).trim(), qty = qRaw === '' ? 1 : nf108Num(qRaw), amt = nf108Num(get(r, 'amount')), price = nf108Num(get(r, 'price')) || (amt && qty ? amt / qty : 0);
    const date = nf116Date(get(r, 'date'), dayFirst) || APP_TODAY;
    if(qty < 0){ returns++; return; } if(!(price > 0) || qty === 0 || date > tom){ skipped++; return; }
    let rc = String(get(r, 'receipt') || '').trim(); if(!rc){ const base = 'L' + nf116Hash([date, item.toLowerCase(), qty, Math.round(price * 100)].join('|')); seen[base] = (seen[base] || 0) + 1; rc = base + '-' + seen[base]; }
    const key = date + '|' + rc, pay = String(get(r, 'pay') || 'Cash').trim();
    const s = out[key] = out[key] || {date, receipt: rc, pay, lines: []}; s.lines.push({product: item, qty, unitPrice: Math.round(price * 100) / 100});
    if(inv.size && !inv.has(item.toLowerCase())) unknown.add(item); });
  NF115S.skipped = skipped; NF115S.returns = returns; NF115S.unknown = [...unknown]; NF115S.dayFirst = dayFirst; return Object.values(out); };
window.nf108Sales = nf108Sales;
try{ const _cb16 = nf110CheckBody; nf110CheckBody = function(){ const v = _cb16.apply(this, arguments); if(!v || !v.b) return v;
    v.b = v.b.replace(/<b>L[0-9a-z]+-\d+<\/b>/g, '<b>Sale</b>');
    const n = NF115S.skipped || 0, notes = [];
    if(n) notes.push(`${n} line${n === 1 ? ' is' : 's are'} left out: no price yet, Qty 0, or a date after tomorrow. Fix ${n === 1 ? 'it' : 'them'} in the sheet and Nifti adds ${n === 1 ? 'it' : 'them'} next time.`);
    if(NF115S.returns) notes.push(`${NF115S.returns} return${NF115S.returns === 1 ? '' : 's'} (a minus Qty) left out. Record returns in Returns so stock and money stay right.`);
    if(NF115S.dayFirst) notes.push('Dates here are written day first (like 13/05/2026). Nifti reads them that way.');
    if(notes.length && v.b.indexOf('nf116-notes') < 0) v.b = v.b.replace(/(<details class="nf110-cols")/, `<div class="nf116-notes">${notes.map(t => `<p>${t}</p>`).join('')}</div>$1`);
    return v; }; window.nf110CheckBody = nf110CheckBody; }catch(e){}

/* ---------- 4. Accountant reports: summary tiles, previous-period column, one number format ---------- */
// "This month" and "This year" are compared with the SAME days before (Nov 1-10 vs Dec 1-10), never a full month against a few days
function nf116PrevRange(){ const p = NF113H.per, m0 = APP_TODAY.slice(0, 7), day = Number(APP_TODAY.slice(8, 10)), pad = n => String(n).padStart(2, '0');
  if(p === 'year'){ const y = Number(APP_TODAY.slice(0, 4)) - 1, to = y + APP_TODAY.slice(4); return {from: y + '-01-01', to: to.endsWith('02-29') ? y + '-02-28' : to, part: true}; }
  if(p === 'lastmonth'){ const r = lgRange('month', bkPrevMonth(bkPrevMonth(m0)) + '-01'); return r; }
  const pm = bkPrevMonth(m0), full = lgRange('month', pm + '-01'), last = Number(full.to.slice(8, 10)); return {from: pm + '-01', to: pm + '-' + pad(Math.min(day, last)), label: full.label, part: true}; }
function nf116Short(r){ const mo = d => ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][Number(String(d).slice(5, 7)) - 1];
  if(NF113H.per === 'year') return r.part ? `${mo(r.from)} 1 – ${mo(r.to)} ${Number(r.to.slice(8, 10))}, ${r.from.slice(0, 4)}` : r.from.slice(0, 4);
  return r.part ? `${mo(r.from)} 1–${Number(String(r.to).slice(8, 10))}` : `${mo(r.from)} ${String(r.from).slice(0, 4)}`; }
function nf116Cur(){ const r = nf114Range(); if(NF113H.per === 'lastmonth') return r; const to = APP_TODAY < r.to ? APP_TODAY : r.to; return {from: r.from, to, label: r.label, part: to !== r.to}; }
function nf116M(v){ v = Math.round(Number(v) || 0); return v === 0 ? nf111P(0) : (v < 0 ? '− ' : '') + nf111P(Math.abs(v)); }
function nf116Out(v){ v = Math.round(Number(v) || 0); return v === 0 ? nf111P(0) : '− ' + nf111P(Math.abs(v)); }
function nf116Chg(now, was, goodUp, vs){ vs = vs || 'before'; const d = Math.round(now - was); if(!was && !now) return '<small class="c">No change</small>';
  if(Math.abs(d) < 1) return '<small class="c">Same as before</small>'; const up = d > 0, good = goodUp ? up : !up;
  return `<small class="c ${good ? 'up' : 'dn'}">${up ? '▲' : '▼'} ${nf111P(Math.abs(d))} vs ${vs}</small>`; }
function nf116Tile(lab, val, cls, sub){ return `<div class="nf116-t ${cls || ''}"><span class="l">${lab}</span><b>${val}</b>${sub || ''}</div>`; }
function nf116Pnl(){ const r = nf116Cur(), pr = nf116PrevRange(), a = lgPnlFor(r.from, r.to, ''), b = lgPnlFor(pr.from, pr.to, ''), E = nf111E, vs = nf116Short(pr);
  const codes = [...new Set(Object.keys(a.opex).concat(Object.keys(b.opex)))].sort((x, y) => (a.opex[y] || 0) - (a.opex[x] || 0));
  const row = (lab, x, y, fmt, cls) => ({c: [lab, fmt(x), fmt(y)], cls: cls || ''});
  const rows = [row('Counter sales', a.counter, b.counter, nf116M), row('Sales to customers', a.orders, b.orders, nf116M), row('Credits and returns', a.credits, b.credits, nf116Out),
    row('<b>Sales</b>', a.revenue, b.revenue, v => `<b>${nf116M(v)}</b>`, 'sub'), row('Cost of what you sold', a.cogs, b.cogs, nf116Out), row('<b>Profit before expenses</b>', a.gross, b.gross, v => `<b>${nf116M(v)}</b>`, 'sub')];
  codes.forEach(c => rows.push(row(E(lgAcct(c).name), a.opex[c] || 0, b.opex[c] || 0, nf116Out)));
  if(a.other || b.other) rows.push(row('Other income', a.other, b.other, nf116M));
  const mg = x => x.revenue ? Math.round(x.gross / x.revenue * 100) : null, ma = mg(a), mb = mg(b);
  const tiles = `<div class="nf116-tiles">${nf116Tile('Sales', nf116M(a.revenue), 'g', nf116Chg(a.revenue, b.revenue, true, vs))}${nf116Tile('Profit before expenses', nf116M(a.gross), a.gross < 0 ? 'r' : 'g', `<small class="c">${ma == null ? 'No sales yet' : ma + '% of sales' + (mb == null ? '' : ` (was ${mb}%)`)}</small>`)}${nf116Tile('Expenses', nf116M(a.opexTot), 'r', nf116Chg(a.opexTot, b.opexTot, false, vs))}${nf116Tile('Net profit', nf116M(a.net), a.net < 0 ? 'r' : 'g', nf116Chg(a.net, b.net, true, vs))}</div>`;
  return tiles + nf114Tbl(['Line', E(nf116Short(r)), E(nf116Short(pr))], rows, ['Net profit', nf116M(a.net), nf116M(b.net)]) +
    `<p class="nf114-note">Sales minus every cost recorded from ${E(nf113Day(r.from))} to ${E(nf113Day(r.to))}. The last column is ${r.part ? 'the same days of the ' + (NF113H.per === 'year' ? 'year' : 'month') + ' before' : 'the ' + (NF113H.per === 'year' ? 'year' : 'month') + ' before'}, so the comparison is fair.${a.other ? ` Money Overview takes the ${nf111P(a.other)} of extra cash found off expenses (${nf111P(a.opexTot - a.other)}); here it is Other income. Net profit is the same on both.` : ''}</p>`; }
function nf116Fmt(h){ return String(h).replace(/(>|\s)[−–-]\s?₱/g, '$1− ₱').replace(/− ₱0(?![\d,.])/g, '₱0'); }
try{ const _bb16 = nf114BooksBody; nf114BooksBody = function(k){ if(k === 'pnl'){ try{ return nf116Pnl(); }catch(e){ console.warn('nf116 pnl', e); } }
    let h = _bb16.apply(this, arguments), t = '';
    try{ const P = nf116M, r = nf114Range();
      if(k === 'bs'){ const s = lgSums(null, APP_TODAY); let A = 0, L = 0, Q = 0; Object.keys(s).forEach(c => { const ty = lgAcct(c).type, v = lgBal(s, c); if(ty === 'asset') A += v; else if(ty === 'liability') L += v; else if(ty === 'equity') Q += v; });
        const pf = lgTotalOf(s, 'income') - lgTotalOf(s, 'expense'), ok = Math.abs(A - L - Q - pf) < 1;
        t = nf116Tile('What you have', P(A), 'g') + nf116Tile('What you owe', P(L), 'r') + nf116Tile("Owner's share", P(Q + pf), Q + pf < 0 ? 'r' : 'k') + nf116Tile('Check', ok ? '✓ Balanced' : 'Off by ' + nf111P(Math.abs(A - L - Q - pf)), ok ? 'g' : 'r', '<small class="c">Have = owe + owner\'s share</small>'); }
      if(k === 'cash'){ const CA = ['1000', '1010', '1020'], em = lgEntryMap(), all = lgSums(null, addDaysIso(r.from, -1)), st = CA.reduce((a, c) => a + lgBal(all, c), 0); let i = 0, o = 0;
        LG.lines.forEach(l => { const e = em[l.eid]; if(CA.includes(l.a) && e && e.date >= r.from && e.date <= r.to){ i += Number(l.d) || 0; o += Number(l.c) || 0; } });
        t = nf116Tile('At the start', P(st), 'k') + nf116Tile('Money in', P(i), 'g') + nf116Tile('Money out', P(o), 'r') + nf116Tile('At the end', P(st + i - o), st + i - o < 0 ? 'r' : 'k', `<small class="c ${i - o >= 0 ? 'up' : 'dn'}">${i - o >= 0 ? '▲ ' : '▼ '}${nf111P(Math.abs(i - o))} this period</small>`); }
      if(k === 'tb' || k === 'journal'){ const s = lgSums(r.from, r.to, ''); let d = 0, c = 0; Object.values(s).forEach(x => { d += x.d; c += x.c; }); const ok = Math.abs(d - c) < 1, em = lgEntryMap(), n = Object.values(em).filter(e => e.date >= r.from && e.date <= r.to).length;
        t = (k === 'journal' ? nf116Tile('Entries', String(n), 'k') : '') + nf116Tile('Debits', P(d), 'g') + nf116Tile('Credits', P(c), 'r') + nf116Tile('Check', ok ? '✓ Balanced' : 'Off by ' + nf111P(Math.abs(d - c)), ok ? 'g' : 'r', '<small class="c">Debits = credits</small>'); }
    }catch(e){ console.warn('nf116 tiles', e); }
    return (t ? `<div class="nf116-tiles">${t}</div>` : '') + nf116Fmt(h); }; window.nf114BooksBody = nf114BooksBody; }catch(e){ console.warn('nf116 books', e); }
// colour the previous-period column the same way as this period
try{ const _cb15 = nf115ColorBooks; nf115ColorBooks = function(){ _cb15.apply(this, arguments); try{ if(NF113H.view !== 'pnl') return; const rep = document.querySelector('.nf114-rep'); if(!rep) return;
    rep.querySelectorAll('.nf114-t tbody tr, .nf114-t tfoot tr').forEach(tr => { const [a, b, c] = tr.cells; if(!c) return; const lab = a.textContent.trim(), t = c.textContent.trim(), neg = /^−/.test(t) && t !== '₱0';
      [b, c].forEach(td => { const s = td.textContent.trim(); td.classList.remove('nf115-g', 'nf115-r', 'nf115-k'); const n = /^−/.test(s);
        if(s === '₱0') td.classList.add('nf115-k'); else if(/profit/i.test(lab)) td.classList.add(n ? 'nf115-r' : 'nf115-g'); else if(/^(Counter sales|Sales to customers|Sales|Other income)$/.test(lab)) td.classList.add(n ? 'nf115-r' : 'nf115-g'); else if(n) td.classList.add('nf115-r'); }); });
    rep.querySelectorAll('.nf114-t td').forEach(td => { if(td.textContent.trim() === '₱0'){ td.classList.remove('nf115-g', 'nf115-r'); td.classList.add('nf115-k'); } });
  }catch(e){} }; window.nf115ColorBooks = nf115ColorBooks; }catch(e){}
try{ NF45_AFTER.push(nf115ColorBooks); }catch(e){}

/* ---------- 5. Shipping routes: ready header + rider/day chips (the selects stay, hidden, so sending works unchanged) ---------- */
function nf116Ini(n){ return String(n || '?').replace(/\s*\(You\)/, '').split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0]).join('').toUpperCase(); }
function nf116Pick(kind, val){ const sel = document.getElementById(kind === 'r' ? 'nf76Rider' : 'nf76When'); if(!sel) return; sel.value = val; sel.dispatchEvent(new Event('change', {bubbles: true}));
  document.querySelectorAll(`.nf116-who [data-k="${kind}"]`).forEach(b => b.classList.toggle('on', b.dataset.v === val)); nf116WhoSum(); }
function nf116WhoSum(){ const s = document.getElementById('nf116Sum'), r = document.getElementById('nf76Rider'), w = document.getElementById('nf76When'); if(!s || !r || !w) return;
  const n = nf75Ready().length, who = ((r.options[r.selectedIndex] || {}).text || 'The rider').split(' ')[0], when = w.value === APP_TODAY ? 'today' : 'tomorrow';
  s.innerHTML = `<b>${nf76E(who)}</b> takes ${n === 1 ? 'this order' : 'these ' + n + ' orders'} <b>${when}</b>.`; }
function nf116Ready(){ try{ const box = document.querySelector('#page-routes.active .nf76-ready'); if(!box || box.querySelector('.nf116-rh')) return;
  const ready = nf75Ready(); if(!ready.length) return; const P = v => (typeof nf76P === 'function' ? nf76P(v) : '₱' + Math.round(v).toLocaleString('en-PH')), E = nf76E;
  const tot = ready.reduce((a, p) => a + (typeof poTotal === 'function' ? poTotal(p) : 0), 0), items = ready.reduce((a, p) => a + (p.lineItems || []).reduce((b, l) => b + (Number(l.qty) || 0), 0), 0), stops = new Set(ready.map(p => p.buyerId || p.buyerName)).size, n = ready.length;
  const top = box.querySelector('.top'); if(top) top.outerHTML = `<div class="nf116-rh"><div class="num"><b>${n}</b><span>order${n === 1 ? '' : 's'}</span></div><div class="tx"><h3>Ready to go out</h3><p>Check the labels, pick who takes them, then send.</p></div>
    <div class="chips"><span class="c1"><b>${P(tot)}</b> of goods</span><span class="c2"><b>${items}</b> item${items === 1 ? '' : 's'}</span><span class="c3"><b>${stops}</b> stop${stops === 1 ? '' : 's'}</span></div></div>`;
  const g = box.querySelector('.go'), r = document.getElementById('nf76Rider'), w = document.getElementById('nf76When'); if(!g || !r || !w || g.querySelector('.nf116-who')) return;
  const team = typeof nf75Team === 'function' ? nf75Team() : [], role = id => { const m = team.find(x => x.id === id) || {}; return (m.roles || [])[0] || m.role || ''; };
  const day = iso => { const d = new Date(iso + 'T00:00:00'); return d.toLocaleDateString('en-PH', {weekday: 'short', month: 'short', day: 'numeric'}); };
  const rid = [...r.options].map(o => `<button type="button" data-k="r" data-v="${E(o.value)}" class="rc ${o.value === r.value ? 'on' : ''}" onclick="nf116Pick('r', this.dataset.v)"><i>${E(nf116Ini(o.text))}</i><span><b>${E(o.text)}</b>${role(o.value) ? `<small>${E(role(o.value))}</small>` : ''}</span></button>`).join('');
  const dys = [...w.options].map(o => `<button type="button" data-k="w" data-v="${E(o.value)}" class="dc ${o.value === w.value ? 'on' : ''}" onclick="nf116Pick('w', this.dataset.v)"><b>${E(o.text)}</b><small>${E(day(o.value))}</small></button>`).join('');
  g.classList.add('nf116-go'); const h = g.querySelector('.nf115-hint'); if(h) h.remove();
  g.insertAdjacentHTML('afterbegin', `<div class="nf116-who"><h4>Who takes them, and when</h4><div class="row"><span class="lab">Rider</span><div class="opts">${rid}</div></div><div class="row"><span class="lab">When</span><div class="opts">${dys}</div></div><p class="sum" id="nf116Sum"></p></div>`);
  nf116WhoSum(); }catch(e){ console.warn('nf116 ready', e); } }
try{ const _b16 = nf75Board; nf75Board = function(){ const x = _b16.apply(this, arguments); nf116Ready(); return x; }; window.nf75Board = nf75Board; NF45_AFTER.push(nf116Ready); }catch(e){}

/* ---------- 6. Order popup: no jitter on open, "Needed / Done" pills, a friendly nudge instead of the black ring ---------- */
// (a) Hold the popup invisible until its content stops changing (the timeline, avatar and "more" pane are added in the
//     first ~250 ms), then fade it in once. Max 450 ms, so it can never stay hidden.
function nf116Hold(){ const m = document.getElementById('orderDetailModal'); if(!m) return; clearTimeout(m._nf116q); clearTimeout(m._nf116max); if(m._nf116mo) m._nf116mo.disconnect();
  m.classList.add('nf116-hold'); m.classList.remove('nf116-in');
  const done = () => { if(m._nf116mo) m._nf116mo.disconnect(); clearTimeout(m._nf116q); clearTimeout(m._nf116max); requestAnimationFrame(() => { m.classList.remove('nf116-hold'); m.classList.add('nf116-in'); }); };
  const quiet = () => { clearTimeout(m._nf116q); m._nf116q = setTimeout(done, 90); };
  m._nf116mo = new MutationObserver(ms => { if(ms.some(x => x.target !== m)) quiet(); }); m._nf116mo.observe(m, {subtree: true, childList: true, attributes: true, attributeFilter: ['class', 'style']});
  m._nf116max = setTimeout(done, 450); quiet(); }
try{ const _od16 = openOrderDetailModal; openOrderDetailModal = function(){ const m = document.getElementById('orderDetailModal'), wasOpen = m && getComputedStyle(m).display !== 'none' && !m.classList.contains('nf116-hold') && m.classList.contains('nf116-in');
    if(!wasOpen) nf116Hold(); return _od16.apply(this, arguments); }; window.openOrderDetailModal = openOrderDetailModal; }catch(e){ console.warn('nf116 hold', e); }
document.addEventListener('click', e => { const m = document.getElementById('orderDetailModal'); if(m && e.target.closest && e.target.closest('#orderDetailModal .close, #orderDetailModal [data-dismiss], #orderDetailModal .nf-x, #orderDetailModal .modal-close')) m.classList.remove('nf116-in'); }, true);
// (b) Required steps carry a small pill: yellow "Needed" until done, green "Done" after
try{ nffLabel = function(t){ if(!t.label) return ''; let pill = ''; if(t.req){ let ok = false; try{ const o = getPO(NFF.id); ok = !!(o && nffTaskOk(o, t)); }catch(e){} pill = `<em class="nf116-rq${ok ? ' ok' : ''}" data-rq="${nffE(t.id)}">${ok ? '✓ Done' : 'Needed'}</em>`; }
    return `<div class="nff-lbl"><span>${nffE(t.label)}</span>${t.opt ? '<small>Optional</small>' : pill}</div>`; }; window.nffLabel = nffLabel; }catch(e){}
function nf116Prog(){ try{ const body = document.getElementById('nffBody'), o = getPO(NFF.id); if(!body || !o) return; const sp = nffSpec(o, NFF.sell), req = (sp.tasks || []).filter(t => t.req); 
    req.forEach(t => { const ok = nffTaskOk(o, t), el = body.querySelector(`.nf116-rq[data-rq="${t.id}"]`); if(el){ el.classList.toggle('ok', ok); el.textContent = ok ? '✓ Done' : 'Needed'; } });
    const btn = document.querySelector('#orderDetailModal .nff-btn1'); let pr = document.getElementById('nf116Prog');
    if(!btn || req.length < 1){ if(pr) pr.remove(); return; } const left = req.filter(t => !nffTaskOk(o, t)).length;
    const html = `<span class="dots">${req.map(t => `<i class="${nffTaskOk(o, t) ? 'ok' : ''}"></i>`).join('')}</span><span class="tx">${left ? `<b>${left} more</b> to fill, then you're done` : '<b>All set.</b> Tap the green button.'}</span>`;
    if(!pr){ btn.insertAdjacentHTML('beforebegin', `<div id="nf116Prog" class="nf116-prog"></div>`); pr = document.getElementById('nf116Prog'); } pr.innerHTML = html; pr.classList.toggle('ok', !left); }catch(e){} }
try{ const _nr16 = nffRender; nffRender = function(){ const r = _nr16.apply(this, arguments); nf116Prog(); return r; }; window.nffRender = nffRender; }catch(e){}
document.addEventListener('input', e => { if(e.target.closest && e.target.closest('#orderDetailModal #nffBody')) setTimeout(nf116Prog, 0); }, true);
document.addEventListener('change', e => { if(e.target.closest && e.target.closest('#orderDetailModal #nffBody')) setTimeout(nf116Prog, 0); }, true);
// (c) Tapping the locked button: no black ring, no shake. The step that needs you glows yellow and a small bubble says what to do.
try{ nffFlagMissing = function(){ const o = getPO(NFF.id); if(!o) return; const sp = nffSpec(o, NFF.sell), m = nffMissing(o, sp)[0]; if(!m) return;
    const el = document.querySelector(`#nffBody [data-t="${m.type === 'sign' ? 'sig' : m.type === 'count' ? 'count' : m.id}"]`); if(!el) return;
    el.scrollIntoView({behavior: 'smooth', block: 'center'}); document.querySelectorAll('#nffBody .nf116-bub').forEach(b => b.remove());
    el.classList.remove('nf116-nudge'); void el.offsetWidth; el.classList.add('nf116-nudge');
    el.insertAdjacentHTML('afterbegin', `<div class="nf116-bub" role="status">${nffE(nffNeedText(o, m))}</div>`);
    const b = el.querySelector('.nf116-bub'); setTimeout(() => { if(b) b.classList.add('out'); }, 2600); setTimeout(() => { if(b) b.remove(); el.classList.remove('nf116-nudge'); }, 3100);
    const f = el.querySelector('input:not([type=file])'); if(f && window.innerWidth > 760) setTimeout(() => f.focus({preventScroll: true}), 300);
    const lk = document.querySelector('#orderDetailModal .nff-btn1.lock'); if(lk){ lk.classList.remove('nf116-boop'); void lk.offsetWidth; lk.classList.add('nf116-boop'); } }; window.nffFlagMissing = nffFlagMissing; }catch(e){}
