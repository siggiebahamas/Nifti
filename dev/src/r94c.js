/* ================= R94 · Online store: sold out, delivery fee or pickup, cut-off time, categories + search, automatic confirmation ================= */
const NF94_CONFIRM = 'Salamat po, {name}! We got your order {order} ({total}). We\'ll message you to confirm it soon.';
function nf94DemoCat(n){ const s = String(n).toLowerCase(); return /cat|kitten|litter/.test(s) ? 'Cat' : /dog|puppy|chew/.test(s) ? 'Dog' : /bird|seed/.test(s) ? 'Bird' : /rabbit|hamster|pellet/.test(s) ? 'Small pets' : 'Supplies'; }
(function(){ const base = nf89St; nf89St = function(){ const st = base.apply(this, arguments);
  if(typeof nf90Demo === 'function' && nf90Demo() && !window._nf94StoreSeeded){ window._nf94StoreSeeded = 1;
    const cats = {}; try{ (nf22Items() || []).forEach(i => { cats[i.name] = nf94DemoCat(i.name); }); }catch(e){}
    Object.assign(st, {cats: Object.assign(cats, st.cats || {}), cutoff: st.cutoff || '14:00', pickup: st.pickup != null ? st.pickup : true, pickup_where: st.pickup_where || 'Front counter, Dela Cruz Pet Supplies', delivery_fee: st.delivery_fee != null ? st.delivery_fee : 80, confirm_msg: st.confirm_msg || NF94_CONFIRM});
    window._demoStore = Object.assign({}, window._demoStore || {}, st); }
  return Object.assign({cats: {}, sold_out: []}, st); }; window.nf89St = nf89St; })();
function nf94Hm(t){ const m = String(t || '').match(/^(\d\d):(\d\d)$/); if(!m) return ''; const h = +m[1]; return (h % 12 || 12) + (m[2] !== '00' ? ':' + m[2] : '') + (h < 12 ? ' AM' : ' PM'); }
function nf94StoreCat(n, v){ const st = nf89St(), cats = Object.assign({}, st.cats || {}), c = String(v || '').trim().slice(0, 40), was = cats[n];
  if(c) cats[n] = c; else delete cats[n]; if((was || '') === c) return;
  nf89StoreSave({cats}, null).then(ok => { if(ok && typeof nf84Undo === 'function') nf84Undo(c ? `${n} is now under ${c}` : `${n} has no category now`, () => { const k = Object.assign({}, nf89St().cats || {}); if(was) k[n] = was; else delete k[n]; nf89StoreSave({cats: k}, 'Category put back.'); }); }); }
function nf94StoreSold(n){ const st = nf89St(); let so = (st.sold_out || []).slice(); const was = so.includes(n); so = was ? so.filter(x => x !== n) : so.concat([n]);
  nf89StoreSave({sold_out: so}, null).then(ok => { if(ok && typeof nf84Undo === 'function') nf84Undo(was ? `${n} is back on sale` : `${n} shows as Sold out. Buyers can't order it.`, () => nf94StoreSold(n)); }); }
function nf94StoreFind(q){ q = String(q || '').trim().toLowerCase(); window._nf94StQ = q; let n = 0;
  document.querySelectorAll('#storeContent .nf90-st .tw tbody tr[data-n]').forEach(r => { const ok = !q || r.dataset.n.includes(q); const want = ok ? '' : 'none'; if(r.style.display !== want) r.style.display = want; if(ok) n++; });
  const e = document.getElementById('nf94StN'); if(e){ const t = q ? `${n} found` : ''; if(e.textContent !== t) e.textContent = t; } }
function nf94ConfirmPreview(){ const t = (document.getElementById('nf94Conf') || {}).value || NF94_CONFIRM, p = document.getElementById('nf94ConfP');
  const v = t.replace(/\{name\}/g, 'Ana').replace(/\{order\}/g, 'PO-2026-0912').replace(/\{total\}/g, '₱1,250'); if(p && p.textContent !== v) p.textContent = v; }
async function nf94StoreSaveOpts(){ const v = id => (document.getElementById(id) || {}).value || '', on = id => !!(document.getElementById(id) || {}).checked;
  const fee = v('nf94Fee').trim(), pick = on('nf94Pick');
  if(fee && !(Number(fee) >= 0)){ showToast('Type the delivery fee as a number, or leave it blank.', 'warn'); return; }
  if(pick && v('nf94PickW').trim().length < 3){ showToast('Say where buyers pick up (e.g. Front counter, 12 Rizal St.).', 'warn'); return; }
  const before = nf89St(), keep = {cutoff: before.cutoff || null, delivery_fee: before.delivery_fee != null ? before.delivery_fee : null, pickup: !!before.pickup, pickup_where: before.pickup_where || null, confirm_msg: before.confirm_msg || null};
  const ok = await nf89StoreSave({cutoff: v('nf94Cut') || null, delivery_fee: fee === '' ? null : Number(fee), pickup: pick, pickup_where: v('nf94PickW').trim().slice(0, 200) || null, confirm_msg: v('nf94Conf').trim().slice(0, 400) || null}, null);
  if(ok && typeof nf84Undo === 'function') nf84Undo('Saved. Buyers see this when they order.', () => nf89StoreSave(keep, 'Put back the way it was.')); }
nf90StoreHtml = function(){
  const s = nf22Shop(), st = nf89St(), items = nf89StoreItems(), k = (typeof nf49Stats === 'function' ? nf49Stats() : null) || {}, c = typeof nf48Checkout === 'function' ? nf48Checkout() : {methods: {}};
  const cats = st.cats || {}, sold = st.sold_out || [], allCats = [...new Set(Object.values(cats).filter(Boolean))].sort();
  const first = items.filter(i => !i.hidden).sort((a, b) => b.star - a.star)[0];
  const reply = `Hi po! 😊 Salamat sa message. Prices and ordering here, no need to wait: ${s.url('messenger')}`;
  const post = first ? `${first.star ? '⭐ Best seller! ' : ''}${first.name} — ${nf90P(first.promo && first.promo.price || first.price)} / ${first.unit || 'pc'}${first.promo ? ' (sale until ' + bkDayLabel(first.promo.until) + ')' : ''}. Order here${st.cutoff ? ' before ' + nf94Hm(st.cutoff) : ''}: ${s.url('fb')}` : '';
  const copyBtn = t => `<button type="button" class="cp" onclick='nf33RCopy(${nf90E(JSON.stringify(t))}).then(ok => showToast(ok ? "Copied. Paste it in Facebook or Viber." : "Copy the text above.", ok ? "success" : "warn"))'>Copy</button>`;
  const row = i => { const kq = nf90E(JSON.stringify(i.name)), out = i.onHand != null && i.onHand <= 0, man = sold.includes(i.name), so = out || man;
    return `<tr class="${i.hidden ? 'off' : ''}${so ? ' so' : ''}" data-n="${nf90E((i.name + ' ' + (cats[i.name] || '')).toLowerCase())}"><td class="nm"><b>${nf90E(i.name)}${so ? ' <span class="nf94-so">Sold out</span>' : ''}</b><small>${nf90E(i.unit || 'pc')}</small></td>
      <td><input class="nf94-cat" list="nf94Cats" value="${nf90E(cats[i.name] || '')}" placeholder="Add entry" onchange='nf94StoreCat(${kq}, this.value)' aria-label="Category for ${nf90E(i.name)}"></td>
      <td class="r">${i.promo ? `<s>${nf90P(i.price)}</s> <b class="sale">${nf90P(i.promo.price)}</b>` : nf90P(i.price)}</td>
      <td>${i.promo ? `<span class="sl">Until ${nf90E(bkDayLabel(i.promo.until))}</span> <button type="button" class="lk" onclick='nf89StoreSale(${kq})'>End</button>` : `<button type="button" class="lk" onclick='nf89StoreSale(${kq})'>Put on sale</button>`}</td>
      <td class="r">${i.onHand != null ? (i.onHand > 0 ? i.onHand : '0') : '—'}</td>
      <td class="c">${out ? '<span class="nf94-auto">Auto: no stock</span>' : `<label class="sw sw-r"><input type="checkbox" ${man ? 'checked' : ''} onchange='nf94StoreSold(${kq})' aria-label="Sold out"><i></i></label>`}</td>
      <td class="c"><button type="button" class="star${i.star ? ' on' : ''}" aria-label="Best seller" onclick='nf89StoreStar(${kq})'>★</button></td>
      <td class="c"><label class="sw"><input type="checkbox" ${i.hidden ? '' : 'checked'} onchange='nf89StoreHide(${kq})'><i></i></label></td></tr>`; };
  const conf = st.confirm_msg || NF94_CONFIRM;
  return `<div class="nf90-st nf94-st" data-sig="${nf90E(JSON.stringify([st.enabled, st.hidden, st.featured, st.promos, items.length, st.delivery_areas, st.min_order, st.checkout && st.checkout.methods, st.cats, st.sold_out, st.cutoff, st.pickup, st.pickup_where, st.delivery_fee, st.confirm_msg]))}">
    <div class="sw-bar ${s.open ? 'on' : ''}"><label class="big"><input type="checkbox" ${s.open ? 'checked' : ''} onchange="nf89StoreSave({enabled: this.checked}, this.checked ? 'Store is open. Share your link!' : 'Store closed. Buyers see a closed sign.')"><i></i></label>
      <div class="t"><b>${s.open ? 'Your store is OPEN' : 'Your store is CLOSED'}</b><span>${s.open ? 'Buyers can see your prices and order. Flip the switch to close.' : 'Flip the switch to open your store.'}</span></div>
      <div class="lk2"><code>${nf90E(nf22Short(s.url()))}</code><button type="button" onclick="nf47Share('link')">Copy link</button><button type="button" class="fb" onclick="nf47Share('fb')">Facebook</button><button type="button" class="vb" onclick="nf47Share('viber')">Viber</button></div></div>
    <div class="kp"><div><small>Visits this week</small><b>${nf90E(k.views != null ? k.views : '—')}</b></div><div><small>Orders from your link</small><b>${nf90E(k.orders != null ? k.orders : '—')}</b></div><div><small>Sold through it</small><b>${nf90E(k.sales != null ? k.sales : '—')}</b></div><button type="button" onclick="nf49Open('buyers')">Who ordered ›</button></div>
    <section class="card"><div class="ch"><h3>What's for sale</h3><span>${items.filter(i => !i.hidden).length} of ${items.length} showing</span></div>
      <div class="nf94-tf"><input type="search" placeholder="Search items or categories" value="${nf90E(window._nf94StQ || '')}" oninput="nf94StoreFind(this.value)" aria-label="Search items"><span id="nf94StN"></span>
        <span class="nf94-ck">${allCats.length ? allCats.map(x => `<button type="button" onclick="const i=this.closest('.nf94-tf').querySelector('input'); i.value='${nf90E(x.replace(/'/g, ''))}'; nf94StoreFind(i.value)">${nf90E(x)}</button>`).join('') : '<em>Type a category next to each item. Buyers can then tap it to filter.</em>'}</span></div>
      <datalist id="nf94Cats">${allCats.map(x => `<option value="${nf90E(x)}">`).join('')}</datalist>
      <div class="tw"><table><thead><tr><th>Item</th><th>Category</th><th class="r">Price</th><th>Sale</th><th class="r">In stock</th><th class="c">Sold out</th><th class="c">Pin to top ★</th><th class="c">Showing</th></tr></thead><tbody>${items.map(row).join('') || '<tr><td colspan="8">Add your items on the Stock page and they show up here.</td></tr>'}</tbody></table></div>
      <p class="nf91-star"><b>Sold out:</b> items with no stock show as Sold out by themselves. Flip the switch to mark one sold out by hand. Buyers see the tag and can't order it. <b>★ Pin to top</b> puts an item first with a "Best seller" tag.</p></section>
    <section class="card nf94-op"><div class="ch"><h3>Order rules &amp; fulfilment</h3><span>Cut-off time, delivery fee, pickup and the confirmation buyers get</span></div>
      <div class="g">
        <label><b>Order cut-off time</b><small>Orders after this go out on the next delivery day. Buyers see it before they order.</small><input type="time" id="nf94Cut" value="${nf90E(st.cutoff || '')}"></label>
        <label><b>Delivery fee</b><small>One fee for every delivery. Leave blank to tell buyers the fee yourself.</small><span class="nf86-pin"><em>₱</em><input id="nf94Fee" inputmode="decimal" value="${nf90E(st.delivery_fee != null ? st.delivery_fee : '')}" placeholder="e.g. 80"></span></label>
        <div class="pk"><label class="tg"><input type="checkbox" id="nf94Pick" ${st.pickup ? 'checked' : ''} onchange="document.getElementById('nf94PickW').disabled=!this.checked"> <b>Buyers can pick up for free</b></label><small>Buyers choose Deliver or Pick up when they order.</small><input id="nf94PickW" value="${nf90E(st.pickup_where || '')}" placeholder="Where to pick up, e.g. Front counter, 12 Rizal St." ${st.pickup ? '' : 'disabled'}></div>
        <label class="cf"><b>Order confirmation message</b><small>Buyers see this the moment they send an order. Use {name}, {order} and {total}; Nifti fills them in.</small><textarea id="nf94Conf" rows="3" maxlength="400" oninput="nf94ConfirmPreview()" onkeydown="nf131AltEnter(event, this)">${nf90E(conf)}</textarea>
          <small class="nf131-tip">Press Alt + Enter to start a new line.</small><span class="pv"><small>What the buyer sees</small><span id="nf94ConfP">${nf90E(conf.replace(/\{name\}/g, 'Ana').replace(/\{order\}/g, 'PO-2026-0912').replace(/\{total\}/g, '₱1,250'))}</span></span></label></div>
      <button type="button" class="nf82-btn p" onclick="nf94StoreSaveOpts()">Save</button></section>
    <div class="two"><section class="card"><div class="ch"><h3>Delivery &amp; payment</h3><span>What buyers see when they order</span></div>
        <div class="fm"><label>Where you deliver<input id="nf90Areas" value="${nf90E(st.delivery_areas || s.areas)}"></label><label>Delivery days<input id="nf90Days" value="${nf90E(st.delivery_days || s.days)}"></label>
          <label>When it arrives<input id="nf90Lead" value="${nf90E(st.lead_time || s.lead)}"></label><label>Minimum order (₱)<input id="nf90Min" type="number" min="0" value="${nf90E(st.min_order || '')}" placeholder="None"></label></div>
        <div class="pm"><span>Buyers can pay by</span>${[['cod', 'Cash on delivery'], ['gcash', 'GCash'], ['bank', 'Bank transfer']].map(([k2, l]) => `<label class="ck"><input type="checkbox" id="nf90P_${k2}" ${(c.methods || {})[k2] || (k2 === 'cod' && s.cod) ? 'checked' : ''}>${l}</label>`).join('')}</div>
        <label class="g1">GCash number<input id="nf90GNum" value="${nf90E((c.gcash || {}).number || '')}" placeholder="09xx xxx xxxx"></label>
        <button type="button" class="nf82-btn p" onclick="nf90StoreSaveForm()">Save</button></section>
      <section class="card"><div class="ch"><h3>Get orders today</h3><span>Copy, paste, done. No extra steps.</span></div>
        <div class="tool"><b>1 · This week's price list</b><span>One picture of your prices for your Viber groups.</span><button type="button" class="nf82-btn s" onclick="nf48PriceList()">Make the picture</button></div>
        ${post ? `<div class="tool"><b>2 · Today's post</b><p>${nf90E(post)}</p><span class="row">${copyBtn(post)}<button type="button" class="cp fb" onclick="nf47Share('fb')">Open Facebook</button></span></div>` : ''}
        <div class="tool"><b>3 · Auto-reply for Facebook Messenger</b><p>${nf90E(reply)}</p><span class="row">${copyBtn(reply)}<small>Paste it in your Page: Settings → Messaging → Instant reply.</small></span></div></section></div></div>`;
};
window.nf90StoreHtml = nf90StoreHtml;
setInterval(() => { try{ if(window._nf94StQ && document.querySelector('#storeContent .nf90-st')) nf94StoreFind(window._nf94StQ); }catch(e){} }, 1500);
