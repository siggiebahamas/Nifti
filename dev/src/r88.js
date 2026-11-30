/* ===== Round 88 ===== */
function nf88E(s){ return escapeHtml(String(s == null ? '' : s)); }
function nf88P(n){ return '₱' + Math.round(Number(n) || 0).toLocaleString('en-PH'); }
function nf88Demo(){ return !(typeof myBusiness !== 'undefined' && myBusiness); }

/* ================= CHAT ================= */
/* One thread: a message sent to Nifti + Viber shows once, not twice */
(function(){
  if(typeof nf36vMerged !== 'function') return; const base = nf36vMerged;
  nf36vMerged = function(conv, ths){
    const all = base.apply(this, arguments); if(conv && conv._vb) return all;
    const vbOut = all.filter(m => m.vb && m.from === 'me');
    const drop = new Set();
    all.forEach(m => { if(m.vb || m.from !== 'me' || !m.text) return; const t = String(m.text).trim(), ts = nf36vTs(m);
      const twin = vbOut.find(v => !v._twin && String(v.vb.body || '').trim() === t && Math.abs((v._ts || 0) - ts) < 26 * 3600000);
      if(twin){ twin._twin = true; twin.vb._both = true; drop.add(m); } });
    return all.filter(m => !drop.has(m));
  };
  window.nf36vMerged = nf36vMerged;
  if(typeof nf36vBubble === 'function'){ const bb = nf36vBubble; nf36vBubble = function(m){ let h = bb.apply(this, arguments);
      if(m && m._both) h = h.replace(/Sent on Viber/, 'Sent · Nifti + Viber').replace(/(<span class="nf36v-chip"[^>]*>[\s\S]*?)Viber<\/span>/, '$1Nifti + Viber</span>');
      return h; }; window.nf36vBubble = nf36vBubble; }
})();

/* Who is this chat with, and do they owe us? */
function nf88Conv(){ try{ return getActiveConv(); }catch(e){ return null; } }
function nf88Kind(id){ try{ return nf84KindOf(id); }catch(e){ return null; } }
function nf88Owed(buyerId, name){
  let g = null; try{ g = nf83Rows().find(r => r.key === buyerId || String(r.name).toLowerCase() === String(name).toLowerCase()); }catch(e){}
  if(!g) return {total: 0, bills: []};
  return {total: g.total, bills: (g.items || []).filter(x => x.bal >= 1).map(x => ({no: x.src === 'ut' ? 'Utang ' + nf82Day(x.date) : 'Order ' + String(x.po.poNumber || '').replace(/^PO-\d{4}-/, ''), due: x.bal, date: x.due || ''}))};
}
async function nf88PayLinkSend(id){
  const conv = nf88Conv(); if(!conv) return; const name = String(conv.name || '').replace(/<[^>]+>/g, ''); const first = name.split(' ')[0];
  let link = null;
  try{ if(myBusiness){ const { data } = await sb.rpc('create_statement_link', {p_buyer: id}); if(data) link = appBaseUrl() + '#st/' + data; } else link = appBaseUrl() + '#st/demo'; }catch(e){}
  if(!link){ showToast("Couldn't make the pay link. Check your internet and try again.", 'warn'); return; }
  const o = nf88Owed(id, name);
  const lines = o.bills.slice(0, 3).map(b => `• ${b.no}: ${nf88P(b.due)}`).join('\n');
  const msg = o.total > 0 ? `Hi ${first}! Your balance is ${nf88P(o.total)}.\n${lines}\nYou can pay by GCash or bank here: ${link}\nSalamat po!` : `Hi ${first}! Here's your statement and pay link: ${link}\nSalamat po!`;
  const inp = document.getElementById('msgInput'); if(!inp) return; inp.value = msg; try{ sendMessage(); }catch(e){ showToast("Couldn't send. Try again.", 'warn'); return; }
  showToast('Pay link sent in the chat.', 'success');
}

/* Header actions (no more chips under the chat) */
function nf88Head(){
  const head = document.querySelector('#page-messages .msg-thread-head'); if(!head) return;
  document.querySelectorAll('.nf85-qa').forEach(x => x.remove());
  const id = typeof activeConvId !== 'undefined' ? activeConvId : null, kind = id ? nf88Kind(id) : null, key = (id || '') + kind;
  let bar = head.parentElement.querySelector(':scope > .nf88-ha'); if(bar && bar.dataset.k === key) return; if(bar) bar.remove(); if(!id) return;
  bar = document.createElement('div'); bar.className = 'nf88-ha'; bar.dataset.k = key;
  const ic = (d) => `<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  if(kind === 'customer') bar.innerHTML = `<button type="button" class="nf88-hb p" onclick="nf88Ord({sell: true, who: '${id}', inline: true})">${ic('<path d="M12 5v14M5 12h14"/>')}New order</button><button type="button" class="nf88-hb" onclick="nf88PayLinkSend('${id}')">${ic('<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/>')}Send pay link</button>`;
  else if(kind === 'supplier') bar.innerHTML = `<button type="button" class="nf88-hb p" onclick="nf88Ord({sell: false, who: '${id}', inline: true})">${ic('<path d="M12 5v14M5 12h14"/>')}Order from them</button>`;
  else return;
  head.after(bar);
}
try{ nf85MsgQA = function(){ try{ nf88Head(); }catch(e){} }; window.nf85MsgQA = nf85MsgQA; }catch(e){}
/* "Make an order from this" on what the customer wrote */
function nf88MsgTools(){
  const body = document.getElementById('threadBody'); if(!body || !body.offsetParent) return;
  const id = typeof activeConvId !== 'undefined' ? activeConvId : null, kind = id ? nf88Kind(id) : null; if(kind !== 'customer' && kind !== 'supplier') return;
  body.querySelectorAll('.msg-bubble-row.them').forEach(r => {
    if(r.querySelector('.nf88-mk')) return; const tx = (r.querySelector('.nf36v-tx') || r.querySelector('.msg-bubble') || {}).textContent || '';
    if(!/\d/.test(tx) || tx.length < 6) return;
    const b = document.createElement('button'); b.type = 'button'; b.className = 'nf88-mk'; b.textContent = kind === 'customer' ? '＋ Make order from this' : '＋ Use as order';
    b.onclick = () => nf88Ord({sell: kind === 'customer', who: id, inline: true, text: tx.trim()});
    r.appendChild(b);
  });
}
NF45_AFTER.push(() => { try{ nf88Head(); nf88MsgTools(); }catch(e){} });
setInterval(() => { try{ if(document.querySelector('#page-messages.active')){ nf88Head(); nf88MsgTools(); } }catch(e){} }, 900);

/* ================= NEW ORDER: tap items, or use their usual, or read their message ================= */
let NF88O = null;
function nf88OrdCtx(){ // the older helpers read NFW for side and who
  NFW = Object.assign({side: NF88O.sell ? 'sell' : 'buy', step: 3, who: NF88O.who, name: NF88O.name || '', phone: '', email: '', leadId: null, tentative: false, how: 'type', text: '', rows: [], ref: '', neededBy: '', address: '', vat: false, photo: null, search: '', reading: false, err: '', result: null, newWho: !NF88O.who && !!NF88O.name, addQ: ''}, NFW && NFW._nf88 ? {} : {}); NFW._nf88 = true;
}
function nf88Items(){
  if(!NF88O.who && !NF88O.sell) return [];
  nf88OrdCtx(); let c = []; try{ c = nfwCands(); }catch(e){}
  const past = {}; const mine = p => NF88O.sell ? (p.supplierId === ME_SUPPLIER && p.buyerId === NF88O.who) : (p.buyerId === ME_BUYER && p.supplierId === NF88O.who);
  try{ purchaseOrders.filter(p => NF88O.who && mine(p) && !['draft', 'cancelled'].includes(p.status)).forEach(p => (p.lineItems || []).forEach(li => { const k = String(li.product).toLowerCase(); past[k] = past[k] || {n: 0, last: 0, d: ''}; past[k].n++; if(String(p.createdDate) >= past[k].d){ past[k].d = String(p.createdDate); past[k].last = li.qty; } })); }catch(e){}
  const stock = {}; try{ (inventoryData || []).forEach(i => { stock[String(i.name).toLowerCase()] = i; }); }catch(e){}
  return c.map(x => { const k = x.product.toLowerCase(), p = past[k], s = stock[k]; return Object.assign({}, x, {usual: p ? p.n : 0, last: p ? p.last : 0, unit: x.unit || (s && s.unit) || 'pc', onHand: s ? Number(s.onHand) : null}); })
    .sort((a, b) => (b.usual - a.usual) || a.product.localeCompare(b.product));
}
function nf88Ord(o){
  o = o || {}; const conv = nf88Conv();
  let who = o.who || null, name = o.name || '';
  if(who && /^vb_/.test(who)) { name = name || (conv && conv.name) || ''; who = null; }
  if(who && !name){ const L = o.sell ? (buyersData || []) : (suppliersData || []); const x = L.find(b => b.id === who); name = x ? x.name : ((conv && conv.name) || ''); }
  NF88O = {sell: o.sell !== false, who, name: String(name).replace(/<[^>]+>/g, ''), lines: {}, q: '', need: '', inline: !!o.inline && !!document.querySelector('#page-messages.active .msg-thread'), notes: [], done: null, src: o.text || ''};
  if(o.text) nf88FromText(o.text, true);
  nf88Show();
}
function nf88Close(){
  const p = document.getElementById('nf88OB'); if(p && p.classList.contains('inl')) p.remove(); else slClose('nf88Ord');
  document.querySelectorAll('#page-messages .msg-thread.nf88-on').forEach(t => t.classList.remove('nf88-on')); NF88O = null;
}
function nf88Show(){
  if(NF88O.inline){
    const th = document.querySelector('#page-messages.active .msg-thread'); let p = document.getElementById('nf88OB');
    if(!p || !p.classList.contains('inl')){ if(p) p.remove(); p = document.createElement('section'); p.id = 'nf88OB'; p.className = 'nf88-ob inl'; p.setAttribute('aria-label', 'New order');
      const comp = th.querySelector('.msg-composer'); comp.before(p); }
    th.classList.add('nf88-on'); nf88Paint();
    const b = document.getElementById('threadBody'); if(b) setTimeout(() => { b.scrollTop = b.scrollHeight; }, 60);
  } else {
    nf45Pop('nf88Ord', NF88O.sell ? 'New order' : 'Order from a supplier', `<div id="nf88OB" class="nf88-ob"></div>`, '', {wide: true});
    nf88Paint();
  }
}
function nf88Total(){ return Object.values(NF88O.lines).reduce((a, l) => a + (Number(l.qty) || 0) * (Number(l.price) || 0), 0); }
function nf88Count(){ return Object.values(NF88O.lines).filter(l => Number(l.qty) > 0).length; }
function nf88Paint(keepFocus){
  const el = document.getElementById('nf88OB'); if(!el || !NF88O) return; const s = NF88O;
  if(s.done){ el.innerHTML = nf88DoneHtml(); return; }
  const people = s.sell ? (buyersData || []) : (suppliersData || []);
  const whoBox = s.who || s.name ? `<div class="who"><b>${nf88E(s.name || 'New customer')}</b>${s.inline ? '' : `<button type="button" class="lk" onclick="NF88O.who=null; NF88O.name=''; nf88Paint()">Change</button>`}</div>`
    : `<div class="pick"><label for="nf88Who">${s.sell ? 'Who is ordering?' : 'Which supplier?'}</label><select id="nf88Who" onchange="nf88SetWho(this.value)"><option value="">Choose…</option>${people.slice().sort((a, b) => a.name.localeCompare(b.name)).map(b => `<option value="${nf88E(b.id)}">${nf88E(b.name)}</option>`).join('')}${s.sell ? '<option value="__new">+ Someone new</option>' : ''}</select></div>`;
  const items = (s.who || s.name) ? nf88Items() : [];
  const q = s.q.trim().toLowerCase(), list = q ? items.filter(i => i.product.toLowerCase().includes(q)) : items;
  const usual = list.filter(i => i.usual), rest = list.filter(i => !i.usual);
  const row = i => { const l = s.lines[i.product] || {}, n = Number(l.qty) || 0, k = nf88E(JSON.stringify(i.product));
    return `<div class="it${n ? ' on' : ''}"><button type="button" class="nm" onclick='nf88Add(${k}, 1)'><b>${nf88E(i.product)}</b><small>${i.price ? nf88P(i.price) + ' / ' + nf88E(i.unit) : 'No price yet'}${i.usual && i.last ? ` · last time ${i.last}` : ''}${s.sell && i.onHand != null && i.onHand <= 5 ? ` · <em>${i.onHand <= 0 ? 'out of stock' : i.onHand + ' left'}</em>` : ''}</small></button>
      <div class="st">${n ? `<button type="button" aria-label="One less" onclick='nf88Add(${k}, -1)'>−</button><input type="number" min="0" inputmode="numeric" value="${n}" aria-label="How many ${nf88E(i.product)}" onchange='nf88Set(${k}, this.value)'>` : ''}<button type="button" class="pl" aria-label="One more" onclick='nf88Add(${k}, 1)'>+</button></div></div>`; };
  const chosen = Object.entries(s.lines).filter(([, l]) => Number(l.qty) > 0);
  const lastPo = s.who ? purchaseOrders.filter(p => s.sell ? (p.supplierId === ME_SUPPLIER && p.buyerId === s.who) : (p.buyerId === ME_BUYER && p.supplierId === s.who)).filter(p => !['draft', 'cancelled'].includes(p.status)).sort((a, b) => String(b.createdDate).localeCompare(String(a.createdDate)))[0] : null;
  const today = APP_TODAY, tom = addDaysIso(APP_TODAY, 1);
  el.innerHTML = `<div class="hd">${s.inline ? `<span class="tt">${s.sell ? 'New order' : 'Order from them'}</span>` : ''}${whoBox}${s.inline ? `<button type="button" class="x" aria-label="Close" onclick="nf88Close()">✕</button>` : ''}</div>
    ${(s.who || s.name) ? `<div class="qs">${lastPo ? `<button type="button" class="q" onclick="nf88Usual()">↻ Same as last order <small>${nf88E(nffShort ? nffShort(lastPo.createdDate) : lastPo.createdDate)}</small></button>` : ''}
        <button type="button" class="q" onclick="nf88FromChat()">💬 ${s.inline ? 'Read their last message' : 'Paste their message'}</button>
        <div class="srch"><input id="nf88Q" type="search" placeholder="Search your items…" value="${nf88E(s.q)}" oninput="NF88O.q=this.value; nf88Paint(true)" aria-label="Search items"></div></div>
      ${s.notes.length ? `<div class="nt"><b>Couldn't match ${s.notes.length === 1 ? 'this' : 'these'} — tap to search:</b> ${s.notes.map((t, i) => `<button type="button" onclick="NF88O.q=${nf88E(JSON.stringify(t.split(' ').filter(w => !/\d/.test(w)).slice(0, 2).join(' ')))}; NF88O.notes.splice(${i},1); nf88Paint()">“${nf88E(t)}”</button>`).join('')}</div>` : ''}
      <div class="ls">${usual.length ? `<h4>★ ${s.sell ? 'They usually order' : 'You usually order'}</h4>${usual.map(row).join('')}` : ''}${rest.length ? `<h4>${usual.length ? 'Everything else' : 'Your items'}</h4>${rest.map(row).join('')}` : ''}${!list.length ? `<p class="em">${q ? `No item called “${nf88E(s.q)}”. <button type="button" class="lk" onclick='nf88Add(${nf88E(JSON.stringify(s.q.trim()))}, 1, true)'>Add “${nf88E(s.q.trim())}” as a new item</button>` : 'No items yet. Add your items on the Stock page first.'}</p>` : ''}</div>
      <div class="ft">
        <div class="sum">${chosen.length ? `<div class="ch">${chosen.map(([p, l]) => `<span>${nf88E(l.qty)} × ${nf88E(p)}</span>`).join('')}</div>` : '<div class="ch none">Tap items above to add them.</div>'}
          <div class="when"><span>Needed</span>${[['', 'Any day'], [today, 'Today'], [tom, 'Tomorrow']].map(([d, l]) => `<button type="button" class="${s.need === d ? 'on' : ''}" onclick="NF88O.need='${d}'; nf88Paint()">${l}</button>`).join('')}<input type="date" min="${today}" value="${s.need && s.need !== today && s.need !== tom ? s.need : ''}" onchange="NF88O.need=this.value; nf88Paint()" aria-label="Pick a date"></div></div>
        <div class="go"><div class="tot"><small>${nf88Count()} item${nf88Count() === 1 ? '' : 's'}</small><b>${nf88P(nf88Total())}</b></div>
          ${s.inline && s.sell ? `<button type="button" class="nf82-btn s" ${chosen.length ? '' : 'disabled'} onclick="nf88Save(false)">Save only</button><button type="button" class="nf82-btn p" ${chosen.length ? '' : 'disabled'} onclick="nf88Save(true)">Save &amp; send to ${nf88E((s.name || '').split(' ')[0] || 'them')}</button>`
            : `<button type="button" class="nf82-btn p" ${chosen.length ? '' : 'disabled'} onclick="nf88Save(false)">Save order</button>`}</div>
      </div>` : ''}`;
  if(keepFocus){ const f = document.getElementById('nf88Q'); if(f){ f.focus(); const v = f.value; f.setSelectionRange(v.length, v.length); } }
}
function nf88SetWho(v){ if(v === '__new'){ const n = prompt('Customer name'); if(!n || !n.trim()) return; NF88O.who = null; NF88O.name = n.trim().slice(0, 80); } else { const L = NF88O.sell ? buyersData : suppliersData; const x = (L || []).find(b => b.id === v); NF88O.who = v || null; NF88O.name = x ? x.name : ''; } nf88Paint(); }
function nf88Price(product){ const i = nf88Items().find(x => x.product === product); return i ? {price: i.price || 0, unit: i.unit} : {price: 0, unit: 'pc'}; }
function nf88Add(product, d, isNew){ const l = NF88O.lines[product] || Object.assign({qty: 0}, isNew ? {price: 0, unit: 'pc', isNew: true} : nf88Price(product)); l.qty = Math.max(0, (Number(l.qty) || 0) + d); NF88O.lines[product] = l; if(isNew) NF88O.q = ''; nf88Paint(); }
function nf88Set(product, v){ const l = NF88O.lines[product] || Object.assign({qty: 0}, nf88Price(product)); l.qty = Math.max(0, Number(String(v).replace(/,/g, '')) || 0); NF88O.lines[product] = l; nf88Paint(); }
function nf88Usual(){
  nf88OrdCtx(); let rows = []; try{ rows = nfwUsualRows(); }catch(e){}
  rows.forEach(r => { if(!r.product || !(Number(r.qty) > 0)) return; NF88O.lines[r.product] = {qty: Number(r.qty), price: Number(r.price) || nf88Price(r.product).price, unit: r.unit || nf88Price(r.product).unit}; });
  nf88Paint(); showToast(rows.length ? 'Filled in their last order. Change anything you need.' : 'No past order to copy.', rows.length ? 'success' : 'warn');
}
function nf88FromText(text, quiet){
  nf88OrdCtx(); let parsed = {rows: []}; try{ parsed = nfwParse(text); }catch(e){}
  if(!parsed.rows.length){ if(!quiet) showToast('No items found in that message. Tap the items instead.', 'warn'); return 0; }
  let rows = []; try{ rows = nfwRowsFrom(parsed); }catch(e){}
  let n = 0; rows.forEach(r => { if(r.product && (r.conf === 'ok' || r.conf === 'saved' || r.conf === 'high' || r.conf === 'sure' || !r.options || r.options.length <= 1)){ const pr = nf88Price(r.product); const l = NF88O.lines[r.product] || {qty: 0, price: r.price || pr.price, unit: r.unit || pr.unit}; l.qty = (Number(l.qty) || 0) + (Number(r.qty) || 1); NF88O.lines[r.product] = l; n++; } else NF88O.notes.push(String(r.raw || r.words || '').slice(0, 60)); });
  if(parsed.neededRaw && typeof colParseDate === 'function'){ const d = colParseDate(parsed.neededRaw); if(d && d >= APP_TODAY) NF88O.need = d; }
  if(!quiet) showToast(n ? `Read ${n} item${n === 1 ? '' : 's'} from their message. Check the amounts.` : 'Some items need you to pick them.', n ? 'success' : 'warn');
  return n;
}
function nf88FromChat(){
  if(NF88O.inline){ const conv = nf88Conv(); let ms = []; try{ const ths = nf36vLinkedFor(conv); ms = ths.length ? nf36vMerged(conv, ths) : conv.messages; }catch(e){ ms = (conv && conv.messages) || []; }
    const them = ms.filter(m => m.from === 'them').map(m => (m._plain || (m.vb && m.vb.body) || String(m.text || '').replace(/<[^>]+>/g, ''))).filter(t => /\d/.test(t)); const t = them.pop();
    if(!t){ showToast('No order found in their messages. Tap the items instead.', 'warn'); return; } nf88FromText(t); nf88Paint(); return; }
  const t = prompt('Paste their message (from Viber, Messenger or a text):'); if(t && t.trim()){ nf88FromText(t); nf88Paint(); }
}
async function nf88Save(send){
  const s = NF88O; const chosen = Object.entries(s.lines).filter(([, l]) => Number(l.qty) > 0); if(!chosen.length) return;
  if(!s.who && !s.name){ showToast('Pick who the order is for.', 'warn'); return; }
  nf88OrdCtx(); NFW.neededBy = s.need || ''; NFW.rows = chosen.map(([p, l]) => ({raw: p, words: p, qty: Number(l.qty), unit: l.unit || null, product: l.isNew ? '' : p, isNew: !!l.isNew, conf: 'ok', options: [], price: Number(l.price) || 0, their: null}));
  if(chosen.some(([, l]) => l.isNew)) NFW.rows.forEach((r, i) => { if(r.isNew) r.words = chosen[i][0]; });
  try{ nfwPrefillAddr(); }catch(e){}
  const rn = window.nfwRender; window.nfwRender = function(){}; try{ nfwRender = window.nfwRender; }catch(e){}
  try{ await nfwCreate(); }catch(e){ console.warn(e); } finally { window.nfwRender = rn; try{ nfwRender = rn; }catch(e){} }
  const res = NFW && NFW.result; if(!res){ showToast("Couldn't save the order. Try again.", 'error'); return; }
  s.done = res;
  if(send && s.inline){ const no = String(res.poNumber || '').replace(/^PO-\d{4}-/, ''); const inp = document.getElementById('msgInput');
    const need = s.need ? (s.need === APP_TODAY ? 'today' : s.need === addDaysIso(APP_TODAY, 1) ? 'tomorrow' : bkDayLabel(s.need)) : '';
    if(inp){ inp.value = `Got your order po ✅ (Order ${no})\n${chosen.map(([p, l]) => `• ${l.qty} ${l.unit || ''} ${p}${l.price ? ' — ' + nf88P(l.qty * l.price) : ''}`.replace(/\s+/g, ' ').replace('• ', '• ')).join('\n')}\nTotal: ${nf88P(nf88Total())}${need ? `\nWe'll deliver ${need}.` : ''}\nSalamat po!`; try{ sendMessage(); }catch(e){} } }
  nf88Paint();
}
function nf88DoneHtml(){ const r = NF88O.done, sell = NF88O.sell, no = String(r.poNumber || '').replace(/^PO-\d{4}-/, 'Order ');
  return `<div class="dn"><span class="ok">✓</span><div><b>${nf88E(no)} saved</b><small>${nf88E(r.who || NF88O.name)} · ${nf88P(r.total || nf88Total())}${NF88O.inline && sell ? ' · it’s in Delivery orders' : ''}</small></div>
    <div class="ac"><button type="button" class="nf82-btn s" onclick="const id='${r.poId}'; nf88Close(); openOrderDetailModal(id, ${sell})">See the order</button><button type="button" class="nf82-btn p" onclick="nf88Close()">Done</button></div></div>`; }

/* every "new order" button in Nifti now opens this */
(function(){
  if(typeof nfwOpen !== 'function') return; const old = nfwOpen; window._nf88OldWizard = old;
  nfwOpen = function(side, prefill){ const p = prefill || {}; if(p.leadId || p.tentative) return old.apply(this, arguments);
    nf88Ord({sell: side === 'sell', who: p.buyerId || p.supplierId || null, name: p.name || '', text: p.text || '', inline: !!document.querySelector('#page-messages.active .msg-thread') && !!(p.buyerId || p.supplierId)}); };
  window.nfwOpen = nfwOpen;
  window.openCustomerPoImport = function(prefill){ nfwOpen('sell', prefill); };
  window.openPasteOrderModal = function(){ if(typeof requirePermission === 'function' && !requirePermission('sendOrder')) return; nfwOpen('buy'); };
})();
