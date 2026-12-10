/* ================= Round 112 ================= */
const nf112E = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const nf112P = n => (Number(n) < -0.5 ? '−' : '') + '₱' + Math.round(Math.abs(Number(n) || 0)).toLocaleString('en-PH');
const nf112Ic = (p, s) => `<svg viewBox="0 0 24 24" width="${s || 20}" height="${s || 20}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const nf112Real = () => typeof myBusiness !== 'undefined' && !!myBusiness && typeof sb !== 'undefined' && !!sb && !(typeof nfIsDemo === 'function' && nfIsDemo());

/* ---------- 1. Cash register: connect once, then it syncs by itself (server, every 15 minutes, app closed or not) ----------
   Loyverse: paste an access token once; the server reads new receipts every 15 minutes.
   Any register that saves to a Google Sheet: link the sheet once; the server reads it every 15 minutes.
   Other registers: bring in a file whenever you like; a week or a month at a time is fine (nothing is ever added twice). */
try{ NF110_BRANDS.splice(0, NF110_BRANDS.length,
  ['loyverse', 'Loyverse', 'L'], ['utak', 'UTAK', 'U'], ['storehub', 'StoreHub', 'S'], ['mosaic', 'Mosaic', 'M'], ['peddlr', 'Peddlr', 'P'],
  ['square', 'Square', '□'], ['shopify', 'Shopify POS', 'S'], ['ichef', 'iChef', 'i'], ['other', 'Another register', '+'], ['paper', 'No register', '✎']); }catch(e){}
try{ Object.assign(NF110_GUIDE, {
  mosaic: {steps: ['Open Mosaic Back Office on your computer.', 'Go to Reports, then Sales by item.', 'Pick the days, then tap Export to Excel.']},
  peddlr: {steps: ['Open Peddlr on your phone.', 'Go to Reports, then Sales.', 'Pick the days, then tap Download or Share.']},
  shopify: {link: ['Open Shopify Admin', 'https://admin.shopify.com/'], steps: ['Open Shopify Admin on your phone or computer.', 'Go to Analytics, then Reports, then Sales by product.', 'Pick the days, then tap Export.']},
  ichef: {steps: ['Open iChef Back Office on your computer.', 'Go to Reports, then Item sales.', 'Pick the days, then tap Export.']},
  other: {steps: ["Open your register's reports.", 'Find the button that says Export, Download or Excel.', 'Pick the days and save the file.']}
}); }catch(e){}
const NF112_AUTO = {loyverse: true};

// the sample file never counts as "connected"
try{ const _samp = nf108Sample; nf108Sample = function(){ NF108R.brand = 'sample'; return _samp.apply(this, arguments); }; window.nf108Sample = nf108Sample; }catch(e){}
try{ const _imp4 = nf108Import; nf108Import = async function(){ const sample = /^Sample/.test(NF108R.file || ''), S0 = nf109RegGet(); const r = await _imp4.apply(this, arguments);
  if(sample){ try{ if(S0.brand) nf109RegSet(S0); else localStorage.removeItem(NF109R_KEY()); }catch(e){} document.querySelectorAll('.nf109-regbar').forEach(b => b.dataset.sig = ''); try{ nf109RegBar(); }catch(e){} }
  // a Google Sheet that was just checked becomes a server link, so it keeps syncing with the app closed
  try{ const S = nf109RegGet(); if(S.sheet && nf112Real()) await nf112SaveLink('gsheet', {sheet_url: S.sheet, col_map: {head: (NF108R.head || []).join('|'), map: NF108R.map}, brand: S.brand || 'gsheet'}); }catch(e){ console.warn('nf112 link', e); }
  return r; }; window.nf108Import = nf108Import; }catch(e){}

const NF112L = {at: 0, links: []};
async function nf112Links(force){ if(!nf112Real()) return NF112L.links; if(!force && Date.now() - NF112L.at < 30000) return NF112L.links;
  try{ const {data} = await sb.from('register_links').select('id,kind,brand,sheet_url,enabled,last_sync_at,last_status,last_new,last_error,sync_state').eq('business_id', myBusiness.id); NF112L.links = data || []; NF112L.at = Date.now(); }catch(e){}
  return NF112L.links; }
async function nf112SaveLink(kind, fields){
  const row = Object.assign({business_id: myBusiness.id, kind, enabled: true}, fields);
  const {data, error} = await sb.from('register_links').upsert(row, {onConflict: 'business_id,kind'}).select('id').single(); if(error) throw error;
  nf109RegSet({auto: true}); NF112L.at = 0; return data.id; }
async function nf112SyncNow(id){ if(!nf112Real()){ showToast('In the sample, sales are already in.', 'success'); return; }
  try{ await sb.rpc('register_sync_now', {p_link: id}); showToast('Checking now. New sales show up in a few seconds.', 'success'); setTimeout(async () => { await nf112Links(true); nf112Bar(); try{ await bkLoad?.(true); renderSalesPage?.(); }catch(e){} }, 8000); }catch(e){ showToast("Couldn't start the check: " + (e.message || e), 'error'); } }
window.nf112SyncNow = nf112SyncNow;

// Loyverse: connect once with an access token
function nf112LvBody(){
  return { t: 'Connect Loyverse once', b: `<div class="nf110-reg">
    <div class="nf111-how"><b>Connect once. Sales come in by themselves.</b>
      <div class="hw"><span>${nf112Ic('<path d="M21 12a9 9 0 0 1-15.5 6.3L3 16"/><path d="M3 12a9 9 0 0 1 15.5-6.3L21 8"/><path d="M21 3v5h-5M3 21v-5h5"/>', 22)}</span><p>Every 15 minutes, day and night, Nifti reads your new Loyverse receipts. <b>Even when Nifti is closed.</b></p></div>
      <div class="hw"><span>${nf112Ic('<rect x="3" y="11" width="18" height="10" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>', 22)}</span><p>Nifti can only <b>read</b> your sales. It can't change anything in Loyverse. You can switch it off any time.</p></div></div>
    <b class="q">Get your key from Loyverse (2 minutes)</b>
    <ol class="nf111-st">
      <li><span class="n">1</span><span>Open <b>Loyverse Back Office</b> on your phone or computer.</span></li>
      <li><span class="n">2</span><span>Go to <b>Settings</b>, then <b>Access tokens</b>.</span></li>
      <li><span class="n">3</span><span>Tap <b>+ Add access token</b>, name it <b>Nifti</b>, then tap <b>Save</b>.</span></li>
      <li><span class="n">4</span><span>Tap <b>Copy</b> and paste it below.</span></li></ol>
    <a class="nf110-ext" href="https://r.loyverse.com/" target="_blank" rel="noopener">Open Loyverse Back Office ↗</a>
    <div class="nf111-gl"><input id="nf112LvT" type="password" autocomplete="off" placeholder="Paste the Loyverse access token"><button type="button" class="nf82-btn p" onclick="nf112LvConnect()">Connect</button></div>
    <p class="nf111-sm">The key is stored locked on the server. Nobody, including you, can see it again in Nifti.</p>
    <button type="button" class="lk" onclick="NF110R.view='get'; nf108Pop()">Rather bring in a file? ›</button></div>` };
}
async function nf112LvConnect(){
  const inp = document.getElementById('nf112LvT'), tok = (inp && inp.value || '').trim(); if(tok.length < 10) return showToast('Paste the whole access token from Loyverse.', 'warn');
  if(!nf112Real()){ nf109RegSet({brand: 'loyverse', auto: true, last: {at: new Date().toISOString(), n: 0, day: APP_TODAY}}); nf112Done('Loyverse', 'In the sample nothing is sent. With your real account, sales start coming in within 15 minutes.'); return; }
  const btn = document.querySelector('#nf108Reg .nf111-gl .nf82-btn'); if(btn){ btn.disabled = true; btn.textContent = 'Connecting…'; }
  try{ const id = await nf112SaveLink('loyverse', {brand: 'loyverse'}); const {error} = await sb.rpc('register_save_token', {p_link: id, p_token: tok}); if(error) throw error;
    if(inp) inp.value = ''; nf109RegSet({brand: 'loyverse', auto: true}); await sb.rpc('register_sync_now', {p_link: id});
    for(let i = 0; i < 10; i++){ await new Promise(r => setTimeout(r, 2500)); const ls = await nf112Links(true), l = ls.find(x => x.id === id); if(l && l.last_status && l.last_status !== 'syncing'){
      if(l.last_status === 'error') throw new Error(l.last_error || 'Loyverse did not answer.');
      nf112Done('Loyverse', `${l.last_new ? l.last_new + ' sale' + (l.last_new === 1 ? '' : 's') + ' from the last 7 days are in. ' : ''}From now on new receipts come in every 15 minutes.`); try{ await bkLoad?.(true); renderSalesPage?.(); }catch(e){} return; } }
    nf112Done('Loyverse', 'Connected. The first sales show up within 15 minutes.');
  }catch(e){ showToast((e && e.message) || "Couldn't connect.", 'error'); if(btn){ btn.disabled = false; btn.textContent = 'Connect'; } }
}
window.nf112LvConnect = nf112LvConnect;
function nf112Done(name, line){ nf98Pop('nf108Reg', `${name} connected`, `<div class="nf110-reg"><div class="nf110-ok big">${nf112Ic('<path d="M20 6 9 17l-5-5"/>', 34)}<b>You're all set.</b><span>${nf112E(line)}</span></div>
  <div class="nf110-next"><b>What you do from now on</b><ol><li>Nothing. Keep selling with ${nf112E(name)} like you do now.</li><li>Sales appear in Walk-in sales, stock and profit by themselves.</li><li>The bar at the top of Walk-in sales shows the last check.</li></ol></div>
  <div class="nf110-two"><button type="button" class="nf82-btn p" onclick="slClose('nf108Reg'); nf112Bar()">Got it</button></div></div>`, '', {}); }

// setup screens: auto badge on tiles, Loyverse recommends connecting once, file registers say "a week at a time is fine"
try{ const _rb2 = nf110RegBody; nf110RegBody = function(){
  if(NF110R.view === 'lvauto') return nf112LvBody();
  const v = _rb2.apply(this, arguments);
  if(NF110R.view === 'brand'){ v.b = v.b.replace(/(<button type="button" onclick="nf110Pick\('loyverse'\)">)/, '$1<em class="nf112-auto">Auto</em>').replace('<b>My sales are in a Google Sheet</b>', '<b>My sales are in a Google Sheet</b><em class="nf112-auto in">Auto</em>')
      .replace('<b class="q">Which one do you use?</b>', '<b class="q">Which one do you use?</b><p class="nf112-note"><em class="nf112-auto in">Auto</em> = connect once, sales come in by themselves.</p>'); }
  if(NF110R.view === 'get' && NF108R.brand === 'loyverse') v.b = v.b.replace('<div class="nf110-reg">', `<div class="nf110-reg"><button type="button" class="nf112-rec" onclick="NF110R.view='lvauto'; nf108Pop()"><span>${nf112Ic('<path d="M13 2 3 14h9l-1 8 10-12h-9z"/>', 24)}</span><div><b>Connect once, never upload again</b><small>Recommended. Sales come in every 15 minutes by themselves.</small></div><i>›</i></button><p class="nf112-or">or bring in a file:</p>`);
  else if(NF110R.view === 'get') v.b = v.b.replace('<label class="nf110-big">', `<p class="nf112-wk">${nf112Ic('<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>', 18)}<span><b>No need to do this every day.</b> Save a week or a month in one file. Nifti fills in every day and never adds a sale twice.</span></p><label class="nf110-big">`);
  return v; }; window.nf110RegBody = nf110RegBody; }catch(e){ console.warn('nf112 reg', e); }
// the browser no longer checks the sheet itself for real accounts: the server does it every 15 minutes
try{ const _as = nf109AutoSync; nf109AutoSync = function(){ if(nf112Real()) return; return _as.apply(this, arguments); }; window.nf109AutoSync = nf109AutoSync; }catch(e){}

// the bar on Walk-in sales tells the truth about automatic syncing
async function nf112Bar(){
  const bar = document.querySelector('#page-sales.active .nf109-regbar'); if(!bar) return; const S = nf109RegGet(); if(!S.auto) return;
  const ls = await nf112Links(), l = ls.find(x => x.enabled) || null, sm = bar.querySelector('.tx small'), st = bar.querySelector('.st'), bt = bar.querySelector('.bt'); if(!sm) return;
  const when = d => d ? new Date(d).toLocaleString('en-PH', {month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit'}) : '';
  let t = 'Syncs by itself every 15 minutes', cls = 'g', lab = 'Auto sync on';
  if(l){ if(l.last_status === 'error'){ t = l.last_error || 'The last check did not work.'; cls = 'w'; lab = 'Needs a fix'; } else if(l.last_sync_at) { const ss = l.sync_state || {}; t = `Syncs by itself every 15 minutes · last check ${when(l.last_sync_at)}${l.last_new ? ' · ' + l.last_new + ' new' : ''}${ss.held ? ' · ' + ss.held + ' from today added in 15 min (in case you are still typing)' : ''}${ss.skipped ? ' · ' + ss.skipped + ' line' + (ss.skipped === 1 ? '' : 's') + ' left out (no price, Qty 0 or a future date)' : ''}`; } }
  if(sm.textContent !== t) sm.textContent = t; if(st){ st.className = 'st ' + cls; st.textContent = lab; }
  const b = bar.querySelector('.tx b'); if(b && !/automatic/.test(b.textContent)) b.textContent = b.textContent.replace(/ connected.*$/, '') + ' · automatic';
  if(bt && l && !bt.querySelector('.nf112-sn')){ bt.innerHTML = `<button type="button" class="nf82-btn s nf112-sn" onclick="nf112SyncNow('${l.id}')">Check now</button>${l.last_status === 'error' ? `<button type="button" class="nf82-btn p" onclick="NF108R.brand='${nf112E(l.brand || (l.kind === 'loyverse' ? 'loyverse' : 'other'))}'; NF110R.view='${l.kind === 'loyverse' ? 'lvauto' : 'sheet'}'; NF108R.step=1; nf108Pop()">Fix</button>` : ''}<button type="button" class="nf82-btn s" onclick="nf109RegSettings()">Settings</button>`; }
}
setInterval(() => { try{ nf112Bar(); }catch(e){} }, 1500);
// turning it off also stops the server
try{ const _off = nf109RegOff; nf109RegOff = async function(){ if(nf112Real()){ try{ await sb.from('register_links').update({enabled: false}).eq('business_id', myBusiness.id); NF112L.at = 0; }catch(e){} } return _off.apply(this, arguments); }; window.nf109RegOff = nf109RegOff; }catch(e){}

/* ---------- 2. Payments: customer and supplier cards start at the same height and are the same size ---------- */
function nf112PayAlign(){ const pg = document.querySelector('#page-collections.active'); if(!pg) return;
  const c = pg.querySelector('.nf-half-supplier .nf85-pc'), s = pg.querySelector('.nf-half-buyer .nf110-bills .nf85-pc'), box = pg.querySelector('.nf-half-buyer .nf110-bills'); if(!c || !s || !box) return;
  const ca = c.getBoundingClientRect(), sa = s.getBoundingClientRect(); if(Math.abs(ca.left - sa.left) > 200 && Math.abs(ca.top - sa.top) > 300) return; // stacked on a phone
  const cur = parseFloat(box.style.paddingTop) || parseFloat(getComputedStyle(box).paddingTop) || 0, d = Math.round(ca.top - sa.top);
  if(Math.abs(d) > 1 && Math.abs(d) < 80) box.style.paddingTop = Math.max(0, cur + d) + 'px';
  const dw = Math.round((sa.width - ca.width) / 2); if(Math.abs(dw) >= 1 && Math.abs(dw) < 20){ const pl = parseFloat(getComputedStyle(box).paddingLeft) || 0; box.style.paddingLeft = box.style.paddingRight = (pl + dw) + 'px'; } }
try{ const _pf = nf111PayFinish; nf111PayFinish = function(){ const r = _pf.apply(this, arguments); try{ nf112PayAlign(); }catch(e){} return r; }; window.nf111PayFinish = nf111PayFinish; }catch(e){}
setInterval(() => { try{ nf112PayAlign(); }catch(e){} }, 1000);

/* ---------- 3. Popups open fully formed: no content jumping in after they appear ----------
   Several helpers finish a popup a moment after it opens (timeline, sections, buttons). The popup now stays invisible until
   its content stops changing (quiet for 60 ms, at most 350 ms), then fades in. */
const NF112S = new WeakMap();
function nf112Settle(el){ if(!el || NF112S.has(el)) return; el.classList.add('nf112-hold'); let t0 = performance.now(), last = t0, done = false;
  const mo = new MutationObserver(() => { last = performance.now(); }); mo.observe(el, {subtree: true, childList: true, attributes: true, characterData: true});
  const tick = () => { if(done) return; const now = performance.now(); if(now - last > 90 || now - t0 > 400){ done = true; mo.disconnect(); el.classList.remove('nf112-hold'); el.classList.add('nf112-show'); setTimeout(() => { el.classList.remove('nf112-show'); NF112S.delete(el); }, 260); } else requestAnimationFrame(tick); };
  NF112S.set(el, 1); requestAnimationFrame(tick); }
(function(){ const watch = new MutationObserver(ms => { ms.forEach(m => {
    if(m.type === 'attributes' && m.target.id === 'orderDetailModal'){ const vis = m.target.getClientRects().length > 0 && getComputedStyle(m.target).display !== 'none'; if(vis && !m.target._nf112v) nf112Settle(m.target); m.target._nf112v = vis; }
    if(m.type === 'childList') m.addedNodes.forEach(n => { if(n.nodeType === 1 && (n.matches('.share-modal-backdrop, .sl-modal, .sl-ov') )) nf112Settle(n.querySelector('.sl-sheet, .share-modal') || n); }); }); });
  const start = () => { watch.observe(document.body, {childList: true}); const om = document.getElementById('orderDetailModal'); if(om) watch.observe(om, {attributes: true, attributeFilter: ['class', 'style', 'hidden']}); };
  if(document.body) start(); else document.addEventListener('DOMContentLoaded', start); })();

/* ---------- 4. Prices: the picked date written out in words beside its label ---------- */
function nf112PcDates(){ document.querySelectorAll('#page-profit .nf86-when .fld').forEach(f => { const lab = f.querySelector(':scope > label'), inp = f.querySelector('input[type=date]'); if(!lab || !inp) return;
  let w = lab.querySelector('.nf112-dw'); if(!w){ w = document.createElement('span'); w.className = 'nf112-dw'; lab.appendChild(w); inp.addEventListener('input', nf112PcDates); inp.addEventListener('change', nf112PcDates); }
  const v = inp.value, t = v ? new Date(v + 'T00:00:00').toLocaleDateString('en-US', {weekday: 'short', month: 'long', day: 'numeric', year: 'numeric'}) : ''; if(w.textContent !== t) w.textContent = t; }); }
try{ const _pw2 = nf75PcWhen; nf75PcWhen = function(){ const r = _pw2.apply(this, arguments); try{ nf112PcDates(); }catch(e){} return r; }; window.nf75PcWhen = nf75PcWhen; }catch(e){}
try{ NF45_AFTER.push(nf112PcDates); }catch(e){}
setInterval(() => { try{ if(document.querySelector('#page-profit.active')) nf112PcDates(); }catch(e){} }, 1200);

/* ---------- 5. Landing · See it in action: bigger, harder-hitting benefits on the left ---------- */
const NF112_HOOK = ["Never say “ubos na” to a customer again.", 'Get paid faster. Stop chasing utang.', 'Every stop done. Every peso back.', 'Reorder from any supplier in one tap.', 'Take orders even while you sleep.', 'Know your real profit. No accountant needed.'];
function nf112Hooks(){ document.querySelectorAll('#mkShow.nf110-show .nf20-stabs button').forEach((b, i) => { const m = b.querySelector('.m'); if(m && NF112_HOOK[i] && !m.dataset.nf112){ m.dataset.nf112 = '1'; m.textContent = NF112_HOOK[i]; } }); }
try{ setTimeout(nf112Hooks, 700); setTimeout(nf112Hooks, 2200); document.addEventListener('DOMContentLoaded', () => setTimeout(nf112Hooks, 300)); }catch(e){}

/* ---------- 6. Have & Owe title and subtitle set at the source (stops other renamers fighting over them) ---------- */
try{ const T = 'What You Have & Owe', SUB = 'Your cash, what customers owe you and your stock, against everything you still have to pay.';
  if(typeof NF43_TITLE !== 'undefined') NF43_TITLE.ledger = T; if(typeof NF43_SUB !== 'undefined') NF43_SUB.ledger = SUB; if(typeof PAGE_DISPLAY_NAMES !== 'undefined') PAGE_DISPLAY_NAMES.ledger = T; }catch(e){}
