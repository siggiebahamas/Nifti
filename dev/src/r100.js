/* ===== Round 100: Today ticks stay in place · month highlights to share · grow tools · order link in chat · simpler invite · what customers see ===== */
const NF100 = {hiOpts: {pesos: false}, hiImg: null, hiKey: ''};
const NF100I = {
  fb: '<path d="M14 8h3V4h-3a4 4 0 0 0-4 4v3H7v4h3v7h4v-7h3l1-4h-4V8z"/>',
  wa: '<path d="M20 12a8 8 0 0 1-11.9 7L4 20l1.1-4A8 8 0 1 1 20 12z"/><path d="M9 9.5c.5 2 2.5 4 4.5 4.6l1.2-1.1 1.8.8c-.2 1.3-1.2 2-2.5 1.9C10.6 15.4 8.4 13 8 10c0-1.3.7-2.3 2-2.5l.8 1.8z"/>',
  vb: '<path d="M12 3c5 0 8 2.5 8 7.5S17 18 12 18l-3 3v-3.4C5.5 16.5 4 14 4 10.5 4 5.5 7 3 12 3z"/><path d="M10 7.5c.3 2.3 2 4.4 4.5 5"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
  dl: '<path d="M12 3v12M7 10l5 5 5-5"/><path d="M4 21h16"/>',
  copy: '<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/>',
  link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3A4 4 0 0 0 11 18.7l1-1"/>',
  qr: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3h-3zM20 14v.01M14 20h.01M17 20h4v-3"/>',
  bag: '<path d="M5 8h14l-1 12H6z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>',
  gift: '<rect x="3" y="8" width="18" height="13" rx="2"/><path d="M12 8v13M3 12h18M12 8S10.5 3 7.5 3 4.5 6.5 7 8M12 8s1.5-5 4.5-5 3 3.5.5 5"/>',
  star: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
  eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  grow: '<path d="M12 22V12"/><path d="M12 12C12 7 8 4 3 4c0 5 4 8 9 8z"/><path d="M12 15c0-4 3-7 9-7 0 4-3 7-9 7z"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  send: '<path d="M22 2 11 13"/><path d="M22 2 15 22l-4-9-9-4z"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><circle cx="17.5" cy="9" r="2.8"/><path d="M16 14.3a5 5 0 0 1 5.5 5"/>',
  shield: '<path d="M12 2 4 5v6c0 5 3.5 9.5 8 11 4.5-1.5 8-6 8-11V5z"/><path d="m9 12 2 2 4-4"/>',
  spark: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.8 2.8M15.6 15.6l2.8 2.8M5.6 18.4l2.8-2.8M15.6 8.4l2.8-2.8"/>'
};
function nf100Ic(n, s){ return nf98Ic(NF100I[n] || n, s); }
function nf100E(s){ return nf99E(s); }

/* ================= 1. Today's list: a tick puts a green check right there. Nothing moves. ================= */
try{ nf99Row = function(x, done, first){
  return `<div class="nf99-r t-${x.tone}${done ? ' ok' : ''}${first ? ' first' : ''}" data-k="${nf100E(x.k)}">
    <button type="button" class="ck" role="checkbox" aria-checked="${done}" aria-label="${done ? 'Mark not done' : 'Mark done'}" onclick="nf99Tick('${nf100E(x.k)}')">${nf99Ic(NF99I.check, 15)}</button>
    <span class="ic">${nf99Ic(x.ic, 18)}</span>
    <div class="w"><b>${nf100E(x.t)}</b><small>${nf100E(x.s)}</small></div>
    <button type="button" class="nf82-btn ${first && !done ? 'p' : 's'} go" onclick="${x.a}">${done ? 'Done ✓' : nf100E(x.b)}</button></div>`; }; }catch(e){}
try{ nf99TodayHtml = function(){
  const all = nf99Items(), done = nf99Done(), n = all.length, d = all.filter(x => done.has(x.k)).length, pct = n ? Math.round(d / n * 100) : 0, b = window._nf86B || {};
  const first = all[0], rest = all.slice(1), shown = rest.slice(0, 4), hidden = rest.slice(4), good = nf99Good(), fd = first && done.has(first.k);
  const how = first && first.how && !fd ? `<details class="how"><summary>How to do it</summary>${first.why ? `<p>${nf100E(first.why)}</p>` : ''}<ol>${first.how.map(h => `<li>${nf100E(h)}</li>`).join('')}</ol></details>` : '';
  return `<div class="h"><span class="sun" aria-hidden="true">${nf99Ic(NF99I.sun, 22)}</span><div class="ht"><h2 id="nf99TodayH">Today's list</h2><p>${n ? 'Most money and most urgent first. Tick what you finish.' : 'Nothing needs you right now. New payments, orders and messages show up here.'}</p></div>
      ${n ? `<div class="pg" aria-live="polite"><b>${d && d === n ? 'All done 🎉' : `${d} of ${n} done`}</b><i><s style="width:${pct}%"></s></i></div>` : ''}</div>
    ${first ? `<div class="lead t-${fd ? 'ok' : first.tone}"><span class="lab">${fd ? 'Done ✓' : 'Do this first'}</span>${nf99Row(first, fd, true)}${how}</div>` : `<div class="clear">${nf99Ic(NF99I.spark, 22)}<span>You're on top of everything today.</span></div>`}
    ${shown.length ? `<div class="l">${shown.map(x => nf99Row(x, done.has(x.k))).join('')}</div>` : ''}
    ${hidden.length ? `<div class="l more${NF99.more ? ' on' : ''}" id="nf99More">${hidden.map(x => nf99Row(x, done.has(x.k))).join('')}</div><button type="button" class="nf99-mb" aria-expanded="${NF99.more}" onclick="nf99MoreToggle(this)">${NF99.more ? 'Show less' : `${hidden.length} more when you have time`}<span aria-hidden="true">${NF99.more ? '▴' : '▾'}</span></button>` : ''}
    ${good.length ? `<div class="good">${nf99Ic(NF99I.check, 16)}<span><b>Going well:</b> ${good.map(nf100E).join(' · ')}</span></div>` : ''}
    ${b.tip ? `<div class="tip">${nf99Ic(NF99I.bulb, 16)}<span><b>Tip from Nifti:</b> ${nf100E(b.tip)}</span></div>` : ''}`; }; }catch(e){}
// tick = change that one row in place (no redraw, so the page can't jump)
function nf100TickPatch(k){
  const el = document.getElementById('nf99Today'); if(!el) return; const done = nf99Done();
  el.querySelectorAll('.nf99-r[data-k]').forEach(r => { if(r.dataset.k !== k) return; const on = done.has(k), first = r.classList.contains('first');
    r.classList.toggle('ok', on); const ck = r.querySelector('.ck'); if(ck){ ck.setAttribute('aria-checked', on); ck.setAttribute('aria-label', on ? 'Mark not done' : 'Mark done'); }
    const go = r.querySelector('.go'); if(go){ if(on){ go.dataset.t = go.dataset.t || go.textContent; go.textContent = 'Done ✓'; go.classList.remove('p'); go.classList.add('s'); } else { go.textContent = go.dataset.t || go.textContent; if(first){ go.classList.add('p'); go.classList.remove('s'); } } }
    if(first){ const lead = r.closest('.lead'); if(lead){ lead.className = 'lead t-' + (on ? 'ok' : (r.className.match(/t-(\w)/) || [, 'g'])[1]); const lab = lead.querySelector('.lab'); if(lab) lab.textContent = on ? 'Done ✓' : 'Do this first'; } } });
  const rows = [...el.querySelectorAll('.nf99-r[data-k]')], n = rows.length, d = rows.filter(r => r.classList.contains('ok')).length, pg = el.querySelector('.pg');
  if(pg){ const bb = pg.querySelector('b'); if(bb) bb.textContent = d && d === n ? 'All done 🎉' : `${d} of ${n} done`; const s = pg.querySelector('s'); if(s) s.style.width = (n ? Math.round(d / n * 100) : 0) + '%'; }
  try{ el.dataset.k = nf99TodayHtml(); }catch(e){}
}
try{ nf99Tick = function(k){ const was = nf99Done().has(k); nf99SetDone(k, !was); nf100TickPatch(k);
  if(!was) nf84Undo('Done. Nice one!', () => { nf99SetDone(k, false); nf100TickPatch(k); }, 5, 'Undo'); }; window.nf99Tick = nf99Tick; }catch(e){}

/* ================= 2. Month highlights: a picture worth posting (best sellers, orders, customers, your order link) ================= */
function nf100Month(){
  const day = Number(String(APP_TODAY).slice(8, 10)), m = day <= 5 ? nf98gAdd(String(APP_TODAY).slice(0, 8) + '01', -1).slice(0, 7) : String(APP_TODAY).slice(0, 7);
  const pm = nf98gAdd(m + '-01', -1).slice(0, 7);
  const read = mm => { let ms = {total: 0, counter: [], orders: []}; try{ ms = bkMonthSales(mm); }catch(e){} return ms; };
  const ms = read(m), pms = read(pm);
  const qty = {}, cust = new Set(); let walk = 0, items = 0;
  (ms.counter || []).forEach(s => { const c = String(s.customer || '').trim(); if(c && !/^walk-?in/i.test(c)) cust.add(c.toLowerCase()); else walk++; (s.lines || []).forEach(l => { const k = l.product || l.name, q = Number(l.qty) || 0; if(k){ qty[k] = (qty[k] || 0) + q; items += q; } }); });
  (ms.orders || []).forEach(o => { const c = String(o.buyerName || o.customerName || '').trim(); if(c) cust.add(c.toLowerCase()); (o.lineItems || []).forEach(l => { const q = Number(l.qty) || 0; if(l.product){ qty[l.product] = (qty[l.product] || 0) + q; items += q; } }); });
  const orders = (ms.counter || []).length + (ms.orders || []).length, porders = (pms.counter || []).length + (pms.orders || []).length;
  const top = Object.entries(qty).sort((a, b) => b[1] - a[1]).slice(0, 3);
  const growth = porders >= 5 && m !== String(APP_TODAY).slice(0, 7) ? Math.round((orders - porders) / porders * 100) : null;
  const mon = d => new Date(d + '-15T12:00:00').toLocaleDateString('en-PH', {month: 'long'});
  let link = ''; try{ const s = nf22Shop(); link = s.open || !myBusiness ? s.url('post') : appBaseUrl(); }catch(e){}
  return {m, month: mon(m), prev: mon(pm), year: m.slice(0, 4), orders, customers: cust.size + walk, items, top, growth, sales: Math.round(ms.total || 0), shop: nf98gShopName(), link, soFar: m === String(APP_TODAY).slice(0, 7)};
}
function nf100Round(c, x, y, w, h, r){ c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
function nf100Fit(c, t, max, size, weight){ let s = size; c.font = `${weight} ${s}px Inter, system-ui, sans-serif`; while(s > 20 && c.measureText(t).width > max){ s -= 2; c.font = `${weight} ${s}px Inter, system-ui, sans-serif`; } if(c.measureText(t).width > max){ while(t.length > 2 && c.measureText(t + '…').width > max) t = t.slice(0, -1); t += '…'; } return t; }
function nf100Img(src){ return new Promise(res => { if(!src){ res(null); return; } const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = src; }); }
async function nf100Poster(d, o){
  o = o || {}; const W = 1080, H = 1350, c0 = document.createElement('canvas'); c0.width = W; c0.height = H; const c = c0.getContext('2d');
  const num = n => Number(n || 0).toLocaleString('en-PH');
  // background + green header with soft circles
  c.fillStyle = '#F6FBF7'; c.fillRect(0, 0, W, H);
  const g = c.createLinearGradient(0, 0, W, 470); g.addColorStop(0, '#0F6B35'); g.addColorStop(1, '#1E9A4E'); c.fillStyle = g; c.fillRect(0, 0, W, 470);
  c.globalAlpha = .12; c.fillStyle = '#FFFFFF'; c.beginPath(); c.arc(960, 80, 210, 0, 7); c.fill(); c.beginPath(); c.arc(110, 470, 150, 0, 7); c.fill(); c.globalAlpha = 1;
  c.strokeStyle = '#FACC15'; c.lineWidth = 12; c.lineCap = 'round'; [[880, 120, 930, 70], [905, 160, 975, 145], [860, 95, 870, 40]].forEach(([a, b2, e, f]) => { c.beginPath(); c.moveTo(a, b2); c.lineTo(e, f); c.stroke(); });
  const pill = `${d.month.toUpperCase()} HIGHLIGHTS`; c.font = '800 28px Inter, system-ui, sans-serif'; const pw = c.measureText(pill).width + 56;
  c.fillStyle = '#FACC15'; nf100Round(c, 80, 78, pw, 58, 29); c.fill(); c.fillStyle = '#0B0F14'; c.fillText(pill, 108, 117);
  c.fillStyle = '#FFFFFF'; const sn = nf100Fit(c, d.shop, 900, 70, 800); c.fillText(sn, 80, 226);
  c.font = '600 32px Inter, system-ui, sans-serif'; c.fillStyle = '#DCFCE7'; c.fillText(d.soFar ? 'Salamat sa lahat ng suki namin! (this month so far)' : 'Salamat sa lahat ng suki namin!', 80, 282);
  const stats = [[num(d.orders), 'orders served'], [num(d.customers), 'happy customers'], [num(d.items), 'items sold']];
  if(o.pesos) stats[2] = ['₱' + num(d.sales), 'in sales'];
  stats.forEach(([v, l], i) => { const x = 80 + i * 316, y0 = 330; c.shadowColor = 'rgba(16,40,26,.18)'; c.shadowBlur = 30; c.shadowOffsetY = 10; c.fillStyle = '#FFFFFF'; nf100Round(c, x, y0, 288, 200, 28); c.fill(); c.shadowColor = 'transparent';
    c.fillStyle = '#14532D'; const vv = nf100Fit(c, v, 248, 76, 800); c.fillText(vv, x + 24, y0 + 108); c.fillStyle = '#0B0F14'; c.font = '700 30px Inter, system-ui, sans-serif'; c.fillText(l, x + 24, y0 + 160); });
  let y = 570;
  if(d.growth != null && d.growth > 0){ c.fillStyle = '#DCFCE7'; nf100Round(c, 80, y, 920, 76, 38); c.fill(); c.fillStyle = '#14532D'; c.font = '800 34px Inter, system-ui, sans-serif'; c.fillText(`▲ ${d.growth > 200 ? 'More than double the' : d.growth + '% more'} orders than ${d.prev}`, 116, y + 50); y += 110; } else y += 30;
  // best sellers
  c.fillStyle = '#0B0F14'; c.font = '800 44px Inter, system-ui, sans-serif'; c.fillText('Our best sellers', 80, y + 40); y += 66;
  const medal = ['#F5B700', '#A8B3BF', '#D08A4A'];
  (d.top.length ? d.top : [['Your first sale this month', 0]]).forEach(([name, q], i) => { c.fillStyle = '#FFFFFF'; nf100Round(c, 80, y, 920, 96, 24); c.fill(); c.strokeStyle = '#D6E8DC'; c.lineWidth = 3; c.stroke();
    c.fillStyle = medal[i] || '#16A34A'; c.beginPath(); c.arc(138, y + 48, 30, 0, 7); c.fill(); c.fillStyle = '#FFFFFF'; c.font = '800 34px Inter, system-ui, sans-serif'; c.fillText(String(i + 1), 127, y + 60);
    c.fillStyle = '#0B0F14'; const nm = nf100Fit(c, name, 600, 36, 800); c.fillText(nm, 192, y + 61);
    if(q){ c.fillStyle = '#14532D'; c.font = '800 32px Inter, system-ui, sans-serif'; const tq = num(q) + ' sold', w = c.measureText(tq).width; c.fillText(tq, 970 - w, y + 59); }
    y += 110; });
  // order link + QR footer
  const fy = H - 220; const fg = c.createLinearGradient(0, fy, W, H); fg.addColorStop(0, '#0F6B35'); fg.addColorStop(1, '#16803C'); c.fillStyle = fg; nf100Round(c, 50, fy, W - 100, 190, 34); c.fill();
  c.fillStyle = '#FFFFFF'; c.font = '800 46px Inter, system-ui, sans-serif'; c.fillText('Order anytime', 96, fy + 72);
  c.font = '600 28px Inter, system-ui, sans-serif'; c.fillStyle = '#DCFCE7'; c.fillText(nf100Fit(c, String(d.link || '').replace(/^https?:\/\//, ''), 620, 28, 600), 96, fy + 116);
  c.font = '700 24px Inter, system-ui, sans-serif'; c.fillStyle = '#FACC15'; c.fillText('Made with Nifti · free for shops', 96, fy + 160);
  let qr = null; try{ if(d.link && typeof qrDataUrl === 'function') qr = await nf100Img(qrDataUrl(d.link, 6)); }catch(e){}
  if(qr){ c.fillStyle = '#FFFFFF'; nf100Round(c, W - 290, fy + 17, 156, 156, 20); c.fill(); c.drawImage(qr, W - 281, fy + 26, 138, 138); }
  return c0;
}
function nf100Caption(d){
  const top = d.top.map((t, i) => `${i + 1}. ${t[0]}`).join('\n');
  return `Salamat sa lahat ng suki namin! 🙏\n${d.month} at ${d.shop}: ${Number(d.orders).toLocaleString('en-PH')} orders served for ${Number(d.customers).toLocaleString('en-PH')} customers.${top ? `\n\nBest sellers:\n${top}` : ''}${d.link ? `\n\nOrder anytime here: ${d.link}` : ''}`;
}
async function nf100HiRender(){ const d = NF100.hiD || (NF100.hiD = nf100Month()); const cv = await nf100Poster(d, NF100.hiOpts); NF100.hiCanvas = cv; const img = document.getElementById('nf100HiImg'); if(img) img.src = cv.toDataURL('image/png'); return cv; }
function nf100Blob(){ return new Promise(res => { const cv = NF100.hiCanvas; if(!cv){ res(null); return; } cv.toBlob(b => res(b), 'image/png'); }); }
async function nf100SaveImg(quiet){ const b = await nf100Blob(); if(!b) return; const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = `${String((NF100.hiD || {}).shop || 'shop').replace(/[^\w]+/g, '-')}-${(NF100.hiD || {}).m || 'month'}-highlights.png`; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500); if(!quiet) showToast('Picture saved. Post it anywhere.', 'success'); }
async function nf100ShareTo(where){
  const d = NF100.hiD || nf100Month(), cap = nf100Caption(d), b = await nf100Blob();
  if(where === 'copy') return nf98gCopy(cap, 'Caption copied. Paste it with the picture.');
  if(where === 'save') return nf100SaveImg();
  if(where === 'wa') return window.open('https://wa.me/?text=' + encodeURIComponent(cap), '_blank', 'noopener');
  if(where === 'vb') return nf98gViber(cap);
  if(where === 'fb'){
    try{ const f = b && new File([b], 'highlights.png', {type: 'image/png'}); if(f && navigator.canShare && navigator.canShare({files: [f]})){ await navigator.share({files: [f], text: cap}); return; } }catch(e){ if(e && e.name === 'AbortError') return; }
    await nf100SaveImg(true); try{ await navigator.clipboard.writeText(cap); }catch(e){}
    window.open('https://www.facebook.com/', '_blank', 'noopener');
    showToast('Picture saved and caption copied. In Facebook, tap Photo, pick the picture, then paste the caption.', 'success', 7000);
  }
}
async function nf100Share(){
  NF100.hiD = nf100Month(); const d = NF100.hiD;
  const btn = (k, ic, t, cls) => `<button type="button" class="sh ${cls || ''}" onclick="nf100ShareTo('${k}')"><span class="si">${nf100Ic(ic, 20)}</span><span>${t}</span></button>`;
  const body = `<div class="nf100-hi"><div class="pv"><img id="nf100HiImg" alt="Your ${nf100E(d.month)} highlights picture"></div>
    <div class="side"><b class="tt">Your ${nf100E(d.month)} highlights</b><p>Best sellers, orders and your order link, ready to post. Your customers see what's popular and order from the link.</p>
      <label class="tg"><input type="checkbox" onchange="NF100.hiOpts.pesos=this.checked; nf100HiRender()"><span>Show peso sales on the picture</span></label>
      <div class="shs">${btn('fb', 'fb', 'Facebook', 'fb')}${btn('wa', 'wa', 'WhatsApp', 'wa')}${btn('vb', 'vb', 'Viber', 'vb')}${btn('save', 'dl', 'Save picture')}${btn('copy', 'copy', 'Copy caption')}</div>
      <p class="nt">On a phone, Facebook opens with the picture ready. On a computer, the picture saves and the caption is copied for you.</p></div></div>`;
  nf98Pop('nf100HiPop', `Share your ${d.month} highlights`, body, '', {wide: true});
  await nf100HiRender();
}
window.nf100Share = nf100Share; window.nf100ShareTo = nf100ShareTo; window.nf98Report = nf100Share;
try{ nf98Report = nf100Share; }catch(e){}
// Home: one inviting card instead of the money strip
try{ nf99MoneyPaint = function(){
  const home = document.getElementById('mhHome'); if(!home || !nf99Owner()) return; const row = home.querySelector(':scope > .nf43-pills'); if(!row) return;
  const old = document.getElementById('nf99Money'); if(old) old.remove();
  let d; try{ d = nf100Month(); }catch(e){ return; }
  const top = d.top[0] ? d.top[0][0] : '';
  const html = `<span class="art" aria-hidden="true"><span class="cup">${nf100Ic('star', 26)}</span><i class="s1"></i><i class="s2"></i><i class="s3"></i></span>
    <div class="t"><span class="kk">${nf100E(d.month)} highlights${d.soFar ? ' so far' : ''}</span><b>${Number(d.orders).toLocaleString('en-PH')} orders · ${Number(d.customers).toLocaleString('en-PH')} customers${top ? ` · Top seller: ${nf100E(top)}` : ''}</b><small>A picture your customers will love. Post it on Facebook in one tap.</small></div>
    <button type="button" class="nf100-hib" onclick="nf100Share()">${nf100Ic('fb', 18)}Share my highlights</button>`;
  let el = document.getElementById('nf100Hi');
  if(!el){ el = document.createElement('div'); el.id = 'nf100Hi'; el.className = 'nf100-hicard'; }
  if(el.dataset.k !== html){ el.innerHTML = html; el.dataset.k = html; }
  let box = row.previousElementSibling && row.previousElementSibling.classList.contains('mosaic') ? row.previousElementSibling : row;
  while(box.previousElementSibling && box.previousElementSibling !== el && /^(nf26Start|getStartedCard)$/.test(box.previousElementSibling.id)) box = box.previousElementSibling;
  if(el.nextElementSibling !== box) box.insertAdjacentElement('beforebegin', el);
  // one short line under each pill stays (it reads the same numbers as the pills)
  try{ const mdd = nf99MoneyData(); const subs = {
    'Sales this month': mdd.sd != null ? [`${mdd.sd >= 0 ? '▲' : '▼'} ${nf99Pct(mdd.sd)} vs ${nf99RangeTxt(mdd.R)}`, mdd.sd >= 0 ? 'up' : 'dn'] : ['This month so far', ''],
    'Cash to count tonight': mdd.counted ? ['Counted today ✓', 'up'] : [mdd.who ? `${String(mdd.who).split(' ')[0]} counts at closing` : 'Count it at closing', ''],
    'Owed to you': mdd.late >= 1 ? [`${nf99P(mdd.late)} is late`, 'dn'] : ['Nobody is late', 'up'],
    'Supplier bills due': mdd.over >= 1 ? [`${nf99P(mdd.over)} overdue`, 'dn'] : mdd.next ? [`Next due ${nf85Day(mdd.next).replace(/^\w+,\s*/, '')}`, ''] : ['Nothing due', 'up']};
    row.querySelectorAll('.nf43-pill').forEach(p => { const k = ((p.querySelector('.k') || {}).textContent || '').trim(), s = subs[k]; let e = p.querySelector('.nf99-sub');
      if(!s || !s[0]){ if(e) e.remove(); return; } const want = `nf99-sub ${s[1]}`;
      if(!e){ e = document.createElement('span'); e.className = want; e.textContent = s[0]; (p.querySelector('.tx') || p).appendChild(e); } else { if(e.textContent !== s[0]) e.textContent = s[0]; if(e.className !== want) e.className = want; } }); }catch(e){}
}; window.nf99MoneyPaint = nf99MoneyPaint; }catch(e){}

/* ================= 3. Your order link: share it anywhere (Facebook, WhatsApp, Viber, email, QR) ================= */
function nf100StoreLink(src){ try{ const s = nf22Shop(); return (s.open || !myBusiness) ? s.url(src || 'share') : ''; }catch(e){ return ''; } }
function nf100OutRow(link, msg){
  const L = encodeURIComponent(link || ''), M = encodeURIComponent(msg || link || '');
  const b = (ic, t, a, cls) => `<button type="button" class="sh ${cls || ''}" onclick="${a}"><span class="si">${nf100Ic(ic, 18)}</span><span>${t}</span></button>`;
  return `<div class="shs">${b('fb', 'Facebook', `window.open('https://www.facebook.com/sharer/sharer.php?u=${L}','_blank','noopener')`, 'fb')}${b('wa', 'WhatsApp', `window.open('https://wa.me/?text=${M}','_blank','noopener')`, 'wa')}${b('vb', 'Viber', `nf98gViber(decodeURIComponent('${M}'))`, 'vb')}${b('mail', 'Email', `location.href='mailto:?subject=${encodeURIComponent('Order from ' + nf98gShopName())}&body=${M}'`)}${b('copy', 'Copy link', `nf98gCopy(decodeURIComponent('${L}'), 'Link copied. Paste it anywhere.')`)}${b('qr', 'Save QR', `nf100SaveQr(decodeURIComponent('${L}'))`)}</div>`;
}
function nf100SaveQr(link){ try{ const a = document.createElement('a'); a.href = qrDataUrl(link, 10); a.download = 'order-link-qr.png'; document.body.appendChild(a); a.click(); setTimeout(() => a.remove(), 800); showToast('QR saved. Print it or post it.', 'success'); }catch(e){ showToast("Couldn't make the QR. Try again.", 'error'); } }
window.nf100SaveQr = nf100SaveQr;
function nf100Customers(){ let cs = []; try{ cs = (getConversations() || []).filter(c => c && !c.isTeam && !c._vb && nf88Kind(c.id) === 'customer'); }catch(e){} return cs.slice(0, 6); }
function nf100StoreShare(){
  const link = nf100StoreLink('share'), shop = nf98gShopName(), msg = `Order from ${shop} anytime here: ${link}`;
  const cs = nf100Customers();
  const body = `<div class="nf100-ss">${link ? `<div class="hero3"><span class="bi">${nf100Ic('bag', 28)}</span><div><b>Your order link</b><span>Customers see your items and prices and order in a minute. It lands in Delivery orders.</span></div></div>
      <div class="lb"><input readonly value="${nf100E(link)}" onfocus="this.select()" aria-label="Your order link"><button type="button" class="btn btn-primary" onclick="nf98gCopy('${nf100E(link)}', 'Link copied. Paste it anywhere.')">${nf100Ic('copy', 16)}Copy</button></div>
      <b class="sub">Share it</b>${nf100OutRow(link, msg)}`
    : `<div class="off">${nf99Ic(NF99I.alert, 20)}<div><b>Your online store is off</b><span>Turn it on and you get a link customers can order from. It takes a minute.</span><button type="button" class="btn btn-primary" onclick="slClose('nf100SsPop'); go('store')">Turn on my store</button></div></div>`}
    ${cs.length ? `<b class="sub">Or send it to one customer in their chat</b><div class="cl">${cs.map(c => `<button type="button" onclick="nf100ToChat('${nf100E(String(c.id)).replace(/'/g, '')}')"><span class="av">${nf100E(String(c.name || '?').replace(/<[^>]+>/g, '').trim().charAt(0).toUpperCase())}</span><span class="nm">${nf100E(String(c.name || '').replace(/<[^>]+>/g, ''))}</span><span class="ar">›</span></button>`).join('')}</div>` : ''}</div>`;
  nf98Pop('nf100SsPop', 'Send your order link', body, '', {wide: true});
}
function nf100ToChat(id){ document.querySelectorAll('.share-modal-backdrop').forEach(m => m.remove()); try{ go('messages'); }catch(e){} setTimeout(() => { try{ selectConversation(id); }catch(e){} setTimeout(() => nf98OrderLink(id), 450); }, 350); }
window.nf100StoreShare = nf100StoreShare; window.nf100ToChat = nf100ToChat;
// the chat's order-link popup also shares outside Nifti
try{ const o = nf99OlPaint; nf99OlPaint = function(){ o.apply(this, arguments); const box = document.querySelector('#nf99Ol .nf99-ol'), L = NF99.olL; if(!box || !L || box.querySelector('.nf100-out')) return;
  const link = L.store || L.bal; if(!link) return; const w = document.createElement('div'); w.className = 'nf100-out'; w.innerHTML = `<b class="sub">Share outside Nifti</b>${nf100OutRow(link, NF99.olMsg || link)}`; box.appendChild(w); }; }catch(e){}
// a clear "Send order link" chip right above the chat box, for customer chats
function nf100ChatChip(){
  const comp = document.querySelector('#page-messages .msg-composer'), row = comp && comp.querySelector('.composer-row'); if(!comp || !row) return;
  const id = typeof activeConvId !== 'undefined' ? activeConvId : null; let ok = false; try{ ok = id && nf88Kind(id) === 'customer'; }catch(e){}
  let chip = comp.querySelector('.nf100-olc');
  if(!ok){ if(chip) chip.remove(); return; }
  if(!chip){ chip = document.createElement('div'); chip.className = 'nf100-olc'; comp.insertBefore(chip, row); }
  if(chip.dataset.id !== String(id)){ chip.dataset.id = String(id); chip.innerHTML = `<button type="button" onclick="nf98OrderLink('${nf100E(String(id)).replace(/'/g, '')}')">${nf100Ic('bag', 16)}Send order link</button><span>They order from your items anytime</span>`; }
}
NF45_AFTER.push(page => { try{ if(page && page.id === 'page-messages') nf100ChatChip(); }catch(e){} });
try{ const o = nf88Head; nf88Head = function(){ o.apply(this, arguments); try{ nf100ChatChip(); }catch(e){} }; }catch(e){}

/* ================= 4. Invite a shop: simple, with pictures ================= */
try{ nf98Invite = async function(){
  try{ if(typeof closeUserMenu === 'function') closeUserMenu(); }catch(e){}
  let r = {code: 'DEMO24', joined: 2, waiting: 1, months: 4, shops: [{name: 'Tindahan ni Lorna', status: 'pending', use: {days: 2, records: 6, customers: 2}}, {name: 'JM Pet Shop', status: 'granted'}, {name: 'Kuya Ben Agrivet', status: 'granted'}]};
  const m = nf98Pop('nf98Inv', 'Invite a shop', `<div class="nf100-inv"><div class="nf98-empty2">Getting your invite link…</div></div>`, '', {wide: true});
  if(nf98Real()){ try{ const { data, error } = await sb.rpc('my_referral'); if(error) throw error; r = data || r; }catch(e){ const b = m.querySelector('.nf100-inv'); if(b) b.innerHTML = `<div class="nf98-empty2">Couldn't get your invite link. Check your internet and try again.</div>`; return; } }
  const link = nf98gHome() + '?ref=' + encodeURIComponent(r.code || ''), shop = nf98gShopName();
  const msg = `Hi! I use Nifti for utang, orders and stock at ${shop}. Free during beta. Sign up with my link and we both get 2 months of Pro free: ${link}`;
  NF98G.invMsg = msg; NF98G.invLink = link;
  const shops = Array.isArray(r.shops) ? r.shops : [], mo = Number(r.months) || 0;
  const pct = u => { u = u || {}; return Math.round((Math.min(4, +u.days || 0) / 4 + Math.min(10, +u.records || 0) / 10 + Math.min(3, +u.customers || 0) / 3) / 3 * 100); };
  const chip = s => s.status === 'granted' ? '<em class="g">✓ 2 months earned</em>' : s.status === 'held' ? '<em class="y">Being checked</em>' : s.status === 'rejected' ? '<em class="r">Didn\'t count</em>' : `<em class="b">Trying Nifti · ${pct(s.use)}%</em>`;
  const b = m.querySelector('.nf100-inv'); if(!b) return;
  b.innerHTML = `<div class="ih"><div class="gift">${nf100Ic('gift', 40)}</div><div><b>Give 2 months, get 2 months</b><span>Free Pro for you and a shop you know.</span></div><div class="saved"><b>${mo}</b><span>month${mo === 1 ? '' : 's'} saved</span></div></div>
    <div class="steps"><div><span class="n">1</span>${nf100Ic('send', 26)}<b>Send your link</b></div><i></i><div><span class="n">2</span>${nf100Ic('bag', 26)}<b>They use Nifti for a week</b></div><i></i><div><span class="n">3</span>${nf100Ic('gift', 26)}<b>You both get 2 months Pro</b></div></div>
    <div class="lb"><input readonly value="${nf100E(link)}" onfocus="this.select()" aria-label="Your invite link"><button type="button" class="btn btn-primary" onclick="nf98gCopy(NF98G.invLink, 'Invite link copied.')">${nf100Ic('copy', 16)}Copy</button></div>
    ${nf100OutRow(link, msg)}
    ${shops.length ? `<div class="sl"><b class="sub">Shops you invited</b>${shops.slice(0, 5).map(s => `<div class="it"><span class="av">${nf100E(String(s.name || '?').charAt(0).toUpperCase())}</span><b>${nf100E(s.name)}</b>${chip(s)}</div>`).join('')}</div>` : ''}
    <p class="fine">${nf100Ic('shield', 16)}Real shops only. A second account, the same phone or a throwaway email doesn't count.${!nf98Real() ? ' (Demo: example link.)' : ''}</p>`;
}; window.nf98Invite = nf98Invite; }catch(e){}

/* ================= 5. What your customers see: a live-looking preview ================= */
function nf100Preview(){
  const shop = nf98gShopName(), first = shop.split(' ')[0];
  const body = `<div class="nf100-pv">
    <div class="ph"><div class="scr">
      <div class="top"><span class="lg">${nf100E(first.charAt(0))}</span><div><b>${nf100E(shop)}</b><small>Your account with us</small></div></div>
      <div class="bal"><small>You owe</small><b>₱12,240</b><span class="due">Due Dec 6 · 2 bills</span></div>
      <div class="pay"><span class="gc">Pay with GCash</span><span class="bk">Bank transfer</span></div>
      <div class="paid">I've paid · send screenshot</div>
      <div class="ln"><span>Order 0855 · 20 bags</span><b>₱8,400</b></div><div class="ln"><span>Order 0861 · 2 items</span><b>₱3,840</b></div>
      <div class="ft"><b>Run a shop too?</b><span>Track your own utang free.</span><em>Start free</em><small>Sent with <b>Nifti</b> · Get yours free</small></div>
    </div></div>
    <div class="pts">
      <div class="pt"><span class="no">1</span><div><b>Your name on top</b><span>It looks like your own app. Customers trust it.</span></div></div>
      <div class="pt"><span class="no">2</span><div><b>Always the right balance</b><span>No more "magkano na ba?" messages.</span></div></div>
      <div class="pt"><span class="no">3</span><div><b>Pay in one tap</b><span>GCash or bank, then "I've paid" with a screenshot. You confirm.</span></div></div>
      <div class="pt g"><span class="no">4</span><div><b>Free advertising</b><span>Every bill you send invites more shops to Nifti. That's how it stays free.</span></div></div>
      <a class="nf100-try" href="${nf100E(appBaseUrl() + '#st/demo')}" target="_blank" rel="noopener">${nf100Ic('eye', 18)}Open a live example</a>
    </div></div>`;
  nf98Pop('nf100PvPop', 'What your customers see', body, '', {wide: true});
}
window.nf100Preview = nf100Preview; try{ nf99SeeFooter = nf100Preview; window.nf99SeeFooter = nf100Preview; }catch(e){}

/* ================= 6. Grow your shop: short, punchy, bigger ================= */
try{ nf99Grow = function(){
  const card = (ic, t, s, a, tag) => `<button type="button" class="gc" onclick="${a}"><span class="gi">${nf100Ic(ic, 26)}</span><span class="gt"><b>${t}</b><small>${s}</small></span>${tag ? `<em>${tag}</em>` : '<span class="tg0"></span>'}<span class="ar" aria-hidden="true">›</span></button>`;
  const body = `<div class="nf100-grow">
    ${card('bag', 'Your order link', 'Customers order anytime. No calls, no typos.', 'nf100StoreShare()', 'Most used')}
    ${card('qr', 'QR poster', 'Tape it up. Customers scan and order.', 'nf98Kit()')}
    ${card('gift', 'Invite a shop', 'You both get 2 months of Pro free.', 'nf98Invite()', '2 months free')}
    ${card('star', 'Month highlights', 'Your best sellers, ready to post.', 'nf100Share()', 'New')}
    ${card('eye', 'What customers see', 'Bills that look pro get paid faster.', 'nf100Preview()')}</div>`;
  nf98Pop('nf99GrowPop', 'Grow your shop', body, '', {wide: true});
}; window.nf99Grow = nf99Grow; }catch(e){}

/* ================= 7. Sidebar: Grow your shop is a normal item under Selling & delivery; Tucked away goes last ================= */
try{ nf99GrowNav = function(){
  const sb2 = document.querySelector('#view-app .sidebar'); if(!sb2) return;
  sb2.querySelectorAll('.nf99-gnav').forEach(x => x.remove());
  if(!nf99Owner()){ sb2.querySelectorAll('.nf100-gnav').forEach(x => x.remove()); return; }
  if(sb2.querySelector('.nf100-gnav')) return;
  const ref = sb2.querySelector('.nav-item[data-page="store"]') || sb2.querySelector('.nav-item[data-page="routes"]'); if(!ref) return;
  const it = ref.cloneNode(true); it.classList.remove('active', 'nf98-tuck'); it.classList.add('nf100-gnav'); ['data-page', 'id', 'href', 'onclick', 'aria-current', 'title'].forEach(a => it.removeAttribute(a));
  it.setAttribute('role', 'button'); it.setAttribute('tabindex', '0'); it.onclick = e => { e.preventDefault(); e.stopPropagation(); nf99Grow(); };
  it.innerHTML = `${nf100Ic('grow', 18)}<span class="nav-label">Grow your shop</span>`;
  ref.insertAdjacentElement('afterend', it);
}; window.nf99GrowNav = nf99GrowNav; }catch(e){}
function nf100TuckLast(){ const sb2 = document.querySelector('#view-app .sidebar'); if(!sb2) return; const g = sb2.querySelector('.nf98-tg'); if(!g) return;
  const nav = g.parentElement, last = [...nav.children].filter(x => x !== g).pop(); if(last && g.previousElementSibling !== last) last.insertAdjacentElement('afterend', g); }
NF45_AFTER.push(() => { try{ nf99GrowNav(); nf100TuckLast(); }catch(e){} });
setInterval(() => { try{ nf100TuckLast(); }catch(e){} }, 5000);
setTimeout(() => { try{ nf99GrowNav(); nf100TuckLast(); }catch(e){} }, 2600);
