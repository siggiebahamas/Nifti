/* ===== R120 =====
   Landing: punchy "See it in action" tabs, Features/Pricing switch at the very bottom (same size as the top one, bigger),
   one-line plan hooks, green Business win, cleaner "Your first week". App: big obvious Getting started button (bottom right),
   wider checklist popup, Today's list header centred, green icons (no brown), Messages: smaller yellow ⚡, quick replies
   that send a real pay link with your QR, no Viber chips in bubbles, a clear "your turn" mark on chats. */

/* ---------- landing: See it in action tabs ---------- */
const NF120_TABS = {'What runs out': 'Restock before it runs out.', 'Who owes you': 'Get paid without the chasing.', 'Driver routes': 'Every stop and peso, tracked.', 'Buying': 'Reorder in one tap.', 'Your own store': 'Orders even while you sleep.', 'Books': 'Real profit. No accountant.'};
function nf120Tabs(){ document.querySelectorAll('.nf20-stabs button[role=tab]').forEach(b => { const t = (b.querySelector('span') || {}).textContent || '', d = NF120_TABS[t.trim()], m = b.querySelector('small.m'); if(d && m && m.textContent !== d) m.textContent = d; b.classList.add('nf120-tab'); }); }

/* ---------- landing: the switch lives at the very bottom, just the switch ---------- */
function nf120Tog(){
  document.querySelectorAll('.nf119-tog').forEach(s => { s.querySelectorAll(':scope .in > b, :scope .go').forEach(x => x.remove()); s.classList.add('nf120-tog');
    const v = s.closest('#view-pricing, #view-index'); if(!v) return; const foot = v.querySelector('footer'); const demo = v.querySelector('.p3-demo');
    const after = demo && demo.parentElement === v ? demo : null; // pricing: after "Try it first"
    if(after){ if(after.nextElementSibling !== s) after.insertAdjacentElement('afterend', s); } else if(foot && foot.previousElementSibling !== s && foot.parentElement === v) foot.insertAdjacentElement('beforebegin', s); });
}

/* ---------- pricing: one-line hooks, a better Business win (green like Pro) ---------- */
try{ NF119_PLAN.free = ['For one shop, day to day.', 'Never forget who owes you'];
  NF119_PLAN.pro = ['For owners who want control.', 'Catch missing cash the same day'];
  NF119_PLAN.business = ['For distributors and branches.', 'Every branch\'s cash, checked by 7am']; }catch(e){}
function nf120Plans(){ document.querySelectorAll('.nf26-pl, .nf26-pc').forEach(card => { const k = card.classList.contains('business') || card.classList.contains('biz') ? 'business' : card.classList.contains('pro') ? 'pro' : 'free', P = NF119_PLAN[k]; const who = card.querySelector('.nf26-pl-who, .nf26-who'); if(who && who.textContent !== P[0]) who.textContent = P[0]; const w = card.querySelector('.nf119-win b'); if(w && w.textContent !== P[1]) w.textContent = P[1]; }); }

/* ---------- pricing: Your first week, shorter and in the landing's icon style ---------- */
try{ nf119Week = function(){ const S = [
    ['<path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8z"/><circle cx="7.5" cy="7.5" r="1.5"/>', 'Day 1', 'Add your items', 'Type, pick a list, or snap a photo.'],
    ['<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><path d="M3 6h18M16 10a4 4 0 0 1-8 0"/>', 'Day 2', 'Sell at the counter', 'Tap items. Change adds up.'],
    ['<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M19 8v6M22 11h-6"/>', 'Day 3', 'Log who owes you', 'Name, amount, due date.'],
    ['<path d="M22 2 11 13M22 2l-7 20-4-9-9-4z"/>', 'Day 5', 'Send reminders', 'One tap. Pay link included.'],
    ['<path d="M3 3v18h18"/><path d="m7 15 4-4 3 3 5-6"/>', 'Day 7', 'See your profit', 'Your real week. No spreadsheet.']];
  const ic = p => `<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  return `<section class="p6-week nf120-week"><div class="p2-nx-wrap"><div class="hd"><span class="p2-nx-tag">YOUR FIRST WEEK</span><h2>Notebook to real numbers <span>in 7 days.</span></h2><p>We point at every button. You just tap.</p></div>
    <ol class="tl">${S.map(([p, d, t, x], i) => `<li style="--i:${i}"><span class="dt">${d}</span><span class="ic">${ic(p)}</span><b>${t}</b><p>${x}</p></li>`).join('')}</ol>
    <div class="ft"><button type="button" class="p2-nx-btn p" onclick="navigate('login'); try{ nf20ToSignup(); }catch(e){}">Start your first week free</button></div></div></section>`; }; window.nf119Week = nf119Week; }catch(e){}
function nf120Week(){ const w = document.querySelector('.p6-week:not(.nf120-week)'); if(w){ const d = document.createElement('div'); d.innerHTML = nf119Week(); w.replaceWith(d.firstElementChild); } }

function nf120Land(){ const va = document.getElementById('view-app'); if(va && !va.classList.contains('hidden')) return; try{ nf120Tabs(); nf120Tog(); nf120Plans(); nf120Week(); }catch(e){ console.warn('nf120 land', e); } }
try{ const _l120 = nf119Land; nf119Land = function(){ const r = _l120.apply(this, arguments); nf120Land(); return r; }; window.nf119Land = nf119Land; }catch(e){}
setTimeout(nf120Land, 900); setTimeout(nf120Land, 2600); setTimeout(nf120Land, 6000);
try{ const _sg120 = nf20ShowGo; nf20ShowGo = function(){ const r = _sg120.apply(this, arguments); try{ nf120Tabs(); }catch(e){} return r; }; window.nf20ShowGo = nf20ShowGo; }catch(e){}

/* ---------- Home: green icons, no brown ---------- */
try{ NF99I.sun = '<path d="M9 11l3 3 8-8"/><path d="M20 12v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h9"/>'; }catch(e){}
function nf120Home(){ const c = document.querySelector('#mhHome .nf100-hicard .cup'); if(c && !c.dataset.n120){ c.dataset.n120 = 1; c.innerHTML = '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3"/></svg>'; } }
NF45_AFTER.push(() => { try{ nf120Home(); }catch(e){} });
(window.NF_TIDY = window.NF_TIDY || []).push(() => { if(document.querySelector('#page-dashboard.active')) nf120Home(); });

/* ---------- Messages: quick replies that really work ---------- */
try{ NF119_QR_CUST.splice(0, NF119_QR_CUST.length,
  'Available po! Ilan po ang kailangan ninyo?',
  'Pasensya na po, out of stock po ito ngayon. Babalitaan ko po kayo pagdating.',
  'Natanggap na po namin ang bayad. Salamat po, {name}!',
  'Papunta na po ang delivery ninyo ngayon.',
  'Dito po kayo pwedeng magbayad, GCash o bank. Nandito po ang QR at details: {paylink}',
  'Hi {name}, paalala lang po: {balance} pa po ang balance ninyo. Dito po pwedeng magbayad: {paylink}'); }catch(e){}
const NF120 = {link: {}};
function nf120Bal(){ try{ const c = nf119Conv(); return nf88Owed(activeConvId, nf119Name(c)).total || 0; }catch(e){ return 0; } }
async function nf120Link(){ const id = activeConvId; if(NF120.link[id]) return NF120.link[id]; let link = null;
  try{ if(myBusiness){ const { data } = await sb.rpc('create_statement_link', {p_buyer: id}); if(data) link = appBaseUrl() + '#st/' + data; } else link = appBaseUrl() + '#st/demo'; }catch(e){}
  if(link) NF120.link[id] = link; return link; }
try{ const _f120 = nf119Fill; nf119Fill = function(t){ return _f120.call(this, String(t).replace(/\{gcash\}/g, () => { let a = null; try{ a = (getMyPaymentAccounts() || []).find(x => x.type === 'gcash'); }catch(e){} return a ? `${a.accountNumber}${a.accountName ? ' (' + a.accountName + ')' : ''}` : '{paylink}'; })).replace(/\{paylink\}/g, NF120.preview ? '[your pay link with QR]' : '{paylink}'); }; window.nf119Fill = nf119Fill; }catch(e){}
try{ const _qo120 = nf119QrOpen; nf119QrOpen = function(){ NF120.preview = true; try{ _qo120.apply(this, arguments); }finally{ NF120.preview = false; }
    // the balance reminder only makes sense when they owe something
    if(!(nf120Bal() > 0)) document.querySelectorAll('#nf119Qr .qr .use').forEach(b => { if(/balance ninyo/.test(b.textContent)) b.closest('.qr').remove(); });
    const h = document.querySelector('#nf119Qr .hint'); if(h) h.textContent = 'Tap one and it goes into the message box. Names, balances and your pay link (with your QR) fill in by themselves.'; }; window.nf119QrOpen = nf119QrOpen; }catch(e){}
try{ nf119QrUse = async function(w, i){ const {mine, base} = nf119QrList(); const t = (w === 'm' ? mine : base)[i]; if(!t) return; slClose('nf119Qr'); const inp = document.getElementById('msgInput'); if(!inp) return;
    let txt = nf119Fill(t);
    if(/\{paylink\}/.test(txt)){ inp.value = 'Making your pay link…'; const link = await nf120Link(); if(!link){ inp.value = ''; showToast("Couldn't make the pay link. Check your internet and try again.", 'warn'); return; } txt = txt.replace(/\{paylink\}/g, link); }
    inp.value = txt; try{ autoResizeComposer(inp); }catch(e){} inp.focus({preventScroll: true}); }; window.nf119QrUse = nf119QrUse; }catch(e){}

/* ---------- Messages: a clear "your turn" mark on chats (no overlapping tags) ---------- */
try{ nf119ListMarks = function(){
  const list = document.querySelectorAll('#page-messages .nf33-row'); if(!list.length) return; const all = nf119AllConvs(), store = nf119All();
  list.forEach(row => { const m = (row.getAttribute('onclick') || '').match(/selectConversation\('([^']+)'/); if(!m) return; const c = all.find(x => String(x.id) === m[1]); if(!c) return;
    const ms = nf119Msgs(c), last = ms[ms.length - 1], wait = last && last.from === 'them' && !(last.date && typeof APP_TODAY !== 'undefined' && daysBetween(last.date, APP_TODAY) > 14), due = ((store[c.id] || {}).r || []).some(nf119Due);
    const k = (wait ? 'w' : '') + (due ? 'd' : ''); if(row.dataset.n120 === k) return; row.dataset.n120 = k; row.querySelectorAll('.nf119-lm, .nf120-rb').forEach(x => x.remove()); row.classList.toggle('nf120-wait', wait); row.classList.toggle('nf120-due', due);
    const av = row.querySelector('.nf33-av'); if(av && (wait || due)){ const b = document.createElement('i'); b.className = 'nf120-rb' + (due ? ' d' : ''); b.title = due ? 'Reminder due' : 'Waiting for your reply'; b.setAttribute('aria-label', b.title);
      b.innerHTML = due ? '<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>' : '<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M9 17 4 12l5-5"/><path d="M20 18v-2a4 4 0 0 0-4-4H4"/></svg>';
      av.appendChild(b); } });
}; window.nf119ListMarks = nf119ListMarks; }catch(e){}

/* ---------- Getting started: the button says what it is, and the checklist has room ---------- */
try{ const _c120 = nf118Coach; nf118Coach = function(){ const r = _c120.apply(this, arguments); try{ const c = document.getElementById('nf118Coach'); const g = c && c.querySelector('.go'); if(g && !g.querySelector('.nf120-cta')) g.insertAdjacentHTML('beforeend', '<span class="nf120-cta">Open</span>'); }catch(e){} return r; }; window.nf118Coach = nf118Coach; }catch(e){}
