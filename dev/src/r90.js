/* ===== Round 90 ===== */
function nf90E(s){ return escapeHtml(String(s == null ? "" : s)); }
function nf90P(n){ return "₱" + Math.round(Number(n) || 0).toLocaleString("en-PH"); }
function nf90Demo(){ return !(typeof myBusiness !== "undefined" && myBusiness); }

/* ================= HOME ================= */
/* Stock colours on Home follow the same rule as the Stock page (on hand vs reorder point), so they always match */
function nf90StockRisk(name){ const it = (inventoryData || []).find(i => i.name === name); if(!it) return null; const on = Number(it.onHand) || 0, rop = Number(it.rop) || 0; if(!rop) return null; return on <= rop ? 'r' : on <= rop * 1.5 ? 'y' : 'g'; }
(function(){ if(typeof srRows !== 'function') return; const base = srRows;
  srRows = function(){ return base.apply(this, arguments).map(r => { const k = nf90StockRisk(r.name); if(k){ r.risk = k; if(k === 'g') r.orderIn = 999; } return r; }); };
  window.srRows = srRows; })();
/* Expanded item: facts, editable reorder point, and two buttons beside the draft notice. No reorder form. */
(function(){ if(typeof srPanel !== 'function') return;
  srPanel = function(r){ const it = (inventoryData || []).find(i => i.code === r.code) || {}; const weeks = r.rate ? Math.max(0, Math.ceil(r.rate * (r.lead + 30) - r.on)) : 0; const q = r.suggest || weeks || 10;
    const btns = `<span class="sr90-b"><button type="button" class="btn" onclick="srReorder('${r.code}')">Create purchase order</button><button type="button" class="btn ghost" onclick="srCount('${r.code}')">Edit stock count</button></span>`;
    return `<div class="sr-p sr90" id="srp-${r.code}">
      <div class="sr-pg">
        <div><small>On hand</small><b>${r.on}${r.unit ? ' ' + escapeHtml(r.unit) : ''}</b></div>
        <div><small>Sells</small><b>${r.rate ? srNum(r.rate) + ' a day' : 'no sales yet'}</b></div>
        <div><small>Runs out</small><b>${r.days == null ? '—' : srDate(Math.floor(r.days)) + ' · ' + srFmtDays(r.days) + ' days'}</b></div>
        <div class="ed"><small>Reorder when down to</small><b><input type="number" min="0" inputmode="numeric" value="${Number(it.rop) || 0}" aria-label="Reorder point" onchange="nf90SetRop('${r.code}', this.value)"> ${escapeHtml(r.unit || 'pcs')}</b></div>
        <div><small>Supplier</small><b>${escapeHtml(r.sup || 'Not set')}</b></div>
        <div><small>Delivers in</small><b>${r.lead} day${r.lead === 1 ? '' : 's'}</b></div>
      </div>
      <div class="sr90-n">${r.drafted ? `<span>A draft order for this item is ready. <button type="button" class="sr-lnk" onclick="openCreatePOModal('${r.drafted}')">Review it ›</button></span>` : `<span>Suggested order: <b>${q} ${escapeHtml(r.unit || 'pcs')}</b> for about a month.</span>`}${btns}</div>
      <input type="hidden" id="srQty-${r.code}" value="${q}"><input type="hidden" id="srDate-${r.code}" value="${srDateIso(r.lead)}">
    </div>`; };
  window.srPanel = srPanel; })();
async function nf90SetRop(code, v){ const it = (inventoryData || []).find(i => i.code === code); if(!it) return; const n = Math.max(0, Math.round(Number(v) || 0)); it.rop = n; it.status = it.onHand <= n ? 'critical' : it.onHand <= n * 1.5 ? 'warning' : 'healthy';
  try{ if(myBusiness && it.id){ await sb.from('inventory_items').update({rop: n}).eq('id', it.id); } }catch(e){}
  try{ if(typeof scheduleNiftiSave === 'function') scheduleNiftiSave(); }catch(e){} try{ srRefresh(); }catch(e){} showToast(`Reorder point for ${it.name} set to ${n}.`, 'success'); }
/* Home: remove Owner view and the feedback box; notebook hint goes to the bottom */
function nf90HomeTidy(){ const h = document.getElementById('mhHome') || document.querySelector('#page-dashboard'); if(!h) return;
  h.querySelectorAll('.nf72-owner, .nf82-desk').forEach(e => { const w = e.parentElement && e.parentElement !== h && e.parentElement.children.length === 1 ? e.parentElement : e; w.remove(); });
  const hint = document.querySelector('#page-dashboard .nf45-oldhint'); const last = h.lastElementChild; if(hint && last && hint !== last && !hint.dataset.nf90){ hint.dataset.nf90 = 1; h.appendChild(hint); } }
NF45_AFTER.push(() => setTimeout(nf90HomeTidy, 200)); setInterval(() => { try{ if(document.querySelector('#page-dashboard.active')) nf90HomeTidy(); }catch(e){} }, 1500);
/* Remove the SKU chip added last round */
function nf90Cap3(){ document.querySelectorAll('#mhHome .sr-list, .nf18-mh .sr-list').forEach(l => { [...l.querySelectorAll(':scope > .sr-item')].forEach((it, i) => { const on = i >= 3; if(it.classList.contains('nf86-cut') !== on) it.classList.toggle('nf86-cut', on); }); }); }
setInterval(() => { try{ nf90Cap3(); }catch(e){} }, 700); NF45_AFTER.push(() => setTimeout(nf90Cap3, 150));

/* ================= Walk-in: each person has their own colour in the cash calendar ================= */
const NF90_COL = ['#DBEAFE', '#FCE7F3', '#DCFCE7', '#FEF3C7', '#EDE9FE', '#FFEDD5', '#CFFAFE'];
function nf90Who(n){ const s = String(n || '').trim(); let h = 0; for(const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return NF90_COL[h % NF90_COL.length]; }
function nf90CalColour(){ document.querySelectorAll('#mhDrawer .day').forEach(d => { const nm = d.querySelector('.nm'); if(!nm || nm.dataset.nf90) return; const name = nm.textContent.replace(/^[A-Z]{2}\s*/, '').trim(); const av = nm.querySelector('span'); if(!av) return; nm.dataset.nf90 = 1; const c = nf90Who(name); av.style.setProperty('background', c, 'important'); av.style.setProperty('border-color', 'transparent', 'important'); d.style.setProperty('box-shadow', `inset 0 4px 0 ${c}`); }); }
setInterval(() => { try{ nf90CalColour(); }catch(e){} }, 900);

/* ================= Money overview: "Dec 1" not "Dec 1–1" ================= */
function nf90OneDay(root){ if(!root) return; const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); let t; const rx = /\b([A-Z][a-z]{2}) (\d{1,2})–\2\b/g; while((t = w.nextNode())){ if(rx.test(t.nodeValue)){ rx.lastIndex = 0; t.nodeValue = t.nodeValue.replace(rx, '$1 $2'); } } }
setInterval(() => { try{ ['page-money', 'page-ledger', 'page-dashboard'].forEach(id => { const p = document.getElementById(id); if(p && p.classList.contains('active')) nf90OneDay(p); }); }catch(e){} }, 900);

/* ================= Prices & profit: selling up = green, down = red; buying up = red, down = green; "Before → After" ================= */
function nf90Prices(){
  document.querySelectorAll('#page-profit em.nf89-up, #page-profit em.nf89-dn').forEach(e => { if(e.dataset.nf90) return; e.dataset.nf90 = 1; const sell = !!e.closest('.nf-half-supplier, [data-nf-role="supplier"]') || !e.closest('.nf-half-buyer, [data-nf-role="buyer"]'); const up = e.classList.contains('nf89-up'); const good = sell ? up : !up; e.classList.add(good ? 'nf90-good' : 'nf90-bad'); });
  document.querySelectorAll('#page-profit .nf85-srow .pr, #page-profit [class*="pc-row"] .pr').forEach(pr => { if(pr.dataset.nf90) return; const old = pr.querySelector('.old'), nw = pr.querySelector('b'); if(!old || !nw) return; pr.dataset.nf90 = 1; old.insertAdjacentHTML('beforebegin', '<small class="nf90-bl">Before</small>'); nw.insertAdjacentHTML('beforebegin', '<small class="nf90-bl">After</small>'); });
  /* buying side: was/new → before/after, and colours by cost */
  document.querySelectorAll('#page-profit .nf-half-buyer *, #page-profit [data-nf-role="buyer"] *').forEach(e => { if(e.children.length) return; const t = e.textContent.trim(); if(t === 'WAS' || t === 'Was') e.textContent = 'Before'; else if(t === 'NEW' || t === 'New') e.textContent = 'After'; });
  document.querySelectorAll('#page-profit .nf-half-buyer [class*="pct"], #page-profit .nf-half-buyer em, #page-profit [data-nf-role="buyer"] em').forEach(e => { if(e.dataset.nf90b) return; const t = e.textContent; if(!/%/.test(t)) return; e.dataset.nf90b = 1; const up = /▲|\+|up/i.test(t); e.classList.add(up ? 'nf90-bad' : 'nf90-good'); if(!/Cost/.test(t)) e.textContent = (up ? '▲ Cost up ' : '▼ Cost down ') + (t.match(/[\d.]+%/) || [''])[0]; });
}
setInterval(() => { try{ if(document.querySelector('#page-profit.active')) nf90Prices(); }catch(e){} }, 900);

/* ================= Deliveries cards: status, rider and result stacked on the right; button sits under the line ================= */
function nf90Stops(){ document.querySelectorAll('#page-routes .nf75-sc').forEach(c => { if(c.dataset.nf90) return; const h = c.querySelector('header'), em = h && h.querySelector('em'), who = c.querySelector('footer .who'); if(!h || !em) return; c.dataset.nf90 = 1;
  const side = document.createElement('div'); side.className = 'nf90-side'; side.appendChild(em); if(who){ const av = who.querySelector('.av'); if(av){ const box = document.createElement('span'); box.className = 'nf90-pic'; box.appendChild(av); box.insertAdjacentText('beforeend', who.textContent.trim()); side.appendChild(box); } }
  const ft = c.querySelector('footer'); if(ft){ const rest = ft.textContent.replace(who ? who.textContent : '', '').trim(); if(rest){ const s = document.createElement('small'); s.className = 'nf90-res'; s.textContent = rest; side.appendChild(s); } ft.remove(); }
  h.appendChild(side); }); }
setInterval(() => { try{ if(document.querySelector('#page-routes.active')) nf90Stops(); }catch(e){} }, 800);

/* ================= Sidebar: "Others" group, gear opens Settings, page switches live in Settings ================= */
function nf90Side(){
  const sb2 = document.querySelector('#view-app .sidebar'); if(!sb2) return;
  const rec = sb2.querySelector('.nf73-rec'); if(rec && !sb2.querySelector('.nf90-oth')){ rec.insertAdjacentHTML('beforebegin', '<div class="nf90-oth">Others</div>'); }
  if(rec){ const b = rec.querySelector('b'); if(b && b.textContent !== 'Import data') b.textContent = 'Import data'; }
  const g = document.getElementById('nf89Gear'); if(g && !g.dataset.nf90){ g.dataset.nf90 = 1; g.setAttribute('onclick', "navigate('settings'); setTimeout(nf90SetPages, 250)"); }
}
setInterval(() => { try{ nf90Side(); }catch(e){} }, 1000);
function nf90SetPages(){ const pg = document.getElementById('page-settings'); if(!pg) return; let c = document.getElementById('nf90Pages');
  if(!c){ c = document.createElement('section'); c.id = 'nf90Pages'; c.className = 'panel-card'; const first = pg.querySelector('.panel-card, section'); if(first) first.before(c); else pg.appendChild(c); }
  const hid = new Set(nf82Hidden());
  const html = `<h2 style="margin:0 0 4px">Pages in your menu</h2><p class="nf90-pp">Switch on the pages you use. Switching a page off only hides it. Nothing is deleted.</p><div class="nf89-pg">${NF82_PAGES.map(g => `<div class="g"><h4>${nf90E(g.g)}</h4>${g.items.map(([k, l, d, lock]) => `<label class="pg${lock ? ' lk' : ''}"><span><b>${nf90E(l)}</b><small>${nf90E(d || '')}</small></span><input type="checkbox" ${hid.has(k) ? '' : 'checked'} ${lock ? 'disabled' : ''} onchange="nf89PageSet('${k}', this.checked).then(nf90SetPages)"><i class="sw"></i></label>`).join('')}</div>`).join('')}</div>`; if(c._nf90k !== html){ c._nf90k = html; c.innerHTML = html; } }
NF45_AFTER.push(() => setTimeout(() => { try{ if(document.querySelector('#page-settings.active')) nf90SetPages(); }catch(e){} }, 200));
setInterval(() => { document.querySelectorAll('#mhHome .sect button, .nf18-mh .sect button').forEach(b => { if(/^Show all \d+$/.test(b.textContent.trim()) && b.closest('.sect') && b.closest('.sect').querySelector('.sr-list')) b.style.display = 'none'; }); }, 900);

/* ================= MESSAGES ================= */
/* demo: two customer chats that show everything (Bayview: Viber, photos, new order; Riverside: order tabs, payments) */
function nf90DemoChats(){ if(!nf90Demo() || window._nf90Chats) return; try{
  if(typeof supplierConversations !== 'undefined' && supplierConversations.length > 2){ const keep = ['buy_bayview', 'buy_riverside']; const cut = supplierConversations.filter(c => !keep.includes(c.id)); if(cut.length) supplierConversations.splice(0, supplierConversations.length, ...supplierConversations.filter(c => keep.includes(c.id))); }
  if(typeof NF36V !== 'undefined' && NF36V.threads && NF36V.threads.length){ NF36V.threads = NF36V.threads.filter(t => !['vt3','vt4','vt5'].includes(t.id) && !/^ld_/.test(t.id)); window._nf90Chats = true; try{ nf36vChanged(); }catch(e){} }
}catch(e){} }
setInterval(() => { try{ nf90DemoChats(); }catch(e){} }, 1000);

/* order tabs: messages sent in an order tab carry that order; others are matched by order number or product */
function nf90Plain(m){ return String(m._plain || (m.vb && m.vb.body) || m.text || '').replace(/<[^>]+>/g, ' '); }
function nf90TagPo(list, conv){ let pos = []; try{ pos = getConvRelatedPOs(conv) || []; }catch(e){} if(!pos.length) return;
  const words = pos.map(po => ({po, no: String(po.poNumber || ''), short: String(po.poNumber || '').replace(/^PO-\d{4}-/, ''), items: (po.lineItems || []).map(l => String(l.product || '').toLowerCase().split(/\s+/).filter(w => w.length >= 4 && !/^\d/.test(w))).flat()}));
  list.forEach(m => { if(m.poRef || m._poTried) return; m._poTried = true; const t = nf90Plain(m).toLowerCase(); if(!t.trim()) return;
    let hit = words.find(w => w.no && t.includes(w.no.toLowerCase())) || words.find(w => w.short && new RegExp('(order|po|#)\\s*' + w.short + '\\b').test(t));
    if(!hit){ const by = words.filter(w => w.items.some(x => t.includes(x))); if(by.length === 1) hit = by[0]; }
    if(hit){ m.poRef = hit.no; m._poAuto = true; } }); }
(function(){ if(typeof nf36vMerged !== 'function') return; const base = nf36vMerged; nf36vMerged = function(conv){ const r = base.apply(this, arguments); try{ if(conv && !conv._vb){ const real = (supplierConversations || []).concat(buyerConversations || []).find(c => c.id === conv.id) || conv; nf90TagPo(r, real); } }catch(e){} return r; }; window.nf36vMerged = nf36vMerged; })();
(function(){ const base = window.renderThread; if(typeof base !== 'function') return; const w = function(conv){ try{ if(conv && conv.messages) nf90TagPo(conv.messages, conv); }catch(e){} const r = base.apply(this, arguments); try{ nf90PoCard(conv); }catch(e){} return r; }; Object.keys(base).forEach(k => { w[k] = base[k]; }); window.renderThread = w; try{ renderThread = w; }catch(e){} })();
/* the order card above the chat shows what's paid and what's left */
function nf90PoCard(conv){ const el = document.getElementById('msgPoSummaryCard'); if(!el) return; if(typeof msgPoFilter === 'undefined' || msgPoFilter === 'all'){ el.innerHTML = ''; return; }
  const po = purchaseOrders.find(p => p.poNumber === msgPoFilter); if(!po) return; const sell = currentAppRole === 'supplier';
  const total = typeof poTotal === 'function' ? poTotal(po) : 0; let paid = 0, pays = [];
  try{ const c = computeInvoicePayments(po); paid = Math.max(0, total - c.balance); pays = (po.invoice && po.invoice.payments || []).filter(p => Number(p.amount) > 0); }catch(e){}
  const left = Math.max(0, total - paid), pct = total ? Math.min(100, Math.round(paid / total * 100)) : 0, no = String(po.poNumber).replace(/^PO-\d{4}-/, 'Order ');
  const st = p => p.checkStatus === 'bounced' || p.confirmStatus === 'rejected' ? ['Bounced', 'r'] : p.confirmStatus === 'confirmed' || p.checkStatus === 'cleared' ? ['Received', 'g'] : ['To confirm', 'y'];
  el.innerHTML = `<div class="nf90-po"><div class="h"><div><b>${nf90E(no)}</b><span>${nf90E((po.lineItems || []).map(l => l.qty + ' × ' + l.product).join(', '))}</span></div><button type="button" class="nf82-btn s" onclick="openOrderDetailModal('${po.id}', ${sell})">Open this order</button></div>
    ${po.invoice ? `<div class="m"><div class="bar"><i style="width:${pct}%"></i></div><div class="n"><span>Paid <b>${nf90P(paid)}</b></span><span>Total <b>${nf90P(total)}</b></span><span class="${left > 0 ? 'lf' : 'ok'}">${left > 0 ? 'Still owed <b>' + nf90P(left) + '</b>' : '✓ Fully paid'}</span></div></div>
      ${pays.length ? `<div class="ps">${pays.slice(-4).map(p => { const s = st(p); return `<span class="p ${s[1]}">${nf90E(String(p.method || 'payment').replace(/_/g, ' '))} ${nf90P(p.amount)} · ${nf90E(s[0])}</span>`; }).join('')}</div>` : ''}` : `<div class="m"><span>Not billed yet · total ${nf90P(total)}</span></div>`}</div>`; }
/* auto-matched messages say so in All messages */
setInterval(() => { try{ if(!document.querySelector('#page-messages.active')) return; document.querySelectorAll('#threadBody .msg-po-chip').forEach(c => { if(c.dataset.nf90) return; c.dataset.nf90 = 1; c.textContent = String(c.textContent).replace(/^PO-\d{4}-/, 'Order '); }); }catch(e){} }, 900);

/* Follow-ups: after sending, open that chat */
(function(){ if(typeof nf89FuSend !== 'function') return; const base = nf89FuSend;
  nf89FuSend = async function(){ const it = window._nf75It; const conv = it ? nf89FuConv(it) : null; await base.apply(this, arguments);
    let where = conv ? conv.id : null; if(!where && it){ const t = nf89LeadThread(it, false); if(t) where = 'vb_' + t.id; }
    document.getElementById('nf84Toast') && document.getElementById('nf84Toast').remove();
    if(where){ navigate('messages'); setTimeout(() => { try{ renderConversationList(); selectConversation(where); }catch(e){} }, 250); } };
  window.nf89FuSend = nf89FuSend; })();

/* Team chat: bigger text, photos and files */
function nf90TeamTools(){ const c = document.querySelector('.team-chat-compose'); if(!c || c.querySelector('.nf90-tt')) return;
  c.insertAdjacentHTML('afterbegin', `<span class="nf90-tt"><label class="tb" title="Take a photo"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg><input type="file" accept="image/*" capture="environment" data-nf-cam="1" hidden onchange="nf90TeamFile(this)"></label><label class="tb" title="Attach a file"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m21.4 11-8.5 8.5a5.5 5.5 0 0 1-7.8-7.8l8.5-8.5a3.7 3.7 0 0 1 5.2 5.2l-8.5 8.5a1.8 1.8 0 0 1-2.6-2.6l7.8-7.8"/></svg><input type="file" data-nf-cam="1" hidden onchange="nf90TeamFile(this)"></label></span>`); }
async function nf90TeamFile(inp){ const f = inp.files && inp.files[0]; if(!f) return; inp.value = '';
  if(f.size > 10 * 1048576){ showToast('That file is over 10 MB. Try a smaller one.', 'warn'); return; }
  let ref = '', img = /^image\//.test(f.type);
  try{ if(img){ const d = await bkCompressImage(f, 1400); ref = myBusiness ? await bkUploadPhoto(d, 'team_' + Date.now()) : d; }
    else if(myBusiness){ const path = myBusiness.id + '/team/' + Date.now() + '-' + f.name.replace(/[^\w.\-]/g, '_'); const { error } = await sb.storage.from('receipts').upload(path, f, {contentType: f.type || 'application/octet-stream'}); if(error) throw error; ref = path; }
    else ref = URL.createObjectURL(f); }catch(e){ showToast("Couldn't send the file. Try again.", 'warn'); return; }
  const size = f.size >= 1048576 ? (f.size / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(f.size / 1024)) + ' KB';
  const inp2 = document.getElementById('teamChatInput'); const keep = inp2.value; inp2.value = `[${img ? 'photo' : 'file'}:${f.name}|${size}|${ref}]` + (keep ? ' ' + keep : ''); await submitTeamChatMessage(); }
function nf90TeamRender(){ document.querySelectorAll('#teamChatThread .team-bubble-text').forEach(t => { if(t.dataset.nf90) return; const m = t.textContent.match(/^\[(photo|file):([^|]*)\|([^|]*)\|([^\]]*)\]\s*([\s\S]*)$/); t.dataset.nf90 = 1; if(!m) return;
  const [, kind, name, size, ref, rest] = m; const open = `bkShowPhoto(${nf90E(JSON.stringify(ref))})`;
  t.innerHTML = (kind === 'photo' ? `<button type="button" class="nf90-tph" onclick='${/^(data:|blob:)/.test(ref) ? `window.open(${nf90E(JSON.stringify(ref))})` : open}'>${/^(data:|blob:)/.test(ref) ? `<img alt="${nf90E(name)}" src="${nf90E(ref)}">` : '📷 ' + nf90E(name)}</button>` : `<button type="button" class="nf90-tfl" onclick='${/^blob:/.test(ref) ? `window.open(${nf90E(JSON.stringify(ref))})` : open}'>📎 <b>${nf90E(name)}</b> <small>${nf90E(size)}</small></button>`) + (rest ? `<div>${nf90E(rest)}</div>` : ''); }); }
setInterval(() => { try{ nf90TeamTools(); nf90TeamRender(); }catch(e){} }, 800);

/* ================= ORDER POPUP: every step can be taken back ================= */
(function(){ ['nffAct', 'nffRun'].forEach(fn => { if(typeof window[fn] !== 'function') return; const base = window[fn];
  const w = function(x){ try{ const o = getPO(NFF.id); if(o){ snapshotPO(o); const sp = nffSpec(o, NFF.sell); const lbl = (sp.primary && sp.primary.label) || (typeof x === 'string' ? x : ''); o._undoLabel = String(lbl).replace(/<[^>]+>/g, '').slice(0, 40); } }catch(e){} return base.apply(this, arguments); };
  window[fn] = w; try{ if(fn === 'nffAct') nffAct = w; else nffRun = w; }catch(e){} }); })();
setInterval(() => { try{ const u = document.querySelector('#orderDetailModal .nf89-undo'); if(!u) return; const o = getPO(NFF.id); const l = o && o._undoLabel; const want = l ? `↩ Undo “${l}”` : '↩ Go back a step'; if(u.textContent !== want) u.textContent = want; }catch(e){} }, 600);

/* ================= ONLINE STORE: one page, no sub-pages ================= */
function nf90StoreHtml(){
  const s = nf22Shop(), st = nf89St(), items = nf89StoreItems(), k = (typeof nf49Stats === 'function' ? nf49Stats() : null) || {}, c = typeof nf48Checkout === 'function' ? nf48Checkout() : {methods: {}};
  const link = s.url('viber'), first = items.filter(i => !i.hidden).sort((a, b) => b.star - a.star)[0];
  const reply = `Hi po! 😊 Salamat sa message. Prices and ordering here, no need to wait: ${s.url('messenger')}`;
  const post = first ? `${first.star ? '⭐ Best seller! ' : ''}${first.name} — ${nf90P(first.promo && first.promo.price || first.price)} / ${first.unit || 'pc'}${first.promo ? ' (sale until ' + bkDayLabel(first.promo.until) + ')' : ''}. Order here, deliver ${s.lead.toLowerCase().includes('tomorrow') ? 'tomorrow' : 'soon'}: ${s.url('fb')}` : '';
  const copyBtn = t => `<button type="button" class="cp" onclick='nf33RCopy(${nf90E(JSON.stringify(t))}).then(ok => showToast(ok ? "Copied. Paste it in Facebook or Viber." : "Copy the text above.", ok ? "success" : "warn"))'>Copy</button>`;
  const row = i => { const kq = nf90E(JSON.stringify(i.name));
    return `<tr class="${i.hidden ? 'off' : ''}"><td class="nm"><b>${nf90E(i.name)}</b><small>${nf90E(i.unit || 'pc')}</small></td><td class="r">${i.promo ? `<s>${nf90P(i.price)}</s> <b class="sale">${nf90P(i.promo.price)}</b>` : nf90P(i.price)}</td>
      <td>${i.promo ? `<span class="sl">Until ${nf90E(bkDayLabel(i.promo.until))}</span> <button type="button" class="lk" onclick='nf89StoreSale(${kq})'>End</button>` : `<button type="button" class="lk" onclick='nf89StoreSale(${kq})'>Put on sale</button>`}</td>
      <td class="r">${i.onHand != null ? (i.onHand > 0 ? i.onHand : '<span class="out">Out</span>') : '—'}</td><td class="r">${i.sold || 0}</td>
      <td class="c"><button type="button" class="star${i.star ? ' on' : ''}" aria-label="Best seller" onclick='nf89StoreStar(${kq})'>★</button></td>
      <td class="c"><label class="sw"><input type="checkbox" ${i.hidden ? '' : 'checked'} onchange='nf89StoreHide(${kq})'><i></i></label></td></tr>`; };
  return `<div class="nf90-st" data-sig="${nf90E(JSON.stringify([st.enabled, st.hidden, st.featured, st.promos, items.length, st.delivery_areas, st.min_order, st.checkout && st.checkout.methods]))}">
    <div class="sw-bar ${s.open ? 'on' : ''}"><label class="big"><input type="checkbox" ${s.open ? 'checked' : ''} onchange="nf89StoreSave({enabled: this.checked}, this.checked ? 'Store is open. Share your link!' : 'Store closed. Buyers see a closed sign.')"><i></i></label>
      <div class="t"><b>${s.open ? 'Your store is OPEN' : 'Your store is CLOSED'}</b><span>${s.open ? 'Buyers can see your prices and order. Flip the switch to close.' : 'Flip the switch to open your store.'}</span></div>
      <div class="lk2"><code>${nf90E(nf22Short(s.url()))}</code><button type="button" onclick="nf47Share('link')">Copy link</button><button type="button" class="fb" onclick="nf47Share('fb')">Facebook</button><button type="button" class="vb" onclick="nf47Share('viber')">Viber</button></div></div>
    <div class="kp"><div><small>Visits this week</small><b>${nf90E(k.views != null ? k.views : '—')}</b></div><div><small>Orders from your link</small><b>${nf90E(k.orders != null ? k.orders : '—')}</b></div><div><small>Sold through it</small><b>${nf90E(k.sales != null ? k.sales : '—')}</b></div><button type="button" onclick="nf49Open('buyers')">Who ordered ›</button></div>
    <section class="card"><div class="ch"><h3>What's for sale</h3><span>${items.filter(i => !i.hidden).length} of ${items.length} showing</span></div>
      <div class="tw"><table><thead><tr><th>Item</th><th class="r">Price</th><th>Sale</th><th class="r">In stock</th><th class="r">Sold</th><th class="c">Pin to top ★</th><th class="c">Showing</th></tr></thead><tbody>${items.map(row).join('') || '<tr><td colspan="7">Add your items on the Stock page and they show up here.</td></tr>'}</tbody></table></div><p class="nf91-star"><b>★ Pin to top:</b> tap the star and that item shows first in your online store with a "Best seller" tag. Use it for the 1 to 3 items you most want buyers to see. Only you and your managers can change it; buyers only see the tag.</p></section>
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
}
async function nf90StoreSaveForm(){ const v = id => (document.getElementById(id) || {}).value || '', on = id => !!(document.getElementById(id) || {}).checked; const st = nf89St();
  const checkout = Object.assign({}, st.checkout || {}, {methods: {cod: on('nf90P_cod'), gcash: on('nf90P_gcash'), bank: on('nf90P_bank'), maya: !!((st.checkout || {}).methods || {}).maya}, gcash: Object.assign({}, (st.checkout || {}).gcash || {}, {number: v('nf90GNum').trim()})});
  if(checkout.methods.gcash && checkout.gcash.number.replace(/\D/g, '').length < 10){ showToast('Type your GCash number, or untick GCash.', 'warn'); return; }
  await nf89StoreSave({delivery_areas: v('nf90Areas').trim().slice(0, 200), delivery_days: v('nf90Days').trim().slice(0, 60), lead_time: v('nf90Lead').trim().slice(0, 80), min_order: Number(v('nf90Min')) || null, cod: checkout.methods.cod, checkout}, 'Saved. Buyers see this when they order.'); }
nf89StorePaint = function(force){
  const root = document.getElementById('storeContent'); if(!root || !root.offsetParent) return; const home = typeof NF49S === 'undefined' || !NF49S.view || NF49S.view === 'home';
  root.classList.toggle('nf90-on', home); if(!home) return;
  const cur = root.querySelector(':scope > .nf90-st'); const html = nf90StoreHtml(); const sig = ((html.match(/data-sig="([^"]*)"/) || [])[1] || '').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
  if(cur && !force && cur.dataset.sig === sig) return; if(cur){ const a = document.activeElement; if(a && cur.contains(a) && a.tagName === 'INPUT' && !force) return; cur.outerHTML = html; return; }
  root.insertAdjacentHTML('afterbegin', html); };
window.nf89StorePaint = nf89StorePaint;

/* ================= PLANS: choosing a plan opens a payment popup (GCash, bank, card) ================= */
const NF90_PAY = {gcash: {name: '', number: '', qr: ''}, bank: {bank: '', name: '', number: ''}};  // fill these in when the details are final
(function(){ if(typeof nf26Choose !== 'function') return; const base = nf26Choose; window._nf90Choose = base;
  nf26Choose = function(k){ if(k === 'free') return base.apply(this, arguments); nf90PayOpen(k); };
  window.nf26Choose = nf26Choose; })();
function nf90PayOpen(k, tab){
  const p = (typeof NF26_PLANS !== 'undefined' ? NF26_PLANS : []).find(x => x.k === k) || {m: 0, title: k}; const name = k === 'business' ? 'Business' : 'Pro', price = p.m || (k === 'business' ? 2490 : 990); tab = tab || 'gcash';
  const ph = v => v ? nf90E(v) : '<em>To be added</em>';
  const body = `<div class="nf90-pay"><div class="beta"><b>Free while Nifti is in beta.</b> You won't be charged now. Pick how you'd like to pay when the beta ends, or start ${name} free today.</div>
    <div class="sum"><span>${name} plan</span><b>${nf90P(price)}<small> / month</small></b></div>
    <div class="tabs">${[['gcash', 'GCash'], ['bank', 'Bank transfer'], ['card', 'Credit or debit card']].map(([t, l]) => `<button type="button" class="${t === tab ? 'on' : ''}" onclick="nf90PayOpen('${k}', '${t}')">${l}</button>`).join('')}</div>
    ${tab === 'gcash' ? `<div class="pn"><div class="qr">${NF90_PAY.gcash.qr ? `<img alt="GCash QR" src="${nf90E(NF90_PAY.gcash.qr)}">` : '<span>GCash QR<br>coming soon</span>'}</div><div class="dt"><p>Scan with GCash, or send to:</p><div><small>Name</small><b>${ph(NF90_PAY.gcash.name)}</b></div><div><small>Number</small><b>${ph(NF90_PAY.gcash.number)}</b></div><div><small>Amount</small><b>${nf90P(price)}</b></div><label class="up">Upload the GCash receipt<input type="file" accept="image/*" data-nf-cam="1" onchange="nf90PayProof(this)"></label></div></div>`
      : tab === 'bank' ? `<div class="pn"><div class="dt"><p>Send by bank transfer or InstaPay to:</p><div><small>Bank</small><b>${ph(NF90_PAY.bank.bank)}</b></div><div><small>Account name</small><b>${ph(NF90_PAY.bank.name)}</b></div><div><small>Account number</small><b>${ph(NF90_PAY.bank.number)}</b></div><div><small>Amount</small><b>${nf90P(price)}</b></div><label class="up">Upload the deposit slip or screenshot<input type="file" accept="image/*,application/pdf" data-nf-cam="1" onchange="nf90PayProof(this)"></label></div></div>`
      : `<div class="pn card"><div class="dt"><p>Pay by card in one step on a secure page from our payment partner. You'll never type your card number into Nifti itself.</p><div class="cards"><span>VISA</span><span>Mastercard</span><span>JCB</span></div><button type="button" class="nf82-btn s" disabled>Card payments open soon</button><small>We'll email you the day card payments go live.</small></div></div>`}
  </div>`;
  nf45Pop('nf90Pay', `Get ${name}`, body, `<button type="button" class="btn btn-primary" onclick="slClose('nf90Pay'); nf90StartBeta('${k}')">Start ${name} free now</button>`, {wide: true});
}
function nf90PayProof(inp){ const f = inp.files && inp.files[0]; if(!f) return; inp.closest('label').firstChild.textContent = '✓ ' + f.name + ' — we\'ll confirm within a day'; showToast('Got it. We confirm payments within a day.', 'success'); }
function nf90StartBeta(k){ try{ if(!document.getElementById('nf26Plans')) nf26OpenPlans(); window._nf90Choose(k); }catch(e){ console.warn(e); } }

/* ================= Money overview + Monthly summary: one page ================= */
function nf90BooksAccts(){ try{ return (LG.accounts || []).filter(a => a.active !== false && LG.lines.some(l => l.a === a.code)).map(a => [a.code, a.name]); }catch(e){ return []; } }
function nf90Books(){
  const pg = document.getElementById('page-money'); if(!pg || !pg.classList.contains('active') || typeof LG === 'undefined' || !LG.loaded) return;
  if(pg.querySelector('.nf90-bk')) return;
  const sec = document.createElement('section'); sec.className = 'panel-card nf90-bk';
  sec.innerHTML = `<div class="h"><h2>Your books</h2><p>Everything from Monthly summary, here on one page. Tap to open.</p></div>
    <div class="t3"><button type="button" onclick="nf90BsPop()"><b>What you own and owe</b><span>Cash, bank, stock, who owes you, what you owe</span></button>
      <button type="button" onclick="nf90GlPop()"><b>Every peso, line by line</b><span>Pick an account and see each line in and out</span></button>
      <button type="button" onclick="nf90WorthPop()"><b>Worth a look</b><span>Costs that went up compared with last month</span></button></div>`;
  pg.appendChild(sec);
}
function nf90BsPop(){ let h = ''; try{ h = lgBsHtml(); }catch(e){ h = '<p>Open this again in a moment.</p>'; } nf45Pop('nf90Bs', 'What you own and owe · today', `<div class="nf90-lgp">${h}</div>`, `<button type="button" class="nf86-pg" onclick="slClose('nf90Bs'); LGV.tab='bs'; go('ledger'); renderLedgerPage()">Open the full books ›</button>`, {wide: true}); }
function nf90GlPop(code){ const acc = nf90BooksAccts(); code = code || LGV.acct || (acc[0] || [])[0]; if(!code) return; const was = LGV.acct; LGV.acct = code; let h = ''; try{ h = lgGlHtml(); }catch(e){} LGV.acct = was;
  h = h.replace(/<div class="panel-head">[\s\S]*?<\/div><\/div>/, '');
  nf45Pop('nf90Gl', 'Every peso, line by line', `<div class="nf90-lgp"><label class="ac">Account <select onchange="nf90GlPop(this.value)">${acc.map(([c, n]) => `<option value="${nf90E(c)}" ${c === code ? 'selected' : ''}>${nf90E(n)}</option>`).join('')}</select></label>${h}</div>`, `<button type="button" class="nf86-pg" onclick="slClose('nf90Gl'); LGV.acct='${code}'; LGV.tab='gl'; go('ledger'); renderLedgerPage()">Open the full books ›</button>`, {wide: true}); }
function nf90WorthPop(){ let h = ''; try{ h = lgSummaryHtml(); const d = document.createElement('div'); d.innerHTML = h; const w = [...d.querySelectorAll('.panel-card, section')].find(x => /Worth a look/.test(x.textContent)); h = w ? w.outerHTML : '<p>Nothing stands out this month.</p>'; }catch(e){ h = '<p>Nothing stands out this month.</p>'; }
  nf45Pop('nf90Wl', 'Worth a look', `<div class="nf90-lgp">${h}</div>`, '', {wide: true}); }
NF45_AFTER.push(() => setTimeout(() => { try{ nf90Books(); }catch(e){} }, 400)); setInterval(() => { try{ nf90Books(); }catch(e){} }, 1500);
try{ const mg = NF20_GROUPS.find(g => g.k === 'money'); if(mg){ mg.items = mg.items.filter(x => x[0] !== 'ledger'); NF20_PAGES.splice(0, NF20_PAGES.length, ...NF20_GROUPS.flatMap(g => g.items.map(x => x[0])), 'issues', 'followups', 'ledger'); } }catch(e){}

/* ================= Hidden until you need them: Find customers, Payroll, Checks, Tax books, BIR 2307 ================= */
const NF90_OFF = ['discover', 'payroll', 'cheques', 'books', 'taxforms'];
async function nf90DefaultOff(){ try{ if(localStorage.getItem('nf90-def-' + ((typeof myBusiness !== 'undefined' && myBusiness && myBusiness.id) || 'demo'))) return; }catch(e){ return; }
  try{ const o = nf82Onb(); if(Array.isArray(o.hidden) && o.hidden.length) { localStorage.setItem('nf90-def-' + ((myBusiness && myBusiness.id) || 'demo'), '1'); return; }
    const h = new Set(nf82Hidden()); NF90_OFF.forEach(k => h.add(k)); if(await nf82OnbSave({hidden: [...h]})){ nf82ApplyPages(); localStorage.setItem('nf90-def-' + ((myBusiness && myBusiness.id) || 'demo'), '1'); } }catch(e){} }
NF45_AFTER.push(() => setTimeout(() => { try{ nf90DefaultOff(); }catch(e){} }, 1500));
/* "More tools" in the sidebar shows what is switched off and turns it on in one tap */
function nf90MoreTools(){ const sb2 = document.querySelector('#view-app .sidebar'); const oth = sb2 && sb2.querySelector('.nf90-oth'); if(!oth) return; const off = nf82Hidden().filter(k => NF90_OFF.includes(k));
  let b = document.getElementById('nf90More'); if(!off.length){ if(b) b.remove(); return; }
  const txt = `More tools · ${off.length} off`; if(!b){ oth.insertAdjacentHTML('afterend', `<button type="button" id="nf90More" class="nf26-help nf90-more" onclick="nf90MorePop()"></button>`); b = document.getElementById('nf90More'); }
  if(b.textContent !== txt) b.innerHTML = `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><path d="M17.5 14v7M14 17.5h7"/></svg><span>${txt}</span>`; }
setInterval(() => { try{ nf90MoreTools(); }catch(e){} }, 1500);
function nf90MorePop(){ const hid = new Set(nf82Hidden()); const L = {discover: ['Find customers', 'Find new buyers and cheaper suppliers'], payroll: ['Payroll', 'Pay your people with SSS, PhilHealth and Pag-IBIG'], cheques: ['Checks', 'Checks you received or wrote, with deposit dates'], books: ['Tax books', 'Sales and purchase books for BIR'], taxforms: ['BIR 2307s', 'Withholding tax certificates']};
  nf45Pop('nf90Mp', 'More tools', `<div class="nf89-pg"><p>These are off to keep your menu short. Switch on anything you need; it shows up in the menu right away.</p>${NF90_OFF.map(k => `<label class="pg"><span><b>${L[k][0]}</b><small>${L[k][1]}</small></span><input type="checkbox" ${hid.has(k) ? '' : 'checked'} onchange="nf89PageSet('${k}', this.checked)"><i class="sw"></i></label>`).join('')}</div>`, `<button type="button" class="nf86-pg" onclick="slClose('nf90Mp'); navigate('settings'); setTimeout(nf90SetPages, 250)">All pages in Settings ›</button>`); }

/* ================= Home: tell people we can set Nifti up for them ================= */
function nf90SetupPromo(){ const h = document.getElementById('mhHome'); if(!h || document.getElementById('nf90Promo')) return;
  try{ const st = nf26StartState(); if(st.promoHide) return; }catch(e){}
  const items = (typeof inventoryData !== 'undefined' ? inventoryData.length : 0); if(!nf90Demo() && items >= 20) return;
  const brief = h.querySelector('.nf85-brief'); const card = document.createElement('section'); card.id = 'nf90Promo'; card.className = 'nf90-promo';
  card.innerHTML = `<span class="ic">🤝</span><div><b>Don't want to set up Nifti yourself? We'll do it.</b><span>Send a photo of your notebook, your price list or your Excel. The Nifti team loads your items and who owes you, usually within 2 days.</span></div>
    <button type="button" class="nf82-btn p" onclick="nf26OpenStart(); setTimeout(() => { const s = document.getElementById('nf30Setup'); if(s) s.scrollIntoView({behavior: 'smooth', block: 'center'}); }, 350)">Set it up for me</button><button type="button" class="x" aria-label="Hide" onclick="nf26StartSet('promoHide', true); this.parentElement.remove()">✕</button>`;
  if(brief) brief.after(card); else h.prepend(card); }
NF45_AFTER.push(() => setTimeout(() => { try{ nf90SetupPromo(); }catch(e){} }, 300));
