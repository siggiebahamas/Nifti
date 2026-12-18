/* ===== R118 =====
   1) No jump to the top, anywhere: after any click on a page, the page stays where the person was.
   2) Getting started: a guided checklist with "Show me how" walkthroughs that point at the real buttons,
      a small progress button on every page, and a little celebration for every step done. */

/* ---------- 1) global no-jump guard ---------- */
const NF118 = {t: 0, y: 0, pg: '', sig: '', ok: 0, live: false};
function nf118Pg(){ const p = document.querySelector('#view-app .app-page.active'); return p ? p.id : ''; }
function nf118Sig(){ const p = document.querySelector('#view-app .app-page.active'); if(!p) return ''; return [...p.querySelectorAll('h1, h2')].filter(h => h.offsetParent).slice(0, 2).map(h => h.textContent.trim().slice(0, 40)).join('|'); }
function nf118Modal(){ return !!document.querySelector('.share-modal-backdrop, .nf82-ov:not([hidden]), #orderDetailModal:not(.hidden)'); }
window.nf118Allow = function(){ NF118.ok = performance.now(); };
const NF118_NAV = /^(open|see|view|go to|go\b|back|show me|details|learn|read|explore|start|set up|try)\b|→|›/i;
document.addEventListener('click', e => {
  const t = e.target && e.target.closest && e.target.closest('button, a, [role=button], [role=tab], [onclick], label, summary, input, select, tr, li');
  if(!t || !document.getElementById('view-app') || !t.closest('#view-app, .share-modal-backdrop, #orderDetailModal, .notif-dropdown')) return;
  if(t.closest('.sidebar, #bottomNav, .bnav-item, .more-sheet, .nav-item, #nf82Spot, #nf118G, #nf82Onb')) return;
  const txt = (t.textContent || '').trim();
  const nav = NF118_NAV.test(txt) && !t.closest('.share-modal-backdrop, #orderDetailModal'); // open/see/back: moving is fine, unless all it did was open a popup
  const y = window.scrollY; if(y < 150) return;
  Object.assign(NF118, {t: performance.now(), y, pg: nf118Pg(), sig: nf118Sig(), nav});
  if(NF118.live) return; NF118.live = true;
  const loop = () => {
    const now = performance.now(), modal = nf118Modal();
    if(now - NF118.t > (modal ? 600000 : 1600) || nf118Pg() !== NF118.pg || NF118.ok > NF118.t){ NF118.live = false; return; }
    const s = nf118Sig(); if(s && NF118.sig && s !== NF118.sig){ NF118.live = false; return; } // a sub-page opened: top is right
    if(window.scrollY < NF118.y - 200 && (!NF118.nav || modal)){ const max = document.documentElement.scrollHeight - innerHeight; const to = Math.min(NF118.y, max); if(to > window.scrollY + 40) window.scrollTo({top: to, behavior: 'instant'}); }
    if(modal) NF118.t = Math.max(NF118.t, now - 1000); // keep watching until the popup closes, then one more second
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}, true);
// intentional moves are allowed: scrolling to a field or a section the person asked for
try{ const _siv = Element.prototype.scrollIntoView; Element.prototype.scrollIntoView = function(){ NF118.ok = performance.now(); return _siv.apply(this, arguments); }; }catch(e){}
try{ const _foc = HTMLElement.prototype.focus; HTMLElement.prototype.focus = function(o){ if(!(o && o.preventScroll)){ const r = this.getBoundingClientRect(); if(r.bottom < 0 || r.top > innerHeight) NF118.ok = performance.now(); } return _foc.apply(this, arguments); }; }catch(e){}
try{ const _t17 = nf117Top; nf117Top = function(){ NF118.ok = performance.now(); return _t17.apply(this, arguments); }; window.nf117Top = nf117Top; }catch(e){}
['nf117ApOpen', 'nf117ApClose', 'nf82ScrollTo', 'nf48PeekFull', 'nf49Top'].forEach(n => { try{ const f = window[n]; if(typeof f === 'function' && !f._n118){ const w = function(){ NF118.ok = performance.now(); return f.apply(this, arguments); }; w._n118 = 1; window[n] = w; } }catch(e){} });

/* ---------- 2) Getting started ---------- */
const NF118G = {guide: null, i: 0, el: null, raf: 0, wait: 0};
function nf118Key(s){ return 'nf118-' + s + ':' + (myBusiness ? myBusiness.id : 'demo'); }
function nf118LS(k, v){ try{ if(v === undefined) return localStorage.getItem(nf118Key(k)); if(v === null) localStorage.removeItem(nf118Key(k)); else localStorage.setItem(nf118Key(k), v); }catch(e){ return null; } }
const NF118_META = {
  type:   {ch: 0, ic: '<path d="M3 9.5 12 3l9 6.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>', sc: 'So the coach, tips and examples fit your kind of shop.'},
  pay:    {ch: 0, ic: '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20M6 15h4"/>', sc: 'Your GCash, Maya or bank details appear on every bill, so customers know where to send money.'},
  items:  {ch: 0, ic: '<path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8z"/><circle cx="7.5" cy="7.5" r="1.5"/>', sc: 'Try it: add 3 things you sell most, with your price.'},
  sale:   {ch: 1, ic: '<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><path d="M3 6h18M16 10a4 4 0 0 1-8 0"/>', sc: 'Scenario: a customer buys 2 items and pays cash. Record it.'},
  utang:  {ch: 1, ic: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M19 8v6M22 11h-6"/>', sc: 'Scenario: Aling Nena takes ₱350 of goods and will pay next week.'},
  remind: {ch: 1, ic: '<path d="M22 2 11 13M22 2l-7 20-4-9-9-4z"/>', sc: 'Scenario: payday is here. Send a friendly reminder with a pay link.'},
  team:   {ch: 2, ic: '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/>', sc: 'Your helper records sales too. They only see what you allow.'},
  qr:     {ch: 2, ic: '<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><path d="M14 14h3v3h-3zM18 18h3v3h-3z"/>', sc: 'Print or share your shop QR so customers can order and pay.'}
};
const NF118_CH = ['Set up your shop', 'Your first day', 'Bonus'];
// one more optional step: share your QR
try{ const _st118 = nf82Steps; nf82Steps = function(){ const st = _st118.apply(this, arguments); if(!st.some(s => s.k === 'qr')){ const sk = nf82Skipped(); const done = !!nf118LS('qr'); st.push({k: 'qr', t: 'Share your shop QR', d: 'Customers scan it to order or pay you.', m: '1 min', opt: true, done, skipped: !done && sk.includes('qr')}); } return st; }; window.nf82Steps = nf82Steps; }catch(e){}
document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('.nf117-qr button, #nf117QrSh, .nf117-qrov button'); if(b) nf118LS('qr', '1'); }, true);

const NF118SC = {t: 0, v: null};
function nf118State(){ const now = Date.now(); if(NF118SC.v && now - NF118SC.t < 1500) return NF118SC.v; NF118SC.v = nf118StateRaw(); NF118SC.t = now; return NF118SC.v; }
function nf118StateRaw(){
  const st = nf82Steps(), active = st.filter(s => !s.skipped), done = active.filter(s => s.done).length, need = active.filter(s => !s.opt);
  const next = active.find(s => !s.done && !s.opt) || active.find(s => !s.done);
  const mins = active.filter(s => !s.done).reduce((a, s) => a + (s.m === '30 sec' ? 0.5 : parseFloat(s.m) || 1), 0);
  return {st, active, done, total: active.length, all: need.every(s => s.done), allAll: active.every(s => s.done), next, mins: Math.max(1, Math.round(mins)), pct: active.length ? Math.round(done / active.length * 100) : 100};
}
function nf118Level(d, n){ const r = n ? d / n : 1; return r >= 1 ? 'Shop pro' : r >= 0.7 ? 'Running smooth' : r >= 0.34 ? 'Open for business' : 'Just opened'; }
function nf118Ring(pct, size){ const R = size / 2 - 5, C = 2 * Math.PI * R; return `<svg viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" aria-hidden="true"><circle cx="${size / 2}" cy="${size / 2}" r="${R}" fill="none" stroke="#DCFCE7" stroke-width="6"/><circle cx="${size / 2}" cy="${size / 2}" r="${R}" fill="none" stroke="#16A34A" stroke-width="6" stroke-linecap="round" stroke-dasharray="${(pct / 100 * C).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 ${size / 2} ${size / 2})"/></svg>`; }

function nf118ListHtml(S, where){
  const ck = nf82Ic('<path d="M20 6 9 17l-5-5"/>', 15);
  return NF118_CH.map((name, ci) => { const rows = S.active.filter(s => (NF118_META[s.k] || {ch: 2}).ch === ci); if(!rows.length) return '';
    const dn = rows.filter(s => s.done).length;
    return `<div class="ch"><div class="chh"><b>${name}</b><span>${dn} of ${rows.length}</span></div><ol>${rows.map(s => { const m = NF118_META[s.k] || {}, isNext = S.next === s;
      return `<li class="${s.done ? 'done' : isNext ? 'next' : ''}"><span class="ic">${s.done ? ck : nf82Ic(m.ic || '<circle cx="12" cy="12" r="9"/>', 18)}</span><div class="w"><b>${nf82E(s.t)}${s.opt ? ' <em>bonus</em>' : ''}</b><small>${nf82E(s.d)}</small></div>
        ${s.done ? '<span class="dn">Done</span>' : `<span class="ac"><button type="button" class="nf82-btn ${isNext ? 'p' : 's'}" onclick="nf118Do('${s.k}', '${where}')">${isNext ? 'Show me how' : 'Show me'}</button><button type="button" class="sk" onclick="nf118Skip('${s.k}')" aria-label="Skip ${nf82E(s.t)}" title="Skip for now">Skip</button></span>`}</li>`; }).join('')}</ol></div>`; }).join('');
}
function nf118NextHtml(S, where){
  const s = (NF82O.open === 'pay' && where === 'home' && S.st.find(x => x.k === 'pay' && !x.done)) || S.next; if(!s) return '';
  const m = NF118_META[s.k] || {};
  const pay = NF82O.open === 'pay' && s.k === 'pay' && where === 'home' ? nf82PayFormHtml() : '';
  return `<div class="nx"><span class="nxi">${nf82Ic(m.ic || '<circle cx="12" cy="12" r="9"/>', 26)}</span><div class="nxw"><small>Up next · ${nf82E(s.m)}</small><b>${nf82E(s.t)}</b><p>${nf82E(m.sc || s.d)}</p></div>
    <div class="nxa"><button type="button" class="nf82-btn p big" onclick="nf118Do('${s.k}', '${where}')">${nf82Ic('<circle cx="12" cy="12" r="10"/><path d="m10 8 6 4-6 4z"/>', 18)}Show me how</button><button type="button" class="nf82-lk" onclick="nf118Do('${s.k}', '${where}', true)">I'll do it myself</button></div>${pay}</div>`;
}
function nf118SkippedHtml(S){ const sk = S.st.filter(s => s.skipped); return sk.length ? `<p class="skl">Skipped: ${sk.map(s => `<span>${nf82E(s.t)} <button type="button" class="nf82-lk" onclick="nf83Unskip('${s.k}')">Bring back</button></span>`).join('')}</p>` : ''; }

// Home card: replaces the old Start here look, same place
try{ nf82StartHtml = function(){
  const S = nf118State(), x = `<button type="button" class="cx" onclick="nf82StartHide()" aria-label="Close Getting started" title="Close">${nf82Ic('<path d="M18 6 6 18M6 6l12 12"/>', 18)}</button>`;
  if(S.all) return `<section class="panel-card nf82-start nf118-gs ok" id="nf82Start"><div class="hd"><span class="ring">${nf118Ring(100, 64)}<i>${nf82Ic('<path d="M20 6 9 17l-5-5"/>', 22)}</i></span><div class="tt"><span class="lv">Shop pro</span><h2>You're set up</h2><p>Home now shows what to do each day.${S.allAll ? '' : ' A bonus step is still open below.'}</p></div><div class="ha"><button type="button" class="nf82-btn s" onclick="nf82TourStart()">Show me around</button>${x}</div></div>${S.allAll ? '' : nf118ListHtml(S, 'home')}</section>`;
  return `<section class="panel-card nf82-start nf118-gs" id="nf82Start" aria-labelledby="nf82StartH"><div class="hd"><span class="ring">${nf118Ring(S.pct, 64)}<i>${S.done}/${S.total}</i></span>
      <div class="tt"><span class="lv">${nf118Level(S.done, S.total)}</span><h2 id="nf82StartH">Getting started</h2><p>${S.done} of ${S.total} done · about ${S.mins} minute${S.mins === 1 ? '' : 's'} left. We'll point at every button.</p></div>
      <div class="ha"><button type="button" class="nf82-btn s" onclick="nf82TourStart()">Show me around</button>${x}</div></div>
    <div class="bar"><i style="width:${S.pct}%"></i></div>
    ${nf118NextHtml(S, 'home')}
    <details class="all"${nf118LS('open') ? ' open' : ''} ontoggle="nf118LS('open', this.open ? '1' : null)"><summary>See the whole checklist</summary>${nf118ListHtml(S, 'home')}${nf118SkippedHtml(S)}</details>
  </section>`;
}; window.nf82StartHtml = nf82StartHtml; }catch(e){}
try{ nf82StartHide = function(){ nf118LS('collapsed', '1'); const el = document.getElementById('nf82StartW'); if(el) el.remove(); try{ localStorage.setItem('nifti-start-hide:' + (myBusiness ? myBusiness.id : 'demo'), APP_TODAY); }catch(e){} nf118Coach(); showToast('Closed. Your checklist is in the green Getting started button, bottom corner.', 'info'); }; window.nf82StartHide = nf82StartHide; }catch(e){}

async function nf118Skip(k){ NF118SC.v = null; await nf83Skip(k); nf118Coach(); if(document.getElementById('nf118Pop')) nf118PopOpen(); }

// small button on every page until the basics are done
function nf118Own(){ try{ return isPrivilegedUser() && !previewRole && typeof BK !== 'undefined' && BK.loaded; }catch(e){ return false; } }
function nf118Coach(){
  let c = document.getElementById('nf118Coach');
  const app = document.getElementById('view-app'), show = app && !app.classList.contains('hidden') && nf118Own() && !nf118LS('gone') && !NF118G.guide;
  let S = null; if(show) try{ S = nf118State(); }catch(e){}
  const homeCard = document.getElementById('nf82StartW'), onHome = homeCard && homeCard.isConnected && !!document.querySelector('#page-dashboard.active');
  if(!show || !S || S.all || onHome){ if(c) c.hidden = true; return; }
  if(!c){ c = document.createElement('div'); c.id = 'nf118Coach'; document.body.appendChild(c); }
  const html = `<button type="button" class="go" onclick="nf118PopOpen()" aria-label="Getting started, ${S.done} of ${S.total} done"><span class="r">${nf118Ring(S.pct, 40)}<i>${S.done}/${S.total}</i></span><span class="t"><b>Getting started</b><small>Next: ${nf82E(S.next ? S.next.t : 'all done')}</small></span></button><button type="button" class="x" onclick="nf118Gone()" aria-label="Hide Getting started" title="Hide">${nf82Ic('<path d="M18 6 6 18M6 6l12 12"/>', 14)}</button>`;
  if(c.dataset.k !== html){ c.dataset.k = html; c.innerHTML = html; }
  c.hidden = false;
}
function nf118Gone(){ nf118LS('gone', '1'); nf118Coach(); showToast('Hidden. Bring it back any time: tap your name, then Getting started.', 'info'); }
function nf118Bring(){ nf118LS('gone', null); nf118LS('collapsed', null); try{ localStorage.removeItem('nifti-start-hide:' + (myBusiness ? myBusiness.id : 'demo')); }catch(e){} try{ closeUserMenu(); }catch(e){} nf118PopOpen(); }

// the checklist as one centred popup (from the button or the name menu)
function nf118PopOpen(){
  nf83CloseOverlays();
  const S = nf118State();
  const body = S.all ? `<div class="won"><span class="big">${nf82Ic('<path d="M20 6 9 17l-5-5"/>', 34)}</span><h3>You're set up</h3><p>That's the basics. Home shows what to do each day.</p></div>${S.allAll ? '' : nf118ListHtml(S, 'pop')}`
    : `${nf118NextHtml(S, 'pop')}${nf118ListHtml(S, 'pop')}${nf118SkippedHtml(S)}`;
  slModal('nf118Pop', `<div class="sl-sheet-h"><b>Getting started</b><button class="sl-x" onclick="slClose('nf118Pop')" aria-label="Close">✕</button></div>
    <div class="nf118-gs pop"><div class="hd"><span class="ring">${nf118Ring(S.pct, 64)}<i>${S.done}/${S.total}</i></span><div class="tt"><span class="lv">${nf118Level(S.done, S.total)}</span><h2>${S.all ? 'Nice work' : 'Your first steps'}</h2><p>${S.all ? 'Everything important is done.' : `${S.done} of ${S.total} done · about ${S.mins} min left`}</p></div></div><div class="bar"><i style="width:${S.pct}%"></i></div>${body}</div>`);
}

// "Show me how": open the right place, then point at each button in turn
function nf118Do(k, where, self){
  try{ slClose('nf118Pop'); }catch(e){}
  if(self){ return nf82StepGo(k); }
  const phone = innerWidth < 900;
  const txt = (sel, re) => () => [...document.querySelectorAll(sel)].filter(e => re.test(e.textContent || ''));
  const G = {
    sale: phone ? {pre: () => { go('sales'); setTimeout(() => { try{ openQuickSale(); }catch(e){} }, 300); }, steps: [
        {s: '#nf88Ord button.nm', t: 'Tap an item', x: 'A customer buys this. Tap once for 1, tap again for 2.'},
        {s: '#nf88Ord .nf82-btn.p.big', t: 'Tap Save sale', x: 'Total and change are worked out for you. That\'s it!', end: true}]}
      : {pre: () => go('dashboard'), steps: [
        {s: 'button[onclick^="toggleCreateMenu"]', t: 'Tap + Create', x: 'Everything new starts here: sales, utang, expenses, orders.'},
        {s: txt('#createMenuDropdown .notif-item, .notif-dropdown .notif-item', /record a sale/i), t: 'Tap "Record a sale"', x: 'This opens the counter.'},
        {s: '#nf88Ord button.nm', t: 'Tap an item', x: 'A customer buys this. Tap once for 1, tap again for 2.'},
        {s: '#nf88Ord .nf82-btn.p.big', t: 'Tap Save sale', x: 'Total and change are worked out for you. That\'s it!', end: true}]},
    items: {pre: () => nf83BringOpen('items'), steps: [
        {s: '#nf83Bring input[placeholder^="e.g."]', t: 'Type an item you sell', x: 'Like "Coke 1.5L" or "Dog food 1kg". Then type its prices on the same line.', next: true},
        {s: '#nf83Bring .nf82-lk.add', t: 'Add more lines', x: 'Tap here for another item. Three is enough to start.', next: true},
        {s: '#nf83Bring .nf82-btn.p', t: 'Tap Save items', x: 'Done. You can always add more later, or start from a ready list.', end: true}]},
    utang: {pre: () => nf83BringOpen('utang'), steps: [
        {s: '#nf83Bring input[placeholder^="e.g."]', t: 'Who owes you?', x: 'Type their name, like "Aling Nena".', next: true},
        {s: '#nf83Bring input[placeholder="0"]', t: 'How much?', x: 'Type the amount, like 350.', next: true},
        {s: '#nf83Bring select', t: 'When will they pay?', x: 'Pick a day. Nifti reminds you when it\'s due.', next: true},
        {s: '#nf83Bring .nf82-btn.p', t: 'Tap Save', x: 'Now you\'ll never forget who owes you.', end: true}]},
    pay: {pre: () => { go('dashboard'); NF82O.open = 'pay'; nf118LS('collapsed', null); try{ localStorage.removeItem('nifti-start-hide:' + (myBusiness ? myBusiness.id : 'demo')); }catch(e){} setTimeout(() => nf82StartPaint(true), 200); }, steps: [
        {s: '#nf83PayNum', t: 'Your number', x: 'GCash or Maya: 11 digits starting with 09. Bank: the account number.', next: true},
        {s: '#nf83PayName', t: 'Name on your GCash', x: 'Exactly as it shows in the GCash app.', next: true},
        {s: '#nf82StartW .pf .nf82-btn.p', t: 'Tap Save GCash', x: 'It now shows on every bill and pay link.', end: true}]},
    remind: {pre: () => go('dashboard'), steps: [
        {s: () => [...document.querySelectorAll('#page-dashboard button')].filter(b => /^\s*remind/i.test(b.textContent)), t: 'Tap Remind', x: 'The message and their pay link are already written for you.', end: true, none: 'Nobody owes you yet. Record an utang first, then Remind shows up here.'}]},
    team: {pre: () => go('team'), steps: [
        {s: () => [...document.querySelectorAll('#page-team button')].filter(b => /add|invite/i.test(b.textContent)), t: 'Add your teammate', x: 'Type their name and phone or email. Then choose what they can see.', end: true}]},
    qr: {pre: () => go('shopgrow'), steps: [
        {s: '.nf117-qr', t: 'Your shop QR', x: 'Share it in your group chats, or print it for the counter.', next: true},
        {s: () => [...document.querySelectorAll('.nf117-qr button')].filter(b => /share|print/i.test(b.textContent)), t: 'Share or print it', x: 'Customers scan it to order or pay you.', end: true}]}
  };
  if(k === 'type') return nf82OnbOpen(1);
  const g = G[k]; if(!g) return nf82StepGo(k);
  nf83CloseOverlays();
  NF118G.guide = {k, steps: g.steps}; NF118G.i = 0; nf118Coach();
  try{ g.pre(); }catch(e){}
  setTimeout(() => nf118Step(0), 450);
}
function nf118Find(sel){ const list = typeof sel === 'function' ? [].concat(sel() || []) : [...document.querySelectorAll(sel)]; return list.find(e => { if(!e) return false; const r = e.getBoundingClientRect(); return r.width > 4 && r.height > 4 && getComputedStyle(e).visibility !== 'hidden'; }) || null; }
function nf118Step(i){
  const G = NF118G.guide; if(!G) return;
  if(i >= G.steps.length) return nf118End(true);
  NF118G.i = i; const st = G.steps[i]; let tries = 0; clearTimeout(NF118G.wait);
  const look = () => { if(NF118G.guide !== G) return; const el = nf118Find(st.s);
    if(el){ try{ el.scrollIntoView({block: 'center', behavior: 'instant'}); }catch(e){} return nf118Draw(el, st, i, G); }
    if(++tries < 30){ NF118G.wait = setTimeout(look, 150); return; }
    nf118Draw(null, Object.assign({}, st, {x: st.none || ('Look for "' + st.t.replace(/^Tap /, '') + '" on this screen. ' + st.x), next: true}), i, G); };
  look();
}
function nf118Draw(el, st, i, G){
  let ov = document.getElementById('nf118G');
  if(!ov){ ov = document.createElement('div'); ov.id = 'nf118G'; ov.innerHTML = '<div class="dm t"></div><div class="dm r"></div><div class="dm b"></div><div class="dm l"></div><div class="ring"></div><div class="tip" role="dialog" aria-live="polite"></div>'; document.body.appendChild(ov);
    ov.addEventListener('click', e => { if(e.target.classList.contains('dm')){ const tp = ov.querySelector('.tip'); tp.classList.remove('nudge'); void tp.offsetWidth; tp.classList.add('nudge'); } });
    document.addEventListener('keydown', e => { if(NF118G.guide && e.key === 'Escape') nf118End(false); }, true); }
  ov.hidden = false; NF118G.el = el;
  const n = G.steps.length, tip = ov.querySelector('.tip');
  tip.innerHTML = `<div class="tn"><span class="dots">${G.steps.map((_, j) => `<i class="${j < i ? 'd' : j === i ? 'on' : ''}"></i>`).join('')}</span><span>Step ${i + 1} of ${n}</span></div><b>${nf82E(st.t)}</b><p>${nf82E(st.x)}</p>
    <div class="tf"><button type="button" class="nf82-lk" onclick="nf118End(false)">Stop guide</button>${st.next || !el ? `<button type="button" class="nf82-btn p" onclick="nf118Step(${i + 1})">${i === n - 1 ? 'Finish' : 'Next'}</button>` : `<span class="hint">${nf82Ic('<path d="M12 19V5M5 12l7-7 7 7"/>', 15)} Tap the green box</span>`}</div>`;
  ov.classList.toggle('free', !el);
  const place = () => {
    if(ov.hidden) return; const vw = innerWidth, vh = innerHeight, tw = Math.min(360, vw - 24); tip.style.width = tw + 'px';
    const D = ov.querySelectorAll('.dm'), ring = ov.querySelector('.ring');
    if(!NF118G.el || !NF118G.el.isConnected){ D[0].style.cssText = 'left:0;top:0;width:100vw;height:100vh'; [1, 2, 3].forEach(j => D[j].style.cssText = 'display:none'); ring.style.display = 'none'; tip.style.left = Math.round((vw - tw) / 2) + 'px'; tip.style.top = Math.round(vh / 2 - tip.offsetHeight / 2) + 'px'; return; }
    const r = NF118G.el.getBoundingClientRect(), p = 6, L = Math.max(0, r.left - p), T = Math.max(0, r.top - p), R = Math.min(vw, r.right + p), B = Math.min(vh, r.bottom + p);
    D[0].style.cssText = `left:0;top:0;width:100vw;height:${T}px`; D[2].style.cssText = `left:0;top:${B}px;width:100vw;height:${Math.max(0, vh - B)}px`;
    D[3].style.cssText = `left:0;top:${T}px;width:${L}px;height:${B - T}px`; D[1].style.cssText = `left:${R}px;top:${T}px;width:${Math.max(0, vw - R)}px;height:${B - T}px`;
    ring.style.cssText = `display:block;left:${L}px;top:${T}px;width:${R - L}px;height:${B - T}px`;
    let top = B + 14, left = Math.min(Math.max(12, r.left), vw - tw - 12);
    if(top + tip.offsetHeight > vh - 12) top = T - tip.offsetHeight - 14;
    if(top < 12) top = Math.max(12, Math.min(vh - tip.offsetHeight - 12, vh - tip.offsetHeight - 12));
    tip.style.left = Math.round(left) + 'px'; tip.style.top = Math.round(top) + 'px';
  };
  place(); ov._place = place;
  if(!NF118G.raf){ const loop = () => { if(!NF118G.guide){ NF118G.raf = 0; return; } place(); NF118G.raf = requestAnimationFrame(loop); }; NF118G.raf = requestAnimationFrame(loop); }
  if(el && !st.next){ const h = e => { if(NF118G.guide !== G || NF118G.i !== i) return document.removeEventListener('click', h, true); if(el.contains(e.target)){ document.removeEventListener('click', h, true); setTimeout(() => st.end ? nf118End(true) : nf118Step(i + 1), 380); } }; document.addEventListener('click', h, true); }
}
function nf118End(fin){
  const G = NF118G.guide; NF118G.guide = null; clearTimeout(NF118G.wait); const ov = document.getElementById('nf118G'); if(ov) ov.hidden = true;
  if(fin && G){ setTimeout(() => { nf118Check(true); }, 900); }
  setTimeout(nf118Coach, 300);
}

// celebrate each step the first time it is done
function nf118Confetti(){
  const box = document.createElement('div'); box.className = 'nf118-cf'; const cols = ['#16A34A', '#22C55E', '#FACC15', '#38BDF8', '#F472B6', '#FB923C'];
  for(let j = 0; j < 70; j++){ const s = document.createElement('i'); s.style.left = (Math.random() * 100) + 'vw'; s.style.background = cols[j % cols.length]; s.style.animationDelay = (Math.random() * 0.35) + 's'; s.style.animationDuration = (1.4 + Math.random() * 1.1) + 's'; s.style.setProperty('--dx', ((Math.random() - 0.5) * 220) + 'px'); s.style.setProperty('--rot', (Math.random() * 720) + 'deg'); box.appendChild(s); }
  document.body.appendChild(box); setTimeout(() => box.remove(), 3000);
}
function nf118Win(step, S){
  let w = document.getElementById('nf118Win'); if(w) w.remove();
  w = document.createElement('div'); w.id = 'nf118Win'; w.setAttribute('role', 'status');
  const nx = S.next, big = S.all;
  w.innerHTML = `<div class="c${big ? ' big' : ''}"><span class="ok">${nf82Ic('<path d="M20 6 9 17l-5-5"/>', big ? 34 : 26)}</span><small>${big ? 'Level up: Shop pro' : `${S.done} of ${S.total} done · ${nf118Level(S.done, S.total)}`}</small><b>${big ? "You're open for business!" : 'Nice! ' + nf82E(step.t) + ' is done.'}</b>
    ${big ? '<p>The basics are set. Home shows what to do each day.</p>' : nx ? `<p>Next up: ${nf82E(nx.t)}</p>` : ''}
    <div class="a">${!big && nx ? `<button type="button" class="nf82-btn p" onclick="document.getElementById('nf118Win').remove(); nf118Do('${nx.k}', 'win')">Keep going</button>` : ''}<button type="button" class="nf82-btn s" onclick="document.getElementById('nf118Win').remove()">${big ? 'Yay!' : 'Later'}</button></div></div>`;
  document.body.appendChild(w); nf118Confetti();
  setTimeout(() => { const x = document.getElementById('nf118Win'); if(x === w && !w.matches(':hover')) w.remove(); }, big ? 9000 : 6000);
}
function nf118Check(loud){
  if(!nf118Own()) return; let S; try{ S = nf118State(); }catch(e){ return; }
  const raw = nf118LS('cel'); const seen = raw ? raw.split(',') : null; const doneK = S.st.filter(s => s.done).map(s => s.k);
  if(!seen){ nf118LS('cel', doneK.join(',')); return; } // first visit: nothing to celebrate yet
  const fresh = doneK.filter(k => !seen.includes(k)); if(!fresh.length) return;
  nf118LS('cel', [...new Set(seen.concat(doneK))].join(','));
  if(NF118G.guide) return; const st = S.st.find(s => s.k === fresh[fresh.length - 1]);
  if(!document.querySelector('.share-modal-backdrop')) nf118Win(st, S); else setTimeout(() => { if(!document.querySelector('.share-modal-backdrop')) nf118Win(st, S); }, 1500);
  try{ nf82StartPaint(true); }catch(e){} nf118Coach();
}
NF45_AFTER.push(() => { const rt = (window.NF43P && NF43P.rt) || setTimeout; if(NF118SC.q) return; NF118SC.q = 1; requestAnimationFrame(() => rt(() => { NF118SC.q = 0; try{ nf118Check(); nf118Coach(); }catch(e){} }, 0)); });
setInterval(() => { try{ if(nf118Own()){ nf118Check(); nf118Coach(); } }catch(e){} }, 2600);

// after the 2-question welcome: go straight into the checklist instead of a dead end
try{ const _op118 = nf82OnbPaint; nf82OnbPaint = function(){ const r = _op118.apply(this, arguments); if(NF82O.step === 3){ const ft = document.querySelector('#nf82Onb .done .ft'); if(ft && !ft.dataset.n118){ ft.dataset.n118 = 1; const p = ft.previousElementSibling; if(p && /Start here/.test(p.textContent)) p.innerHTML = 'Next, a short checklist. For each step we point at the exact button to tap. About <b>8 minutes</b> in all.'; ft.innerHTML = `<button type="button" class="nf82-btn p" onclick="nf82OnbClose(); go('dashboard'); setTimeout(() => { const S = nf118State(); if(S.next) nf118Do(S.next.k, 'onb'); }, 500)">Show me my first step</button><button type="button" class="nf82-btn s" onclick="nf82OnbClose(); go('dashboard'); setTimeout(nf82TourStart, 450)">Quick look around first</button>`; } } return r; }; window.nf82OnbPaint = nf82OnbPaint; }catch(e){}

// name menu + Settings: a way back to the checklist (the old toast promised one that did not exist)
function nf118Menu(){
  const m = document.getElementById('userMenuDropdown'); if(m && !m.querySelector('.nf118-mi')){ const d = document.createElement('div'); d.className = 'notif-item nf118-mi'; d.style.cursor = 'pointer'; d.setAttribute('onclick', 'nf118Bring()'); d.innerHTML = '<div><div class="notif-text">Getting started guide</div></div>'; const s = m.querySelector('.notif-item'); if(s) s.insertAdjacentElement('beforebegin', d); else m.appendChild(d); }
  const sc = document.querySelector('#nf82SetCard .nf82-sc-acts'); if(sc && !sc.querySelector('.nf118-sb')){ const b = document.createElement('button'); b.type = 'button'; b.className = 'nf82-btn s nf118-sb'; b.textContent = 'Getting started checklist'; b.onclick = nf118Bring; sc.appendChild(b); }
}
NF45_AFTER.push(() => { try{ nf118Menu(); }catch(e){} });
setTimeout(() => { try{ nf118Menu(); }catch(e){} }, 1500);

// new shops: the checklist sits first on Home, above Today's list (both painters agree on this order, so nothing moves back and forth)
try{ const _sp118 = nf82StartPaint; nf82StartPaint = function(){ try{ window.NF118_FIRST = !nf118State().all; }catch(e){} return _sp118.apply(this, arguments); }; window.nf82StartPaint = nf82StartPaint; }catch(e){}

// delivery orders: same "tap an item" hint as the counter, so a greyed-out Save never feels broken
try{ const _f118 = nf95FootHtml; nf95FootHtml = function(){ const h = _f118.apply(this, arguments); try{ if(NF88O && !NF88O.walkin && !nf95Chosen().length && !/nf118-hint/.test(h)) return '<div class="nf118-hint">Tap an item above to add it. Save order turns on once something is in the order.</div>' + h; }catch(e){} return h; }; window.nf95FootHtml = nf95FootHtml; }catch(e){}
// one popup at a time: closing overlays also closes the supplier-order and customer-order popups
try{ const _co118 = nf83CloseOverlays; nf83CloseOverlays = function(keep){ try{ const m = document.getElementById('createPoModal'); if(m && !m.classList.contains('hidden') && getComputedStyle(m).display !== 'none') closeCreatePOModal(); }catch(e){} try{ if(document.getElementById('nfwModal')) nfwClose(); }catch(e){} return _co118.apply(this, arguments); }; window.nf83CloseOverlays = nf83CloseOverlays; }catch(e){}
