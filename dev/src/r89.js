/* ===== Round 89 ===== */
function nf89E(s){ return escapeHtml(String(s == null ? "" : s)); }
function nf89P(n){ return "₱" + Math.round(Number(n) || 0).toLocaleString("en-PH"); }
function nf89Demo(){ return !(typeof myBusiness !== "undefined" && myBusiness); }

/* ================= MESSAGES ================= */
/* --- All files & attachments: one clean table (name, date, type, size), from Nifti AND Viber, so nothing is missed --- */
function nf89Size(n){ n = Number(n) || 0; if(!n) return '—'; return n >= 1048576 ? (n / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(n / 1024)) + ' KB'; }
function nf89Type(name, kind){ const ext = (String(name || '').split('.').pop() || '').toLowerCase();
  if(kind === 'photo' || /^(jpe?g|png|gif|webp|heic|jfif)$/.test(ext)) return 'Photo'; if(kind === 'video' || /^(mp4|mov|3gp)$/.test(ext)) return 'Video';
  return ({pdf: 'PDF', xlsx: 'Excel', xls: 'Excel', csv: 'Spreadsheet', doc: 'Word', docx: 'Word', txt: 'Text'})[ext] || (ext ? ext.toUpperCase() + ' file' : 'File'); }
function nf89Files(conv){
  const out = [];
  (conv.messages || []).forEach(m => { if(m.vb) return; const a = m.attachment; if(!a) return;
    out.push({src: 'n', m, name: a.name || 'File', date: m.date || '', time: m.time || '', type: nf89Type(a.name, a.image ? 'photo' : ''), size: a.size || '—', from: m.from === 'me' ? 'You' : 'Them'}); });
  try{ nf36vLinkedFor(conv).forEach(t => nf36vMsgsOf(t).forEach(m => { if(!['photo', 'video', 'file'].includes(m.kind)) return;
    out.push({src: 'v', m, t, name: m.media_name || (m.kind === 'photo' ? 'Photo.jpg' : 'File'), date: String(m.at || '').slice(0, 10), time: nf36vWhen ? nf36vWhen(m.at) : '', type: nf89Type(m.media_name, m.kind), size: nf89Size(m.media_size), from: m.dir === 'out' ? 'You' : 'Them', ok: m.media_status === 'ok'}); })); }catch(e){}
  return out.sort((a, b) => String(b.date + b.time).localeCompare(String(a.date + a.time)));
}
function nf89Ico(type){ const c = {Photo: '#2563EB', PDF: '#D92D20', Excel: '#15803D', Spreadsheet: '#15803D', Word: '#1D4ED8', Video: '#7C3AED'}[type] || '#475467';
  return `<span class="fi" style="color:${c}"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${type === 'Photo' ? '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="m21 17-5-5-9 8"/>' : '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/>'}</svg></span>`; }
function nf89FilesHtml(conv){
  const fs = nf89Files(conv), q = (window._nf89Fq || '').toLowerCase(), list = q ? fs.filter(f => f.name.toLowerCase().includes(q)) : fs;
  const open = (f, i) => f.src === 'v' ? `<button type="button" class="nm" data-vbp="${nf89E(f.m.media_path || '')}" data-vbn="${nf89E(f.name)}" ${f.m._url ? `data-vbu="${nf89E(f.m._url)}"` : ''} onclick="nf36vOpen(this)">${nf89Ico(f.type)}<span>${nf89E(f.name)}</span></button>`
    : `<button type="button" class="nm" data-nf29="${nf89E((f.m.attachment || {}).path || '')}" data-nf29n="${nf89E(f.name)}" ${(f.m.attachment || {})._url ? `data-nf29u="${nf89E(f.m.attachment._url)}"` : ''} onclick="nf29Open(this, ${f.type === 'Photo'})">${nf89Ico(f.type)}<span>${nf89E(f.name)}</span></button>`;
  return `<div class="nf89-fv"><div class="hd"><button type="button" class="bk" onclick="toggleFilesView()">‹ Back to the chat</button><b>All files &amp; attachments · ${fs.length}</b><input type="search" placeholder="Search files" value="${nf89E(window._nf89Fq || '')}" oninput="window._nf89Fq=this.value; const c=getActiveConv(); if(c){ document.getElementById('threadBody').innerHTML = nf89FilesHtml(c); const s=document.querySelector('.nf89-fv input'); if(s){ s.focus(); s.setSelectionRange(s.value.length, s.value.length); } }" aria-label="Search files"></div>
    ${list.length ? `<table><thead><tr><th>Name</th><th>Date</th><th>Type</th><th class="r">Size</th><th>From</th></tr></thead><tbody>${list.map((f, i) => `<tr><td>${open(f, i)}</td><td>${nf89E(f.date ? nf82Day(f.date) : f.time)}</td><td>${nf89E(f.type)}</td><td class="r">${nf89E(f.size)}</td><td>${nf89E(f.from)}</td></tr>`).join('')}</tbody></table>`
      : `<p class="em">${q ? 'No file with that name.' : 'No files or photos in this chat yet. Anything you or they send — on Nifti or Viber — shows up here.'}</p>`}</div>`;
}
(function(){ const w = function(conv){ const body = document.getElementById('threadBody'); if(!body) return; const real = getActiveConv() || conv; body.innerHTML = nf89FilesHtml(real); body.scrollTop = 0; }; window.renderFilesView = w; try{ renderFilesView = w; }catch(e){} })();
/* the files button says what it is */
function nf89FilesBtn(){ const b = document.querySelector('#page-messages .msg-thread-head .icon-btn[onclick*="toggleFilesView"]'); if(!b || b.dataset.nf89) return; b.dataset.nf89 = 1; b.classList.add('nf89-fb');
  b.innerHTML = `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m21.4 11-8.5 8.5a5.5 5.5 0 0 1-7.8-7.8l8.5-8.5a3.7 3.7 0 0 1 5.2 5.2l-8.5 8.5a1.8 1.8 0 0 1-2.6-2.6l7.8-7.8"/></svg><span>All files &amp; attachments</span>`; b.title = 'All files and attachments in this chat'; }

/* --- Every chat opens at the newest message, like Viber or Messenger --- */
const NF89S = {conv: null, until: 0, user: false};
function nf89End(force){ const b = document.getElementById('threadBody'); if(!b || b.dataset.filesView === '1') return; if(force || !NF89S.user) b.scrollTop = b.scrollHeight; }
function nf89Pin(){ NF89S.until = Date.now() + 2500; NF89S.user = false; [0, 60, 200, 450, 900, 1600, 2400].forEach(t => setTimeout(() => { if(Date.now() <= NF89S.until + 50) nf89End(); }, t)); }
(function(){ const base = window.renderThread; if(typeof base !== 'function') return;
  const w = function(conv){ const b = document.getElementById('threadBody'); const near = !b || (b.scrollHeight - b.scrollTop - b.clientHeight < 160); const changed = conv && conv.id !== NF89S.conv;
    const r = base.apply(this, arguments); try{ if(conv) NF89S.conv = conv.id; if(changed || near) nf89Pin(); nf89FilesBtn(); }catch(e){} return r; };
  Object.keys(base).forEach(k => { w[k] = base[k]; }); window.renderThread = w; try{ renderThread = w; }catch(e){} })();
document.addEventListener('wheel', e => { if(e.target.closest && e.target.closest('#threadBody') && e.deltaY < 0){ NF89S.user = true; NF89S.until = 0; } }, {passive: true});
document.addEventListener('touchmove', e => { if(e.target.closest && e.target.closest('#threadBody')){ NF89S.user = true; NF89S.until = 0; } }, {passive: true});
document.addEventListener('load', e => { if(e.target && e.target.tagName === 'IMG' && e.target.closest && e.target.closest('#threadBody') && !NF89S.user) nf89End(); }, true);

/* --- Team chat never gets stuck: picking any other chat or folder closes it --- */
function nf89TeamOff(){ try{ if(typeof NF18T !== 'undefined' && NF18T.on) nf18CloseTeam(); }catch(e){} }
(function(){ const base = window.selectConversation; if(typeof base !== 'function') return;
  const w = function(){ nf89TeamOff(); const sh = document.querySelector('#page-messages .messages-shell'); if(sh) sh.classList.remove('nf18-team-on'); NF89S.conv = null; return base.apply(this, arguments); };
  Object.keys(base).forEach(k => { w[k] = base[k]; }); window.selectConversation = w; try{ selectConversation = w; }catch(e){} })();
document.addEventListener('click', e => { const t = e.target.closest && e.target.closest('#page-messages .conv-item, #page-messages .nf33-row, #page-messages [data-folder], #page-messages .nf33-f, #page-messages .msg-folders button, #page-messages .nfw-fold');
  if(t && !t.classList.contains('nf18-tci') && !t.closest('.nf18-tci')) nf89TeamOff(); }, true);

/* --- "View full PO" in a chat opens the order on top of the chat, no jump to Orders --- */
function nf89ChatPoWire(){ document.querySelectorAll('#page-messages [onclick*="navigate(\'orders\')"]').forEach(el => { if(el.dataset.nf89) return; const m = (el.getAttribute('onclick') || '').match(/\('([^']+)'\)\s*;?\s*$/); if(!m) return; el.dataset.nf89 = 1;
  el.setAttribute('onclick', `event.stopPropagation(); openOrderDetailModal('${m[1]}', currentAppRole === 'supplier')`); if(/View full PO/.test(el.textContent)) el.textContent = 'Open this order'; }); }
NF45_AFTER.push(() => { try{ nf89ChatPoWire(); nf89FilesBtn(); }catch(e){} });
setInterval(() => { try{ if(document.querySelector('#page-messages.active')){ nf89ChatPoWire(); nf89FilesBtn(); } }catch(e){} }, 1000);

/* --- Follow-ups: "Send" goes out in Nifti AND on Viber, and the chat shows up in Messages --- */
function nf89LeadThread(it, create){
  const nm = String(it.name || '').split(' · ')[0], ph = nf75Phone63(nf75ItemPhone(it));
  let t = (NF36V.threads || []).find(x => (x._lead && x._lead === it.id) || (ph && nf75Phone63(x.phone || '') === ph) || String(x.party_name || x.title || '').toLowerCase() === nm.toLowerCase());
  if(!t && create && nf89Demo()){ t = {id: 'ld_' + it.id, title: nm, status: 'linked', party_kind: 'customer', party_id: null, party_name: nm, owner_user_id: 'me', owner_name: 'You', device_id: (NF36V.devices[0] || {}).id || 'dv1', unread: 0, last_at: new Date().toISOString(), last_text: '', phone: ph, _lead: it.id};
    NF36V.threads.push(t); NF36V.msgs[t.id] = NF36V.msgs[t.id] || []; const ask = it.k === 'lead' ? ((it.l || {}).interest || '') : '';
    if(ask) NF36V.msgs[t.id].push({id: 'ldm' + Date.now(), thread_id: t.id, dir: 'in', body: ask, kind: 'text', status: 'sent', source: 'notif', at: addDaysIso(APP_TODAY, -1) + 'T09:00:00.000Z', media_status: 'none'}); }
  return t;
}
function nf89FuConv(it){ const id = it.k === 'wait' ? ((it.w && it.w.po) || {}).buyerId : (it.k === 'lead' || it.k === 'lost') ? null : it.id; return id ? (supplierConversations || []).find(c => c.id === id) : null; }
(function(){ if(typeof nf75Compose !== 'function') return; const base = nf75Compose;
  nf75Compose = function(k, id){ base.apply(this, arguments);
    const it = window._nf75It; if(!it) return; const p = document.querySelector('#nf75Msg .nf45-sm'); if(p) p.textContent = 'Sends in Nifti and on Viber at the same time. The chat shows up in Messages, so their reply lands there too.';
    const b = document.querySelector('#nf75Msg .nf75-viber'); if(b){ b.classList.remove('nf75-viber'); b.innerHTML = 'Send'; b.setAttribute('onclick', 'nf89FuSend()'); }
    const c = [...document.querySelectorAll('#nf75Msg .sl-actions button')].find(x => /^Copy$/.test(x.textContent.trim())); if(c) c.remove(); };
  window.nf75Compose = nf75Compose; })();
async function nf89FuSend(){
  const it = window._nf75It, text = nf75MsgText(); if(!it || !text){ showToast('Type a message first.', 'warn'); return; }
  const again = (document.getElementById('nf75MsgAgain') || {}).checked; let where = '';
  const conv = nf89FuConv(it);
  if(conv){ const was = activeConvId; activeConvId = conv.id; const mi = document.getElementById('msgInput'); mi.value = text; try{ sendMessage(); }catch(e){} where = conv.id; }
  else { const t = nf89LeadThread(it, true); if(t){ try{ await nf36vSend(t, text, null); }catch(e){} where = 'vb_' + t.id; }
    else { return nf75MsgViber(); } }
  try{ if(it.k === 'lead' || it.k === 'lost') await fuPatchLead(it.id, Object.assign({touches: ((it.l || {}).touches || 0) + 1, last_contact_at: new Date().toISOString()}, again ? {next_follow_up: addDaysIso(APP_TODAY, 2)} : {}), 'Sent a message'); }catch(e){}
  slClose('nf75Msg'); try{ renderFollowupsPage(); }catch(e){}
  nf84Undo('Sent in Nifti and on Viber.', () => { navigate('messages'); setTimeout(() => { try{ renderConversationList(); selectConversation(where); }catch(e){} }, 200); }, 8, 'Open chat');
}
/* demo: leads with a phone show up in Messages under "New on Viber" */
function nf89SeedLeads(){ if(!nf89Demo() || window._nf89Ld || typeof nf45FuItems !== 'function' || typeof NF36V === 'undefined' || !NF36V.threads || !NF36V.threads.length) return;
  try{ const items = nf45FuItems().filter(x => x.k === 'lead' && nf75ItemPhone(x)); if(!items.length) return; window._nf89Ld = true; items.slice(0, 3).forEach(it => nf89LeadThread(it, true)); try{ nf36vChanged(); }catch(e){} }catch(e){} }
setInterval(() => { try{ if(document.querySelector('#page-messages.active') || document.querySelector('#page-followups.active')) nf89SeedLeads(); }catch(e){} }, 1500);

/* ================= QUICK FIXES ================= */
/* --- "Today" rolls over at midnight even if Nifti was left open overnight --- */
setInterval(() => { try{ const t = realTodayDateStr(); if(typeof APP_TODAY !== 'undefined' && t > APP_TODAY && !window.NF_FIXED_DATE){ APP_TODAY = t; const pg = (document.querySelector('.app-page.active') || {}).id; if(pg) navigate(pg.replace('page-', '')); } }catch(e){} }, 60000);
document.addEventListener('visibilitychange', () => { try{ if(!document.hidden){ const t = realTodayDateStr(); if(t > APP_TODAY && !window.NF_FIXED_DATE){ APP_TODAY = t; const pg = (document.querySelector('.app-page.active') || {}).id; if(pg) navigate(pg.replace('page-', '')); } } }catch(e){} });

/* --- Lists that must show everything: Stock table, ledger lines, plans, past runs (not limited to 3 examples) --- */
const NF89_ALL = '.nf89-st .grid, .nf89-st .phn, .nf89-fv tbody, #page-inventory tbody, #page-inventory .inv-list, #page-ledger tbody, #page-ledger .lg-list, #nf85Gl tbody, #nf26Plans ul, #nf26Plans .nf26-f, #nf26Plans .pl-f, .nf89-past, #mhHome .sr-list';
function nf89ShowAll(){ document.querySelectorAll(NF89_ALL).forEach(c => { if(!c.dataset.nf86all) c.dataset.nf86all = '1'; c.querySelectorAll(':scope > .nf86-cut, :scope > .nf26-rowoff').forEach(r => r.classList.remove('nf86-cut', 'nf26-rowoff')); });
  document.querySelectorAll('#nf26Plans .nf86-cut, #page-inventory .nf86-cut, #page-ledger .nf86-cut').forEach(r => r.classList.remove('nf86-cut')); }
NF45_AFTER.push(() => setTimeout(nf89ShowAll, 50)); setInterval(nf89ShowAll, 700);

/* --- Home "What runs out": counts stock already on its way, shows units and SKU, same numbers as the Stock page --- */
function nf89Incoming(name){ let q = 0, d = '';
  try{ getBuyerPOs().filter(o => ['sent', 'confirmed', 'preparing', 'shipped', 'in_customs', 'accepted'].includes(o.status)).forEach(o => (o.lineItems || []).forEach(l => { if(l.product === name){ q += Number(l.qty) || 0; const dd = o.requestedDeliveryDate || o.expectedDate || ''; if(dd && (!d || dd < d)) d = dd; } })); }catch(e){}
  return {q, d}; }
function nf89RunoutFix(){
  document.querySelectorAll('#mhHome .sr-item, .nf18-mh .sr-item').forEach(it => { const row = it.querySelector('.sr-row'); if(!row || row.dataset.nf89) return; const m = (row.getAttribute('onclick') || '').match(/srToggle\('([^']+)'\)/); if(!m) return;
    const inv = (inventoryData || []).find(x => x.code === m[1]); if(!inv) return; row.dataset.nf89 = 1; const unit = inv.unit || (typeof bkItemUnit === 'function' ? bkItemUnit(inv.name) : '') || 'pcs';
    const b = row.querySelector('.sr-l > b'); if(b && !b.querySelector('.nf89-sku')) b.insertAdjacentHTML('beforeend', ` <span class="nf89-sku">${nf89E(inv.code || '')}</span>`);
    row.querySelectorAll('*').forEach(e => { if(e.children.length === 0 && /^\s*on hand\s*$/i.test(e.textContent)) e.textContent = ' ' + unit + ' on hand'; });
    const inc = nf89Incoming(inv.name); const tag = row.querySelector('.sr-act');
    if(inc.q > 0 && tag && /Order/.test(tag.textContent)){ tag.className = 'sr-act inc'; tag.textContent = `${inc.q} arriving${inc.d ? ' ' + new Date(inc.d + 'T00:00:00').toLocaleDateString('en-PH', {month: 'short', day: 'numeric'}) : ''}`; } });
}
NF45_AFTER.push(() => setTimeout(nf89RunoutFix, 120)); setInterval(() => { try{ nf89RunoutFix(); }catch(e){} }, 1500);

/* --- Prices & profit: price up / price down said in words, coloured both ways --- */
function nf89PctFix(){ document.querySelectorAll('#page-profit em.up, #page-profit em.dn, #page-profit .nf85-srow em').forEach(e => { if(e.dataset.nf89) return; const up = e.classList.contains('up') || /▲/.test(e.textContent); const n = (e.textContent.match(/[\d.]+%/) || [''])[0]; if(!n) return;
  e.dataset.nf89 = 1; e.className = up ? 'nf89-up' : 'nf89-dn'; e.textContent = (up ? '▲ Price up ' : '▼ Price down ') + n; const row = e.closest('.nf85-srow'); if(row) row.classList.add(up ? 'nf89-rup' : 'nf89-rdn'); }); }
NF45_AFTER.push(() => setTimeout(nf89PctFix, 100)); setInterval(() => { try{ if(document.querySelector('#page-profit.active')) nf89PctFix(); }catch(e){} }, 1200);
/* the Edit prices button sits in the table's title row, not on its own line */
function nf89EditBtn(){ const b = document.querySelector('#page-profit .nf26-editp'); if(!b || b.dataset.nf89) return; const card = b.closest('.panel-card, section'); const h = card && card.querySelector('.panel-head'); if(!h) return; b.dataset.nf89 = 1; h.appendChild(b); }
NF45_AFTER.push(() => setTimeout(nf89EditBtn, 150)); setInterval(() => { try{ if(document.querySelector('#page-profit.active')) nf89EditBtn(); }catch(e){} }, 1200);

/* --- Deliveries: past runs always visible, readable, with a filter and a hide button --- */
function nf89Past(){
  const d = document.querySelector('#page-routes details.nf46-past'); if(!d || d.dataset.nf89) return; d.dataset.nf89 = 1;
  const rows = [...d.querySelectorAll('.nf46-pl > div')].map(x => x.outerHTML).join('');
  const hidden = (() => { try{ return localStorage.getItem('nf89-past-hide') === '1'; }catch(e){ return false; } })();
  const box = document.createElement('section'); box.className = 'nf89-past-w panel-card';
  box.innerHTML = `<div class="hd"><h3>Past runs</h3><div class="f"><button type="button" data-r="7" class="on">Last 7 days</button><button type="button" data-r="30">Last 30 days</button><button type="button" data-r="0">All</button></div><button type="button" class="hide">${hidden ? 'Show' : 'Hide'}</button></div><div class="nf89-past"${hidden ? ' hidden' : ''}>${rows || '<p class="em">No past runs yet.</p>'}</div>`;
  d.replaceWith(box);
  box.querySelector('.hide').onclick = e => { const l = box.querySelector('.nf89-past'); l.hidden = !l.hidden; e.target.textContent = l.hidden ? 'Show' : 'Hide'; try{ localStorage.setItem('nf89-past-hide', l.hidden ? '1' : '0'); }catch(x){} };
  box.querySelectorAll('.f button').forEach(bt => bt.onclick = () => { box.querySelectorAll('.f button').forEach(x => x.classList.toggle('on', x === bt)); const days = Number(bt.dataset.r);
    box.querySelectorAll('.nf89-past > div').forEach(r => { const t = (r.querySelector('b') || {}).textContent || ''; const dt = new Date(t.replace(/^\w+,\s*/, '') + ' ' + APP_TODAY.slice(0, 4)); const age = isNaN(dt) ? 0 : (new Date(APP_TODAY) - dt) / 864e5; r.hidden = days > 0 && age > days; }); });
}
NF45_AFTER.push(() => setTimeout(nf89Past, 200)); setInterval(() => { try{ if(document.querySelector('#page-routes.active')) nf89Past(); }catch(e){} }, 1200);

/* --- Plans: Free list stays put, Pro shows what you really get, Business has no "Soon" --- */
try{ if(typeof NF26_PLANS !== 'undefined'){ const set = (k, o) => { const p = NF26_PLANS.find(x => x.k === k); if(p) Object.assign(p, o); };
  set('pro', {f: ['star|Everything in Free, plus:', 'chat|One chat for Nifti and Viber: every message, file and order in one thread', 'orders|Tap-to-order: their usual order in one tap, or read straight from their message', 'upload|We load your items, prices and utang for you', 'book|Profit, balance sheet and every-peso ledger, ready for your bookkeeper', 'wallet|Payroll with SSS, PhilHealth and Pag-IBIG, plus payslips', 'credit|Checks: deposit dates, cleared or bounced, with photos', 'money|Cash and bank: who holds the cash, deposits checked by a second person', 'shield|Spending limits and alerts when staff overpay', 'undo|Returns and credits that come off the next bill by themselves', 'megaphone|Price changes with start and end dates, sent to the buyers you pick', 'chart|Profit per item, margin warnings and reorder reminders', 'users|Up to 10 people · ₱99 each after']});
  set('business', {f: ['star|Everything in Pro, plus:', 'chart|A morning briefing every day: yesterday\'s numbers, the one thing to focus on, and today\'s list', 'branch|Every branch side by side: sales, cash, stock and who came up short · 2 included, ₱490 each after', 'truck|Delivery runs: each driver gets their stops on their phone and hands over cash you can check', 'lock|Approvals on your phone: orders, discounts and expenses above your limit wait for your OK', 'shield|Who did what: every edit, delete, discount and price change, by person', 'megaphone|Price lists per customer group (contractor, wholesale, walk-in)', 'book|BIR 2307 and tax books, filled from your own records', 'badge|Setup done with you in one call, and you get help first', 'users|Up to 30 people · ₱99 each after']}); }
  if(typeof PRO_PLANS !== 'undefined' && PRO_PLANS.business) PRO_PLANS.business.features = (PRO_PLANS.business.features || []).filter(x => !/^Soon/.test(x)).concat(['Price lists per customer group']);
}catch(e){ console.warn('nf89 plans', e); }

/* --- Menu: settings gear under Help (turn pages on and off right there); clearer import label --- */
function nf89Gear(){
  const help = [...document.querySelectorAll('#view-app .sidebar button.nf26-help')].find(b => /Help/.test(b.textContent)); if(!help || document.getElementById('nf89Gear')) return;
  help.insertAdjacentHTML('afterend', `<button type="button" id="nf89Gear" class="nf26-help nf89-gear" onclick="nf89Pages()"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg><span>Settings</span></button>`);
  document.querySelectorAll('#view-app .sidebar .nf73-rec b').forEach(b => { if(/Bring in old records/.test(b.textContent)) b.textContent = 'Import from Excel or a list'; });
}
NF45_AFTER.push(() => { try{ nf89Gear(); }catch(e){} }); setInterval(() => { try{ nf89Gear(); }catch(e){} }, 2000);
function nf89Pages(){
  const hid = new Set(nf82Hidden());
  const rows = NF82_PAGES.map(g => `<div class="g"><h4>${nf89E(g.g)}</h4>${g.items.map(([k, l, d, lock]) => `<label class="pg${lock ? ' lk' : ''}"><span><b>${nf89E(l)}</b><small>${nf89E(d || '')}</small></span><input type="checkbox" ${hid.has(k) ? '' : 'checked'} ${lock ? 'disabled' : ''} onchange="nf89PageSet('${k}', this.checked)"><i class="sw"></i></label>`).join('')}</div>`).join('');
  nf45Pop('nf89Pg', 'Settings · pages in your menu', `<div class="nf89-pg"><p>Turn off what you don't use. Nothing is deleted, and you can turn it back on any time.</p>${rows}</div>`, `<button type="button" class="nf86-pg" onclick="slClose('nf89Pg'); navigate('settings')">All settings ›</button>`, {wide: true});
}
async function nf89PageSet(k, on){ const h = new Set(nf82Hidden()); if(on) h.delete(k); else h.add(k); if(await nf82OnbSave({hidden: [...h]})){ nf82ApplyPages(); showToast(`${nf82PageLabel(k)} ${on ? 'is back in' : 'is hidden from'} your menu.`, 'success'); } }

/* ================= ORDER POPUP ================= */
function nf89PoUndo(){ const o = getPO(NFF.id); if(!o || !o._undoSnapshot) return; const side = NFF.sell ? 'supplier' : 'buyer';
  try{ undoLastAction(NFF.id, side); }catch(e){ console.warn(e); } try{ const p = getPO(NFF.id); if(p && typeof afterPaymentChange === 'function') afterPaymentChange(p); }catch(e){}
  try{ nffRefresh(); }catch(e){} }
function nf89RmaBlock(o){ const r = o.rma, id = o.id, party = NFF.sell ? o.buyerName : o.supplierName;
  return `<div class="nf89-rma"><div class="t"><b>Open return · ${nf89E(r.reason || 'Problem')}</b><span>${nf89E(r.desc || '')}${r.filedDate ? ' · reported ' + nf89E(nf82Day(r.filedDate)) : ''}</span><small>Nothing is collected while this is open. Settle it here first.</small></div>
    <button type="button" class="nf82-btn p" onclick="openResolveRmaForm('${id}')">Settle this return</button><div id="rmaResolveForm_${id}" class="nf89-rmaf"></div></div>`; }
function nf89PoDecor(){
  const m = document.getElementById('orderDetailModal'); if(!m || m.classList.contains('hidden')) return; const sh = m.querySelector('.nff'); if(!sh) return; const o = getPO(NFF.id); if(!o) return;
  if(innerWidth >= 900){ let e = sh.parentElement; while(e && e !== m){ e.style.setProperty('width', 'min(920px, 94vw)', 'important'); e.style.setProperty('max-width', 'min(920px, 94vw)', 'important'); e = e.parentElement; } }
  const top = sh.querySelector('.nff-top'); let u = top && top.querySelector('.nf89-undo');
  if(top && o._undoSnapshot && !u){ const x = top.querySelector('.nff-x'); x.insertAdjacentHTML('beforebegin', `<button type="button" class="nf89-undo" onclick="nf89PoUndo()" title="Undo the last thing done on this order">↩ Go back a step</button>`); }
  if(u && !o._undoSnapshot) u.remove();
  const step = sh.querySelector('.nff-step');
  if(o.rma && o.rma.status === 'open'){ sh.querySelectorAll('.nf84-paycard').forEach(x => x.remove()); const heroT = ((step && step.querySelector('.nff-hero')) || {}).textContent || ''; if(step && !/return/i.test(heroT) && !step.querySelector('.nf89-rma') && NFF.sell){ const hero = step.querySelector('.nff-hero'); (hero || step.firstElementChild).insertAdjacentHTML('afterend', nf89RmaBlock(o)); } }
  else if(step) step.querySelectorAll('.nf89-rma').forEach(x => x.remove());
  if(o.invoice){ try{ const bal = computeInvoicePayments(o).balance; if(!(bal > 0.5)) sh.querySelectorAll('.nf84-paycard').forEach(x => x.remove()); }catch(e){} }
  const more = sh.querySelector('.nff-morep');
  if(more && more.offsetParent && !more.querySelector('.nf89-jump')){
    const find = (rx, sel) => [...more.querySelectorAll(sel || 'div, section, h3, h4, b, strong')].find(e => rx.test((e.firstChild && e.firstChild.textContent || e.textContent || '').trim().slice(0, 60)));
    const T = [['Photos', more.querySelector('#nfoPhotos')], ['Items', more.querySelector('.od-items')], ['Payments', find(/^Payments on this invoice|^Payments \(/)], ['Return', more.querySelector('[id^="rmaResolveForm_"]') && more.querySelector('[id^="rmaResolveForm_"]').parentElement], ['Change or cancel', more.querySelector('.expand-actions')], ['Documents', find(/^Packing List|^Documents|^Invoice/)], ['History', find(/history|timeline/i, 'h3, h4, b, strong, summary, .od-hist-h')]].filter(x => x[1]);
    T.forEach((t, i) => t[1].dataset.nf89j = i);
    const bar = document.createElement('div'); bar.className = 'nf89-jump'; bar.innerHTML = `<span>Jump to:</span>${T.map((t, i) => `<button type="button" data-j="${i}">${t[0]}</button>`).join('')}`;
    bar.onclick = e => { const b = e.target.closest('button'); if(!b) return; const el = more.querySelector(`[data-nf89j="${b.dataset.j}"]`); const body = sh.querySelector('.nff-body') || sh; if(el){ body.scrollTo({top: el.getBoundingClientRect().top - body.getBoundingClientRect().top + body.scrollTop - 70, behavior: 'smooth'}); el.classList.add('nf89-flash'); setTimeout(() => el.classList.remove('nf89-flash'), 1400); } };
    const back = more.querySelector('.nff-back'); (back || more.firstChild).after ? (back ? back.after(bar) : more.prepend(bar)) : more.prepend(bar);
    if(back) back.innerHTML = back.innerHTML.replace('Back to the next step', 'Back to what to do next');
  }
}
setInterval(() => { try{ nf89PoDecor(); }catch(e){} }, 500);
/* "Resolved, no money involved": photo buttons on one line with the confirm button */
(function(){ if(typeof openRmaOutcomeForm !== 'function') return; const base = openRmaOutcomeForm;
  openRmaOutcomeForm = function(id, outcome){ if(outcome !== 'none') return base.apply(this, arguments);
    const el = document.getElementById('rmaOutcomeForm_' + id); if(!el) return;
    el.innerHTML = `<div class="nf89-rnone"><p>Add a photo if you have one (optional), then confirm.</p><div class="row">
      <label class="nf82-btn s">📷 Take a photo<input type="file" accept="image/*" capture="environment" data-nf-cam="1" hidden onchange="nf89RmaPick('${id}', this)"></label>
      <label class="nf82-btn s">Choose a file<input type="file" id="rmaResolveProof_${id}" data-nf-cam="1" hidden onchange="nf89RmaPick('${id}', this)"></label>
      <span class="fn" id="nf89Fn_${id}"></span>
      <button type="button" class="nf82-btn p" onclick="event.stopPropagation(); submitResolveRma('${id}')">Mark it settled</button></div></div>`; };
  window.openRmaOutcomeForm = openRmaOutcomeForm; })();
function nf89RmaPick(id, inp){ const f = inp.files && inp.files[0]; if(!f) return; const main = document.getElementById('rmaResolveProof_' + id); if(main && main !== inp){ try{ const dt = new DataTransfer(); dt.items.add(f); main.files = dt.files; }catch(e){} } const n = document.getElementById('nf89Fn_' + id); if(n) n.textContent = '✓ ' + f.name; }

/* ================= Popups: opening one popup from another gives a "‹ Back" to where you were ================= */
const NF89B = {last: null, at: 0};
(function(){ if(typeof slClose !== 'function' || slClose._nf89) return; const bc = slClose;
  const wc = function(id){ const m = document.getElementById(id); if(m && m.querySelector('.sl-sheet')){ NF89B.last = m; NF89B.at = Date.now(); } return bc.apply(this, arguments); };
  wc._nf89 = 1; window.slClose = wc; try{ slClose = wc; }catch(e){}
  const bm = window.slModal; const wm = function(id){ const open = [...document.querySelectorAll('body > .share-modal-backdrop')].find(x => x.id && x.id !== id && x.querySelector('.sl-sheet'));
    const prev = open || (NF89B.last && NF89B.last.id !== id && Date.now() - NF89B.at < 700 ? NF89B.last : null); if(open) open.remove();
    const m = bm.apply(this, arguments); NF89B.last = null;
    try{ if(prev && m){ const h = m.querySelector('.sl-sheet-h'); if(h && !h.querySelector('.nf89-back')){ const b = document.createElement('button'); b.type = 'button'; b.className = 'nf89-back'; b.textContent = '‹ Back'; b.onclick = e => { e.stopPropagation(); m.remove(); if(!document.getElementById(prev.id)) document.body.appendChild(prev); }; h.prepend(b); } } }catch(e){}
    return m; };
  Object.keys(bm).forEach(k => { wm[k] = bm[k]; }); window.slModal = wm; try{ slModal = wm; }catch(e){} })();

/* ================= ONLINE STORE: one screen — your link, what buyers see, what's for sale ================= */
function nf89St(){ const s = nf22Shop(); return Object.assign({hidden: [], featured: [], promos: {}}, s.st || {}); }
async function nf89StoreSave(patch, msg){
  const s = nf22Shop(), st = Object.assign({}, nf89St(), patch);
  if(myBusiness){ const { data, error } = await sb.rpc('set_store', {p_store: st, p_slug: s.slug}); if(error){ showToast(error.message, 'error'); return false; } myBusiness.store = data || st; }
  else window._demoStore = st;
  if(msg) showToast(msg, 'success'); nf89StorePaint(true); return true;
}
function nf89StoreItems(){ const st = nf89St(); return (typeof nf22Items === 'function' ? nf22Items() : []).map(i => Object.assign({}, i, {hidden: (st.hidden || []).includes(i.name), star: (st.featured || []).includes(i.name), promo: (st.promos || {})[i.name] || null})); }
function nf89StoreHtml(){
  const s = nf22Shop(), st = nf89St(), items = nf89StoreItems(), shown = items.filter(i => !i.hidden), k = (typeof nf49Stats === 'function' ? nf49Stats() : null) || {};
  const tile = n => `<span class="tl" style="background:hsl(${[...n].reduce((a, c) => a + c.charCodeAt(0), 0) % 360},55%,92%)">${nf89E(n.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase())}</span>`;
  const price = i => i.promo && i.promo.price ? `<b class="sale">${nf89P(i.promo.price)}</b> <s>${nf89P(i.price)}</s>` : i.price ? `<b>${nf89P(i.price)}</b>` : '<span>Price on request</span>';
  const prev = shown.slice().sort((a, b) => b.star - a.star || !!b.promo - !!a.promo).slice(0, 5);
  return `<div class="nf89-st" data-sig="${nf89E(JSON.stringify([st.enabled, st.hidden, st.featured, st.promos, items.length]))}">
    <div class="top"><div class="l"><button type="button" class="opn ${s.open ? 'on' : ''}" onclick="nf89StoreSave({enabled: ${!s.open}}, '${s.open ? 'Store closed. Buyers see a closed sign.' : 'Store is open. Share your link!'}')"><i></i>${s.open ? 'Open' : 'Closed'}</button>
        <div class="lk"><code>${nf89E(nf22Short(s.url()))}</code><button type="button" onclick="nf47Share('link')">Copy link</button></div></div>
      <div class="sh"><button type="button" class="fb" onclick="nf47Share('fb')">Share on Facebook</button><button type="button" class="vb" onclick="nf47Share('viber')">Send on Viber</button><button type="button" class="qr" onclick="const b=document.querySelector('.nf49-share .qr'); if(b) b.click(); else nf49Open('poster')">Counter QR</button></div></div>
    <div class="kp"><button type="button" onclick="nf49Open('buyers')"><small>Visits this week</small><b>${nf89E(k.views != null ? k.views : '—')}</b></button><button type="button" onclick="nf49Open('buyers')"><small>Orders from your link</small><b>${nf89E(k.orders != null ? k.orders : '—')}</b></button><button type="button" onclick="nf49Open('buyers')"><small>Sold through it</small><b>${nf89E(k.sales != null ? k.sales : '—')}</b></button><button type="button" class="go" onclick="nf49Open('buyers')">See who ordered ›</button></div>
    <div class="cols"><section class="pm"><div class="ph"><h3>What's for sale</h3><span>${shown.length} of ${items.length} showing · tap to hide, star your best sellers, or put one on sale</span></div>
      <div class="grid">${items.map(i => { const k = nf89E(JSON.stringify(i.name)); return `<div class="pc${i.hidden ? ' off' : ''}">${tile(i.name)}<div class="nm"><b>${nf89E(i.name)}</b><span>${price(i)} / ${nf89E(i.unit || 'pc')}</span><small>${i.onHand != null ? (i.onHand > 0 ? i.onHand + ' in stock' : 'Out of stock') : ''}${i.sold ? ' · ' + i.sold + ' sold' : ''}</small></div>
        <div class="ac"><button type="button" class="st${i.star ? ' on' : ''}" title="Best seller" onclick='nf89StoreStar(${k})'>★</button><button type="button" class="sl${i.promo ? ' on' : ''}" onclick='nf89StoreSale(${k})'>${i.promo ? 'On sale' : 'Sale'}</button><button type="button" class="vis${i.hidden ? '' : ' on'}" onclick='nf89StoreHide(${k})'>${i.hidden ? 'Hidden' : 'Showing'}</button></div></div>`; }).join('') || '<p class="em">No items yet. Add your items on the Stock page and they show up here.</p>'}</div></section>
      <aside class="pv"><div class="phn"><div class="bar">${nf89E(s.name)}<small>${s.open ? 'Open · ' + nf89E(s.lead) : 'Closed right now'}</small></div><div class="srch">Search products</div>
        ${prev.map(i => `<div class="row">${tile(i.name)}<div><b>${i.star ? '⭐ ' : ''}${nf89E(i.name)}</b><span>${price(i)}</span></div><em>Add</em></div>`).join('') || '<p class="em">Nothing showing yet.</p>'}
        <div class="cart">🛒 Order now →</div></div><small class="cap">What buyers see on their phone</small></aside></div></div>`;
}
function nf89StoreStar(n){ const st = nf89St(); let f = (st.featured || []).slice(); f = f.includes(n) ? f.filter(x => x !== n) : f.concat([n]).slice(-6); nf89StoreSave({featured: f}, f.includes(n) ? `${n} is a best seller now. It shows first.` : 'Removed from best sellers.'); }
function nf89StoreHide(n){ const st = nf89St(); let h = (st.hidden || []).slice(); const was = h.includes(n); h = was ? h.filter(x => x !== n) : h.concat([n]); nf89StoreSave({hidden: h}, was ? `${n} is back in your store.` : `${n} is hidden from your store.`); }
function nf89StoreSale(n){ const st = nf89St(), promos = Object.assign({}, st.promos || {}), it = nf89StoreItems().find(x => x.name === n); if(!it) return;
  if(promos[n]){ delete promos[n]; nf89StoreSave({promos}, 'Sale ended. Back to the normal price.'); return; }
  nf45Pop('nf89Sale', 'Put ' + nf89E(n) + ' on sale', `<div class="nf89-sale"><p>Normal price: <b>${nf89P(it.price)}</b> / ${nf89E(it.unit || 'pc')}</p>
    <div class="q">${[5, 10, 15].map(p => `<button type="button" onclick="document.getElementById('nf89SaleP').value=${Math.round(it.price * (1 - p / 100))}">${p}% off</button>`).join('')}</div>
    <label>Sale price (₱)<input id="nf89SaleP" type="number" min="1" value="${Math.round(it.price * .9)}"></label><label>Until<input id="nf89SaleU" type="date" min="${APP_TODAY}" value="${addDaysIso(APP_TODAY, 7)}"></label></div>`,
    `<button type="button" class="btn btn-primary" onclick='nf89StoreSaleGo(${nf89E(JSON.stringify(n))})'>Start the sale</button>`);
}
function nf89StoreSaleGo(n){ const p = Number(document.getElementById('nf89SaleP').value), u = document.getElementById('nf89SaleU').value; if(!(p > 0)){ showToast('Type the sale price.', 'warn'); return; }
  const promos = Object.assign({}, nf89St().promos || {}); promos[n] = {price: p, until: u}; slClose('nf89Sale'); nf89StoreSave({promos}, `${n} is on sale until ${bkDayLabel(u)}.`); }
function nf89StorePaint(force){
  const root = document.getElementById('storeContent'); if(!root || !root.offsetParent) return; if(typeof NF49S !== 'undefined' && NF49S.view && NF49S.view !== 'home') return;
  const hero = root.querySelector('.nf49-hero'); let cur = root.querySelector('.nf89-st');
  const html = nf89StoreHtml(); const sig = (html.match(/data-sig="([^"]*)"/) || [])[1];
  if(cur && !force && cur.dataset.sig === sig) return;
  if(cur){ cur.outerHTML = html; return; }
  if(hero){ hero.insertAdjacentHTML('beforebegin', html); hero.classList.add('nf89-hide'); }
}
NF45_AFTER.push(() => setTimeout(() => { try{ nf89StorePaint(); }catch(e){} }, 250));
setInterval(() => { try{ if(document.querySelector('#page-store.active')) nf89StorePaint(); }catch(e){} }, 1200);

/* ================= Find customers vs find suppliers: each side only shows its own leads ================= */
function nf89LeadSide(l){ return l.kind === 'supplier' ? 'buyer' : 'supplier'; }
function nf89SeedSupLeads(){ if(!nf89Demo() || !window._demoLeads || window._demoLeads.some(l => l.kind === 'supplier')) return; const d = n => addDaysIso(APP_TODAY, n);
  window._demoLeads.push({id: 'S1', kind: 'supplier', name: 'Northline Steel Trading', company: 'Northline Steel Trading', phone: '09178880021', source: 'discover', interest: 'Offered Steel Rebar 12mm at ₱60/pc, 2-day delivery', est_value: 60000, stage: 'contacted', next_follow_up: d(1), touches: 1, log: [{at: d(-3), what: 'They sent a price list'}], created_at: d(-3)},
    {id: 'S2', kind: 'supplier', name: 'Bulacan Cement Depot', company: 'Bulacan Cement Depot', phone: '09175553344', source: 'referral', interest: 'Cheaper cement for bulk orders (500+ bags)', est_value: 120000, stage: 'new', next_follow_up: d(0), touches: 0, log: [{at: d(-1), what: 'Referred by Metro Steel'}], created_at: d(-1)});
  try{ if(typeof leadsCache !== 'undefined' && Array.isArray(leadsCache) && !leadsCache.some(l => l.id === 'S1')) window._demoLeads.filter(l => l.kind === 'supplier').forEach(l => leadsCache.push(l)); }catch(e){} }
(function(){ if(typeof nf18Leads !== 'function') return; const base = nf18Leads;
  nf18Leads = async function(){ nf89SeedSupLeads(); const all = (typeof leadsCache !== 'undefined' && leadsCache) ? leadsCache.slice() : null; const side = (typeof NFX !== 'undefined' && NFX.mode === 'suppliers') ? 'buyer' : 'supplier';
    if(all){ leadsCache.splice(0, leadsCache.length, ...all.filter(l => nf89LeadSide(l) === side)); }
    try{ await base.apply(this, arguments); } finally { if(all) leadsCache.splice(0, leadsCache.length, ...all); }
    const h = document.querySelector('#nf18Leads .nf18-lh'); if(h){ const t = h.querySelector('h2'), p = h.querySelector('p'); if(t) t.textContent = side === 'buyer' ? 'Suppliers you might buy from' : 'Customers you might sell to'; if(p) p.textContent = side === 'buyer' ? 'Suppliers who offered a price or that you want to try. Soonest follow-up first.' : 'People who asked for a price or may buy soon. Soonest follow-up first.'; } };
  window.nf18Leads = nf18Leads; })();
(function(){ if(typeof nfDiscoverLayout !== 'function') return; const base = nfDiscoverLayout; nfDiscoverLayout = function(){ const r = base.apply(this, arguments); try{ const sec = document.getElementById('nf18Leads'); if(sec) sec.dataset.h = ''; nf18Leads(); }catch(e){} return r; }; window.nfDiscoverLayout = nfDiscoverLayout; })();
