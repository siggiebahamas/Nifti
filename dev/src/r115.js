/* ===== Round 115 ===== */

/* ---------- 1. Landing: real image sizes so nothing scales or jumps ---------- */
const NF115_DIM = {stock: [708, 533], owed: [708, 432], books: [708, 560], routes: [390, 560], buying: [390, 560], store: [390, 560]};
function nf115LandDims(){ try{ document.querySelectorAll('#mkShow .nf113-shot img').forEach(i => { const k = (i.getAttribute('src').match(/landing\/(\w+)\./) || [])[1], d = NF115_DIM[k]; if(d){ i.width = d[0]; i.height = d[1]; i.loading = 'eager'; } }); }catch(e){} }
try{ [800, 2200, 4200].forEach(t => setTimeout(nf115LandDims, t)); }catch(e){}

/* ---------- 2. Pricing: its own centred hero, rich plan cards, light "Try it first" at the bottom ---------- */
const NF115_FI = [[/everything in/i, '<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 13l9 5 9-5"/>'], [/route|driver/i, '<rect x="2" y="7" width="12" height="9" rx="1"/><path d="M14 10h4l3 3v3h-7"/><circle cx="6" cy="18" r="2"/><circle cx="17" cy="18" r="2"/>'], [/branch/i, '<path d="M4 21V8l8-5 8 5v13"/><path d="M9 21v-6h6v6"/>'],
  [/spending|overpay|cap/i, '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/>'], [/limit|pays-late/i, '<path d="M4 18a8 8 0 1 1 16 0"/><path d="M12 18l4-5"/>'], [/history|supplier record/i, '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'], [/setup|verified|priority/i, '<path d="M12 2l2.4 2.2 3.2-.4.9 3.1 2.8 1.6-1.2 3 1.2 3-2.8 1.6-.9 3.1-3.2-.4L12 22l-2.4-2.2-3.2.4-.9-3.1-2.8-1.6 1.2-3-1.2-3 2.8-1.6.9-3.1 3.2.4z"/><path d="M9 12l2 2 4-4"/>'],
  [/payroll|check/i, '<rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3 10h18M7 15h4"/>'], [/credit|return/i, '<path d="M9 14L4 9l5-5"/><path d="M4 9h11a5 5 0 0 1 0 10h-3"/>'], [/announce/i, '<path d="M3 11v2a1 1 0 0 0 1 1h3l6 4V6L7 10H4a1 1 0 0 0-1 1z"/><path d="M17 9a4 4 0 0 1 0 6"/>'], [/promo|result|reorder/i, '<path d="M12 3l1.8 4.6L18 9l-4.2 1.4L12 15l-1.8-4.6L6 9l4.2-1.4z"/><path d="M19 15l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z"/>'],
  [/book|profit|summar/i, '<path d="M4 19V9M10 19V5M16 19v-7M22 19H2"/>'], [/load your items/i, '<path d="M21 8l-9-5-9 5v8l9 5 9-5z"/><path d="M3 8l9 5 9-5M12 13v8"/>'], [/order/i, '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 8h6M9 12h6M9 16h4"/>'], [/owes|utang/i, '<circle cx="12" cy="12" r="9"/><path d="M9 7h4a3 3 0 0 1 0 6H9V7zM9 13v4M7 10h8"/>'],
  [/qr|gcash|bank/i, '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3M21 14v7h-7"/>'], [/message|stock|expense/i, '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>'], [/store|facebook|post/i, '<path d="M3 9l1.5-5h15L21 9"/><path d="M4 9v11h16V9"/><path d="M3 9a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0"/>'], [/people/i, '<circle cx="9" cy="8" r="3.5"/><path d="M2 20a7 7 0 0 1 14 0"/><circle cx="17" cy="9" r="2.5"/><path d="M17 14a5 5 0 0 1 5 5"/>'], [/download/i, '<path d="M12 3v12M7 10l5 5 5-5M5 21h14"/>']];
function nf115Pricing(){ try{
  const v = document.getElementById('view-pricing'); if(!v || !v.dataset.nf114 || v.dataset.nf115) return; v.dataset.nf115 = '1'; v.classList.add('p2-r115');
  const hero = v.querySelector('.p2-hero'), chk = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.2 4.2L19 7"/></svg>';
  if(hero) hero.innerHTML = `<div class="p2-nx-wrap p3-h">
    <span class="p3-badge"><i></i>Beta: every plan is free right now</span>
    <h1 class="p3-h1">Everything Nifti does.<br><span>Pay <u>₱0</u> during beta.</span></h1>
    <p class="p3-sub">Pick the plan that fits your shop. You won't be charged, and you choose again before the beta ends.</p>
    <div class="p3-strip">
      <div class="pc"><span class="pi f">${nf115PlanIc('free')}</span><div><b>Free</b><small>Forever</small></div><strong>₱0</strong></div>
      <div class="pc on"><span class="pi p">${nf115PlanIc('pro')}</span><div><b>Pro</b><small><s>₱990/mo</s></small></div><strong>₱0</strong></div>
      <div class="pc"><span class="pi b">${nf115PlanIc('business')}</span><div><b>Business</b><small><s>₱2,990/mo</s></small></div><strong>₱0</strong></div>
    </div>
    <div class="p3-cta"><a class="p2-nx-btn p" onclick="navigate('login'); try{ nf20ToSignup(); }catch(e){}">Start free now<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a><a class="p2-nx-btn o" onclick="startDemoOrder()">Try the demo first</a></div>
    <p class="p3-trust"><span>${chk}No card needed</span><span>${chk}Your records stay yours</span><span>${chk}Change plans any time</span></p></div>`;
  // plan cards: coloured header band with the price, an icon for every feature
  v.querySelectorAll('.nf26-pl').forEach(pl => { if(pl.querySelector('.p3-ph')) return; const k = ['free', 'pro', 'business'].find(c => pl.classList.contains(c)) || 'free';
    const ph = document.createElement('div'); ph.className = 'p3-ph ' + k; ['.nf26-pl-flag', 'h3', '.r72-was', '.nf26-pl-p', '.nf26-pl-alt'].forEach(s => { const e = pl.querySelector(':scope > ' + s); if(e) ph.appendChild(e); }); pl.insertBefore(ph, pl.firstChild);
    pl.querySelectorAll('li').forEach(li => { const t = li.textContent, ic = (NF115_FI.find(([re]) => re.test(t)) || [0, '<path d="M5 12.5l4.2 4.2L19 7"/>'])[1], old = li.querySelector('svg'); const s = document.createElement('span'); s.className = 'p3-fi ' + k; s.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${ic}</svg>`; if(old) old.replaceWith(s); else li.prepend(s); if(/everything in|The Fundamentals/i.test(t)) li.classList.add('p3-all'); }); });
  // remove the feature table and the quick answers; move "Try it first" to the bottom, lighter, with a sharp phone screen
  v.querySelectorAll('.m2-sec, .f6-faq').forEach(e => e.remove());
  const demo = v.querySelector('.p2-nx-demo'), foot = v.querySelector('footer'); if(demo && foot){ foot.parentNode.insertBefore(demo, foot); demo.classList.add('p3-demo'); const dr = demo.querySelector('.dr'); if(dr) dr.innerHTML = `<div class="p3-ph-frame"><img src="./landing/home.webp?v=115" alt="Nifti on a phone: sales this month, cash to count, who owes you, supplier bills" width="390" height="540" decoding="async"></div>`; const ul = demo.querySelector('ul'); if(ul && !ul.dataset.r115){ ul.dataset.r115 = '1'; ul.innerHTML = ['A sample pet supply shop, already set up', 'Tap anything: orders, utang, stock, deliveries, books', 'Nothing is saved or sent. Leave any time.'].map(t => `<li><span>${chk}</span>${t}</li>`).join(''); } }
}catch(e){ console.warn('nf115 pricing', e); } }
function nf115PlanIc(k){ const P = {free: '<path d="M4 11l8-6 8 6v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z"/>', pro: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>', business: '<rect x="2" y="7" width="12" height="9" rx="1"/><path d="M14 10h4l3 3v3h-7"/><circle cx="6" cy="18" r="2"/><circle cx="17" cy="18" r="2"/>'}; return `<svg viewBox="0 0 24 24" aria-hidden="true">${P[k]}</svg>`; }
try{ [900, 2400, 4500].forEach(t => setTimeout(nf115Pricing, t)); const _nv15 = navigate; navigate = function(p){ const r = _nv15.apply(this, arguments); if(p === 'pricing') setTimeout(nf115Pricing, 80); return r; }; window.navigate = navigate; }catch(e){}

/* ---------- 3. Grow Your Shop: real QR poster + real store screen, centred page ---------- */
try{ const _g15 = nf113GrowHtml; nf113GrowHtml = function(){ const h = _g15.apply(this, arguments); const a = h.indexOf('<div class="hero'), b = h.indexOf('<section class="link">'); if(a < 0 || b < 0) return h;
  let shop = 'Your shop'; try{ shop = nf98gShopName(); }catch(e){}
  return h.slice(0, a) + `<div class="hero nf115-gh"><div class="tx"><b class="nf115-kick">GROW YOUR SHOP</b><h1>More orders from people who already know you.</h1><p>Your customers can order any time from your link or a QR poster at the counter. You get the orders in Delivery Orders.</p>
      <ol class="steps"><li><b>1</b>Send your link</li><li><b>2</b>Put up the poster</li><li><b>3</b>Invite a shop</li></ol></div>
    <div class="vis" aria-hidden="true"><div class="ph"><img src="./landing/store.webp?v=115" alt="" width="260" height="373"></div>
      <div class="poster"><div class="pt">Order from</div><div class="pn">${nf113E(shop)}</div><img class="qr" id="nf115GrowQr" alt="" width="132" height="132"><div class="ps">Scan to see prices and order</div></div></div></div>` + h.slice(b); }; window.nf113GrowHtml = nf113GrowHtml; }catch(e){ console.warn('nf115 grow', e); }
function nf115GrowQr(){ const im = document.getElementById('nf115GrowQr'); if(!im || im.dataset.ok) return; let link = ''; try{ link = nf100StoreLink('poster'); }catch(e){} if(!link) return; im.dataset.ok = '1'; try{ qrDataUrl(link, 6).then(u => { im.src = u; }).catch(() => {}); }catch(e){} }
try{ NF45_AFTER.push(() => setTimeout(nf115GrowQr, 60)); const _gp15 = nf113GrowPaint; nf113GrowPaint = function(){ const r = _gp15.apply(this, arguments); setTimeout(nf115GrowQr, 60); return r; }; window.nf113GrowPaint = nf113GrowPaint; }catch(e){}

/* ---------- 4. Google Sheet safeguards (client) ---------- */
// the wrong kinds of links people paste, caught before anything is read
function nf115SheetLinkProblem(u){ u = String(u || '').trim();
  if(!u) return 'Paste the link of your Google Sheet first.';
  if(/drive\.google\.com\/file\//i.test(u) || /rtpof=true/i.test(u) || /\.xlsx?(\?|$)/i.test(u)) return 'This link is the Excel file, not a Google Sheet. Open it in Google Sheets, tap File → Save as Google Sheets, then share and copy the link of the new sheet.';
  if(/\/spreadsheets\/d\/e\//i.test(u) || /pubhtml/i.test(u)) return 'This is a "Publish to web" link. Use the Share button instead: Share → Anyone with the link → Viewer → Copy link.';
  if(/docs\.google\.com\/(document|presentation|forms)\//i.test(u)) return 'This is a Google Doc, Slides or Form link. Paste the link of the Google Sheet (it has "spreadsheets" in it).';
  if(!/docs\.google\.com\/spreadsheets\/d\/[\w-]{20,}/i.test(u)) return 'That is not a Google Sheet link. Open your sheet, tap Share, then Copy link, and paste it here.';
  return ''; }
try{ const _sl15 = nf109SheetLink; nf109SheetLink = async function(){ const u = ((document.getElementById('nf109GsU') || {}).value || '').trim(), p = nf115SheetLinkProblem(u);
    if(p){ showToast(p, 'warn'); const i = document.getElementById('nf109GsU'); if(i){ i.classList.add('nf115-bad'); i.focus(); setTimeout(() => i.classList.remove('nf115-bad'), 2500); } return; }
    return _sl15.apply(this, arguments); }; window.nf109SheetLink = nf109SheetLink; }catch(e){}
// rows still being typed (no price yet, or Qty 0) and dates in the future are left out, and the person is told
try{ const _s15 = nf108Sales; nf108Sales = function(){ const all = _s15.apply(this, arguments) || [], tom = addDaysIso(APP_TODAY, 1); let skipped = 0;
    const out = all.map(s => { const lines = (s.lines || []).filter(l => { const ok = Number(l.unitPrice) > 0 && Number(l.qty) !== 0; if(!ok) skipped++; return ok; }); return Object.assign({}, s, {lines}); })
      .filter(s => { if(!s.lines.length) return false; if(s.date && s.date > tom){ skipped += s.lines.length; return false; } return true; });
    NF115S.skipped = skipped; return out; }; window.nf108Sales = nf108Sales; }catch(e){ console.warn('nf115 sales', e); }
const NF115S = {skipped: 0};
try{ const _rb15 = nf110RegBody; nf110RegBody = function(){ const v = _rb15.apply(this, arguments); if(v && v.b && NF115S.skipped && /nf108|preview|review/i.test(v.b) && NF110R.view !== 'sheet') v.b = v.b.replace(/(<div class="nf110-reg[^"]*">)/, `$1<p class="nf115-skip">${NF115S.skipped} line${NF115S.skipped === 1 ? ' is' : 's are'} left out: no price yet, Qty 0, or a date in the future. Fix ${NF115S.skipped === 1 ? 'it' : 'them'} in the sheet and Nifti adds ${NF115S.skipped === 1 ? 'it' : 'them'} next time.</p>`); return v; }; window.nf110RegBody = nf110RegBody; }catch(e){}

/* ---------- 5. Accountant reports: green / black / red so they read at a glance ---------- */
function nf115ColorBooks(){ try{ const k = NF113H.view, rep = document.querySelector('.nf114-rep'); if(!k || !rep) return;
  const num = t => { const s = String(t || '').replace(/[₱,\s]/g, ''); const n = parseFloat(s.replace(/^[−-]/, '')); return isNaN(n) ? null : (/^[−-]/.test(s) ? -n : n); };
  const paint = (td, c) => { if(td && td.textContent.trim()) td.classList.add('nf115-' + c); };
  const rows = [...rep.querySelectorAll('.nf114-t tbody tr')];
  if(k === 'pnl'){ rows.forEach(tr => { const [a, b] = tr.cells; if(!b) return; const lab = a.textContent.trim(), v = num(b.textContent);
      if(/^(Counter sales|Sales to customers|Sales|Other income)$/.test(lab)) paint(b, 'g'); else if(/profit/i.test(lab)) paint(b, v < 0 ? 'r' : 'g'); else if(/^−/.test(b.textContent.trim())) paint(b, 'r'); });
    const f = rep.querySelector('.nf114-t tfoot td:last-child'); if(f) paint(f, num(f.textContent) < 0 ? 'r' : 'g'); }
  if(k === 'bs'){ let sec = ''; rows.forEach(tr => { const [a, b] = tr.cells; if(tr.classList.contains('grp')){ sec = /have/i.test(a.textContent) ? 'g' : /owe/i.test(a.textContent) ? 'r' : 'k'; return; } if(!b) return; const v = num(b.textContent);
      if(sec === 'k'){ if(v < 0) paint(b, 'r'); } else paint(b, v < 0 ? (sec === 'g' ? 'r' : 'g') : sec); }); }
  if(k === 'cash'){ rep.querySelectorAll('.nf114-t').forEach((t, ti) => { [...t.querySelectorAll('tbody tr')].forEach(tr => { const c = tr.cells;
      if(ti === 0){ const lab = c[0].textContent; if(/Money in/.test(lab)) paint(c[1], 'g'); if(/Money out/.test(lab)) paint(c[1], 'r'); }
      else { paint(c[1], 'g'); paint(c[2], 'r'); } }); }); const f = rep.querySelector('.nf114-t tfoot td:last-child'); if(f) paint(f, num(f.textContent) < 0 ? 'r' : 'k'); }
  if(k === 'journal' || k === 'tb'){ rows.forEach(tr => { const c = tr.cells; if(tr.classList.contains('grp')) return; paint(c[1], 'g'); paint(c[2], 'r'); if(c[3]){ const v = num(c[3].textContent); if(v < 0) paint(c[3], 'r'); } });
    const f = rep.querySelector('.nf114-t tfoot td:last-child'); if(f && /Balanced/.test(f.textContent)) paint(f, 'g'); else if(f && /Off by/.test(f.textContent)) paint(f, 'r');
    if(!rep.querySelector('.nf115-leg')){ const t = rep.querySelector('.nf114-tw'); if(t) t.insertAdjacentHTML('beforebegin', '<p class="nf115-leg"><span class="g">Debits in green</span><span class="r">Credits in red</span></p>'); } }
  if(!rep.querySelector('.nf115-key') && k !== 'journal' && k !== 'tb'){ const t = rep.querySelector('.nf114-tw'); if(t) t.insertAdjacentHTML('beforebegin', '<p class="nf115-leg nf115-key"><span class="g">Money in, what you have, profit</span><span class="r">Money out, what you owe, loss</span></p>'); }
}catch(e){ console.warn('nf115 books colour', e); } }
try{ const _p15 = nf111Paint; nf111Paint = function(){ const r = _p15.apply(this, arguments); nf115ColorBooks(); return r; }; window.nf111Paint = nf111Paint; NF45_AFTER.push(nf115ColorBooks); }catch(e){}

/* ---------- 6. Shipping routes: orders ready to go out as yellow-tape labels (Send it / Details) ---------- */
function nf115Labels(){ let ready = []; try{ ready = nf75Ready(); }catch(e){} if(!ready.length) return '';
  const P = v => (typeof nf76P === 'function' ? nf76P(v) : '₱' + Math.round(v).toLocaleString('en-PH')), E = nf76E;
  return `<div class="nf115-labels">${ready.map(po => { const tot = typeof poTotal === 'function' ? poTotal(po) : 0, items = po.lineItems || [], b = (buyersData || []).find(x => x.id === po.buyerId) || {}, where = po.deliveryAddress || b.location || '';
    return `<article class="nf115-lb"><header><div><small>TO · #${E(String(po.poNumber || '').replace(/^PO-\d{4}-/, ''))}</small><b>${E(po.buyerName || 'Customer')}</b></div><strong>${P(tot)}</strong></header>
      <ul>${items.slice(0, 4).map(l => `<li><b>${E(String(l.qty))}${l.unit ? ' ' + E(String(l.unit) + (Number(l.qty) !== 1 && !/s$/i.test(l.unit) ? 's' : '')) : ''}</b><span>${E(l.product)}</span></li>`).join('')}${items.length > 4 ? `<li class="more">+${items.length - 4} more item${items.length - 4 === 1 ? '' : 's'}</li>` : ''}</ul>
      ${where ? `<a class="wh" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(where)}" target="_blank" rel="noopener">📍 ${E(where)}</a>` : '<span class="wh none">No address yet: add it in Details</span>'}
      <footer><button type="button" class="send" onclick="nf115SendOne('${E(po.id)}')">Send it</button><button type="button" class="det" onclick="openOrderDetailModal('${E(po.id)}', true)">Details</button></footer></article>`; }).join('')}</div>`; }
async function nf115SendOne(id){ try{ const po = nf75Ready().find(p => p.id === id); if(!po){ showToast('This order is already on a run.', 'info'); return; }
    const rider = (document.getElementById('nf76Rider') || {}).value, when = (document.getElementById('nf76When') || {}).value || APP_TODAY; if(!rider){ showToast('Pick a rider first (below the labels).', 'warn'); return; }
    if(await nf75AddStops(when, rider, [nf75StopFromPO(po)])){ const n = (nf75Team().find(m => m.id === rider) || {}).name || 'the rider'; showToast(`${po.buyerName} sent to ${String(n).split(' ')[0]} for ${when === APP_TODAY ? 'today' : 'tomorrow'}.`, 'success'); renderRoutesPage(); }
  }catch(e){ console.warn('nf115 send', e); showToast('Could not send it. Try again.', 'error'); } }
function nf115ReadySwap(){ try{ const box = document.querySelector('#page-routes.active .nf76-ready'); if(!box || box.querySelector('.nf115-labels')) return; const t = box.querySelector('.nf95-rt-tbl, .list'); const h = nf115Labels(); if(!t || !h) return; t.outerHTML = h;
    const n = nf75Ready().length, go = box.querySelector('.go .btn-primary'); if(go){ go.textContent = `Send all ${n}`; go.style.setProperty("display", n < 2 ? "none" : "", n < 2 ? "important" : ""); }
    const g = box.querySelector('.go'); if(g && !g.querySelector('.nf115-hint')) g.insertAdjacentHTML('afterbegin', '<span class="nf115-hint">Who takes them, and when</span>'); }catch(e){ console.warn('nf115 ready', e); } }
try{ const _b15 = nf75Board; nf75Board = function(){ const r = _b15.apply(this, arguments); nf115ReadySwap(); return r; }; window.nf75Board = nf75Board; NF45_AFTER.push(nf115ReadySwap); }catch(e){}
