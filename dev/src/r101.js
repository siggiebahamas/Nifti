/* ================= Round 101 ================= */
function nf101E(s){ return nf99E(s); }
function nf101Demo(){ return !(typeof myBusiness !== 'undefined' && myBusiness); }
// no "shining" ray icons anywhere in the app: the ray icon becomes a plain check-in-a-circle
(function(){ const ok = '<circle cx="12" cy="12" r="9"/><path d="m8 12.5 3 3 5-6.5"/>';
  try{ NF99I.spark = ok; }catch(e){} try{ NF98QI.spark = ok; }catch(e){} try{ NF100I.spark = ok; }catch(e){} try{ if(typeof NF85I !== 'undefined' && NF85I.spark) NF85I.spark = ok; }catch(e){} })();

/* ---------- 1. Today's list: a row is ticked only when the work is really done ---------- */
// Rows that Nifti can check by itself never take a manual tick. They turn green when the job is finished
// (payment confirmed, order handled, reminders sent, order to the supplier placed, day closed...).
// Only advice rows (nothing to verify) can be ticked by hand.
const NF101_MANUAL = new Set(['prices', 'focus']);
function nf101SeenKey(){ return 'nifti-seen:' + ((typeof myBusiness !== 'undefined' && myBusiness && myBusiness.id) || 'demo') + ':' + nf99Today(); }
function nf101Seen(){ try{ return JSON.parse(localStorage.getItem(nf101SeenKey()) || '{}') || {}; }catch(e){ return {}; } }
function nf101SeenSave(o){ try{ localStorage.setItem(nf101SeenKey(), JSON.stringify(o)); }catch(e){} }
// still on the list, but the part that needed you is finished
function nf101Proven(x){
  try{
    const b = window._nf86B || {};
    if(x.k === 'late' || x.k === 'due'){
      const rows = nf82CollectRows(); let want;
      if(x.k === 'late') want = rows.filter(g => (g.maxLate || 0) > 0);
      else { const names = new Set((b.dueToday || []).map(g => g.name)); want = rows.filter(g => names.has(g.name)); }
      return want.length > 0 && want.every(g => g.sent || g.promised);
    }
    if(x.k === 'reorder'){
      const low = b.low || []; if(!low.length || typeof purchaseOrders === 'undefined') return false;
      const mine = purchaseOrders.filter(o => o && o.status !== 'cancelled' && o.buyerId === ME_BUYER && String(o.createdAt || o.date || '').slice(0, 10) === APP_TODAY);
      if(!mine.length) return false; const txt = JSON.stringify(mine.map(o => o.items || o.lines || [])).toLowerCase();
      return low.every(l => txt.includes(String(l.name || '').toLowerCase()));
    }
  }catch(e){}
  return false;
}
function nf101List(){
  const live = nf99Items(), seen = nf101Seen(), manual = nf99Done(); let ch = false, n = Object.keys(seen).length;
  live.forEach(x => { const v = seen[x.k];
    if(!v){ seen[x.k] = {o: n++, t: x.t, s: x.s, ic: x.ic, tone: x.tone}; ch = true; }
    else if(v.t !== x.t || v.s !== x.s){ v.t = x.t; v.s = x.s; ch = true; } });
  if(ch) nf101SeenSave(seen);
  const liveK = new Set(live.map(x => x.k));
  const DONE_TXT = {late: 'Reminders sent to everyone late', due: 'Reminders sent', reorder: 'Order sent to your supplier'};
  const rows = live.map(x => { const man = NF101_MANUAL.has(x.k), done = man ? manual.has(x.k) : nf101Proven(x);
    return {x: done && DONE_TXT[x.k] ? Object.assign({}, x, {s: DONE_TXT[x.k]}) : x, done, manual: man}; });
  // finished and gone from the list: it stays, with its green check, for the rest of the day
  Object.keys(seen).forEach(k => { if(liveK.has(k)) return; const v = seen[k]; rows.push({x: {k, t: v.t, s: 'Finished today', ic: v.ic, tone: v.tone, a: ''}, done: true, gone: true}); });
  rows.sort((a, c) => ((seen[a.x.k] || {}).o || 0) - ((seen[c.x.k] || {}).o || 0));
  return rows;
}
const NF101_CK = '<path d="M20 6 9 17l-5-5"/>';
try{ nf99Row = function(x, done, first, r){
  r = r || {}; const k = nf101E(x.k), act = x.a || '';
  const ck = done
    ? (r.manual ? `<button type="button" class="ck" role="checkbox" aria-checked="true" aria-label="Mark not done" onclick="nf99Tick('${k}')">${nf99Ic(NF101_CK, 15)}</button>` : `<span class="ck" role="img" aria-label="Done">${nf99Ic(NF101_CK, 15)}</span>`)
    : (r.manual ? `<button type="button" class="ck" role="checkbox" aria-checked="false" aria-label="Mark done" onclick="nf99Tick('${k}')">${nf99Ic(NF101_CK, 15)}</button>`
      : `<button type="button" class="ck nf101-auto" aria-label="${nf101E(x.b || 'Open')}: ticks itself when it's done" title="Ticks itself when it's done" onclick="${act}">${nf99Ic(NF101_CK, 15)}</button>`);
  const right = done ? `<span class="nf101-dn">${nf99Ic(NF101_CK, 14)}Done</span>` : `<button type="button" class="nf82-btn ${first ? 'p' : 's'} go" onclick="${act}">${nf101E(x.b)}</button>`;
  return `<div class="nf99-r t-${x.tone}${done ? ' ok' : ''}${first ? ' nf101-first' : ''}" data-k="${k}">${ck}<span class="ic">${nf99Ic(x.ic, 18)}</span><div class="w"><b>${nf101E(x.t)}</b><small>${nf101E(x.s)}</small></div>${right}</div>`; }; }catch(e){}
try{ nf99TodayHtml = function(){
  let rows = nf101List(); const b = window._nf86B || {}, good = nf99Good();
  if(nf101Demo()) rows = rows.slice(0, 5); // demo: at most 5 examples, kept in the same order all day
  const n = rows.length, d = rows.filter(r => r.done).length, pct = n ? Math.round(d / n * 100) : 0;
  const firstOpen = rows.find(r => !r.done), shown = rows.slice(0, 5), hidden = rows.slice(5);
  const how = firstOpen && firstOpen.x.how ? `<details class="how"><summary>How to do "${nf101E(firstOpen.x.t)}"</summary>${firstOpen.x.why ? `<p>${nf101E(firstOpen.x.why)}</p>` : ''}<ol>${firstOpen.x.how.map(h => `<li>${nf101E(h)}</li>`).join('')}</ol></details>` : '';
  const row = r => nf99Row(r.x, r.done, r === firstOpen, r);
  return `<div class="h"><span class="sun" aria-hidden="true">${nf99Ic(NF99I.sun, 22)}</span><div class="ht"><h2 id="nf99TodayH">Today's list</h2><p>${n ? (d === n ? 'All done for today. New payments, orders and messages show up here.' : 'Most urgent first. Each one ticks itself when it\'s done.') : 'Nothing needs you right now. New payments, orders and messages show up here.'}</p></div>
      ${n ? `<div class="pg" aria-live="polite"><b>${d && d === n ? 'All done' : `${d} of ${n} done`}</b><i><s style="width:${pct}%"></s></i></div>` : ''}</div>
    ${n ? `<div class="l nf101-l">${shown.map(row).join('')}</div>` : `<div class="clear">${nf99Ic(NF99I.spark, 22)}<span>You're on top of everything today.</span></div>`}
    ${hidden.length ? `<div class="l more${NF99.more ? ' on' : ''}" id="nf99More">${hidden.map(row).join('')}</div><button type="button" class="nf99-mb" aria-expanded="${NF99.more}" onclick="nf99MoreToggle(this)">${NF99.more ? 'Show less' : `${hidden.length} more when you have time`}<span aria-hidden="true">${NF99.more ? '▴' : '▾'}</span></button>` : ''}
    ${how}
    ${good.length ? `<div class="good">${nf99Ic(NF101_CK, 16)}<span><b>Going well:</b> ${good.map(nf101E).join(' · ')}</span></div>` : ''}
    ${b.tip ? `<div class="tip">${nf99Ic(NF99I.bulb, 16)}<span><b>Tip from Nifti:</b> ${nf101E(b.tip)}</span></div>` : ''}`; }; }catch(e){}
// a manual tick changes only that row (no redraw, nothing moves)
try{ nf99Tick = function(k){ if(!NF101_MANUAL.has(k)) return; const was = nf99Done().has(k); nf99SetDone(k, !was);
  const el = document.getElementById('nf99Today'); if(el){ el.dataset.k = ''; try{ nf99TodayPaint(true); }catch(e){} }
  if(!was) nf84Undo('Done. Nice one!', () => { nf99SetDone(k, false); const e2 = document.getElementById('nf99Today'); if(e2){ e2.dataset.k = ''; try{ nf99TodayPaint(true); }catch(er){} } }, 5, 'Undo'); }; window.nf99Tick = nf99Tick; }catch(e){}

/* ---------- 2. Month highlights card: calm, roomy, no rays; can be hidden until next month ---------- */
function nf101HiKey(){ return 'nifti-hihide:' + ((typeof myBusiness !== 'undefined' && myBusiness && myBusiness.id) || 'demo'); }
function nf101HiHide(){ try{ localStorage.setItem(nf101HiKey(), String(APP_TODAY).slice(0, 7)); }catch(e){} const el = document.getElementById('nf100Hi'); if(el) el.remove();
  try{ nf84Undo('Hidden until next month. It is still in Grow your shop.', () => { try{ localStorage.removeItem(nf101HiKey()); }catch(e){} try{ nf99MoneyPaint(); }catch(e){} }, 6, 'Undo'); }catch(e){} }
window.nf101HiHide = nf101HiHide;
// the card itself is drawn by nf99MoneyPaint in r100.js (edited there so only one function writes it)

/* ---------- 3. Stock page: small restock ring instead of "20% of 80" text ---------- */
function nf101StockTidy(){
  const pg = document.querySelector('#page-inventory.active'); if(!pg) return;
  pg.querySelectorAll('td.nf94-rc > small').forEach(sm => { const t = sm.textContent.trim(), m = t.match(/^(\d+)%\s+of\s+([\d,]+)/); if(!m || sm.dataset.nf101 === t) return;
    const p = Math.max(0, Math.min(100, Number(m[1])));
    sm.innerHTML = `<i class="nf101-ring" style="--p:${p}" aria-hidden="true"></i>${p}%`; sm.dataset.nf101 = sm.textContent.trim(); sm.title = `Restock when ${p}% of the full level (${m[2]}) is left`; sm.setAttribute('aria-label', sm.title); });
}
try{ NF45_AFTER.push(() => { try{ nf101StockTidy(); }catch(e){} }); }catch(e){}

/* ---------- 4. Delivery orders: the same big green "New order" on both sides ---------- */
function nf101NewBtns(){
  document.querySelectorAll('#view-app .app-page.active .nf20-ch > .nf20-new').forEach(b => { const cust = /nfoNew\(true/.test(b.getAttribute('onclick') || '');
    const want = cust ? 'New customer order' : 'New supplier order'; if(b.dataset.nf101 === want) return;
    b.innerHTML = `<span class="pl" aria-hidden="true"><svg viewBox="0 0 24 24" width="16" height="16"><path d="M12 5v14M5 12h14" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/></svg></span>${want}`; b.dataset.nf101 = want; b.setAttribute('aria-label', want); });
}
try{ NF45_AFTER.push(() => { try{ nf101NewBtns(); }catch(e){} }); }catch(e){}

/* ---------- 5. Share buttons that open properly everywhere ---------- */
function nf101Mobile(){ return /Android|iPhone|iPad|iPod/i.test(navigator.userAgent || ''); }
// a real link click opens a normal new tab (window.open with features opened a small popup window)
function nf101Open(url){ try{ const a = document.createElement('a'); a.href = url; a.target = '_blank'; a.rel = 'noopener'; document.body.appendChild(a); a.click(); setTimeout(() => { if(a.parentNode) a.parentNode.removeChild(a); }, 500); }catch(e){ location.href = url; } }
async function nf101Share(kind, link, msg){
  link = link || ''; msg = msg || link;
  if(kind === 'fb'){
    if(nf101Mobile() && navigator.share){ try{ await navigator.share({text: msg, url: link}); return; }catch(e){ if(e && e.name === 'AbortError') return; } }
    try{ await navigator.clipboard.writeText(msg); }catch(e){}
    nf101Open('https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent(link) + '&quote=' + encodeURIComponent(msg));
    showToast('Facebook opened in a new tab. Your message is copied: paste it in your post.', 'success'); return; }
  if(kind === 'wa'){ nf101Open('https://api.whatsapp.com/send?text=' + encodeURIComponent(msg)); return; }
  if(kind === 'vb'){
    try{ await navigator.clipboard.writeText(msg); }catch(e){}
    if(nf101Mobile()){ location.href = 'viber://forward?text=' + encodeURIComponent(msg); showToast('Opening Viber. The message is also copied.', 'success'); }
    else showToast('Message copied. Open Viber and paste it in a chat or group.', 'success');
    return; }
  if(kind === 'mail'){ location.href = 'mailto:?subject=' + encodeURIComponent('From ' + nf98gShopName()) + '&body=' + encodeURIComponent(msg); return; }
  if(kind === 'copy'){ nf98gCopy(msg, 'Message and link copied. Paste it anywhere.'); return; }
  if(kind === 'qr'){ nf100SaveQr(link); return; }
}
window.nf101Share = nf101Share;
const NF101_SH = {};
try{ nf100OutRow = function(link, msg){
  const id = 'S' + Math.random().toString(36).slice(2, 8); NF101_SH[id] = {link, msg: msg || link};
  const b = (k, ic, t, cls) => `<button type="button" class="sb ${cls}" onclick="nf101Share('${k}', NF101_SH['${id}'].link, NF101_SH['${id}'].msg)"><span class="si">${nf100Ic(ic, 19)}</span><span class="st">${t}</span></button>`;
  return `<div class="nf101-sh"><div class="r1">${b('fb', 'fb', 'Facebook', 'fb')}${b('wa', 'wa', 'WhatsApp', 'wa')}${b('vb', 'vb', 'Viber', 'vb')}</div>
    <div class="r2">${b('mail', 'mail', 'Email', 'n')}${b('copy', 'copy', 'Copy message', 'n')}${b('qr', 'qr', 'Save QR', 'n')}</div></div>`; }; window.nf100OutRow = nf100OutRow; }catch(e){}

/* ---------- 6. Invite a shop: clear offer, 3 big steps, a list that stays tidy with 40 invites ---------- */
const NF101_INV = {r: null, q: '', all: false};
function nf101InvPct(u){ u = u || {}; return Math.round((Math.min(4, +u.days || 0) / 4 + Math.min(10, +u.records || 0) / 10 + Math.min(3, +u.customers || 0) / 3 + Math.min(500, +u.sales || 0) / 500) / 4 * 100); }
function nf101InvChip(s){
  if(s.status === 'granted') return '<em class="g">2 months earned</em>';
  if(s.status === 'held') return '<em class="y">Being checked</em>';
  if(s.status === 'rejected') return `<em class="r">${({inactive: 'Stopped using Nifti', email: "Email didn't count", same_device: 'Same phone as you', same_device_ring: 'Same phone as another invite', same_owner: 'Same owner', banned: 'Not allowed', banned_after: 'Not allowed', founder: "Didn't count", self: "That's you"})[s.why] || "Didn't count"}</em>`;
  return `<em class="b">Trying Nifti · ${nf101InvPct(s.use)}%</em>`; }
function nf101InvList(){
  const r = NF101_INV.r || {}, shops = Array.isArray(r.shops) ? r.shops : [], q = NF101_INV.q.trim().toLowerCase();
  const f = q ? shops.filter(s => String(s.name || '').toLowerCase().includes(q)) : shops, show = NF101_INV.all || q ? f : f.slice(0, 4);
  return `${show.map(s => `<div class="it"><span class="av">${nf101E(String(s.name || '?').charAt(0).toUpperCase())}</span><b>${nf101E(s.name)}</b>${nf101InvChip(s)}</div>`).join('') || '<p class="none">No shop by that name.</p>'}
    ${!q && f.length > 4 ? `<button type="button" class="more" onclick="NF101_INV.all=!NF101_INV.all; nf101InvListPaint()">${NF101_INV.all ? 'Show fewer' : `See all ${f.length}`}</button>` : ''}`; }
function nf101InvListPaint(){ const el = document.getElementById('nf101InvL'); if(el) el.innerHTML = nf101InvList(); }
window.nf101InvListPaint = nf101InvListPaint;
try{ nf98Invite = async function(){
  try{ if(typeof closeUserMenu === 'function') closeUserMenu(); }catch(e){}
  let r = {code: 'DEMO24', joined: 2, waiting: 1, total: 3, months: 4, cap_left: 8, shops: [{name: 'Tindahan ni Lorna', status: 'pending', use: {days: 2, records: 6, customers: 2, sales: 320}}, {name: 'JM Pet Shop', status: 'granted'}, {name: 'Kuya Ben Agrivet', status: 'granted'}]};
  const m = nf98Pop('nf98Inv', 'Invite a shop', `<div class="nf101-inv"><div class="nf98-empty2">Getting your invite link…</div></div>`, '', {wide: true});
  if(nf98Real()){ try{ const { data, error } = await sb.rpc('my_referral'); if(error) throw error; r = data || r; }catch(e){ const b0 = m.querySelector('.nf101-inv'); if(b0) b0.innerHTML = `<div class="nf98-empty2">Couldn't get your invite link. Check your internet and try again.</div>`; return; } }
  NF101_INV.r = r; NF101_INV.q = ''; NF101_INV.all = false;
  const link = nf98gHome() + '?ref=' + encodeURIComponent(r.code || '');
  const msg = `Hi! Nifti keeps my utang, orders and stock in one app. Free during beta. Join with my link and we both get 2 months of Pro: ${link}`;
  NF98G.invMsg = msg; NF98G.invLink = link;
  const shops = Array.isArray(r.shops) ? r.shops : [], mo = Number(r.months) || 0, joined = Number(r.joined) || 0, waiting = Number(r.waiting) || 0, total = Number(r.total) || shops.length;
  const b = m.querySelector('.nf101-inv'); if(!b) return;
  b.innerHTML = `<div class="hero"><div class="tix" aria-hidden="true"><span class="t1"><b>2</b><small>months</small></span><span class="t2"><b>2</b><small>months</small></span></div>
      <div class="ht"><b>Give 2 months. Get 2 months.</b><span>A shop you know joins and uses Nifti for a week. You both get 2 months of Pro free.</span></div>
      <div class="sv"><b>${mo}</b><small>month${mo === 1 ? '' : 's'} saved</small></div></div>
    <ol class="steps"><li><span class="n">1</span><span class="ic">${nf100Ic('send', 22)}</span><b>Send your link</b><small>On Viber, Messenger or text</small></li>
      <li><span class="n">2</span><span class="ic">${nf100Ic('bag', 22)}</span><b>They use Nifti for a week</b><small>Real sales to real customers</small></li>
      <li><span class="n">3</span><span class="ic">${nf100Ic('gift', 22)}</span><b>You both get 2 months</b><small>Saved in both accounts</small></li></ol>
    <div class="lb"><input readonly value="${nf101E(link)}" onfocus="this.select()" aria-label="Your invite link"><button type="button" class="btn btn-primary" onclick="nf98gCopy(NF98G.invLink, 'Invite link copied.')">${nf100Ic('copy', 16)}Copy link</button></div>
    ${nf100OutRow(link, msg)}
    ${total ? `<div class="sl"><div class="slh"><b>Shops you invited</b><span class="tl"><em class="g">${joined} earned</em><em class="b">${waiting} trying</em>${total - joined - waiting > 0 ? `<em class="r">${total - joined - waiting} didn't count</em>` : ''}</span></div>
      ${shops.length > 6 ? `<input class="sq" type="search" placeholder="Find a shop" aria-label="Find a shop you invited" oninput="NF101_INV.q=this.value; nf101InvListPaint()">` : ''}
      <div class="ls" id="nf101InvL">${nf101InvList()}</div></div>` : ''}
    <details class="fair"><summary>${nf100Ic('shield', 16)}How we keep it fair</summary><ul>
      <li>The new shop must sell to at least 3 real customers on 4 different days. Orders with you don't count.</li>
      <li>Same phone, same GCash number, same email inbox or a throwaway email doesn't count.</li>
      <li>Several invites from one place are checked by a person before months are given.</li>
      <li>Up to 12 free months from invites. Up to 5 new rewards a month.</li></ul></details>
    ${!nf98Real() ? '<p class="demo">Demo: example link and shops.</p>' : ''}`;
}; window.nf98Invite = nf98Invite; }catch(e){}

/* ---------- 7. Root fix: window.open(url, '_blank', 'noopener') opened a small popup window, not a tab ----------
   Any features string makes browsers open a popup. When the only "features" are noopener/noreferrer,
   open a normal tab instead and cut the link back to this page by hand. */
(function(){ const orig = window.open; if(!orig || orig._nf101) return;
  const fixed = function(url, target, features){
    if(typeof features === 'string' && features.trim() && features.split(',').every(f => /^\s*(noopener|noreferrer)\s*$/i.test(f))){
      const w = orig.call(window, url, target || '_blank'); try{ if(w) w.opener = null; }catch(e){} return w; }
    return orig.apply(window, arguments); };
  fixed._nf101 = true; window.open = fixed; })();
// Viber everywhere: on a phone open Viber with the message; on a computer copy it (viber:// does nothing there)
try{ nf98gViber = function(text){ return nf101Share('vb', '', text); }; window.nf98gViber = nf98gViber; }catch(e){}
