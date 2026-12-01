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
  if(rec){ const b = rec.querySelector('b'); if(b && b.textContent !== 'Import from Excel or a list') b.textContent = 'Import from Excel or a list'; }
  const g = document.getElementById('nf89Gear'); if(g && !g.dataset.nf90){ g.dataset.nf90 = 1; g.setAttribute('onclick', "navigate('settings'); setTimeout(nf90SetPages, 250)"); }
}
setInterval(() => { try{ nf90Side(); }catch(e){} }, 1000);
function nf90SetPages(){ const pg = document.getElementById('page-settings'); if(!pg) return; let c = document.getElementById('nf90Pages');
  if(!c){ c = document.createElement('section'); c.id = 'nf90Pages'; c.className = 'panel-card'; const first = pg.querySelector('.panel-card, section'); if(first) first.before(c); else pg.appendChild(c); }
  const hid = new Set(nf82Hidden());
  c.innerHTML = `<h2 style="margin:0 0 4px">Pages in your menu</h2><p class="nf90-pp">Turn on only what you use. Nothing is deleted; switch a page back on any time.</p><div class="nf89-pg">${NF82_PAGES.map(g => `<div class="g"><h4>${nf90E(g.g)}</h4>${g.items.map(([k, l, d, lock]) => `<label class="pg${lock ? ' lk' : ''}"><span><b>${nf90E(l)}</b><small>${nf90E(d || '')}</small></span><input type="checkbox" ${hid.has(k) ? '' : 'checked'} ${lock ? 'disabled' : ''} onchange="nf89PageSet('${k}', this.checked).then(nf90SetPages)"><i class="sw"></i></label>`).join('')}</div>`).join('')}</div>`; }
NF45_AFTER.push(() => setTimeout(() => { try{ if(document.querySelector('#page-settings.active')) nf90SetPages(); }catch(e){} }, 200));
setInterval(() => { document.querySelectorAll('#mhHome .sect button, .nf18-mh .sect button').forEach(b => { if(/^Show all \d+$/.test(b.textContent.trim()) && b.closest('.sect') && b.closest('.sect').querySelector('.sr-list')) b.style.display = 'none'; }); }, 900);

/* ================= MESSAGES ================= */
/* demo: two customer chats that show everything (Bayview: Viber, photos, new order; Riverside: order tabs, payments) */
function nf90DemoChats(){ if(!nf90Demo() || window._nf90Chats) return; try{
  if(typeof supplierConversations !== 'undefined' && supplierConversations.length > 2){ const keep = ['buy_bayview', 'buy_riverside']; const cut = supplierConversations.filter(c => !keep.includes(c.id)); if(cut.length) supplierConversations.splice(0, supplierConversations.length, ...supplierConversations.filter(c => keep.includes(c.id))); }
  if(typeof NF36V !== 'undefined' && NF36V.threads && NF36V.threads.length){ NF36V.threads = NF36V.threads.filter(t => t.id !== 'vt3' && !/^ld_/.test(t.id)); window._nf90Chats = true; try{ nf36vChanged(); }catch(e){} }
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
