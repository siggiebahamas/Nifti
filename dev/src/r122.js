/* ===== R122 ===== Messages (Viber link calls, archive folder, composer), landing, Home, Shipping routes */

/* =================== Messages =================== */
const NF122 = {};
function nf122E(s){ return nf121E(s); }
function nf122Ic(p, s, x){ return nf121Ic(p, s, x); }

/* ---------- Archived: its own folder; archived chats leave every other list; one tap to unarchive ---------- */
try{ if(!NF39_KEYS.includes('arch')){ NF39_F.push({k: 'arch', l: 'Archived', s: 'Archived'}); NF39_KEYS.push('arch'); } NF39_IC.arch = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="4" width="20" height="5" rx="1"/><path d="M4 9v10a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9M10 13h4"/></svg>'; }catch(e){}
NF122.hide = false;
function nf122Gone(id){ const s = nf121St(); id = String(id); return {arch: nf121Has2(s.arch, id), del: nf121Has2(s.del, id)}; }
try{ const _ac122 = allConversations; allConversations = function(){ const r = _ac122.apply(this, arguments); if(!NF122.hide || !Array.isArray(r)) return r; const s = nf121St(); return r.filter(c => !c || !(nf121Has2(s.del, c.id) || (NF122.hide === 'live' && nf121Has2(s.arch, c.id)))); }; window.allConversations = allConversations; }catch(e){}
function nf122ArchHtml(){ const s = nf121St(); const list = nf119AllConvs().filter(c => c && nf121Has2(s.arch, c.id) && !nf121Has2(s.del, c.id)).sort((a, b) => nf33Ts(b).localeCompare(nf33Ts(a)));
  const note = `<p class="nf122-anote">Archived chats are tucked away here. New messages from them still come in. Tap <b>Unarchive</b> to put a chat back in your list.</p>`;
  if(!list.length) return note + `<p class="nf33-empty">Nothing archived. Hover a chat (or tap its ⋯) and choose Archive to tuck it away.</p>`;
  return note + list.map(c => `<div class="nf122-arow">${nf33Row(c)}<button type="button" class="nf122-ua" onclick="nf122Unarch('${nf122E(String(c.id))}')">${nf122Ic('<path d="M3 7h18v13a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z"/><path d="M12 17v-6M9 13l3-3 3 3M2 3h20v4H2z"/>', 17)}Unarchive</button></div>`).join(''); }
try{ const _lh122 = nf39ListHtml; nf39ListHtml = function(tab){ if(tab === 'arch') return nf122ArchHtml(); NF122.hide = 'live'; try{ return _lh122.apply(this, arguments); } finally { NF122.hide = false; } }; window.nf39ListHtml = nf39ListHtml; }catch(e){}
try{ const _sh122 = nf33SearchHtml; nf33SearchHtml = function(){ NF122.hide = 'del'; try{ return _sh122.apply(this, arguments); } finally { NF122.hide = false; } }; window.nf33SearchHtml = nf33SearchHtml; }catch(e){}
try{ const _cn122 = nf39Counts; nf39Counts = function(){ NF122.hide = 'live'; try{ return _cn122.apply(this, arguments); } finally { NF122.hide = false; } }; window.nf39Counts = nf39Counts; }catch(e){}
try{ const _nv122 = nf39Nav; nf39Nav = function(tab){ const r = _nv122.apply(this, arguments); const nav = document.getElementById('nf39Fold'); if(!nav) return r;
    const s = nf121St(), n = nf119AllConvs().filter(c => c && nf121Has2(s.arch, c.id) && !nf121Has2(s.del, c.id)).length; let b = nav.querySelector('[data-f="arch"]');
    if(!n && tab !== 'arch'){ if(b) b.remove(); return r; }
    const html = `<span class="nf39-ic">${NF39_IC.arch}</span><span class="nf39-l">Archived</span>${n ? `<em class="g">${n}</em>` : ''}`;
    if(!b){ b = document.createElement('button'); b.type = 'button'; b.className = 'nf39-fi nf122-af'; b.dataset.f = 'arch'; b.title = 'Archived'; b.onclick = () => nf33SetTab('arch'); const sp = nav.querySelector('.nf39-sp'); nav.insertBefore(b, sp || null); }
    if(b._h !== html){ b.innerHTML = html; b._h = html; } b.classList.toggle('on', tab === 'arch'); b.setAttribute('aria-current', tab === 'arch' ? 'true' : 'false'); return r; }; window.nf39Nav = nf39Nav; }catch(e){}
function nf122Unarch(id){ const c = nf121ConvById(id), name = nf119Name(c) || 'Chat'; nf121Toggle('arch', id, false); nf33Paint();
  nf119Undo(`${name} is back in your chats.`, () => { nf121Toggle('arch', id, true); nf33Paint(); });
  if(!nf119AllConvs().some(x => nf121Has2(nf121St().arch, x.id))) nf33SetTab('all'); }
// archive / unarchive / delete from the ⋯ menu repaint the folders right away
try{ const _ra122 = nf121RowAct; nf121RowAct = function(id, a){ const r = _ra122.apply(this, arguments); if(a === 'arch'){ try{ nf33Paint(); }catch(e){} if(nf121Has2(nf121St().arch, String(id)) && String(activeConvId) === String(id)) showToast('Archived. Find it in the Archived folder.', 'success'); } return r; }; window.nf121RowAct = nf121RowAct; }catch(e){}
try{ NF121M.arch = false; const _lm122 = nf119ListMarks; nf119ListMarks = function(){ NF121M.arch = false; const r = _lm122.apply(this, arguments); const f = document.getElementById('nf121Arch'); if(f) f.remove();
    document.querySelectorAll('#page-messages .nf33-row[hidden]').forEach(row => { row.hidden = false; }); return r; }; window.nf119ListMarks = nf119ListMarks; }catch(e){}

/* ---------- composer: one clear "Add file" button, no voice-note button; the top paperclip can add a file too ---------- */
function nf122Comp(){ const row = document.querySelector('#page-messages .composer-row'); if(!row) return;
  row.querySelectorAll('.composer-attach-btn').forEach(b => { const oc = b.getAttribute('onclick') || ''; if(/recordVoiceNote/.test(oc) || /fileInput/.test(oc)) b.classList.add('nf122-x'); });
  if(!row.querySelector('.nf122-add')){ const b = document.createElement('button'); b.type = 'button'; b.className = 'nf122-add'; b.title = 'Add a photo or file'; b.innerHTML = `${nf122Ic('<path d="M12 5v14M5 12h14"/>', 18)}Add file`;
    b.onclick = () => { const f = document.getElementById('fileInput'); if(f) f.click(); }; const old = row.querySelector('.composer-attach-btn.nf122-x'); if(old) old.insertAdjacentElement('beforebegin', b); else row.insertBefore(b, row.firstChild); } }
document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('#page-messages .msg-thread-head .nf89-fb'); if(!b) return;
  const tb = document.getElementById('threadBody'); if(tb && tb.dataset.filesView === '1') return; // in the files view the clip takes you back to the chat
  e.preventDefault(); e.stopImmediatePropagation(); nf122ClipMenu(b); }, true);
function nf122ClipMenu(btn){ nf121MenuClose(); const m = document.createElement('div'); m.id = 'nf121Menu'; m.className = 'nf121-menu nf122-clip'; m.setAttribute('role', 'menu');
  m.innerHTML = `<button type="button" role="menuitem" onclick="nf121MenuClose(); document.getElementById('fileInput').click()">${nf122Ic('<path d="M12 5v14M5 12h14"/>', 19)}Add a photo or file</button><button type="button" role="menuitem" onclick="nf121MenuClose(); toggleFilesView()">${nf122Ic('<path d="M21.4 11.1 12.2 20.3a6 6 0 0 1-8.5-8.5l9.2-9.2a4 4 0 0 1 5.7 5.7L9.4 17.5a2 2 0 0 1-2.8-2.8l8.5-8.5"/>', 19)}See all files in this chat</button>`;
  document.body.appendChild(m); const r = btn.getBoundingClientRect(), w = m.offsetWidth; m.style.top = Math.round(r.bottom + 6) + 'px'; m.style.left = Math.round(Math.max(12, Math.min(innerWidth - w - 12, r.right - w))) + 'px'; }

/* ---------- back to chats: a big labelled button, and a clear way back from the files view ---------- */
function nf122Back(){ const b = document.querySelector('#page-messages .msg-back-btn'); if(b && !b.classList.contains('nf122-bk')){ b.classList.add('nf122-bk'); b.setAttribute('role', 'button'); b.setAttribute('aria-label', 'Back to chats'); b.innerHTML = `${nf122Ic('<path d="M15 18l-6-6 6-6"/>', 20)}<span>Chats</span>`; }
  const tb = document.getElementById('threadBody'); if(!tb) return; const fv = tb.dataset.filesView === '1'; let bar = document.getElementById('nf122FvBack');
  if(fv && !bar){ bar = document.createElement('button'); bar.type = 'button'; bar.id = 'nf122FvBack'; bar.innerHTML = `${nf122Ic('<path d="M15 18l-6-6 6-6"/>', 19)}Back to the chat`; bar.onclick = () => toggleFilesView(); tb.insertBefore(bar, tb.firstChild); }
  else if(!fv && bar) bar.remove(); }

/* ---------- the "Order from them" strip: one full-width line under it in every chat ---------- */
// (CSS only, see r122.css)

/* ---------- open every chat at its newest message, even after photos load ---------- */
function nf122Bottom(){ const tb = document.getElementById('threadBody'); if(!tb || tb.dataset.filesView === '1') return; const key = String(activeConvId);
  if(NF122.botKey !== key){ NF122.botKey = key; NF122.userUp = false; }
  const go = () => { if(NF122.userUp || NF122.botKey !== String(activeConvId)) return; tb.scrollTop = tb.scrollHeight; };
  go(); requestAnimationFrame(go); setTimeout(go, 120); setTimeout(go, 450);
  tb.querySelectorAll('img').forEach(i => { if(!i.complete && !i._n122){ i._n122 = 1; i.addEventListener('load', go, {once: true}); } });
  if(!tb._n122){ tb._n122 = 1; tb.addEventListener('scroll', () => { NF122.userUp = tb.scrollHeight - tb.scrollTop - tb.clientHeight > 80; }, {passive: true}); } }
try{ const _sc122 = window.selectConversation; const w = function(){ NF122.botKey = null; const r = _sc122.apply(this, arguments); try{ nf122Bottom(); }catch(e){} return r; }; Object.keys(_sc122).forEach(k => { w[k] = _sc122[k]; }); window.selectConversation = w; try{ selectConversation = w; }catch(e){} }catch(e){}

/* ---------- quick replies: your own in blue, a clear ✕, and a check before deleting ---------- */
try{ nf121QrDel = function(i){ const it = nf121Mine()[i]; if(!it) return; nf121QrClose();
    slModal('nf122QrDel', `<div class="sl-sheet-h"><b>Delete this quick reply?</b><button class="sl-x" onclick="slClose('nf122QrDel')" aria-label="Close">✕</button></div><div class="nf121-del"><span class="ic">${nf122Ic(NF121I.x, 24)}</span><p><b>${nf122E(it[0])}</b></p><p class="sm">“${nf122E(String(it[1]).slice(0, 140))}${String(it[1]).length > 140 ? '…' : ''}”</p><div class="ac"><button type="button" class="nf82-btn s" onclick="slClose('nf122QrDel'); nf121QrToggle(true)">Keep it</button><button type="button" class="nf82-btn p nf122-red" onclick="slClose('nf122QrDel'); nf122QrDelGo(${i})">Delete</button></div></div>`); }; window.nf121QrDel = nf121QrDel; }catch(e){}
async function nf122QrDelGo(i){ const it = nf121Mine()[i]; if(!it) return; let m2 = []; try{ m2 = (bkSettings().nf_qr2 || []).filter(x => x[1] !== it[1]); }catch(e){} let m1 = []; try{ m1 = (bkSettings().nf_qr || []).filter(x => x !== it[1]); }catch(e){}
  if(await bkSaveSettings({nf_qr2: m2, nf_qr: m1})){ nf121QrToggle(true); nf119Undo('Quick reply deleted.', async () => { const a = (bkSettings().nf_qr2 || []).slice(); a.unshift(it); await bkSaveSettings({nf_qr2: a}); nf121QrToggle(true); }); } }

function nf122Strip(){ const s = document.querySelector('#page-messages .msg-thread>.nf88-ha'); if(!s) return; const t = s.parentElement.querySelector(':scope > .msg-po-tabs'); const solo = !t || !t.offsetParent; if(s.classList.contains('nf122-solo') !== solo) s.classList.toggle('nf122-solo', solo); }
function nf122MsgPass(){ if(!document.querySelector('#page-messages.active')) return; try{ nf122Comp(); nf122Back(); nf122Strip(); }catch(e){ console.warn('nf122 msg', e); } }
try{ const _rt122 = renderThread; const rt = function(){ const r = _rt122.apply(this, arguments); try{ nf122Comp(); nf122Back(); nf122Strip(); nf122Bottom(); }catch(e){} return r; }; Object.keys(_rt122).forEach(k => { rt[k] = _rt122[k]; }); window.renderThread = rt; try{ renderThread = rt; }catch(e){} }catch(e){}
try{ NF45_AFTER.push(nf122MsgPass); }catch(e){}
(window.NF_TIDY = window.NF_TIDY || []).push(nf122MsgPass);

/* =================== Landing + pricing =================== */
// the Features page shows the same plan cards as the Pricing page
function nf122Plans(){ const va = document.getElementById('view-app'); if(va && !va.classList.contains('hidden')) return;
  const src = document.querySelector('#view-pricing .nf26-pls'), dst = document.querySelector('#view-index .nf26-pls:not(.nf122-clone)'); if(!src || !src.querySelector('.nf119-win')) return;
  let box = document.querySelector('#view-index .nf122-pz');
  const html = src.outerHTML.replace(/\sid="[^"]*"/g, '').replace('class="nf26-pls', 'class="nf26-pls nf122-clone');
  if(!box){ if(!dst) return; box = document.createElement('div'); box.className = 'nf122-pz'; dst.insertAdjacentElement('beforebegin', box); dst.hidden = true; dst.classList.add('nf122-old'); }
  const vc = (document.getElementById('view-pricing').className || '').split(/\s+/).filter(c => c && c !== 'hidden' && c !== 'view' && c !== 'active'); const want = ['nf122-pz'].concat(vc).join(' '); if(box.className !== want) box.className = want;
  if(box._h !== html){ box.innerHTML = html; box._h = html; } }
try{ const _l122 = nf119Land; nf119Land = function(){ const r = _l122.apply(this, arguments); try{ nf122Plans(); }catch(e){} return r; }; window.nf119Land = nf119Land; }catch(e){}
[1200, 3000, 6500].forEach(t => setTimeout(() => { try{ nf122Plans(); }catch(e){} }, t));
try{ const _nv122 = navigate; navigate = function(p){ const r = _nv122.apply(this, arguments); setTimeout(() => { try{ nf122Plans(); }catch(e){} }, 800); return r; }; window.navigate = navigate; }catch(e){}

/* ---------- Optional extras: done-for-you setup (a shame to skip) + a monthly profit check-up (replaces the verified badge) ---------- */
const NF122_EX = {
  setup: {t: 'We set up your whole shop for you', p: 'Skip the boring part. Send us your notebook, Excel, photos or old receipts. On day one, Nifti already runs your shop the right way.', price: '₱3,500', per: 'one time', ic: '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>',
    li: ['Every item, price and stock count loaded', 'Customers, suppliers and old utang balances brought in', 'Your GCash and bank QR on every bill and pay link', 'Reminders that chase late payers for you', 'Staff roles: who sees sales, cash and costs', 'Riders, delivery days and routes ready', 'Your online store live with your best sellers', 'A 30-minute walkthrough with you and your team'],
    foot: 'Most shops never set up reminders, cash counts or staff limits. That\'s where money leaks. We set them up right, the first time.'},
  check: {t: 'Monthly profit check-up', p: 'Every month we go through your Nifti numbers with you and hand you a one-page list of what to fix. Like a business coach who already knows your books.', price: '₱990', per: 'per month', ic: '<path d="M3 3v18h18"/><path d="m7 15 4-4 3 3 5-6"/><circle cx="19" cy="8" r="2"/>',
    li: ['Missing cash and short counts, found', 'Who pays late, and how much it costs you', 'Slow stock tying up your money', 'Items priced below what they should earn', 'Three fixes for next month, in plain words'],
    foot: 'A 30-minute call each month. Cancel anytime.'}
};
function nf122ExHtml(){ const card = (k, cls) => { const x = NF122_EX[k]; return `<div class="f6-ex ${cls} nf122-ex"><div class="f6-ex-ic"><svg class="mi" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${x.ic}</svg></div>
    <div class="f6-ex-t"><b>${x.t}</b><p>${x.p}</p><ul>${x.li.map(t => `<li><span>✓</span>${t}</li>`).join('')}</ul><p class="ft">${x.foot}</p></div><div class="f6-ex-p"><strong>${x.price}</strong><span>${x.per}</span></div></div>`; };
  return card('setup', 'warm') + card('check', 'green'); }
function nf122Extras(){ document.querySelectorAll('.f6-extras').forEach(x => { if(x.dataset.n122) return; x.dataset.n122 = '1'; x.innerHTML = nf122ExHtml(); x.classList.add('nf122-exs'); }); }
try{ const _l122b = nf119Land; nf119Land = function(){ const r = _l122b.apply(this, arguments); try{ nf122Extras(); }catch(e){} return r; }; window.nf119Land = nf119Land; }catch(e){}
[900, 2600].forEach(t => setTimeout(() => { try{ nf122Extras(); }catch(e){} }, t));

/* =================== Home =================== */
// Home is rebuilt from scratch when data refreshes; put the Month highlights card and Today's list back in the same frame (no blink, never blank)
try{ const _oh122 = renderOneHome; renderOneHome = function(){ NF122.hadHi = !!document.getElementById('nf100Hi'); NF122.hadToday = !!document.getElementById('nf99Today'); const r = _oh122.apply(this, arguments); try{ if(document.getElementById('mhHome')){ if(NF122.hadHi && !document.getElementById('nf100Hi')?.isConnected) nf99MoneyPaint(); if(NF122.hadToday && !document.getElementById('nf99Today')?.isConnected){ nf99TodayPaint(); nf121TodayLeg(); } } }catch(e){} return r; }; window.renderOneHome = renderOneHome; }catch(e){ console.warn('nf122 home', e); }
function nf122Hi(){ const el = document.getElementById('nf100Hi'); if(el && el.isConnected && el.innerText.trim().length < 12){ el.dataset.k = ''; try{ nf99MoneyPaint(); }catch(e){} } }
try{ NF45_AFTER.push(page => { if(page && page.id === 'page-dashboard') nf122Hi(); }); }catch(e){}
// the name menu row reads "Getting started" (one line)
try{ const _gm122 = nf121GsMenu; nf121GsMenu = function(){ const r = _gm122.apply(this, arguments); const t = document.querySelector('#userMenuDropdown .nf118-mi .notif-text'); if(t && /Getting started guide/.test(t.textContent)) t.innerHTML = t.innerHTML.replace('Getting started guide', 'Getting started'); return r; }; window.nf121GsMenu = nf121GsMenu; }catch(e){}

/* =================== Shipping routes =================== */
// --- "Someone else": pick anyone on the team, or add a new person right here ---
function nf122Team(){ const out = [], seen = new Set(); const add = l => (l || []).forEach(m => { if(m && m.id != null && !seen.has(String(m.id))){ seen.add(String(m.id)); out.push(m); } }); try{ add(nf75Team()); }catch(e){} try{ if(typeof getActiveTeamMembers === 'function') add(getActiveTeamMembers()); }catch(e){} return out; }
function nf122RiderPop(){ const sel = document.getElementById('nf76Rider'); const team = nf122Team().filter(m => m && m.status !== 'removed');
  const row = m => { const on = sel && sel.value === m.id, role = (m.roles || [])[0] || m.role || ''; return `<button type="button" class="nf122-rp${on ? ' on' : ''}" onclick="nf122RiderSet('${nf122E(String(m.id))}')"><i>${nf122E(nf116Ini(m.name))}</i><span><b>${nf122E(String(m.name).replace(/\s*\(You\)/, ''))}</b>${role ? `<small>${nf122E(role)}${m.status === 'invited' ? ' · invited' : ''}</small>` : ''}</span>${on ? '<em>✓ Picked</em>' : ''}</button>`; };
  slModal('nf122Rider', `<div class="sl-sheet-h"><b>Who takes these orders?</b><button class="sl-x" onclick="slClose('nf122Rider')" aria-label="Close">✕</button></div>
    <div class="nf122-rpw"><div class="nf122-rpl">${team.length ? team.map(row).join('') : '<p class="sm">No one on your team yet. Add your rider below.</p>'}</div>
    <div class="nf122-add-p"><b>Add someone new</b><p class="sm">Your rider, helper or anyone who delivers. They show up here and in Team right away.</p>
      <label><span>Name</span><input id="nf122PN" placeholder="e.g. Jun Santos" autocomplete="off"></label>
      <label><span>Email${typeof myBusiness !== 'undefined' && myBusiness ? '' : ' (optional)'}</span><input id="nf122PE" type="email" placeholder="jun@gmail.com" autocomplete="off"></label>
      <p class="sm">${typeof myBusiness !== 'undefined' && myBusiness ? 'They get their own login with this email, so they can open their stop list and mark each stop done.' : 'In your account, they get their own login with this email.'}</p>
      <button type="button" class="nf82-btn p" onclick="nf122PersonAdd()">Add and pick them</button><div id="nf122PErr" class="nf122-err"></div></div></div>`);
  setTimeout(() => { const i = document.getElementById('nf122PN'); if(i && !team.length) i.focus(); }, 60); }
function nf122RiderSet(id){ slClose('nf122Rider'); const sel = document.getElementById('nf76Rider'); if(!sel) return;
  if(![...sel.options].some(o => o.value === id)){ const m = nf122Team().find(x => String(x.id) === String(id)); const o = document.createElement('option'); o.value = id; o.textContent = m ? String(m.name).replace(/\s*\(You\)/, '') : 'Rider'; sel.appendChild(o); }
  nf121RSel(sel, id); NF121R.r = id; sel.dispatchEvent(new Event('change', {bubbles: true})); nf122RiderPills(); nf121RMarks(); nf116WhoSum(); }
async function nf122PersonAdd(){ const n = (document.getElementById('nf122PN') || {}).value || '', e = (document.getElementById('nf122PE') || {}).value || '', err = document.getElementById('nf122PErr'); const name = n.trim(), email = e.trim();
  if(err) err.textContent = ''; if(!name){ if(err) err.textContent = 'Type their name first.'; return; }
  const real = typeof myBusiness !== 'undefined' && myBusiness;
  if(real){ if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){ if(err) err.textContent = 'Add their email so they can log in and see their stops.'; return; }
    try{ if(typeof requirePermission === 'function' && !requirePermission('manageTeam')) return; }catch(x){}
    const { data, error } = await sb.from('team_members').insert({business_id: myBusiness.id, name, email, roles: ['Driver'], status: 'invited'}).select('id').maybeSingle();
    if(error){ if(err) err.textContent = error.code === '23505' ? 'That email is already on your team. Pick them from the list above.' : 'Couldn\'t add them. Check your internet and try again.'; return; }
    try{ await loadMyTeamRoster(); }catch(x){}
    const m = nf122Team().find(x => (data && x.id === data.id) || (x.email && x.email.toLowerCase() === email.toLowerCase()));
    showToast(`${name} added. They get their login when they sign up with ${email}.`, 'success'); nf122RiderSet(m ? m.id : (data && data.id));
  } else { const m = {id: 'tm' + Date.now(), name, email, roles: ['Driver']}; try{ getActiveTeamMembers().push(m); }catch(x){ try{ teamMembers.push(m); }catch(y){} } showToast(`${name} added to your team.`, 'success'); nf122RiderSet(m.id); }
  try{ if(typeof renderTeamMembersList === 'function') renderTeamMembersList(); }catch(x){} }
function nf122RiderPills(){ const row = document.querySelector('.nf116-who .row:first-of-type .opts'); const sel = document.getElementById('nf76Rider'); if(!row || !sel) return;
  [...sel.options].forEach(o => { if(!o.value) return; if(!row.querySelector(`[data-k="r"][data-v="${CSS.escape(o.value)}"]`)){ const b = document.createElement('button'); b.type = 'button'; b.className = 'rc'; b.dataset.k = 'r'; b.dataset.v = o.value; b.setAttribute('onclick', "nf116Pick('r', this.dataset.v)"); const m = nf122Team().find(x => String(x.id) === o.value), role = m ? ((m.roles || [])[0] || '') : ''; b.innerHTML = `<i>${nf122E(nf116Ini(o.text))}</i><span><b>${nf122E(o.text)}</b>${role ? `<small>${nf122E(role)}</small>` : ''}</span>`; const se = row.querySelector('.nf122-se'); row.insertBefore(b, se || null); } });
  if(!row.querySelector('.nf122-se')){ const b = document.createElement('button'); b.type = 'button'; b.className = 'rc nf122-se'; b.innerHTML = `<i>${nf122Ic('<path d="M12 5v14M5 12h14"/>', 18)}</i><span><b>Someone else</b><small>Pick or add a person</small></span>`; b.onclick = nf122RiderPop; row.appendChild(b); } }

// --- "Other day": a big, easy calendar instead of the tiny browser date box ---
const NF122CAL = {y: 0, m: 0};
function nf122CalOpen(){ const w = document.getElementById('nf76When'), cur = (w && w.value) || APP_TODAY, d = new Date(cur + 'T00:00:00'); NF122CAL.y = d.getFullYear(); NF122CAL.m = d.getMonth();
  slModal('nf122Cal', `<div class="sl-sheet-h"><b>Pick the delivery day</b><button class="sl-x" onclick="slClose('nf122Cal')" aria-label="Close">✕</button></div><div class="nf122-cal" id="nf122CalB"></div>`); nf122CalPaint(); }
function nf122Iso(d){ return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
function nf122CalPaint(){ const b = document.getElementById('nf122CalB'); if(!b) return; const w = document.getElementById('nf76When'), pick = w && w.value;
  const first = new Date(NF122CAL.y, NF122CAL.m, 1), days = new Date(NF122CAL.y, NF122CAL.m + 1, 0).getDate(), lead = first.getDay(), tIso = APP_TODAY;
  const t = new Date(tIso + 'T00:00:00'), add = n => { const x = new Date(t); x.setDate(x.getDate() + n); return x; }, nextMon = (() => { const x = new Date(t); x.setDate(x.getDate() + ((8 - x.getDay()) % 7 || 7)); return x; })();
  const quick = [['In 2 days', add(2)], ['In 3 days', add(3)], ['Next Monday', nextMon], ['In a week', add(7)]];
  const prevOk = new Date(NF122CAL.y, NF122CAL.m, 1) > new Date(t.getFullYear(), t.getMonth(), 1);
  let cells = ''; for(let i = 0; i < lead; i++) cells += '<span></span>';
  for(let d = 1; d <= days; d++){ const iso = nf122Iso(new Date(NF122CAL.y, NF122CAL.m, d)), past = iso < tIso; cells += `<button type="button" class="d${iso === tIso ? ' td' : ''}${iso === pick ? ' on' : ''}" ${past ? 'disabled' : ''} onclick="nf122CalPick('${iso}')">${d}</button>`; }
  b.innerHTML = `<div class="q">${quick.map(([l, d]) => `<button type="button" onclick="nf122CalPick('${nf122Iso(d)}')"><b>${l}</b><small>${d.toLocaleDateString('en-PH', {weekday: 'short', month: 'short', day: 'numeric'})}</small></button>`).join('')}</div>
    <div class="mh"><button type="button" class="nv" ${prevOk ? '' : 'disabled'} onclick="NF122CAL.m--; if(NF122CAL.m<0){NF122CAL.m=11;NF122CAL.y--;} nf122CalPaint()" aria-label="Previous month">‹</button><b>${first.toLocaleDateString('en-PH', {month: 'long', year: 'numeric'})}</b><button type="button" class="nv" onclick="NF122CAL.m++; if(NF122CAL.m>11){NF122CAL.m=0;NF122CAL.y++;} nf122CalPaint()" aria-label="Next month">›</button></div>
    <div class="wk">${['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(x => `<span>${x}</span>`).join('')}</div><div class="gr">${cells}</div>`; }
function nf122CalPick(iso){ slClose('nf122Cal'); const inp = {value: iso}; nf121RDate(inp); }
function nf122Pd(){ const l = document.querySelector('.nf116-who .nf121-pd'); if(!l || l.classList.contains('nf122-pd')) return; const b = document.createElement('button'); b.type = 'button'; b.className = 'dc nf121-pd nf122-pd';
  b.innerHTML = `<b>${nf122Ic('<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>', 20)}Other day</b><small>Pick a date</small>`; b.onclick = nf122CalOpen; l.replaceWith(b); }
try{ const _rw122 = nf121RWhen; nf121RWhen = function(){ const r = _rw122.apply(this, arguments); try{ nf122Pd(); }catch(e){} return r; }; window.nf121RWhen = nf121RWhen; }catch(e){}
try{ const _ra122b = nf121RApply; nf121RApply = function(){ const r = _ra122b.apply(this, arguments); try{ nf122Pd(); nf122RiderPills(); nf121RMarks(); }catch(e){} return r; }; window.nf121RApply = nf121RApply; }catch(e){}
// phones: leave room under the page for the Getting started bar so the last item is never hidden behind it
try{ const _co122 = nf118Coach; nf118Coach = function(){ const r = _co122.apply(this, arguments); try{ const c = document.getElementById('nf118Coach'); const on = !!(c && !c.hidden && c.innerHTML.trim()); if(document.body.classList.contains('nf122-coach') !== on) document.body.classList.toggle('nf122-coach', on); }catch(e){} return r; }; window.nf118Coach = nf118Coach; }catch(e){}
