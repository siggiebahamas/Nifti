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
