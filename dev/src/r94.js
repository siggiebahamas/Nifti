/* ===== Round 94 ===== */
function nf94E(s){ return escapeHtml(String(s == null ? '' : s)); }
function nf94Demo(){ return !(typeof myBusiness !== 'undefined' && myBusiness); }

/* ================= STOCK: colour = how much is left out of the full level =================
   red   = at or below the restock level (default 20% of full)  → Order now
   yellow= below 50% of full                                     → Order soon
   green = everything else. The black line on every bar sits at the restock level (20% unless you change it). */
function nf94Pcts(){ const s = (typeof bkSettings === 'function' ? bkSettings().stock_pct : null) || {}; const r = Number(s.red) > 0 ? Number(s.red) : 20, y = Number(s.yellow) > r ? Number(s.yellow) : Math.max(r + 5, 50); return {red: r, yellow: y}; }
function nf94Custom(){ return ((typeof bkSettings === 'function' ? bkSettings().stock_restock : null) || {}); }
function nf94Full(it){ const m = Number(it && it.maxLevel) || 0, on = Number(it && it.onHand) || 0; return Math.max(m, on, 1); }
function nf94Rop(it){ const c = nf94Custom()[it.code]; return c != null && c !== '' ? Number(c) : Math.round(nf94Full(it) * nf94Pcts().red / 100); }
function nf94RiskOf(it, on){ const full = nf94Full(it), P = nf94Pcts(), c = nf94Custom()[it.code]; on = Number(on) || 0;
  if(c != null && c !== '' ? on <= Number(c) : on / full * 100 < P.red) return 'r'; return on / full * 100 < P.yellow ? 'y' : 'g'; }
function nf94Line(it){ return Math.max(0, Math.min(100, nf94Rop(it) / nf94Full(it) * 100)); }
nf92Full = nf94Full; try{ window.nf92Full = nf94Full; }catch(e){}
(function(){ const base = srRows; srRows = function(){ return base.apply(this, arguments).map(r => { const it = (inventoryData || []).find(i => i.code === r.code); if(!it) return r;
    r.full = nf94Full(it); r.pct = r.on / r.full * 100; r.rop = nf94Rop(it); r.linePct = nf94Line(it); r.risk = nf94RiskOf(it, r.on);
    if(r.rate > 0){ r.orderIn = Math.max(0, Math.floor((r.on - r.rop) / r.rate)); r.suggest = Math.max(0, Math.ceil(r.full - r.on)); } return r; }); }; window.srRows = srRows; })();
updateInvStatusFromStock = function(item){ const k = nf94RiskOf(item, item.onHand); item.status = k === 'r' ? 'critical' : k === 'y' ? 'warning' : 'healthy'; };
window.updateInvStatusFromStock = updateInvStatusFromStock;
/* real accounts: an item with no full level yet takes the stock it has now as its full level (raised when you receive more) */
function nf94AutoFull(){ if(nf94Demo() || typeof inventoryData === 'undefined') return; inventoryData.forEach(it => { const on = Number(it.onHand) || 0, m = Number(it.maxLevel) || 0; if(on > 0 && on > m && !it._nf94f){ it._nf94f = 1; it.maxLevel = on; it.maxLevelEnabled = true;
  try{ if(it.id) sb.from('inventory_items').update({max_level: on, max_level_enabled: true}).eq('id', it.id).then(() => {}); }catch(e){} } }); }
/* Home "What runs out": black line at the restock level on every bar; key in % */
(function(){ const base = srSection; srSection = function(){ let h = base.apply(this, arguments); let rows = []; try{ rows = srRows(); }catch(e){ return h; } const P = nf94Pcts();
  h = h.replace(/(srToggle\('([^']+)'\)">[\s\S]*?)<span class="sr-t" aria-hidden="true"><i style="width:([\d.]+)%"><\/i><\/span>/g, (m, pre, code, w) => { const r = rows.find(x => x.code === code); if(!r) return m;
      return pre + `<span class="sr-t" aria-hidden="true"><i style="width:${w}%"></i><u class="nf94-ln" style="left:${r.linePct.toFixed(1)}%" title="Restock level: ${r.rop}"></u></span>`; });
  h = h.replace(/<div class="sr-key nf91-key">[\s\S]*?<\/div>/, `<div class="sr-key nf91-key"><span><i class="r"></i><b>Red</b> below ${P.red}% left: order now</span><span><i class="y"></i><b>Yellow</b> below ${P.yellow}%: order soon</span><span><i class="g"></i><b>Green</b> ${P.yellow}% or more</span><span><i class="ln"></i><b>Line</b> restock level (${P.red}% unless you change it)</span></div>`)
    .replace(/Colours: red ≤\d+ days · yellow ≤\d+/, `Colours: red below ${P.red}% · yellow below ${P.yellow}%`);
  return h; }; window.srSection = srSection; })();
/* colour settings panel in % */
srLevelsPanel = function(){ const P = nf94Pcts(); return `<div class="sr-lv"><div class="sr-lv-h"><b>When should an item turn red or yellow?</b><button type="button" class="sr-x" onclick="srEdit=false; srRefresh()" aria-label="Close">✕</button></div>
    <label class="sr-f"><span><i class="nf91-dot r"></i>Red: order now</span><span class="sr-in">below <input id="srRed" type="number" min="1" max="90" value="${P.red}" inputmode="numeric">% of the full level</span></label>
    <label class="sr-f"><span><i class="nf91-dot y"></i>Yellow: order soon</span><span class="sr-in">below <input id="srYel" type="number" min="2" max="99" value="${P.yellow}" inputmode="numeric">% of the full level</span></label>
    <p class="sr-lv-n">Green: anything above that. The full level is the most you keep of an item (change it per item). An item you give its own restock level turns red at that number instead.</p>
    <div class="sr-lv-f"><button type="button" class="btn ghost" onclick="srEdit=false; srRefresh()">Cancel</button><button type="button" class="btn" onclick="srSaveLevels()">Save</button></div></div>`; };
window.srLevelsPanel = srLevelsPanel;
srSaveLevels = async function(){ const red = Math.round(Number((document.getElementById('srRed') || {}).value) || 20), yellow = Math.round(Number((document.getElementById('srYel') || {}).value) || 50);
  if(red < 1 || yellow <= red || yellow > 99){ showToast('Yellow must be a higher % than red.', 'error'); return; }
  if(await bkSaveSettings({stock_pct: {red, yellow}})){ srEdit = false; nf94StockRefresh(); showToast(`Saved: red below ${red}%, yellow below ${yellow}%.`, 'success'); } };
window.srSaveLevels = srSaveLevels;
function nf94StockRefresh(){ try{ nf91SyncStatus(); }catch(e){} try{ srRefresh(); }catch(e){} try{ if(document.querySelector('#page-inventory.active')){ renderInventoryTable(); renderInventoryStatsRow(); } }catch(e){} }
async function nf94SetRestock(code, v){ const it = (inventoryData || []).find(i => i.code === code); if(!it) return; const c = Object.assign({}, nf94Custom());
  const was = c[code]; if(v === '' || v == null){ delete c[code]; } else { const n = Math.max(0, Math.round(Number(v) || 0)); c[code] = n; }
  if(await bkSaveSettings({stock_restock: c})){ nf94StockRefresh(); nf84Undo(v === '' || v == null ? `${it.name}: back to ${nf94Pcts().red}% of full.` : `${it.name} turns red at ${c[code]} ${it.unit || 'pcs'} or less.`, async () => { const d = Object.assign({}, nf94Custom()); if(was == null) delete d[code]; else d[code] = was; await bkSaveSettings({stock_restock: d}); nf94StockRefresh(); }, 8); } }
/* Stock table: restock column with its default note, black line on each bar */
function nf94StockTable(){ const pg = document.getElementById('page-inventory'), tb = pg && pg.querySelector('#invTableBody'); if(!tb) return; const P = nf94Pcts(), cust = nf94Custom();
  const head = document.getElementById('inventoryTheadRow'); if(head && !head.querySelector('.nf94-rh')){ const th = document.createElement('th'); th.className = 'nf94-rh'; th.innerHTML = `Restock at <em>default: ${P.red}% left</em>`; const st = [...head.children].find(x => /^Status/i.test(x.textContent.trim())); head.insertBefore(th, st ? st.nextSibling : null); }
  [...tb.querySelectorAll(':scope > tr')].forEach(tr => { if(tr.classList.contains('inv-expand-row')){ const td = tr.querySelector('td[colspan]'); if(td && !td.dataset.nf94){ td.dataset.nf94 = 1; td.colSpan = td.colSpan + 1; } return; }
    if(tr.querySelector('.nf94-rc')) return; const it = inventoryData.find(i => tr.textContent.includes(i.name)); if(!it) return;
    const fill = tr.querySelector('.bar-wrap'); if(fill && !fill.querySelector('.nf94-ln')){ fill.style.position = 'relative'; const u = document.createElement('u'); u.className = 'nf94-ln'; u.style.left = nf94Line(it).toFixed(1) + '%'; fill.appendChild(u); }
    const cells = [...tr.children], st = cells.find(td => td.querySelector('.status-pill-icon, [class*="pill"]')) || cells[2]; const td = document.createElement('td'); td.className = 'nf94-rc';
    const own = cust[it.code] != null; td.innerHTML = `<label><input type="number" min="0" inputmode="numeric" value="${nf94Rop(it)}" aria-label="Restock level for ${nf94E(it.name)}" onchange="nf94SetRestock('${it.code}', this.value)"> ${nf94E(it.unit || 'pcs')}</label><small>${own ? `your number · <button type="button" onclick="nf94SetRestock('${it.code}', '')">use ${P.red}%</button>` : `${P.red}% of ${nf94Full(it)}`}</small>`;
    tr.insertBefore(td, st ? st.nextSibling : null); }); }
(function(){ const b = renderInventoryTable; renderInventoryTable = function(){ const x = b.apply(this, arguments); try{ nf94StockTable(); }catch(e){ console.warn('nf94 stock', e); } return x; }; window.renderInventoryTable = renderInventoryTable; })();
/* demo: three items with shelves up to 80–90 — one red, one yellow, one green */
const NF94_DEMO = {'SKU-1008': {on: 12, max: 80, days: 4}, 'SKU-3301': {on: 38, max: 90, days: 12}, 'SKU-103': {on: 64, max: 85, days: 40}};
function nf94DemoStock(){ if(!nf94Demo() || window._nf94Demo || typeof inventoryData === 'undefined' || !inventoryData.length || inventoryData.length > 6) return; window._nf92Full = true;
  if(!Object.keys(NF94_DEMO).every(c => inventoryData.some(i => i.code === c))) return; window._nf94Demo = true;
  inventoryData.forEach(i => { const d = NF94_DEMO[i.code]; if(!d) return; i.onHand = d.on; i.maxLevel = d.max; i.maxLevelEnabled = true; i.rop = Math.round(d.max * .2); i.ropEnabled = true; try{ NF92_DEMO_DAYS[i.name] = d.days; }catch(e){} });
  nf94StockRefresh(); }
setInterval(() => { try{ nf94DemoStock(); nf94AutoFull(); }catch(e){} }, 700);
try{ const hit = NF45_INFO.find(x => x.page === 'inventory' && x.re.test('Reorder today')); if(hit){ const ob = hit.build; hit.build = () => { const o = ob ? ob() : {}; const P = nf94Pcts(), n = srRows().filter(r => r.risk === 'r').length;
  return Object.assign(o, {sub: `${n} item${n === 1 ? '' : 's'} below ${P.red}% of the full level`, what: `Items at or below their restock level (${P.red}% of the full level unless you set your own). Order them now so the shelf never goes empty.`}); }; } }catch(e){}

/* ================= ONE ORDER SCREEN for walk-in sales and delivery orders =================
   Same item list, same + and − buttons, same totals. A switch at the top says what kind it is:
   "Walk-in sale" (paid at the counter: payment + change) or "Delivery order" (customer + needed-by date). */
const NF94_PM = [['cash', 'Cash'], ['gcash', 'GCash'], ['maya', 'Maya'], ['bank', 'Bank'], ['card', 'Card'], ['credit', 'Utang (pay later)']];
const nf94Ic = p => `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true">${p}</svg>`;
const NF94_PLUS = nf94Ic('<path d="M12 5v14M5 12h14"/>'), NF94_MINUS = nf94Ic('<path d="M5 12h14"/>');
(function(){ const base = nf88Items; nf88Items = function(){ if(!NF88O || !NF88O.walkin) return base.apply(this, arguments);
  let names = []; try{ names = typeof nf44AllItems === 'function' ? nf44AllItems() : []; }catch(e){} if(!names.length) names = (inventoryData || []).map(i => i.name);
  let often = []; try{ often = typeof nf44Often === 'function' ? nf44Often() : []; }catch(e){}
  return names.map(n => { const it = (inventoryData || []).find(i => String(i.name).toLowerCase() === String(n).toLowerCase()); const oi = often.indexOf(n);
    return {product: n, price: Number(bkItemPrice(n)) || 0, unit: (it && it.unit) || 'pc', onHand: it ? Number(it.onHand) : null, usual: oi >= 0 ? 10 - oi : 0, last: 0}; })
    .sort((a, b) => (b.usual - a.usual) || a.product.localeCompare(b.product)); }; window.nf88Items = nf88Items; })();
function nf94Mode(walk){ if(!NF88O) return; if(!!NF88O.walkin === !!walk) return; NF88O.walkin = !!walk; const keep = NF88O.lines; NF88O.lines = {};
  Object.entries(keep).forEach(([p, l]) => { const pr = nf88Price(p); NF88O.lines[p] = Object.assign({}, l, {price: pr.price || l.price, unit: pr.unit || l.unit}); });
  if(walk){ NF88O.pay = NF88O.pay || 'cash'; if(!NF88O.who && !NF88O.name) NF88O.name = ''; } nf88Paint(); }
nf88Paint = function(keepFocus){
  const el = document.getElementById('nf88OB'); if(!el || !NF88O) return; const s = NF88O;
  if(s.done){ el.innerHTML = nf88DoneHtml(); return; }
  const walk = !!s.walkin, people = s.sell ? (buyersData || []) : (suppliersData || []);
  const custNames = walk ? ['Walk-in'].concat((typeof bkCustomerNames === 'function' ? bkCustomerNames() : []).filter(n => n !== 'Walk-in')).concat(people.map(b => b.name)).filter((v, i, a) => v && a.indexOf(v) === i) : [];
  const modeBar = s.sell && !s.inline ? `<div class="nf94-mode" role="tablist" aria-label="What kind of order"><button type="button" role="tab" aria-selected="${walk}" class="${walk ? 'on' : ''}" onclick="nf94Mode(true)"><b>Walk-in sale</b><small>Paid at the counter</small></button><button type="button" role="tab" aria-selected="${!walk}" class="${walk ? '' : 'on'}" onclick="nf94Mode(false)"><b>Delivery order</b><small>We deliver it later</small></button></div>` : '';
  const whoBox = walk ? `<div class="pick"><label for="nf94Cust">Customer <small>${s.pay === 'credit' ? 'needed for utang' : 'optional'}</small></label><input id="nf94Cust" list="nf94CustL" value="${nf88E(s.name || '')}" placeholder="Walk-in" oninput="NF88O.name=this.value" onchange="nf88Paint()"><datalist id="nf94CustL">${custNames.map(n => `<option value="${nf88E(n)}">`).join('')}</datalist></div>`
    : s.who || s.name ? `<div class="who"><span>${s.sell ? 'For' : 'From'}</span><b>${nf88E(s.name || 'New customer')}</b>${s.inline ? '' : `<button type="button" class="lk" onclick="NF88O.who=null; NF88O.name=''; nf88Paint()">Change</button>`}</div>`
    : `<div class="pick"><label for="nf88Who">${s.sell ? 'Who is ordering?' : 'Which supplier?'}</label><select id="nf88Who" onchange="nf88SetWho(this.value)"><option value="">Choose…</option>${people.slice().sort((a, b) => a.name.localeCompare(b.name)).map(b => `<option value="${nf88E(b.id)}">${nf88E(b.name)}</option>`).join('')}${s.sell ? '<option value="__new">+ Someone new</option>' : ''}</select></div>`;
  const ready = walk || s.who || s.name, items = ready ? nf88Items() : [];
  const q = s.q.trim().toLowerCase(), list = q ? items.filter(i => i.product.toLowerCase().includes(q)) : items;
  const usual = list.filter(i => i.usual), rest = list.filter(i => !i.usual);
  const row = i => { const l = s.lines[i.product] || {}, n = Number(l.qty) || 0, k = nf88E(JSON.stringify(i.product)), sub = n * (Number(l.price) || Number(i.price) || 0);
    return `<div class="it${n ? ' on' : ''}"><button type="button" class="nm" onclick='nf88Add(${k}, 1)'><b>${nf88E(i.product)}</b><small>${i.price ? nf88P(i.price) + ' / ' + nf88E(i.unit) : 'No price yet'}${i.usual && i.last ? ` · last time ${i.last}` : ''}${s.sell && i.onHand != null && i.onHand <= 5 ? ` · <em>${i.onHand <= 0 ? 'out of stock' : i.onHand + ' left'}</em>` : ''}</small></button>
      <div class="st">${n ? `<button type="button" class="mi" aria-label="One less" onclick='nf88Add(${k}, -1)'>${NF94_MINUS}</button><input type="number" min="0" inputmode="numeric" value="${n}" aria-label="How many ${nf88E(i.product)}" onchange='nf88Set(${k}, this.value)'>` : ''}<button type="button" class="pl" aria-label="One more" onclick='nf88Add(${k}, 1)'>${NF94_PLUS}</button></div>
      <b class="sub">${n ? nf88P(sub) : ''}</b></div>`; };
  const chosen = Object.entries(s.lines).filter(([, l]) => Number(l.qty) > 0), total = nf88Total(), noPrice = chosen.filter(([, l]) => !(Number(l.price) > 0)).map(([p]) => p);
  const lastPo = !walk && s.who ? purchaseOrders.filter(p => s.sell ? (p.supplierId === ME_SUPPLIER && p.buyerId === s.who) : (p.buyerId === ME_BUYER && p.supplierId === s.who)).filter(p => !['draft', 'cancelled'].includes(p.status)).sort((a, b) => String(b.createdDate).localeCompare(String(a.createdDate)))[0] : null;
  const today = APP_TODAY, tom = addDaysIso(APP_TODAY, 1), wd = d => { try{ return new Date(d + 'T00:00:00').toLocaleDateString('en-PH', {weekday: 'short', month: 'short', day: 'numeric'}); }catch(e){ return d; } };
  const needBox = `<div class="nf94-need"><div class="h"><b>When do they need it?</b><span>${s.need ? wd(s.need) : 'Any day is fine'}</span></div><div class="o">${[['', 'Any day'], [today, 'Today'], [tom, 'Tomorrow'], [addDaysIso(APP_TODAY, 2), wd(addDaysIso(APP_TODAY, 2)).split(',')[0]]].map(([d, l]) => `<button type="button" class="${s.need === d ? 'on' : ''}" onclick="NF88O.need='${d}'; nf88Paint()">${nf88E(l)}</button>`).join('')}<label class="pd"><span>Pick a date</span><input type="date" min="${today}" value="${s.need && ![today, tom, addDaysIso(APP_TODAY, 2)].includes(s.need) ? s.need : ''}" onchange="NF88O.need=this.value; nf88Paint()" aria-label="Pick a date"></label></div></div>`;
  const rec = Number(String(s.received || '').replace(/,/g, '')) || 0;
  const payBox = `<div class="nf94-pay"><div class="h"><b>Paid with</b></div><div class="o">${NF94_PM.map(([k, l]) => `<button type="button" class="${(s.pay || 'cash') === k ? 'on' : ''}" onclick="NF88O.pay='${k}'; nf88Paint()">${l}</button>`).join('')}</div>
      ${(s.pay || 'cash') === 'cash' ? `<div class="cash"><label><span>Cash received</span><span class="in"><em>₱</em><input inputmode="decimal" value="${nf88E(s.received || '')}" placeholder="${Math.ceil(total) || 0}" oninput="NF88O.received=this.value; nf94Change()"></span></label><div class="chg"><span>Change (sukli)</span><b id="nf94Chg">${rec > total ? nf88P(rec - total) : '—'}</b></div></div>` : ''}</div>`;
  const saveBtns = walk ? `<button type="button" class="nf82-btn p big" ${chosen.length && !noPrice.length ? '' : 'disabled'} onclick="nf94SaveWalk()">Save sale${chosen.length ? ' · ' + nf88P(total) : ''}</button>`
    : s.inline && s.sell ? `<button type="button" class="nf82-btn s" ${chosen.length ? '' : 'disabled'} onclick="nf88Save(false)">Save only</button><button type="button" class="nf82-btn p big" ${chosen.length ? '' : 'disabled'} onclick="nf88Save(true)">Save &amp; send to ${nf88E((s.name || '').split(' ')[0] || 'them')}</button>`
    : `<button type="button" class="nf82-btn p big" ${chosen.length ? '' : 'disabled'} onclick="nf88Save(false)">Save order${chosen.length ? ' · ' + nf88P(total) : ''}</button>`;
  el.innerHTML = `${modeBar}<div class="hd">${s.inline ? `<span class="tt">${s.sell ? 'New order' : 'Order from them'}</span>` : ''}${whoBox}${s.inline ? `<button type="button" class="x" aria-label="Close" onclick="nf88Close()">✕</button>` : ''}</div>
    ${ready ? `<div class="qs">${lastPo ? `<button type="button" class="q" onclick="nf88Usual()">↻ Same as last order <small>${nf88E(typeof nffShort === 'function' ? nffShort(lastPo.createdDate) : lastPo.createdDate)}</small></button>` : ''}
        ${walk ? '' : `<button type="button" class="q" onclick="nf88FromChat()">💬 ${s.inline ? 'Read their last message' : 'Paste their message'}</button>`}
        <div class="srch"><input id="nf88Q" type="search" placeholder="${walk ? 'Search or scan an item…' : 'Search your items…'}" value="${nf88E(s.q)}" oninput="NF88O.q=this.value; nf88Paint(true)" onkeydown="if(event.key==='Enter' && ${walk}){ event.preventDefault(); nf94Scan(this.value); }" aria-label="Search items"></div></div>
      ${s.notes.length ? `<div class="nt"><b>Couldn't match ${s.notes.length === 1 ? 'this' : 'these'} — tap to search:</b> ${s.notes.map((t, i) => `<button type="button" onclick="NF88O.q=${nf88E(JSON.stringify(t.split(' ').filter(w => !/\d/.test(w)).slice(0, 2).join(' ')))}; NF88O.notes.splice(${i},1); nf88Paint()">“${nf88E(t)}”</button>`).join('')}</div>` : ''}
      <div class="ls">${usual.length ? `<h4>★ ${walk ? 'Sold most often' : s.sell ? 'They usually order' : 'You usually order'}</h4>${usual.map(row).join('')}` : ''}${rest.length ? `<h4>${usual.length ? 'Everything else' : 'Your items'}</h4>${rest.map(row).join('')}` : ''}${!list.length ? `<p class="em">${q ? `No item called “${nf88E(s.q)}”.${walk ? ' Add it in Stock first, with its price.' : ` <button type="button" class="lk" onclick='nf88Add(${nf88E(JSON.stringify(s.q.trim()))}, 1, true)'>Add “${nf88E(s.q.trim())}” as a new item</button>`}` : 'No items yet. Add your items on the Stock page first.'}</p>` : ''}</div>
      ${noPrice.length && walk ? `<div class="nf94-warn">No selling price yet: ${noPrice.map(nf88E).join(', ')}. Set it in Prices &amp; profit, then save.</div>` : ''}
      <div class="ft">${walk ? payBox : needBox}
        <div class="go"><div class="tot"><small>Total</small><b>${nf88P(total)}</b></div>${saveBtns}</div>
        <div class="sl-err" id="nf94Err">${nf88E(s.err || '')}</div>
      </div>` : ''}`;
  if(keepFocus){ const f = document.getElementById('nf88Q'); if(f){ f.focus(); const v = f.value; f.setSelectionRange(v.length, v.length); } }
};
window.nf88Paint = nf88Paint;
function nf94Change(){ const t = nf88Total(), rec = Number(String(NF88O.received || '').replace(/,/g, '')) || 0, e = document.getElementById('nf94Chg'); if(e) e.textContent = rec > t ? nf88P(rec - t) : '—'; }
function nf94Scan(v){ const raw = String(v || '').trim(); if(!raw) return; let name = null; try{ name = nf72ByCode(raw) || (nf72Hits(raw)[0] || null); }catch(e){} if(!name){ showToast(`No item with the code or name "${raw}".`, 'warn'); return; } NF88O.q = ''; nf88Add(name, 1); setTimeout(() => { const f = document.getElementById('nf88Q'); if(f) f.focus(); }, 0); }
/* walk-in save goes through the shop's normal sale save (stock, utang, cash drawer, receipt all the same) */
async function nf94SaveWalk(){ const s = NF88O; if(!s) return; const chosen = Object.entries(s.lines).filter(([, l]) => Number(l.qty) > 0); if(!chosen.length) return;
  const cust = String(s.name || '').trim() || 'Walk-in';
  if((s.pay || 'cash') === 'credit' && cust === 'Walk-in'){ s.err = "Who owes this? Type the customer's name for utang."; nf88Paint(); return; }
  QS = {mode: 'items', lines: chosen.map(([p, l]) => ({product: p, qty: Number(l.qty), price: String(l.price || '')})), total: '', customer: cust, paidWith: s.pay || 'cash', received: s.received || '', note: '', saving: false, err: '', ask: null};
  const before = (BK.sales || []).length, rr = window.qsRender; const quiet = function(){ if(QS && QS.err && NF88O){ NF88O.err = QS.err; nf88Paint(); } };
  window.qsRender = quiet; try{ qsRender = quiet; }catch(e){}
  try{ await qsSave(); }catch(e){ console.warn(e); s.err = "Couldn't save the sale. Try again."; } finally { window.qsRender = rr; try{ qsRender = rr; }catch(e){} }
  if((BK.sales || []).length > before){ const sale = BK.sales[0]; NF88O.done = {walk: true, poNumber: 'Sale', who: cust, total: sale.total, saleId: sale.id}; nf88Paint(); }
  else { if(QS && QS.err) s.err = QS.err; nf88Paint(); } }
(function(){ const base = nf88DoneHtml; nf88DoneHtml = function(){ const r = NF88O.done; if(!r || !r.walk) return base.apply(this, arguments);
  return `<div class="dn"><span class="ok">✓</span><div><b>Sale saved · ${nf88P(r.total)}</b><small>${nf88E(r.who)}${NF88O.pay === 'credit' ? ' owes this (utang)' : ''} · stock updated</small></div>
    <div class="ac"><button type="button" class="nf82-btn s" onclick="nf88Close(); nf94NewSale()">New sale</button><button type="button" class="nf82-btn p" onclick="nf88Close()">Done</button></div></div>`; }; window.nf88DoneHtml = nf88DoneHtml; })();
function nf94NewSale(){ NF88O = {sell: true, walkin: true, who: null, name: '', lines: {}, q: '', need: '', inline: false, notes: [], done: null, src: '', pay: 'cash', received: ''}; nf45Pop('nf88Ord', 'New order', `<div id="nf88OB" class="nf88-ob"></div>`, '', {wide: true}); nf88Paint(); setTimeout(() => { const f = document.getElementById('nf88Q'); if(f) f.focus(); }, 50); }
/* the Walk-in "+ New sale" button, the Create menu and the phone + all open the same screen */
(function(){ const o = window.openQuickSale; const w = function(){ if(typeof BK !== 'undefined' && !BK.loaded && typeof bkLoad === 'function'){ bkLoad().then(nf94NewSale); return; } nf94NewSale(); }; if(o) Object.keys(o).forEach(k => { w[k] = o[k]; }); w._nf94 = true; window.openQuickSale = w; try{ openQuickSale = w; }catch(e){} })();
/* every delivery order the person makes shows in the list right away (lists of real orders are never cut to 3) */
function nf94OrdersAll(){ const pg = document.getElementById('page-orders'); if(!pg || !pg.classList.contains('active')) return;
  pg.querySelectorAll('.nf86-cut').forEach(e => { const c = e.parentElement; if(c && c.dataset.nf86all !== '1') c.dataset.nf86all = '1'; e.classList.remove('nf86-cut'); }); }
setInterval(() => { try{ nf94OrdersAll(); }catch(e){} }, 700);
try{ NF45_AFTER.push(page => { if(page && page.id === 'page-orders') nf94OrdersAll(); }); }catch(e){}
