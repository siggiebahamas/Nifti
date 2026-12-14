/* ===== R123 ===== Messages orders, order popup, Getting started, routes, landing, profit check-up */

/* =================== Messages =================== */
function nf123E(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c])); }
function nf123Ic(p, s){ return `<svg viewBox="0 0 24 24" width="${s || 18}" height="${s || 18}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`; }
function nf123No(po){ return String((po && (po.poNumber || po.po_number)) || '').replace(/^PO-\d{4}-/, ''); }
const NF123 = {};

// Archived always sits right under Follow-ups
function nf123ArchPos(){ const nav = document.getElementById('nf39Fold'); if(!nav) return; const a = nav.querySelector('[data-f="arch"]'), f = nav.querySelector('.nf86-fu'); if(a && f && f.nextElementSibling !== a) f.after(a); }
try{ const _nv123 = nf39Nav; nf39Nav = function(){ const r = _nv123.apply(this, arguments); try{ nf123ArchPos(); }catch(e){} return r; }; window.nf39Nav = nf39Nav; }catch(e){}

// "Order link" card: the second sentence on its own line
try{ const _olp123 = nf99OlPaint; nf99OlPaint = function(){ const r = _olp123.apply(this, arguments); const s = document.querySelector('#nf99Ol .chs .ch small'); if(s && /Your items and prices\. Their name is filled in\./.test(s.textContent)) s.innerHTML = 'Your items and prices.<br>Their name is filled in.'; return r; }; window.nf99OlPaint = nf99OlPaint; }catch(e){}

// order filter: All messages + the 3 that matter (open first, newest first) + every order in a dropdown
const NF123_OPEN = s => !/^(paid|closed|cancel|done|complete|received|rejected)/i.test(String(s || ''));
const NF123_ST = s => ({draft: 'Draft', sent: 'Waiting', confirmed: 'Confirmed', accepted: 'Confirmed', shipped: 'On the way', in_transit: 'On the way', delivered: 'Delivered', invoiced: 'Billed', billed: 'Billed', paid: 'Paid', closed: 'Closed', cancelled: 'Cancelled'})[String(s || '').toLowerCase()] || (s ? String(s).replace(/_/g, ' ') : '');
function nf123PoSort(list){ return list.slice().sort((a, b) => String(b.createdAt || b.created_at || b.createdDate || '').localeCompare(String(a.createdAt || a.created_at || a.createdDate || '')) || nf123No(b).localeCompare(nf123No(a))); }
try{ renderMsgPoTabs = function(conv){ const tabsEl = document.getElementById('msgPoTabs'); if(!tabsEl) return; const all = nf123PoSort(getConvRelatedPOs(conv) || []);
    if(!all.length){ tabsEl.innerHTML = ''; return; }
    const sel = msgPoFilter !== 'all' ? all.find(p => p.poNumber === msgPoFilter) : null, open = all.filter(p => NF123_OPEN(p.status));
    const pick = [sel || open[0] || all[0]];
    const tab = p => `<div class="msg-po-tab ${msgPoFilter === p.poNumber ? 'active' : ''}" onclick="setMsgPoFilter('${nf123E(p.poNumber)}')">Order ${nf123E(nf123No(p))}</div>`;
    tabsEl.innerHTML = `<div class="msg-po-tab ${msgPoFilter === 'all' ? 'active' : ''}" onclick="setMsgPoFilter('all')">All</div>${pick.map(tab).join('')}${all.length > pick.length ? `<button type="button" class="msg-po-tab nf123-more" onclick="nf123PoMenu(this)">${all.length} orders ${nf123Ic('<path d="m6 9 6 6 6-6"/>', 16)}</button>` : ''}`; };
  window.renderMsgPoTabs = renderMsgPoTabs; }catch(e){ console.warn('nf123 tabs', e); }
function nf123PoMenu(btn){ const old = document.getElementById('nf123PoM'); if(old){ old.remove(); return; } const conv = getActiveConv(); if(!conv) return; const all = nf123PoSort(getConvRelatedPOs(conv) || []);
  const m = document.createElement('div'); m.id = 'nf123PoM'; m.setAttribute('role', 'menu');
  const row = p => `<button type="button" class="${msgPoFilter === p.poNumber ? 'on' : ''}" data-q="${nf123E(nf123No(p) + ' ' + NF123_ST(p.status)).toLowerCase()}" onclick="document.getElementById('nf123PoM').remove(); setMsgPoFilter('${nf123E(p.poNumber)}')"><b>Order ${nf123E(nf123No(p))}</b><span class="${NF123_OPEN(p.status) ? 'op' : ''}">${nf123E(NF123_ST(p.status))}</span></button>`;
  m.innerHTML = `${all.length > 8 ? '<input type="search" placeholder="Find an order number" oninput="const q=this.value.toLowerCase(); this.parentElement.querySelectorAll(\'button[data-q]\').forEach(b => b.hidden = !b.dataset.q.includes(q))">' : ''}<div class="ls"><button type="button" class="${msgPoFilter === 'all' ? 'on' : ''}" onclick="document.getElementById('nf123PoM').remove(); setMsgPoFilter('all')"><b>All messages</b></button>${all.map(row).join('')}</div>`;
  document.body.appendChild(m); const r = btn.getBoundingClientRect(), w = Math.min(300, innerWidth - 24); m.style.width = w + 'px'; m.style.left = Math.max(12, Math.min(innerWidth - w - 12, r.right - w)) + 'px'; m.style.top = Math.round(r.bottom + 6) + 'px';
  const i = m.querySelector('input'); if(i) setTimeout(() => i.focus(), 30); }
document.addEventListener('click', e => { const m = document.getElementById('nf123PoM'); if(m && !e.target.closest('#nf123PoM, .nf123-more')) m.remove(); }, true);

// order builder in a chat: "Send order", closes when you switch chats, posts an Order card, then a short summary
try{ const _fh123 = nf95FootHtml; nf95FootHtml = function(){ let h = _fh123.apply(this, arguments); const s = NF88O; if(s && s.inline && !s.walkin){
      h = h.replace(/>Save &amp; send</, '>Send order<').replace(/onclick="nf95Save\(false\)">Save order</, 'onclick="nf95Save(true)">Send order<'); } return h; }; window.nf95FootHtml = nf95FootHtml; }catch(e){}
function nf123OrderMsg(no, who, lines, total, need, sell){ const items = lines.map(([p, l]) => `• ${l.qty} ${l.unit || ''} ${p}`.replace(/\s+/g, ' ')).join('\n');
  return `🧾 New order ${no}\n${sell ? 'For' : 'From'}: ${who}\n${items}\nTotal: ${nf88P(total)}${need ? `\nNeeded by: ${need}` : ''}`; }
try{ const _sv123 = nf88Save; nf88Save = async function(send){ const s = NF88O; if(!s || !s.inline || s.walkin) return _sv123.apply(this, arguments);
    const lines = Object.entries(s.lines || {}).filter(([, l]) => Number(l.qty) > 0).map(([p, l]) => [p, Object.assign({}, l)]); const total = nf88Total(), who = s.name || (nf119Name && nf119Name(getActiveConv())) || '';
    const need = s.need ? (s.need === APP_TODAY ? 'today' : s.need === addDaysIso(APP_TODAY, 1) ? 'tomorrow' : (typeof bkDayLabel === 'function' ? bkDayLabel(s.need) : s.need)) : '';
    const r = await _sv123.call(this, false); const d = NF88O && NF88O.done; if(!d) return r;
    d._lines = lines; d._total = total; d._need = need; d._sent = !!send;
    if(send){ const no = nf123No({poNumber: d.poNumber}); const inp = document.getElementById('msgInput'); if(inp){ const keep = inp.value; inp.value = nf123OrderMsg(no, who, lines, total, need, s.sell); try{ sendMessage(); }catch(e){} const i2 = document.getElementById('msgInput'); if(i2 && keep) i2.value = keep; } }
    try{ document.querySelectorAll('#page-messages .msg-thread.nf88-on').forEach(t => t.classList.remove('nf88-on')); }catch(e){}
    try{ nf88Paint(); }catch(e){} return r; }; window.nf88Save = nf88Save; }catch(e){ console.warn('nf123 save', e); }
try{ const _dh123 = nf88DoneHtml; nf88DoneHtml = function(){ const r = NF88O && NF88O.done; if(!r || r.walk || !NF88O.inline) return _dh123.apply(this, arguments);
    const lines = r._lines || [], no = nf123No({poNumber: r.poNumber}), sell = NF88O.sell, more = lines.length > 4 ? lines.length - 4 : 0;
    return `<div class="nf123-sum"><div class="hd"><span class="ok">✓</span><div class="t"><b>Order ${nf123E(no)} ${r._sent ? 'sent' : 'saved'}</b><small>${nf123E(r.who || NF88O.name || '')}${r._need ? ' · needed ' + nf123E(r._need) : ''}</small></div><strong>${nf88P(r.total || r._total || 0)}</strong></div>
      <ul>${lines.slice(0, 4).map(([p, l]) => `<li><span>${nf123E(l.qty)} ${nf123E(l.unit || '')}</span><b>${nf123E(p)}</b>${l.price ? `<em>${nf88P(l.qty * l.price)}</em>` : ''}</li>`).join('')}${more ? `<li class="mr">+ ${more} more</li>` : ''}</ul>
      <div class="ac"><button type="button" class="nf82-btn s" onclick="const id='${nf123E(r.poId)}'; nf88Close(); openOrderDetailModal(id, ${sell})">Open order</button><button type="button" class="nf82-btn p" onclick="nf88Close()">Done</button></div></div>`; }; window.nf88DoneHtml = nf88DoneHtml; }catch(e){}
try{ const _scx123 = window.selectConversation; const w = function(id){ try{ if(typeof NF88O !== 'undefined' && NF88O && NF88O.inline && String(activeConvId) !== String(id)) nf88Close(); }catch(e){} return _scx123.apply(this, arguments); }; Object.keys(_scx123).forEach(k => { w[k] = _scx123[k]; }); window.selectConversation = w; try{ selectConversation = w; }catch(e){} }catch(e){}

// the Order card in the chat (both sides see it; on Viber it reads as plain text)
function nf123OrderCards(){ const tb = document.getElementById('threadBody'); if(!tb) return; const conv = getActiveConv && getActiveConv();
  tb.querySelectorAll('.msg-bubble-row').forEach(row => { const bub = row.querySelector('.msg-bubble'); if(!bub || bub.dataset.n123) return; const txEl = bub.querySelector('.nf36v-tx') || bub; const tx = txEl.textContent || '';
    const m = tx.match(/^🧾 New order (\S+)/); if(!m){ bub.dataset.n123 = '-'; return; } bub.dataset.n123 = '1';
    const ln = tx.split('\n').slice(1), who = (ln.find(x => /^(For|From):/.test(x)) || '').replace(/^(For|From):\s*/, ''), items = ln.filter(x => /^•/.test(x)).map(x => x.replace(/^•\s*/, '')), total = (ln.find(x => /^Total:/.test(x)) || '').replace(/^Total:\s*/, ''), need = (ln.find(x => /^Needed by:/.test(x)) || '').replace(/^Needed by:\s*/, '');
    let po = null; try{ po = (getConvRelatedPOs(conv) || []).find(p => nf123No(p) === m[1]); }catch(e){}
    const me = row.classList.contains('me');
    const html = `<div class="nf31-ins green nf123-oc"><div class="nf31-ins-h">${nf123Ic('<path d="M6 2h12v20l-3-2-3 2-3-2-3 2z"/><path d="M9 7h6M9 11h6M9 15h4"/>', 15)}<span>${me ? 'Order sent' : 'New order for you'}</span></div><div class="nf31-ins-b"><b>Order ${nf123E(m[1])}</b>${who ? ` · ${nf123E(who)}` : ''}<ul>${items.slice(0, 5).map(x => `<li>${nf123E(x)}</li>`).join('')}${items.length > 5 ? `<li>+ ${items.length - 5} more</li>` : ''}</ul><div class="ft">${total ? `<strong>${nf123E(total)}</strong>` : ''}${need ? `<span>Needed by ${nf123E(need)}</span>` : ''}</div></div>${po ? `<div class="nf31-ins-a"><button type="button" onclick="openOrderDetailModal('${nf123E(po.id)}', ${po.supplierName === (conv && conv.name) ? 'false' : 'true'})">Open order ${nf123E(m[1])}</button></div>` : ''}</div>`;
    if(txEl === bub){ bub.innerHTML = html; } else { txEl.innerHTML = html; }
    bub.classList.add('nf123-ob'); }); }
function nf123MsgPass(){ if(!document.querySelector('#page-messages.active')) return; try{ nf123ArchPos(); nf123OrderCards(); nf123SumFit(); }catch(e){ console.warn('nf123 msg', e); } }
function nf123SumFit(){ const ob = document.getElementById('nf88OB'); if(!ob) return; const on = !!ob.querySelector('.nf123-sum'); ob.classList.toggle('nf123-sumw', on); if(on){ const th = document.getElementById('threadBody'); if(th) th.scrollTop = th.scrollHeight; } }
try{ new MutationObserver(() => { const ob = document.getElementById('nf88OB'); if(ob && !!ob.querySelector('.nf123-sum') !== ob.classList.contains('nf123-sumw')) nf123SumFit(); }).observe(document.body, {childList: true, subtree: true}); }catch(e){}
try{ const _rt123 = renderThread; const rt = function(){ const r = _rt123.apply(this, arguments); try{ nf123OrderCards(); }catch(e){} return r; }; Object.keys(_rt123).forEach(k => { rt[k] = _rt123[k]; }); window.renderThread = rt; try{ renderThread = rt; }catch(e){} }catch(e){}
try{ NF45_AFTER.push(nf123MsgPass); }catch(e){}
(window.NF_TIDY = window.NF_TIDY || []).push(nf123MsgPass);
/* ---------- Order popup: no fade or jump to the top on each tap; yellow Back button that points at what still needs filling ---------- */
const NF123_SC = ['#nffBody', '#orderDetailModal .nf91-split', '#orderDetailModal .nf91-tlp', '#orderDetailModal .modal-content'];
try{ const _nr123 = nffRender; nffRender = function(o){ const m = document.getElementById('orderDetailModal');
    const same = !!(o && m && NFF.id === o.id && !m.classList.contains('hidden') && m.querySelector('.nff'));
    const keep = same ? NF123_SC.map(s => { const e = document.querySelector(s); return e ? e.scrollTop : null; }) : null;
    if(m) m.classList.toggle('nf123-re', same);
    const r = _nr123.apply(this, arguments);
    if(keep){ const put = () => NF123_SC.forEach((s, i) => { const e = document.querySelector(s); if(e && keep[i] != null && Math.abs(e.scrollTop - keep[i]) > 1) e.scrollTop = keep[i]; }); put(); requestAnimationFrame(put); setTimeout(put, 80); }
    return r; }; window.nffRender = nffRender; }catch(e){ console.warn('nf123 nff', e); }
function nf123Point(){ const o = getPO(NFF.id); if(!o) return; let miss = []; try{ miss = nffMissing(o, nffSpec(o, NFF.sell)); }catch(e){}
  document.querySelectorAll('#orderDetailModal .nf123-hl').forEach(x => x.classList.remove('nf123-hl'));
  if(miss.length){ const t = miss[0]; const el = document.querySelector(`#nffBody [data-t="${t.type === 'sign' ? 'sig' : t.type === 'count' ? 'count' : t.id}"]`); if(el){ el.scrollIntoView({behavior: 'smooth', block: 'center'}); void el.offsetWidth; el.classList.add('nf123-hl'); setTimeout(() => el.classList.remove('nf123-hl'), 2600); return; } }
  const b = document.querySelector('#orderDetailModal .nff-foot .nff-btn1, #orderDetailModal .nff-btn1'); if(b){ b.scrollIntoView({behavior: 'smooth', block: 'center'}); void b.offsetWidth; b.classList.add('nf123-hl'); setTimeout(() => b.classList.remove('nf123-hl'), 2600); } }
document.addEventListener("click", e => { const b = e.target.closest && e.target.closest('#orderDetailModal [data-nff="back"]'); if(!b) return; setTimeout(nf123Point, 60); }, true);
/* ---------- Getting started guide: gentle highlight, no sample text in guided boxes, last step says Done ---------- */
try{ const _d123 = nf118Draw; nf118Draw = function(el, st, i, G){ const r = _d123.apply(this, arguments); try{
    document.querySelectorAll('#nf83Bring input, #nf83Bring textarea').forEach(x => x.classList.add('nf123-noph'));
    if(el && /^(INPUT|TEXTAREA)$/.test(el.tagName)) el.classList.add('nf123-noph');
    const tip = document.querySelector('#nf118G .tip'); if(tip && i === G.steps.length - 1){ const lk = tip.querySelector('.tf .nf82-lk'), p = tip.querySelector('.tf .nf82-btn.p');
      if(p){ p.textContent = 'Done'; if(lk) lk.hidden = true; } else if(lk){ lk.textContent = 'Done'; lk.classList.add('nf123-done'); } }
  }catch(e){} return r; }; window.nf118Draw = nf118Draw; }catch(e){}
/* ---------- Shipping routes: pick which orders go, count always matches the labels, "Add a person", edit riders ---------- */
const NF123R = {sel: new Set(), scope: false, ed: false};
try{ const _ready123 = nf75Ready; window.nf123ReadyAll = _ready123;
  nf75Ready = function(){ const all = _ready123.apply(this, arguments); return NF123R.scope ? all.filter(p => NF123R.sel.has(p.id)) : all; }; window.nf75Ready = nf75Ready; }catch(e){ console.warn('nf123 ready', e); }
function nf123Hidden(){ let a = []; try{ a = (bkSettings().route_hidden_riders || []).map(String); }catch(e){} NF123R.hid = NF123R.hid || {}; Object.keys(NF123R.hid).forEach(k => { if(NF123R.hid[k] && !a.includes(k)) a.push(k); if(!NF123R.hid[k]) a = a.filter(x => x !== k); }); return a; }
async function nf123HideRider(id, hide){ id = String(id); NF123R.hid = NF123R.hid || {}; NF123R.hid[id] = !!hide; const cur = new Set(nf123Hidden());
  const r = document.getElementById('nf76Rider'); if(hide && r && r.value === id){ try{ nf121RSel(r, ''); }catch(e){ r.value = ''; r.dispatchEvent(new Event('change', {bubbles: true})); } try{ NF121R.r = ''; }catch(e){} }
  nf123RoutesPass(); try{ nf117Conf(); }catch(e){}
  try{ await bkSaveSettings({route_hidden_riders: [...cur]}); }catch(e){} if(hide){ const m = (nf75Team() || []).find(x => String(x.id) === String(id)); const msg = `${m ? String(m.name).split(' ')[0] : 'Rider'} removed from riders.`; if(typeof nf119Undo === 'function') nf119Undo(msg, () => nf123HideRider(id, false)); else showToast(msg, 'success'); } }
function nf123Pick(id){ NF123R.sel.has(id) ? NF123R.sel.delete(id) : NF123R.sel.add(id); nf123RoutesPass(); try{ nf117Conf(); }catch(e){} }
function nf123PickAll(on){ const all = window.nf123ReadyAll ? nf123ReadyAll() : nf75Ready(); NF123R.sel = new Set(on ? all.map(p => p.id) : []); nf123RoutesPass(); try{ nf117Conf(); }catch(e){} }
function nf123RoutesPass(){ try{ const box = document.querySelector('#page-routes.active .nf76-ready'); if(!box) return;
  const all = window.nf123ReadyAll ? nf123ReadyAll() : [], ids = all.map(p => p.id); [...NF123R.sel].forEach(id => { if(!ids.includes(id)) NF123R.sel.delete(id); });
  let lab = box.querySelector('.nf115-labels'); const idOf = a => ((((a.querySelector('.send') || {}).getAttribute || (() => ''))
    .call(a.querySelector('.send') || a, 'onclick') || '').match(/nf115SendOne\('([^']+)'/) || [])[1] || '';
  if(lab){ const have = [...lab.querySelectorAll('.nf115-lb')].map(idOf); if(have.join('|') !== ids.join('|')){ const h = nf115Labels(); if(h){ lab.outerHTML = h; lab = box.querySelector('.nf115-labels'); } } }
  // header count and chips follow the same list as the labels
  const rh = box.querySelector('.nf116-rh'); if(rh && all.length){ const n = all.length, P = v => (typeof nf76P === 'function' ? nf76P(v) : '₱' + Math.round(v).toLocaleString('en-PH'));
    const tot = all.reduce((a, p) => a + (typeof poTotal === 'function' ? poTotal(p) : 0), 0), items = all.reduce((a, p) => a + (p.lineItems || []).reduce((b, l) => b + (Number(l.qty) || 0), 0), 0), stops = new Set(all.map(p => p.buyerId || p.buyerName)).size;
    const nb = rh.querySelector('.num b'), ns = rh.querySelector('.num span'); if(nb && nb.textContent !== String(n)) nb.textContent = n; if(ns) ns.textContent = 'order' + (n === 1 ? '' : 's');
    const set = (sel, b, word) => { const c = rh.querySelector(sel); if(!c) return; const html = `<b>${b}</b> ${word}`; if(c.innerHTML !== html) c.innerHTML = html; };
    set('.chips .c1', P(tot), 'of goods'); set('.chips .c2', items, 'item' + (items === 1 ? '' : 's')); set('.chips .c3', stops, 'stop' + (stops === 1 ? '' : 's'));
    const p = rh.querySelector('.tx p'); if(p && !p.dataset.n123){ p.dataset.n123 = 1; p.textContent = 'Tick the orders to send, pick who takes them and when, then send.'; } }
  // tick boxes on each label
  if(lab){ lab.querySelectorAll('.nf115-lb').forEach(a => { const id = idOf(a); if(!id) return; a.dataset.id = id; let pk = a.querySelector('.nf123-pk');
      if(!pk){ pk = document.createElement('button'); pk.type = 'button'; pk.className = 'nf123-pk'; pk.setAttribute('aria-label', 'Pick this order'); pk.innerHTML = nf123Ic('<path d="M20 6 9 17l-5-5"/>', 18); pk.onclick = ev => { ev.stopPropagation(); nf123Pick(id); }; const hd = a.querySelector('header'); (hd || a).prepend(pk); }
      const on = NF123R.sel.has(id); a.classList.toggle('nf123-on', on); pk.setAttribute('aria-pressed', on ? 'true' : 'false'); });
    let bar = box.querySelector('.nf123-pbar'); if(!bar){ bar = document.createElement('div'); bar.className = 'nf123-pbar'; lab.before(bar); }
    const k = NF123R.sel.size, n = all.length, html = `<b>${k ? `${k} of ${n} picked` : 'Tick the orders to send'}</b><span>${k < n ? `<button type="button" onclick="nf123PickAll(true)">Pick all ${n}</button>` : ''}${k ? `<button type="button" onclick="nf123PickAll(false)">Clear</button>` : ''}</span>`;
    if(bar.innerHTML !== html) bar.innerHTML = html; }
  // the main Send button sends only the picked orders
  const go = box.querySelector('.go .btn-primary'); if(go){ const k = NF123R.sel.size, t = k ? `Send ${k} picked order${k === 1 ? '' : 's'}` : 'Send picked orders'; if(go.textContent !== t) go.textContent = t; go.style.setProperty('display', 'inline-flex', 'important'); go.classList.toggle('nf123-off', !k); }
  // riders: hidden ones stay off the list; Edit shows red minus buttons; "Add a person" in yellow
  const who = box.querySelector('.nf116-who'); if(who){ const h4 = who.querySelector('h4'); if(h4 && !h4.querySelector('.nf123-ed')){ h4.classList.add('nf123-h4'); h4.insertAdjacentHTML('beforeend', `<button type="button" class="nf123-ed" onclick="NF123R.ed = !NF123R.ed; nf123RoutesPass()">Edit</button>`); }
    const eb = who.querySelector('.nf123-ed'); if(eb) eb.textContent = NF123R.ed ? 'Done' : 'Edit'; who.classList.toggle('nf123-edit', NF123R.ed);
    const hid = nf123Hidden(), r = document.getElementById('nf76Rider');
    who.querySelectorAll('.opts .rc[data-k="r"]').forEach(b => { const off = hid.includes(String(b.dataset.v)); b.hidden = off; b.classList.toggle('nf123-gone', off); if(off && b.classList.contains('on')) b.classList.remove('on');
      let mn = b.querySelector('.nf123-rm'); if(!mn){ mn = document.createElement('span'); mn.className = 'nf123-rm'; mn.setAttribute('role', 'button'); mn.setAttribute('aria-label', 'Remove from riders'); mn.innerHTML = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round"><path d="M6 12h12"/></svg>'; mn.addEventListener('click', ev => { ev.stopPropagation(); ev.preventDefault(); nf123HideRider(b.dataset.v, !b.classList.contains('nf123-gone')); }, true); b.appendChild(mn); }
      mn.title = b.classList.contains('nf123-gone') ? 'Put back on the list' : 'Remove from riders'; });
    const row1 = who.querySelector('.row'); let bk = who.querySelector('.nf123-bk'); const nHid = hid.filter(x => [...who.querySelectorAll('.opts .rc[data-k="r"]')].some(b => String(b.dataset.v) === x)).length;
    if(NF123R.ed && nHid){ if(!bk){ bk = document.createElement('button'); bk.type = 'button'; bk.className = 'nf123-bk'; bk.onclick = () => { hid.forEach(x => nf123HideRider(x, false)); }; (row1 || who).after(bk); } bk.textContent = `Bring back ${nHid} removed rider${nHid > 1 ? 's' : ''}`; } else if(bk) bk.remove();
    const se = who.querySelector('.nf122-se'); if(se && !se.dataset.n123){ se.dataset.n123 = 1; se.innerHTML = `<b>${nf123Ic('<path d="M12 5v14M5 12h14"/>', 18)}Add a person</b><small>Team or someone new</small>`; } }
  }catch(e){ console.warn('nf123 routes', e); } }
try{ const _cf123 = nf117Conf; nf117Conf = function(){ const s = document.getElementById('nf116Sum'); if(s && !NF123R.sel.size && document.querySelector('#page-routes.active .nf115-labels')){
      const html = `<span class="av">${nf123Ic('<path d="M9 11l3 3 8-8"/><path d="M20 12v6a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h9"/>', 22)}</span><span class="tx"><small>Not ready yet</small><b>Tick the orders to send</b><em>Tap the box on each label above.</em></span>`;
      s.classList.add('nf121-miss'); if(s.dataset.k !== html){ s.dataset.k = html; s.innerHTML = html; } return; }
    NF123R.scope = true; try{ return _cf123.apply(this, arguments); } finally { NF123R.scope = false; } }; window.nf117Conf = nf117Conf; }catch(e){}
try{ const _sr123 = nf76SendReady; nf76SendReady = function(){ if(!NF123R.sel.size){ showToast('Tick the orders to send first.', 'warn'); const b = document.querySelector('.nf123-pbar'); if(b){ b.classList.remove('nf121-flash'); void b.offsetWidth; b.classList.add('nf121-flash'); b.scrollIntoView({behavior: 'smooth', block: 'center'}); } return; }
    NF123R.scope = true; let r; try{ r = _sr123.apply(this, arguments); } finally { NF123R.scope = false; } return r; }; window.nf76SendReady = nf76SendReady; }catch(e){}
try{ const _b123 = nf75Board; nf75Board = function(){ const x = _b123.apply(this, arguments); setTimeout(nf123RoutesPass, 0); return x; }; window.nf75Board = nf75Board; }catch(e){}
NF45_AFTER.push(() => { if(document.querySelector('#page-routes.active')) nf123RoutesPass(); });
(window.NF_TIDY = window.NF_TIDY || []).push(() => { if(document.querySelector('#page-routes.active')) nf123RoutesPass(); });
/* ---------- Optional extras: titles beside the icon, everything else full width below, shorter copy, a price tag with character ---------- */
const NF123_EX = {
  setup: {t: 'We set up your whole shop for you', p: 'Send us your notebook, Excel or photos. We load it all in. Day one, Nifti already runs your shop.',
    li: ['Every item, price and stock count, loaded', 'Customers, suppliers and old utang brought in', 'GCash and bank QR on every bill', 'Reminders that chase late payers for you', 'Staff, riders and your online store, ready'],
    foot: 'Most money leaks start with a half-done setup.<br>We do it right the first time.', price: '₱3,500', per: 'one time'},
  check: {t: 'Monthly profit coaching', p: 'Pro gives you the profit coach in the app. Coaching adds a person: every month a Nifti coach goes through your numbers and emails you a straight-talk plan.',
    li: ['Missing cash and short counts, flagged', 'Late payers and what they really cost you', 'Slow stock sitting on your money', 'Items priced too low to earn', 'Your top 3 fixes for next month'],
    foot: 'Lands in your inbox every month. Cancel anytime.', price: '₱990', per: 'per month'}
};
function nf123ExHtml(){ const card = (k, cls) => { const x = NF123_EX[k], ic = (NF122_EX[k] || {}).ic || '';
    return `<div class="f6-ex ${cls} nf123-ex"><div class="hd"><div class="f6-ex-ic"><svg class="mi" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ic}</svg></div><b>${x.t}</b></div>
      <p class="ds">${x.p}</p><ul>${x.li.map(t => `<li><span>✓</span>${t}</li>`).join('')}</ul><p class="ft">${x.foot}</p>
      <div class="pr"><strong>${x.price}</strong><span>${x.per}</span></div></div>`; };
  return card('setup', 'warm') + card('check', 'green'); }
function nf123Extras(){ document.querySelectorAll('.f6-extras').forEach(x => { if(x.dataset.n123) return; x.dataset.n123 = '1'; x.dataset.n122 = '1'; x.innerHTML = nf123ExHtml(); x.classList.add('nf122-exs', 'nf123-exs'); });
  document.querySelectorAll('.f6-extras-sec .f5-head h2 span').forEach(s => s.classList.add('nf123-row')); }
try{ nf122ExHtml = nf123ExHtml; window.nf122ExHtml = nf123ExHtml; }catch(e){}
try{ const _l123 = nf119Land; nf119Land = function(){ const r = _l123.apply(this, arguments); try{ nf123Extras(); }catch(e){} return r; }; window.nf119Land = nf119Land; }catch(e){}
[0, 900, 2700].forEach(t => setTimeout(() => { try{ nf123Extras(); }catch(e){} }, t));
