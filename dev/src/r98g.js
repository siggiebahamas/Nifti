/* ===== Round 98 growth: free beta · invite a shop · "Sent with Nifti" on every page customers see · their shops in one list · order link in chat · QR poster kit · Monday money recap + report card · first win after sign-up · items shops like yours carry ===== */
const NF98G = {claimed: false, rcHide: false, first: null, kitText: null};
const NF98GI = {
  gift: '<rect x="3" y="8" width="18" height="13" rx="2"/><path d="M12 8v13M3 12h18M12 8S10.5 3 7.5 3 4.5 6.5 7 8M12 8s1.5-5 4.5-5 3 3.5.5 5"/>',
  share: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4"/>',
  copy: '<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/>',
  qr: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3h-3zM20 14v.01M14 20h.01M17 20h4v-3"/>',
  print: '<path d="M6 9V2h12v7"/><rect x="2" y="9" width="20" height="8" rx="2"/><path d="M6 14h12v8H6z"/>',
  chat: '<path d="M21 11.5a8.4 8.4 0 0 1-12.3 7.4L3 21l2.1-5.7A8.4 8.4 0 1 1 21 11.5z"/>',
  store: '<path d="M3 9 5 3h14l2 6"/><path d="M3 9a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0"/><path d="M5 12v9h14v-9"/>',
  img: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-5-5L5 21"/>',
  ok: '<path d="M20 6 9 17l-5-5"/>',
  bell: '<path d="M6 8a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10 21a2 2 0 0 0 4 0"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/>',
  link: '<path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/>'
};
function nf98gE(s){ return nf98qE(s); }
function nf98gP(n){ return nf98qP(n); }
function nf98gIso(d){ const p = n => String(n).padStart(2, '0'); return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()); }
function nf98gAdd(iso, n){ const d = new Date(String(iso).slice(0, 10) + 'T12:00:00'); d.setDate(d.getDate() + n); return nf98gIso(d); }
function nf98gShopName(){ try{ return myBusiness ? myBusiness.name : nf22Shop().name; }catch(e){ return 'Dela Cruz Hardware'; } }
function nf98gHome(src){ return appBaseUrl() + (src ? '?src=' + encodeURIComponent(src) : ''); }
async function nf98gCopy(text, ok){
  try{ if(typeof nf33RCopy === 'function') await nf33RCopy(text); else await navigator.clipboard.writeText(text); showToast(ok || 'Copied.', 'success'); }
  catch(e){ showToast("Couldn't copy. Press and hold the text to copy it.", 'warn'); }
}
function nf98gViber(text){ location.href = 'viber://forward?text=' + encodeURIComponent(text); }

/* ---------- 1. Beta is free for everyone: no pay step, no "I've paid", no plan popup after sign-up ---------- */
try{ localStorage.removeItem('nifti-want-plan'); }catch(e){}
try{ nf74Beta = function(){ return true; }; }catch(e){}
try{ nf74PlanDemo = function(){ try{ nf26ClosePlans(); }catch(e){} navigate('login'); try{ nf20ToSignup(); }catch(e){} }; }catch(e){}
try{ nf26Choose = function(){ if(!nf98Real()){ nf74PlanDemo(); return; } showToast('Everything is free during beta. Nothing to pay.', 'success'); }; }catch(e){}
try{ const o = nf26OpenPlans; nf26OpenPlans = function(pick, note){ return o.call(this, null, note); }; }catch(e){}
try{ nf26PlanLine = function(){ let s = {}; try{ s = nf26PlanNow(); }catch(e){} return s.pilot ? 'Business access · Beta — Free' : 'Beta: every feature is free for everyone'; }; }catch(e){}
try{ const o = nf26PaintPlans; nf26PaintPlans = function(){ if(NF26P.step === 'pay') NF26P.step = 'plans'; const r = o.apply(this, arguments); try{ nf98gPlans(); }catch(e){} return r; }; }catch(e){}
function nf98gPlans(){
  const ov = document.getElementById('nf26Plans'); if(!ov) return;
  ov.querySelectorAll('button[onclick^="nf26Choose"]').forEach(b => { b.textContent = nf98Real() ? 'Free during beta' : 'Start free'; b.classList.add('nf98-betab'); });
  if(!ov.querySelector('.nf98-betaban')){ const sh = ov.querySelector('.nf20-sh'); if(sh) sh.insertAdjacentHTML('afterend', `<div class="nf98-betaban">${nf98Ic(NF98GI.gift, 22)}<div><b>Beta: every feature is free for everyone.</b><span>No payment and no card. The prices below only start after beta, and we will tell you well before then.</span></div></div>`); }
}
try{ if(typeof renderBillingSettings === 'function' && !renderBillingSettings._nf98g){ const o = renderBillingSettings; const w = async function(){ const r = await o.apply(this, arguments); try{ const sp = document.querySelector('#billingPlanContent .nf26-set span'); if(sp) sp.textContent = `Nothing to pay during beta. After beta: Pro ${nf98gPlanPeso('pro')} a month · Business ${nf98gPlanPeso('business')} a month. You choose then.`; const b = document.querySelector('#billingPlanContent .nf26-set .btn'); if(b) b.textContent = 'See what each plan has'; }catch(e){} return r; }; Object.keys(o).forEach(k => { w[k] = o[k]; }); w._nf98g = 1; renderBillingSettings = w; window.renderBillingSettings = w; } }catch(e){}

function nf98gPlanPeso(k){ try{ const p = NF26_PLANS.find(x => x.k === k); return '₱' + Number(p.m).toLocaleString('en-PH'); }catch(e){ return k === 'pro' ? '₱990' : '₱2,490'; } }
try{ const o = nf74PlanOffer; nf74PlanOffer = function(){ return String(o.apply(this, arguments) || '').replace(/₱2,990/g, nf98gPlanPeso('business')); }; }catch(e){}

/* ---------- 2. Where they came from: ?ref= (invite), ?src= / ?shop= (which page sent them) ---------- */
(function(){
  try{
    const q = new URLSearchParams(location.search), ref = (q.get('ref') || '').trim().toUpperCase(), src = (q.get('src') || '').trim(), shop = (q.get('shop') || '').trim();
    if(/^[A-Z0-9]{4,12}$/.test(ref)) localStorage.setItem('nifti-ref', ref);
    if(src && /^[a-z0-9_-]{2,24}$/i.test(src) && !localStorage.getItem('nifti-src')) localStorage.setItem('nifti-src', JSON.stringify({src, shop: shop.slice(0, 60), at: new Date().toISOString()}));
  }catch(e){}
})();
async function nf98gClaim(){
  if(NF98G.claimed || !nf98Real() || Date.now() - (NF98G.claimT || 0) < 60000) return; NF98G.claimT = Date.now(); let code = null; try{ code = localStorage.getItem('nifti-ref'); }catch(e){} if(!code){ NF98G.claimed = true; return; }
  NF98G.claimed = true;
  try{
    const { data, error } = await sb.rpc('claim_referral', {p_code: code}); if(error) throw error;
    try{ localStorage.removeItem('nifti-ref'); }catch(e){}
    if(data && data.ok) showToast(`Welcome! You and ${data.by || 'the shop that invited you'} each get 2 free months of Pro after beta.`, 'success');
  }catch(e){ NF98G.claimed = false; }
}

/* ---------- 3. Invite a shop: both get 2 months of Pro free after beta (never cash) ---------- */
async function nf98Invite(){
  try{ if(typeof closeUserMenu === 'function') closeUserMenu(); }catch(e){}
  let r = {code: 'DEMO24', joined: 2, months: 4, invited_by: null};
  NF98G.invMsg = null; NF98G.invLink = null;
  const foot = `<button type="button" class="btn btn-primary" onclick="if(NF98G.invMsg) nf98gViber(NF98G.invMsg)">${nf98Ic(NF98GI.chat, 16)}Send on Viber</button>${navigator.share ? `<button type="button" class="btn btn-outline" onclick="if(NF98G.invMsg) navigator.share({text: NF98G.invMsg}).catch(() => {})">${nf98Ic(NF98GI.share, 16)}Share another way</button>` : `<button type="button" class="btn btn-outline" onclick="if(NF98G.invMsg) nf98gCopy(NF98G.invMsg, 'Message copied. Paste it in any chat.')">${nf98Ic(NF98GI.copy, 16)}Copy message</button>`}`;
  const m = nf98Pop('nf98Inv', 'Invite a shop you know', `<div class="nf98-inv"><div class="nf98-empty2">Getting your invite link…</div></div>`, foot);
  if(nf98Real()){ try{ const { data, error } = await sb.rpc('my_referral'); if(error) throw error; r = data || r; }catch(e){ const b = m.querySelector('.nf98-inv'); if(b) b.innerHTML = `<div class="nf98-empty2">Couldn't get your invite link. Check your internet and try again.</div>`; return; } }
  const link = nf98gHome() + '?ref=' + encodeURIComponent(r.code || ''), shop = nf98gShopName();
  const msg = `Hi! I use Nifti to track utang, orders and stock for ${shop}. Free during beta. Sign up with my link and we both get 2 months of Pro free after beta: ${link}`;
  NF98G.invMsg = msg; NF98G.invLink = link;
  const b = m.querySelector('.nf98-inv'); if(!b) return;
  const j = Number(r.joined) || 0, mo = Number(r.months) || 0;
  b.innerHTML = `<div class="nf98-invh"><span class="ic">${nf98Ic(NF98GI.gift, 26)}</span><div><b>You both get 2 months of Pro free</b><span>When a shop signs up with your link, you each get 2 free months of Pro after beta. It's plan time, not cash. Up to 12 months for you.</span></div></div>
    <div class="nf98-invs"><div><b>${j}</b><span>shop${j === 1 ? '' : 's'} joined with your link</span></div><div><b>${mo}</b><span>free month${mo === 1 ? '' : 's'} of Pro waiting</span></div></div>
    <label class="nf98-fl" for="nf98InvLink">Your invite link</label>
    <div class="nf98-linkbox"><input id="nf98InvLink" readonly value="${nf98gE(link)}" onfocus="this.select()"><button type="button" class="btn btn-outline" onclick="nf98gCopy(NF98G.invLink, 'Invite link copied.')">${nf98Ic(NF98GI.copy, 16)}Copy</button></div>
    <label class="nf98-fl" for="nf98InvMsg">Message they get</label>
    <textarea id="nf98InvMsg" rows="4" oninput="NF98G.invMsg=this.value">${nf98gE(msg)}</textarea>
    ${r.invited_by ? `<p class="nf98-note">You joined with ${nf98gE(r.invited_by)}'s link, so your 2 months are already counted.</p>` : ''}
    ${!nf98Real() ? '<p class="nf98-note">Demo: this is an example link.</p>' : ''}`;
}

/* ---------- 4. Footer on every page a customer sees: "Run a shop too?" + "Sent with Nifti · Get yours free" ---------- */
function nf98gMyShops(){ try{ const a = JSON.parse(localStorage.getItem('nifti-my-shops') || '[]'); return Array.isArray(a) ? a : []; }catch(e){ return []; } }
function nf98gSaveShop(name, bal){
  name = String(name || '').trim(); if(!name || /^#st\/demo|#ut\/demo/.test(location.hash)) return;
  try{ const a = nf98gMyShops().filter(x => x.n !== name); a.unshift({n: name.slice(0, 80), u: location.href.slice(0, 300), b: Number(bal) || 0, at: new Date().toISOString().slice(0, 10)}); localStorage.setItem('nifti-my-shops', JSON.stringify(a.slice(0, 20))); }catch(e){}
}
function nf98gFootHtml(kind, cta){
  const shops = nf98gMyShops(), home = nf98gHome(kind);
  return `<div class="nf98-pf" data-k="${nf98gE(kind)}">
    ${cta ? `<div class="cta"><span class="ic">${nf98Ic(NF98GI.store, 22)}</span><div><b>Run a shop too?</b><span>Track your own utang free. Reminders go out for you.</span></div><a class="btn btn-primary" href="${nf98gE(home)}#signup">Start free</a></div>` : ''}
    ${shops.length >= 2 ? `<button type="button" class="nf98-pf-shops" onclick="nf98Shops()">${nf98Ic(NF98GI.users, 16)}Your shops on Nifti (${shops.length})</button>` : ''}
    <a class="by" href="${nf98gE(home)}">Sent with <b>Nifti</b> · Get yours free</a></div>`;
}
function nf98gFoot(host, kind, cta){
  if(!host) return;
  host.querySelectorAll('.nf98-pf').forEach(x => x.remove());
  const wrap = host.querySelector('.po-public') || host;
  [...wrap.querySelectorAll(':scope > div')].forEach(d => { if(/^\s*Sent with Nifti/.test(d.textContent || '') && !d.className) d.remove(); });
  wrap.insertAdjacentHTML('beforeend', nf98gFootHtml(kind, cta));
}
function nf98gPublicStmt(){ return !!((typeof currentStatement !== 'undefined' && currentStatement && currentStatement.isPublic) || /^#(st|ut)\//.test(location.hash)); }
try{ const o = showStatementOverlay; showStatementOverlay = function(d, opts){ const r = o.apply(this, arguments);
  try{ if(opts && opts.isPublic){ const host = document.getElementById('statementView'), sup = d && (d.supplier || {}), tot = d && (d.totals || {});
    nf98gSaveShop(sup.name || sup.business_name, tot.balance); nf98gFoot(host, /^#ut\//.test(location.hash) ? 'utang' : 'statement', true); } }catch(e){ console.warn('nf98 foot', e); }
  return r; }; window.showStatementOverlay = showStatementOverlay; }catch(e){}
try{ const o = renderPublicOrderView; renderPublicOrderView = function(d, opts){ const r = o.apply(this, arguments); try{ if(d && !(opts && opts.preview)) nf98gFoot(document.getElementById('publicOrderView'), 'order', !d.claim_code); }catch(e){} return r; }; }catch(e){}
try{ const o = renderBuyerTrackView; renderBuyerTrackView = function(d){ const r = o.apply(this, arguments); try{ if(d){ nf98gSaveShop(d.supplier_name, 0); nf98gFoot(document.getElementById('publicOrderView'), 'track', !d.buyer_claim_code); } }catch(e){} return r; }; }catch(e){}
try{ const o = renderDeliveryLinkView; renderDeliveryLinkView = function(d){ const r = o.apply(this, arguments); try{ if(d) nf98gFoot(document.getElementById('publicOrderView'), 'delivery', true); }catch(e){} return r; }; }catch(e){}

/* ---------- 5. Their shops in one list (for people who pay you): #shops ---------- */
function nf98Shops(){
  const a = nf98gMyShops(), inApp = document.body.classList.contains('public-order-open') || document.body.classList.contains('statement-open') || !document.getElementById('view-app') || document.getElementById('view-app').offsetParent === null;
  const rows = a.length ? a.map((x, i) => `<a class="nf98-shr" href="${nf98gE(x.u)}" onclick="setTimeout(() => location.reload(), 60)"><span class="ic">${nf98Ic(NF98GI.store, 18)}</span><span class="w"><b>${nf98gE(x.n)}</b><small>Seen ${nf98gE(typeof nf82Day === 'function' ? nf82Day(x.at) : x.at)}</small></span><span class="am">${x.b >= 1 ? `<b>${nf98gP(x.b)}</b><small>you owe</small>` : '<small>Paid up</small>'}</span></a>`).join('')
    : `<div class="nf98-empty2">Shops that send you a Nifti bill or statement show up here, on this phone.</div>`;
  const body = `<div class="nf98-shops"><p class="nf98-lead">Every shop that sent you a bill or statement through Nifti, on this phone. Tap one to see its latest balance.</p><div class="l">${rows}</div>
    <div class="nf98-shcta"><b>Run a shop too?</b><span>Track your own utang free.</span></div></div>`;
  const m = nf98Pop('nf98ShopsPop', 'Your shops on Nifti', body, `<a class="btn btn-primary" href="${nf98gE(nf98gHome('shops'))}#signup">Start free</a>`);
  if(m && inApp) m.classList.add('nf98-pubpop');
}
try{ const o = handleIncomingLink; handleIncomingLink = async function(){ if(location.hash === '#shops'){ nf98ShopsPage(); return true; } return o.apply(this, arguments); }; }catch(e){}
function nf98ShopsPage(){
  let host = document.getElementById('publicOrderView'); if(!host){ host = document.createElement('div'); host.id = 'publicOrderView'; document.body.appendChild(host); }
  document.body.classList.add('public-order-open');
  const a = nf98gMyShops();
  host.innerHTML = `<div class="po-public"><div class="po-public-card"><h1 style="font-size:24px;margin:0 0 6px;">Your shops on Nifti</h1><p style="margin:0 0 12px;">Every shop that sent you a bill or statement through Nifti, on this phone.</p>
    <div class="nf98-shops"><div class="l">${a.length ? a.map(x => `<a class="nf98-shr" href="${nf98gE(x.u)}" onclick="setTimeout(() => location.reload(), 60)"><span class="ic">${nf98Ic(NF98GI.store, 18)}</span><span class="w"><b>${nf98gE(x.n)}</b><small>Seen ${nf98gE(x.at)}</small></span><span class="am">${x.b >= 1 ? `<b>${nf98gP(x.b)}</b><small>you owe</small>` : '<small>Paid up</small>'}</span></a>`).join('') : '<div class="nf98-empty2">No shops yet. Open a bill or statement link a shop sent you, and it shows up here.</div>'}</div></div></div></div>`;
  nf98gFoot(host, 'shops', true);
}

/* ---------- 6. Receipts carry one short line ---------- */
try{ const o = nf82ReceiptText; nf82ReceiptText = function(){ return o.apply(this, arguments) + `\n\nSent with Nifti (free for shops): ${nf98gHome('receipt')}`; }; }catch(e){}

/* ---------- 7. Chat: "Send order link" puts your store link + their balance link in the box ---------- */
try{ const o = nf88Head; nf88Head = function(){ o.apply(this, arguments); try{ nf98gHeadBtn(); }catch(e){} }; }catch(e){}
function nf98gHeadBtn(){
  const bar = document.querySelector('#page-messages .nf88-ha'); if(!bar || bar.querySelector('.nf98-olink')) return;
  const id = typeof activeConvId !== 'undefined' ? activeConvId : null; if(!id || nf88Kind(id) !== 'customer') return;
  const b = document.createElement('button'); b.type = 'button'; b.className = 'nf88-hb nf98-olink'; b.innerHTML = `${nf98Ic(NF98GI.store, 17)}Send order link`; b.onclick = () => nf98OrderLink(id);
  bar.appendChild(b);
}
async function nf98OrderLink(id){
  const conv = nf88Conv(); if(!conv) return; const name = String(conv.name || '').replace(/<[^>]+>/g, ''), first = name.trim().split(/\s+/)[0] || 'po';
  const s = nf22Shop(); if(myBusiness && !s.open){ showToast('Turn on your online store first. It takes a minute.', 'warn'); go('store'); return; }
  let link = null;
  try{ if(myBusiness){ const { data } = await sb.rpc('create_statement_link', {p_buyer: id}); if(data) link = appBaseUrl() + '#st/' + data; } else link = appBaseUrl() + '#st/demo'; }catch(e){}
  const msg = `Hi ${first}! You can order from us anytime here: ${s.url('viber')}${link ? `\nSee your balance anytime: ${link}` : ''}\nSalamat po!`;
  const inp = document.getElementById('msgInput'); if(!inp) return;
  inp.value = msg; inp.dispatchEvent(new Event('input', {bubbles: true})); try{ inp.focus(); }catch(e){}
  showToast('Order link is in the box. Tap Send.', 'success');
}

/* ---------- 8. Distributor kit: QR poster + Viber message for all your customers ---------- */
function nf98gSlug(){ try{ return myBusiness ? myBusiness.store_slug : nf22Shop().slug; }catch(e){ return null; } }
async function nf98Kit(){
  try{ if(typeof closeUserMenu === 'function') closeUserMenu(); }catch(e){}
  const slug = nf98gSlug(); if(!slug){ showToast('Save your online store first. Then your poster and message are ready.', 'warn'); go('store'); return; }
  const url = storeUrl(slug, 'poster'), vurl = storeUrl(slug, 'viber'), shop = nf98gShopName();
  NF98G.kitText = NF98G.kitText || `Hi po! You can now order from ${shop} anytime here: ${vurl}\nSee prices, order in a minute and track your delivery. Want to see your balance anytime? Just reply "balance" and we'll send your own link. Salamat po!`;
  const m = nf98Pop('nf98KitPop', 'Get customers ordering from your link', `<div class="nf98-kit"><div class="qr"><div class="qrbox" id="nf98KitQr"><span class="nf98-empty2">Making your QR…</span></div><b>Your QR poster</b><span>Tape it by the counter or send it to your agents. Phones open your store with one scan.</span></div>
    <div class="msg"><label class="nf98-fl" for="nf98KitMsg">Message for all your customers</label><textarea id="nf98KitMsg" rows="6" oninput="NF98G.kitText=this.value">${nf98gE(NF98G.kitText)}</textarea>
      <p class="nf98-note">Send it once to your Viber groups and regular buyers. Orders from the link land in Delivery orders.</p></div></div>`,
    `<button type="button" class="btn btn-primary" onclick="nf98gViber(NF98G.kitText)">${nf98Ic(NF98GI.chat, 16)}Send on Viber</button><button type="button" class="btn btn-outline" onclick="nf98gCopy(NF98G.kitText, 'Message copied. Paste it in any chat.')">${nf98Ic(NF98GI.copy, 16)}Copy message</button><button type="button" class="btn btn-outline" onclick="nf98Poster()">${nf98Ic(NF98GI.print, 16)}Print poster</button>`, {wide: true});
  try{ const src = await qrDataUrl(url, 7); const q = document.getElementById('nf98KitQr'); if(q) q.innerHTML = `<img src="${src}" alt="QR code that opens your online store" width="180" height="180">`; }catch(e){ const q = document.getElementById('nf98KitQr'); if(q) q.innerHTML = '<span class="nf98-empty2">QR needs internet. Try again in a moment.</span>'; }
  return m;
}
async function nf98Poster(){
  const slug = nf98gSlug(); if(!slug){ showToast('Save your online store first.'); return; }
  const name = nf98gShopName(); let qr = '';
  try{ qr = await qrDataUrl(storeUrl(slug, 'poster'), 12); }catch(e){ showToast('The QR needs internet. Try again in a moment.', 'warn'); return; }
  try{ slClose('nf98KitPop'); }catch(e){}
  let host = document.getElementById('statementView'); if(!host){ host = document.createElement('div'); host.id = 'statementView'; document.body.appendChild(host); }
  document.body.classList.add('statement-open'); try{ currentStatement = null; }catch(e){}
  host.innerHTML = `<div class="stmt-toolbar"><button class="btn btn-outline" onclick="closeStatementOverlay()">✕ Close</button><button class="btn btn-primary" onclick="window.print()">🖨 Print</button></div>
    <div class="stmt-paper nf98-poster"><div class="nm">${nf98gE(name)}</div><div class="hl">Order from us here</div>
      <div class="sub">Scan with your phone camera. See prices, order anytime, track your delivery.</div>
      <img src="${qr}" alt="QR code to order from ${nf98gE(name)}">
      <div class="bal">Want to see your balance? Ask us for your own link.</div>
      <div class="url">${nf98gE(storeUrl(slug))}</div><div class="by">Made with Nifti · free for shops</div></div>`;
  window.scrollTo(0, 0);
}

/* ---------- 9. Monday money recap on Home + month report card to share ---------- */
function nf98gWeek(){
  const dow = new Date(APP_TODAY + 'T12:00:00').getDay(), mon = nf98gAdd(APP_TODAY, -((dow + 6) % 7)), from = nf98gAdd(mon, -7), to = nf98gAdd(mon, -1);
  return {mon, from, to, isMon: dow === 1};
}
function nf98gIn(from, to){
  const by = {}; let total = 0;
  const add = (name, amt) => { amt = Number(amt) || 0; if(amt <= 0) return; total += amt; if(name && !/^walk-?in$/i.test(name)) by[name] = (by[name] || 0) + amt; };
  try{ bkCustomerPaymentsOn(from, to).forEach(p => add(p.po && (p.po.buyerName || p.po.buyer_name), p.amount)); }catch(e){}
  try{ bkLiveSales().forEach(s => (s.payments || []).forEach(p => { const d = bkPayDate(p) || s.date; if(d >= from && d <= to) add(s.customer, p.amount); })); }catch(e){}
  const best = Object.entries(by).sort((a, b) => b[1] - a[1])[0] || null;
  return {total: Math.round(total), best};
}
function nf98gOwed(){ try{ return nf83Rows().reduce((a, g) => a + (Number(g.total) || 0), 0); }catch(e){ return 0; } }
function nf98gWkKey(){ return 'nifti-wk-' + nf98gWeek().mon; }
function nf98WeekPaint(){
  const home = document.getElementById('mhHome'); if(!home || !document.querySelector('#page-dashboard.active')) return;
  let el = document.getElementById('nf98Week');
  const w = nf98gWeek(), show = nf98qOwner() && (typeof BK === 'undefined' || BK.loaded !== false) && (!nf98Real() || w.isMon) && !nf45Store(nf98gWkKey());
  if(!show){ if(el) el.remove(); return; }
  const got = nf98gIn(w.from, w.to), prev = nf98gIn(nf98gAdd(w.from, -7), nf98gAdd(w.to, -7)), owed = nf98gOwed();
  const diff = prev.total ? Math.round((got.total - prev.total) / prev.total * 100) : null;
  const day = d => typeof nf82Day === 'function' ? nf82Day(d) : d;
  const html = `<div class="h"><span class="ic">${nf98Ic(NF98QI.cash || NF98GI.ok, 20)}</span><div><h2>Last week's money</h2><p>${nf98gE(day(w.from))} – ${nf98gE(day(w.to))}</p></div><button type="button" class="x" aria-label="Hide until next Monday" onclick="nf98WeekHide()">${nf98Ic('<path d="M18 6 6 18M6 6l12 12"/>', 18)}</button></div>
    <div class="t"><div class="g"><span>Collected</span><b>${nf98gP(got.total)}</b>${diff != null ? `<small class="${diff >= 0 ? 'up' : 'dn'}">${diff >= 0 ? '▲' : '▼'} ${Math.abs(diff)}% vs week before</small>` : '<small>&nbsp;</small>'}</div>
      <div class="r"><span>Still owed to you</span><b>${nf98gP(owed)}</b><small>${owed >= 1 ? 'Reminders can go out today' : 'Nobody owes you'}</small></div>
      <div class="b"><span>Best customer</span><b>${got.best ? nf98gE(got.best[0]) : '—'}</b><small>${got.best ? 'Paid ' + nf98gP(got.best[1]) : 'No named payments'}</small></div></div>
    <div class="a"><button type="button" class="btn btn-primary" onclick="nf98Report()">${nf98Ic(NF98GI.img, 16)}Share my month's report card</button>${owed >= 1 ? `<button type="button" class="btn btn-outline" onclick="go('collections')">${nf98Ic(NF98GI.bell, 16)}Remind who owes</button>` : ''}</div>`;
  if(!el){ el = document.createElement('section'); el.id = 'nf98Week'; el.className = 'nf98-week panel-card'; el.setAttribute('aria-label', "Last week's money"); el.innerHTML = html; el.dataset.k = html;
    const now = document.getElementById('nf98Now'), a = now || home.querySelector('.hero, .page-head'); if(a) a.insertAdjacentElement('afterend', el); else home.prepend(el); }
  else if(el.dataset.k !== html){ el.innerHTML = html; el.dataset.k = html; }
  // keep it right under "Do these now" (Start here then anchors under this card, so nothing fights for the spot)
  const now = document.getElementById('nf98Now'); if(now && el.previousElementSibling !== now) now.insertAdjacentElement('afterend', el);
}
function nf98WeekHide(){ nf45Store(nf98gWkKey(), 1); const el = document.getElementById('nf98Week'); if(el) el.remove(); nf84Undo('Hidden until next Monday.', () => { try{ localStorage.removeItem(nf98gWkKey()); }catch(e){} nf98WeekPaint(); }, 6); }
NF45_AFTER.push(() => { try{ nf98WeekPaint(); }catch(e){} try{ nf98gClaim(); }catch(e){} });

function nf98gMonthData(){
  const day = Number(String(APP_TODAY).slice(8, 10)), m = day <= 5 ? nf98gAdd(String(APP_TODAY).slice(0, 8) + '01', -1).slice(0, 7) : String(APP_TODAY).slice(0, 7);
  const last = nf98gAdd(nf98gAdd(m + '-01', 32).slice(0, 8) + '01', -1);
  let ms = {total: 0, counter: [], orders: []}; try{ ms = bkMonthSales(m); }catch(e){}
  const got = nf98gIn(m + '-01', last), owed = nf98gOwed();
  const qty = {}; (ms.counter || []).forEach(s => (s.lines || []).forEach(l => { const k = l.product || l.name; if(k) qty[k] = (qty[k] || 0) + (Number(l.qty) || 0); }));
  (ms.orders || []).forEach(o => (o.lineItems || []).forEach(l => { if(l.product) qty[l.product] = (qty[l.product] || 0) + (Number(l.qty) || 0); }));
  const top = Object.entries(qty).sort((a, b) => b[1] - a[1])[0] || null;
  const rate = got.total + owed > 0 ? Math.round(got.total / (got.total + owed) * 100) : 0;
  const grade = rate >= 85 ? 'A' : rate >= 70 ? 'B' : rate >= 50 ? 'C' : 'D';
  const label = new Date(m + '-15T12:00:00').toLocaleDateString('en-PH', {month: 'long', year: 'numeric'});
  return {m, label, sales: Math.round(ms.total || 0), orders: (ms.counter || []).length + (ms.orders || []).length, got: got.total, owed: Math.round(owed), top, rate, grade, soFar: m === String(APP_TODAY).slice(0, 7)};
}
function nf98gRound(c, x, y, w, h, r){ c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
function nf98gFit(c, t, max){ t = String(t); if(c.measureText(t).width <= max) return t; while(t.length > 1 && c.measureText(t + '…').width > max) t = t.slice(0, -1); return t + '…'; }
function nf98gCard(d, hide){
  const cv = document.createElement('canvas'); cv.width = 1080; cv.height = 1350; const c = cv.getContext('2d');
  const F = (w, s) => `${w} ${s}px "Plus Jakarta Sans", Inter, system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif`;
  const peso = n => hide ? '₱ •••' : '₱' + Math.round(n).toLocaleString('en-PH');
  c.fillStyle = '#EAF4EE'; c.fillRect(0, 0, 1080, 1350);
  c.fillStyle = '#FFFFFF'; nf98gRound(c, 60, 60, 960, 1230, 44); c.fill();
  c.fillStyle = '#1B6B40'; nf98gRound(c, 60, 60, 960, 250, 44); c.fill(); c.fillRect(60, 250, 960, 60);
  c.fillStyle = '#FFFFFF'; c.textBaseline = 'alphabetic'; let fs = 62; c.font = F(800, fs); while(fs > 40 && c.measureText(nf98gShopName()).width > 640){ fs -= 2; c.font = F(800, fs); } c.fillText(nf98gFit(c, nf98gShopName(), 640), 110, 170);
  c.font = F(600, 34); c.fillText(`${d.label}${d.soFar ? ' so far' : ''} · Shop report card`, 110, 230);
  c.fillStyle = '#FFFFFF'; c.beginPath(); c.arc(900, 185, 92, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#1B6B40'; c.font = F(800, 110); c.textAlign = 'center'; c.fillText(d.grade, 900, 222); c.textAlign = 'left';
  c.fillStyle = '#0B0F14'; c.font = F(700, 34); c.fillText(`Collected ${d.rate}% of the money due`, 110, 390);
  c.fillStyle = '#DCE7E0'; nf98gRound(c, 110, 420, 860, 30, 15); c.fill(); c.fillStyle = '#1B6B40'; nf98gRound(c, 110, 420, Math.max(30, 860 * d.rate / 100), 30, 15); c.fill();
  const tiles = [['Sales', peso(d.sales)], ['Collected', peso(d.got)], ['Still owed', peso(d.owed)], ['Orders and sales', String(d.orders)]];
  tiles.forEach((t, i) => { const x = 110 + (i % 2) * 440, y = 500 + Math.floor(i / 2) * 230;
    c.fillStyle = '#F5FAF6'; nf98gRound(c, x, y, 420, 200, 28); c.fill(); c.strokeStyle = '#DCE7E0'; c.lineWidth = 3; c.stroke();
    c.fillStyle = '#0B0F14'; c.font = F(600, 32); c.fillText(t[0], x + 34, y + 66); c.font = F(800, 58); c.fillText(nf98gFit(c, t[1], 360), x + 34, y + 150); });
  c.fillStyle = '#0B0F14'; c.font = F(700, 34); c.fillText('Best seller', 110, 1030);
  c.font = F(800, 44); c.fillText(nf98gFit(c, d.top ? d.top[0] : '—', 860), 110, 1090);
  c.fillStyle = '#1B6B40'; nf98gRound(c, 110, 1150, 860, 96, 48); c.fill();
  c.fillStyle = '#FFFFFF'; c.font = F(800, 36); c.textAlign = 'center'; c.fillText('Made with Nifti · Get yours free', 540, 1194); c.font = F(600, 26); c.fillText(appBaseUrl().replace(/^https?:\/\//, '').replace(/index\.html$/, ''), 540, 1230); c.textAlign = 'left';
  return cv;
}
function nf98Report(){
  const d = nf98gMonthData(); NF98G.rc = d;
  const cv = nf98gCard(d, NF98G.rcHide);
  nf98Pop('nf98RcPop', 'Your shop report card', `<div class="nf98-rc"><img id="nf98RcImg" src="${cv.toDataURL('image/png')}" alt="Report card for ${nf98gE(d.label)}: grade ${d.grade}, collected ${d.rate}% of the money due">
    <label class="nf98-tip nf98-sw"><input type="checkbox" ${NF98G.rcHide ? 'checked' : ''} onchange="NF98G.rcHide=this.checked; nf98gRcRedraw()"><span><b>Hide peso amounts</b><small>Share your grade without showing your sales.</small></span></label></div>`,
    `<button type="button" class="btn btn-primary" onclick="nf98gRcShare()">${nf98Ic(NF98GI.share, 16)}Share</button><button type="button" class="btn btn-outline" onclick="nf98gRcSave()">${nf98Ic(NF98GI.img, 16)}Save image</button>`);
}
function nf98gRcRedraw(){ const i = document.getElementById('nf98RcImg'); if(i && NF98G.rc) i.src = nf98gCard(NF98G.rc, NF98G.rcHide).toDataURL('image/png'); }
function nf98gRcBlob(){ return new Promise(res => nf98gCard(NF98G.rc || nf98gMonthData(), NF98G.rcHide).toBlob(b => res(b), 'image/png')); }
async function nf98gRcShare(){
  const b = await nf98gRcBlob(); if(!b) return; const f = new File([b], `nifti-report-${(NF98G.rc || {}).m || 'month'}.png`, {type: 'image/png'});
  const text = `My shop this month, tracked with Nifti. Get yours free: ${nf98gHome('report')}`;
  try{ if(navigator.canShare && navigator.canShare({files: [f]})){ await navigator.share({files: [f], text}); return; } }catch(e){ if(e && e.name === 'AbortError') return; }
  nf98gRcSave(); showToast('Saved the image. Post it anywhere you like.', 'success');
}
async function nf98gRcSave(){ const b = await nf98gRcBlob(); if(!b) return; const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = `nifti-report-${(NF98G.rc || {}).m || 'month'}.png`; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500); }

/* ---------- 10. First win right after sign-up: 3 people who owe you, then the first reminder ---------- */
try{ const o = nf82OnbFinish; nf82OnbFinish = async function(){ let firstTime = false; try{ firstTime = !nf82Onb().done_at; }catch(e){} const r = await o.apply(this, arguments); try{ if(firstTime && NF82O.step === 3){ setTimeout(() => { try{ nf82OnbClose(); }catch(e){} nf98First(); }, 80); } }catch(e){} return r; }; }catch(e){}
function nf98First(step){
  NF98G.first = NF98G.first || {rows: [{n: '', a: ''}, {n: '', a: ''}, {n: '', a: ''}]};
  if(step === 2) return nf98FirstSend();
  const f = NF98G.first;
  const body = `<div class="nf98-first"><div class="nf98-steps2"><span class="on">1 · Who owes you</span><span>2 · First reminder</span></div>
    <p class="nf98-lead">Type up to 3 people who owe you right now. Nifti keeps track and sends the reminders for you.</p>
    <div class="rows">${f.rows.map((r, i) => `<div class="r"><span class="no">${i + 1}</span><input type="text" maxlength="120" placeholder="${['e.g. Aling Nena', 'e.g. JM Pet Shop', 'e.g. Kuya Ben'][i]}" aria-label="Name ${i + 1}" value="${nf98gE(r.n)}" oninput="NF98G.first.rows[${i}].n=this.value"><span class="pe"><i>₱</i><input type="text" inputmode="decimal" placeholder="0" aria-label="Amount owed ${i + 1}" value="${nf98gE(r.a)}" oninput="NF98G.first.rows[${i}].a=this.value"></span></div>`).join('')}</div>
    <div class="nf98-err" id="nf98FirstErr" role="alert"></div></div>`;
  nf98Pop('nf98FirstPop', 'Your first win: get paid faster', body, `<button type="button" class="btn btn-outline" onclick="slClose('nf98FirstPop')">Skip for now</button><button type="button" class="btn btn-primary" id="nf98FirstGo" onclick="nf98FirstSave()">Save and send a reminder</button>`);
}
async function nf98FirstSave(){
  const err = document.getElementById('nf98FirstErr'), btn = document.getElementById('nf98FirstGo');
  const rows = NF98G.first.rows.map(r => ({n: String(r.n || '').trim(), a: Number(String(r.a || '').replace(/[,₱\s]/g, '')) || 0})).filter(r => r.n || r.a);
  if(!rows.length){ if(err) err.textContent = 'Add at least one person and how much they owe.'; return; }
  const bad = rows.find(r => r.n.length < 2 || !(r.a >= 1)); if(bad){ if(err) err.textContent = bad.n.length < 2 ? 'Each line needs a name.' : `How much does ${bad.n} owe?`; return; }
  if(btn){ btn.disabled = true; btn.textContent = 'Saving…'; }
  NF98G.first.names = rows.map(r => r.n);
  NF83B.owed = rows.map(r => ({n: r.n, a: String(r.a), d: 'd15'}));
  try{ slClose('nf98FirstPop'); }catch(e){}
  try{ await nf83SaveOwed(); }catch(e){}
  // saved: skip the "done" box and go straight to the first reminder. Not saved: the form stays open with the reason.
  if(typeof OB !== 'undefined' && OB && OB.step === 'done'){ try{ slClose('obModal'); }catch(e){} setTimeout(() => nf98FirstSend(), 250); }
}
function nf98FirstSend(){
  let gs = []; try{ const want = (NF98G.first && NF98G.first.names || []).map(n => n.toLowerCase()); gs = nf83Rows().filter(g => !want.length || want.includes(String(g.name).toLowerCase())).slice(0, 3); }catch(e){}
  const body = `<div class="nf98-first"><div class="nf98-steps2"><span class="done">✓ Who owes you</span><span class="on">2 · First reminder</span></div>
    <p class="nf98-lead">Saved. Now send your first reminder. It goes with their own balance link, so they can pay by GCash or bank and tap "I've paid".</p>
    <div class="list">${gs.length ? gs.map(g => `<div class="nf98-ir"><span class="ic t-r">${nf98Ic(NF98GI.bell, 18)}</span><span class="w"><b>${nf98gE(g.name)}</b><small>Owes ${nf98gP(g.total)}</small></span><button type="button" class="btn btn-primary" onclick="slClose('nf98FirstPop'); nf82Remind('${nf98gE(g.id)}')">Remind</button></div>`).join('') : '<div class="nf98-empty2">They are saved. Find them under Who owes you on Home.</div>'}</div></div>`;
  const m = nf98Pop('nf98FirstPop', 'Your first win: get paid faster', body, `<button type="button" class="btn btn-outline" onclick="slClose('nf98FirstPop')">Later</button>`);
  if(m) m.querySelectorAll('.nf89-back').forEach(b => b.remove()); // already saved: no way back into the save step
}

/* ---------- 11. Items shops like yours carry (needs public_profile.kind) ---------- */
const NF98G_KIND = {sari: 'sarisari', hardware: 'hardware', construction: 'hardware', food: 'food'};
async function nf98gSyncKind(type){
  if(!nf98Real() || !type) return;
  const pp = Object.assign({}, myBusiness.public_profile || {}); if(pp.kind === type) return; pp.kind = type;
  try{ const { error } = await sb.from('businesses').update({public_profile: pp}).eq('id', myBusiness.id); if(!error) myBusiness.public_profile = pp; }catch(e){}
}
try{ const o = nf82OnbSave; nf82OnbSave = async function(patch){ const r = await o.apply(this, arguments); try{ if(r && patch && patch.type) nf98gSyncKind(patch.type); }catch(e){} return r; }; }catch(e){}
setTimeout(function nf98gKindOnce(){ try{ if(nf98Real()){ const t = nf82Onb().type; if(t) nf98gSyncKind(t); } else setTimeout(nf98gKindOnce, 4000); }catch(e){} }, 5000);
try{ const o = nf26PickKind; nf26PickKind = function(k){ const r = o.apply(this, arguments); try{ nf98gTrade(k); }catch(e){} return r; }; }catch(e){}
async function nf98gTrade(k){
  const kind = (nf98Real() && nf82Onb().type) || NF98G_KIND[k] || k; let rows = [];
  if(nf98Real()){ try{ const { data } = await sb.rpc('trade_items', {p_kind: kind}); rows = Array.isArray(data) ? data : []; }catch(e){} }
  else rows = k === 'hardware' || k === 'construction' ? [{name: 'Tie Wire #16', unit: 'kg', shops: 9}, {name: 'Concrete Nail 3"', unit: 'kg', shops: 7}, {name: 'Sand (per sack)', unit: 'sack', shops: 4}] : [];
  if(!rows.length || NF26S.kind !== k) return;
  const have = new Set(NF26S.rows.map(r => String(r.name).toLowerCase()));
  let inv = new Set(); try{ inv = new Set((inventoryData || []).map(i => String(i.name).toLowerCase())); }catch(e){}
  rows.filter(x => x && x.name && !have.has(String(x.name).toLowerCase())).slice(0, 15).forEach(x => NF26S.rows.push({name: x.name, unit: x.unit || 'pc', price: 0, on: false, had: inv.has(String(x.name).toLowerCase()), net: Number(x.shops) || 2}));
  if(NF26S.view === 'items') nf26PaintStart();
}
try{ const o = nf26PaintStart; nf26PaintStart = function(){ const r = o.apply(this, arguments); try{ nf98gTradeDeco(); }catch(e){} return r; }; }catch(e){}
function nf98gTradeDeco(){
  if(NF26S.view !== 'items') return; const labs = document.querySelectorAll('#nf26StartOv .nf26-items label.nf26-item'); let first = true;
  labs.forEach((lab, i) => { const r = NF26S.rows[i]; if(!r || !r.net) return; lab.classList.add('nf98-net');
    const sm = lab.querySelector('.nm small'); if(sm && !r.had) sm.textContent = `Carried by ${r.net} shops like yours · per ${r.unit}`;
    if(first){ first = false; lab.insertAdjacentHTML('beforebegin', `<div class="nf98-nethd">${nf98Ic(NF98GI.users, 16)}<b>Also carried by shops like yours</b><span>Tick what you sell and type your price.</span></div>`); } });
}

/* ---------- entry points: user menu, #invite / #kit links ---------- */
(function(){
  const add = () => { const um = document.getElementById('userMenuDropdown'); if(!um || um.querySelector('.nf98-um')) return;
    const mk = (t, fn) => { const d = document.createElement('div'); d.className = 'notif-item nf26-um nf98-um'; d.style.cursor = 'pointer'; d.innerHTML = `<div><div class="notif-text">${t}</div></div>`; d.onclick = fn; return d; };
    const first = um.querySelector('.nf26-um'); um.insertBefore(mk('Invite a shop · 2 months Pro free', () => nf98Invite()), first || um.firstChild); };
  const start = () => { try{ add(); }catch(e){} };
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => setTimeout(start, 900)); else setTimeout(start, 900);
  setTimeout(start, 3000);
})();
function nf98gHash(){
  const h = String(location.hash || '').replace(/^#/, ''); if(h !== 'invite' && h !== 'kit') return;
  let n = 0; const t = setInterval(() => { const app = document.getElementById('view-app'); if((app && app.offsetParent !== null) || ++n > 40){ clearInterval(t); if(app && app.offsetParent !== null){ try{ history.replaceState(null, '', location.pathname + location.search); }catch(e){} if(h === 'invite') nf98Invite(); else nf98Kit(); } } }, 400);
}
window.addEventListener('load', () => setTimeout(nf98gHash, 900));
window.addEventListener('hashchange', nf98gHash);

/* ---------- landing: what chaos costs you ---------- */
function nf98Calc(){
  const v = id => Number((document.getElementById(id) || {}).value) || 0, set = (id, t) => { const e = document.getElementById(id); if(e) e.textContent = t; };
  const peso = n => '₱' + Math.round(n).toLocaleString('en-PH');
  const u = v('nf98cU'), h = v('nf98cH'), o = v('nf98cO');
  const a = u * 0.02, b = h * 4.3 * 80, c = o * 4.3 * 0.02 * 150;
  set('nf98cUv', peso(u)); set('nf98cHv', h + (h === 1 ? ' hour' : ' hours')); set('nf98cOv', o + (o === 1 ? ' order' : ' orders'));
  set('nf98cA', peso(a)); set('nf98cB', peso(b)); set('nf98cC', peso(c)); set('nf98cT', peso(a + b + c));
}
if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => { try{ nf98Calc(); }catch(e){} }); else { try{ nf98Calc(); }catch(e){} }
try{ nf90PayOpen = function(){ nf26Choose(); }; }catch(e){}
