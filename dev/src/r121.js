/* ===== R121 ===== speed, Messages (chat menu, calls, unread dot), landing/pricing, Getting started, Home, Shipping routes */

/* ---------- speed: the few page-level :has() rules are now classes, set once per change ---------- */
function nf121Has(){
  try{
    const act = document.querySelector('#view-app .app-page.active');
    document.querySelectorAll('#view-app .app-page.nf121-lt').forEach(p => { if(p !== act) p.classList.remove('nf121-lt'); });
    if(act){ const lt = !!act.querySelector(':scope > .lens-tabs') && !!act.querySelector(':scope > .page-head'); if(act.classList.contains('nf121-lt') !== lt) act.classList.toggle('nf121-lt', lt); }
    const msg = !!document.querySelector('#page-messages.active');
    const c = document.querySelector('#view-app .content'); if(c && c.classList.contains('nf121-msg') !== msg) c.classList.toggle('nf121-msg', msg);
    if(document.body.classList.contains('nf121-msgs') !== msg) document.body.classList.toggle('nf121-msgs', msg);
    const sn = !!document.getElementById('bkSnack'); if(document.body.classList.contains('nf121-snack') !== sn) document.body.classList.toggle('nf121-snack', sn);
    const d = document.getElementById('page-dashboard'); if(d){ const st = !!d.querySelector('#mhHome.nf73-staff'); if(d.classList.contains('nf121-staff') !== st) d.classList.toggle('nf121-staff', st); }
    ['collectionsContent', 'chequesContent', 'taxFormsContent', 'returnsContent', 'pricesContent'].forEach(id => { const e = document.getElementById(id); if(!e) return; const h = !!e.querySelector(':scope > .nf-half'); if(e.classList.contains('nf121-half') !== h) e.classList.toggle('nf121-half', h); });
  }catch(e){}
}
try{ NF45_AFTER.unshift(nf121Has); }catch(e){}
try{ const _g121 = go; go = function(){ const r = _g121.apply(this, arguments); nf121Has(); return r; }; window.go = go; }catch(e){}
try{ new MutationObserver(() => { const sn = !!document.getElementById('bkSnack'); if(document.body.classList.contains('nf121-snack') !== sn) document.body.classList.toggle('nf121-snack', sn); }).observe(document.body, {childList: true}); }catch(e){}
(window.NF_TIDY = window.NF_TIDY || []).push(nf121Has);

/* =================== Messages =================== */
function nf121E(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c])); }
function nf121Ic(p, s, extra){ return `<svg viewBox="0 0 24 24" width="${s || 20}" height="${s || 20}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${extra || ''}>${p}</svg>`; }
const NF121I = {
  dots: '<circle cx="5" cy="12" r="1.7" fill="currentColor"/><circle cx="12" cy="12" r="1.7" fill="currentColor"/><circle cx="19" cy="12" r="1.7" fill="currentColor"/>',
  unread: '<path d="M4 4h16v12H5.2L4 17.2z"/><circle cx="18" cy="6" r="3" fill="currentColor" stroke="none"/>', read: '<path d="M4 4h16v12H5.2L4 17.2z"/><path d="m8 10 2.5 2.5L16 7"/>',
  mute: '<path d="M6 8a6 6 0 0 1 9.3-5M18 8c0 7 3 9 3 9H9"/><path d="M13.7 21a2 2 0 0 1-3.4 0M3 3l18 18"/>', bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a2 2 0 0 0 3.4 0"/>',
  phone: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/>',
  video: '<path d="m23 7-7 5 7 5z"/><rect x="1" y="5" width="15" height="14" rx="2"/>', videoOff: '<path d="M16 16v1a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h2m5.7 0H14a2 2 0 0 1 2 2v3.3l1 1L23 7v10M1 1l22 22"/>',
  archive: '<rect x="2" y="3" width="20" height="5" rx="1"/><path d="M4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8M10 12h4"/>', trash: '<path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>',
  mic: '<rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 10a7 7 0 0 0 14 0M12 17v5"/>', micOff: '<path d="M1 1l22 22M9 9v3a3 3 0 0 0 5.1 2.1M15 9.3V5a3 3 0 0 0-5.9-.7"/><path d="M17 16.9A7 7 0 0 1 5 10M19 10a7 7 0 0 1-.1 1.2M12 17v5"/>',
  end: '<path d="M10.7 13.3a16 16 0 0 0 3.4 2.6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2v3a2 2 0 0 1-2.2 2A19.8 19.8 0 0 1 3.1 4.2 2 2 0 0 1 5.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.4 2.1L9.1 9.9" transform="rotate(135 12 12)"/>',
  x: '<path d="M18 6 6 18M6 6l12 12"/>', bolt: '<path d="M13 2 3 14h9l-1 8 10-12h-9z"/>', plus: '<path d="M12 5v14M5 12h14"/>', tag: '<path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8z"/><circle cx="7.5" cy="7.5" r="1.5"/>'
};
function nf121Key(){ return 'nf121-chat:' + (myBusiness ? myBusiness.id : 'demo'); }
function nf121St(){ let s = {}; try{ s = JSON.parse(localStorage.getItem(nf121Key()) || '{}'); }catch(e){} ['unread', 'muted', 'arch', 'del'].forEach(k => { if(!Array.isArray(s[k])) s[k] = []; }); return s; }
function nf121Save(s){ try{ localStorage.setItem(nf121Key(), JSON.stringify(s)); }catch(e){} }
function nf121Has2(list, id){ return list.indexOf(String(id)) >= 0; }
function nf121Toggle(k, id, on){ const s = nf121St(); id = String(id); const i = s[k].indexOf(id); if(on === undefined) on = i < 0; if(on && i < 0) s[k].push(id); if(!on && i >= 0) s[k].splice(i, 1); nf121Save(s); return on; }
const NF121M = {arch: false};
function nf121ConvById(id){ try{ return nf119AllConvs().find(c => String(c.id) === String(id)); }catch(e){ return null; } }

// the chat list: blue unread dot, mute bell, archive/delete hide, the … menu on every row
try{ nf119ListMarks = function(){
  const list = document.querySelectorAll('#page-messages .nf33-row'); if(!list.length) return; const s = nf121St();
  let archN = 0;
  list.forEach(row => { const m = (row.getAttribute('onclick') || '').match(/selectConversation\('([^']+)'/); if(!m) return; const id = m[1];
    row.querySelectorAll('.nf119-lm, .nf120-rb').forEach(x => x.remove()); row.classList.remove('nf120-wait', 'nf120-due');
    const arch = nf121Has2(s.arch, id), del = nf121Has2(s.del, id), mu = nf121Has2(s.muted, id), un = nf121Has2(s.unread, id);
    if(arch) archN++;
    const hide = del || (NF121M.arch ? !arch : arch); if(row.hidden !== hide) row.hidden = hide;
    row.classList.toggle('nf121-un', un && !row.classList.contains('un'));
    row.classList.toggle('nf121-mu', mu);
    let ic = row.querySelector('.nf121-mi'); if(mu && !ic){ ic = document.createElement('i'); ic.className = 'nf121-mi'; ic.title = 'Muted'; ic.innerHTML = nf121Ic(NF121I.mute, 14); const t = row.querySelector('.nf33-top time'); if(t) t.insertAdjacentElement('beforebegin', ic); } else if(!mu && ic) ic.remove();
    let d = row.querySelector('.nf121-dot'); if(un && !row.classList.contains('un')){ if(!d){ d = document.createElement('i'); d.className = 'nf121-dot'; d.setAttribute('aria-label', 'Unread'); const b = row.querySelector('.nf33-bot'); if(b) b.appendChild(d); } } else if(d) d.remove();
    if(!row.querySelector(':scope > .nf121-rm')){ const b = document.createElement('span'); b.className = 'nf121-rm'; b.setAttribute('role', 'button'); b.tabIndex = 0; b.setAttribute('aria-label', 'Chat options'); b.title = 'More'; b.innerHTML = nf121Ic(NF121I.dots, 20);
      b.addEventListener('click', e => { e.stopPropagation(); e.preventDefault(); nf121RowMenu(id, b); }); b.addEventListener('keydown', e => { if(e.key === 'Enter'){ e.preventDefault(); e.stopPropagation(); nf121RowMenu(id, b); } }); row.appendChild(b); } });
  const lst = list[0].parentElement; let f = document.getElementById('nf121Arch');
  if(archN || NF121M.arch){ if(!f){ f = document.createElement('button'); f.type = 'button'; f.id = 'nf121Arch'; f.onclick = () => { NF121M.arch = !NF121M.arch; nf119ListMarks(); }; }
    f.innerHTML = NF121M.arch ? `${nf121Ic('<path d="M15 18l-6-6 6-6"/>', 18)}Back to all chats` : `${nf121Ic(NF121I.archive, 18)}Archived chats <b>${archN}</b>`; if(f.parentElement !== lst || lst.lastElementChild !== f) lst.appendChild(f); }
  else if(f) f.remove();
}; window.nf119ListMarks = nf119ListMarks; }catch(e){}
// opening a chat clears a manual "unread" mark
try{ const _sc121 = window.selectConversation; const w = function(id){ try{ nf121Toggle('unread', id, false); }catch(e){} return _sc121.apply(this, arguments); }; Object.keys(_sc121).forEach(k => { w[k] = _sc121[k]; }); window.selectConversation = w; try{ selectConversation = w; }catch(e){} }catch(e){}
// muted / archived / deleted chats don't add to the red count
try{ const _tu121 = totalUnread; totalUnread = function(){ let n = _tu121.apply(this, arguments); try{ const s = nf121St(); nf119AllConvs().forEach(c => { const id = String(c.id); if((c.unread > 0) && (nf121Has2(s.muted, id) || nf121Has2(s.arch, id) || nf121Has2(s.del, id))) n -= c.unread; }); }catch(e){} return Math.max(0, n); }; window.totalUnread = totalUnread; }catch(e){}

function nf121MenuClose(){ const m = document.getElementById('nf121Menu'); if(m) m.remove(); }
document.addEventListener('click', e => { if(!e.target.closest || !e.target.closest('#nf121Menu, .nf121-rm')) nf121MenuClose(); }, true);
document.addEventListener('keydown', e => { if(e.key === 'Escape') nf121MenuClose(); });
function nf121RowMenu(id, btn){
  nf121MenuClose(); const c = nf121ConvById(id); const s = nf121St(); const name = nf119Name(c) || 'this chat';
  const isUn = nf121Has2(s.unread, id) || (c && c.unread > 0), mu = nf121Has2(s.muted, id), ar = nf121Has2(s.arch, id);
  const it = (ic, t, act, cls) => `<button type="button" class="${cls || ''}" onclick="nf121RowAct('${nf121E(id)}', '${act}')">${nf121Ic(ic, 20)}<span>${t}</span></button>`;
  const m = document.createElement('div'); m.id = 'nf121Menu'; m.setAttribute('role', 'menu');
  m.innerHTML = it(isUn ? NF121I.read : NF121I.unread, isUn ? 'Mark as read' : 'Mark as unread', isUn ? 'read' : 'unread') + it(mu ? NF121I.bell : NF121I.mute, mu ? 'Unmute notifications' : 'Mute notifications', 'mute')
    + '<div class="sep"></div>' + it(NF121I.phone, 'Audio call', 'audio') + it(NF121I.video, 'Video call', 'video')
    + '<div class="sep"></div>' + it(NF121I.archive, ar ? 'Unarchive chat' : 'Archive chat', 'arch') + it(NF121I.trash, 'Delete chat', 'del', 'red');
  document.body.appendChild(m);
  const b = btn.getBoundingClientRect(), w = 270; m.style.width = w + 'px';
  let left = Math.min(b.right - 24, innerWidth - w - 12); left = Math.max(12, left); let top = b.bottom + 6; if(top + m.offsetHeight > innerHeight - 12) top = Math.max(12, b.top - m.offsetHeight - 6);
  m.style.left = left + 'px'; m.style.top = top + 'px';
}
function nf121RowAct(id, a){
  nf121MenuClose(); const c = nf121ConvById(id), name = nf119Name(c) || 'This chat';
  if(a === 'unread'){ nf121Toggle('unread', id, true); showToast('Marked as unread.', 'success'); }
  else if(a === 'read'){ nf121Toggle('unread', id, false); if(c && c.unread){ c.unread = 0; try{ if(myBusiness && typeof markConversationReadRemote === 'function') markConversationReadRemote(c); }catch(e){} } showToast('Marked as read.', 'success'); }
  else if(a === 'mute'){ const on = nf121Toggle('muted', id); showToast(on ? `${name} is muted. Their messages still come in, just quietly.` : `${name} is unmuted.`, 'success'); }
  else if(a === 'arch'){ const on = nf121Toggle('arch', id); if(on) nf119Undo(`${name} archived.`, () => { nf121Toggle('arch', id, false); nf121Repaint(); }); else showToast(`${name} is back in your chats.`, 'success'); }
  else if(a === 'del'){ nf121DelAsk(id); return; }
  else if(a === 'audio' || a === 'video'){ nf121Call(id, a); return; }
  nf121Repaint();
}
function nf121Repaint(){ try{ nf33Paint(); }catch(e){ try{ nf119ListMarks(); }catch(e2){} } try{ updateMessagesBadge(); }catch(e){} }
function nf121DelAsk(id){
  const c = nf121ConvById(id), name = nf119Name(c) || 'this chat';
  slModal('nf121Del', `<div class="sl-sheet-h"><b>Delete chat?</b><button class="sl-x" onclick="slClose('nf121Del')" aria-label="Close">✕</button></div>
    <div class="nf121-del"><span class="ic">${nf121Ic(NF121I.trash, 26)}</span><p><b>${nf121E(name)}</b> leaves your chat list.</p><p class="sm">Orders, payments, files and your books are not touched.</p>
    <div class="ac"><button type="button" class="nf82-btn s" onclick="slClose('nf121Del')">Keep it</button><button type="button" class="nf82-btn nf121-red" onclick="nf121DelGo('${nf121E(id)}')">Delete chat</button></div></div>`);
}
function nf121DelGo(id){ slClose('nf121Del'); const c = nf121ConvById(id), name = nf119Name(c) || 'Chat'; nf121Toggle('del', id, true);
  if(String(activeConvId) === String(id)){ try{ const sh = document.querySelector('.messages-shell'); if(sh) sh.classList.remove('thread-active'); }catch(e){} }
  nf121Repaint(); nf119Undo(`${name} deleted.`, () => { nf121Toggle('del', id, false); nf121Repaint(); }); }

// every message you send shows how it went out
function nf121SentLines(){
  const body = document.getElementById('threadBody'); if(!body) return; const c = nf119Conv(); if(!c) return;
  let both = false; try{ both = nf36vLinkedFor(c).length > 0; }catch(e){}
  if(both) body.querySelectorAll('.msg-bubble-row.me .nf36v-st.ok').forEach(st => { if(st.dataset.n121) return; st.dataset.n121 = 1; const t = [...st.childNodes].find(x => x.nodeType === 3 && /Sent on Viber/.test(x.textContent)); if(t) t.textContent = t.textContent.replace('Sent on Viber', 'Sent · Nifti + Viber'); });
  body.querySelectorAll('.msg-bubble-row.me').forEach(r => { const bub = r.querySelector('.msg-bubble'); if(!bub || bub.querySelector('.nf36v-st')) return;
    const pend = !!r.querySelector('.msg-pending, .pending-sync, [class*="pending"]');
    const s = document.createElement('span'); s.className = 'nf36v-st ok nf121-st'; s.innerHTML = pend ? `${nf121Ic('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', 13)}Sending…` : `${nf121Ic('<path d="M20 6 9 17l-5-5"/>', 13)}Sent · ${both ? 'Nifti + Viber' : 'Nifti'}`; bub.appendChild(s); });
}
// the … sits right beside the bubble (inside it, on its outer edge)
function nf121DotsPlace(){ document.querySelectorAll('#threadBody .msg-bubble-row > .nf119-d').forEach(d => { const bub = d.parentElement.querySelector('.msg-bubble'); if(bub) bub.appendChild(d); }); }

// quick replies: short chips you can scan in a second, and your own on top
const NF121_QR = {customer: [['Available', 'Available po! Ilan po ang kailangan ninyo?'], ['Out of stock', 'Pasensya na po, out of stock po ito ngayon. Babalitaan ko po kayo pagdating.'], ['Payment received', 'Natanggap na po namin ang bayad. Salamat po, {name}!'], ['On the way', 'Papunta na po ang delivery ninyo ngayon.'], ['Pay link + QR', 'Dito po kayo pwedeng magbayad, GCash o bank. Nandito po ang QR at details: {paylink}'], ['Balance reminder', 'Hi {name}, paalala lang po: {balance} pa po ang balance ninyo. Dito po pwedeng magbayad: {paylink}']],
  supplier: [['Ask for a quote', 'Pa-quote po ng presyo ngayon. Salamat po!'], ['Received, complete', 'Natanggap na po namin ang delivery. Kumpleto po. Salamat!'], ['When will it arrive?', 'Kailan po darating ang order namin?'], ['We paid', 'Nabayaran na po namin. Pakicheck po. Salamat!']]};
function nf121Mine(){ let m = []; try{ m = (bkSettings().nf_qr2 || []).slice(); }catch(e){} try{ (bkSettings().nf_qr || []).forEach(t => { if(!m.some(x => x[1] === t)) m.push([String(t).slice(0, 22) + (String(t).length > 22 ? '…' : ''), t]); }); }catch(e){} return m; }
try{ nf119QrOpen = function(){ nf121QrToggle(); }; window.nf119QrOpen = nf119QrOpen; }catch(e){}
function nf121QrClose(){ const p = document.getElementById('nf121Qr'); if(p) p.remove(); }
function nf121QrToggle(force){
  let p = document.getElementById('nf121Qr'); if(p && !force){ p.remove(); return; }
  const comp = document.querySelector('#page-messages .msg-composer'); if(!comp) return;
  const kind = nf119Kind() === 'supplier' ? 'supplier' : 'customer', bal = (() => { try{ return nf120Bal(); }catch(e){ return 0; } })();
  const base = NF121_QR[kind].filter(([t]) => t !== 'Balance reminder' || bal > 0), mine = nf121Mine();
  const chip = (lab, txt, mineIdx) => `<span class="ch${mineIdx != null ? ' mine' : ''}"><button type="button" title="${nf121E(txt)}" onclick="nf121QrUse(${mineIdx != null ? `'m', ${mineIdx}` : `'b', '${nf121E(lab)}'`})">${nf121E(lab)}</button>${mineIdx != null ? `<button type="button" class="dx" aria-label="Delete ${nf121E(lab)}" onclick="nf121QrDel(${mineIdx})">${nf121Ic(NF121I.x, 12)}</button>` : ''}</span>`;
  if(!p){ p = document.createElement('div'); p.id = 'nf121Qr'; comp.insertBefore(p, comp.firstChild); }
  p.innerHTML = `<div class="row">${mine.map(([l, t], i) => chip(l, t, i)).join('')}${base.map(([l, t]) => chip(l, t)).join('')}<span class="ch tool"><button type="button" onclick="nf121PrOpen()">${nf121Ic(NF121I.tag, 15)}Send a price</button></span><span class="ch tool"><button type="button" onclick="nf121QrNew()">${nf121Ic(NF121I.plus, 15)}Save my own</button></span></div>
    <div class="ex" id="nf121QrEx" hidden></div>`;
}
async function nf121QrUse(w, k){ let txt = ''; if(w === 'm'){ const m = nf121Mine()[k]; if(!m) return; txt = m[1]; } else { const kind = nf119Kind() === 'supplier' ? 'supplier' : 'customer'; const r = NF121_QR[kind].find(([l]) => l === k); if(!r) return; txt = r[1]; }
  nf121QrClose(); const inp = document.getElementById('msgInput'); if(!inp) return; let out = nf119Fill(txt);
  if(/\{paylink\}/.test(out)){ inp.value = 'Making your pay link…'; const link = await nf120Link(); if(!link){ inp.value = ''; return showToast("Couldn't make the pay link. Check your internet and try again.", 'warn'); } out = out.replace(/\{paylink\}/g, link); }
  inp.value = out; try{ autoResizeComposer(inp); }catch(e){} inp.focus({preventScroll: true}); }
function nf121QrNew(){ const ex = document.getElementById('nf121QrEx'); if(!ex) return; ex.hidden = false;
  ex.innerHTML = `<input id="nf121QrL" maxlength="22" placeholder="Short name, e.g. Delivery time"><textarea id="nf121QrT" rows="2" maxlength="400" placeholder="The message, e.g. Bukas po ang delivery, before 10am. Use {name} for their name."></textarea><div class="ac"><button type="button" class="nf82-btn s" onclick="document.getElementById('nf121QrEx').hidden=true">Cancel</button><button type="button" class="nf82-btn p" onclick="nf121QrSave()">Save reply</button></div>`;
  const l = document.getElementById('nf121QrL'); if(l) l.focus(); }
async function nf121QrSave(){ const l = stripMarkup(String((document.getElementById('nf121QrL') || {}).value || '')).trim().slice(0, 22), t = stripMarkup(String((document.getElementById('nf121QrT') || {}).value || '')).trim().slice(0, 400);
  if(!t){ const e = document.getElementById('nf121QrT'); if(e) e.focus(); return showToast('Type the message first.', 'warn'); }
  let m = []; try{ m = (bkSettings().nf_qr2 || []).slice(); }catch(e){} if(m.length >= 20) return showToast('You have 20 saved replies. Delete one first.', 'warn');
  m.unshift([l || t.slice(0, 20), t]); if(await bkSaveSettings({nf_qr2: m})){ showToast('Saved. It\'s first in your quick replies.', 'success'); nf121QrToggle(true); } }
async function nf121QrDel(i){ const mine = nf121Mine(); const it = mine[i]; if(!it) return; let m2 = []; try{ m2 = (bkSettings().nf_qr2 || []).filter(x => x[1] !== it[1]); }catch(e){} let m1 = []; try{ m1 = (bkSettings().nf_qr || []).filter(x => x !== it[1]); }catch(e){}
  if(await bkSaveSettings({nf_qr2: m2, nf_qr: m1})){ nf121QrToggle(true); nf119Undo('Reply deleted.', async () => { const a = (bkSettings().nf_qr2 || []).slice(); a.unshift(it); await bkSaveSettings({nf_qr2: a}); nf121QrToggle(true); }); } }
function nf121PrOpen(){ const ex = document.getElementById('nf121QrEx'); if(!ex) return; ex.hidden = false; ex.innerHTML = `<input id="nf119PrQ" class="nf119-prq" placeholder="Search your items, e.g. dog food" oninput="nf119PrList()" autocomplete="off"><div id="nf119PrL" class="nf119-prl"></div>`; nf119PrList(); const q = document.getElementById('nf119PrQ'); if(q) q.focus(); }
try{ const _pu121 = nf119PrUse; nf119PrUse = function(){ const r = _pu121.apply(this, arguments); nf121QrClose(); return r; }; window.nf119PrUse = nf119PrUse; }catch(e){}
document.addEventListener('click', e => { const p = document.getElementById('nf121Qr'); if(p && !e.target.closest('#nf121Qr, .nf119-qb')) p.remove(); }, true);

// header: call buttons beside the name, like every messenger
function nf121Head(){ const head = document.querySelector('#page-messages .msg-thread-head'); if(!head || head.querySelector('.nf121-cb')) return; const c = nf119Conv(); if(!c || c.id === 'team') return;
  const mk = (k, ic, lab) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'icon-btn nf121-cb'; b.title = lab; b.setAttribute('aria-label', lab); b.innerHTML = nf121Ic(ic, 20); b.onclick = () => nf121Call(activeConvId, k); return b; };
  const kind = head.querySelector('.nf84-kind'); const a = mk('audio', NF121I.phone, 'Audio call'), v = mk('video', NF121I.video, 'Video call');
  if(kind){ kind.insertAdjacentElement('afterend', v); kind.insertAdjacentElement('afterend', a); } else { head.appendChild(a); head.appendChild(v); } }

function nf121MsgPass(){ if(!document.querySelector('#page-messages.active')) return; try{ nf121SentLines(); nf121DotsPlace(); nf121Head(); }catch(e){ console.warn('nf121 msg', e); } }
try{ const _rt121 = renderThread; const rt = function(){ const r = _rt121.apply(this, arguments); try{ nf121SentLines(); nf121DotsPlace(); nf121Head(); }catch(e){} return r; }; Object.keys(_rt121).forEach(k => { rt[k] = _rt121[k]; }); window.renderThread = rt; try{ renderThread = rt; }catch(e){} }catch(e){}
NF45_AFTER.push(page => { if(page && page.id === 'page-messages') nf121MsgPass(); });
(window.NF_TIDY = window.NF_TIDY || []).push(nf121MsgPass);

/* =================== Audio & video calls (WebRTC; Supabase private channels carry the setup) =================== */
const NF121C = {st: 'idle', inbox: null, peers: {}, pend: [], qIce: []};
const NF121_ICE = [{urls: ['stun:stun.l.google.com:19302', 'stun:stun1.l.google.com:19302']}];
function nf121Uuid(s){ return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(String(s || '')); }
async function nf121Inbox(){ if(NF121C.inbox || typeof myBusiness === 'undefined' || !myBusiness || !window.sb || !sb.channel) return;
  try{ if(sb.realtime && sb.realtime.setAuth) await sb.realtime.setAuth(); }catch(e){}
  try{ const ch = sb.channel('nfcall:' + myBusiness.id, {config: {private: true, broadcast: {self: false}}}); ch.on('broadcast', {event: '*'}, m => { try{ nf121Sig(m.event, m.payload || {}); }catch(e){ console.warn('nf121 call', e); } }); ch.subscribe(); NF121C.inbox = ch; }catch(e){ console.warn('nf121 inbox', e); } }
setInterval(() => { try{ nf121Inbox(); }catch(e){} }, 5000);
async function nf121Send(to, event, payload){ try{ let ch = NF121C.peers[to]; if(!ch){ ch = sb.channel('nfcall:' + to, {config: {private: true}}); NF121C.peers[to] = ch; } await ch.send({type: 'broadcast', event, payload: Object.assign({from: myBusiness.id, callId: NF121C.id}, payload)}); }catch(e){ console.warn('nf121 send', e); } }
function nf121Init(name){ return String(name || '?').split(/\s+/).map(w => w[0]).filter(Boolean).slice(0, 2).join('').toUpperCase() || '?'; }

// ring tones made in the browser (no sound files): ringback for the caller, a soft ring for the person called
function nf121Tone(on, kind){ try{ if(NF121C.tone){ clearInterval(NF121C.tone.iv); try{ NF121C.tone.ctx.close(); }catch(e){} NF121C.tone = null; } if(!on) return;
  const ctx = new (window.AudioContext || window.webkitAudioContext)(); const beep = () => { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.value = kind === 'in' ? 660 : 440; o.connect(g); g.connect(ctx.destination); g.gain.setValueAtTime(0.0001, ctx.currentTime); g.gain.exponentialRampToValueAtTime(0.08, ctx.currentTime + 0.05); g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.9); o.start(); o.stop(ctx.currentTime + 1); };
  beep(); NF121C.tone = {ctx, iv: setInterval(beep, kind === 'in' ? 2000 : 3000)}; }catch(e){} }

function nf121Screen(name, kind, status){
  let o = document.getElementById('nf121Call'); if(o) o.remove();
  o = document.createElement('div'); o.id = 'nf121Call'; o.className = kind === 'video' ? 'vid' : 'aud'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-label', (kind === 'video' ? 'Video' : 'Audio') + ' call with ' + name);
  o.innerHTML = `<video class="rv" autoplay playsinline></video><audio class="ra" autoplay></audio>
    <div class="who"><div class="av"><span>${nf121E(nf121Init(name))}</span><i></i><i></i></div><b>${nf121E(name)}</b><span class="st" id="nf121St">${nf121E(status)}</span><span class="tm" id="nf121Tm"></span></div>
    <video class="lv" autoplay playsinline muted></video>
    <div class="note" id="nf121Note" hidden></div>
    <div class="ctl"><button type="button" class="c mic" onclick="nf121Mic()" aria-label="Mute">${nf121Ic(NF121I.mic, 26)}<small>Mute</small></button>
      ${kind === 'video' ? `<button type="button" class="c cam" onclick="nf121Cam()" aria-label="Camera off">${nf121Ic(NF121I.video, 26)}<small>Camera</small></button>` : ''}
      <button type="button" class="c end" onclick="nf121Hang(true)" aria-label="End call">${nf121Ic(NF121I.phone, 28, 'style="transform:rotate(135deg)"')}<small>End</small></button></div>`;
  document.body.appendChild(o); requestAnimationFrame(() => o.classList.add('in')); return o; }
function nf121Status(t, cls){ const s = document.getElementById('nf121St'); if(s){ s.textContent = t; s.className = 'st' + (cls ? ' ' + cls : ''); } }
function nf121Timer(){ const o = document.getElementById('nf121Call'); if(o) o.classList.add('live'); NF121C.t0 = Date.now(); clearInterval(NF121C.tiv); const tick = () => { const s = Math.floor((Date.now() - NF121C.t0) / 1000), el = document.getElementById('nf121Tm'); if(el) el.textContent = Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }; tick(); NF121C.tiv = setInterval(tick, 1000); nf121Status('Connected', 'ok'); }
async function nf121Media(kind){ try{ return await navigator.mediaDevices.getUserMedia({audio: {echoCancellation: true, noiseSuppression: true, autoGainControl: true}, video: kind === 'video' ? {width: {ideal: 1280}, height: {ideal: 720}, facingMode: 'user'} : false}); }
  catch(e){ if(kind === 'video'){ try{ const s = await navigator.mediaDevices.getUserMedia({audio: true}); showToast('Camera not available, so this is a voice call.', 'info'); return s; }catch(e2){} } return null; } }
function nf121Attach(local){ const o = document.getElementById('nf121Call'); if(!o) return; if(local){ const lv = o.querySelector('.lv'); if(lv && NF121C.ls && NF121C.ls.getVideoTracks().length){ lv.srcObject = NF121C.ls; o.classList.add('hasl'); } } }
function nf121Mic(){ const s = NF121C.ls; if(!s) return; const on = !s.getAudioTracks().some(t => t.enabled); s.getAudioTracks().forEach(t => t.enabled = on); const b = document.querySelector('#nf121Call .mic'); if(b){ b.classList.toggle('off', !on); b.innerHTML = nf121Ic(on ? NF121I.mic : NF121I.micOff, 26) + `<small>${on ? 'Mute' : 'Unmute'}</small>`; } }
function nf121Cam(){ const s = NF121C.ls; if(!s) return; const v = s.getVideoTracks(); if(!v.length) return; const on = !v.some(t => t.enabled); v.forEach(t => t.enabled = on); const b = document.querySelector('#nf121Call .cam'); if(b){ b.classList.toggle('off', !on); b.innerHTML = nf121Ic(on ? NF121I.video : NF121I.videoOff, 26) + `<small>${on ? 'Camera' : 'Camera off'}</small>`; } const o = document.getElementById('nf121Call'); if(o) o.classList.toggle('camoff', !on); }
function nf121Pc(){ const pc = new RTCPeerConnection({iceServers: NF121_ICE}); NF121C.pc = pc;
  pc.onicecandidate = e => { if(e.candidate && NF121C.peer && NF121C.real) nf121Send(NF121C.peer, 'ice', {c: e.candidate.toJSON()}); };
  pc.ontrack = e => { const o = document.getElementById('nf121Call'); if(!o) return; const st = e.streams[0]; if(e.track.kind === 'video'){ const rv = o.querySelector('.rv'); rv.srcObject = st; o.classList.add('hasr'); } else { const ra = o.querySelector('.ra'); ra.srcObject = st; } };
  pc.onconnectionstatechange = () => { const s = pc.connectionState; if(s === 'connected'){ nf121Tone(false); clearTimeout(NF121C.to); nf121Timer(); } else if(s === 'failed'){ nf121Fail("Couldn't connect. Your networks may be blocking calls. Try again on Wi-Fi, or call them on Viber."); } else if(s === 'disconnected'){ nf121Status('Reconnecting…'); } };
  return pc; }
async function nf121Ice(c){ try{ if(NF121C.pc && NF121C.pc.remoteDescription) await NF121C.pc.addIceCandidate(c); else NF121C.qIce.push(c); }catch(e){} }
async function nf121Flush(){ const q = NF121C.qIce.splice(0); for(const c of q){ try{ await NF121C.pc.addIceCandidate(c); }catch(e){} } }

async function nf121Call(id, kind){
  nf121MenuClose(); if(NF121C.st !== 'idle') return showToast('You\'re already in a call.', 'warn');
  const c = nf121ConvById(id) || nf119Conv(), name = nf119Name(c) || 'Contact';
  if(!navigator.mediaDevices || !window.RTCPeerConnection) return showToast('This browser can\'t make calls. Try Chrome or the Nifti app.', 'warn');
  const real = typeof myBusiness !== 'undefined' && myBusiness && nf121Uuid(id);
  if(typeof myBusiness !== 'undefined' && myBusiness && !real){
    slModal('nf121NoCall', `<div class="sl-sheet-h"><b>${kind === 'video' ? 'Video' : 'Audio'} call</b><button class="sl-x" onclick="slClose('nf121NoCall')" aria-label="Close">✕</button></div><div class="nf121-del"><span class="ic g">${nf121Ic(kind === 'video' ? NF121I.video : NF121I.phone, 26)}</span><p><b>${nf121E(name)}</b> isn't on Nifti yet, so a Nifti call can't reach them.</p><p class="sm">Call them on Viber or your phone for now. Once they join Nifti, calls work right here.</p><div class="ac"><button type="button" class="nf82-btn p" onclick="slClose('nf121NoCall')">OK</button></div></div>`); return; }
  Object.assign(NF121C, {st: 'out', peer: String(id), kind, name, real: !!real, id: 'c' + Date.now() + Math.random().toString(36).slice(2, 7), qIce: []});
  nf121Screen(name, kind, 'Calling…'); nf121Tone(true, 'out');
  NF121C.ls = await nf121Media(kind); if(NF121C.st !== 'out') return;
  if(!NF121C.ls){ nf121Fail('Nifti needs your microphone for calls. Allow it in your browser settings, then try again.'); return; }
  nf121Attach(true);
  if(!real){ // demo: a realistic walk-through of the call screen
    const n = document.getElementById('nf121Note'); if(n){ n.hidden = false; n.textContent = 'Demo call. In your real account this rings ' + name + '\'s Nifti app.'; }
    NF121C.to = setTimeout(() => { if(NF121C.st !== 'out') return; nf121Tone(false); NF121C.st = 'live'; nf121Timer(); }, 2600); return; }
  const pc = nf121Pc(); NF121C.ls.getTracks().forEach(t => pc.addTrack(t, NF121C.ls));
  const offer = await pc.createOffer(); await pc.setLocalDescription(offer);
  await nf121Send(NF121C.peer, 'ring', {kind, name: myBusiness.name || 'A Nifti shop', sdp: pc.localDescription.toJSON()});
  nf121Status('Ringing…'); NF121C.to = setTimeout(() => { if(NF121C.st === 'out'){ nf121Send(NF121C.peer, 'end', {}); nf121Fail('No answer. Try again later, or send them a message.'); } }, 40000);
}
function nf121Sig(ev, p){
  if(ev === 'ring'){ if(NF121C.st !== 'idle'){ nf121SendTo(p.from, 'busy', p.callId); return; } NF121C.inc = p; nf121Incoming(p); return; }
  if(p.callId && p.callId !== NF121C.id && !(NF121C.inc && NF121C.inc.callId === p.callId)) return;
  if(ev === 'answer' && NF121C.st === 'out' && NF121C.pc){ NF121C.st = 'conn'; nf121Status('Connecting…'); NF121C.pc.setRemoteDescription(p.sdp).then(nf121Flush).catch(() => nf121Fail('Couldn\'t connect the call.')); }
  else if(ev === 'ice'){ nf121Ice(p.c); }
  else if(ev === 'decline'){ nf121Fail(NF121C.name + ' can\'t talk right now.'); }
  else if(ev === 'busy'){ nf121Fail(NF121C.name + ' is on another call.'); }
  else if(ev === 'end'){ if(NF121C.st === 'ringing'){ const nm = (NF121C.inc && NF121C.inc.name) || 'a shop'; nf121InClose(); nf121Reset(); showToast('Missed call from ' + nm + '.', 'info'); } else nf121Hang(false, 'Call ended'); }
}
function nf121SendTo(to, ev, callId){ const keep = NF121C.id; NF121C.id = callId; nf121Send(to, ev, {}); NF121C.id = keep; }
function nf121Incoming(p){
  NF121C.st = 'ringing'; let muted = false; try{ muted = nf121Has2(nf121St().muted, p.from); }catch(e){} if(!muted) nf121Tone(true, 'in');
  let d = document.getElementById('nf121In'); if(d) d.remove(); d = document.createElement('div'); d.id = 'nf121In'; d.setAttribute('role', 'alertdialog');
  d.innerHTML = `<div class="cd"><div class="av"><span>${nf121E(nf121Init(p.name))}</span><i></i><i></i></div><small>Incoming ${p.kind === 'video' ? 'video' : 'audio'} call</small><b>${nf121E(p.name || 'A Nifti shop')}</b>
    <div class="bt"><button type="button" class="no" onclick="nf121Decline()">${nf121Ic(NF121I.phone, 26, 'style="transform:rotate(135deg)"')}<span>Decline</span></button><button type="button" class="ok" onclick="nf121Accept()">${nf121Ic(p.kind === 'video' ? NF121I.video : NF121I.phone, 26)}<span>Accept</span></button></div></div>`;
  document.body.appendChild(d); NF121C.to = setTimeout(() => { if(NF121C.st === 'ringing'){ nf121InClose(); nf121Reset(); showToast('Missed call from ' + (p.name || 'a shop') + '.', 'info'); } }, 45000); }
function nf121InClose(){ nf121Tone(false); const d = document.getElementById('nf121In'); if(d) d.remove(); }
function nf121Decline(){ const p = NF121C.inc; nf121InClose(); if(p) nf121SendTo(p.from, 'decline', p.callId); nf121Reset(); }
async function nf121Accept(){ const p = NF121C.inc; if(!p) return; nf121InClose(); clearTimeout(NF121C.to);
  Object.assign(NF121C, {st: 'conn', peer: p.from, kind: p.kind, name: p.name || 'Nifti shop', real: true, id: p.callId});
  nf121Screen(NF121C.name, p.kind, 'Connecting…'); NF121C.ls = await nf121Media(p.kind); if(!NF121C.ls){ nf121Send(p.from, 'decline', {}); nf121Fail('Nifti needs your microphone for calls. Allow it in your browser settings.'); return; }
  nf121Attach(true); const pc = nf121Pc(); NF121C.ls.getTracks().forEach(t => pc.addTrack(t, NF121C.ls));
  await pc.setRemoteDescription(p.sdp); const ans = await pc.createAnswer(); await pc.setLocalDescription(ans); await nf121Flush();
  await nf121Send(p.from, 'answer', {sdp: pc.localDescription.toJSON()});
  NF121C.to = setTimeout(() => { if(NF121C.pc && NF121C.pc.connectionState !== 'connected') nf121Fail("Couldn't connect. Try again on Wi-Fi, or call them on Viber."); }, 25000); }
function nf121Fail(msg){ nf121Tone(false); const o = document.getElementById('nf121Call'); nf121Stop(); if(o){ nf121Status(msg, 'bad'); o.classList.add('done'); o.querySelector('.ctl').innerHTML = `<button type="button" class="c close" onclick="nf121Close()">${nf121Ic(NF121I.x, 26)}<small>Close</small></button>`; } else showToast(msg, 'warn'); NF121C.st = 'idle'; }
function nf121Hang(send, msg){ if(send && NF121C.real && NF121C.peer) nf121Send(NF121C.peer, 'end', {}); const secs = NF121C.t0 ? Math.floor((Date.now() - NF121C.t0) / 1000) : 0; nf121Tone(false); nf121Stop();
  const o = document.getElementById('nf121Call'); if(o){ o.classList.add('out'); setTimeout(() => o.remove(), 220); }
  showToast((msg || 'Call ended') + (secs ? ' · ' + Math.floor(secs / 60) + ':' + String(secs % 60).padStart(2, '0') : ''), 'info'); nf121Reset(); }
function nf121Close(){ const o = document.getElementById('nf121Call'); if(o) o.remove(); nf121Reset(); }
function nf121Stop(){ clearTimeout(NF121C.to); clearInterval(NF121C.tiv); try{ if(NF121C.pc) NF121C.pc.close(); }catch(e){} try{ if(NF121C.ls) NF121C.ls.getTracks().forEach(t => t.stop()); }catch(e){} NF121C.pc = null; NF121C.ls = null; }
function nf121Reset(){ nf121Stop(); Object.assign(NF121C, {st: 'idle', peer: null, inc: null, t0: 0, qIce: [], real: false}); }
window.addEventListener('beforeunload', () => { try{ if(NF121C.st !== 'idle' && NF121C.real && NF121C.peer) nf121Send(NF121C.peer, 'end', {}); }catch(e){} });

/* ---------- Shipping routes: tap a rider again to unpick, any date, a status that says what's missing ---------- */
const NF121R = {r: null, w: null, extra: []};
function nf121RDay(iso){ if(!iso) return ''; if(iso === APP_TODAY) return 'today'; try{ if(iso === addDaysIso(APP_TODAY, 1)) return 'tomorrow'; }catch(e){} return 'on ' + new Date(iso + 'T00:00:00').toLocaleDateString('en-PH', {weekday: 'short', month: 'short', day: 'numeric'}); }
function nf121RSel(sel, v){ if(!sel) return; if(v && ![...sel.options].some(o => o.value === v)){ const o = document.createElement('option'); o.value = v; o.textContent = new Date(v + 'T00:00:00').toLocaleDateString('en-PH', {weekday: 'short', month: 'short', day: 'numeric'}); sel.appendChild(o); }
  if(!v && ![...sel.options].some(o => o.value === '')){ const o = document.createElement('option'); o.value = ''; o.textContent = '—'; o.hidden = true; sel.insertBefore(o, sel.firstChild); } sel.value = v || ''; }
function nf121RMarks(){ document.querySelectorAll('.nf116-who [data-k]').forEach(b => { const sel = document.getElementById(b.dataset.k === 'r' ? 'nf76Rider' : 'nf76When'); b.classList.toggle('on', !!sel && !!sel.value && b.dataset.v === sel.value); }); try{ nf83FixContrast(document.querySelector('.nf116-who')); }catch(e){} }
try{ nf116Pick = function(kind, val){ const sel = document.getElementById(kind === 'r' ? 'nf76Rider' : 'nf76When'); if(!sel) return; const off = sel.value === val; const v = off ? '' : val;
    nf121RSel(sel, v); NF121R[kind] = v; sel.dispatchEvent(new Event('change', {bubbles: true})); nf121RMarks(); nf116WhoSum(); }; window.nf116Pick = nf116Pick; }catch(e){}
function nf121RDate(inp){ const v = inp.value; if(!v) return; if(v < APP_TODAY){ showToast('Pick today or a later day.', 'warn'); inp.value = ''; return; }
  if(v !== APP_TODAY && v !== addDaysIso(APP_TODAY, 1) && NF121R.extra[0] !== v){ NF121R.extra = [v]; document.querySelectorAll('.nf116-who .opts button.dc').forEach(b => { if(b.dataset.v !== APP_TODAY && b.dataset.v !== addDaysIso(APP_TODAY, 1)) b.remove(); }); } nf121RWhen(); const s = document.getElementById('nf76When'); if(s){ nf121RSel(s, v); NF121R.w = v; s.dispatchEvent(new Event('change', {bubbles: true})); nf121RMarks(); nf116WhoSum(); } inp.value = ''; }
function nf121RWhen(){ const opts = document.querySelector('.nf116-who .row:last-of-type .opts'); if(!opts) return; const w = document.getElementById('nf76When'); if(!w) return;
  NF121R.extra.forEach(v => { if(!opts.querySelector(`[data-v="${v}"]`)){ nf121RSel(w, w.value); if(![...w.options].some(o => o.value === v)){ const o = document.createElement('option'); o.value = v; o.textContent = nf121RDay(v).replace(/^on /, ''); w.appendChild(o); }
      const lab = new Date(v + 'T00:00:00'); const b = document.createElement('button'); b.type = 'button'; b.className = 'dc'; b.dataset.k = 'w'; b.dataset.v = v; b.setAttribute('onclick', "nf116Pick('w', this.dataset.v)");
      b.innerHTML = `<b>${lab.toLocaleDateString('en-PH', {weekday: 'long'})}</b><small>${lab.toLocaleDateString('en-PH', {weekday: 'short', month: 'short', day: 'numeric'})}</small>`; const pk = opts.querySelector('.nf121-pd'); opts.insertBefore(b, pk); } });
  if(!opts.querySelector('.nf121-pd')){ const l = document.createElement('label'); l.className = 'nf121-pd'; l.innerHTML = `<b>${nf121Ic('<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>', 18)}Other day</b><small>Pick a date</small><input type="date" min="${APP_TODAY}" aria-label="Pick a delivery date" onchange="nf121RDate(this)">`;
    l.addEventListener('click', e => { const i = l.querySelector('input'); if(e.target !== i){ e.preventDefault(); try{ i.showPicker(); }catch(x){ i.focus(); i.click(); } } }); opts.appendChild(l); } }
function nf121RApply(){ const r = document.getElementById('nf76Rider'), w = document.getElementById('nf76When'); if(!r || !w || !document.querySelector('.nf116-who')) return;
  nf121RWhen(); if(NF121R.r !== null && r.value !== NF121R.r) nf121RSel(r, NF121R.r); if(NF121R.w !== null && w.value !== NF121R.w) nf121RSel(w, NF121R.w); nf121RMarks(); nf117Conf(); }
try{ nf117Conf = function(){ const s = document.getElementById('nf116Sum'), r = document.getElementById('nf76Rider'), w = document.getElementById('nf76When'); if(!s || !r || !w) return;
    const n = nf75Ready().length, noR = !r.value, noW = !w.value; let html;
    if(noR || noW){ const what = noR && noW ? 'a rider and a day' : noR ? 'a rider' : 'a day';
      html = `<span class="av">${nf121Ic('<circle cx="12" cy="12" r="9"/><path d="M12 7v6M12 16.5v.5"/>', 24)}</span><span class="tx"><small>Not ready yet</small><b>Pick ${what}</b><em>${noR && noW ? 'Tap a name and a day above, then send.' : noR ? 'Tap who takes ' + (n === 1 ? 'this order' : 'these orders') + ' above.' : 'Tap when it goes out above.'}</em></span>`; }
    else { const name = (r.options[r.selectedIndex] || {}).text || 'The rider', d = new Date(w.value + 'T00:00:00').toLocaleDateString('en-PH', {weekday: 'long', month: 'short', day: 'numeric'});
      html = `<span class="av">${nf116Ini(name)}</span><span class="tx"><small>Ready to send</small><b>${nf76E(name.split(' ')[0])} takes ${n === 1 ? 'this order' : 'these ' + n + ' orders'} ${nf121RDay(w.value)}</b><em>${nf76E(d)}</em></span><span class="ok">${nf117Ic(NF117_RI.ok, 22)}</span>`; }
    s.classList.toggle('nf121-miss', noR || noW); if(s.dataset.k !== html){ s.dataset.k = html; s.innerHTML = html; } }; window.nf117Conf = nf117Conf; }catch(e){}
function nf121RGuard(){ const r = document.getElementById('nf76Rider'), w = document.getElementById('nf76When'); if(r && w && r.value && w.value) return true;
  const s = document.getElementById('nf116Sum'); if(s){ nf117Conf(); s.classList.remove('nf121-flash'); void s.offsetWidth; s.classList.add('nf121-flash'); }
  showToast(!r || !r.value ? (w && !w.value ? 'Pick a rider and a day first.' : 'Pick a rider first.') : 'Pick a day first.', 'warn'); return false; }
try{ const _sr121 = nf76SendReady; nf76SendReady = function(){ if(!nf121RGuard()) return; return _sr121.apply(this, arguments); }; window.nf76SendReady = nf76SendReady; }catch(e){}
try{ const _so121 = nf115SendOne; nf115SendOne = function(){ if(!nf121RGuard()) return; return _so121.apply(this, arguments); }; window.nf115SendOne = nf115SendOne; }catch(e){}
try{ const _b121 = nf75Board; nf75Board = function(){ const x = _b121.apply(this, arguments); try{ nf121RApply(); }catch(e){} return x; }; window.nf75Board = nf75Board; NF45_AFTER.push(() => { if(document.querySelector('#page-routes.active .nf116-who')) nf121RApply(); }); }catch(e){}

/* ---------- Landing + pricing: centred toggles, one-line hooks, sharper screens ---------- */
try{ NF119_PLAN.pro = ['For owners who want control.', 'Catch missing cash the same day'];
  NF119_PLAN.business = ['For distributors and branches.', 'Every purchase, never forgotten']; }catch(e){}
function nf121Fit(el, min){ if(!el) return; el.style.fontSize = ''; let f = parseFloat(getComputedStyle(el).fontSize) || 15, n = 0; while(el.scrollWidth > el.clientWidth + 1 && f > (min || 12.5) && n++ < 12){ f -= .5; el.style.fontSize = f + 'px'; } }
function nf121Land(){ const va = document.getElementById('view-app'); if(va && !va.classList.contains('hidden')) return;
  try{ nf120Plans(); }catch(e){}
  document.querySelectorAll('.nf119-win').forEach(w => { w.classList.add('nf121-win'); nf121Fit(w.querySelector('b'), 12.5); });
  document.querySelectorAll('nav .nav-links').forEach(n => { if(n.parentElement) n.parentElement.classList.add('nf121-navin'); });
  // real screens: fresh, sharper copies; their frames follow each picture's own shape so nothing is cut
  document.querySelectorAll('img[src*="landing/"]').forEach(i => { const s = i.getAttribute('src'); if(/[?&]v=121\b/.test(s)) return; const base = s.replace(/\?.*$/, ''); i.setAttribute('src', base + '?v=121');
    const k = (base.match(/landing\/(\w+)\.webp/) || [])[1], D = NF121_SHOT[k]; if(D){ i.setAttribute('width', D[0]); i.setAttribute('height', D[1]); } }); }
const NF121_SHOT = {stock: [828, 431], owed: [828, 576], books: [828, 523], routes: [390, 671], buying: [390, 700], store: [390, 631]};
try{ const _l121 = nf119Land; nf119Land = function(){ const r = _l121.apply(this, arguments); nf121Land(); return r; }; window.nf119Land = nf119Land; }catch(e){}
setTimeout(nf121Land, 1000); setTimeout(nf121Land, 2800); setTimeout(nf121Land, 6200);
try{ const _nv121 = navigate; navigate = function(p){ const r = _nv121.apply(this, arguments); setTimeout(nf121Land, 60); setTimeout(nf121Land, 700); return r; }; window.navigate = navigate; }catch(e){}
window.addEventListener('resize', () => { clearTimeout(window._nf121rs); window._nf121rs = setTimeout(() => document.querySelectorAll('.nf119-win b').forEach(b => nf121Fit(b, 12.5)), 200); });

/* ---------- Getting started: calm coach, a notice that stays until you close it, easy to find again ---------- */
function nf121Note(msg){ let n = document.getElementById('nf121Note'); if(n) n.remove(); n = document.createElement('div'); n.id = 'nf121Note'; n.setAttribute('role', 'status');
  n.innerHTML = `<span class="ic">${nf121Ic('<path d="M9 11l3 3 8-8"/><path d="M20 12v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h9"/>', 20)}</span><p>${msg}</p><button type="button" class="ok" onclick="nf118Bring(); document.getElementById('nf121Note')?.remove()">Open it</button><button type="button" class="x" aria-label="Close" onclick="this.parentElement.remove()">${nf121Ic('<path d="M18 6 6 18M6 6l12 12"/>', 16)}</button>`;
  document.body.appendChild(n); }
try{ nf118Gone = function(){ nf118LS('gone', '1'); nf118Coach(); nf121Note('Getting started is hidden. Bring it back any time: <b>Getting started</b> at the bottom of the left menu, or tap your name.'); }; window.nf118Gone = nf118Gone; }catch(e){}
try{ const _sh121 = nf82StartHide; nf82StartHide = function(){ const st = window.showToast; window.showToast = function(){}; try{ _sh121.apply(this, arguments); } finally { window.showToast = st; } nf121Note('Closed. Your checklist is in the <b>Getting started</b> button, bottom corner, and at the bottom of the left menu.'); }; window.nf82StartHide = nf82StartHide; }catch(e){}
try{ const _br121 = nf118Bring; nf118Bring = function(){ const n = document.getElementById('nf121Note'); if(n) n.remove(); return _br121.apply(this, arguments); }; window.nf118Bring = nf118Bring; }catch(e){}
function nf121GsSide(){ const sb = document.querySelector('#view-app .sidebar, #view-app aside.sidebar, #sidebar'); if(!sb) return; let b = document.getElementById('nf121Gs');
  let S = null; try{ S = nf118State(); }catch(e){} const done = S ? S.done : 0, tot = S ? S.total : 0, pct = tot ? Math.round(done / tot * 100) : 0;
  const html = `<span class="r" style="--p:${pct}"><i>${done}/${tot}</i></span><span class="t"><b>Getting started</b><small>${tot && done >= tot ? 'All done. Nice work!' : 'Your setup checklist'}</small></span>`;
  if(!b){ b = document.createElement('button'); b.type = 'button'; b.id = 'nf121Gs'; b.onclick = () => nf118Bring(); sb.appendChild(b); }
  if(b.dataset.k !== html){ b.dataset.k = html; b.innerHTML = html; } if(b.parentElement !== sb || sb.lastElementChild !== b) sb.appendChild(b); }
function nf121GsMenu(){ const m = document.querySelector('#userMenuDropdown .nf118-mi'); if(m && !m.classList.contains('nf121-mi')){ m.classList.add('nf121-mi'); const t = m.querySelector('.notif-text'); if(t) t.innerHTML = `<span class="nf121-mic">${nf121Ic('<path d="M9 11l3 3 8-8"/><path d="M20 12v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h9"/>', 17)}</span>Getting started guide`; } }
try{ NF45_AFTER.push(() => { try{ nf121GsSide(); nf121GsMenu(); }catch(e){} }); }catch(e){}
document.addEventListener('click', e => { if(e.target.closest && e.target.closest('.user-chip, #userChip, .nav-user, [onclick*="toggleUserMenu"]')) setTimeout(nf121GsMenu, 30); }, true);
setTimeout(() => { try{ nf121GsSide(); }catch(e){} }, 2500);

/* ---------- Home: Today's list header ---------- */
try{ NF99I.sun = '<path d="M9 5h11M9 12h11M9 19h11"/><circle cx="4.5" cy="5" r="1.4"/><circle cx="4.5" cy="12" r="1.4"/><circle cx="4.5" cy="19" r="1.4"/>'; }catch(e){}
function nf121TodayLeg(){ const h = document.querySelector('#mhHome .nf99-today .h'); if(!h) return; const lg = h.querySelector('.ht .nf104-leg'); if(lg) h.appendChild(lg); }
try{ NF45_AFTER.push(nf121TodayLeg); const _rt121h = window.nf99Paint; }catch(e){}
document.addEventListener('click', () => setTimeout(nf121TodayLeg, 0), true);
