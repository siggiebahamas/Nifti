/* ================= Round 107 ================= */
const nf107E = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const nf107P = n => '₱' + Math.round(Math.abs(Number(n) || 0)).toLocaleString('en-PH');

/* ---------- 1. Menu: pages grouped by what you do ---------- */
try{
  NF20_GROUPS.splice(0, NF20_GROUPS.length,
    {k: 'main', label: '', items: [['dashboard', 'Home'], ['messages', 'Messages'], ['team', 'Team']]},
    {k: 'sell', label: 'Sell & deliver', items: [['orders', 'Delivery orders'], ['sales', 'Walk-in sales'], ['routes', 'Deliveries'], ['store', 'Online store'], ['returns', 'Returns & credits'], ['discover', 'Find customers']]},
    {k: 'stock', label: 'Stock & pricing', items: [['inventory', 'Stock'], ['profit', 'Prices & profit']]},
    {k: 'money', label: 'Money in & out', items: [['money', 'Money overview'], ['collections', 'Payments'], ['expenses', 'Expenses'], ['payroll', 'Payroll']]},
    {k: 'more', label: 'Taxes & checks', items: [['cheques', 'Checks'], ['books', 'Tax books'], ['taxforms', 'BIR 2307s']]});
  NF20_PAGES.splice(0, NF20_PAGES.length, ...NF20_GROUPS.flatMap(g => g.items.map(x => x[0])), 'issues', 'followups', 'ledger');
}catch(e){ console.warn('nf107 menu', e); }

/* ---------- 2. Demo deliveries: the run already collected some money; units read naturally ---------- */
try{ if(typeof demoRoutes !== 'undefined' && !myBusiness){ const r = demoRoutes.find(x => x.id === 'nf-rt-1'); const s = r && (r.stops || []).find(x => x.id === 'nf-st-1');
  if(s && !(s.result && s.result.collected)){ s.amount_due = 4500; s.result = Object.assign({}, s.result || {}, {collected: {method: 'cash', amount: 4500}}); } } }catch(e){}
function nf107Plural(u, q){ try{ if(typeof nf98Unit === 'function') return nf98Unit(u, q); }catch(e){} u = String(u || ''); if(!(Number(q) > 1) || /s$/i.test(u)) return u; return /(x|ch|sh)$/i.test(u) ? u + 'es' : u + 's'; }
function nf107Units(){
  document.querySelectorAll('.nf102-rt .tr .qy .ln, .nf102-rt .tr .qy > span').forEach(el => { if(el.dataset.nf107 === el.textContent) return; const m = el.textContent.trim().match(/^(\d[\d,]*)\s+([A-Za-z]+)$/); if(m){ const q = Number(m[1].replace(/,/g, '')), t = `${m[1]} ${nf107Plural(m[2], q)}`; if(t !== el.textContent) el.textContent = t; } el.dataset.nf107 = el.textContent; });
}

/* ---------- 3. Payments: the three boxes open the list; no repeated boxes ---------- */
function nf107Pay(){
  const pg = document.querySelector('#page-collections.active'); if(!pg) return;
  pg.querySelectorAll('.nf93-t3 .t').forEach((t, i) => { if(t.dataset.nf107) return; t.dataset.nf107 = '1'; t.setAttribute('role', 'button'); t.tabIndex = 0;
    t.insertAdjacentHTML('beforeend', '<em class="nf107-see">See who ›</em>');
    t.addEventListener('click', () => { const sup = !!t.closest('.nf-half-buyer'); pg.querySelectorAll(`.nf-half-${sup ? 'buyer' : 'supplier'} .nf93-t3 .t`).forEach(x => x.classList.toggle('nf107-on', x === t));
      if(!sup){ const who = pg.querySelector('.nf85-who'); const tl = who && who.querySelectorAll('.tls .tl')[i]; if(tl){ const y = window.scrollY; tl.click(); requestAnimationFrame(() => window.scrollTo(0, y)); } }
      else { const li = String([...t.parentNode.querySelectorAll(':scope > .t')].indexOf(t)), on = t.classList.contains('nf107-on') && pg.dataset.nf109bf === li; pg.dataset.nf109bf = on ? '' : li; if(on) t.classList.remove('nf107-on'); try{ nf109BillFilter(); }catch(e){} } }); });
}

/* ---------- 4. Money overview: the three book cards open cleanly, Worth a look has content ---------- */
async function nf107Ready(){ try{ if(typeof LG !== 'undefined' && !LG.loaded && typeof lgLoad === 'function') await lgLoad(); }catch(e){} }
try{ const _bs = nf90BsPop, _gl = nf90GlPop;
  nf90BsPop = async function(){ await nf107Ready(); return _bs.apply(this, arguments); }; window.nf90BsPop = nf90BsPop;
  nf90GlPop = async function(){ await nf107Ready(); const r = _gl.apply(this, arguments); const s = document.querySelector('#nf90Gl .sl-sheet'); if(s) s.classList.add('nf107-wide'); return r; }; window.nf90GlPop = nf90GlPop; }catch(e){}
try{ nf90WorthPop = async function(){ await nf107Ready();
  const m = String(APP_TODAY).slice(0, 7); let now = {}, prev = {}, R = null; try{ now = nf82ExpByCat(m + '-01', String(APP_TODAY).slice(0, 10)); R = nf74SameRange(m); prev = nf82ExpByCat(R.from, R.to); }catch(e){}
  const rows = Object.keys(now).map(k => [k, now[k] || 0, prev[k] || 0]).filter(r => r[1] - r[2] >= 100).sort((a, b) => (b[1] - b[2]) - (a[1] - a[2])).slice(0, 5);
  const body = rows.length ? `<div class="nf107-worth"><p>Costs that went up compared with ${nf107E(R ? R.label : 'last month')}:</p>${rows.map(([k, v, p]) => `<div class="w"><span class="k">${nf107E(k)}</span><span class="v">${nf107P(p)} → <b>${nf107P(v)}</b></span><em>+${nf107P(v - p)}${p ? ` · ${Math.round((v - p) / p * 100)}%` : ''}</em></div>`).join('')}<button type="button" class="btn btn-outline" onclick="slClose('nf90Wl'); go('expenses')">Open Expenses</button></div>` : '<p class="nf107-none">Nothing stands out this month. Costs look normal.</p>';
  nf45Pop('nf90Wl', 'Worth a look', body, '', {}); }; window.nf90WorthPop = nf90WorthPop; }catch(e){}
function nf107Books(){ const s = document.querySelector('#page-money.active .nf90-bk'); if(!s || s.dataset.nf107) return; s.dataset.nf107 = '1';
  const ic = ['<path d="M12 3v18M5 7h14M5 7l-3 7a4 4 0 0 0 6 0zM19 7l-3 7a4 4 0 0 0 6 0z"/>', '<path d="M4 4h16v16H4z"/><path d="M8 9h8M8 13h8M8 17h5"/>', '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5M11 8v3l2 2"/>'];
  s.querySelectorAll('.t3 > button').forEach((b, i) => { b.classList.add('nf107-bk' + i); b.insertAdjacentHTML('afterbegin', `<span class="bi"><svg viewBox="0 0 24 24">${ic[i] || ''}</svg></span>`); b.insertAdjacentHTML('beforeend', '<em class="go">Open ›</em>'); }); }

/* ---------- 5. Expenses: count as a green pill ---------- */
function nf107Exp(){ const pg = document.querySelector('#page-expenses.active'); if(!pg) return;
  pg.querySelectorAll('.bk-approve .panel-head > :last-child').forEach(n => { if(/^\d+$/.test(n.textContent.trim()) && !n.classList.contains('nf107-n')) n.classList.add('nf107-n'); }); }

/* ---------- 6. Track this order: a page your customer actually wants to open ---------- */
const NF107_STEPS = [['sent', 'Ordered'], ['confirmed', 'Confirmed'], ['shipped', 'On the way'], ['delivered', 'Delivered'], ['paid', 'Paid']];
function nf107StepIx(st){ const map = {quote: 0, sent: 0, confirmed: 1, preparing: 1, shipped: 2, delivered: 3, invoiced: 3, received: 3, paid: 4}; return map[st] != null ? map[st] : 0; }
try{ const _bt = renderBuyerTrackView; renderBuyerTrackView = function(d){ const r = _bt.apply(this, arguments); try{
  const host = document.getElementById('publicOrderView'); const card = host && host.querySelector('.po-public-card'); if(!card || host.querySelector('.nf107-trk')) return r;
  const ix = nf107StepIx(d.status), cancelled = d.status === 'cancelled';
  const steps = NF107_STEPS.map(([k, l], i) => `<li class="${cancelled ? '' : i < ix ? 'done' : i === ix ? 'now' : ''}"><i>${i < ix ? '✓' : i + 1}</i><span>${l}</span></li>`).join('');
  const eta = d.eta || d.requested_delivery_date;
  card.insertAdjacentHTML('beforebegin', `<div class="nf107-trk"><small>${nf107E(d.supplier_name)}</small><b>${cancelled ? 'This order was cancelled' : ix >= 3 ? 'Delivered. Salamat!' : ix === 2 ? 'Your order is on the way' : ix === 1 ? 'Confirmed. Being prepared' : 'Order received'}</b>${eta && ix < 3 && !cancelled ? `<span class="eta">Arriving ${nf107E(eta)}</span>` : ''}<ol>${steps}</ol></div>`);
  // (the page already ends with a 'Run a shop too?' invite, so no second one here)
}catch(e){} return r; }; window.renderBuyerTrackView = renderBuyerTrackView; }catch(e){}
try{ const _lo = loadPublicOrder; loadPublicOrder = async function(token){
  if(/^demo/.test(String(token))){ publicOrderToken = token; const li = [{product: 'Adult Dog Food 1kg', qty: 20, unitPrice: 228}, {product: 'Cat Litter 10L', qty: 4, unitPrice: 520}];
    const d = {kind: 'order', po_number: 'Order 0856', status: 'shipped', buyer_name: 'Bayview Animal Hospital', supplier_name: 'Dela Cruz Pet Supplies', buyer_is_outside: true, supplier_is_outside: false, line_items: li, tax_rate: 0, requested_delivery_date: 'Today, 3–5 PM', delivery_address: 'Bayview Animal Hospital, Pasig',
      supplier_contact: {name: 'Dela Cruz Pet Supplies', phone: '0917 123 4567'}, history: [{date: 'Mon, Dec 7', action: 'Order received'}, {date: 'Mon, Dec 7', action: 'Confirmed by Dela Cruz Pet Supplies'}, {date: 'Today', action: 'On the way with Mark'}], can_confirm_receipt: true, store_slug: 'dela-cruz-pet-supplies'};
    try{ renderPublicOrderView(d); document.title = 'Your order · Nifti'; }catch(e){ console.warn(e); } return; }
  return _lo.apply(this, arguments); }; window.loadPublicOrder = loadPublicOrder; }catch(e){}
// the order popup offers the tracking link on every customer order
function nf107TrackBtn(){
  const m = document.getElementById('orderDetailModal'); if(!m || m.classList.contains('hidden')) return; const sh = m.querySelector('.nff'); if(!sh || sh.querySelector('.nf107-tk')) return;
  let po = null; try{ po = getPO(NFF.id); }catch(e){} if(!po || po.supplierId !== ME_SUPPLIER || ['quote', 'cancelled'].includes(po.status)) return;
  const host = sh.querySelector('.nf91-tl') || sh.querySelector('.nff-side') || sh; const b = document.createElement('button'); b.type = 'button'; b.className = 'nf107-tk';
  b.innerHTML = `<span class="ic"><svg viewBox="0 0 24 24"><path d="M12 21s-6-5.4-6-10.5a6 6 0 0 1 12 0C18 15.6 12 21 12 21z"/><circle cx="12" cy="10.5" r="2.2"/></svg></span><span><b>Send ${nf107E(String(po.buyerName || 'them').split(' ')[0])} a tracking link</b><small>They see every step. No app needed.</small></span>`;
  b.onclick = () => { try{ shareTrackingLink(po.id); }catch(e){} }; host.appendChild(b);
}
setInterval(() => { try{ nf107TrackBtn(); }catch(e){} }, 700);

/* ---------- 7. Supplier price lists: follow your suppliers' prices; share yours ---------- */
const NF107_SUPS = [
  {n: 'Metro Pet Foods Inc.', area: 'Quezon City', days: '2-day delivery', min: '₱5,000 min. order', items: [['Adult Dog Food 1kg', 228, 245], ['Cat Food Pouch 85g', 58, 64], ['Kitten Food Pouch 85g', 176, 182]], on: true},
  {n: 'Cebu Pet Distributors', area: 'Cebu · ships nationwide', days: '4-day delivery', min: '₱8,000 min. order', items: [['Cat Litter 10L', 410, 430], ['Dog Food Sack 20kg', 2950, 3100], ['Dog Shampoo 500ml', 165, 180]], on: true},
  {n: 'Northline Pet Trading', area: 'Bulacan', days: 'Next-day delivery', min: '₱3,000 min. order', items: [['Cat Food Pouch 85g', 56, null], ['Dog Treats 100g', 72, null], ['Dental Chews 7pc', 88, null]], on: false},
  {n: 'Paws & Co. Wholesale', area: 'Laguna', days: '2-day delivery', min: '₱4,000 min. order', items: [['Adult Dog Food 1kg', 219, null], ['Cat Litter 10L', 398, null], ['Dog Food Sack 20kg', 2890, null]], on: false}];
function nf107Follow(){ try{ return JSON.parse(localStorage.getItem('nf107-follow') || '[]'); }catch(e){ return []; } }
function nf107ToggleFollow(n){ const f = new Set(nf107Follow()); f.has(n) ? f.delete(n) : f.add(n); try{ localStorage.setItem('nf107-follow', JSON.stringify([...f])); }catch(e){} showToast(f.has(n) ? `Following ${n}'s price list. You'll see their price changes in Prices & profit.` : `Stopped following ${n}.`, 'success'); nf107SupRender(true); nf107PL(true); }
function nf107MyCost(name){ try{ const it = (inventoryData || []).find(i => i.name === name); return it && Number(it.unitCost) > 0 ? Number(it.unitCost) : null; }catch(e){ return null; } }
function nf107AskList(n){ const c = (typeof nf106Chats === 'function' ? nf106Chats() : []).find(x => String(x.name || '').toLowerCase() === n.toLowerCase());
  const msg = `Hi po! Could you send your latest price list? Salamat po.`;
  if(c){ try{ go('messages'); setTimeout(() => { try{ selectConversation(c.id); const i = document.getElementById('msgInput'); if(i){ i.value = msg; i.focus(); } }catch(e){} }, 400); }catch(e){} }
  else { try{ navigator.clipboard.writeText(msg); }catch(e){} showToast('Message copied. Paste it to ' + n + ' on Viber.', 'success'); } }
window.nf107ToggleFollow = nf107ToggleFollow; window.nf107AskList = nf107AskList;
// Find suppliers: pet suppliers with prices compared with what you pay now
function nf107SupRender(force){
  const pg = document.querySelector('#page-discover.active'); if(!pg || typeof NFX === 'undefined' || NFX.mode !== 'suppliers' || myBusiness) { const o = document.querySelector('.nf107-sup'); if(o && (typeof NFX === 'undefined' || NFX.mode !== 'suppliers')){ o.parentNode.removeChild(o); } if(pg) pg.classList.remove('nf107-sm'); return; }
  pg.classList.add('nf107-sm'); let box = pg.querySelector('.nf107-sup'); const fol = nf107Follow();
  const html = `<div class="nf107-how"><b>How this works</b><span><i>1</i>Suppliers on Nifti share their price lists.</span><span><i>2</i>Nifti compares them with what you pay now.</span><span><i>3</i>Follow one to see their price changes, or ask for a quote.</span></div>
    <div class="nf107-sgrid">${NF107_SUPS.map(s => { let save = 0, n = 0; s.items.forEach(([it, p]) => { const c = nf107MyCost(it); if(c && p < c){ save += c - p; n++; } });
      const follow = s.on || fol.includes(s.n);
      return `<article class="nf107-sc${n ? ' cheap' : ''}"><div class="band">${n ? `<b>Cheaper on ${n} item${n > 1 ? 's' : ''}</b><small>Save up to ${nf107P(save)} per unit set</small>` : s.on ? '<b>Your supplier</b><small>Prices you already pay</small>' : '<b>New supplier</b><small>Compare before you switch</small>'}</div>
        <div class="hd"><span class="av">${nf107E(s.n.split(' ').slice(0, 2).map(w => w[0]).join(''))}</span><div><b>${nf107E(s.n)}</b><small>${nf107E(s.area)}</small></div></div>
        <div class="meta"><span>${nf107E(s.days)}</span><span>${nf107E(s.min)}</span></div>
        <div class="pl">${s.items.map(([it, p]) => { const c = nf107MyCost(it); const d = c ? p - c : null; return `<div><span>${nf107E(it)}</span><b>${nf107P(p)}</b>${d != null && Math.abs(d) >= 1 ? `<em class="${d < 0 ? 'g' : 'r'}">${d < 0 ? '−' : '+'}${nf107P(d)} vs yours</em>` : '<em></em>'}</div>`; }).join('')}</div>
        <div class="acts">${s.on ? `<button type="button" class="btn btn-outline" onclick="nf107AskList('${nf107E(s.n).replace(/'/g, '')}')">Ask for latest list</button>` : `<button type="button" class="btn btn-primary" onclick="nf107AskList('${nf107E(s.n).replace(/'/g, '')}')">Ask for a quote</button><button type="button" class="btn btn-outline${follow ? ' on' : ''}" onclick="nf107ToggleFollow('${nf107E(s.n).replace(/'/g, '')}')">${follow ? '✓ Following' : 'Follow prices'}</button>`}</div></article>`; }).join('')}</div>
    <p class="nf107-demo">Sample suppliers for the demo. In your account, this lists suppliers on Nifti who share their prices.</p>`;
  if(!box){ box = document.createElement('div'); box.className = 'nf107-sup'; const sw = pg.querySelector('.nfx-switch, .nf11-sw') || [...pg.querySelectorAll('div')].find(d => d.querySelector('button') && /Find suppliers/.test(d.textContent) && d.children.length === 2); if(sw) sw.after(box); else pg.prepend(box); }
  if(force || box.dataset.k !== html){ box.innerHTML = html; box.dataset.k = html; }
}
// Prices & profit: price lists you follow (buying side) + share your own (selling side)
function nf107PL(force){
  const pg = document.querySelector('#page-profit.active'); if(!pg) return;
  const sup = pg.querySelector('.nf-half-supplier .nf-half-b, .nf-half-supplier'), buy = pg.querySelector('.nf-half-buyer .nf-half-b, .nf-half-buyer');
  const fol = nf107Follow(), list = NF107_SUPS.filter(s => s.on || fol.includes(s.n));
  if(sup){ let c = sup.querySelector('.nf107-pl'); const html = `<div class="h"><b>Price lists you follow</b><small>Every supplier's latest prices, in one place</small></div>${list.map(s => `<div class="r"><div class="nm"><b>${nf107E(s.n)}</b><small>${s.items.length} items · updated this week</small></div><div class="its">${s.items.map(([it, p, old]) => `<span>${nf107E(it)} <b>${nf107P(p)}</b>${old && old !== p ? `<em class="${p < old ? 'g' : 'r'}">${p < old ? '▼' : '▲'}</em>` : ''}</span>`).join('')}</div><button type="button" class="lk" onclick="nf107AskList('${nf107E(s.n).replace(/'/g, '')}')">Ask for latest</button></div>`).join('')}<button type="button" class="btn btn-outline nf107-more" onclick="NFX.mode='suppliers'; go('discover'); setTimeout(() => { try{ nfDiscoverLayout(); }catch(e){} }, 300)">Find and follow more suppliers</button>`;
    if(!c){ c = document.createElement('section'); c.className = 'panel-card nf107-pl'; sup.appendChild(c); } if(force || c.dataset.k !== html){ c.innerHTML = html; c.dataset.k = html; } }
  if(buy && !buy.querySelector('.nf107-mypl')){ const n = (inventoryData || []).filter(i => Number(i.sellPrice) > 0).length; const c = document.createElement('section'); c.className = 'panel-card nf107-mypl';
    c.innerHTML = `<div class="ic"><svg viewBox="0 0 24 24"><path d="M4 4h16v16H4z"/><path d="M8 9h8M8 13h8M8 17h5"/></svg></div><div class="tx"><b>Share your price list</b><small>${n} items with today's prices. Buyers who follow it see every change, and can order from it.</small></div><button type="button" class="btn btn-primary" onclick="try{ nf100StoreShare(); }catch(e){}">Share price list</button>`; buy.appendChild(c); }
}

/* ---------- 8. Find customers: fewer words, one line on how it works ---------- */
function nf107Find(){ const pg = document.querySelector('#page-discover.active'); if(!pg) return;
  if(typeof NFX !== 'undefined' && NFX.mode === 'customers' && !pg.querySelector('.nf107-how-c')){ const g = pg.querySelector('.nf36f-tools'); if(g) g.insertAdjacentHTML('beforebegin', '<div class="nf107-how nf107-how-c"><b>How this works</b><span><i>1</i>Buyers on Nifti list what they buy.</span><span><i>2</i>Nifti matches them with the items you sell.</span><span><i>3</i>Message the best matches first.</span></div>'); }
}

/* ---------- loop ---------- */
try{ NF45_AFTER.push(() => { try{ nf107Units(); nf107Pay(); nf107Books(); nf107Exp(); nf107SupRender(); nf107PL(); nf107Find(); }catch(e){} }); }catch(e){}
setInterval(() => { try{ nf107Units(); nf107Pay(); nf107Books(); nf107Exp(); nf107SupRender(); nf107PL(); nf107Find(); }catch(e){} }, 900);
