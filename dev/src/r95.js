/* ===== Round 95 ===== */
/* ---------- New order (walk-in sale and delivery order use this one screen) ---------- */
/* The customer is a field you can type in at the top; the items stay on screen the whole time; every item shows
   − 0 + right away; one full-width payment or delivery-day box; the total shows once, beside the save button. */
const NF95_PM = [['cash', 'Cash'], ['gcash', 'GCash'], ['maya', 'Maya'], ['bank', 'Bank'], ['card', 'Card'], ['credit', 'Utang']];
const nf95Ic = p => `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const NF95_IC = {
  user: nf95Ic('<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>'),
  truck: nf95Ic('<path d="M3 6h11v10H3zM14 9h4l3 3v4h-7"/><circle cx="7" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/>'),
  search: nf95Ic('<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>'),
  cal: nf95Ic('<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>'),
  pin: nf95Ic('<path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>'),
  clock: nf95Ic('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>')
};
/* buying with no supplier picked yet: show your own items at what they cost you */
(function(){ const base = nf88Items; nf88Items = function(){ if(NF88O && !NF88O.sell && !NF88O.who){
    return (inventoryData || []).map(i => ({product: i.name, price: Number(i.unitCost) || 0, unit: i.unit || 'pc', onHand: Number(i.onHand), usual: 0, last: 0})).sort((a, b) => a.product.localeCompare(b.product)); }
  return base.apply(this, arguments); }; window.nf88Items = nf88Items; })();
function nf95People(){ return NF88O && NF88O.sell ? (buyersData || []) : (suppliersData || []); }
function nf95WhoNames(){ const s = NF88O, ppl = nf95People().map(b => b.name);
  const extra = s.walkin ? ['Walk-in'].concat(typeof bkCustomerNames === 'function' ? bkCustomerNames() : []) : [];
  return extra.concat(ppl).filter((v, i, a) => v && a.indexOf(v) === i); }
function nf95WhoType(v){ if(NF88O) NF88O.name = String(v || '').slice(0, 80); }
function nf95WhoSet(v){ const s = NF88O; if(!s) return; v = String(v || '').trim().slice(0, 80); const was = s.who;
  if(s.walkin){ s.name = v === 'Walk-in' ? '' : v; s.who = null; }
  else { const x = nf95People().find(b => String(b.name).toLowerCase() === v.toLowerCase()); s.who = x ? x.id : null; s.name = x ? x.name : v; }
  s.err = ''; if(was !== s.who || !s.walkin) nf88Paint(); else nf95Foot(); }
function nf95WhoTag(){ const s = NF88O;
  if(s.walkin) return s.name ? (nf95People().some(b => b.name === s.name) ? '<span class="tg g">Regular customer</span>' : '<span class="tg">Saved with the sale</span>') : '<span class="tg">Walk-in customer</span>';
  if(s.who){ const n = purchaseOrders.filter(p => s.sell ? (p.supplierId === ME_SUPPLIER && p.buyerId === s.who) : (p.buyerId === ME_BUYER && p.supplierId === s.who)).filter(p => !['draft', 'cancelled'].includes(p.status)).length;
    return `<span class="tg g">${n ? `${n} past order${n === 1 ? '' : 's'}` : s.sell ? 'Saved customer' : 'Saved supplier'}</span>`; }
  return s.name ? `<span class="tg y">New ${s.sell ? 'customer' : 'supplier'} · added when you save</span>` : `<span class="tg r">Needed</span>`; }
function nf95Row(i){ const s = NF88O, l = s.lines[i.product] || {}, n = Number(l.qty) || 0, k = nf88E(JSON.stringify(i.product)), pr = Number(l.price) || Number(i.price) || 0, sub = n * pr;
  const low = s.sell && i.onHand != null && i.onHand <= 5 ? ` · <em>${i.onHand <= 0 ? 'out of stock' : i.onHand + ' left'}</em>` : '';
  return `<div class="it${n ? ' on' : ''}" data-p="${nf88E(i.product)}"><button type="button" class="nm" onclick='nf88Add(${k}, 1)'><b>${nf88E(i.product)}</b><small>${pr ? nf88P(pr) + ' / ' + nf88E(i.unit || 'pc') : 'No price yet'}${i.usual && i.last ? ` · last time ${i.last}` : ''}${low}</small></button>
    <div class="st"><button type="button" class="mi" aria-label="One less" ${n ? '' : 'disabled'} onclick='nf88Add(${k}, -1)'>${NF94_MINUS}</button><input type="number" min="0" inputmode="numeric" value="${n}" aria-label="How many ${nf88E(i.product)}" onfocus="this.select()" onchange='nf88Set(${k}, this.value)'><button type="button" class="pl" aria-label="One more" onclick='nf88Add(${k}, 1)'>${NF94_PLUS}</button></div>
    <b class="sub${n ? '' : ' z'}">${n ? nf88P(sub) : '—'}</b></div>`; }
function nf95Chosen(){ return Object.entries(NF88O.lines).filter(([, l]) => Number(l.qty) > 0); }
function nf95FootHtml(){ const s = NF88O, walk = !!s.walkin, chosen = nf95Chosen(), total = nf88Total(), noPrice = chosen.filter(([, l]) => !(Number(l.price) > 0)).map(([p]) => p);
  const n = chosen.length, can = n && !(walk && noPrice.length);
  const btn = walk ? `<button type="button" class="nf82-btn p big" ${can ? '' : 'disabled'} onclick="nf94SaveWalk()">Save sale</button>`
    : s.inline && s.sell ? `<button type="button" class="nf82-btn s" ${n ? '' : 'disabled'} onclick="nf95Save(false)">Save only</button><button type="button" class="nf82-btn p big" ${n ? '' : 'disabled'} onclick="nf95Save(true)">Save &amp; send</button>`
    : `<button type="button" class="nf82-btn p big" ${n ? '' : 'disabled'} onclick="nf95Save(false)">Save order</button>`;
  return `${noPrice.length && walk ? `<div class="nf94-warn">No selling price yet: ${noPrice.map(nf88E).join(', ')}. Set it in Prices &amp; profit, then save.</div>` : ''}
    <div class="bar"><div class="tot"><small>Total${n ? ` · ${n} item${n === 1 ? '' : 's'}` : ''}</small><b>${nf88P(total)}</b></div><div class="bt">${btn}</div></div>
    ${s.err ? `<div class="sl-err" id="nf94Err">${nf88E(s.err)}</div>` : ''}`; }
function nf95Foot(){ const f = document.getElementById('nf95Ft'); if(f){ const h = nf95FootHtml(); if(f._h !== h){ f.innerHTML = h; f._h = h; } } try{ nf94Change(); }catch(e){} }
function nf95PayHtml(){ const s = NF88O, total = nf88Total(), rec = Number(String(s.received || '').replace(/,/g, '')) || 0, pay = s.pay || 'cash';
  return `<section class="nf95-box"><div class="h"><b>Paid with</b>${pay === 'credit' ? '<span>They pay later (utang)</span>' : ''}</div>
    <div class="o six">${NF95_PM.map(([k, l]) => `<button type="button" class="${pay === k ? 'on' : ''}" aria-pressed="${pay === k}" onclick="NF88O.pay='${k}'; nf88Paint()">${l}</button>`).join('')}</div>
    ${pay === 'cash' ? `<div class="cash"><label><span>Cash received</span><span class="in"><em>₱</em><input inputmode="decimal" value="${nf88E(s.received || '')}" placeholder="${Math.ceil(total) || 0}" oninput="NF88O.received=this.value; nf94Change()" aria-label="Cash received"></span></label><div class="chg"><span>Change (sukli)</span><b id="nf94Chg">${rec > total ? nf88P(rec - total) : '—'}</b></div></div>` : ''}</section>`; }
function nf95NeedHtml(){ const s = NF88O, today = APP_TODAY, tom = addDaysIso(APP_TODAY, 1), d2 = addDaysIso(APP_TODAY, 2);
  const wd = d => { try{ return new Date(d + 'T00:00:00').toLocaleDateString('en-PH', {weekday: 'short', month: 'short', day: 'numeric'}); }catch(e){ return d; } };
  const other = s.need && ![today, tom, d2].includes(s.need);
  return `<section class="nf95-box"><div class="h"><b>${s.sell ? 'When do they need it?' : 'When do you need it?'}</b><span>${s.need ? wd(s.need) : 'Any day is fine'}</span></div>
    <div class="o five">${[['', 'Any day'], [today, 'Today'], [tom, 'Tomorrow'], [d2, wd(d2).split(',')[0]]].map(([d, l]) => `<button type="button" class="${s.need === d ? 'on' : ''}" aria-pressed="${s.need === d}" onclick="NF88O.need='${d}'; nf88Paint()">${nf88E(l)}</button>`).join('')}
      <label class="pd${other ? ' on' : ''}">${NF95_IC.cal}<input type="date" min="${today}" value="${other ? s.need : ''}" onchange="NF88O.need=this.value; nf88Paint()" aria-label="Pick another date"><span>${other ? wd(s.need) : 'Other date'}</span></label></div></section>`; }
nf88Paint = function(keepFocus){
  const el = document.getElementById('nf88OB'); if(!el || !NF88O) return; const s = NF88O;
  if(s.done){ el.innerHTML = nf88DoneHtml(); return; }
  const pb = el.closest('.nf43-pb'), keepTop = pb ? pb.scrollTop : 0, oldLs = el.querySelector('.ls'), lsTop = oldLs ? oldLs.scrollTop : 0;
  const walk = !!s.walkin;
  const modeBar = s.sell && !s.inline ? `<div class="nf94-mode" role="tablist" aria-label="What kind of order"><button type="button" role="tab" aria-selected="${walk}" class="${walk ? 'on' : ''}" onclick="nf94Mode(true)"><b>Walk-in sale</b><small>Paid at the counter</small></button><button type="button" role="tab" aria-selected="${!walk}" class="${walk ? '' : 'on'}" onclick="nf94Mode(false)"><b>Delivery order</b><small>We deliver it later</small></button></div>` : '';
  const lbl = s.sell ? (walk ? 'Customer' : 'Who is ordering?') : 'Which supplier?', req = walk ? (s.pay === 'credit' ? 'needed for utang' : 'optional') : 'needed';
  const whoBox = s.inline ? `<div class="hd"><span class="tt">${s.sell ? 'New order' : 'Order from them'}</span><div class="who"><span>${s.sell ? 'For' : 'From'}</span><b>${nf88E(s.name || '')}</b></div><button type="button" class="x" aria-label="Close" onclick="nf88Close()">✕</button></div>`
    : `<div class="nf95-who"><label for="nf95Who"><span class="ic">${s.sell ? NF95_IC.user : NF95_IC.truck}</span><b>${lbl}</b>${req === 'needed' ? '' : `<small>${req}</small>`}</label>
      <div class="f"><input id="nf95Who" list="nf95WhoL" autocomplete="off" value="${nf88E(s.name || '')}" placeholder="${walk ? 'Walk-in — or type a name' : s.sell ? 'Pick or type a customer' : 'Pick a supplier'}" oninput="nf95WhoType(this.value)" onchange="nf95WhoSet(this.value)" onkeydown="if(event.key==='Enter'){ event.preventDefault(); this.blur(); }">${s.name ? `<button type="button" class="clr" aria-label="Clear name" onclick="NF88O.who=null; NF88O.name=''; nf88Paint(); setTimeout(()=>{const f=document.getElementById('nf95Who'); f&&f.focus();},0)">✕</button>` : ''}${nf95WhoTag()}</div>
      <datalist id="nf95WhoL">${nf95WhoNames().map(n => `<option value="${nf88E(n)}">`).join('')}</datalist></div>`;
  const items = nf88Items();
  const q = s.q.trim().toLowerCase(), list = q ? items.filter(i => i.product.toLowerCase().includes(q)) : items;
  const usual = list.filter(i => i.usual), rest = list.filter(i => !i.usual);
  const lastPo = !walk && s.who ? purchaseOrders.filter(p => s.sell ? (p.supplierId === ME_SUPPLIER && p.buyerId === s.who) : (p.buyerId === ME_BUYER && p.supplierId === s.who)).filter(p => !['draft', 'cancelled'].includes(p.status)).sort((a, b) => String(b.createdDate).localeCompare(String(a.createdDate)))[0] : null;
  const tools = `<div class="nf95-tools"><label class="srch">${NF95_IC.search}<input id="nf88Q" type="search" placeholder="${walk ? 'Search or scan an item' : 'Search your items'}" value="${nf88E(s.q)}" oninput="NF88O.q=this.value; nf88Paint(true)" onkeydown="if(event.key==='Enter' && ${walk}){ event.preventDefault(); nf94Scan(this.value); }" aria-label="Search items"></label>
      ${lastPo ? `<button type="button" class="q" onclick="nf88Usual()">↻ Same as last order <small>${nf88E(typeof nffShort === 'function' ? nffShort(lastPo.createdDate) : lastPo.createdDate)}</small></button>` : ''}
      ${walk ? '' : `<button type="button" class="q" onclick="nf88FromChat()">💬 ${s.inline ? 'Read their last message' : 'Paste their message'}</button>`}</div>`;
  const notes = s.notes.length ? `<div class="nt"><b>Couldn't match ${s.notes.length === 1 ? 'this' : 'these'} — tap to search:</b> ${s.notes.map((t, i) => `<button type="button" onclick="NF88O.q=${nf88E(JSON.stringify(t.split(' ').filter(w => !/\d/.test(w)).slice(0, 2).join(' ')))}; NF88O.notes.splice(${i},1); nf88Paint()">“${nf88E(t)}”</button>`).join('')}</div>` : '';
  const empty = !list.length ? `<p class="em">${q ? `No item called “${nf88E(s.q)}”.${walk ? ' Add it in Stock first, with its price.' : ` <button type="button" class="lk" onclick='nf88Add(${nf88E(JSON.stringify(s.q.trim()))}, 1, true)'>Add “${nf88E(s.q.trim())}” as a new item</button>`}` : 'No items yet. Add your items on the Stock page first.'}</p>` : '';
  const ls = `<div class="ls nf95-ls"><div class="th" aria-hidden="true"><span>Item</span><span>How many</span><span>Amount</span></div>
      ${usual.length ? `<h4>★ ${walk ? 'Sold most often' : s.sell ? 'They usually order' : 'You usually order'}</h4>${usual.map(nf95Row).join('')}` : ''}${rest.length ? `<h4>${usual.length ? 'Everything else' : 'Your items'}</h4>${rest.map(nf95Row).join('')}` : ''}${empty}</div>`;
  const fh = nf95FootHtml();
  const html = `${modeBar}${whoBox}${tools}${notes}${ls}${walk ? nf95PayHtml() : nf95NeedHtml()}<div class="nf95-ft" id="nf95Ft">${fh}</div>`;
  el.classList.add('nf95'); el.innerHTML = html; const ft = document.getElementById('nf95Ft'); if(ft) ft._h = fh;
  const nl = el.querySelector('.ls'); if(nl) nl.scrollTop = lsTop; if(pb) pb.scrollTop = keepTop;
  if(keepFocus){ const f = document.getElementById('nf88Q'); if(f){ f.focus(); const v = f.value; f.setSelectionRange(v.length, v.length); } }
};
window.nf88Paint = nf88Paint;
/* + and − change only that line and the total (no redraw, nothing jumps) */
function nf95Patch(product){ const el = document.getElementById('nf88OB'); if(!el || !NF88O || NF88O.done) return false;
  const row = [...el.querySelectorAll('.nf95-ls .it')].find(r => r.dataset.p === product); if(!row) return false;
  const i = nf88Items().find(x => x.product === product); if(!i) return false; const tmp = document.createElement('div'); tmp.innerHTML = nf95Row(i); const nr = tmp.firstElementChild;
  const act = document.activeElement, inRow = act && row.contains(act) && act.tagName === 'INPUT';
  row.className = nr.className; row.querySelector('.sub').outerHTML = nr.querySelector('.sub').outerHTML;
  const mi = row.querySelector('.mi'); if(mi) mi.disabled = !(Number((NF88O.lines[product] || {}).qty) > 0);
  const inp = row.querySelector('input'); if(inp && !inRow) inp.value = String(Number((NF88O.lines[product] || {}).qty) || 0);
  nf95Foot(); return true; }
nf88Add = function(product, d, isNew){ const l = NF88O.lines[product] || Object.assign({qty: 0}, isNew ? {price: 0, unit: 'pc', isNew: true} : nf88Price(product)); l.qty = Math.max(0, (Number(l.qty) || 0) + d); NF88O.lines[product] = l; if(isNew) NF88O.q = ''; NF88O.err = ''; if(isNew || !nf95Patch(product)) nf88Paint(); };
nf88Set = function(product, v){ const l = NF88O.lines[product] || Object.assign({qty: 0}, nf88Price(product)); l.qty = Math.max(0, Number(String(v).replace(/,/g, '')) || 0); NF88O.lines[product] = l; NF88O.err = ''; if(!nf95Patch(product)) nf88Paint(); };
window.nf88Add = nf88Add; window.nf88Set = nf88Set;
async function nf95Save(send){ const s = NF88O; if(!s) return; const inp = document.getElementById('nf95Who'); if(inp && inp.value.trim() !== (s.name || '')) nf95WhoSet(inp.value);
  if(!s.who && !String(s.name || '').trim()){ s.err = s.sell ? 'Type who is ordering at the top first.' : 'Type which supplier at the top first.'; nf95Foot(); const f = document.getElementById('nf95Who'); if(f){ f.focus(); f.closest('.nf95-who').classList.add('need'); } return; }
  return nf88Save(send); }
/* walk-in: the typed name counts even if the box was not left yet */
(function(){ const b = nf94SaveWalk; nf94SaveWalk = function(){ const inp = document.getElementById('nf95Who'); if(inp && NF88O) NF88O.name = inp.value.trim() === 'Walk-in' ? '' : inp.value.trim(); return b.apply(this, arguments); }; window.nf94SaveWalk = nf94SaveWalk; })();
/* ---------- Prices & profit: Revenue (selling price) first, then Cost; "Profit per item"; blanks show a long dash ---------- */
(function(){ const base = nf47Prices; nf47Prices = function(page){
  if(!page || page.id !== 'page-profit') return base.apply(this, arguments);
  const t = page.querySelector('table.bk-tbl'), hr = t && t.querySelector('thead tr');
  const r = base.apply(this, arguments);
  if(!hr) return r;
  const ths = [...hr.children], cI = ths.findIndex(th => /^cost$/i.test(th.textContent.trim())), sI = ths.findIndex(th => /^you sell at$/i.test(th.textContent.trim()));
  if(cI >= 0 && sI > cI){ hr.insertBefore(ths[sI], ths[cI]);
    t.querySelectorAll('tbody tr').forEach(tr => { const c = tr.querySelector('td.nf47-cost'), s = tr.querySelector('td.nf47-sell'); if(c && s && c.compareDocumentPosition(s) & Node.DOCUMENT_POSITION_FOLLOWING) tr.insertBefore(s, c); }); }
  [...hr.children].forEach(th => { const x = th.textContent.trim(), to = /^you sell at$/i.test(x) ? 'Revenue (selling price)' : /^profit each$/i.test(x) ? 'Profit per item' : null; if(to && th.textContent !== to) th.textContent = to; });
  t.querySelectorAll('tbody tr').forEach(tr => { const s = tr.querySelector('td.nf47-sell'), c = tr.querySelector('td.nf47-cost');
    if(s && c && c.compareDocumentPosition(s) & Node.DOCUMENT_POSITION_FOLLOWING) tr.insertBefore(s, c); nf95PriceDash(tr); });
  return r; }; window.nf47Prices = nf47Prices; })();
function nf95PriceDash(tr){ tr.querySelectorAll('td.nf47-pe, td.nf47-pl, td.nf47-sold').forEach(td => { const d = td.querySelector('.nf47-dim'); if(d){ d.className = 'nf95-dash'; }
    else if(!td.textContent.trim() && !td.querySelector('input') && td.innerHTML !== '<span class="nf95-dash">—</span>') td.innerHTML = '<span class="nf95-dash">—</span>'; });
  const lab = {'nf47-sell': 'Revenue (selling price)', 'nf47-pe': 'Profit per item'}; Object.entries(lab).forEach(([c, l]) => { const td = tr.querySelector('td.' + c); if(td && td.dataset.label !== l) td.dataset.label = l; }); }
(function(){ const base = nf47PriceRow; nf47PriceRow = function(tr){ const r = base.apply(this, arguments); try{ nf95PriceDash(tr); }catch(e){} return r; }; window.nf47PriceRow = nf47PriceRow; })();
