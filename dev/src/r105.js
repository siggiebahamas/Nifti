/* ================= Round 105 ================= */
const nf105E = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const nf105P = n => '₱' + Math.round(Math.abs(Number(n) || 0)).toLocaleString('en-PH');

/* ---------- 1. Pay QR: money goes straight to the owner's own GCash / Maya / bank QR. Nifti never holds it. ---------- */
const NF105 = {acct: 0, card: null, demoQr: null};
const NF105_TYPE = {gcash: 'GCash', maya: 'Maya', bank: 'Bank', other: 'QR'};
function nf105Shop(){ try{ return (myBusiness && myBusiness.name) || nf98gShopName() || 'Your shop'; }catch(e){ return 'Your shop'; } }
function nf105Accts(){ let a = []; try{ a = (getMyPaymentAccounts() || []).filter(x => x && x.qr); }catch(e){} return a; }
async function nf105DemoAcct(){
  if(!NF105.demoQr){ try{ NF105.demoQr = await qrDataUrl('SAMPLE ONLY - this is where your own GCash or bank QR goes', 8); }catch(e){ NF105.demoQr = ''; } }
  return {id: 'demo', type: 'gcash', accountName: 'Dela Cruz Pet Supplies', accountNumber: '0917 123 4567', qr: NF105.demoQr, sample: true};
}
function nf105Img(src){ return new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; }); }
function nf105Round(c, x, y, w, h, r){ c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
// one shareable picture: shop, "Scan to pay", the owner's own QR, account details, and the amount
async function nf105Card(a, amount, who){
  const W = 720, H = 1040, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d');
  c.fillStyle = '#FFFFFF'; c.fillRect(0, 0, W, H);
  c.fillStyle = '#1F6B45'; nf105Round(c, 0, 0, W, 170, 0); c.fill();
  c.fillStyle = '#FFFFFF'; c.textAlign = 'center'; c.font = '800 40px Inter, system-ui, sans-serif'; c.fillText(nf105Shop().slice(0, 30), W / 2, 76);
  c.font = '600 28px Inter, system-ui, sans-serif'; c.fillStyle = '#DCFCE7'; c.fillText(`Scan to pay with ${NF105_TYPE[a.type] === 'Bank' ? 'any bank app or GCash' : 'GCash, Maya or any bank app'}`, W / 2, 124);
  c.fillStyle = '#F4F7F5'; nf105Round(c, 90, 200, 540, 540, 28); c.fill();
  try{ const im = await nf105Img(a.qr); const s = 480, r = Math.min(s / im.width, s / im.height), w = im.width * r, h = im.height * r; c.drawImage(im, (W - w) / 2, 230 + (s - h) / 2, w, h); }catch(e){}
  c.fillStyle = '#0B0F14'; c.font = '800 34px Inter, system-ui, sans-serif'; c.fillText(`${NF105_TYPE[a.type] || 'QR'} · ${String(a.accountName || '').slice(0, 28)}`, W / 2, 800);
  if(a.accountNumber){ c.font = '700 30px Inter, system-ui, sans-serif'; c.fillText(String(a.accountNumber), W / 2, 846); }
  if(amount > 0){ c.fillStyle = '#E8F5EC'; nf105Round(c, 120, 880, 480, 84, 20); c.fill(); c.fillStyle = '#14532D'; c.font = '900 40px Inter, system-ui, sans-serif'; c.fillText(`${nf105P(amount)}${who ? ' · ' + String(who).slice(0, 18) : ''}`, W / 2, 936); }
  c.fillStyle = '#0B0F14'; c.font = '600 22px Inter, system-ui, sans-serif'; c.fillText('Paid? Send a screenshot so we can mark it paid.', W / 2, amount > 0 ? 1008 : 920);
  if(a.sample){ c.save(); c.translate(W / 2, 480); c.rotate(-0.35); c.fillStyle = 'rgba(220,38,38,.78)'; c.font = '900 64px Inter, system-ui, sans-serif'; c.fillText('SAMPLE', 0, 0); c.restore(); }
  return cv.toDataURL('image/png');
}
async function nf105Blob(src){ const r = await fetch(src); return await r.blob(); }
async function nf105CopyImg(src, okMsg){
  try{
    if(!navigator.clipboard || typeof ClipboardItem === 'undefined') throw new Error('no');
    await navigator.clipboard.write([new ClipboardItem({'image/png': nf105Blob(src)})]);
    showToast(okMsg || 'QR picture copied. Paste it in Viber, Messenger or any chat.', 'success'); return true;
  }catch(e){ nf105SaveImg(src, 'qr-to-pay.png'); showToast("This phone can't copy pictures, so it was saved instead. Attach it from your gallery.", 'warn'); return false; }
}
async function nf105ShareImg(src, text){
  try{ const f = new File([await nf105Blob(src)], 'pay-by-qr.png', {type: 'image/png'});
    if(navigator.canShare && navigator.canShare({files: [f]})){ await navigator.share({files: [f], text: text || ''}); return; } }catch(e){ if(e && e.name === 'AbortError') return; }
  nf105SaveImg(src, 'pay-by-qr.png'); showToast('Saved to your phone. Open Viber and attach the picture.', 'success');
}
function nf105SaveImg(src, name){ const a = document.createElement('a'); a.href = src; a.download = name || 'qr.png'; document.body.appendChild(a); a.click(); setTimeout(() => { if(a.parentNode) a.parentNode.removeChild(a); }, 800); }
// add or replace the owner's own QR (photo or screenshot from GCash / bank app)
function nf105QrPick(input, then){
  const f = input.files && input.files[0]; if(!f) return;
  const r = new FileReader(); r.onload = async () => { try{
    const im = await nf105Img(r.result), m = 640, s = Math.min(1, m / Math.max(im.width, im.height)), cv = document.createElement('canvas');
    cv.width = Math.round(im.width * s); cv.height = Math.round(im.height * s); cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height);
    const qr = cv.toDataURL('image/jpeg', 0.86), list = JSON.parse(JSON.stringify(getMyPaymentAccounts() || []));
    const type = (document.getElementById('nf105Type') || {}).value || 'gcash';
    const cur = list.find(x => x.type === type) || list[0];
    if(cur && (cur.type === type || !list.some(x => x.type === type))) cur.qr = qr;
    else list.push({id: newRecordId(), type, accountName: nf105Shop(), accountNumber: '', bankName: null, notes: null, qr});
    const ok = await savePaymentAccounts(list, 'QR saved. Customers now pay straight to it.');
    if(ok !== false && typeof then === 'function') then();
  }catch(e){ showToast("Couldn't read that picture. Try a clear screenshot of your QR.", 'warn'); } };
  r.readAsDataURL(f);
}
function nf105NoQrHtml(id){
  return `<div class="nf105-add"><b>Add your own GCash, Maya or bank QR</b><p>Open your GCash or bank app, tap "Receive" or "My QR", take a screenshot, then add it here. Customers pay you directly. Nifti never touches the money.</p>
    <div class="row"><select id="nf105Type" aria-label="Which account"><option value="gcash">GCash</option><option value="maya">Maya</option><option value="bank">Bank</option></select>
    <label class="btn btn-primary">Add my QR picture<input type="file" accept="image/*" hidden data-nf-cam="1" onchange="nf105QrPick(this, () => nf83Qr('${id}'))"></label></div></div>`;
}
let _nf105Old83 = null; try{ _nf105Old83 = nf83Qr; }catch(e){}
async function nf105PayQr(id){
  const g = (typeof NF82G !== 'undefined' && NF82G.reg) ? NF82G.reg[id] : null; if(!g) return;
  let accts = nf105Accts(); if(!accts.length && !myBusiness) accts = [await nf105DemoAcct()];
  let amount = 0; try{ amount = Number(g.amt || g.total || g.owed || 0) || 0; if(!amount && typeof nf82GroupTotal === 'function') amount = nf82GroupTotal(g) || 0; }catch(e){}
  if(!amount){ try{ const c = (typeof nf82Groups === 'function' ? nf82Groups() : []).find(x => x.id === id || x.name === g.name); if(c) amount = Number(c.total || c.amt || 0) || 0; }catch(e){} }
  if(NF105.acct >= accts.length) NF105.acct = 0;
  const a = accts[NF105.acct];
  const tabs = accts.length > 1 ? `<div class="nf105-tabs">${accts.map((x, i) => `<button type="button" class="${i === NF105.acct ? 'on' : ''}" onclick="NF105.acct=${i}; nf83Qr('${id}')">${nf105E(NF105_TYPE[x.type] || 'QR')}${x.bankName ? ' · ' + nf105E(x.bankName) : ''}</button>`).join('')}</div>` : '';
  const body = !a ? nf105NoQrHtml(id) : `<div class="nf105-pay">
      <p class="lead">${nf105E(g.name)} scans this with GCash, Maya or their bank app. The money goes <b>straight to your ${nf105E(NF105_TYPE[a.type] || 'account')}</b>, not through Nifti.</p>
      ${tabs}
      <div class="pv"><div class="img" id="nf105Pv"><span class="nf98-empty2">Making the picture…</span></div>
        <div class="side"><div class="kv"><small>Pays to</small><b>${nf105E(a.accountName || nf105Shop())}</b>${a.accountNumber ? `<span>${nf105E(NF105_TYPE[a.type] || '')} ${nf105E(a.accountNumber)}</span>` : ''}</div>
          ${amount > 0 ? `<div class="kv"><small>Amount</small><b class="amt">${nf105P(amount)}</b></div>` : ''}
          ${a.sample ? '<p class="sm">Sample only. Add your own QR in Settings, "How customers pay you".</p>' : ''}
          <div class="acts"><button type="button" class="btn btn-primary" onclick="nf105CopyImg(NF105.card)">Copy QR picture</button>
            <button type="button" class="btn btn-outline" onclick="nf105ShareImg(NF105.card, 'Pay ${nf105E(nf105Shop()).replace(/'/g, '')} here. Salamat po!')">Send on Viber or other apps</button>
            <button type="button" class="btn btn-outline" onclick="nf105SaveImg(NF105.card, 'qr-to-pay.png')">Save picture</button></div>
          <label class="chg">Change my QR<input type="file" accept="image/*" hidden data-nf-cam="1" onchange="nf105QrPick(this, () => nf83Qr('${id}'))"></label></div></div>
      <details class="bl"><summary>Also need the bill link?</summary><p>The bill link shows ${nf105E(g.name)} what they owe and your QR. It does not take payments.</p><button type="button" class="btn btn-outline" onclick="nf105BillLink('${id}')">Copy bill link</button></details></div>`;
  nf98Pop('nf105Qr', a ? `QR to pay ${nf105E(nf105Shop())}` : 'Add your QR first', body, '', {wide: true});
  if(a){ try{ NF105.card = await nf105Card(a, amount, g.name); const pv = document.getElementById('nf105Pv'); if(pv) pv.innerHTML = `<img src="${NF105.card}" alt="QR to pay ${nf105E(nf105Shop())}">`; }catch(e){} }
}
async function nf105BillLink(id){
  const g = NF82G.reg[id]; if(!g) return; let link = null;
  try{ if(g.src === 'ut') link = await nf82UtLink(g.name); else if(myBusiness){ const { data } = await sb.rpc('create_statement_link', {p_buyer: g.key}); if(data) link = appBaseUrl() + '#st/' + data; } else link = appBaseUrl() + '#st/demo'; }catch(e){}
  if(!link) return showToast("Couldn't make the link. Check your internet.", 'warn');
  try{ const ok = await nf33RCopy(link); showToast(ok ? 'Bill link copied.' : link, ok ? 'success' : 'warn'); }catch(e){ showToast(link, 'warn'); }
}
try{ nf83Qr = nf105PayQr; window.nf83Qr = nf105PayQr; }catch(e){}
window.nf105CopyImg = nf105CopyImg; window.nf105ShareImg = nf105ShareImg; window.nf105SaveImg = nf105SaveImg; window.nf105QrPick = nf105QrPick; window.nf105BillLink = nf105BillLink;

// order-link QR (opens the shop's own order page): add "Copy QR picture" beside Save QR
try{ const _ss = nf100StoreShare; nf100StoreShare = async function(){ const r = await _ss.apply(this, arguments);
  setTimeout(() => { const q = document.querySelector('#nf102OlQr img'), b = document.querySelector('.nf102-ol .qr .lk'); if(q && b && !b.parentNode.querySelector('.nf105-cp')){ const x = document.createElement('button'); x.type = 'button'; x.className = 'lk nf105-cp'; x.textContent = 'Copy QR picture'; x.onclick = () => nf105CopyImg(q.src, 'QR copied. Paste it in any chat.'); b.after(x); } }, 900);
  return r; }; window.nf100StoreShare = nf100StoreShare; }catch(e){}

/* ---------- 2. Cash calendar: the amount short/over sits right on the day card ---------- */
function nf105CalAmt(){
  let by = {}; try{ by = mhCounts(); }catch(e){ return; }
  document.querySelectorAll('#mhDrawer .nf104-d.s-short, #mhDrawer .nf104-d.s-over').forEach(d => {
    const dn = Number((d.querySelector('.dn') || {}).textContent) || 0; if(!dn || typeof MH === 'undefined') return;
    const k = MH.cal.y + '-' + String(MH.cal.m).padStart(2, '0') + '-' + String(dn).padStart(2, '0'), c = by[k]; if(!c) return;
    const t = (c.diff < 0 ? 'Short −' : 'Over +') + nf105P(c.diff), ss = d.querySelector('.ss'); if(!ss) return;
    const lab = [...ss.childNodes].find(n => n.nodeType === 3); if(lab && lab.textContent !== t) lab.textContent = t; });
}
try{ const _c = nf104Cal; nf104Cal = function(){ _c.apply(this, arguments); try{ nf105CalAmt(); }catch(e){} }; }catch(e){}
try{ NF45_AFTER.push(() => { try{ nf105CalAmt(); }catch(e){} }); }catch(e){}

/* ---------- 3. The day view under the calendar: 3 pills, one breakdown card, buttons centred under it ---------- */
try{ const _d = nf30DayHtml; nf30DayHtml = function(k){
  const h = _d.apply(this, arguments); let c = null; try{ c = mhCounts()[k]; }catch(e){} if(!c) return h;
  const t = document.createElement('div'); t.innerHTML = h;
  const lines = t.querySelector('.nf30-lines'); if(!lines) return h;
  [...lines.children].forEach(r => { const b = (r.querySelector('b') || {}).textContent || ''; if(/^Counted$|^Difference$/.test(b.trim())) r.parentNode.removeChild(r); });
  const shouldRow = [...lines.children].find(r => /Should be in drawer/.test(r.textContent)); if(shouldRow) shouldRow.classList.add('nf105-tot');
  const should = c.recs.reduce((a, r) => a + (Number(r.expected && r.expected.cash) || 0), 0) || (cashExpected(k) || {}).cash || 0;
  const counted = c.recs.reduce((a, r) => a + (Number(r.counted && r.counted.cash) || 0), 0), df = Math.round(counted - should);
  const st = Math.abs(df) < 1 ? 'g' : df < 0 ? 'r' : 'y', who = (typeof mhFull === 'function' ? mhFull(c.by) : c.by) || 'staff';
  const lab = typeof mhLabel === 'function' ? mhLabel(k) : k;
  const why = nf84Why(), res = c.recs.some(r => r.reviewedAt || why['cash:' + r.id]), open = st !== 'g' && !res;
  const chip = st === 'g' ? 'Matched' : (st === 'r' ? 'Short −' : 'Over +') + nf105P(df);
  const ic = {s: '<svg viewBox="0 0 24 24"><path d="M3 9h18l-1.5 10.5a1 1 0 0 1-1 .5H5.5a1 1 0 0 1-1-.5zM8 9V6a4 4 0 0 1 8 0v3"/></svg>', c: '<svg viewBox="0 0 24 24"><rect x="2.5" y="6" width="19" height="12" rx="2.5"/><circle cx="12" cy="12" r="2.6"/></svg>',
    g: '<svg viewBox="0 0 24 24"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>', r: '<svg viewBox="0 0 24 24"><path d="M12 5v14M6 13l6 6 6-6"/></svg>', y: '<svg viewBox="0 0 24 24"><path d="M12 19V5M6 11l6-6 6 6"/></svg>'};
  return `<div class="nf105-day">
    <div class="hd"><b>${nf105E(lab)}</b><span class="chip ${st}">${chip}${res && st !== 'g' ? ' · resolved' : ''}</span><span class="by">Counted by ${nf105E(who)}</span></div>
    <div class="pills"><div class="p s"><i>${ic.s}</i><span><small>Total sales</small><b>${nf105P(should)}</b><em>should be in the drawer</em></span></div>
      <div class="p c"><i>${ic.c}</i><span><small>Collected</small><b>${nf105P(counted)}</b><em>cash counted</em></span></div>
      <div class="p ${st}"><i>${ic[st]}</i><span><small>${st === 'g' ? 'Result' : st === 'r' ? 'Short' : 'Over'}</small><b>${st === 'g' ? 'Matched' : (st === 'r' ? '−' : '+') + nf105P(df)}</b><em>${st === 'g' ? 'drawer is exact' : res ? 'resolved' : 'needs a look'}</em></span></div></div>
    <div class="bd"><div class="bh"><b>Daily breakdown</b><span>${nf105P(should)} <small>should be in the drawer</small></span></div>${lines.outerHTML}</div>
    <div class="nf105-btns">${open ? `<button type="button" class="btn btn-primary" onclick="nf102Day('${k}')">Resolve this day</button>` : ''}<button type="button" class="btn ${open ? 'btn-outline' : 'btn-primary'}" onclick="nf102Day('${k}')">See every item sold</button></div></div>`;
}; window.nf30DayHtml = nf30DayHtml; }catch(e){}

/* ---------- 4. Prices: package size sits to the right of each price ---------- */
function nf105Units(){
  document.querySelectorAll('#page-profit.active .ov').forEach(ov => { if(ov.dataset.nf105) return;
    const nw = ov.querySelector('.bx.nw'), old = ov.querySelector('.bx:not(.nw)'); if(!nw || !old) return;
    let u = (nw.querySelector('.u') || {}).textContent || '';
    if(!u){ const row = ov.closest('.nf85-srow, .nf76-inc'); const nm = row ? [...(row.querySelectorAll('.nm > b, b') || [])].map(e => e.textContent.trim()).find(t => t && !/₱/.test(t)) : '';
      let un = ''; try{ un = nm && typeof bkUnitOf === 'function' ? bkUnitOf(nm) : ''; }catch(e){} if(!un){ try{ const it = (inventoryData || []).find(i => i.name === nm); if(it) un = (typeof nf92Unit === 'function' ? nf92Unit(it) : it.unit) || 'pc'; }catch(e){} } if(un) u = 'per ' + String(un).replace(/^per /, '').replace(/^pcs$/, 'pc'); }
    [old, nw].forEach(bx => { const b = bx.querySelector('b'); if(!b) return; const ex = bx.querySelector('.u'); if(ex) ex.parentNode.removeChild(ex);
      const w = document.createElement('span'); w.className = 'nf105-pr'; b.parentNode.insertBefore(w, b); w.appendChild(b); if(u){ const s = document.createElement('small'); s.className = 'u'; s.textContent = u; w.appendChild(s); } });
    ov.dataset.nf105 = '1'; });
}
try{ NF45_AFTER.push(() => { try{ nf105Units(); }catch(e){} }); }catch(e){}

/* ---------- 5. Stock: arriving pill without the truck icon ---------- */
function nf105Stock(){ document.querySelectorAll('#page-inventory.active #inventoryTable .nf-inb').forEach(p => { if(p.querySelector('.nf104-eta')) p.classList.add('nf105-arr'); }); }
try{ NF45_AFTER.push(() => { try{ nf105Stock(); }catch(e){} }); }catch(e){}
setInterval(() => { try{ if(document.querySelector('#page-profit.active .ov:not([data-nf105])')) nf105Units(); if(document.querySelector('#page-inventory.active .nf-inb:not(.nf105-arr) .nf104-eta')) nf105Stock(); }catch(e){} }, 800);
