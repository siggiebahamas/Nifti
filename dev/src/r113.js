/* ================= Round 113 ================= */
const nf113E = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const nf113P = n => (Number(n) < -0.5 ? '−' : '') + '₱' + Math.round(Math.abs(Number(n) || 0)).toLocaleString('en-PH');
const nf113Ic = (p, s) => `<svg viewBox="0 0 24 24" width="${s || 20}" height="${s || 20}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;

/* ---------- 1. Home · Who owes you: the coloured Late / Due soon / Not due columns open right here ----------
   The three summary tiles (total, shop utang, delivery orders) are gone. Tapping a column header shows everyone in that
   column underneath, with Show more for long lists. No popup, so the picture stays in view. */
const NF113W = {open: new Set(), all: new Set()};
const NF113B = ['late', 'soon', 'later'];
function nf113WhoPaint(){
  const w = document.querySelector('#mhHome .nf86-who'); if(!w) return;
  w.querySelectorAll('.cols .col').forEach((c, i) => { const k = NF113B[i]; if(!k) return; const on = NF113W.open.has(k), h = c.querySelector('.ch');
    if(h){ h.setAttribute('aria-expanded', String(on)); const em = h.querySelector('em'); if(em){ const t = em.textContent.replace(/\s*[›▾▴]\s*$/, ''); const want = t + (on ? ' ▴' : ' ▾'); if(em.textContent !== want) em.textContent = want; } }
    let box = c.querySelector('.nf113-more'); if(!on){ if(box) box.remove(); c.classList.remove('nf113-on'); return; }
    let rows = []; try{ rows = nf83Rows().filter(g => g.bucket === k).sort((a, b) => b.total - a.total); }catch(e){}
    const first = c.querySelector('.nf87-mc'), rest = rows.slice(first ? 1 : 0), lim = NF113W.all.has(k) ? rest.length : 3, vis = rest.slice(0, lim);
    const sig = k + ':' + vis.map(g => g.id + g.total).join('|') + ':' + rest.length;
    if(!box){ box = document.createElement('div'); box.className = 'nf113-more'; c.appendChild(box); }
    if(box.dataset.sig === sig) return; box.dataset.sig = sig; c.classList.add('nf113-on');
    box.innerHTML = (vis.length ? vis.map(g => nf87MiniCard(g)).join('') : (first ? '' : '<p class="nf113-none">Nobody here.</p>'))
      + (rest.length > lim ? `<button type="button" class="nf113-sm" onclick="NF113W.all.add('${k}'); nf113WhoPaint()">Show ${rest.length - lim} more ▾</button>` : NF113W.all.has(k) && rest.length > 3 ? `<button type="button" class="nf113-sm" onclick="NF113W.all.delete('${k}'); nf113WhoPaint()">Show less ▴</button>` : '');
  });
}
document.addEventListener('click', e => { const h = e.target.closest && e.target.closest('#mhHome .nf86-who .cols .col > .ch'); if(!h) return;
  e.preventDefault(); e.stopImmediatePropagation(); const i = [...h.closest('.cols').querySelectorAll('.col')].indexOf(h.closest('.col')), k = NF113B[i]; if(!k) return;
  NF113W.open.has(k) ? NF113W.open.delete(k) : NF113W.open.add(k); nf113WhoPaint(); }, true);
try{ NF45_AFTER.push(nf113WhoPaint); }catch(e){}
setInterval(() => { try{ nf113WhoPaint(); }catch(e){} }, 1000);

/* ---------- 2. Home · the four money pills: the small line sits beside the big number ---------- */
function nf113Pills(){ document.querySelectorAll('#mhHome .nf99-mp .p, #mhHome .nf99-money .p, #mhHome [class*="nf99-mp"] > button').forEach(p => p.classList.add('nf113-pill')); }
try{ NF45_AFTER.push(nf113Pills); }catch(e){}

/* ---------- 3. Grow Your Shop is a real page (no popup) ---------- */
(function(){ try{ if(!appPages.includes('shopgrow')) appPages.push('shopgrow');
  const ref = document.getElementById('page-growth') || document.querySelector('.app-page'); if(ref && !document.getElementById('page-shopgrow')){ const p = document.createElement('section'); p.className = 'app-page'; p.id = 'page-shopgrow'; p.innerHTML = '<div id="nf113Grow"></div>'; ref.parentNode.insertBefore(p, ref.nextSibling); } }catch(e){ console.warn('nf113 grow page', e); } })();
try{ const _allow = isPageAllowedForViewAsRole; isPageAllowedForViewAsRole = function(p){ if(p === 'shopgrow') return true; return _allow.apply(this, arguments); }; window.isPageAllowedForViewAsRole = isPageAllowedForViewAsRole; }catch(e){}
function nf113GrowHtml(){
  let link = '', shop = 'your shop'; try{ link = nf100StoreLink('share'); shop = nf98gShopName(); }catch(e){}
  const msg = `Order from ${shop} anytime, even at night: ${link}`;
  const card = (ic, tone, t, s, btn, a, tag) => `<article class="gc ${tone}"><span class="gi">${nf100Ic(ic, 28)}</span>${tag ? `<em>${tag}</em>` : ''}<b>${t}</b><p>${s}</p><button type="button" class="nf82-btn p" onclick="${a}">${btn}</button></article>`;
  return `<div class="nf113-grow">
    <div class="hero"><div class="tx"><h1>Grow Your Shop</h1><p>Four easy ways to get more orders. No ads, no extra work.</p></div>
      <svg class="art" viewBox="0 0 220 140" aria-hidden="true"><rect x="18" y="52" width="110" height="74" rx="8" fill="#1F6B45"/><path d="M10 56 30 26h86l20 30z" fill="#FACC15"/><path d="M10 56h126" stroke="#14532D" stroke-width="4"/><rect x="38" y="78" width="28" height="48" rx="3" fill="#fff"/><rect x="80" y="74" width="34" height="26" rx="3" fill="#DCFCE7"/>
        <rect x="146" y="30" width="58" height="100" rx="12" fill="#0B0F14"/><rect x="151" y="40" width="48" height="80" rx="6" fill="#fff"/><rect x="157" y="48" width="36" height="8" rx="3" fill="#1F6B45"/><rect x="157" y="62" width="36" height="6" rx="3" fill="#DCFCE7"/><rect x="157" y="72" width="36" height="6" rx="3" fill="#DCFCE7"/><rect x="157" y="100" width="36" height="12" rx="4" fill="#FACC15"/><circle cx="176" cy="22" r="10" fill="#FACC15"/><path d="M171 22l4 4 7-8" stroke="#000" stroke-width="2.5" fill="none" stroke-linecap="round"/></svg></div>
    <section class="link">${link ? `<div class="lh"><span class="gi">${nf100Ic('bag', 26)}</span><div><b>Your order link</b><small>Customers see your items and prices and order in a minute. Orders land in Delivery Orders.</small></div><em>Most used</em></div>
      <div class="lb"><input readonly value="${nf113E(link)}" onfocus="this.select()" aria-label="Your order link"><button type="button" class="nf82-btn p" onclick="nf98gCopy('${nf113E(link)}', 'Link copied. Paste it anywhere.')">Copy link</button></div>
      <div class="out">${typeof nf100OutRow === 'function' ? nf100OutRow(link, msg) : ''}</div>`
      : `<div class="lh"><span class="gi">${nf100Ic('bag', 26)}</span><div><b>Turn on your order link</b><small>Your online store gives you a link customers can order from, day or night.</small></div></div><button type="button" class="nf82-btn p" onclick="go('store')">Turn on my store</button>`}</section>
    <div class="cards">
      ${card('qr', 'y', 'QR poster', 'Print it and tape it by the counter. Customers scan and order.', 'Make my poster', 'nf98Kit()')}
      ${card('gift', 'b', 'Invite a shop', 'Know another shop owner? You both get 2 months of Pro free.', 'Invite a shop', 'nf98Invite()', '2 months free')}
      ${card('star', 'g', 'Month highlights', 'Your best sellers this month, made into a post you can share.', 'Make my post', 'nf100Share()', 'New')}
    </div></div>`;
}
function nf113Grow(){ try{ go('shopgrow'); }catch(e){ try{ navigate('shopgrow'); }catch(er){} } }
try{ nf99Grow = nf113Grow; window.nf99Grow = nf113Grow; }catch(e){}
function nf113GrowPaint(){ const pg = document.querySelector('#page-shopgrow.active'); if(!pg) return; const box = pg.querySelector('#nf113Grow'); if(box.dataset.k === '1' && box.childElementCount) return; box.dataset.k = '1'; box.innerHTML = nf113GrowHtml();
  document.querySelectorAll('#view-app .sidebar .nf100-gnav').forEach(n => n.classList.add('active')); }
try{ NF45_AFTER.push(nf113GrowPaint); const _g3 = go; go = function(p){ const r = _g3.apply(this, arguments); if(p === 'shopgrow'){ const bx = document.getElementById('nf113Grow'); if(bx) bx.dataset.k = ''; setTimeout(nf113GrowPaint, 0); } else document.querySelectorAll('#view-app .sidebar .nf100-gnav.active').forEach(n => n.classList.remove('active')); return r; }; window.go = go; }catch(e){}

/* ---------- 4. Google Sheet: a ready template + clearer rules ---------- */
const NF113_TPL = 'templates/nifti-sales-sheet.xlsx';
function nf113TplCard(){
  const hd = ['Date', 'Receipt no.', 'Item', 'Qty', 'Price each', 'Total', 'Paid with'];
  const rows = [['12/09/2026', '1001', 'Dog food 1kg', '2', '₱180.00', '₱360.00', 'Cash'], ['12/09/2026', '1001', 'Cat litter 5L', '1', '₱250.00', '₱250.00', 'Cash'], ['12/09/2026', '1002', 'Chew toy', '3', '₱95.00', '₱285.00', 'GCash']];
  return `<div class="nf113-tpl">
    <div class="th"><span class="ti">${nf111Ic(NF111R_IC.sheet, 22)}</span><div><b>No sheet yet? Use ours.</b><small>Ready columns, Total fills itself, a Paid with dropdown. Nifti reads it perfectly.</small></div></div>
    <div class="tv"><table><thead><tr>${hd.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
    <a class="nf82-btn p nf113-dl" href="./${NF113_TPL}" download>${nf111Ic('<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>', 18)}Download the sales sheet</a>
    <ol class="tg"><li>Open <b>sheets.google.com</b> and start a blank sheet.</li><li>Tap <b>File → Import → Upload</b> and pick the file you downloaded.</li><li>Choose <b>Replace spreadsheet</b>. Your sheet is ready. Follow the steps below.</li></ol></div>`;
}
try{ const _rb13 = nf110RegBody; nf110RegBody = function(){ const v = _rb13.apply(this, arguments);
  if(NF110R.view === 'sheet' && v && v.b){
    v.b = v.b.replace('<b class="q">Set it up (1 minute)</b>', nf113TplCard() + '<b class="q">Connect your sheet (1 minute)</b>')
      .replace(/<p class="nf111-sm">The sheet needs[^<]*<\/p>/, `<div class="nf113-rules"><b>Using your own sheet? It works if:</b><ul>
        <li>The <b>first row</b> has the column names. Any of these work: <span>Date</span><span>Receipt no.</span><span>Item</span><span>Qty</span><span>Price</span><span>Total</span><span>Paid with</span></li>
        <li>There is <b>one row for each item sold</b>. Rows with the same receipt no. become one sale.</li>
        <li>Your sales are on <b>another tab</b>? Open that tab first, then copy the link.</li>
        <li>You fix a mistake <b>in Nifti</b>, not in the sheet, once a sale is already added.</li></ul>
        <small>Nifti shows you the sales and the columns it found before anything is added.</small></div>`);
  }
  return v; }; window.nf110RegBody = nf110RegBody; }catch(e){ console.warn('nf113 sheet', e); }

/* ---------- 5. Have & Owe: compare filter back, aligned bigger numbers, accountant downloads (no second set of books on screen) ---------- */
try{ Object.defineProperty(window, '_nfAcct', {configurable: true, get(){ return false; }, set(){} }); }catch(e){}
const NF113H = {per: 'month'};
function nf113Day(d){ return new Date(d + 'T00:00:00').toLocaleDateString('en-PH', {month: 'short', day: 'numeric'}); }
nf111CmpDate = function(){ const c = NF111.cmp; return /^\d{4}-\d{2}-\d{2}$/.test(c) ? c : addDaysIso(APP_TODAY, c === 'week' ? -7 : c === 'month' ? -30 : -1); }; window.nf111CmpDate = nf111CmpDate;
nf111CmpLabel = function(){ const c = NF111.cmp; return c === 'week' ? 'last week' : c === 'month' ? 'last month' : c === 'day' ? 'yesterday' : nf113Day(c); }; window.nf111CmpLabel = nf111CmpLabel;
nf111Vs = function(now, was, goodUp){ const d = Math.round(now - was), good = goodUp ? d > 0 : d < 0, cls = Math.abs(d) < 1 ? 'same' : good ? 'good' : 'bad';
  return `<div class="vs ${cls}"><b>${Math.abs(d) < 1 ? 'No change' : (d > 0 ? '▲ ' : '▼ ') + nf111P(Math.abs(d))}</b><span>${nf113Day(nf111CmpDate())}: ${nf111P(was)}</span></div>`; }; window.nf111Vs = nf111Vs;
function nf113Cmp(v){ NF111.cmp = v; nf111Paint(); }
function nf113CmpBar(){ const c = NF111.cmp, custom = /^\d/.test(c);
  const chip = (k, l) => `<button type="button" class="${c === k ? 'on' : ''}" onclick="nf113Cmp('${k}')">${l}</button>`;
  return `<div class="nf113-cmp"><span class="as">Today, ${nf111E(new Date(APP_TODAY + 'T00:00:00').toLocaleDateString('en-PH', {month: 'long', day: 'numeric'}))}</span>
    <div class="ch"><span class="k">Compare with</span>${chip('day', 'Yesterday')}${chip('week', 'Last week')}${chip('month', 'Last month')}
    <label class="pk${custom ? ' on' : ''}">${custom ? nf113Day(c) : 'Pick a date'}<input type="date" max="${addDaysIso(APP_TODAY, -1)}" value="${custom ? c : ''}" onchange="this.value && nf113Cmp(this.value)"></label></div></div>`; }
function nf113Dl(kind){ try{ const p = NF113H.per; LGV.ref = null; LGV.range = p; if(p === 'lastmonth'){ LGV.range = 'month'; LGV.ref = bkPrevMonth(APP_TODAY.slice(0, 7)) + '-01'; } if(kind === 'bs') LGV.asOf = APP_TODAY; lgExport(kind); }catch(e){ console.warn('nf113 dl', e); showToast('Could not make the file. Try again.', 'error'); } }
function nf113Acct(){
  const per = [['month', 'This month'], ['lastmonth', 'Last month'], ['year', 'This year']];
  const I = {pnl: '<path d="M3 3v18h18"/><path d="M7 15l4-4 3 3 5-6"/>', bs: '<path d="M12 3v18M5 7h14M5 7l-3 7a4 4 0 0 0 6 0zM19 7l-3 7a4 4 0 0 0 6 0z"/>', cash: '<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="3"/>', journal: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>', tb: '<path d="M4 4h16v16H4zM4 10h16M10 4v16"/>'};
  const f = (k, t, s) => `<button type="button" class="f" onclick="nf113Dl('${k}')"><span class="i">${nf111Ic(I[k], 24)}</span><span class="w"><b>${t}</b><small>${s}</small></span><span class="d">${nf111Ic('<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>', 20)}</span></button>`;
  return `<section class="nf113-acct"><div class="ah"><span class="ai">${nf111Ic('<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h5"/>', 28)}</span><div><h3>For your accountant</h3><p>Download the books and send them. Each file opens in Excel or Google Sheets.</p></div></div>
    <div class="per">${per.map(([k, l]) => `<button type="button" class="${NF113H.per === k ? 'on' : ''}" onclick="NF113H.per='${k}'; nf111Paint()">${l}</button>`).join('')}</div>
    <div class="fs">${f('pnl', 'Profit & loss', 'Sales, costs and profit')}${f('bs', 'Balance sheet', 'What you have and owe today')}${f('cash', 'Cash flow', 'Every peso in and out of cash and bank')}${f('journal', 'Every entry', 'The full journal, line by line')}${f('tb', 'Trial balance', 'Totals for each account')}</div></section>`;
}
try{ const _h13 = nf111Html; nf111Html = function(){ return _h13.apply(this, arguments)
    .replace(/<div class="tb"><span class="as">[\s\S]*?<\/span><\/div>/, nf113CmpBar())
    .replace(/<p class="nf111-acct">[\s\S]*?<\/p>/, nf113Acct()); }; window.nf111Html = nf111Html; }catch(e){ console.warn('nf113 ho', e); }

/* ---------- 6. Landing · See it in action: real app screens, centred, no floating result bubble ---------- */
const NF113_SHOTS = [['stock', 'd', 'Nifti Home: what runs out first, with days left'], ['owed', 'd', 'Nifti Home: who owes you, late first'], ['routes', 'p', "Nifti on the driver's phone: today's stops"], ['buying', 'p', 'Nifti Messages: a supplier chat with Order from them'], ['store', 'p', "Your shop's online order page"], ['books', 'd', 'Nifti Have & Owe: what you have, what you owe']];
function nf113Land(){ try{
  const s = document.getElementById('mkShow'); if(!s || !s.classList.contains('nf110-show') || s.dataset.nf113) return; s.dataset.nf113 = '1'; s.classList.add('nf113-real');
  [...s.querySelectorAll('.nf20-sp')].forEach((pn, i) => { const sh = NF113_SHOTS[i], m = pn.querySelector('.f4-main'); if(!sh || !m) return;
    m.className = 'f4-main nf113-shot ' + (sh[1] === 'p' ? 'ph' : 'dk');
    m.innerHTML = `<img src="./landing/${sh[0]}.webp?v=115" alt="${sh[2]}" loading="${i ? 'lazy' : 'eager'}" decoding="async" width="${sh[1] === 'p' ? 390 : 600}" height="${sh[1] === 'p' ? 560 : 560}">`; });
}catch(e){ console.warn('nf113 land', e); } }
try{ setTimeout(nf113Land, 700); setTimeout(nf113Land, 2100); setTimeout(nf113Land, 4000); }catch(e){}
