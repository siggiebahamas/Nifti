/* ================= Round 106 ================= */
const nf106E = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const nf106P = n => '₱' + Math.round(Math.abs(Number(n) || 0)).toLocaleString('en-PH');

/* ---------- 1. Pay QR: send the picture inside a Nifti chat ---------- */
function nf106Chats(){ let cs = []; try{ cs = (getConversations() || []).filter(c => c && !c.isTeam && !c._vb); }catch(e){} return cs; }
function nf106ChatFor(name){ const n = String(name || '').trim().toLowerCase(); if(!n) return null; return nf106Chats().find(c => String(c.name || c.title || '').trim().toLowerCase() === n) || null; }
async function nf106QrToChat(convId){
  if(!NF105.card) return showToast('The QR picture is still being made. Try again in a second.', 'warn');
  let blob; try{ blob = await nf105Blob(NF105.card); }catch(e){ return showToast("Couldn't prepare the picture.", 'warn'); }
  const shop = nf105Shop(), amt = NF106.amt > 0 ? ' (' + nf106P(NF106.amt) + ')' : '';
  document.querySelectorAll('.share-modal-backdrop').forEach(m => { if(m.parentNode) m.parentNode.removeChild(m); });
  try{ go('messages'); }catch(e){}
  setTimeout(() => { try{ selectConversation(convId); }catch(e){}
    setTimeout(() => { try{
      pendingAttachment = {name: 'qr-to-pay.png', size: (typeof nf29Size === 'function' ? nf29Size(blob.size) : Math.round(blob.size / 1024) + ' KB'), type: 'image/png', w: 720, h: 1040, image: true, _file: blob, _url: URL.createObjectURL(blob)};
      const i = document.getElementById('msgInput'); if(i) i.value = '';
      const st = window.showToast; window.showToast = function(m){ if(/went to their Nifti inbox/.test(String(m))) return; return st.apply(this, arguments); }; try{ showToast = window.showToast; }catch(e){}
      try{ sendMessage(); }finally{ window.showToast = st; try{ showToast = st; }catch(e){} }
      setTimeout(() => { if(i) i.value = `Here's our QR to pay${amt}. Scan it with GCash, Maya or your bank app. It goes straight to ${shop}. Salamat po!`; sendMessage(); showToast('QR sent in the chat.', 'success'); }, 250);
    }catch(e){ showToast("Couldn't send it in the chat. Use Copy QR picture instead.", 'warn'); } }, 500); }, 350);
}
function nf106QrChatPick(){
  const cs = nf106Chats().slice(0, 8);
  const body = cs.length ? `<div class="nf106-pick">${cs.map(c => `<button type="button" onclick="nf106QrToChat('${nf106E(String(c.id)).replace(/'/g, '')}')"><span class="av">${nf106E(String(c.name || '?').trim().charAt(0).toUpperCase())}</span><span class="nm">${nf106E(c.name || 'Chat')}</span></button>`).join('')}</div>` : '<p>No chats yet. Use Copy QR picture and paste it anywhere.</p>';
  nf98Pop('nf106Pick', 'Send the QR in which chat?', body, '', {});
}
const NF106 = {amt: 0, name: ''};
try{ const _q = nf105PayQr; const w = async function(id){ const g = (NF82G.reg || {})[id] || {}; NF106.name = g.name || ''; NF106.amt = Number(g.total || 0) || 0;
  await _q.apply(this, arguments);
  const acts = document.querySelector('#nf105Qr .nf105-pay .acts'); if(!acts || acts.querySelector('.nf106-chat')) return;
  const c = nf106ChatFor(NF106.name), b = document.createElement('button'); b.type = 'button'; b.className = 'btn btn-primary nf106-chat';
  b.textContent = c ? `Send in Nifti chat to ${String(NF106.name).split(' ')[0]}` : 'Send in a Nifti chat';
  b.onclick = () => c ? nf106QrToChat(c.id) : nf106QrChatPick();
  acts.insertBefore(b, acts.firstChild); const cp = acts.querySelector('.btn-primary:not(.nf106-chat)'); if(cp){ cp.classList.remove('btn-primary'); cp.classList.add('btn-outline'); } };
  nf83Qr = w; window.nf83Qr = w; }catch(e){}
window.nf106QrToChat = nf106QrToChat; window.nf106QrChatPick = nf106QrChatPick;

/* ---------- 2. Walk-in: every item sold that day, in one clear popup ---------- */
function nf106DayItems(k){
  let rows = []; try{ rows = mhSalesOn(k, true).map(r => Object.assign({pay: 'Cash'}, r)).concat(mhSalesOn(k, false).map(r => Object.assign({pay: 'GCash / Maya'}, r))); }catch(e){}
  if(!rows.length && !myBusiness){ // demo days that only kept totals: show a sample of what made up the cash sales
    let tgt = 0; try{ tgt = (cashExpected(k).parts || {}).sales || 0; }catch(e){}
    if(!tgt){ try{ const c = mhCounts()[k]; tgt = c ? c.recs.reduce((a, r) => a + (Number(r.expected && r.expected.cash) || 0), 0) - 1000 : 0; }catch(e){} }
    const inv = (inventoryData || []).filter(i => Number(i.sellPrice) > 0 && Number(i.sellPrice) < tgt).slice(0, 4); let sum = 0;
    inv.forEach(it => { const p = Number(it.sellPrice), q = Math.max(1, Math.floor(tgt / inv.length / p)); if(sum + q * p <= tgt){ rows.push({item: it.name, qty: q, price: p, pay: 'Cash'}); sum += q * p; } });
    if(tgt - sum >= 1) rows.push({item: 'Other small items', qty: 1, price: tgt - sum, pay: 'Cash'});
  }
  return rows;
}
function nf106Items(k){
  let c = null; try{ c = mhCounts()[k]; }catch(e){}
  const should = c ? c.recs.reduce((a, r) => a + (Number(r.expected && r.expected.cash) || 0), 0) : 0, got = c ? c.recs.reduce((a, r) => a + (Number(r.counted && r.counted.cash) || 0), 0) : 0, df = Math.round(got - should);
  const rows = nf106DayItems(k), outs = (BK.expenses || []).filter(e => !e.deletedAt && e.date === k && e.paidFrom === 'cash');
  const tot = rows.reduce((a, r) => a + r.qty * r.price, 0), lab = typeof mhLabel === 'function' ? mhLabel(k) : k;
  const st = Math.abs(df) < 1 ? 'g' : df < 0 ? 'r' : 'y';
  const body = `<div class="nf106-items">
    ${c ? `<div class="nums"><div><small>Should be in drawer</small><b>${nf106P(should)}</b></div><div><small>Counted by ${nf106E(String(c.by || 'staff').split(' ')[0])}</small><b>${nf106P(got)}</b></div><div class="${st}"><small>${st === 'g' ? 'Result' : st === 'r' ? 'Short' : 'Over'}</small><b>${st === 'g' ? 'Matched' : (st === 'r' ? '−' : '+') + nf106P(df)}</b></div></div>` : ''}
    <div class="tbl"><div class="th"><span>Item sold</span><span>Qty</span><span>Paid with</span><span>Amount</span></div>
      ${rows.length ? rows.map(r => `<div class="tr"><span>${nf106E(r.item)}</span><span>${r.qty}</span><span>${nf106E(r.pay)}</span><span>${nf106P(r.qty * r.price)}</span></div>`).join('') : '<p class="none">No sales were recorded this day.</p>'}
      ${rows.length ? `<div class="tt"><span>Total sold</span><span></span><span></span><span>${nf106P(tot)}</span></div>` : ''}</div>
    ${outs.length ? `<div class="tbl"><div class="th"><span>Paid from the drawer</span><span></span><span></span><span>Amount</span></div>${outs.map(e => `<div class="tr"><span>${nf106E([e.category, e.note || e.vendor].filter(Boolean).join(' · '))}</span><span></span><span>Cash</span><span>${nf106P(e.amount)}</span></div>`).join('')}</div>` : ''}</div>`;
  nf98Pop('nf106Items', `Everything sold · ${nf106E(lab)}`, body, '', {wide: true});
}
window.nf106Items = nf106Items;
// day view buttons: "See every item sold" opens the real list
try{ const _d = nf30DayHtml; nf30DayHtml = function(k){ return String(_d.apply(this, arguments)).replace(/(<button type="button" class="btn [^"]*" onclick=")nf102Day\('([^']+)'\)(">See every item sold<\/button>)/, `$1nf106Items('$2')$3`); }; window.nf30DayHtml = nf30DayHtml; }catch(e){}
// the resolve popup: no empty "Sales that day" box; a clear link to the item list instead
try{ const _p = nf102Day; nf102Day = function(k){ const r = _p.apply(this, arguments);
  const m = document.getElementById('nf102Day'); if(m){ const s = m.querySelector('details.sold'); if(s){ const a = document.createElement('button'); a.type = 'button'; a.className = 'btn btn-outline nf106-allbtn'; a.textContent = 'See every item sold'; a.onclick = () => nf106Items(k); s.parentNode.replaceChild(a, s); } }
  return r; }; window.nf102Day = nf102Day; try{ mhOpenDay = nf102Day; window.mhOpenDay = nf102Day; }catch(e){} }catch(e){}
// calendar cards: centred, "All OK"
function nf106Cal(){ document.querySelectorAll('#mhDrawer .nf104-d.s-ok .ss').forEach(ss => { const t = [...ss.childNodes].find(n => n.nodeType === 3); if(t && t.textContent !== 'All OK') t.textContent = 'All OK'; }); }
try{ const _c = nf104Cal; nf104Cal = function(){ _c.apply(this, arguments); try{ nf106Cal(); }catch(e){} }; }catch(e){}
try{ NF45_AFTER.push(() => { try{ nf106Cal(); nf106Exp(); nf106Find(); }catch(e){} }); }catch(e){}

/* ---------- 3. Expenses: approval rule reads as a setting; honest entry count; no filler subtext ---------- */
function nf106Exp(){
  const pg = document.querySelector('#page-expenses.active'); if(!pg) return;
  const r = pg.querySelector('.nf75-rule'); if(r && r.dataset.nf106 !== r.dataset.k){
    let amt = 2000; try{ amt = bkApproveOver(); }catch(e){}
    r.innerHTML = `<span class="gi"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg></span><span class="tx"><small>Your setting</small>Ask me first when staff spend <b>${nf106P(amt)}+</b></span><button type="button" class="nf75-rbtn" onclick="nf75RuleEdit()">Edit</button>`;
    r.dataset.nf106 = r.dataset.k; }
  pg.querySelectorAll('.panel-head > .bk-dim').forEach(s => { if(!/entr/.test(s.textContent)) return; const sec = s.closest('section'); const n = sec ? [...sec.querySelectorAll('tbody tr')].filter(tr => tr.offsetParent !== null).length : 0; if(n){ const t = n + (n === 1 ? ' entry' : ' entries') + ' shown'; if(s.textContent !== t) s.textContent = t; } });
  const say = pg.querySelector('.nf85-where .say'); if(say && !say.dataset.nf106){ const up = !!say.querySelector('.more'); say.classList.add(up ? 'nf106-up' : 'nf106-dn'); say.innerHTML = `<span class="ar">${up ? '↑' : '↓'}</span><span class="tx">${say.innerHTML}</span>`; say.dataset.nf106 = '1'; }
}

/* ---------- 4. Find customers: pet-shop demo leads, uniform cards with a match meter ---------- */
try{ if(typeof NF_FIND_BUYERS !== 'undefined' && !myBusiness){
  const L = [
    {n: 'Happy Paws Vet Clinic', type: 'Vet clinics', area: 'Bulacan', buys: ['Adult Dog Food 1kg', 'Cat Food Pouch 85g', 'Cat Litter 10L'], monthly: 120000, note: 'Opening a second branch next month'},
    {n: 'Sta. Rosa Pet Center', type: 'Pet shops', area: 'Laguna', buys: ['Dog Treats 100g', 'Dental Chews 7pc', 'Cat Litter 10L'], monthly: 85000, note: 'Looking for a second pet food supplier'},
    {n: 'Furry Friends Grooming', type: 'Groomers', area: 'Cavite', buys: ['Dog Shampoo 500ml', 'Dog Food Sack 20kg', 'Dental Chews 7pc'], monthly: 40000, note: 'Uses shampoo daily, pays on time'}];
  NF_FIND_BUYERS.splice(0, NF_FIND_BUYERS.length, ...L); } }catch(e){}
function nf106Find(){
  document.querySelectorAll('.nf36f-card').forEach(card => { if(card.dataset.nf106) return;
    const strong = card.querySelectorAll('.nf36f-buys strong').length, all = ((card.querySelector('.nf36f-buys') || {}).textContent || '').replace(/^They buy:\s*/, '').split(',').filter(x => x.trim()).length || 3;
    const pct = Math.round(strong / all * 100), money = (card.querySelector('.nf36f-money b') || {}).textContent || '';
    const hot = Number(String(money).replace(/[^\d]/g, '')) >= 100000;
    const hd = card.querySelector('.nf36f-hd'); if(!hd) return;
    hd.insertAdjacentHTML('beforebegin', `<div class="nf106-band${hot ? ' hot' : ''}"><span class="mt" style="--p:${pct}%"><b>${pct}%</b></span><span class="mtx"><b>${strong ? `Buys ${strong} of your items` : 'New to your items'}</b><small>${hot ? 'Big buyer · reply fast' : strong >= 2 ? 'Strong match' : 'Worth a hello'}</small></span>${hot ? '<em>🔥 Hot</em>' : ''}</div>`);
    card.dataset.nf106 = '1'; });
}

/* ---------- 5. Plans: short, outcome-first, with what you miss ---------- */
try{ if(typeof NF26_PLANS !== 'undefined'){
  const set = (k, o) => { const p = NF26_PLANS.find(x => x.k === k); if(p) Object.assign(p, o); };
  set('free', {who: 'The basics, free for good.', f: ['orders|Orders, stock and sales in one place', 'credit|See who owes you, remind in one tap', 'qr|Your own GCash QR on every bill', 'users|Up to 3 people']});
  set('pro', {who: 'Stop the money leaks you can\'t see.', f: ['star|Everything in Free, plus:', 'shield|Catch staff overspending before it costs you', 'book|Your real profit, done for you every month', 'wallet|Payroll in minutes, not a whole afternoon', 'megaphone|Tell every buyer about new prices in one tap', 'upload|We set up your items and utang for you', 'users|Up to 10 people']});
  set('business', {who: 'Run every branch without being there.', f: ['star|Everything in Pro, plus:', 'chart|A 7am briefing: yesterday\'s money, today\'s one priority', 'branch|Every branch side by side, who came up short', 'truck|Drivers\' stops on their phone, cash checked per run', 'lock|Approve big spends right from your phone', 'history|See every edit, discount and deleted sale', 'users|Up to 30 people']});
} }catch(e){}
function nf106Plans(){
  const M = {pro: ['Without Pro', 'you find missing cash and staff overspending only when it\'s too late.'], business: ['Without Business', 'a short branch or a lost delivery shows up at month-end, not the same morning.']};
  document.querySelectorAll('.nf26-pc.pro, .nf26-pc.business, .nf26-pl.pro, .nf26-pl.business').forEach(card => { if(card.dataset.nf106) return;
    const k = card.classList.contains('pro') ? 'pro' : 'business', who = card.querySelector('.nf26-who, .nf26-pl-who'); if(!who) return;
    who.insertAdjacentHTML('afterend', `<p class="nf106-miss"><b>${M[k][0]},</b> ${M[k][1]}</p>`); card.dataset.nf106 = '1'; });
}
try{ NF45_AFTER.push(() => { try{ nf106Plans(); }catch(e){} }); }catch(e){}
setInterval(() => { try{ if(document.querySelector('.nf36f-card:not([data-nf106])')) nf106Find(); if(document.querySelector('#mhDrawer .nf104-d.s-ok')) nf106Cal(); if(document.querySelector('#page-expenses.active')) nf106Exp(); }catch(e){} }, 900);

/* chat thread: photos sent from Nifti show as the picture, not just a file name */
function nf106ThreadImgs(conv){
  const body = document.getElementById('threadBody'); if(!body || !conv) return;
  const map = {}; (conv.messages || []).forEach(m => { const a = m.attachment; if(!a || !(a.image || /^image\//.test(a.type || ''))) return; const u = a._url || (typeof NF29 !== 'undefined' && NF29.urls[a.path]) || ''; if(u) map[a.name] = u; });
  body.querySelectorAll('.msg-bubble .msg-attachment:not(.nf29-file):not(.nf36v-file)').forEach(el => { const nm = ((el.querySelector('span') || {}).textContent || '').split(' · ')[0].trim(); const u = map[nm]; if(!u) return;
    const b = document.createElement('button'); b.type = 'button'; b.className = 'nf29-img nf106-img'; b.dataset.nf29u = u; b.dataset.nf29n = nm; b.onclick = () => { try{ nf29Open(b, true); }catch(e){} }; b.innerHTML = `<img src="${u}" alt="${nf106E(nm)}">`; el.parentNode.replaceChild(b, el); });
}
try{ const _rt = renderThread; const rt = function(conv){ const r = _rt.apply(this, arguments); try{ nf106ThreadImgs(conv); }catch(e){} return r; }; Object.keys(_rt).forEach(k => { rt[k] = _rt[k]; }); window.renderThread = rt; try{ renderThread = rt; }catch(e){} }catch(e){}
