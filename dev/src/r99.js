/* ===== Round 99: one Today list for everyone · money header (recap + report card) · smooth page changes · Back in popups · confirm popup · growth fixes ===== */
const NF99 = {more: false, msgSent: 0};
function nf99E(s){ return escapeHtml(String(s == null ? '' : s)); }
function nf99P(n){ return nf98qP(n); }
function nf99Ic(p, s){ return nf98Ic(p, s); }
const NF99I = {
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  alert: '<circle cx="12" cy="12" r="9"/><path d="M12 7v6M12 16.5h.01"/>',
  spark: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.8 2.8M15.6 15.6l2.8 2.8M5.6 18.4l2.8-2.8M15.6 8.4l2.8-2.8"/>',
  bulb: '<path d="M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.7V17h8v-2.3A7 7 0 0 0 12 2z"/>',
  medal: '<circle cx="12" cy="14" r="6"/><path d="M8.5 9 6 2h4l2 4 2-4h4l-2.5 7"/><path d="m12 11 1 2h2l-1.5 1.3.5 2.2-2-1.2-2 1.2.5-2.2L9 13h2z"/>',
  bank: '<path d="M3 10h18L12 4z"/><path d="M5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 20h18"/>',
  cheque: '<rect x="2" y="6" width="20" height="12" rx="2"/><path d="M6 14h6M15 14h3M6 10h12"/>',
  cash: '<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/><path d="M6 10v4M18 10v4"/>',
  hand: '<path d="M2 12h3l3-3h5a2 2 0 0 1 0 4h-3"/><path d="M5 18h9l6-6a2 2 0 0 0-3-3l-3 3"/>',
  up: '<path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/>',
  down: '<path d="M3 7l6 6 4-4 8 8"/><path d="M15 17h6v-6"/>',
  grow: '<path d="M12 22V12"/><path d="M12 12C12 7 8 4 3 4c0 5 4 8 9 8z"/><path d="M12 15c0-4 3-7 9-7 0 4-3 7-9 7z"/>',
  eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  shield: '<path d="M12 2 4 5v6c0 5 3.5 9.5 8 11 4.5-1.5 8-6 8-11V5z"/><path d="m9 12 2 2 4-4"/>'
};
function nf99Owner(){ try{ return nf98qOwner() && !(typeof previewRole !== 'undefined' && previewRole); }catch(e){ return true; } }
function nf99Today(){ return String(APP_TODAY).slice(0, 10); }

/* ================= 1. Popups: Back always returns to the popup you came from ================= */
// R98's helper closed the previous popup before the Back logic could see it, so popups opened from another popup had no Back.
try{ nf98Pop = function(id, title, body, foot, opts){
  document.querySelectorAll('body > .share-modal-backdrop').forEach(m => { if(m.id !== id && !m.querySelector('.sl-sheet')) m.remove(); });
  const m = nf45Pop(id, title, body, foot, opts); const sh = m && m.querySelector('.sl-sheet'); if(sh) sh.classList.add('nf98-sheet'); return m; }; window.nf98Pop = nf98Pop; }catch(e){}
(function(){ if(typeof slModal !== 'function' || slModal._nf99) return; const inner = slModal;
  const wm = function(id){
    const same = document.getElementById(id), keep = same && same._nf99prev && !same._nf99noBack ? same._nf99prev : null;
    const open = [...document.querySelectorAll('body > .share-modal-backdrop')].find(x => x.id && x.id !== id && x.querySelector('.sl-sheet'));
    let recent = null; try{ recent = NF89B.last && NF89B.last.id !== id && Date.now() - NF89B.at < 700 ? NF89B.last : null; }catch(e){}
    const prev = open || recent || keep || null;
    const m = inner.apply(this, arguments);
    try{ if(m){ m._nf99prev = prev && prev !== m ? prev : null; const h = m.querySelector('.sl-sheet-h'); let b = m.querySelector('.nf89-back');
      if(m._nf99prev && h){ if(!b){ b = document.createElement('button'); b.type = 'button'; b.className = 'nf89-back'; b.textContent = '‹ Back'; h.prepend(b); }
        const p = m._nf99prev; b.onclick = e => { e.stopPropagation(); m.remove(); if(!document.getElementById(p.id)) document.body.appendChild(p); try{ if(p.id === 'nf98Conf') nf98Confirm(); }catch(_){} }; }
      else if(b && !m._nf99prev) b.remove(); } }catch(e){}
    return m; };
  Object.keys(inner).forEach(k => { wm[k] = inner[k]; }); wm._nf99 = 1; window.slModal = wm; try{ slModal = wm; }catch(e){} })();
function nf99NoBack(id){ const m = document.getElementById(id); if(!m) return; m._nf99prev = null; m._nf99noBack = true; m.querySelectorAll('.nf89-back').forEach(b => b.remove()); }

/* ================= 2. Page changes fade in instead of snapping ================= */
(function(){ if(typeof navigate !== 'function' || navigate._nf99) return; const base = navigate;
  const w = function(page){
    const cur = document.querySelector('#view-app .app-page.active'); const r = base.apply(this, arguments);
    try{ const nxt = document.querySelector('#view-app .app-page.active');
      if(nxt && cur && nxt !== cur){ try{ window.scrollTo({top: 0, behavior: 'instant'}); }catch(e){ window.scrollTo(0, 0); }
        // Web Animations: pages reset their own class and style while they draw, this survives that
        if(nxt.animate && !(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)){ try{ if(nxt._nf99a) nxt._nf99a.cancel(); }catch(e){} nxt._nf99a = nxt.animate([{opacity: 0, transform: 'translateY(6px)'}, {opacity: 1, transform: 'none'}], {duration: 280, easing: 'cubic-bezier(.2,.7,.2,1)'}); } } }catch(e){}
    return r; };
  Object.keys(base).forEach(k => { w[k] = base[k]; }); w._nf99 = 1; window.navigate = w; try{ navigate = w; }catch(e){} })();

/* ================= 3. Opening or closing something keeps what you tapped under your finger (no jumping) ================= */
(function(){
  document.addEventListener('click', e => {
    const el = e.target && e.target.closest ? e.target.closest('button, summary, [role="button"], .more, label') : null; if(!el) return;
    if(el.closest('.share-modal-backdrop, .sidebar, #nf98Shell, .bottom-nav, .nf26-bn, header, .top-bar')) return;
    const page = el.closest('#view-app .app-page.active'); if(!page) return;
    const oc = String(el.getAttribute('onclick') || ''); if(/\b(go|navigate|pickLens)\(/.test(oc)) return;
    const top0 = el.getBoundingClientRect().top, y0 = window.scrollY, sig = oc + '|' + (el.textContent || '').trim().slice(0, 30); let stop = false;
    const fix = () => { if(stop) return; if(Math.abs(window.scrollY - y0) > 2){ stop = true; return; } // the page scrolled on purpose: leave it
      if(document.querySelector('#view-app .app-page.active') !== page) { stop = true; return; }
      let t = el.isConnected ? el : null;
      if(!t && oc) t = [...page.querySelectorAll('[onclick]')].find(x => (String(x.getAttribute('onclick') || '') + '|' + (x.textContent || '').trim().slice(0, 30)) === sig) || null;
      if(!t) return; const d = t.getBoundingClientRect().top - top0;
      if(Math.abs(d) > 2 && Math.abs(d) < window.innerHeight * 3){ try{ window.scrollTo({top: window.scrollY + d, behavior: 'instant'}); }catch(err){ window.scrollBy(0, d); } stop = true; } };
    requestAnimationFrame(() => requestAnimationFrame(fix)); setTimeout(fix, 140); setTimeout(fix, 420);
  }, true);
})();

/* ================= 4. Home: one "Today" list for everyone (Do these now + briefing + what to do, merged) ================= */
const NF99_HOW = {
  pay: ['Open your GCash, Maya or bank app and look for the money.', 'Tap Confirm for each one you see. It comes off what they owe.', 'Not there yet? Tap "Not in yet". Nothing changes.'],
  orders: ['Bill the orders that were delivered.', 'Confirm new orders so they get packed.', 'Answer anyone waiting on a reply.'],
  cash: ['Recount with the person who counted.', 'Check for a sale that was not recorded.', 'Write the reason so it stays on record.'],
  bills: ['Pay the one due first.', 'Tap Pay to record it.', 'Ask for more days early if money is tight.']
};
function nf99DoneKey(){ return 'nifti-today:' + ((typeof myBusiness !== 'undefined' && myBusiness && myBusiness.id) || 'demo') + ':' + nf99Today(); }
function nf99Done(){ try{ return new Set(JSON.parse(localStorage.getItem(nf99DoneKey()) || '[]')); }catch(e){ return new Set(); } }
function nf99SetDone(k, on){ const s = nf99Done(); if(on) s.add(k); else s.delete(k); try{ localStorage.setItem(nf99DoneKey(), JSON.stringify([...s])); }catch(e){} }
function nf99Tick(k){ const was = nf99Done().has(k); nf99SetDone(k, !was); nf99TodayPaint(true);
  if(!was) nf84Undo('Done. Nice one!', () => { nf99SetDone(k, false); nf99TodayPaint(true); }, 6, 'Undo'); }
window.nf99Tick = nf99Tick;
function nf99Items(){
  let items = []; try{ items = nf98Items(); }catch(e){ console.warn('nf99 items', e); }
  const b = window._nf86B || {};
  // messages: one line, not one per chat
  const msgs = items.filter(x => x.cat === 'msg'); items = items.filter(x => x.cat !== 'msg');
  if(msgs.length){ const names = msgs.map(m => m.t.replace(/^Reply to /, '')); const n = msgs.reduce((a, m) => a + (Number((m.s.match(/^(\d+)/) || [])[1]) || 1), 0);
    items.push({k: 'msgs', cat: 'msg', ic: NF98QI.chat, tone: 'b', score: 60 + Math.min(6, msgs.length), t: msgs.length === 1 ? `Reply to ${names[0]}` : `Reply to ${msgs.length} chats`, s: msgs.length === 1 ? msgs[0].s : `${n} new messages · ${names.slice(0, 3).join(', ')}${names.length > 3 ? '…' : ''}`, b: 'Reply', a: msgs.length === 1 ? msgs[0].a : "go('messages')"}); }
  // the end of the day is always on the list (later in the day it moves up)
  if(!items.some(x => x.k === 'close') && (typeof nf98ClosedToday !== 'function' || !nf98ClosedToday())) items.push({k: 'close', cat: 'close', ic: NF98QI.moon, tone: 'n', score: 30, t: 'Count the cash and close the day', s: 'Two minutes at closing. Catches mistakes the same day.', b: 'Close the day', a: 'nf98Close()'});
  // things to check from the books (cash short, missing stock, cheques, unusual costs)
  try{ if(typeof BK !== 'undefined' && BK.loaded && typeof bkFlags === 'function') bkFlags().forEach(f => { if(f.lvl !== 'red' && f.lvl !== 'amber') return; if(b.yShort && /cash/i.test(f.t)) return;
    items.push({k: 'flag:' + String(f.t).replace(/[^\w]/g, '').slice(0, 30), cat: 'check', ic: NF99I.alert, tone: f.lvl === 'red' ? 'r' : 'y', score: f.lvl === 'red' ? 74 : 50, t: `${f.t}: ${String(f.v).replace(/<[^>]+>/g, '')}`, s: String(f.s || '').replace(/<[^>]+>/g, ''), b: 'Open', a: f.a || "go('money')"}); }); }catch(e){}
  // the briefing's advice: attach it to the matching task, or add it as its own line
  const fo = b.focus;
  if(fo){ const map = {collect: 'late', stock: 'reorder'}, hit = map[fo.tag] && items.find(x => x.k === map[fo.tag]);
    if(hit){ hit.how = fo.how; hit.why = fo.why; }
    else if(['margin', 'sell', 'cost'].includes(fo.tag)) items.push({k: 'focus', cat: 'focus', ic: NF99I.spark, tone: 'g', score: fo.tag === 'sell' ? 40 : 55, t: fo.t, s: fo.why, b: 'Open', a: fo.btn[1], how: fo.how}); }
  items.forEach(x => { if(!x.how){ const h = x.cat === 'pay' ? NF99_HOW.pay : x.k === 'orders' ? NF99_HOW.orders : x.k === 'cash' ? NF99_HOW.cash : x.k === 'bills' ? NF99_HOW.bills : null; if(h) x.how = h; } });
  return items.sort((a, c) => c.score - a.score);
}
function nf99Row(x, done, first){
  return `<div class="nf99-r t-${x.tone}${done ? ' ok' : ''}${first ? ' first' : ''}">
    <button type="button" class="ck" role="checkbox" aria-checked="${done}" aria-label="${done ? 'Mark not done' : 'Mark done'}" onclick="nf99Tick('${nf99E(x.k)}')">${nf99Ic(NF99I.check, 15)}</button>
    <span class="ic">${nf99Ic(x.ic, 18)}</span>
    <div class="w"><b>${nf99E(x.t)}</b><small>${nf99E(x.s)}</small></div>
    <button type="button" class="nf82-btn ${first ? 'p' : 's'} go" onclick="${x.a}">${done ? 'See again' : nf99E(x.b)}</button></div>`;
}
function nf99Good(){ const out = [];
  try{ if(typeof BK !== 'undefined' && BK.loaded){ const p = bkPnl(bkMonth(APP_TODAY)), pl = p.sales - p.cost - p.expenses; if(pl > 0) out.push(`Profit ${nf99P(pl)} this month`); } }catch(e){}
  try{ const owe = unpaidInvoicesFor('buyer'); if(owe.length && !owe.some(r => r.daysOverdue > 0)) out.push('Supplier bills on schedule'); }catch(e){}
  try{ const late = nf83Rows().filter(g => g.bucket === 'late'); if(!late.length && nf83Rows().length) out.push('Nobody is late paying you'); }catch(e){}
  return out.slice(0, 3); }
function nf99TodayHtml(){
  const all = nf99Items(), done = nf99Done(), open = all.filter(x => !done.has(x.k)), fin = all.filter(x => done.has(x.k));
  const n = all.length, d = fin.length, pct = n ? Math.round(d / n * 100) : 0, b = window._nf86B || {};
  const first = open[0], rest = open.slice(1), shown = rest.slice(0, 4), hidden = rest.slice(4), good = nf99Good();
  const how = first && first.how ? `<details class="how"><summary>How to do it</summary>${first.why ? `<p>${nf99E(first.why)}</p>` : ''}<ol>${first.how.map(h => `<li>${nf99E(h)}</li>`).join('')}</ol></details>` : '';
  return `<div class="h"><span class="sun" aria-hidden="true">${nf99Ic(NF99I.sun, 22)}</span><div class="ht"><h2 id="nf99TodayH">Today's list</h2><p>${open.length ? 'Most money and most urgent first. Tick what you finish. Things that get fixed drop off by themselves.' : 'Nothing needs you right now. New payments, orders and messages show up here.'}</p></div>
      ${n ? `<div class="pg" aria-label="${d} done today"><b>${d && d === n ? 'All done 🎉' : d ? `✓ ${d} done today` : `${Math.min(5, open.length)} for today`}</b>${d ? `<i><s style="width:${pct}%"></s></i>` : ''}</div>` : ''}</div>
    ${first ? `<div class="lead"><span class="lab">Do this first</span>${nf99Row(first, false, true)}${how}</div>` : `<div class="clear">${nf99Ic(NF99I.spark, 22)}<span>You're on top of everything today.</span></div>`}
    ${shown.length ? `<div class="l">${shown.map(x => nf99Row(x, false)).join('')}</div>` : ''}
    ${hidden.length ? `<div class="l more${NF99.more ? ' on' : ''}" id="nf99More">${hidden.map(x => nf99Row(x, false)).join('')}</div><button type="button" class="nf99-mb" aria-expanded="${NF99.more}" onclick="nf99MoreToggle(this)">${NF99.more ? 'Show less' : `${hidden.length} more when you have time`}<span aria-hidden="true">${NF99.more ? '▴' : '▾'}</span></button>` : ''}
    ${fin.length ? `<details class="dn"><summary>Done today · ${fin.length}</summary><div class="l">${fin.map(x => nf99Row(x, true)).join('')}</div></details>` : ''}
    ${good.length ? `<div class="good">${nf99Ic(NF99I.check, 16)}<span><b>Going well:</b> ${good.map(nf99E).join(' · ')}</span></div>` : ''}
    ${b.tip ? `<div class="tip">${nf99Ic(NF99I.bulb, 16)}<span><b>Tip from Nifti:</b> ${nf99E(b.tip)}</span></div>` : ''}`;
}
function nf99MoreToggle(btn){ NF99.more = !NF99.more; const box = document.getElementById('nf99More'); if(box) box.classList.toggle('on', NF99.more);
  const n = box ? box.children.length : 0; if(btn){ btn.setAttribute('aria-expanded', NF99.more); btn.innerHTML = `${NF99.more ? 'Show less' : `${n} more when you have time`}<span aria-hidden="true">${NF99.more ? '▴' : '▾'}</span>`; }
  const el = document.getElementById('nf99Today'); if(el) el.dataset.k = ''; }
window.nf99MoreToggle = nf99MoreToggle;
function nf99TodayPaint(force){
  const home = document.getElementById('mhHome'); if(!home || !document.querySelector('#page-dashboard.active')) return;
  // the old pieces this list replaces
  ['nf98Now', 'nf98Week', 'nf85Brief'].forEach(id => { const o = document.getElementById(id); if(o) o.remove(); });
  if(home.classList.contains('nf98-fold')) home.classList.remove('nf98-fold');
  if(!nf99Owner()){ const o = document.getElementById('nf99Today'); if(o) o.remove(); return; }
  if(!home.classList.contains('nf99-own')) home.classList.add('nf99-own');
  const todo = [...home.querySelectorAll(':scope > .rows > section')].find(s => /^(What to do|Gagawin)/.test(((s.querySelector('.sect-h h4') || {}).textContent || '').trim()));
  if(todo && !todo.classList.contains('nf99-hid')) todo.classList.add('nf99-hid');
  let html = ''; try{ html = nf99TodayHtml(); }catch(e){ console.warn('nf99 today', e); return; }
  let el = document.getElementById('nf99Today');
  if(!el){ el = document.createElement('section'); el.id = 'nf99Today'; el.className = 'nf99-today panel-card'; el.setAttribute('aria-labelledby', 'nf99TodayH'); }
  if(force || el.dataset.k !== html){ const openHow = el.querySelector('details.how[open]'), openDn = el.querySelector('details.dn[open]'); el.innerHTML = html; el.dataset.k = html;
    if(openHow){ const h = el.querySelector('details.how'); if(h) h.open = true; } if(openDn){ const h = el.querySelector('details.dn'); if(h) h.open = true; } }
  const sw = document.getElementById('nf82StartW'); const a = (window.NF118_FIRST && sw && sw.parentElement === home) ? sw : home.querySelector('.hero, .page-head'); if(a && a.nextElementSibling !== el) a.insertAdjacentElement('afterend', el); else if(!a && !el.isConnected) home.prepend(el);
  // greeting line counts what's on the list
  try{ const p = home.querySelector('.hero p'); if(p){ const open = el.querySelectorAll('.lead .nf99-r, .l:not(.more) > .nf99-r:not(.ok)').length, later = el.querySelectorAll('.l.more > .nf99-r').length; const date = new Date(APP_TODAY + 'T00:00:00').toLocaleDateString('en-PH', {weekday: 'long', month: 'long', day: 'numeric'});
    const t = `${date} · ${open ? `${open} thing${open === 1 ? '' : 's'} for today${later ? `, ${later} more when you can` : ''}` : 'all clear today'}`; if(p.textContent !== t) p.textContent = t; } }catch(e){}
}
window.nf99TodayPaint = nf99TodayPaint;
// the pieces it replaces stop painting themselves
try{ nf98NowPaint = function(){ const o = document.getElementById('nf98Now'); if(o) o.remove(); const h = document.getElementById('mhHome'); if(h && h.classList.contains('nf98-fold')) h.classList.remove('nf98-fold'); }; window.nf98NowPaint = nf98NowPaint; }catch(e){}
try{ nf98WeekPaint = function(){ const o = document.getElementById('nf98Week'); if(o) o.remove(); }; }catch(e){}
try{ const ob = nf85BriefPaint; nf85BriefPaint = function(){ if(nf99Owner()){ const o = document.getElementById('nf85Brief'); if(o) o.remove(); return; } return ob.apply(this, arguments); }; }catch(e){}
NF45_AFTER.push(page => { try{ if(page && page.id === 'page-dashboard'){ nf99TodayPaint(); nf99MoneyPaint(); } }catch(e){ console.warn('nf99 home', e); } });
setInterval(() => { try{ if(document.querySelector('#page-dashboard.active') && !document.querySelector('.share-modal-backdrop') && !(document.activeElement && document.activeElement.closest && document.activeElement.closest('#nf99Today'))){ nf99TodayPaint(); nf99MoneyPaint(); } }catch(e){} }, 8000);
// Start here: "Write down who owes you" opens the quick 3-people form
try{ const o = nf82StepGo; nf82StepGo = function(k){ if(k === 'utang' && typeof nf98First === 'function'){ NF98G.first = null; return nf98First(); } return o.apply(this, arguments); }; window.nf82StepGo = nf82StepGo; }catch(e){}

/* ================= 5. Home money: the 4 pills say how you're doing, with a short recap and the month report card ================= */
function nf99In(from, to){ return nf98gIn(from, to); }
function nf99MoneyData(){
  const to = nf99Today(), from = nf98gAdd(to, -6), pTo = nf98gAdd(from, -1), pFrom = nf98gAdd(pTo, -6);
  const now = nf99In(from, to), prev = nf99In(pFrom, pTo), diff = prev.total >= 500 ? Math.round((now.total - prev.total) / prev.total * 100) : null;
  let mtd = null, prevSame = null, R = null; try{ const m = bkMonth(APP_TODAY); mtd = bkPnl(m).sales; R = nf74SameRange(m); prevSame = nf74PnlRange(R).sales; }catch(e){}
  const sd = mtd != null && prevSame >= 500 ? Math.round((mtd - prevSame) / prevSame * 100) : null;
  let late = 0; try{ late = nf83Rows().filter(g => g.bucket === 'late').reduce((a, g) => a + (Number(g.total) || 0), 0); }catch(e){}
  let next = null, over = 0; try{ const owe = unpaidInvoicesFor('buyer'); over = owe.filter(r => r.daysOverdue > 0).reduce((a, r) => a + (Number(r.balance) || 0), 0); next = owe.filter(r => r.due).map(r => String(r.due).slice(0, 10)).sort()[0] || null; }catch(e){}
  let who = null, counted = false; try{ counted = !!(BK.counts || []).find(c => c.day === APP_TODAY && !c.reopenedAt); who = mhWho(APP_TODAY); }catch(e){}
  const rc = nf98gMonthData();
  return {now, prev, diff, sd, R, late, next, over, who, counted, rc};
}
function nf99Pct(n){ const a = Math.abs(n); return a > 200 ? (n >= 0 ? 'more than double' : 'much lower') : a + '%'; }
function nf99Short(n){ return typeof nf98qShort === 'function' ? nf98qShort(n) : nf99P(n); }
function nf99RangeTxt(R){ try{ const a = new Date(R.from + 'T12:00:00'), b = new Date(R.to + 'T12:00:00'); const mo = a.toLocaleDateString('en-PH', {month: 'short'}); return a.getDate() === b.getDate() ? `${mo} ${a.getDate()}` : `${mo} ${a.getDate()}–${b.getDate()}`; }catch(e){ return 'last month'; } }
function nf99MoneyPaint(){
  const home = document.getElementById('mhHome'); if(!home || !nf99Owner()) return; const row = home.querySelector(':scope > .nf43-pills'); if(!row) return;
  let d; try{ d = nf99MoneyData(); }catch(e){ console.warn('nf99 money', e); return; }
  const best = d.now.best;
  const html = `<div class="t"><h2>Your money</h2><p><span class="in">${nf99Ic(NF99I.cash, 15)}<b>${nf99P(d.now.total)}</b> came in the last 7 days</span>${d.diff != null ? `<em class="${d.diff >= 0 ? 'up' : 'dn'}">${d.diff >= 0 ? '▲' : '▼'} ${nf99Pct(d.diff)} vs the 7 days before</em>` : ''}${best ? `<span class="bp">Top payer: <b>${nf99E(best[0])}</b> (${nf99P(best[1])})</span>` : ''}</p></div>
    <button type="button" class="nf99-rcb" onclick="nf98Report()">${nf99Ic(NF99I.medal, 18)}<span><b>${nf99E(d.rc.label.split(' ')[0])} report card</b><small>Grade ${nf99E(d.rc.grade)} · share it</small></span></button>`;
  let el = document.getElementById('nf99Money');
  if(!el){ el = document.createElement('div'); el.id = 'nf99Money'; el.className = 'nf99-money'; }
  if(el.dataset.k !== html){ el.innerHTML = html; el.dataset.k = html; }
  // above the hidden tile box: the pills code expects the box and its pills row to stay side by side
  // the old "New shops start here" card also keeps itself right before the box, so go above it too (otherwise the two swap forever)
  let box = row.previousElementSibling && row.previousElementSibling.classList.contains('mosaic') ? row.previousElementSibling : row;
  while(box.previousElementSibling && box.previousElementSibling !== el && /^(nf26Start|getStartedCard)$/.test(box.previousElementSibling.id)) box = box.previousElementSibling;
  if(el.nextElementSibling !== box) box.insertAdjacentElement('beforebegin', el);
  // one short line under each pill
  const subs = {
    'Sales this month': d.sd != null ? [`${d.sd >= 0 ? '▲' : '▼'} ${nf99Pct(d.sd)} vs ${nf99RangeTxt(d.R)}`, d.sd >= 0 ? 'up' : 'dn'] : ['This month so far', ''],
    'Cash to count tonight': d.counted ? ['Counted today ✓', 'up'] : [d.who ? `${String(d.who).split(' ')[0]} counts at closing` : 'Count it at closing', ''],
    'Owed to you': d.late >= 1 ? [`${nf99P(d.late)} is late`, 'dn'] : ['Nobody is late', 'up'],
    'Overdue to collect': d.late >= 1 ? [`${nf99P(d.late)} is late`, 'dn'] : ['', ''],
    'Supplier bills due': d.over >= 1 ? [`${nf99P(d.over)} overdue`, 'dn'] : d.next ? [`Next due ${nf85Day(d.next).replace(/^\w+,\s*/, '')}`, ''] : ['Nothing due', 'up']
  };
  row.querySelectorAll('.nf43-pill').forEach(p => { const k = ((p.querySelector('.k') || {}).textContent || '').trim(), s = subs[k]; let e = p.querySelector('.nf99-sub');
    if(!s || !s[0]){ if(e) e.remove(); return; }
    const want = `nf99-sub ${s[1]}`; if(!e){ e = document.createElement('span'); e.className = want; e.textContent = s[0]; (p.querySelector('.tx') || p).appendChild(e); }
    else { if(e.textContent !== s[0]) e.textContent = s[0]; if(e.className !== want) e.className = want; } });
}
window.nf99MoneyPaint = nf99MoneyPaint;

/* ================= 6. Confirm payments: square icons, amounts on the right, buttons in one place ================= */
const NF99_SQ = {gcash: ['G', '#0A5BD8'], maya: ['M', '#0E7A43'], bank: [NF99I.bank, '#5B21B6'], check: [NF99I.cheque, '#9A6700'], cash: [NF99I.cash, '#1F6B45'], other: [NF99I.hand, '#2F5D8A']};
function nf99Sq(kind){ const s = NF99_SQ[kind] || NF99_SQ.other; return `<span class="sq" style="background:${s[1]}" aria-hidden="true">${s[0].length === 1 ? `<b>${s[0]}</b>` : nf99Ic(s[0], 22)}</span>`; }
function nf99MethodKind(m){ m = String(m || '').toLowerCase(); return /gcash/.test(m) ? 'gcash' : /maya|paymaya/.test(m) ? 'maya' : /check|cheque/.test(m) ? 'check' : /cash/.test(m) ? 'cash' : /bank|transfer|instapay|pesonet|deposit/.test(m) ? 'bank' : 'other'; }
try{ nf98ConfRow = function(x, i, focus){
  const hl = focus && (focus === x.id || focus === x.t || (x.t === 'po' && focus === 'po')) ? ' hl' : '';
  if(x.t === 'sig'){ const s = x.s, a = NF98_APP[s.app] || NF98_APP.bank, m = s._m || (s._m = nf98SigMatch(s)), pick = s._pick != null ? s._pick : (m[0] && m[0].score >= 30 ? 0 : -1), c = m[pick];
    return `<div class="nf99-cr${hl}" data-i="${i}">${nf99Sq(s.app === 'gcash' ? 'gcash' : s.app === 'maya' ? 'maya' : 'bank')}
      <div class="w"><div class="tp"><b class="ti">${s.payer ? nf98qE(s.payer) : 'Money came in'}</b><b class="am">${nf98qP(s.amount)}</b></div>
        <small>${nf98qE(a[0])} alert on your phone · ${nf98qE(nf98When(s.received_at))}${s.reference ? ' · ref ' + nf98qE(s.reference) : ''}</small>
        <label class="mt"><span>${c ? 'Looks like' : 'Whose payment is it?'}</span><select onchange="nf98SigPick('${nf98qE(s.id)}', this.value)">${c ? '' : '<option value="-1">Pick who paid…</option>'}${m.map((o, j) => `<option value="${j}"${j === pick ? ' selected' : ''}>${nf98qE(o.name)} · owes ${nf98qP(o.owed)}${o.why && j === 0 && o.score >= 30 ? ' · ' + nf98qE(o.why) : ''}</option>`).join('')}</select></label>
        <div class="bt"><button type="button" class="nf82-btn p" ${c ? '' : 'disabled'} onclick="nf98SigOk('${nf98qE(s.id)}')">${nf99Ic(NF99I.check, 16)}Confirm</button><button type="button" class="nf82-btn s" onclick="nf98SigSkip('${nf98qE(s.id)}')">Not for a bill</button></div></div></div>`; }
  const meth = x.t === 'claim' ? x.c.method : x.c.p.method, kind = nf99MethodKind(meth), isChk = kind === 'check';
  const how = x.t === 'claim' ? `${(typeof NF82_MI === 'object' && NF82_MI[x.c.method]) || x.c.method || 'Payment'}${x.c.reference ? ' · ref ' + x.c.reference : ''} · from their pay link` : `${(PAYMENT_METHOD_LABELS || {})[x.c.p.method] || String(x.c.p.method || 'Payment').replace(/^./, c => c.toUpperCase())}${x.c.p.reference ? ' · ref ' + x.c.p.reference : ''} · ${String(x.c.po.poNumber || '').replace(/^PO-\d{4}-/, 'Order ')}`;
  return `<div class="nf99-cr${hl}" data-i="${i}">${nf99Sq(kind)}<div class="w"><div class="tp"><b class="ti">${nf98qE(x.who)}</b><b class="am">${nf98qP(x.amt)}</b></div>
    <small>Says they paid · ${nf98qE(how)}${x.at ? ' · ' + nf98qE(nf98When(x.at)) : ''}</small>
    ${x.t === 'claim' && x.c.proof_path ? `<button type="button" class="nf98-lk2" onclick="nf82ShowProof('${nf98qE(x.c.proof_path)}')">See their screenshot</button>` : ''}
    <div class="bt"><button type="button" class="nf82-btn p" onclick="nf98ConfOk(${i})">${nf99Ic(NF99I.check, 16)}${isChk ? 'Check cleared' : 'Confirm'}</button><button type="button" class="nf82-btn s" onclick="nf98ConfNo(${i})">${isChk ? 'Bounced' : 'Not in yet'}</button></div></div></div>`; }; }catch(e){}
// "Not in yet" on an order payment opens that order on top (with Back), instead of leaving for another page
try{ const o = nf98ConfNo; nf98ConfNo = function(i){ const x = (NF98Q.conf || [])[i]; if(x && x.t === 'po'){ try{ nfoOpen(x.c.po.id); }catch(e){ return o.apply(this, arguments); } return; } return o.apply(this, arguments); }; }catch(e){}

/* ================= 7. Growth ================= */
// 7a. this phone, so the same person can't invite themselves from a second account
function nf99Dev(){ let d = null; try{ d = localStorage.getItem('nifti-dev'); if(!d || d.length < 16){ const a = new Uint8Array(16); crypto.getRandomValues(a); d = [...a].map(x => x.toString(16).padStart(2, '0')).join(''); localStorage.setItem('nifti-dev', d); } }catch(e){ d = null; } return d; }
async function nf99MarkDevice(){ if(!nf98Real()) return; const k = 'nifti-dev-mark:' + myBusiness.id; try{ if(localStorage.getItem(k) === nf99Today()) return; }catch(e){}
  const d = nf99Dev(); if(!d) return; try{ const { error } = await sb.rpc('nifti_mark_device', {p_device: d}); if(!error) localStorage.setItem(k, nf99Today()); }catch(e){} }
try{ nf98gClaim = async function(){
  if(NF98G.claimed || !nf98Real() || Date.now() - (NF98G.claimT || 0) < 60000) return; NF98G.claimT = Date.now(); nf99MarkDevice();
  let code = null; try{ code = localStorage.getItem('nifti-ref'); }catch(e){} if(!code){ NF98G.claimed = true; return; }
  try{ const { data, error } = await sb.rpc('claim_referral', {p_code: code, p_device: nf99Dev()}); if(error) throw error;
    if(data && data.why === 'verify') return; // email not confirmed yet: try again next time
    NF98G.claimed = true; try{ localStorage.removeItem('nifti-ref'); }catch(e){}
    if(data && data.ok) showToast(`Welcome! You joined with ${data.by || 'a friend'}'s invite. Use Nifti this week and you both get 2 free months of Pro after beta.`, 'success');
  }catch(e){ NF98G.claimed = false; } }; }catch(e){}
NF45_AFTER.push(() => { try{ nf99MarkDevice(); }catch(e){} });

// 7b. Invite: clear rules, and how close each invited shop is to unlocking the months
function nf99UseBar(u){ u = u || {}; const p = (v, max) => Math.min(100, Math.round((Number(v) || 0) / max * 100));
  return `<div class="ub"><span><i style="width:${p(u.days, 4)}%"></i></span><small>${Math.min(4, Number(u.days) || 0)}/4 days used</small></div><div class="ub"><span><i style="width:${p(u.records, 10)}%"></i></span><small>${Math.min(10, Number(u.records) || 0)}/10 sales or orders</small></div><div class="ub"><span><i style="width:${p(u.customers, 3)}%"></i></span><small>${Math.min(3, Number(u.customers) || 0)}/3 customers</small></div>`; }
try{ nf98Invite = async function(){
  try{ if(typeof closeUserMenu === 'function') closeUserMenu(); }catch(e){}
  let r = {code: 'DEMO24', joined: 2, waiting: 1, months: 4, shops: [{name: 'Tindahan ni Lorna', status: 'pending', use: {days: 2, records: 6, customers: 2}}, {name: 'JM Pet Shop', status: 'granted'}, {name: 'Kuya Ben Agrivet', status: 'granted'}]};
  NF98G.invMsg = null; NF98G.invLink = null;
  const foot = `<button type="button" class="btn btn-primary" onclick="if(NF98G.invMsg) nf98gViber(NF98G.invMsg)">${nf99Ic(NF98GI.chat, 16)}Send on Viber</button><button type="button" class="btn btn-outline" onclick="if(NF98G.invMsg){ if(navigator.share) navigator.share({text: NF98G.invMsg}).catch(() => {}); else nf98gCopy(NF98G.invMsg, 'Message copied. Paste it in any chat.'); }">${nf99Ic(navigator.share ? NF98GI.share : NF98GI.copy, 16)}${navigator.share ? 'Share another way' : 'Copy message'}</button>`;
  const m = nf98Pop('nf98Inv', 'Invite a shop you know', `<div class="nf98-inv nf99-inv"><div class="nf98-empty2">Getting your invite link…</div></div>`, foot);
  if(nf98Real()){ try{ const { data, error } = await sb.rpc('my_referral'); if(error) throw error; r = data || r; }catch(e){ const b = m.querySelector('.nf98-inv'); if(b) b.innerHTML = `<div class="nf98-empty2">Couldn't get your invite link. Check your internet and try again.</div>`; return; } }
  const link = nf98gHome() + '?ref=' + encodeURIComponent(r.code || ''), shop = nf98gShopName();
  const msg = `Hi! I use Nifti to track utang, orders and stock for ${shop}. It's free during beta. Sign up with my link and once you've used it for a week, we both get 2 months of Pro free: ${link}`;
  NF98G.invMsg = msg; NF98G.invLink = link;
  const b = m.querySelector('.nf98-inv'); if(!b) return;
  const j = Number(r.joined) || 0, w = Number(r.waiting) || 0, mo = Number(r.months) || 0, shops = Array.isArray(r.shops) ? r.shops : [];
  const st = s => s.status === 'granted' ? '<em class="g">2 months earned</em>' : s.status === 'held' ? '<em class="y">Being checked</em>' : s.status === 'rejected' ? '<em class="r">Didn\'t count</em>' : '<em class="b">Trying Nifti</em>';
  b.innerHTML = `<div class="nf98-invh"><span class="ic">${nf99Ic(NF98GI.gift, 26)}</span><div><b>You both get 2 months of Pro free</b><span>A shop signs up with your link and uses Nifti for a week. Then you each get 2 free months of Pro after beta. Plan time, never cash. Up to 12 months for you.</span></div></div>
    <div class="nf98-invs"><div><b>${j}</b><span>shop${j === 1 ? '' : 's'} counted</span></div><div><b>${w}</b><span>still trying Nifti</span></div><div><b>${mo}</b><span>free month${mo === 1 ? '' : 's'} saved</span></div></div>
    <label class="nf98-fl" for="nf98InvLink">Your invite link</label>
    <div class="nf98-linkbox"><input id="nf98InvLink" readonly value="${nf99E(link)}" onfocus="this.select()"><button type="button" class="btn btn-outline" onclick="nf98gCopy(NF98G.invLink, 'Invite link copied.')">${nf99Ic(NF98GI.copy, 16)}Copy</button></div>
    <label class="nf98-fl" for="nf98InvMsg">Message they get</label>
    <textarea id="nf98InvMsg" rows="4" oninput="NF98G.invMsg=this.value">${nf99E(msg)}</textarea>
    ${shops.length ? `<div class="nf99-shops"><b class="hd">Shops you invited</b>${shops.slice(0, 6).map(s => `<div class="it"><div class="nm"><b>${nf99E(s.name)}</b>${st(s)}</div>${s.status === 'pending' && s.use ? `<div class="ubs">${nf99UseBar(s.use)}</div>` : ''}</div>`).join('')}</div>` : ''}
    <div class="nf99-rules">${nf99Ic(NF99I.shield, 18)}<div><b>What counts</b><span>A real shop that uses Nifti on 4 different days in its first weeks, with 10 sales or orders and 3 customers. A second account by the same person, the same phone, the same GCash number or a throwaway email doesn't count.</span></div></div>
    ${r.invited_by ? `<p class="nf98-note">You joined with ${nf99E(r.invited_by)}'s link${r.my_status === 'granted' ? ', and your 2 months are saved.' : '. Use Nifti this week and your 2 months unlock.'}</p>` : ''}
    ${!nf98Real() ? '<p class="nf98-note">Demo: this is an example link.</p>' : ''}`;
}; window.nf98Invite = nf98Invite; }catch(e){}

// 7c. Send order link: one popup, made for the customer you're chatting with
function nf99OlState(){ return NF99.ol || (NF99.ol = {bal: true, store: true}); }
try{ nf98gHeadBtn = function(){
  const bar = document.querySelector('#page-messages .nf88-ha'); if(!bar) return;
  const id = typeof activeConvId !== 'undefined' ? activeConvId : null, ok = id && nf88Kind(id) === 'customer'; let b = bar.querySelector('.nf98-olink');
  if(!ok){ if(b) b.remove(); return; }
  if(!b){ b = document.createElement('button'); b.type = 'button'; b.className = 'nf88-hb nf98-olink'; bar.appendChild(b); }
  if(b.dataset.id !== String(id)){ b.dataset.id = String(id); b.innerHTML = `${nf99Ic(NF98GI.store, 17)}<span>Order link</span>`; b.title = 'Send them your order link'; b.onclick = () => nf98OrderLink(id); } }; }catch(e){}
async function nf99OlLinks(id){
  const s = nf22Shop(), conv = nf88Conv(), name = String((conv && conv.name) || '').replace(/<[^>]+>/g, '').trim(), first = name.split(/\s+/)[0] || '';
  const L = {s, name, first, store: null, bal: null, owes: 0};
  if(s.open || !myBusiness) L.store = s.url('chat') + (first ? '&n=' + encodeURIComponent(first) : '');
  try{ const g = nf83Rows().find(x => String(x.name).toLowerCase() === name.toLowerCase() || x.id === id || x.key === id); if(g) L.owes = Number(g.total) || 0; }catch(e){}
  try{ if(myBusiness){ const { data } = await sb.rpc('create_statement_link', {p_buyer: id}); if(data) L.bal = appBaseUrl() + '#st/' + data; } else L.bal = appBaseUrl() + '#st/demo'; }catch(e){}
  return L;
}
function nf99OlMsg(L){ const S = nf99OlState(), parts = [`Hi ${L.first || 'po'}!`];
  if(S.store && L.store) parts.push(`Order from ${nf98gShopName()} anytime, even at night: ${L.store}`);
  if(S.bal && L.bal) parts.push(L.owes >= 1 ? `Balance: ${nf99P(L.owes)}. Pay by GCash or bank: ${L.bal}` : `Your account with us: ${L.bal}`);
  parts.push('Salamat po!'); return parts.join('\n'); }
try{ nf98OrderLink = async function(id){
  const m = nf98Pop('nf99Ol', 'Send order link', `<div class="nf99-ol"><div class="nf98-empty2">Making their links…</div></div>`, '', {wide: false});
  const L = await nf99OlLinks(id); NF99.olL = L; NF99.olId = id; const S = nf99OlState();
  if(!L.bal) S.bal = false; if(!L.store) S.store = false; if(L.store && !S.bal && !S.store) S.store = true;
  nf99OlPaint(); void m; };
  window.nf98OrderLink = nf98OrderLink; }catch(e){}
function nf99OlPaint(){ const L = NF99.olL, S = nf99OlState(), box = document.querySelector('#nf99Ol .nf99-ol'); if(!L || !box) return;
  NF99.olMsg = nf99OlMsg(L);
  const chip = (k, on, t, sub, dis) => `<button type="button" class="ch${on ? ' on' : ''}" role="switch" aria-checked="${on}" ${dis ? 'disabled' : ''} onclick="nf99OlSet('${k}')"><span class="bx">${nf99Ic(NF99I.check, 14)}</span><span><b>${t}</b><small>${sub}</small></span></button>`;
  box.innerHTML = `<div class="to">${nf99Ic(NF98GI.chat, 18)}<span>To <b>${nf99E(L.name || 'this customer')}</b></span></div>
    ${!L.store ? `<div class="off">${nf99Ic(NF99I.alert, 18)}<div><b>Your online store is off</b><span>Turn it on so customers can order from a link. It takes a minute.</span><button type="button" class="nf82-btn s" onclick="slClose('nf99Ol'); go('store')">Turn on my store</button></div></div>` : ''}
    <div class="chs">${chip('store', S.store, 'Order link', L.store ? 'Your items and prices. Their name is filled in.' : 'Turn on your store first', !L.store)}${chip('bal', S.bal, L.owes >= 1 ? `Their balance (${nf99P(L.owes)})` : 'Their account', L.bal ? 'They see what they owe and pay by GCash or bank.' : "Couldn't make it. Check your internet.", !L.bal)}</div>
    <label class="nf98-fl" for="nf99OlTxt">Message (you can change it)</label>
    <textarea id="nf99OlTxt" rows="6" oninput="NF99.olMsg=this.value">${nf99E(NF99.olMsg)}</textarea>
    <p class="nf99-hint">${nf99Ic(NF99I.eye, 15)}<span>Orders from this link land in Delivery orders with their name on it. You get a notification.</span></p>
    <div class="acts"><button type="button" class="btn btn-primary" ${!S.store && !S.bal ? 'disabled' : ''} onclick="nf99OlChat()">${nf99Ic(NF98GI.chat, 16)}Put it in the chat</button><button type="button" class="btn btn-outline" onclick="nf98gViber(NF99.olMsg)">${nf99Ic(NF98GI.share, 16)}Send on Viber</button><button type="button" class="btn btn-outline" onclick="nf98gCopy(NF99.olMsg, 'Message copied.')">${nf99Ic(NF98GI.copy, 16)}Copy</button></div>`;
}
function nf99OlSet(k){ const S = nf99OlState(); S[k] = !S[k]; nf99OlPaint(); }
function nf99OlChat(){ const inp = document.getElementById('msgInput'); const msg = NF99.olMsg || '';
  if(!inp){ nf98gCopy(msg, 'Message copied. Paste it in their chat.'); slClose('nf99Ol'); return; }
  inp.value = msg; inp.dispatchEvent(new Event('input', {bubbles: true})); slClose('nf99Ol'); try{ inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); }catch(e){}
  try{ inp.style.height = 'auto'; inp.style.height = Math.min(220, inp.scrollHeight) + 'px'; }catch(e){}
  showToast('Ready in the box. Tap Send.', 'success'); }
window.nf99OlSet = nf99OlSet; window.nf99OlChat = nf99OlChat;

// 7d. First win: who owes you, in 30 seconds
function nf99FirstTotal(){ const t = (NF98G.first && NF98G.first.rows || []).reduce((a, r) => a + (Number(String(r.a || '').replace(/[,₱\s]/g, '')) || 0), 0); const e = document.getElementById('nf99FTot'); if(e) e.textContent = nf99P(t); const w = document.getElementById('nf99FTotW'); if(w) w.classList.toggle('on', t >= 1); }
try{ nf98First = function(step){
  NF98G.first = NF98G.first || {rows: [{n: '', a: ''}, {n: '', a: ''}, {n: '', a: ''}], due: 'd15'};
  if(step === 2) return nf98FirstSend();
  const f = NF98G.first, due = [['payday', 'Next payday'], ['d15', 'In 15 days'], ['d30', 'In 30 days'], ['late', 'Already late']];
  const body = `<div class="nf98-first nf99-first"><div class="hero2"><span class="big">${nf99Ic(NF98QI.hand, 30)}</span><div><b>Who owes you money right now?</b><span>Type up to 3. Nifti remembers, adds them up and reminds them for you.</span></div></div>
    <div class="nf99-steps"><span class="on"><i>1</i>Who owes you</span><em></em><span><i>2</i>Send a reminder</span></div>
    <div class="rows">${f.rows.map((r, i) => `<div class="r"><span class="av">${i + 1}</span><input type="text" maxlength="120" placeholder="${['Name, e.g. Aling Nena', 'Name, e.g. JM Pet Shop', 'Name, e.g. Kuya Ben'][i]}" aria-label="Name ${i + 1}" value="${nf99E(r.n)}" oninput="NF98G.first.rows[${i}].n=this.value"><span class="pe"><i>₱</i><input type="text" inputmode="decimal" placeholder="0" aria-label="Amount owed ${i + 1}" value="${nf99E(r.a)}" oninput="NF98G.first.rows[${i}].a=this.value; nf99FirstTotal()"></span></div>`).join('')}</div>
    <div class="tot" id="nf99FTotW"><span>Owed to you</span><b id="nf99FTot">₱0</b></div>
    <div class="due"><span>When should they pay?</span><div class="chips">${due.map(([k, t]) => `<button type="button" class="${f.due === k ? 'on' : ''}" aria-pressed="${f.due === k}" onclick="NF98G.first.due='${k}'; this.parentElement.querySelectorAll('button').forEach(b => { b.classList.toggle('on', b === this); b.setAttribute('aria-pressed', b === this); })">${t}</button>`).join('')}</div></div>
    <div class="nf98-err" id="nf98FirstErr" role="alert"></div></div>`;
  nf98Pop('nf98FirstPop', 'Your first win: get paid faster', body, `<button type="button" class="btn btn-outline" onclick="slClose('nf98FirstPop')">Skip for now</button><button type="button" class="btn btn-primary" id="nf98FirstGo" onclick="nf98FirstSave()">Save, then remind them ›</button>`);
  setTimeout(nf99FirstTotal, 0);
}; window.nf98First = nf98First; }catch(e){}
try{ nf98FirstSave = async function(){
  const err = document.getElementById('nf98FirstErr'), btn = document.getElementById('nf98FirstGo'), f = NF98G.first;
  const rows = f.rows.map(r => ({n: String(r.n || '').trim(), a: Number(String(r.a || '').replace(/[,₱\s]/g, '')) || 0})).filter(r => r.n || r.a);
  if(!rows.length){ if(err) err.textContent = 'Add at least one person and how much they owe.'; return; }
  const bad = rows.find(r => r.n.length < 2 || !(r.a >= 1)); if(bad){ if(err) err.textContent = bad.n.length < 2 ? 'Each line needs a name.' : `How much does ${bad.n} owe?`; return; }
  if(btn){ btn.disabled = true; btn.textContent = 'Saving…'; }
  f.names = rows.map(r => r.n);
  NF83B.owed = rows.map(r => ({n: r.n, a: String(r.a), d: f.due || 'd15'}));
  try{ slClose('nf98FirstPop'); }catch(e){}
  try{ await nf83SaveOwed(); }catch(e){}
  if(typeof OB !== 'undefined' && OB && OB.step === 'done'){ try{ slClose('obModal'); }catch(e){} setTimeout(() => nf98FirstSend(), 250); }
}; window.nf98FirstSave = nf98FirstSave; }catch(e){}
try{ nf98FirstSend = function(){
  let gs = []; try{ const want = (NF98G.first && NF98G.first.names || []).map(n => n.toLowerCase()); gs = nf83Rows().filter(g => !want.length || want.includes(String(g.name).toLowerCase())).slice(0, 3); }catch(e){}
  const sent = NF98G.sent || (NF98G.sent = {}), tot = gs.reduce((a, g) => a + (Number(g.total) || 0), 0);
  const body = `<div class="nf98-first nf99-first"><div class="hero2 ok"><span class="big">${nf99Ic(NF99I.check, 30)}</span><div><b>Saved. ${nf99P(tot)} is now tracked.</b><span>Send each one a friendly reminder. It comes with their own link to see the balance and pay by GCash or bank.</span></div></div>
    <div class="nf99-steps"><span class="done"><i>✓</i>Who owes you</span><em class="on"></em><span class="on"><i>2</i>Send a reminder</span></div>
    <div class="list">${gs.length ? gs.map(g => `<div class="pr"><span class="av">${nf99E(String(g.name).trim().charAt(0).toUpperCase())}</span><span class="w"><b>${nf99E(g.name)}</b><small>Owes ${nf99P(g.total)}</small></span>${sent[g.id] ? `<span class="sent">${nf99Ic(NF99I.check, 15)}Sent</span>` : `<button type="button" class="btn btn-primary" onclick="NF98G.sent['${nf99E(g.id)}']=1; slClose('nf98FirstPop'); nf82Remind('${nf99E(g.id)}')">Remind</button>`}</div>`).join('') : '<div class="nf98-empty2">They are saved. Find them under Who owes you on Home.</div>'}</div></div>`;
  nf98Pop('nf98FirstPop', 'Your first win: get paid faster', body, `<button type="button" class="btn btn-outline" onclick="slClose('nf98FirstPop')">Done for now</button>`);
  nf99NoBack('nf98FirstPop');
}; window.nf98FirstSend = nf98FirstSend; }catch(e){}

// 7e. "Items shops like yours carry" is gone (it made setup harder)
try{ nf98gTrade = async function(){}; nf98gTradeDeco = function(){ document.querySelectorAll('#nf26StartOv .nf98-nethd').forEach(x => x.remove()); }; }catch(e){}

// 7f. One place for every way to grow: sidebar "Grow your shop"
function nf99Grow(){
  const card = (ic, t, s, a, tag) => `<button type="button" class="gc" onclick="${a}"><span class="gi">${nf99Ic(ic, 22)}</span><span class="gt"><b>${t}</b><small>${s}</small></span>${tag ? `<em>${tag}</em>` : '<span class="tg0"></span>'}<span class="ar" aria-hidden="true">›</span></button>`;
  const body = `<div class="nf99-grow"><p class="nf98-lead">Free ways to get more orders and more shops on Nifti. Each one takes a minute.</p>
    ${card(NF98GI.store, 'Send customers your order link', 'They order anytime and see what they owe. Open any customer chat and tap Order link.', "slClose('nf99GrowPop'); go('messages')", 'Most used')}
    ${card(NF98GI.qr, 'QR poster and one message for everyone', 'Print it for the counter. Send one Viber message to all your buyers.', "nf98Kit()")}
    ${card(NF98GI.gift, 'Invite a shop', 'You both get 2 months of Pro free after beta when they use Nifti for a week.', "nf98Invite()", '2 months free')}
    ${card(NF99I.medal, 'Month report card', 'A picture of your month: sales, collected, grade. Share it or keep it.', "nf98Report()")}
    ${card(NF99I.eye, 'What your customers see', 'Every bill, order and balance page you send carries “Sent with Nifti · Get yours free”.', "nf99SeeFooter()")}</div>`;
  nf98Pop('nf99GrowPop', 'Grow your shop', body, '', {wide: false});
}
function nf99SeeFooter(){ try{ window.open(appBaseUrl() + '#st/demo', '_blank', 'noopener'); }catch(e){ location.hash = '#st/demo'; } }
window.nf99Grow = nf99Grow; window.nf99SeeFooter = nf99SeeFooter;
function nf99GrowNav(){
  const sb2 = document.querySelector('#view-app .sidebar'); if(!sb2 || !nf99Owner()) return; if(sb2.querySelector('.nf99-gnav')) return;
  const b = document.createElement('button'); b.type = 'button'; b.className = 'nf99-gnav'; b.innerHTML = `<span class="gi">${nf99Ic(NF99I.grow, 18)}</span><span><b>Grow your shop</b><small>Order link · invite · report card</small></span>`; b.onclick = () => nf99Grow();
  const nav = sb2.querySelector('.nav-group') || sb2, tg = nav.querySelector('.nf98-tg'), lastG = [...nav.querySelectorAll(':scope > .nf20-g')].pop();
  const after = tg || lastG; if(after) after.insertAdjacentElement('afterend', b); else nav.appendChild(b);
}
NF45_AFTER.push(() => { try{ nf99GrowNav(); }catch(e){} });
setTimeout(() => { try{ nf99GrowNav(); }catch(e){} }, 2500);
(function(){ const h = () => { if(location.hash === '#grow'){ let n = 0; const t = setInterval(() => { const app = document.getElementById('view-app'); if((app && app.offsetParent !== null) || ++n > 40){ clearInterval(t); if(app && app.offsetParent !== null){ try{ history.replaceState(null, '', location.pathname + location.search); }catch(e){} nf99Grow(); } } }, 400); } };
  window.addEventListener('hashchange', h); window.addEventListener('load', () => setTimeout(h, 900)); })();

// 7g. Plans: today's list is free for everyone
try{ if(typeof NF26_PLANS !== 'undefined' && Array.isArray(NF26_PLANS)){ const fr = NF26_PLANS.find(p => p.k === 'free'), bz = NF26_PLANS.find(p => p.k === 'business');
  if(fr && Array.isArray(fr.f) && !fr.f.some(x => /Today's list/.test(x))) fr.f.splice(1, 0, "chart|Today's list: what to do first every morning, with tips");
  if(bz && Array.isArray(bz.f)) bz.f = bz.f.filter(x => !/briefing/i.test(x)); } }catch(e){}
try{ if(typeof PRO_PLANS !== 'undefined' && PRO_PLANS.business && Array.isArray(PRO_PLANS.business.features)) PRO_PLANS.business.features = PRO_PLANS.business.features.filter(x => !/briefing/i.test(x)); }catch(e){}
try{ if(typeof FREE_PLAN_FEATURES !== 'undefined' && Array.isArray(FREE_PLAN_FEATURES) && !FREE_PLAN_FEATURES.some(x => /Today's list/.test(x))) FREE_PLAN_FEATURES.unshift("Today's list: what to do first every morning, with tips"); }catch(e){}
