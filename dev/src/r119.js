/* ===== R119 =====
   1) Messages: the chat gets the room (compact header, one action row), quick replies, a "…" menu on every message
      (reply, copy, pin, make order, it's a payment, remind me), pinned + notes + reminders per chat, "Needs reply" in the list.
   2) Pricing/landing: punchy plan hooks with one same-style "win" line per plan, livelier Free card, white ribbon icons,
      "Your first week" instead of the beta receipt, Features / Pricing switch repeated at the bottom.
   3) Getting started: lighter and more fun (shorter guides, streak of wins, auto-next). */

function nf119E(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c])); }
function nf119Ic(p, s){ return `<svg viewBox="0 0 24 24" width="${s || 18}" height="${s || 18}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`; }
const NF119I = {
  bolt: '<path d="M13 2 3 14h9l-1 8 10-12h-9z"/>', dots: '<circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/>',
  reply: '<path d="M9 17 4 12l5-5"/><path d="M20 18v-2a4 4 0 0 0-4-4H4"/>', copy: '<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
  pin: '<path d="M12 17v5M9 3h6l-1 6 4 4H6l4-4z"/>', cart: '<circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.7 13.4a2 2 0 0 0 2 1.6h9.7a2 2 0 0 0 2-1.6L23 6H6"/>',
  peso: '<path d="M7 21V3h6a5 5 0 0 1 0 10H7M4 7h14M4 11h14"/>', clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', note: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h5"/>',
  x: '<path d="M18 6 6 18M6 6l12 12"/>', check: '<path d="M20 6 9 17l-5-5"/>', plus: '<path d="M12 5v14M5 12h14"/>', search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>'
};

/* ---------- storage: one small record per chat, saved with the shop (so it follows you to every phone) ---------- */
function nf119All(){ try{ return Object.assign({}, bkSettings().nf_chat || {}); }catch(e){ return {}; } }
function nf119Get(id){ const a = nf119All()[id] || {}; return {p: (a.p || []).slice(), n: (a.n || []).slice(), r: (a.r || []).slice()}; }
async function nf119Set(id, rec){ const all = nf119All(); all[id] = rec; const ok = await bkSaveSettings({nf_chat: all}); return ok; }
function nf119Conv(){ try{ return getActiveConv(); }catch(e){ return null; } }
function nf119Name(c){ return String((c && c.name) || '').replace(/<[^>]+>/g, '').trim(); }
function nf119Kind(){ try{ return nf88Kind(activeConvId); }catch(e){ return null; } }
function nf119AllConvs(){ try{ return NF36V_ALL(); }catch(e){} try{ return [].concat(buyerConversations || [], supplierConversations || []); }catch(e){ return []; } }
function nf119Msgs(c){ if(!c) return []; try{ const ths = nf36vLinkedFor(c); if(ths.length) return nf36vMerged(c, ths); }catch(e){} return c.messages || []; }
function nf119Now(){ const d = new Date(); return d.toISOString(); }

/* ---------- 1a) layout: the thread gets the room ---------- */
function nf119Viber(){ try{ if(localStorage.getItem('nf119-vbx')){ document.querySelectorAll('#page-messages .nf53-vb').forEach(b => b.remove()); return; } }catch(e){}
  const b = document.querySelector('#page-messages .nf53-vb'); if(b && !b.querySelector('.nf119-vbx')){ const x = document.createElement('button'); x.type = 'button'; x.className = 'nf119-vbx'; x.setAttribute('aria-label', 'Hide this note'); x.innerHTML = nf119Ic(NF119I.x, 16); x.onclick = () => { try{ localStorage.setItem('nf119-vbx', '1'); }catch(e){} b.remove(); showToast('Hidden. The Viber setup steps are in Settings.', 'info'); }; b.appendChild(x); } }
try{ const _vb119 = nf53Viber; nf53Viber = function(){ try{ if(localStorage.getItem('nf119-vbx')) return nf119Viber(); }catch(e){} const r = _vb119.apply(this, arguments); nf119Viber(); return r; }; window.nf53Viber = nf53Viber; }catch(e){}

/* ---------- 1b) quick replies ---------- */
const NF119_QR_CUST = ['Available po! Ilan po ang kailangan ninyo?', 'Pasensya na po, out of stock po ito ngayon. Babalitaan ko po kayo pagdating.', 'Natanggap na po namin ang bayad. Salamat po, {name}!', 'Papunta na po ang delivery ninyo ngayon.', 'Pwede po kayong magbayad sa GCash: {gcash}', 'Hi {name}, paalala lang po: {balance} pa po ang balance ninyo. Salamat po!'];
const NF119_QR_SUPP = ['Pa-quote po ng presyo ngayon. Salamat po!', 'Natanggap na po namin ang delivery. Kumpleto po. Salamat!', 'Kailan po darating ang order namin?', 'Nabayaran na po namin. Pakicheck po. Salamat!'];
function nf119QrList(){ const k = nf119Kind(), base = k === 'supplier' ? NF119_QR_SUPP : NF119_QR_CUST; let mine = []; try{ mine = (bkSettings().nf_qr || []).slice(); }catch(e){} return {mine, base}; }
function nf119Fill(t){
  const c = nf119Conv(), name = nf119Name(c);
  let gc = ''; try{ const a = (getMyPaymentAccounts() || []).find(x => x.type === 'gcash') || (getMyPaymentAccounts() || [])[0]; if(a) gc = `${a.accountNumber}${a.accountName ? ' (' + a.accountName + ')' : ''}`; }catch(e){}
  let bal = ''; try{ const o = nf88Owed(activeConvId, name); bal = bkPeso(o.total || 0); }catch(e){}
  return String(t).replace(/\{name\}/g, name.split(' ')[0] || name).replace(/\{gcash\}/g, gc || '[add your GCash in Settings]').replace(/\{balance\}/g, bal || '₱0');
}
function nf119QrOpen(){
  const {mine, base} = nf119QrList();
  const row = (t, i, own) => `<div class="qr"><button type="button" class="use" onclick="nf119QrUse(${own ? `'m', ${i}` : `'b', ${i}`})"><span>${nf119E(nf119Fill(t))}</span></button>${own ? `<button type="button" class="del" onclick="nf119QrDel(${i})" aria-label="Delete this reply" title="Delete">${nf119Ic(NF119I.x, 15)}</button>` : ''}</div>`;
  slModal('nf119Qr', `<div class="sl-sheet-h"><b>Quick replies</b><button class="sl-x" onclick="slClose('nf119Qr')" aria-label="Close">✕</button></div>
    <div class="nf119-qrp"><p class="hint">Tap one to put it in the message box. Names, your GCash and their balance fill in by themselves.</p>
      ${mine.length ? `<h4>Yours</h4>${mine.map((t, i) => row(t, i, true)).join('')}` : ''}
      <h4>Ready to use</h4>${base.map((t, i) => row(t, i, false)).join('')}
      <h4>Send a price</h4><input id="nf119PrQ" class="nf119-prq" placeholder="Search your items, e.g. dog food" oninput="nf119PrList()" autocomplete="off"><div id="nf119PrL" class="nf119-prl"></div>
      <div class="add"><textarea id="nf119QrNew" rows="2" maxlength="400" placeholder="Write your own, e.g. Bukas po ang delivery, before 10am"></textarea><button type="button" class="nf82-btn p" onclick="nf119QrAdd()">${nf119Ic(NF119I.plus, 16)}Save reply</button></div>
      <p class="tip">Tip: type <b>{name}</b>, <b>{gcash}</b> or <b>{balance}</b> and Nifti fills it in.</p></div>`);
  nf119PrList();
}
function nf119PrItems(){ let a = []; try{ a = (inventoryData || []).map(x => ({n: x.name, p: Number(x.sellPrice) || 0, u: x.unit || 'pc'})); }catch(e){} return a.filter(x => x.n); }
function nf119PrList(){ const q = String((document.getElementById('nf119PrQ') || {}).value || '').toLowerCase().trim(), box = document.getElementById('nf119PrL'); if(!box) return;
  const items = nf119PrItems().filter(x => !q || x.n.toLowerCase().includes(q)).slice(0, 6);
  box.innerHTML = items.length ? items.map((x, i) => `<button type="button" onclick="nf119PrUse(${JSON.stringify(x.n).replace(/"/g, '&quot;')})"><span>${nf119E(x.n)}</span><b>${x.p ? bkPeso(x.p) + ' / ' + nf119E(x.u) : 'No price yet'}</b></button>`).join('') : '<p class="em">No items match. Add them in Stock.</p>'; }
function nf119PrUse(name){ const x = nf119PrItems().find(i => i.n === name); if(!x) return; const inp = document.getElementById('msgInput'); if(!inp) return; const line = `${x.n}: ${x.p ? bkPeso(x.p) + ' per ' + x.u : 'price to follow'}`; inp.value = inp.value ? inp.value.replace(/\s*$/, '') + '\n' + line : line; try{ autoResizeComposer(inp); }catch(e){} slClose('nf119Qr'); inp.focus({preventScroll: true}); }
function nf119QrUse(w, i){ const {mine, base} = nf119QrList(); const t = (w === 'm' ? mine : base)[i]; if(!t) return; const inp = document.getElementById('msgInput'); if(inp){ inp.value = nf119Fill(t); try{ autoResizeComposer(inp); }catch(e){} } slClose('nf119Qr'); if(inp) inp.focus({preventScroll: true}); }
async function nf119QrAdd(){ const el = document.getElementById('nf119QrNew'); const t = stripMarkup(String((el || {}).value || '')).trim().slice(0, 400); if(!t){ if(el) el.focus(); return showToast('Type your reply first.', 'warn'); } let mine = []; try{ mine = (bkSettings().nf_qr || []).slice(); }catch(e){} if(mine.length >= 30) return showToast('You have 30 replies. Delete one first.', 'warn'); mine.unshift(t); if(await bkSaveSettings({nf_qr: mine})){ showToast('Saved. It\'s at the top of your quick replies.', 'success'); nf119QrOpen(); } }
async function nf119QrDel(i){ let mine = []; try{ mine = (bkSettings().nf_qr || []).slice(); }catch(e){} const gone = mine.splice(i, 1)[0]; if(await bkSaveSettings({nf_qr: mine})){ nf119QrOpen(); nf119Undo('Reply deleted.', async () => { let m = (bkSettings().nf_qr || []).slice(); m.splice(i, 0, gone); await bkSaveSettings({nf_qr: m}); nf119QrOpen(); }); } }
function nf119Undo(msg, fn){ let t = document.getElementById('nf119Und'); if(t) t.remove(); t = document.createElement('div'); t.id = 'nf119Und'; t.innerHTML = `<span>${nf119E(msg)}</span><button type="button">Undo</button>`; t.querySelector('button').onclick = () => { t.remove(); fn(); }; document.body.appendChild(t); setTimeout(() => { if(t.isConnected) t.remove(); }, 6000); }

/* ---------- 1c) the "…" menu on every message ---------- */
function nf119RowText(r){ const b = r.querySelector('.nf36v-tx') || r.querySelector('.msg-bubble'); if(!b) return ''; const c = b.cloneNode(true); c.querySelectorAll('.nf88-mk, .msg-ticks, .nf36v-src, .nf36v-chip, button').forEach(x => x.remove()); return c.textContent.replace(/\s+/g, ' ').trim(); }
function nf119Dots(){
  const body = document.getElementById('threadBody'); if(!body || !body.offsetParent || body.dataset.filesView === '1') return;
  body.querySelectorAll('.msg-bubble-row').forEach(r => { if(r.querySelector('.nf119-d')) return; const b = document.createElement('button'); b.type = 'button'; b.className = 'nf119-d'; b.setAttribute('aria-label', 'More for this message'); b.title = 'Reply, copy, pin, order, remind'; b.innerHTML = nf119Ic(NF119I.dots, 18); b.onclick = e => { e.stopPropagation(); nf119Menu(r, b); }; r.appendChild(b); });
}
function nf119MenuClose(){ const m = document.getElementById('nf119Menu'); if(m) m.remove(); }
document.addEventListener('click', e => { if(!e.target.closest || !e.target.closest('#nf119Menu, .nf119-d')) nf119MenuClose(); }, true);
document.addEventListener('keydown', e => { if(e.key === 'Escape') nf119MenuClose(); });
function nf119Menu(r, btn){
  nf119MenuClose();
  const txt = nf119RowText(r), them = r.classList.contains('them'), kind = nf119Kind(), img = !!r.querySelector('img'), time = ((r.querySelector('.msg-time') || {}).textContent || '').trim();
  const it = (ic, t, fn) => `<button type="button" onclick="${fn}">${nf119Ic(ic, 17)}<span>${t}</span></button>`;
  const m = document.createElement('div'); m.id = 'nf119Menu'; m.setAttribute('role', 'menu'); NF119M.r = r; NF119M.txt = txt; NF119M.time = time;
  m.innerHTML = it(NF119I.reply, 'Reply to this', 'nf119Act(\'reply\')') + (txt ? it(NF119I.copy, 'Copy text', 'nf119Act(\'copy\')') : '') + it(NF119I.pin, 'Pin to top of chat', 'nf119Act(\'pin\')')
    + ((kind === 'customer' || kind === 'supplier') && them && /\d/.test(txt) ? it(NF119I.cart, kind === 'customer' ? 'Make an order from this' : 'Use as our order', 'nf119Act(\'order\')') : '')
    + (kind === 'customer' && them && (img || /gcash|maya|paid|bayad|deposit|transfer|sent/i.test(txt)) ? it(NF119I.peso, 'It\'s a payment: record it', 'nf119Act(\'pay\')') : '')
    + `<div class="sep"></div><div class="lb">${nf119Ic(NF119I.clock, 15)}Remind me about this</div><div class="rm"><button type="button" onclick="nf119Act('r3h')">In 3 hours</button><button type="button" onclick="nf119Act('rtm')">Tomorrow 9am</button><button type="button" onclick="nf119Act('r3d')">In 3 days</button></div>`;
  document.body.appendChild(m);
  const b = btn.getBoundingClientRect(), w = Math.min(280, innerWidth - 24); m.style.width = w + 'px';
  let left = them ? b.left : b.right - w; left = Math.max(12, Math.min(left, innerWidth - w - 12));
  let top = b.bottom + 6; if(top + m.offsetHeight > innerHeight - 12) top = Math.max(12, b.top - m.offsetHeight - 6);
  m.style.left = left + 'px'; m.style.top = top + 'px';
}
const NF119M = {r: null, txt: '', time: ''};
async function nf119Act(a){
  const c = nf119Conv(), id = typeof activeConvId !== 'undefined' ? activeConvId : null, txt = NF119M.txt, r = NF119M.r; nf119MenuClose(); if(!c || !id) return;
  const short = txt.length > 90 ? txt.slice(0, 88) + '…' : txt;
  if(a === 'reply'){ const inp = document.getElementById('msgInput'); if(inp){ inp.value = `“${short || 'photo'}” — ` + inp.value.replace(/^“[^”]*” — /, ''); try{ autoResizeComposer(inp); }catch(e){} inp.focus({preventScroll: true}); inp.setSelectionRange(inp.value.length, inp.value.length); } return; }
  if(a === 'copy'){ try{ await navigator.clipboard.writeText(txt); showToast('Copied.', 'success'); }catch(e){ showToast('Couldn\'t copy on this phone. Press and hold the text instead.', 'warn'); } return; }
  if(a === 'order'){ try{ nf88Ord({sell: nf119Kind() === 'customer', who: id, inline: true, text: txt}); }catch(e){ showToast('Couldn\'t open the order. Try New order above.', 'warn'); } return; }
  if(a === 'pay'){ const name = nf119Name(c); let o = {total: 0, bills: []}; try{ o = nf88Owed(id, name); }catch(e){}
    const ob = (o.bills || []).find(b => /^Order /.test(b.no)); let po = null; if(ob){ const n = ob.no.replace(/^Order\s+/, ''); try{ po = (purchaseOrders || []).find(x => String(x.poNumber || '').endsWith(n)); }catch(e){} }
    if(po){ try{ openOrderDetailModal(po.id, true); showToast(`${name} owes ${bkPeso(ob.due)} on Order ${ob.no.replace(/^Order\s+/, '')}. Mark the payment here; their photo stays in the chat as proof.`, 'success'); return; }catch(e){} }
    if(!(o.total > 0)){ showToast(`${name} has no unpaid balance right now. If this pays a new order, open the order and mark it paid.`, 'info'); return; }
    go('collections'); setTimeout(() => { const box = [...document.querySelectorAll('#page-collections .wr, #page-collections [data-rp], #page-collections .nf83-who > *')].find(x => nf82Norm(x.textContent).includes(nf82Norm(name))); const btn = box && [...box.querySelectorAll('button')].find(b => /record payment|got paid|settle/i.test(b.textContent));
      if(btn){ btn.click(); showToast(`Recording ${name}'s payment. Their photo stays in the chat as proof.`, 'success'); } else showToast(`Find ${name} under Who owes you and tap Record payment.`, 'info'); }, 700); return; }
  const rec = nf119Get(id);
  if(a === 'pin'){ if(rec.p.some(p => p.t === txt)) return showToast('Already pinned.', 'info'); rec.p.unshift({t: txt || 'Photo', w: NF119M.time}); rec.p = rec.p.slice(0, 5); if(await nf119Set(id, rec)){ showToast('Pinned. It stays at the top of this chat.', 'success'); nf119Strip(true); } return; }
  if(a.startsWith('r')){ const d = new Date(); if(a === 'r3h') d.setHours(d.getHours() + 3); else if(a === 'rtm'){ d.setDate(d.getDate() + 1); d.setHours(9, 0, 0, 0); } else { d.setDate(d.getDate() + 3); d.setHours(9, 0, 0, 0); }
    rec.r.push({t: short || 'Photo', due: d.toISOString()}); rec.r = rec.r.slice(-10); if(await nf119Set(id, rec)){ showToast(`Got it. We'll flag this chat ${a === 'r3h' ? 'in 3 hours' : a === 'rtm' ? 'tomorrow at 9am' : 'in 3 days'}.`, 'success'); nf119Strip(true); nf119ListMarks(); } return; }
}

/* ---------- 1d) pinned, reminders and notes for this chat ---------- */
function nf119Due(r){ return new Date(r.due).getTime() <= Date.now(); }
function nf119Strip(force){
  const body = document.getElementById('threadBody'); if(!body || !body.offsetParent) return; const id = typeof activeConvId !== 'undefined' ? activeConvId : null; if(!id) return;
  const rec = nf119Get(id), due = rec.r.filter(nf119Due);
  let s = document.getElementById('nf119Strip');
  const html = (rec.p.length || rec.r.length || rec.n.length) ? `<button type="button" class="s" onclick="nf119InfoOpen()">${rec.p.length ? `<span class="pn">${nf119Ic(NF119I.pin, 15)}<b>Pinned</b><em>${nf119E(rec.p[0].t)}</em></span>` : '<span class="pn"></span>'}<span class="ch">${rec.p.length > 1 ? `<i>${rec.p.length} pins</i>` : ''}${rec.r.length ? `<i class="${due.length ? 'due' : ''}">${nf119Ic(NF119I.clock, 13)}${due.length ? due.length + ' due' : rec.r.length}</i>` : ''}${rec.n.length ? `<i>${nf119Ic(NF119I.note, 13)}${rec.n.length} note${rec.n.length === 1 ? '' : 's'}</i>` : ''}</span></button>` : '';
  if(!html){ if(s) s.remove(); return; }
  if(!s){ s = document.createElement('div'); s.id = 'nf119Strip'; }
  if(body.previousElementSibling !== s) body.insertAdjacentElement('beforebegin', s);
  if(force || s.dataset.k !== html){ s.dataset.k = html; s.innerHTML = html; }
}
function nf119InfoOpen(){
  const id = activeConvId, c = nf119Conv(); if(!c) return; const rec = nf119Get(id);
  const when = iso => { try{ const d = new Date(iso); return d.toLocaleDateString('en-PH', {month: 'short', day: 'numeric'}) + ', ' + d.toLocaleTimeString('en-PH', {hour: 'numeric', minute: '2-digit'}); }catch(e){ return ''; } };
  slModal('nf119Info', `<div class="sl-sheet-h"><b>Pinned &amp; notes</b><button class="sl-x" onclick="slClose('nf119Info')" aria-label="Close">✕</button></div>
    <div class="nf119-info">
      <h4>${nf119Ic(NF119I.pin, 16)}Pinned</h4>${rec.p.length ? rec.p.map((p, i) => `<div class="it"><button type="button" class="tx" onclick="nf119Jump(${i})">${nf119E(p.t)}${p.w ? `<small>${nf119E(p.w)}</small>` : ''}</button><button type="button" class="x" onclick="nf119Drop('p', ${i})" aria-label="Unpin">${nf119Ic(NF119I.x, 15)}</button></div>`).join('') : '<p class="em">Tap ⋯ on any message, then Pin. Good for the agreed price, their address, or bank details.</p>'}
      <h4>${nf119Ic(NF119I.clock, 16)}Reminders</h4>${rec.r.length ? rec.r.map((r, i) => `<div class="it${nf119Due(r) ? ' due' : ''}"><span class="tx">${nf119E(r.t)}<small>${nf119Due(r) ? 'Due now' : when(r.due)}</small></span><button type="button" class="ok" onclick="nf119Drop('r', ${i})">${nf119Ic(NF119I.check, 15)}Done</button></div>`).join('') : '<p class="em">Tap ⋯ on a message, then Remind me. The chat gets a flag when it\'s time.</p>'}
      <h4>${nf119Ic(NF119I.note, 16)}Notes for your team <span class="pv">only your team sees these</span></h4>${rec.n.map((n, i) => `<div class="it"><span class="tx">${nf119E(n.t)}<small>${nf119E(n.by || '')}${n.by ? ' · ' : ''}${when(n.at)}</small></span><button type="button" class="x" onclick="nf119Drop('n', ${i})" aria-label="Delete note">${nf119Ic(NF119I.x, 15)}</button></div>`).join('')}
      <div class="add"><textarea id="nf119NoteNew" rows="2" maxlength="300" placeholder="e.g. Deliver before 10am. Pays every 15th. Gate code 1234."></textarea><button type="button" class="nf82-btn p" onclick="nf119NoteAdd()">${nf119Ic(NF119I.plus, 16)}Add note</button></div>
    </div>`);
}
async function nf119NoteAdd(){ const el = document.getElementById('nf119NoteNew'); const t = stripMarkup(String((el || {}).value || '')).trim().slice(0, 300); if(!t){ if(el) el.focus(); return showToast('Type the note first.', 'warn'); } const id = activeConvId, rec = nf119Get(id); let by = ''; try{ by = (currentUser && (currentUser.name || currentUser.email || '')) || ''; by = String(by).split('@')[0]; }catch(e){} rec.n.unshift({t, at: nf119Now(), by}); rec.n = rec.n.slice(0, 20); if(await nf119Set(id, rec)){ nf119Strip(true); nf119InfoOpen(); showToast('Note saved. Only your team sees it.', 'success'); } }
async function nf119Drop(k, i){ const id = activeConvId, rec = nf119Get(id); const gone = rec[k].splice(i, 1)[0]; if(await nf119Set(id, rec)){ nf119Strip(true); nf119ListMarks(); nf119InfoOpen(); if(k !== 'r') nf119Undo(k === 'p' ? 'Unpinned.' : 'Note deleted.', async () => { const r2 = nf119Get(id); r2[k].splice(i, 0, gone); await nf119Set(id, r2); nf119Strip(true); nf119InfoOpen(); }); else showToast('Done. Reminder cleared.', 'success'); } }
function nf119Jump(i){ const rec = nf119Get(activeConvId), p = rec.p[i]; slClose('nf119Info'); if(!p) return; const key = p.t.slice(0, 40); const row = [...document.querySelectorAll('#threadBody .msg-bubble-row')].find(r => nf119RowText(r).includes(key));
  if(!row) return showToast('That message is further back. Clear the filter or tap All messages.', 'info'); row.scrollIntoView({block: 'center', behavior: 'smooth'}); row.classList.remove('nf119-flash'); void row.offsetWidth; row.classList.add('nf119-flash'); }

/* ---------- 1e) the chat list: who is waiting on you, which chats have a reminder due ---------- */
function nf119ListMarks(){
  const list = document.querySelectorAll('#page-messages .nf33-row'); if(!list.length) return; const all = nf119AllConvs(), store = nf119All();
  list.forEach(row => { const m = (row.getAttribute('onclick') || '').match(/selectConversation\('([^']+)'/); if(!m) return; const c = all.find(x => String(x.id) === m[1]); if(!c) return;
    const ms = nf119Msgs(c), last = ms[ms.length - 1], wait = last && last.from === 'them' && !(last.date && typeof APP_TODAY !== 'undefined' && daysBetween(last.date, APP_TODAY) > 14), rec = store[c.id] || {}, due = (rec.r || []).some(nf119Due);
    const k = (wait ? 'w' : '') + (due ? 'd' : ''); if(row.dataset.n119 === k) return; row.dataset.n119 = k; row.querySelectorAll('.nf119-lm').forEach(x => x.remove()); if(!k) return;
    const s = document.createElement('span'); s.className = 'nf119-lm'; s.innerHTML = (due ? `<i class="d">${nf119Ic(NF119I.clock, 12)}Reminder</i>` : '') + (wait ? '<i class="w">Needs reply</i>' : ''); row.appendChild(s); });
}

/* ---------- 1f) composer: quick replies button + notes button in the header ---------- */
function nf119Tools(){
  const pg = document.getElementById('page-messages'); if(!pg || !pg.classList.contains('active')) return;
  const row = pg.querySelector('.composer-row'); if(row && !row.querySelector('.nf119-qb')){ const b = document.createElement('button'); b.type = 'button'; b.className = 'composer-attach-btn nf119-qb'; b.title = 'Quick replies'; b.setAttribute('aria-label', 'Quick replies'); b.innerHTML = nf119Ic(NF119I.bolt, 19); b.onclick = nf119QrOpen; const inp = row.querySelector('#msgInput'); if(inp) inp.insertAdjacentElement('beforebegin', b); else row.appendChild(b); }
  const head = pg.querySelector('.msg-thread-head'); if(head && !head.querySelector('.nf119-nb')){ const b = document.createElement('button'); b.type = 'button'; b.className = 'icon-btn nf119-nb'; b.title = 'Pinned, reminders and notes'; b.setAttribute('aria-label', 'Pinned, reminders and notes'); b.innerHTML = nf119Ic(NF119I.note, 20) + '<span>Notes</span>'; b.onclick = nf119InfoOpen; const f = head.querySelector('.nf89-fb'); if(f) f.insertAdjacentElement('afterend', b); else head.appendChild(b); }
  const fb = head && [...head.querySelectorAll('.icon-btn')].find(b => !b.classList.contains('nf89-fb') && !b.classList.contains('nf119-nb') && !b.classList.contains('nf121-cb') && !b.dataset.n119); if(fb){ fb.dataset.n119 = 1; fb.title = 'Search this chat'; fb.setAttribute('aria-label', 'Search this chat'); fb.innerHTML = nf119Ic(NF119I.search, 21); }
  const inp = document.getElementById('msgInput'); if(inp && !inp.dataset.n119){ inp.dataset.n119 = 1; inp.placeholder = 'Type a message · ⚡ for quick replies'; }
}
function nf119MsgPass(){ try{ if(!document.querySelector('#page-messages.active')) return; nf119Tools(); nf119Dots(); nf119Strip(); nf119ListMarks(); nf119Viber(); }catch(e){ console.warn('nf119 msg', e); } }
try{ const _rt119 = renderThread; const rt = function(){ const r = _rt119.apply(this, arguments); try{ nf119Dots(); nf119Strip(true); nf119Tools(); }catch(e){} return r; }; Object.keys(_rt119).forEach(k => { rt[k] = _rt119[k]; }); window.renderThread = rt; try{ renderThread = rt; }catch(e){} }catch(e){}
try{ const _p119 = nf33Paint; nf33Paint = function(){ const r = _p119.apply(this, arguments); try{ nf119ListMarks(); }catch(e){} return r; }; window.nf33Paint = nf33Paint; }catch(e){}
NF45_AFTER.push(page => { if(page && page.id === 'page-messages') nf119MsgPass(); });
(window.NF_TIDY = window.NF_TIDY || []).push(nf119MsgPass);
function nf119Told(id, r, set){ const k = 'nf119-told'; let a = []; try{ a = JSON.parse(localStorage.getItem(k) || '[]'); }catch(e){} const key = id + '|' + r.due; if(set){ a.push(key); try{ localStorage.setItem(k, JSON.stringify(a.slice(-200))); }catch(e){} return true; } return a.includes(key); }
// a reminder coming due: one gentle nudge per reminder, wherever you are in the app
setInterval(() => { try{ const all = nf119All(); let hit = null; Object.entries(all).forEach(([id, rec]) => (rec.r || []).forEach(r => { if(nf119Due(r) && !hit && !nf119Told(id, r)) hit = {id, r}; })); if(!hit) return;
  nf119Told(id, hit.r, true); const c = nf119AllConvs().find(x => String(x.id) === hit.id); const nm = nf119Name(c) || 'a chat';
  nf119Undo(`Reminder: ${nm} · "${hit.r.t.slice(0, 50)}"`, () => {}); const t = document.getElementById('nf119Und'); if(t){ const b = t.querySelector('button'); b.textContent = 'Open chat'; b.onclick = () => { t.remove(); go('messages'); setTimeout(() => { try{ selectConversation(hit.id); }catch(e){} }, 400); }; } nf119ListMarks(); }catch(e){} }, 30000);

/* ---------- 2) pricing + landing ---------- */
const NF119_PLAN = {
  free: ['For one shop, day to day.', 'Never forget who owes you'],
  pro: ['For owners who want every peso tracked.', 'Catch missing cash the same day'],
  business: ['For distributors with drivers and branches.', 'Spot a short branch by morning']
};
function nf119Pricing(){ const v = document.getElementById('view-pricing'); if(!v) return;
  document.querySelectorAll('.nf26-pl, .nf26-pc').forEach(card => { const k = card.classList.contains('business') || card.classList.contains('biz') ? 'business' : card.classList.contains('pro') ? 'pro' : 'free', P = NF119_PLAN[k];
    const who = card.querySelector('.nf26-pl-who, .nf26-who'); if(who && who.textContent !== P[0]) who.textContent = P[0];
    card.querySelectorAll('p.nf106-miss').forEach(x => x.remove());
    if(who && !card.querySelector('.nf119-win')) who.insertAdjacentHTML('afterend', `<p class="nf119-win ${k}"><span class="ic">${nf119Ic(NF119I.check, 16)}</span><b>${P[1]}</b></p>`); });
  const rc = v.querySelector('.p5-rcpt'); if(rc){ const d = document.createElement('div'); d.innerHTML = nf119Week(); rc.replaceWith(d.firstElementChild); }
  nf119Tog('view-pricing', 'pricing'); try{ nf117PlanEven(); }catch(e){}
}
function nf119Week(){ const S = [
    ['<path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8z"/><circle cx="7.5" cy="7.5" r="1.5"/>', 'Day 1', 'Add your items', 'Type them, start from a ready list, or send us a photo.'],
    ['<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><path d="M3 6h18M16 10a4 4 0 0 1-8 0"/>', 'Day 2', 'Sell at the counter', 'Tap items. Total and change add up for you.'],
    ['<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/>', 'Day 3', 'Write down who owes you', 'Name, amount, pay-by date. Ten seconds each.'],
    ['<path d="M22 2 11 13M22 2l-7 20-4-9-9-4z"/>', 'Day 5', 'Reminders go out', 'One tap. Their pay link is already in the message.'],
    ['<path d="M3 3v18h18"/><path d="m7 15 4-4 3 3 5-6"/>', 'Day 7', 'See your real profit', 'Sales minus costs, for the week, without a spreadsheet.']];
  return `<section class="p6-week"><div class="p2-nx-wrap"><div class="hd"><span class="p2-nx-tag">YOUR FIRST WEEK</span><h2>From a notebook to <span>knowing your numbers</span> in 7 days.</h2><p>No training needed. Nifti points at every button the first time.</p></div>
    <ol class="tl">${S.map(([ic, d, t, x], i) => `<li style="--i:${i}"><span class="dt">${d}</span><span class="ic">${nf119Ic(ic, 26)}</span><b>${t}</b><p>${x}</p></li>`).join('')}</ol>
    <div class="ft"><button type="button" class="p2-nx-btn p" onclick="navigate('login'); try{ nf20ToSignup(); }catch(e){}">Start your first week free</button></div></div></section>`; }
function nf119Tog(viewId, on){ const v = document.getElementById(viewId); if(!v || v.querySelector('.nf119-tog')) return; const foot = v.querySelector(':scope > footer, footer'); if(!foot || !v.contains(foot)) return;
  const s = document.createElement('section'); s.className = 'nf119-tog';
  s.innerHTML = `<div class="in"><b>Keep exploring</b><div class="pill" role="tablist"><a role="tab" class="${on === 'index' ? 'on' : ''}" onclick="navigate('index'); window.scrollTo({top: 0, behavior: 'instant'})">${on === 'index' ? '<i></i>' : ''}Features</a><a role="tab" class="${on === 'pricing' ? 'on' : ''}" onclick="navigate('pricing'); window.scrollTo({top: 0, behavior: 'instant'})">${on === 'pricing' ? '<i></i>' : ''}Pricing</a></div><button type="button" class="go" onclick="navigate('login'); try{ nf20ToSignup(); }catch(e){}">Get started free</button></div>`;
  foot.insertAdjacentElement('beforebegin', s); }
function nf119Land(){ const va = document.getElementById('view-app'); if(va && !va.classList.contains('hidden')) return; try{ nf119Tog('view-index', 'index'); nf119Pricing(); }catch(e){ console.warn('nf119 land', e); } }
try{ const _pr119 = nf117Pricing; nf117Pricing = function(){ const r = _pr119.apply(this, arguments); nf119Land(); return r; }; window.nf117Pricing = nf117Pricing; }catch(e){}
try{ const _nv119 = navigate; navigate = function(){ const r = _nv119.apply(this, arguments); setTimeout(nf119Land, 60); setTimeout(nf119Land, 900); return r; }; window.navigate = navigate; }catch(e){}
setTimeout(nf119Land, 800); setTimeout(nf119Land, 2500); setTimeout(nf119Land, 5500);

/* ---------- 3) Getting started: lighter and more fun ---------- */
// a streak of wins on the celebration card (nothing starts by itself: you choose Keep going or Later)
try{ const _w119 = nf118Win; nf118Win = function(step, S){ const r = _w119.apply(this, arguments); try{ const w = document.getElementById('nf118Win'); const sm = w && w.querySelector('small'); const streak = Number(nf118LS('streak') || 0) + 1; nf118LS('streak', String(streak)); if(sm && streak >= 2) sm.insertAdjacentHTML('beforeend', ` · <span class="nf119-st">${streak} in a row</span>`);
    const kg = w && w.querySelector('.nf82-btn.p'); if(kg && S && S.next) kg.textContent = 'Keep going: ' + S.next.t.replace(/^(Add|Record|Write down|Send|Share|Tell Nifti about)\s+/i, m => m); }catch(e){} return r; }; window.nf118Win = nf118Win; }catch(e){}
// friendlier lines on the guide tip, and a one-tap way out that never feels like failing
try{ const _d119 = nf118Draw; nf118Draw = function(el, st, i, G){ const r = _d119.apply(this, arguments); try{ const tip = document.querySelector('#nf118G .tip'); const stop = tip && tip.querySelector('.tf .nf82-lk'); if(stop && stop.textContent === 'Stop guide') stop.textContent = 'I\'ve got it from here'; if(tip && i === G.steps.length - 1 && !tip.querySelector('.nf119-al')){ tip.querySelector('b').insertAdjacentHTML('beforebegin', '<span class="nf119-al">Last step</span>'); } }catch(e){} return r; }; window.nf118Draw = nf118Draw; }catch(e){}
