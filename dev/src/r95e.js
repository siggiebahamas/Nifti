/* R95 Online store: sold-out tag beside the unit, custom sale price, visual cut-off picker, saved pickup addresses with a map pin */
const NF95_CUTS = [['', 'No cut-off'], ['10:00', '10 AM'], ['12:00', '12 noon'], ['14:00', '2 PM'], ['16:00', '4 PM'], ['18:00', '6 PM']];
function nf95Places(st){ st = st || nf89St(); const l = (st.pickup_places || []).filter(p => p && p.address); if(st.pickup_where && !l.some(p => p.address === st.pickup_where)) l.unshift({label: 'Main pickup', address: st.pickup_where}); return l; }
function nf95CutHtml(v){ const other = v && !NF95_CUTS.some(c => c[0] === v), pc = t => { const m = /^(\d\d):(\d\d)$/.exec(t || ''); if(!m) return null; return Math.max(0, Math.min(100, ((+m[1] + m[2] / 60) - 6) / 16 * 100)); }, p = pc(v);
  return `<div class="nf95-cut"><input type="hidden" id="nf94Cut" value="${nf90E(v || '')}">
    <div class="chips">${NF95_CUTS.map(([t, l]) => `<button type="button" class="${(v || '') === t ? 'on' : ''}" onclick="nf95CutSet('${t}')">${l}</button>`).join('')}<label class="${other ? 'on' : ''}"><span>${other ? nf94Hm(v) : 'Other time'}</span><input type="time" value="${other ? nf90E(v) : ''}" onchange="if(this.value) nf95CutSet(this.value)" aria-label="Pick another cut-off time"></label></div>
    <div class="day" aria-hidden="true"><div class="tr">${p == null ? '<u class="all" style="width:100%"></u>' : `<u style="width:${p}%"></u><i style="width:${100 - p}%"></i><b style="left:${p}%"></b>`}</div><div class="ax"><span>6 AM</span><span>12 noon</span><span>6 PM</span><span>10 PM</span></div></div>
    <p class="say">${p == null ? 'No cut-off: every order goes on the next delivery day.' : `<span class="cg">Order before ${nf94Hm(v)}</span> → goes out on the next delivery day. <span class="cy">After ${nf94Hm(v)}</span> → the delivery day after that.`}</p></div>`; }
function nf95CutSet(t){ const box = document.querySelector('#storeContent .nf95-cut'); if(!box) return; box.outerHTML = nf95CutHtml(t); }
function nf95MapEmbed(a){ return a ? `<iframe class="nf95-map" title="Map of ${nf90E(a)}" loading="lazy" referrerpolicy="no-referrer" src="https://www.google.com/maps?q=${encodeURIComponent(a)}&output=embed"></iframe>` : ''; }
function nf95PickHtml(st){ const ls = nf95Places(st), cur = st.pickup_where || (ls[0] || {}).address || '', on = !!st.pickup;
  return `<div class="pk nf95-pk"><label class="tg"><input type="checkbox" id="nf94Pick" ${on ? 'checked' : ''} onchange="nf95PickOn(this.checked)"> <b>Buyers can pick up for free</b></label><small>Buyers choose Deliver or Pick up when they order.</small>
    <input type="hidden" id="nf94PickW" value="${nf90E(cur)}">
    <div class="sel"><select id="nf95PickSel" onchange="nf95PickPick(this.value)" ${on ? '' : 'disabled'} aria-label="Pickup address">${ls.map((p, i) => `<option value="${i}" ${p.address === cur ? 'selected' : ''}>${nf90E(p.label ? p.label + ' · ' : '')}${nf90E(p.address)}</option>`).join('')}<option value="new">+ Add a new address</option></select></div>
    <div class="nw" id="nf95PickNew" hidden><input id="nf95PickL" placeholder="Name it, e.g. Main store" maxlength="40"><input id="nf95PickA" placeholder="Full address, e.g. 12 Rizal St., Brgy. San Roque, Cainta" maxlength="200" oninput="nf95PickTyped()"><span class="r"><button type="button" class="nf82-btn s" onclick="nf95PickHere()">Use where I am now</button></span></div>
    <div class="mp" id="nf95PickMap">${on && cur ? nf95MapEmbed(cur) + `<a class="nf95-pin" target="_blank" rel="noopener" href="${nf95Map(cur)}">${nf95DI('pin', 15)}<span>Open in Google Maps</span></a>` : ''}</div></div>`; }
function nf95PickOn(v){ const s = document.getElementById('nf95PickSel'); if(s) s.disabled = !v; const m = document.getElementById('nf95PickMap'); if(m && !v) m.innerHTML = ''; else if(v) nf95PickPick((s || {}).value); }
function nf95PickShow(a){ const m = document.getElementById('nf95PickMap'), w = document.getElementById('nf94PickW'); if(w) w.value = a || ''; if(!m) return; clearTimeout(window._nf95Pm);
  window._nf95Pm = setTimeout(() => { const h = a && a.length > 5 ? nf95MapEmbed(a) + `<a class="nf95-pin" target="_blank" rel="noopener" href="${nf95Map(a)}">${nf95DI('pin', 15)}<span>Open in Google Maps</span></a>` : ''; if(m.dataset.a !== a){ m.dataset.a = a; m.innerHTML = h; } }, 500); }
function nf95PickPick(v){ const nw = document.getElementById('nf95PickNew'), ls = nf95Places();
  if(v === 'new'){ if(nw) nw.hidden = false; const a = document.getElementById('nf95PickA'); if(a){ a.focus(); nf95PickShow(a.value.trim()); } return; }
  if(nw) nw.hidden = true; nf95PickShow((ls[+v] || {}).address || ''); }
function nf95PickTyped(){ nf95PickShow(((document.getElementById('nf95PickA') || {}).value || '').trim()); }
function nf95PickHere(){ if(!navigator.geolocation){ showToast('This phone cannot share its location. Type the address instead.', 'warn'); return; }
  navigator.geolocation.getCurrentPosition(p => { const a = document.getElementById('nf95PickA'), v = p.coords.latitude.toFixed(5) + ', ' + p.coords.longitude.toFixed(5); if(a){ a.value = a.value.trim() ? a.value.trim() + ' (' + v + ')' : v; nf95PickTyped(); } showToast('Pinned where you are. Add the street name so buyers can find it.', 'success'); },
    () => showToast('Location is blocked. Type the address instead.', 'warn'), {timeout: 8000}); }
nf94StoreSaveOpts = async function(){ const v = id => (document.getElementById(id) || {}).value || '', on = id => !!(document.getElementById(id) || {}).checked;
  const fee = v('nf94Fee').trim(), pick = on('nf94Pick'), isNew = v('nf95PickSel') === 'new', addr = (isNew ? v('nf95PickA') : v('nf94PickW')).trim();
  if(fee && !(Number(fee) >= 0)){ showToast('Type the delivery fee as a number, or leave it blank.', 'warn'); return; }
  if(pick && addr.length < 3){ showToast('Add the pickup address so buyers know where to go.', 'warn'); const a = document.getElementById(isNew ? 'nf95PickA' : 'nf95PickSel'); if(a) a.focus(); return; }
  const before = nf89St(), places = nf95Places(before).slice();
  if(pick && isNew && !places.some(p => p.address === addr)) places.push({label: v('nf95PickL').trim().slice(0, 40) || 'Pickup ' + (places.length + 1), address: addr.slice(0, 200)});
  const keep = {cutoff: before.cutoff || null, delivery_fee: before.delivery_fee != null ? before.delivery_fee : null, pickup: !!before.pickup, pickup_where: before.pickup_where || null, pickup_places: before.pickup_places || [], confirm_msg: before.confirm_msg || null};
  const ok = await nf89StoreSave({cutoff: v('nf94Cut') || null, delivery_fee: fee === '' ? null : Number(fee), pickup: pick, pickup_where: pick ? addr.slice(0, 200) : (before.pickup_where || null), pickup_places: places.slice(-8), confirm_msg: v('nf94Conf').trim().slice(0, 400) || null}, null);
  if(ok && typeof nf84Undo === 'function') nf84Undo('Saved. Buyers see this when they order.', () => nf89StoreSave(keep, 'Put back the way it was.')); };
window.nf94StoreSaveOpts = nf94StoreSaveOpts;
/* sale: type your own price, see the discount and profit, pick the end date */
nf89StoreSale = function(n){ const st = nf89St(), promos = Object.assign({}, st.promos || {}), it = nf89StoreItems().find(x => x.name === n); if(!it) return;
  if(promos[n]){ const was = promos[n]; delete promos[n]; nf89StoreSave({promos}, null).then(ok => { if(ok) nf84Undo(`${n}: sale ended. Back to ${nf90P(it.price)}.`, () => { const p = Object.assign({}, nf89St().promos || {}); p[n] = was; nf89StoreSave({promos: p}, 'Sale is back on.'); }); }); return; }
  const cost = Number(it.cost || it.unitCost || 0);
  nf45Pop('nf89Sale', 'Put ' + nf89E(n) + ' on sale', `<div class="nf95-sale"><div class="nowp"><small>Normal price</small><b>${nf90P(it.price)}</b><span>per ${nf89E(it.unit || 'pc')}</span></div>
    <label class="f"><span>Sale price</span><span class="nf86-pin"><em>₱</em><input id="nf89SaleP" inputmode="decimal" placeholder="Type the sale price" oninput="nf95SaleLive(${it.price}, ${cost})" autocomplete="off"></span></label>
    <p class="live" id="nf95SaleL">Type the price buyers pay during the sale.</p>
    <label class="f"><span>Sale ends</span><input id="nf89SaleU" type="date" min="${APP_TODAY}" value="${addDaysIso(APP_TODAY, 7)}" onchange="nf95SaleLive(${it.price}, ${cost})"></label></div>`,
    `<button type="button" class="btn btn-primary" onclick='nf89StoreSaleGo(${nf89E(JSON.stringify(n))})'>Start the sale</button>`);
  setTimeout(() => { const i = document.getElementById('nf89SaleP'); if(i) i.focus(); }, 60); };
window.nf89StoreSale = nf89StoreSale;
function nf95SaleLive(price, cost){ const p = Number((document.getElementById('nf89SaleP') || {}).value), el = document.getElementById('nf95SaleL'); if(!el) return; let t, c = '';
  if(!(p > 0)) t = 'Type the price buyers pay during the sale.';
  else if(p >= price){ t = `That's not lower than ${nf90P(price)}. Type a lower price.`; c = 'bad'; }
  else { const off = price - p, pc = Math.round(off / price * 100); t = `Buyers save ${nf90P(off)} (${pc}% off).`; if(cost > 0){ const pr = p - cost; t += pr > 0 ? ` You still make ${nf90P(pr)} each.` : ` Careful: that's ${nf90P(-pr)} below what it costs you.`; if(pr <= 0) c = 'bad'; } c = c || 'ok'; }
  if(el.textContent !== t) el.textContent = t; el.className = 'live ' + c; }
nf89StoreSaleGo = function(n){ const it = nf89StoreItems().find(x => x.name === n), p = Number(document.getElementById('nf89SaleP').value), u = document.getElementById('nf89SaleU').value;
  if(!(p > 0)){ showToast('Type the sale price.', 'warn'); return; } if(it && p >= Number(it.price)){ showToast('The sale price must be lower than ' + nf90P(it.price) + '.', 'warn'); return; } if(!u){ showToast('Pick when the sale ends.', 'warn'); return; }
  const promos = Object.assign({}, nf89St().promos || {}); promos[n] = {price: p, until: u}; slClose('nf89Sale');
  nf89StoreSave({promos}, null).then(ok => { if(ok) nf84Undo(`${n} is on sale at ${nf90P(p)} until ${bkDayLabel(u)}.`, () => { const q = Object.assign({}, nf89St().promos || {}); delete q[n]; nf89StoreSave({promos: q}, 'Sale cancelled.'); }); }); };
window.nf89StoreSaleGo = nf89StoreSaleGo;
(function(){ const base = nf90StoreHtml;
  nf90StoreHtml = function(){ const html = base.apply(this, arguments), st = nf89St(); const t = document.createElement('template'); t.innerHTML = html; const r = t.content;
    r.querySelectorAll('td.nm').forEach(td => { const tag = td.querySelector('b .nf94-so'), sm = td.querySelector('small'); if(tag && sm){ sm.appendChild(document.createTextNode(' ')); sm.appendChild(tag); } });
    const cut = r.querySelector('#nf94Cut'); if(cut){ const lab = cut.closest('label'); if(lab){ const d = document.createElement('div'); d.className = 'nf95-cutw'; d.innerHTML = `<b>Order cut-off time</b><small>Buyers see it before they order.</small>${nf95CutHtml(st.cutoff || '')}`; lab.replaceWith(d); } }
    const pk = r.querySelector('.nf94-op .pk'); if(pk){ const d = document.createElement('div'); d.innerHTML = nf95PickHtml(st); pk.replaceWith(d.firstElementChild); }
    const root = r.querySelector('.nf94-st'); if(root) root.setAttribute('data-sig', (root.getAttribute('data-sig') || '') + JSON.stringify(st.pickup_places || []));
    return t.innerHTML; };
  window.nf90StoreHtml = nf90StoreHtml; })();
