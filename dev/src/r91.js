/* ===== Round 91 ===== */
/* Home: stop the feedback box and the tidy-up fighting each other (caused Home to redraw ~70×/s and jump while scrolling) */
nf82DeskPaint = function(){ const b = document.getElementById('nf82Desk'); if(b) b.remove(); }; window.nf82DeskPaint = nf82DeskPaint;
/* Home order: one rule for everything (two older rules kept swapping "Who owes you" and the price-list card back and forth) */
nf43Home = function(page){
  if(!page || page.id !== 'page-dashboard') return;
  const home = document.getElementById('mhHome'); if(!home) return;
  const hide = el => { if(el && el.style.getPropertyValue('display') !== 'none') el.style.setProperty('display', 'none', 'important'); };
  if(typeof inventoryData !== 'undefined' && inventoryData.length) hide(document.getElementById('nf26Start'));
  hide(document.getElementById('nf28Paid')); hide(document.getElementById('nf26HomePlan'));
  const rows = home.querySelector(':scope > .rows'); if(!rows) return;
  rows.querySelectorAll(':scope > .nf45-oldhint').forEach(e => e.remove());   // lives in Import data now
  const kids = [...rows.children]; const h = k => ((k.querySelector('.sect-h h4, h4') || {}).textContent || '').trim();
  kids.filter(k => /^TIP OF THE WEEK|Tip of the week/i.test(k.textContent.trim().slice(0, 30))).forEach(hide);
  const order = [kids.find(k => /^What to do/i.test(h(k))), document.getElementById('nf82Home'), rows.querySelector(':scope > .nf48-home'), document.getElementById('srCard'), kids.find(k => /^Where every order is/i.test(h(k)))].filter(e => e && e.parentElement === rows);
  order.forEach((el, i) => { const want = i ? order[i - 1].nextElementSibling : rows.firstElementChild; if(el !== want){ if(i === 0) rows.prepend(el); else order[i - 1].after(el); } });
};
window.nf43Home = nf43Home;
/* the "we'll set it up" card and the notebook hint now live on the Import data page, not Home */
nf90SetupPromo = function(){ const e = document.getElementById('nf90Promo'); if(e) e.remove(); }; window.nf90SetupPromo = nf90SetupPromo;
(function(){ const i = NF45_AFTER.indexOf(nf45HomeHint); if(i >= 0) NF45_AFTER.splice(i, 1); })();
nf74HomeOrder = function(){ try{ nf43Home(document.getElementById('page-dashboard')); }catch(e){} }; window.nf74HomeOrder = nf74HomeOrder;

/* ================= STOCK: one rule everywhere — red 7 days or less, yellow 8–21 days, green more than 21 ================= */
srLevels = function(){ const s = (typeof bkSettings === 'function' ? bkSettings().stock_levels : null) || {};
  const red = Number(s.red) > 0 ? Number(s.red) : 7, yellow = Number(s.yellow) > red ? Number(s.yellow) : Math.max(red + 1, 21);
  return {red, yellow, critical: red, warn: yellow - red}; };
window.srLevels = srLevels;
function nf91Risk(days, on, rop){ const L = srLevels(); if(days == null) return rop && on <= rop ? 'r' : 'n'; return days <= L.red ? 'r' : days <= L.yellow ? 'y' : 'g'; }
(function(){ const base = srRows; srRows = function(){ const L = srLevels(); return base.apply(this, arguments).map(r => { const it = (inventoryData || []).find(i => i.code === r.code) || {};
    r.risk = nf91Risk(r.days, r.on, Number(it.rop) || 0); r.line = L.red; r.orderIn = r.days == null ? null : Math.floor(r.days - L.red); return r; }); }; window.srRows = srRows; })();
/* the Stock page reads item.status, so keep it in step with the same rule */
function nf91SyncStatus(){ let rows = []; try{ rows = srRows(); }catch(e){ return; } rows.forEach(r => { const it = inventoryData.find(i => i.code === r.code); if(!it) return; const s = r.risk === 'r' ? 'critical' : r.risk === 'y' ? 'warning' : r.risk === 'g' ? 'healthy' : (it.status || 'healthy'); if(it.status !== s) it.status = s; }); }
['renderInventoryTable', 'renderInventoryStatsRow'].forEach(n => { const b = window[n]; if(typeof b !== 'function') return; const w = function(){ try{ nf91SyncStatus(); }catch(e){} return b.apply(this, arguments); }; window[n] = w; try{ eval(n + ' = w'); }catch(e){} });
srMode = 'days'; srSetMode = function(){ srMode = 'days'; srRefresh(); }; window.srSetMode = srSetMode;
srSaveLevels = async function(){ const red = Math.round(Number((document.getElementById('srRed') || {}).value) || 7), yellow = Math.round(Number((document.getElementById('srYel') || {}).value) || 21);
  if(red < 1 || yellow <= red){ showToast('Yellow must be more days than red.', 'error'); return; }
  if(await bkSaveSettings({stock_levels: {red, yellow}})){ srEdit = false; srRefresh(); try{ nf91SyncStatus(); renderInventoryTable(); }catch(e){} showToast(`Saved: red at ${red} days or less, yellow up to ${yellow} days.`, 'success'); } };
window.srSaveLevels = srSaveLevels;
srLevelsPanel = function(L){ return `<div class="sr-lv"><div class="sr-lv-h"><b>When should an item turn red or yellow?</b><button type="button" class="sr-x" onclick="srEdit=false; srRefresh()" aria-label="Close">✕</button></div>
    <label class="sr-f"><span><i class="nf91-dot r"></i>Red: order today</span><span class="sr-in">at <input id="srRed" type="number" min="1" max="60" value="${L.red}" inputmode="numeric"> days left or less</span></label>
    <label class="sr-f"><span><i class="nf91-dot y"></i>Yellow: order soon</span><span class="sr-in">up to <input id="srYel" type="number" min="2" max="120" value="${L.yellow}" inputmode="numeric"> days left</span></label>
    <p class="sr-lv-n">Green: more days left than that. Days left = stock on hand ÷ how much you sell a day. This applies to Home and the Stock page.</p>
    <div class="sr-lv-f"><button type="button" class="btn ghost" onclick="srEdit=false; srRefresh()">Cancel</button><button type="button" class="btn" onclick="srSaveLevels()">Save</button></div></div>`; };
window.srLevelsPanel = srLevelsPanel;
(function(){ const base = srSection; srSection = function(){ srMode = 'days'; let h = base.apply(this, arguments); const L = srLevels();
    h = h.replace(/<span class="sr-seg"[\s\S]*?<\/span>\s*(?=<button type="button" class="sch-btn")/, '')
      .replace(/Stock levels: \d+-day critical/, `Colours: red ≤${L.red} days · yellow ≤${L.yellow}`)
      .replace(/<div class="sr-key">[\s\S]*?<\/ul><\/div>/, `<div class="sr-key nf91-key"><span><i class="r"></i><b>Red</b> ${L.red} days left or less, or at your reorder level: order today</span><span><i class="y"></i><b>Yellow</b> ${L.red + 1}–${L.yellow} days: order soon</span><span><i class="g"></i><b>Green</b> more than ${L.yellow} days</span></div>`)
      .replace(/title="Reorder line: \d+ days"/g, `title="Red line: ${L.red} days"`);
    return h; }; window.srSection = srSection; })();
/* demo: three items — one red, one yellow, one green — the same on Home and Stock */
function nf91DemoStock(){ if(!nf90Demo() || typeof inventoryData === 'undefined' || inventoryData.length <= 3) return; const keep = ['Portland Cement 40kg', 'Steel Rebar 12mm', 'Structural I-Beams'];
  if(!keep.every(n => inventoryData.some(i => i.name === n)) || !inventoryData.some(i => !keep.includes(i.name) && !i._nf91imp)) return; const kept = inventoryData.filter(i => keep.includes(i.name) || i._nf91imp); inventoryData.splice(0, inventoryData.length, ...kept);
  try{ nf91SyncStatus(); }catch(e){} try{ if(document.querySelector('#page-inventory.active')) renderInventoryTable(); if(document.querySelector('#page-inventory.active')) renderInventoryStatsRow(); srRefresh(); }catch(e){} }
setInterval(() => { try{ nf91DemoStock(); nf91SyncStatus(); }catch(e){} }, 1000);
try{ statusMeta.critical.label = 'Order today'; statusMeta.warning.label = 'Order soon'; statusMeta.healthy.label = 'Covered'; }catch(e){}
updateInvStatusFromStock = function(item){ try{ const r = srRows().find(x => x.code === item.code); if(r && r.risk !== 'n'){ item.status = r.risk === 'r' ? 'critical' : r.risk === 'y' ? 'warning' : 'healthy'; return; } }catch(e){}
  const rop = Number(item.rop) || 0; item.status = rop && item.onHand <= rop ? 'critical' : 'healthy'; };
window.updateInvStatusFromStock = updateInvStatusFromStock;
/* Stock table: show days left under the status, same numbers as Home */
function nf91StockDays(){ const tb = document.querySelector('#page-inventory table tbody'); if(!tb) return; let rows = []; try{ rows = srRows(); }catch(e){ return; }
  [...tb.querySelectorAll(':scope > tr')].forEach(tr => { if(tr.querySelector('.nf91-dl')) return; const r = rows.find(x => tr.textContent.includes(x.name)); if(!r || r.days == null) return;
    const cells = tr.querySelectorAll(':scope > td'); const st = [...cells].find(td => td.querySelector('.pill, .nf-inb, [class*="pill"]')); if(!st) return;
    const s = document.createElement('small'); s.className = 'nf91-dl ' + r.risk; s.textContent = srFmtDays(r.days) + ' days left'; st.appendChild(s); }); }
(function(){ const b = renderInventoryTable; renderInventoryTable = function(){ const x = b.apply(this, arguments); try{ nf91StockDays(); }catch(e){} return x; }; window.renderInventoryTable = renderInventoryTable; })();
setInterval(() => { try{ if(document.querySelector('#page-inventory.active')) nf91StockDays(); }catch(e){} }, 1200);

/* ================= Info popups: tables with many columns become stacked cards (no sideways scrolling) ================= */
(function(){ const base = nf45T; nf45T = function(cols, rows, foot){
  if(!rows || !rows.length) return ''; if(cols.length <= 4) return base.apply(this, arguments);
  const lab = i => (cols[i] || [])[0] || '';
  const card = r => `<div class="nf91-rc"><div class="h">${r[0] == null || r[0] === '' ? '—' : r[0]}</div><dl>${r.slice(1).map((c, j) => `<div><dt>${lab(j + 1)}</dt><dd class="${(cols[j + 1] || [])[1] || ''}">${c == null || c === '' ? '—' : c}</dd></div>`).join('')}</dl></div>`;
  const tot = foot ? `<div class="nf91-rc tot"><div class="h">${foot[0] || 'Total'}</div><dl>${foot.slice(1).map((c, j) => c == null || c === '' ? '' : `<div><dt>${lab(j + 1)}</dt><dd>${c}</dd></div>`).join('')}</dl></div>` : '';
  return `<div class="nf91-rcs" data-nf86all="1">${rows.map(card).join('')}${tot}</div>`; };
  window.nf45T = nf45T; })();
/* "Reorder today" explains the same rule as Home and Stock */
try{ const hit = NF45_INFO.find(x => x.page === 'inventory' && x.re.test('Reorder today')); if(hit){ hit.build = () => { const L = srLevels(), rows = srRows().filter(r => r.risk === 'r');
  return {sub: `${rows.length} item${rows.length === 1 ? '' : 's'} with ${L.red} days of stock or less`,
    what: 'Items that run out within a week. Order them today so they arrive before the shelf is empty.',
    how: `Days left = what you have ÷ how much you sell a day. <b>Red at ${L.red} days or less</b>, yellow up to ${L.yellow} days, green above that. Same rule as Home.`,
    table: nf45T([['Item'], ['On hand', 'n'], ['Sells a day', 'n'], ['Days left', 'n'], ['Delivery takes', 'n'], ['Suggested order', 'n'], ['Supplier']],
      rows.map(r => [`<b>${escapeHtml(r.name)}</b>`, `${r.on} ${escapeHtml(r.unit || '')}`, r.rate ? srNum(r.rate) : '—', r.days == null ? '—' : `<b class="nf91-red">${srFmtDays(r.days)} days</b>`, r.lead + ' days', r.suggest ? `${r.suggest} ${escapeHtml(r.unit || '')}` : '—', escapeHtml(r.sup || 'Not set')])),
    empty: 'Nothing needs ordering today.', src: 'Suggested order covers about a month plus the delivery time.', pass: 'Show these items'}; }; } }catch(e){}
nf88PayLinkSend = function(){ }; window.nf88PayLinkSend = nf88PayLinkSend;
/* "Bring in old records" buttons anywhere now say "Import data" */
function nf91Rename(){ document.querySelectorAll('#view-app button, #view-app a').forEach(b => { if(b.children.length > 2) return; const t = b.textContent.trim(); if(/^(Bring in old records|Import from Excel or a list|Bring in records)$/.test(t)){ const w = [...b.childNodes].find(n => n.nodeType === 3 && n.textContent.trim()) || [...b.querySelectorAll('span,b')].find(n => n.textContent.trim() === t); if(w) w.textContent = 'Import data'; } }); }
setInterval(() => { try{ if(!document.hidden && !document.querySelector('#orderDetailModal:not(.hidden)')) nf91Rename(); }catch(e){} }, 2500);

/* ================= Weekly price list: clean picture sized to the items, one simple popup ================= */
nf48DrawList = async function(items, page, pages, last){
  const s = nf22Shop(), W = 1080, rowH = 96, top = 300, H = Math.max(1000, top + items.length * rowH + 60 + 230), cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d');
  const font = (w, px) => `${w} ${px}px "Plus Jakarta Sans", "Segoe UI", system-ui, sans-serif`, en = NF48L.lang === 'en';
  c.fillStyle = '#FFFFFF'; c.fillRect(0, 0, W, H);
  c.fillStyle = '#1F6B45'; c.fillRect(0, 0, W, 220);
  c.fillStyle = '#FFFFFF'; c.font = font(800, 56); c.fillText(s.name.slice(0, 30), 60, 100);
  const wk = new Date(nf48WeekStart() + 'T00:00:00').toLocaleDateString('en-PH', {month: 'long', day: 'numeric', year: 'numeric'});
  c.font = font(700, 32); c.fillStyle = '#FDE68A'; c.fillText((en ? 'Price list · week of ' : 'Presyo ngayong linggo · ') + wk, 60, 160);
  if(pages > 1){ c.font = font(700, 28); c.fillStyle = '#FFFFFF'; c.textAlign = 'right'; c.fillText(`${page + 1}/${pages}`, W - 60, 100); c.textAlign = 'left'; }
  c.font = font(800, 24); c.fillStyle = '#0B0F14'; c.fillText(en ? 'ITEM' : 'PRODUKTO', 60, top - 22); c.textAlign = 'right'; c.fillText(en ? 'PRICE' : 'PRESYO', W - 60, top - 22); c.textAlign = 'left';
  c.fillStyle = '#D0D5DD'; c.fillRect(40, top - 8, W - 80, 2);
  items.forEach((it, k) => { const y = top + k * rowH;
    if(k % 2 === 0){ c.fillStyle = '#F4F7F5'; c.fillRect(40, y, W - 80, rowH); }
    const was = last && last.p ? last.p[it.name] : undefined; let tag = '', col = '';
    if(was == null && last && last.p){ tag = en ? 'NEW' : 'BAGO'; col = '#1D4ED8'; }
    else if(was != null && Math.round(it.price) !== Math.round(was)){ const up = it.price > was; tag = (up ? '▲ ' : '▼ ') + nf22P(Math.abs(it.price - was)) + (en ? (up ? ' up' : ' down') : (up ? ' taas' : ' baba')); col = up ? '#B42318' : '#15803D'; }
    c.fillStyle = '#0B0F14'; c.font = font(700, 36); let name = it.name; while(c.measureText(name).width > 600 && name.length > 4) name = name.slice(0, -2); if(name !== it.name) name = name.trim() + '…'; c.fillText(name, 60, y + (tag ? 46 : 58));
    c.font = font(600, 24); c.fillStyle = '#344054'; c.fillText((en ? 'per ' : 'kada ') + (it.unit || 'pc'), 60, y + (tag ? 80 : 86));
    c.textAlign = 'right'; c.font = font(800, 42); c.fillStyle = '#0B0F14'; c.fillText(nf22P(it.price), W - 60, y + (tag ? 50 : 62));
    if(tag){ c.font = font(800, 24); c.fillStyle = col; c.fillText(tag, W - 60, y + 82); }
    c.textAlign = 'left'; });
  c.fillStyle = '#123F29'; c.fillRect(0, H - 220, W, 220);
  c.fillStyle = '#FFFFFF'; c.font = font(800, 36); c.fillText(en ? 'Order online:' : 'Mag-order online:', 60, H - 150);
  c.font = font(700, 30); c.fillStyle = '#FDE68A'; c.fillText(nf22Short(s.url('pricelist')).slice(0, 42), 60, H - 104);
  c.font = font(600, 26); c.fillStyle = '#FFFFFF'; c.fillText(((en ? 'Delivery: ' : 'Delivery sa ') + s.areas + (s.cod ? ' · COD ok' : '')).slice(0, 56), 60, H - 58);
  try{ if(typeof qrDataUrl === 'function'){ const q = await qrDataUrl(s.url('pricelist'), 6); if(q){ const im = await new Promise((r, j) => { const x = new Image(); x.onload = () => r(x); x.onerror = j; x.src = q; }); c.fillStyle = '#FFFFFF'; nf22Rr(c, W - 230, H - 205, 180, 180, 16); c.fill(); c.drawImage(im, W - 220, H - 195, 160, 160); } } }catch(e){}
  return cv; };
window.nf48DrawList = nf48DrawList;
nf48PriceList = async function(){
  nf45Pop('nf48List', 'This week\'s price list', `<div class="nf91-pl"><div class="pv"><div id="nf48LCv" class="nf48-lcv"><p class="nf45-sm">Making your price list…</p></div><div class="nf48-ldots" id="nf48LDots"></div></div>
    <div class="sd">
      <div class="st"><h4><span>1</span>Check the items and prices</h4><p class="nf91-plh">Prices come from Stock. Untick anything you don't want on the list.</p><div class="nf91-pli" id="nf91PlItems"></div></div>
      <div class="st"><h4><span>2</span>Language</h4><div class="nf48-lang"><button type="button" onclick="NF48L.lang='tl'; nf48ListPaint()">Taglish</button><button type="button" onclick="NF48L.lang='en'; nf48ListPaint()">English</button></div></div>
      <div class="st"><h4><span>3</span>Send it</h4><button type="button" class="btn btn-primary nf91-plv" onclick="nf48ListSend('viber')">${nf48Svg('vb', 18)}Send to your Viber group</button>
        <div class="nf91-pla"><button type="button" class="btn btn-outline" onclick="nf48ListSend('fb')">${nf48Svg('fb', 16)}Facebook</button><button type="button" class="btn btn-outline" onclick="nf48ListSend('save')">${nf48Svg('down', 16)}Save picture</button><button type="button" class="btn btn-outline" onclick="nf48ListSend('text')">${nf48Svg('copy', 16)}Copy text</button></div>
        <p class="nf45-sm" id="nf48LLast"></p></div>
    </div></div>`, '', {wide: true});
  nf48ListPaint(); };
window.nf48PriceList = nf48PriceList;
nf48ListPaint = async function(){
  if(typeof myBusiness !== 'undefined' && myBusiness && typeof priceChangesCache !== 'undefined' && priceChangesCache === null){ try{ const {data} = await sb.from('price_changes').select('*').order('created_at', {ascending: false}).limit(60); priceChangesCache = data || []; }catch(e){ priceChangesCache = []; } }
  const items = await nf48BuildList(), host = document.getElementById('nf48LCv'); if(!host) return;
  document.querySelectorAll('#nf48List .nf48-lang button').forEach((b, i) => b.classList.toggle('on', (i === 0) === (NF48L.lang === 'tl')));
  host.innerHTML = ''; if(!NF48L.pages.length) host.innerHTML = '<p class="nf45-sm">No items with a selling price yet. Add prices in Stock first.</p>'; else { const cv = NF48L.pages[NF48L.i]; cv.className = 'nf48-lcanvas'; host.appendChild(cv); }
  const dots = document.getElementById('nf48LDots'); if(dots) dots.innerHTML = NF48L.pages.length > 1 ? NF48L.pages.map((_, i) => `<button type="button" class="${i === NF48L.i ? 'on' : ''}" onclick="NF48L.i=${i}; nf48ListShow()" aria-label="Picture ${i + 1}"></button>`).join('') : '';
  const all = nf48Items().filter(i => i.price > 0), on = new Set(items.map(i => i.name)), last = nf48Get('pl-last', null);
  const ch = i => { const was = last && last.p ? last.p[i.name] : undefined; if(was == null) return last && last.p ? '<em class="nu">New</em>' : ''; if(Math.round(i.price) === Math.round(was)) return '<em class="same">Same</em>'; return i.price > was ? `<em class="up">▲ ${nf48P(i.price - was)}</em>` : `<em class="dn">▼ ${nf48P(was - i.price)}</em>`; };
  const box = document.getElementById('nf91PlItems'); if(box) box.innerHTML = `<div class="hd"><span></span><span>Item</span><span>Price</span><span>vs last list</span></div>` + all.map(i => `<label class="${on.has(i.name) ? '' : 'off'}"><input type="checkbox" ${on.has(i.name) ? 'checked' : ''} onchange="nf48ListToggle(this.value, this.checked)" value="${nf48E(i.name)}"><span class="n">${nf48E(i.name)}</span><span class="p">${nf48P(i.price)}<small>/${nf48E(i.unit || 'pc')}</small></span><span class="c">${ch(i)}</span></label>`).join('');
  const sent = typeof window.nf73PlSent === 'function' ? window.nf73PlSent() : null, ll = document.getElementById('nf48LLast');
  if(ll) ll.textContent = sent ? 'Last sent ' + new Date(sent.d + 'T00:00:00').toLocaleDateString('en-PH', {weekday: 'short', month: 'short', day: 'numeric'}) + '. ▲ red = price went up, ▼ green = went down.' : 'Not sent yet. Send it every Monday so buyers know your prices.'; };
window.nf48ListPaint = nf48ListPaint;

/* ================= Prices: the same fixed Before → After card for customers and suppliers ================= */
function nf91PriceCards(){ const pg = document.getElementById('page-profit'); if(!pg || !pg.classList.contains('active')) return;
  pg.querySelectorAll('.nf85-srow:not([data-nf91])').forEach(r => { const pr = r.querySelector('.pr'); if(!pr) return; const old = pr.querySelector('.old'), nw = pr.querySelector(':scope > b'), em = pr.querySelector('em'); if(!old || !nw) return;
    r.dataset.nf91 = 1; pr.dataset.nf90 = 1; const st = r.querySelector(':scope > .st'), ac = r.querySelector(':scope > .ac'), nm = r.querySelector(':scope > .nm');
    pr.innerHTML = `<div class="ov"><span class="bx"><small>Before</small><b class="old">${old.textContent}</b></span><i aria-hidden="true">→</i><span class="bx nw"><small>After</small><b>${nw.textContent}</b></span></div>`;
    if(st && nm) nm.appendChild(st); const ft = document.createElement('div'); ft.className = 'nf91-ft'; if(em) ft.appendChild(em); if(ac) ft.appendChild(ac); r.appendChild(ft); });
  pg.querySelectorAll('.nf76-inc:not([data-nf91])').forEach(r => { const pr = r.querySelector('.pr'), ov = pr && pr.querySelector('.ov'); if(!ov) return; r.dataset.nf91 = 1;
    ov.querySelectorAll(':scope > span').forEach((s, i) => s.classList.add('bx')); const sp = ov.querySelectorAll(':scope > span'); if(sp[1]) sp[1].classList.add('nw');
    const u = pr.querySelector('.u'); if(u && sp[1]) sp[1].appendChild(u);
    const pct = r.querySelector(':scope > .pct'); const ft = document.createElement('div'); ft.className = 'nf91-ft'; if(pct) ft.appendChild(pct); r.appendChild(ft); }); }
setInterval(() => { try{ if(!document.hidden) nf91PriceCards(); }catch(e){} }, 900); try{ NF45_AFTER.push(() => setTimeout(nf91PriceCards, 120)); }catch(e){}

/* ================= Settings: one page list, plain words ================= */
const NF91_SET_TXT = {
  'Who can see sales': 'Sales your staff can see',
  'Choose what your staff see on the Walk-in sales page. You, your General Manager and Finance always see everything.': 'Pick what your staff see on the Walk-in sales page. You, your manager and Finance always see everything.',
  'Everyone sees all shop sales': 'Staff see all sales',
  'Best when a few people share one counter or one cashier rings up for the team. Staff see the whole day of sales and its totals.': 'Good if your team shares one counter. Staff see every sale today and the totals.',
  'Each person sees only the sales they recorded': 'Staff see only their own sales',
  'Best when each cashier has their own drawer or shift. Staff see their own entries and their own totals.': 'Good if each cashier has their own drawer or shift. Staff see only what they entered.',
  'Different for some roles?': 'Different for some jobs?',
  'Either way, every sale keeps the name of the person who entered it. This choice only changes what staff see in Nifti. It does not change who served the customer, and it is not a sales quota.': 'Every sale still shows who entered it. This only changes what staff can see.',
  'Who sees what': 'What each job can open',
  "Pick the pages each role can open. A cashier doesn't need to see payroll.": "Pick the pages each job can open. For example, a cashier doesn't need Payroll.",
  'Choose pages for each role': 'Choose pages for each job',
  'Page guides': 'Page tips', 'One-minute guides at the top of each page.': 'A short tip at the top of each page.',
  'Setup coach': 'Setup help', 'Step-by-step help to set up your shop.': 'Step-by-step help when you start.',
  'Pages in your menu': 'Pages in your menu',
  'Turn on only what you use. Nothing is deleted; switch a page back on any time.': 'Switch on the pages you use. Switching a page off only hides it. Nothing is deleted.'
};
function nf91SettingsTidy(){ const pg = document.getElementById('page-settings'); if(!pg || !pg.classList.contains('active')) return;
  if(pg.dataset.nf86all !== '1') pg.dataset.nf86all = '1'; pg.querySelectorAll(':scope > .nf86-cut').forEach(e => e.classList.remove('nf86-cut')); pg.querySelectorAll(':scope > .nf86-seeall').forEach(e => e.remove());
  ['nf47Pages', 'nf82SetCard'].forEach(id => { const e = document.getElementById(id); if(e && e.style.display !== 'none') e.style.setProperty('display', 'none', 'important'); });
  const pc = document.getElementById('nf90Pages'), ss = pg.querySelector('.nf18-ss'); if(pc && ss && ss.nextElementSibling !== pc && pc.previousElementSibling !== ss){ ss.after(pc); }
  const w = document.createTreeWalker(pg, NodeFilter.SHOW_TEXT); let n; const hits = [];
  while((n = w.nextNode())){ const t = n.textContent.trim(); if(NF91_SET_TXT[t] && NF91_SET_TXT[t] !== t) hits.push([n, NF91_SET_TXT[t]]); }
  hits.forEach(([node, v]) => { node.textContent = node.textContent.replace(node.textContent.trim(), v); }); }
setInterval(() => { try{ nf91SettingsTidy(); }catch(e){} }, 800);

/* ================= Books popups: no account numbers, no repeated "Balance", clear money in/out, hover rows ================= */
function nf91BooksTidy(){ const pops = [...document.querySelectorAll('#nf90Bs, #nf90Gl, #page-ledger.active, #page-books.active, #page-money.active, .sl-modal, .nf45-pop')].filter(e => (e.offsetParent || getComputedStyle(e).position === 'fixed') && !e.closest('#orderDetailModal') && /Balance|Money in|MONEY IN|\d{4} · /.test(e.textContent)); if(!pops.length) return;
  pops.forEach(root => { const sig = root.innerHTML.length; if(root.dataset.nf91s == sig) return; const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); let n; const fix = [];
    while((n = w.nextNode())){ const t = n.textContent; let v = t;
      if(/^\s*\d{4} · /.test(v)) v = v.replace(/^(\s*)\d{4} · /, '$1');
      v = v.replace(/Customers owe you \(what customers owe you\)/, 'Customers owe you').replace(/You owe suppliers \(what you owe suppliers\)/, 'You owe suppliers').replace(/Staff advances \(vale\)/, 'Staff advances').replace(/Staff advance \(vale\)/, 'Staff advance');
      if(v.trim() === 'Balance' && n.parentElement && n.parentElement.closest('td') && n.parentElement.tagName !== 'TD') v = '';
      if(v !== t) fix.push([n, v]); }
    fix.forEach(([node, v]) => { if(v === '' && node.parentElement && node.parentElement.childNodes.length === 1) node.parentElement.remove(); else node.textContent = v; });
    root.querySelectorAll('table').forEach(tb => { if(tb.dataset.nf91) return; const h = tb.querySelector('thead') ? tb.querySelector('thead').textContent : ''; if(!/money\s*in/i.test(h)) return; tb.dataset.nf91 = 1; tb.classList.add('nf91-led');
      [...tb.querySelectorAll('thead th')].forEach(th => { const t = th.textContent.trim().toLowerCase(); if(/money\s*in/.test(t)) th.classList.add('in'); else if(/money\s*out/.test(t)) th.classList.add('out'); else if(/balance/.test(t)) th.classList.add('bal'); }); });
    root.querySelectorAll('p, small, div').forEach(p => { if(p.children.length === 0 && /^Tap a line to see where it came from/.test(p.textContent.trim()) && !p.classList.contains('nf91-fn')) p.classList.add('nf91-fn'); }); root.dataset.nf91s = root.innerHTML.length; }); }
setInterval(() => { try{ if(!document.hidden) nf91BooksTidy(); }catch(e){} }, 1200);
/* Money overview: "Coming in" / "Going out" lists get column headers */
function nf91NextHeads(){ document.querySelectorAll('#page-money .nf77-ng').forEach(g => { if(g.querySelector('.nf91-nh')) return; const gh = g.querySelector('.gh'); if(!gh) return; const out = g.classList.contains('out');
  gh.insertAdjacentHTML('afterend', `<div class="nf91-nh"><span>${out ? 'What you pay' : 'What'}</span><span>${out ? 'To' : 'From'}</span><span>When</span><span>Status</span><span class="a">Amount</span></div>`); }); }
setInterval(() => { try{ if(document.querySelector('#page-money.active')) nf91NextHeads(); }catch(e){} }, 800);

/* ================= Order popup (option 3): the work on the left, the order's journey on the right ================= */
const NF91T = {open: {}};
const NF92_MS = ['Ordered', 'Confirmed', 'Sent out', 'Delivered', 'Billed', 'Paid'];
function nf91Hist(o){ const rx = [/order (placed|created|sent|received)|new order|placed an order|sent (a|the) (po|purchase order)|created/i, /confirm|accept|preparing|packing|ready/i, /ship|out for delivery|on the way|dispatch|driver|loaded|pick(ed)? ?up/i, /deliver|arrived|received the goods|proof of delivery/i, /invoice|bill(ed)?\b|statement/i, /paid|payment|gcash|check|cheque|deposit|bank|cash|balance/i];
  let last = 0; return (o.history || []).map((h, i) => { const t = String(h.action || ''); let s = -1; for(let k = 5; k >= 0; k--){ if(rx[k].test(t)){ s = k; break; } } if(/cancel/i.test(t)) s = last; if(s < 0) s = last; last = Math.max(last, s); return {h, s, i}; }); }
function nf91DayLbl(d){ try{ return nffDay(d); }catch(e){ return String(d || ''); } }
function nf91TlHtml(o, sell){
  const step = nffStepOf(o, sell), hist = nf91Hist(o), cancelled = step === -1;
  const pays = (o.invoice && o.invoice.payments || []).filter(p => Number(p.amount) > 0);
  let paid = 0, total = 0; try{ total = poTotal(o); paid = Math.max(0, total - computeInvoicePayments(o).balance); }catch(e){}
  const stepDate = k => { const x = hist.filter(e => e.s === k).pop(); return x ? x.h.date : (k === 0 ? o.createdDate : null); };
  const rows = NF92_MS.map((name, k) => { const done = !cancelled && k <= step, now = !cancelled && k === step + 1, ev = hist.filter(e => e.s === k);
    const d = stepDate(k), open = NF91T.open[o.id + ':' + k] != null ? NF91T.open[o.id + ':' + k] : (k === step && step >= 0);
    let extra = '';
    if(k === 4 && o.invoice){ extra = `<div class="tl-pay"><div class="bar"><i style="width:${total ? Math.min(100, Math.round(paid / total * 100)) : 0}%"></i></div><span>Paid <b>${nf90P(paid)}</b> of ${nf90P(total)}${total - paid > 0.5 ? ` · <b class="lf">${nf90P(total - paid)} still owed</b>` : ' · fully paid'}</span></div>`; }
    if(k === 5 && pays.length){ extra = `<ul class="tl-pays">${pays.map(p => { const st = p.checkStatus === 'bounced' || p.confirmStatus === 'rejected' ? ['Bounced', 'r'] : p.confirmStatus === 'confirmed' || p.checkStatus === 'cleared' ? ['Received', 'g'] : ['To confirm', 'y'];
      return `<li><span>${nf90E(String(p.method || 'Payment').replace(/_/g, ' '))}${p.date ? ' · ' + nf90E(nf91DayLbl(p.date)) : ''}</span><b>${nf90P(p.amount)}</b><em class="${st[1]}">${st[0]}</em></li>`; }).join('')}</ul>`; }
    const det = ev.length ? `<ul class="tl-ev">${ev.slice().reverse().map(e => `<li><span class="when">${nf90E(nf91DayLbl(e.h.date))}${e.h.time ? ' · ' + nf90E(e.h.time) : ''}</span><span class="what">${nf90E(String(e.h.action || '').replace(/^[^\w₱]+/, ''))}</span>${e.h.actor ? `<span class="by">${e.h.actor === 'supplier' ? (sell ? 'You' : nf90E(o.supplierName || 'Supplier')) : e.h.actor === 'buyer' ? (sell ? nf90E(o.buyerName || 'Customer') : 'You') : nf90E(e.h.actor)}</span>` : ''}</li>`).join('')}</ul>` : '';
    const canOpen = !!(det || extra);
    return `<li class="tl-s ${done ? 'd' : now ? 'n' : 'w'}"><span class="dot" aria-hidden="true">${done ? '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>' : k + 1}</span>
      <div class="tx"><button type="button" class="tl-h" ${canOpen ? `onclick="nf91TlToggle('${o.id}', ${k})" aria-expanded="${open}"` : 'disabled'}><b>${nf90E(name)}</b><small>${now ? 'In progress' : done ? (d ? nf90E(nf91DayLbl(d)) : 'Done') : 'Not yet'}</small>${canOpen ? `<i class="cv${open ? ' up' : ''}" aria-hidden="true">›</i>` : ''}</button>
      ${extra && (open || k === 4) ? extra : ''}${open ? det : ''}</div></li>`; }).join('');
  return `<div class="nf91-tlh"><b>Order journey</b><span>${cancelled ? 'Cancelled' : step === 5 ? 'All done' : (step + 1) + ' of 6 done'}</span></div>
    ${cancelled ? `<div class="nf91-tlx">This order was cancelled${hist.length ? ' on ' + nf90E(nf91DayLbl(hist[hist.length - 1].h.date)) : ''}.</div>` : ''}
    <ol class="nf91-tl">${rows}</ol>
    ${o._undoSnapshot ? `<button type="button" class="nf91-tlb" onclick="nf89PoUndo()">↩ Undo the last step${o._undoLabel ? ': ' + nf90E(o._undoLabel) : ''}</button>` : ''}
    <p class="nf91-tln">Tap a step to see what happened, when, and who did it.</p>`; }
function nf91TlToggle(id, k){ const key = id + ':' + k, o = getPO(id); if(!o) return; const cur = NF91T.open[key] != null ? NF91T.open[key] : (nffStepOf(o, NFF.sell) === k); NF91T.open[key] = !cur; nf91TlPaint(true); }
function nf91TlPaint(force){ const m = document.getElementById('orderDetailModal'); if(!m || m.classList.contains('hidden')) return; const sh = m.querySelector('.nff'); if(!sh) return; const o = getPO(NFF.id); if(!o) return;
  let split = sh.querySelector('.nf91-split'); const body = sh.querySelector('#nffBody');
  if(!split && body){ split = document.createElement('div'); split.className = 'nf91-split'; body.before(split); split.appendChild(body); const a = document.createElement('aside'); a.className = 'nf91-tlp'; a.setAttribute('aria-label', 'Order journey'); split.appendChild(a); sh.classList.add('nf91-on'); force = true; }
  const a = split && split.querySelector('.nf91-tlp'); if(!a) return; const k = nffKey(o) + '|' + JSON.stringify(NF91T.open) + '|' + (o._undoSnapshot ? 1 : 0) + '|' + (o.history || []).length;
  if(force || a.dataset.k !== k){ a.dataset.k = k; a.innerHTML = nf91TlHtml(o, NFF.sell); }
  const u = sh.querySelector('.nff-top .nf89-undo'); if(u) u.style.display = 'none';
  const st = nffStepOf(o, NFF.sell), segs = sh.querySelectorAll('.nff-segs i'); segs.forEach((g, i) => { const c = st < 0 ? 'x' : i <= st ? 'd' : i === st + 1 ? 'n' : ''; if(g.className !== c) g.className = c; });
  const pl = sh.querySelector('.nff-pl > span'); if(pl && st >= 0){ const t = st === 5 ? '<b>Paid</b> · all done' : `<b>${NF92_MS[st]}</b> · next: ${NF92_MS[st + 1].toLowerCase()}`; if(pl.innerHTML !== t) pl.innerHTML = t; } }
(function(){ const b = nffRender; nffRender = function(){ const r = b.apply(this, arguments); try{ nf91TlPaint(true); }catch(e){ console.warn('timeline', e); } return r; }; window.nffRender = nffRender; })();
setInterval(() => { try{ nf91TlPaint(); }catch(e){} }, 900);
