/* ===== Round 137: one tour button everywhere, every page in the menu (hide what you don't use), settings search,
   Returns tiles, plans that match the build ===== */

/* ---------- 1. The 1-minute tour button: same size, same place (beside the page title) on every page ---------- */
const NF137_SEEN = 'nifti-tour-seen-v2'; // new key: the old one was filled in by the retired slideshow, so pages never opened showed "Replay tour"
const NF137_SKIP = ['admin', 'status', 'growth'];
function nf137SeenMap(){ try{ return JSON.parse(localStorage.getItem(NF137_SEEN) || '{}') || {}; }catch(e){ return {}; } }
function nf137Seen(k){ return !!nf137SeenMap()[k]; }
function nf137MarkSeen(k){ try{ const s = nf137SeenMap(); s[k] = 1; localStorage.setItem(NF137_SEEN, JSON.stringify(s)); }catch(e){} }
function nf137Vis(e){ return !!e && e.offsetParent !== null && !e.closest('.modal, [role=dialog], .nf20-ov, .nf136t, .sl-modal, .nf53-ov'); }
function nf137Head(pg, k){
  let h = [...pg.querySelectorAll('h1')].find(e => nf137Vis(e) && e.getBoundingClientRect().height > 0);
  if(!h) h = [...pg.querySelectorAll('.nf23-th > h3, .page-head h3, .page-head h2')].find(nf137Vis);
  return h || null;
}
function nf137TourBtn(k, seen){
  const b = document.createElement('button'); b.type = 'button'; b.className = 'nf53-btn nf137-tb';
  b.setAttribute('aria-label', 'One-minute tour of this page'); b.title = 'A one-minute tour of this page';
  b.onclick = e => { e.preventDefault(); e.stopPropagation(); nf136TOpen(k); };
  nf137TourLabel(b, k, seen); return b;
}
function nf137TourLabel(b, k, seen){
  if(b._k === k + ':' + seen) return;
  b.classList.toggle('seen', seen); b.classList.toggle('fresh', !seen);
  // colours set inline (with !important) so no older page style can hide the words or the play arrow
  const ink = seen ? '#14532D' : '#FFFFFF', dot = seen ? '#1F6B45' : '#FFFFFF', arrow = seen ? '#FFFFFF' : '#1F6B45';
  b.innerHTML = `<span class="nf53-play" style="background:${dot} !important"><svg viewBox="0 0 24 24" aria-hidden="true" style="width:14px !important;height:14px !important;display:block !important"><path d="M8 5.5v13l11-6.5z" style="fill:${arrow} !important;color:${arrow} !important"/></svg></span><em style="color:${ink} !important;display:inline !important;width:auto !important;height:auto !important">${seen ? 'Replay tour' : '1-min tour'}</em>`;
  b._k = k + ':' + seen;
}
function nf53Paint(){
  if(typeof NF136TS !== 'undefined' && NF136TS.on) return;
  const pg = document.querySelector('#view-app .app-page.active');
  document.querySelectorAll('.nf53-btn').forEach(b => { if(!pg || !pg.contains(b) || !b.classList.contains('nf137-tb')) b.remove(); });
  document.querySelectorAll('.nf53-row').forEach(r => { if(!r.querySelector('.nf53-btn')) r.remove(); });
  if(!pg) return;
  const k = pg.id.slice(5); if(NF137_SKIP.includes(k)) return;
  const seen = nf137Seen(k);
  let host = null, mode = 'row';
  if(k === 'messages'){ const fold = pg.querySelector('#nf39Fold'); if(fold && fold.offsetParent !== null && innerWidth >= 760 && fold.getBoundingClientRect().width >= 160){ host = fold; mode = 'fold'; } /* a phone shows the folders as a thin icon rail: the button then goes beside the title */ }
  if(!host){ const h = nf137Head(pg, k); if(h){ host = h; mode = 'head'; } }
  let b = pg.querySelector('.nf137-tb');
  if(b && b.dataset.k !== k){ b.remove(); b = null; }
  const ok = b && (mode === 'fold' ? b.parentElement === host && b.nextElementSibling === nf137Personal(host)
    : mode === 'head' ? b.previousElementSibling === host
    : b.parentElement && b.parentElement.classList.contains('nf53-row'));
  if(b) nf137TourLabel(b, k, seen);
  if(ok) return;
  if(!b){ b = nf137TourBtn(k, seen); b.dataset.k = k; }
  b.classList.toggle('nf137-fold', mode === 'fold');
  if(mode === 'fold') host.insertBefore(b, nf137Personal(host));
  else if(mode === 'head'){
    let row = host.parentElement;
    if(!row.classList.contains('nf137-hd') && !row.classList.contains('nf23-th')){ row = document.createElement('div'); row.className = 'nf137-hd'; host.parentElement.insertBefore(row, host); row.appendChild(host); }
    host.insertAdjacentElement('afterend', b);
  } else { let row = pg.querySelector(':scope > .nf53-row'); if(!row){ row = document.createElement('div'); row.className = 'nf53-row'; pg.insertBefore(row, pg.firstChild); } row.appendChild(b); }
}
function nf137Personal(fold){ return [...fold.querySelectorAll(':scope > .nf39-fi')].find(x => /Personal/.test(x.textContent)) || null; }
window.nf53Paint = nf53Paint;
(function(){ const o = nf136TOpen; const w = function(k){ const r = o.apply(this, arguments); try{ if(NF136TS.on) nf137MarkSeen(NF136TS.k || k); }catch(e){} return r; };
  nf136TOpen = w; window.nf136TOpen = w; try{ nf53Open = w; window.nf53Open = w; }catch(e){} })();
try{ NF45_AFTER.push(() => { try{ nf53Paint(); }catch(e){} }); }catch(e){}
setInterval(() => { try{ nf53Paint(); }catch(e){} }, 1200);

/* tours for the pages that had none */
Object.assign(NF136T, {
  discover: {intro: 'Find partners: businesses that could buy from you, and suppliers that could sell to you for less.', s: [
    {f: [['#page-discover button', /^Find customers/]], h: 'Find customers', p: 'Businesses near you that buy what you sell. Tap {label} to see them.'},
    {f: [['#page-discover button', /^Find suppliers/]], h: 'Find suppliers', p: 'Places to buy the same items cheaper or faster.'},
    {f: [['#page-discover h2', /might sell to|might buy from|Suppliers/]], h: 'Your shortlist', p: 'Each card shows what they buy and how often, so you know who is worth a message.'},
    {f: [['#page-discover .nf43-star']], h: 'Save the good ones', p: 'Tap the star to keep a business on your list.'},
    {f: [['#page-discover .btn-primary', /^Message$/]], h: 'Say hello', p: 'Tap {label} to send a ready-made intro on Viber.'},
    {f: [['#page-discover button', /Search Google Maps/]], h: 'Look wider', p: 'Tap {label} to find more shops in your area.'},
    {f: [['#page-discover button', /Add a lead/]], h: 'Add someone you met', p: 'Tap {label} to remember a possible customer. Nifti reminds you to follow up.'}]},
  books: {intro: 'Tax books: the sales and purchase books BIR asks for. They fill in by themselves.', s: [
    {f: [['#page-books .nf43-pills']], h: 'Sales this month', p: 'Your sales with VAT, the VAT you collected, VAT-free sales and tax withheld from you.'},
    {f: [['#page-books .btn-primary', /Download for Excel/]], h: 'Download for your accountant', p: 'Tap {label} to get the book as a spreadsheet.'},
    {f: [['#page-books button', /^Print$/]], h: 'Print it', p: 'Tap {label} for a paper copy to keep or file.'},
    {f: [['#page-books button', /TIN column/]], h: 'Customer TINs', p: 'Tap {label} when your accountant needs the buyer\'s TIN on each line.'},
    {f: [['#page-books .nf43-pills', /Purchases/]], h: 'Purchases this month', p: 'What you bought, the VAT you paid, and tax you withheld from suppliers.'}]},
  oldrecords: {intro: 'Import data: bring in what you tracked before Nifti, so your numbers start right.', s: [
    {f: [['#page-oldrecords .nf91-tab']], h: 'Pick what you are bringing in', p: 'Utang, past sales, unpaid supplier bills, expenses or a stock count. One at a time.'},
    {f: [['#page-oldrecords button', /set it up for you/]], h: 'Rather not type?', p: 'Tap {label}. Send a photo of your notebook or your Excel and the Nifti team loads it.'},
    {f: [['#page-oldrecords h2', /Type one line/]], h: 'Type one line per entry', p: 'Dates are month/day/year. Leave a line empty to skip it.'},
    {f: [['#page-oldrecords .btn-primary', /^Save/]], h: 'Save it', p: 'Tap {label}. Nifti never adds the same line twice.'},
    {f: [['#page-oldrecords button', /Download this table/]], h: 'Keep a copy', p: 'Tap {label} to save what you typed as a spreadsheet.'},
    {f: [['#page-oldrecords h2', /Everything on file/]], h: 'Everything on file', p: 'All you brought in so far, so you can check nothing is missing.'}]},
  datacenter: {intro: 'Upload data: bring in a spreadsheet, then look through every record.', s: [
    {f: [['#page-datacenter #dcImportsViewBtn']], h: 'Import data', p: 'Upload a CSV or Excel file of items, customers or sales.'},
    {f: [['#page-datacenter #dcExploreViewBtn']], h: 'Explore records', p: 'Search and check every record you have brought in.'},
    {f: [['#page-datacenter .btn-primary', /Import CSV/]], h: 'Upload a file', p: 'Tap {label} and pick your file. You see it before anything is saved.'}]},
  invite: {intro: 'Invite a buyer: send a customer a link so they can order from you directly.', s: [
    {f: [['#page-invite #inviteTabInvite']], h: 'Invite', p: 'Fill in who they are and Nifti writes the message.'},
    {f: [['#page-invite #inviteTabRfq']], h: 'Requests for prices', p: 'Buyers who asked for your prices show here.'},
    {f: [['#page-invite h2', /Buyer details/]], h: 'Buyer details', p: 'Their name and how to reach them. Nothing is sent until you tap the button.'},
    {f: [['#page-invite h2', /The message they'll get/]], h: 'What they will see', p: 'A friendly message with your order link. Change the words if you like.'},
    {f: [['#page-invite .btn-submit']], h: 'Send the invite', p: 'Tap {label}. They order from the link, no app needed.'}]},
  close: {intro: 'Month-end close: Nifti checks your month, shows what to fix, then locks it for your accountant.', s: [
    {f: [['#page-close h2', /before closing|ready to close|Ready/i]], h: 'What is left to do', p: 'The few things to fix before the month can close.'},
    {f: [['#page-close h3', /books balance/]], h: 'The books balance', p: 'Each check is green when it passes. Tap one to see the proof.'},
    {f: [['#page-close .nf127-btn.p', /Count now/]], h: 'Fix it here', p: 'Tap {label} to fix a check without leaving the page.'},
    {f: [['#page-close .nf127-btn.s', /Profit and loss/]], h: 'Reports for your accountant', p: 'Profit and loss, balance sheet, trial balance and every entry.'},
    {f: [['#page-close .btn-primary', /^Close /]], h: 'Close the month', p: 'Tap {label} when everything is green. The month is locked so numbers can\'t quietly change.'}]},
  help: {intro: 'Help: answers to common questions, and a real person when you need one.', s: [
    {f: [['#page-help .nf84-nb']], h: 'Pick a topic', p: 'Getting started, orders, payments, stock, team or plans.'},
    {f: [['#page-help .nf33h-qh']], h: 'Tap a question', p: 'Each answer is a few short steps, with a button that takes you there.'},
    {f: [['#page-help .nf33h-h3', /MY QUESTIONS/i]], h: 'Your questions', p: 'Questions you sent and our answers. New answers are marked.'},
    {f: [['#page-help .nf33h-sendb'], ['#page-help textarea']], h: 'Ask a real person', p: 'Type your question. The Nifti team replies here, usually the same day.'}]}
});
Object.assign(NF136T_PAGE, {discover: 'Find partners', books: 'Tax books', oldrecords: 'Import data', datacenter: 'Upload data', invite: 'Invite a buyer', close: 'Month-end close', help: 'Help', issues: 'To check', suppliers: 'Delivery orders'});
// the generic tour no longer mentions the removed "?" button
(function(){ const g = nf136TGeneric; nf136TGeneric = function(pg){ const d = g.apply(this, arguments); d.s = d.s.filter(s => !/Sections/.test(s.h)); d.s.splice(2, 0, {f: [['#' + pg.id + ' h2'], ['#' + pg.id + ' h3']], h: 'Sections', p: 'Each section has one job. Read the title, then the line under it.'}); return d; }; window.nf136TGeneric = nf136TGeneric; })();

/* ---------- 2. "What's this page?" is gone: remove any left on screen ---------- */
function nf137NoHelp(){ document.querySelectorAll('#view-app .nf22-help').forEach(b => b.remove()); const o = document.getElementById('nf22Help'); if(o) o.remove(); }
try{ NF45_AFTER.push(nf137NoHelp); }catch(e){}

/* ---------- 3. The menu: every page shows; hide the ones you don't use, right from the menu ---------- */
// one-time clean-up of the retired "Tucked away" memory
try{ Object.keys(localStorage).filter(k => /^nf98-visits:|^nf90-def-/.test(k)).forEach(k => localStorage.removeItem(k)); }catch(e){}
const NF137_LOCK = ['dashboard', 'settings'];
const NF137_AUTO_OFF = ['discover', 'payroll', 'cheques', 'books', 'taxforms']; // what Nifti used to switch off by itself
function nf137Owner(){ try{ return typeof nf20IsOwner === 'function' ? nf20IsOwner() && (typeof previewRole === 'undefined' || !previewRole) : true; }catch(e){ return true; } }
function nf137KeyOf(el){ return el.dataset.nf26 === 'bank' ? 'collections' : el.dataset.page; }
function nf137Label(k){ try{ const n = document.querySelector(`#view-app .sidebar .nav-item[data-page="${k}"]`), it = n && (n.querySelector('.nav-label') || n.querySelector(':scope > span:not(.nf137-eye)')); if(it && it.textContent.trim()) return it.textContent.trim().replace(/[\s\d]+$/, ''); }catch(e){} try{ return nf82PageLabel(k); }catch(e){ return k; } }
// shops where Nifti hid pages by itself get them back once (an owner's own choices are kept)
let NF137_MIG = false;
async function nf137Migrate(){
  if(NF137_MIG || !nf137Owner()) return; NF137_MIG = true;
  try{ const real = typeof nf25Real === 'function' && nf25Real(), key = 'nf137-menu:' + ((real && myBusiness && myBusiness.id) || 'demo');
    if(localStorage.getItem(key)) return;
    const st = nf47MenuState(), off = Object.keys(st.off || {}).filter(k => st.off[k]);
    if(off.length && off.every(k => NF137_AUTO_OFF.includes(k))){ if(await nf47SaveMenu({mode: st.mode === 'grow' && !st.preview ? 'all' : st.mode, on: st.on || {}, off: {}, preview: !!st.preview})){ try{ nf82ApplyPages(); }catch(e){} } else { NF137_MIG = false; return; } }
    localStorage.setItem(key, '1');
  }catch(e){ NF137_MIG = false; }
}
async function nf137Hide(k){
  if(NF137_LOCK.includes(k)) return;
  if(typeof nf138Demo === 'function' && nf138Demo()){ showToast('In the sample shop every page stays on. Sign up to choose your own menu.', 'success'); return; }
  const h = new Set(nf82Hidden()); h.add(k);
  if(!(await nf82OnbSave({hidden: [...h]}))){ showToast("Couldn't change your menu. Check your internet and try again.", 'error'); return; }
  try{ nf82ApplyPages(); }catch(e){}
  nf137Toast(`<b>${nf137E(nf137Label(k))}</b> is hidden from your menu. It's waiting under <b>Edit menu</b>.`, () => nf137Show(k));
  nf137Side();
}
async function nf137Show(k){
  const h = new Set(nf82Hidden()); h.delete(k);
  if(!(await nf82OnbSave({hidden: [...h]}))){ showToast("Couldn't change your menu. Check your internet and try again.", 'error'); return false; }
  try{ nf82ApplyPages(); }catch(e){} nf137Side(); return true;
}
function nf137E(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c])); }
function nf137Toast(html, undo){
  let t = document.getElementById('nf137Toast'); if(t) t.remove();
  t = document.createElement('div'); t.id = 'nf137Toast'; t.className = 'nf137-toast'; t.setAttribute('role', 'status');
  t.innerHTML = `<span>${html}</span>${undo ? '<button type="button" class="u">Undo</button>' : ''}<button type="button" class="x" aria-label="Close">✕</button>`;
  document.body.appendChild(t);
  if(undo) t.querySelector('.u').onclick = async () => { t.remove(); if(await undo()) showToast('Back in your menu.', 'success'); };
  t.querySelector('.x').onclick = () => t.remove();
  clearTimeout(nf137Toast._t); nf137Toast._t = setTimeout(() => { if(t.isConnected) t.remove(); }, 7000);
}
const NF137_EYE = '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.5-7 10-7c2.1 0 3.9.7 5.4 1.7M22 12s-3.5 7-10 7c-2.1 0-3.9-.7-5.4-1.7"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/><path d="m3 3 18 18"/></svg>';
const NF137_SLIDERS = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/></svg>';
function nf137Side(){
  const sb = document.querySelector('#view-app .sidebar'); if(!sb) return;
  const own = nf137Owner();
  // R138: no hide button in the menu itself (too easy to tap by accident). Remove any left from R137.
  sb.querySelectorAll('.nf137-eye').forEach(e => e.remove());
  // "Edit menu" in Others: every page, switch any on or off
  const foot = document.getElementById('nf26Foot'), oth = foot && foot.querySelector('.nf90-oth');
  let m = document.getElementById('nf137Edit');
  if(!own || !foot){ if(m) m.remove(); } else {
    const n = nf82Hidden().filter(k => !NF137_LOCK.includes(k)).length;
    if(!m){ m = document.createElement('button'); m.type = 'button'; m.id = 'nf137Edit'; m.className = 'nf26-help nf137-edit'; m.onclick = () => { try{ closeMobileSidebar(); }catch(e){} nf137Menu(); }; }
    const html = `${NF137_SLIDERS}<span><b>Edit menu</b></span>${n ? `<em>${n} hidden</em>` : ''}`;
    if(m._h !== html){ m.innerHTML = html; m._h = html; }
    // R138: Edit menu sits just above Settings (below Help)
    const gear = document.getElementById('nf89Gear'), help = document.getElementById('nf26HelpNav');
    if(gear && gear.parentElement){ if(m.nextElementSibling !== gear) gear.before(m); }
    else if(help && help.parentElement){ if(m.previousElementSibling !== help) help.after(m); }
    else { const anchor = document.getElementById('nf136Founder') || oth; if(anchor){ if(m.previousElementSibling !== anchor) anchor.after(m); } else if(m.parentElement !== foot) foot.appendChild(m); }
  }
  // one friendly tip, once, so people know they can hide pages (and that nothing is lost)
  const tipKey = 'nf137-tip:' + ((typeof myBusiness !== 'undefined' && myBusiness && myBusiness.id) || 'demo');
  let tip = document.getElementById('nf137Tip'), off = true; try{ off = !!localStorage.getItem(tipKey); }catch(e){}
  if(!own || off || !foot){ if(tip) tip.remove(); return; }
  if(!tip){ tip = document.createElement('div'); tip.id = 'nf137Tip'; tip.className = 'nf137-tip';
    tip.innerHTML = `<b>Your menu, your way</b><span>Every feature is here so you know it exists. Don't need a page? Tap <b>Edit menu</b>, or scroll to the bottom of that page and tap <b>Hide this page</b>. Nothing is deleted; bring it back any time.</span><div><button type="button" class="o">Edit menu</button><button type="button" class="k">Got it</button></div>`;
    tip.querySelector('.o').onclick = () => { try{ closeMobileSidebar(); }catch(e){} nf137Menu(); };
    tip.querySelector('.k').onclick = () => { try{ localStorage.setItem(tipKey, '1'); }catch(e){} tip.remove(); }; }
  const after = document.getElementById('nf89Gear') || document.getElementById('nf137Edit'); // R138: the tip sits under Settings, so Edit menu stays right above Settings
  if(after && tip.previousElementSibling !== after) after.after(tip);
}
function nf137Menu(){
  const sb = document.querySelector('#view-app .sidebar'); const hid = new Set(nf82Hidden());
  const rows = [], seen = new Set();
  const add = (g, n) => { const k = nf137KeyOf(n); if(!k || seen.has(k) || k === 'admin') return; seen.add(k); rows.push({g, k, l: nf137Label(k)}); };
  if(sb){ sb.querySelectorAll('.nf19-nav > .nav-item[data-page], .nf20-nav > .nav-item[data-page]').forEach(n => add('Top', n));
    sb.querySelectorAll('.nf20-g').forEach(g => { const t = ((g.querySelector('.nf20-gh, .heading, button') || {}).textContent || '').replace(/\s+/g, ' ').replace(/[\s\d]+$/, '').trim(); /* R138: no counts beside the group names */ g.querySelectorAll('.nav-item[data-page]').forEach(n => add(t || 'Top', n)); }); }
  const groups = []; rows.forEach(r => { let g = groups.find(x => x.g === r.g); if(!g){ g = {g: r.g, r: []}; groups.push(g); } g.r.push(r); });
  const body = `<p class="nf137-mp">Every page starts in your menu. Switch off the ones you don't use. Nothing is deleted, and you can switch a page back on any time.</p>` +
    groups.map(g => `<div class="nf137-mg"><h4>${nf137E(g.g === 'Top' ? 'Every day' : g.g)}</h4>${g.r.map(r => { const lock = NF137_LOCK.includes(r.k); return `<label class="nf137-mr${lock ? ' lk' : ''}"><span>${nf137E(r.l)}${lock ? '<small>Always shown</small>' : ''}</span><input type="checkbox" ${hid.has(r.k) ? '' : 'checked'} ${lock ? 'disabled' : ''} onchange="nf137Flip('${r.k}', this)"><i class="sw" aria-hidden="true"></i></label>`; }).join('')}</div>`).join('');
  nf45Pop('nf137Mp', 'Edit menu', body + `<div class="nf138-done"><button type="button" class="nf82-btn p" onclick="slClose('nf137Mp')">Done</button></div>`, '');
}
async function nf137Flip(k, box){ if(typeof nf138Demo === 'function' && nf138Demo()){ box.checked = true; showToast('In the sample shop every page stays on. Sign up to choose your own menu.', 'success'); return; } box.disabled = true; const on = box.checked; let ok;
  if(on) ok = await nf137Show(k); else { const h = new Set(nf82Hidden()); h.add(k); ok = await nf82OnbSave({hidden: [...h]}); if(ok){ try{ nf82ApplyPages(); }catch(e){} nf137Side(); } }
  if(!ok){ box.checked = !on; showToast("Couldn't change your menu. Check your internet and try again.", 'error'); }
  box.disabled = false; }
window.nf137Menu = nf137Menu; window.nf137Flip = nf137Flip; window.nf137Hide = nf137Hide;
try{ NF45_AFTER.push(() => { try{ nf137Migrate(); nf137Side(); }catch(e){} }); }catch(e){}
setInterval(() => { try{ nf137Side(); }catch(e){} }, 1500);

/* ---------- 4. Settings search: matches pop up as you type; tap one to go straight to it ---------- */
const NF137_SYN = [
  [/gcash|maya|bank|qr|pay(ment)?s?\b|bill|account number|instapay|pesonet/i, /How buyers pay you/i, 'GCash, Maya and bank details on your bills'],
  [/pass(word)?|login|log in|security|phone number|e-?mail address/i, /Account & security/i, 'Login email, phone and password'],
  [/menu|hide|hidden|page|sidebar|tab|show page/i, /Pages in your menu/i, 'Switch pages on or off in your menu'],
  [/staff|team|role|cashier|rider|driver|access|permission|who sees/i, /What each job can open|Team & roles/i, 'Who can open what'],
  [/plan|pro\b|business plan|subscri|billing|upgrade|renew|price of nifti/i, /Your plan/i, 'Free, Pro and add-ons'],
  [/name|logo|photo|address|tin\b|business|contact|shop/i, /Business profile/i, 'Name, photo, TIN, contact'],
  [/storage|files?|space|viber file|archive/i, /Files & storage/i, 'Space used and older files'],
  [/help|support|contact us|problem|question/i, /Help & support/i, 'Message a real person'],
  [/import|excel|spreadsheet|old records|notebook|utang list|csv/i, /Import data/i, 'Bring in what you tracked before'],
  [/invite|refer|friend/i, /Invite a shop/i, 'Invite a shop you know'],
  [/tax|vat|bir|branch|delivery partner|notification|alert|more settings/i, /More settings/i, 'Taxes, branches, notifications'],
  [/guide|tour|tips|coach|setup help/i, /Page tips|Setup help/i, 'Show the guides and setup help again'],
  [/sales.*see|see.*sales|visib/i, /Sales your staff can see/i, 'What staff see on sales']
];
function nf137SetTargets(pg){
  const out = [];
  pg.querySelectorAll('h2, .settings-card h2, #nf27MoreBtn, .nf53-set b, #nf91SetImp b, .nf89-pg label.pg b, h4').forEach(el => {
    const t = (el.matches('h2') ? ((el.querySelector('.acc-txt') || el).childNodes[0] || {}).textContent || el.textContent : el.textContent).replace(/\s+/g, ' ').trim();
    if(!t || t.length < 3 || el.closest('#nf137SsDrop')) return;
    const sub = ((el.closest('.settings-card, .panel-card, label, .nf53-set, #nf91SetImp') || {}).innerText || '').replace(/\s+/g, ' ').replace(t, '').trim().slice(0, 80);
    out.push({t: t.slice(0, 60), sub, el});
  });
  return out;
}
function nf137SetFind(q){
  const pg = document.getElementById('page-settings'); if(!pg) return [];
  q = q.trim().toLowerCase(); if(!q) return [];
  const T = nf137SetTargets(pg), res = [], used = new Set();
  const push = (x, why) => { if(!x || used.has(x.el)) return; used.add(x.el); res.push(Object.assign({why}, x)); };
  NF137_SYN.forEach(([re, tgt, why]) => { if(re.test(q) || q.split(/\s+/).some(w => w.length > 2 && re.test(w))) push(T.find(x => tgt.test(x.t)), why); });
  T.filter(x => (x.t + ' ' + x.sub).toLowerCase().includes(q)).forEach(x => push(x, ''));
  if(!res.length){ const words = q.split(/\s+/).filter(w => w.length > 2); T.filter(x => words.some(w => (x.t + ' ' + x.sub).toLowerCase().includes(w))).forEach(x => push(x, '')); }
  return res.slice(0, 8);
}
function nf137SetGo(x){
  const pg = document.getElementById('page-settings'); if(!pg || !x) return;
  let el = x.el;
  if(el.offsetParent === null){ const more = document.getElementById('nf27MoreBtn'); if(more && more.offsetParent !== null) more.click(); }
  setTimeout(() => {
    const card = el.closest('.settings-card, .panel-card, label.pg, .nf53-set, #nf91SetImp') || el;
    if(card.classList.contains('acc') && !card.classList.contains('open')){ const h = card.querySelector('h2'); if(h) h.click(); }
    try{ if(typeof NF133 !== 'undefined') NF133.act = performance.now(); }catch(e){}
    const r = card.getBoundingClientRect(); try{ nfRealTo(Math.max(0, scrollY + r.top - 110)); }catch(e){ card.scrollIntoView({block: 'start'}); }
    card.classList.remove('nf137-flash'); void card.offsetWidth; card.classList.add('nf137-flash'); setTimeout(() => card.classList.remove('nf137-flash'), 2200);
  }, el.offsetParent === null ? 260 : 0);
}
function nf137SetSearch(){
  const pg = document.getElementById('page-settings'); if(!pg || !pg.classList.contains('active')) return;
  const box = pg.querySelector('.nf18-ss'); if(!box || box.dataset.n137) return; box.dataset.n137 = '1';
  const old = box.querySelector('input'); const inp = old.cloneNode(true); old.replaceWith(inp); // drops the old filter that hid whole cards
  inp.placeholder = 'Search settings: GCash, password, hide a page, team…'; inp.setAttribute('autocomplete', 'off'); inp.setAttribute('role', 'combobox'); inp.setAttribute('aria-expanded', 'false'); inp.setAttribute('aria-controls', 'nf137SsDrop');
  const none = box.querySelector('.nf18-ss-none'); if(none) none.remove();
  const drop = document.createElement('div'); drop.id = 'nf137SsDrop'; drop.className = 'nf137-ss'; drop.setAttribute('role', 'listbox'); drop.hidden = true; box.appendChild(drop);
  let res = [], cur = 0;
  const paint = () => { const q = inp.value; res = nf137SetFind(q); cur = 0;
    if(!q.trim()){ drop.hidden = true; inp.setAttribute('aria-expanded', 'false'); return; }
    drop.innerHTML = res.length ? res.map((x, i) => `<button type="button" role="option" class="${i === cur ? 'on' : ''}" data-i="${i}"><b>${nf137E(x.t)}</b><small>${nf137E(x.why || x.sub || 'Open this setting')}</small></button>`).join('')
      : `<p>No setting matches "${nf137E(q.trim())}". Try GCash, password, menu, team or plan.</p>`;
    drop.hidden = false; inp.setAttribute('aria-expanded', 'true'); };
  const pick = i => { const x = res[i]; if(!x) return; drop.hidden = true; inp.setAttribute('aria-expanded', 'false'); nf137SetGo(x); };
  inp.addEventListener('input', paint); inp.addEventListener('focus', () => { if(inp.value.trim()) paint(); });
  inp.addEventListener('keydown', e => { if(drop.hidden) return; const bs = drop.querySelectorAll('button');
    if(e.key === 'ArrowDown' || e.key === 'ArrowUp'){ e.preventDefault(); cur = (cur + (e.key === 'ArrowDown' ? 1 : -1) + bs.length) % Math.max(1, bs.length); bs.forEach((b, i) => b.classList.toggle('on', i === cur)); }
    else if(e.key === 'Enter'){ e.preventDefault(); pick(cur); } else if(e.key === 'Escape'){ drop.hidden = true; } });
  drop.addEventListener('mousedown', e => e.preventDefault());
  drop.addEventListener('click', e => { const b = e.target.closest('button[data-i]'); if(b) pick(+b.dataset.i); });
  document.addEventListener('click', e => { if(!box.contains(e.target)) drop.hidden = true; });
  // anything the old filter had hidden comes back
  pg.querySelectorAll('.nf18-off').forEach(n => { if(n.matches('.settings-card, .settings-section-title')) n.classList.remove('nf18-off'); });
}
try{ NF45_AFTER.push(() => { try{ nf137SetSearch(); }catch(e){} }); }catch(e){}
setInterval(() => { try{ nf137SetSearch(); }catch(e){} }, 1500);

/* ---------- 5. Plans: what each plan gives, matching what is in Nifti today ---------- */
try{ if(typeof NF26_PLANS !== 'undefined'){
  const set = (k, o) => { const p = NF26_PLANS.find(x => x.k === k); if(p) Object.assign(p, o); };
  set('free', {who: 'The basics, free for good.', f: ['star|The Fundamentals', 'orders|Delivery orders, walk-in sales and stock in one place', 'credit|Who owes you, with one-tap reminders and a pay link', 'qr|Your GCash, Maya or bank details on every bill', 'chat|Your Viber chats in one inbox (Nifti Android app)', 'store|Your online store link and Facebook posts', 'upload|Bring in old records from Excel, a photo or typing', 'users|Up to 3 people']});
  set('pro', {who: 'Stop the money leaks you can\'t see.', f: ['star|Everything in Free, plus:', 'book|Profit coach: your top money moves each month, a button for each', 'shield|Alerts when cash comes up short or a cost eats your margin', 'credit|A who-to-chase list that gets firmer, plus utang limits', 'chart|Daily, Monday and monthly reports in your email', 'wallet|Payroll in minutes, with SSS, PhilHealth and Pag-IBIG', 'megaphone|Tell every buyer about new prices in one tap', 'upload|We load your items and utang list for you', 'users|Up to 10 people']});
  set('business', {who: 'Run every branch without being there.', f: ['star|Everything in Pro, plus:', 'chart|A 7am briefing: yesterday\'s money, today\'s one priority', 'branch|Every branch side by side, and who came up short', 'truck|Drivers\' stops on their phone, cash checked per run', 'lock|Approve big spends right from your phone', 'history|See every edit, discount and deleted sale', 'users|Up to 30 people, with priority help']});
} }catch(e){}

/* ---------- 6. Messages never lose what you typed or sent ---------- */
// (a) a half-typed message stays with its chat: switch chats, reload, come back tomorrow, it is still there
function nf137DKey(){ return 'nf137-drafts:' + ((typeof myBusiness !== 'undefined' && myBusiness && myBusiness.id) || 'demo'); }
function nf137Drafts(){ try{ return JSON.parse(localStorage.getItem(nf137DKey()) || '{}') || {}; }catch(e){ return {}; } }
function nf137DraftSet(id, v){ if(!id) return; try{ const d = nf137Drafts(); if(v && v.trim()) d[id] = v; else delete d[id]; localStorage.setItem(nf137DKey(), JSON.stringify(d)); }catch(e){} }
(function(){
  let bound = null;
  const bind = () => { const inp = document.getElementById('msgInput'); if(!inp || inp === bound) return; bound = inp;
    inp.addEventListener('input', () => { try{ nf137DraftSet(activeConvId, inp.value); }catch(e){} }); };
  const restore = () => { const inp = document.getElementById('msgInput'); if(!inp) return; let id = null; try{ id = activeConvId; }catch(e){} if(!id) return;
    const d = nf137Drafts()[id] || ''; if(inp.value !== d && (!inp.value || inp._nf137c !== id)){ inp.value = d; try{ autoResizeComposer(inp); }catch(e){} } inp._nf137c = id; };
  const sc = window.selectConversation;
  if(typeof sc === 'function' && !sc._nf137){
    const w = function(id){ const inp = document.getElementById('msgInput'); let prev = null; try{ prev = activeConvId; }catch(e){}
      if(inp && prev) nf137DraftSet(prev, inp.value);
      const r = sc.apply(this, arguments); try{ if(inp) inp.value = ''; bind(); restore(); }catch(e){} return r; };
    Object.keys(sc).forEach(k => { w[k] = sc[k]; }); w._nf137 = true; window.selectConversation = w; try{ selectConversation = w; }catch(e){}
  }
  const sm = window.sendMessage;
  if(typeof sm === 'function' && !sm._nf137){
    const w2 = function(){ let id = null; try{ id = activeConvId; }catch(e){} const r = sm.apply(this, arguments);
      try{ const inp = document.getElementById('msgInput'); if(inp && !inp.value.trim()) nf137DraftSet(id, ''); }catch(e){} return r; };
    Object.keys(sm).forEach(k => { w2[k] = sm[k]; }); w2._nf137 = true; window.sendMessage = w2; try{ sendMessage = w2; }catch(e){}
  }
  setInterval(() => { try{ bind(); const pg = document.getElementById('page-messages'); if(pg && pg.classList.contains('active')) restore(); }catch(e){} }, 1500);
})();
// (b) a Viber reply that couldn't be saved (no signal) is kept on this phone and sent the moment the internet is back
function nf137OKey(){ return 'nf137-outbox:' + ((typeof myBusiness !== 'undefined' && myBusiness && myBusiness.id) || 'demo'); }
function nf137Outbox(){ try{ return JSON.parse(localStorage.getItem(nf137OKey()) || '[]') || []; }catch(e){ return []; } }
function nf137OutboxSave(list){ try{ localStorage.setItem(nf137OKey(), JSON.stringify(list.slice(-200))); }catch(e){} }
(function(){
  if(typeof nf36vSend !== 'function' || nf36vSend._nf137) return;
  const send = nf36vSend;
  nf36vSend = async function(t, text, conv){
    const r = await send.apply(this, arguments);
    try{ const list = NF36V.msgs[t.id] || [], row = [...list].reverse().find(m => String(m.id).startsWith('tmp') && m.body === text && m.dir === 'out');
      if(row && row.status === 'failed' && myBusiness){ const ob = nf137Outbox(); if(!ob.some(x => x.id === row.id)){ ob.push({id: row.id, thread_id: t.id, body: text, at: row.at}); nf137OutboxSave(ob); } row.fail_reason = 'Not sent yet: no connection. It is saved on this device and goes out when you are back online, or tap Try again.'; nf36vChanged(); } }catch(e){}
    return r; };
  nf36vSend._nf137 = true; window.nf36vSend = nf36vSend;
  const retry = nf36vRetry;
  nf36vRetry = async function(id){
    if(!String(id).startsWith('tmp')) return retry.apply(this, arguments);
    const {m, t} = nf36vFindMsg(id); if(!m || !t) return;
    m.status = 'queued'; m.fail_reason = null; nf36vChanged();
    if(!myBusiness){ setTimeout(() => { m.status = 'sent'; nf36vChanged(); }, 1500); return; }
    const live = nf36vLiveDevice(t);
    const { data, error } = await sb.rpc('viber_send', {p_thread: t.id, p_text: m.body, p_manual: !live});
    if(error){ m.status = 'failed'; m.fail_reason = 'Not sent yet: ' + (error.message || 'no connection') + '. It is saved on this device; tap Try again.'; }
    else { Object.assign(m, data); nf137OutboxSave(nf137Outbox().filter(x => x.id !== id)); }
    nf36vChanged(); };
  nf36vRetry._nf137 = true; window.nf36vRetry = nf36vRetry;
})();
function nf137OutboxRestore(){
  if(typeof NF36V === 'undefined' || typeof myBusiness === 'undefined' || !myBusiness) return;
  const ob = nf137Outbox(); if(!ob.length) return; let changed = false;
  ob.forEach(x => { const list = NF36V.msgs[x.thread_id] = NF36V.msgs[x.thread_id] || [];
    if(list.some(m => m.id === x.id || (m.dir === 'out' && m.body === x.body && !String(m.id).startsWith('tmp') && m.at >= x.at))){ return; }
    list.push({id: x.id, thread_id: x.thread_id, dir: 'out', body: x.body, kind: 'text', status: 'failed', source: 'nifti', at: x.at, media_status: 'none', by_name: nf36vMeName(), ack: false, fail_reason: 'Not sent yet. It is saved on this device; tap Try again.'}); changed = true; });
  // anything the server already has is dropped from the outbox
  nf137OutboxSave(ob.filter(x => (NF36V.msgs[x.thread_id] || []).some(m => m.id === x.id)));
  if(changed) try{ nf36vChanged(); }catch(e){}
}
async function nf137OutboxFlush(){
  if(!navigator.onLine || typeof myBusiness === 'undefined' || !myBusiness) return;
  for(const x of nf137Outbox()){ const {m} = nf36vFindMsg(x.id); if(m && m.status === 'failed') await nf36vRetry(x.id); }
}
window.addEventListener('online', () => { setTimeout(() => { try{ nf137OutboxFlush(); }catch(e){} }, 1500); });
setInterval(() => { try{ nf137OutboxRestore(); }catch(e){} }, 4000);
// (c) opening a chat loads its whole recent history (the list only fetches the newest messages across all chats)
const NF137_HIST = {};
async function nf137History(){
  if(typeof myBusiness === 'undefined' || !myBusiness || typeof NF36V === 'undefined') return;
  let conv = null; try{ conv = getActiveConv(); }catch(e){} if(!conv) return;
  let ths = []; try{ ths = nf36vLinkedFor(conv) || []; }catch(e){ return; }
  for(const t of ths){ if(!t || !t.id || NF137_HIST[t.id]) continue; NF137_HIST[t.id] = 1;
    try{ const { data, error } = await sb.from('viber_messages').select('*').eq('thread_id', t.id).order('created_at', {ascending: false}).limit(600);
      if(error){ NF137_HIST[t.id] = 0; continue; }
      const list = NF36V.msgs[t.id] = NF36V.msgs[t.id] || []; let changed = false;
      (data || []).forEach(m => { if(!list.some(x => x.id === m.id)){ list.push(m); changed = true; } });
      if(changed) nf36vChanged(); }catch(e){ NF137_HIST[t.id] = 0; } }
}
setInterval(() => { try{ const pg = document.getElementById('page-messages'); if(pg && pg.classList.contains('active')) nf137History(); }catch(e){} }, 2000);

/* Returns & credits: the count on the swap tile says just "swapped", so the title fits on one line */
function nf137Returns(){ document.querySelectorAll('#page-returns .nf93-t3 .t.nf136-swap > span').forEach(s => { const t = s.textContent.trim(); if(/items? swapped/i.test(t) && !/^\d/.test(t)) s.textContent = 'swapped'; }); }
try{ NF45_AFTER.push(() => setTimeout(() => { try{ nf137Returns(); }catch(e){} }, 60)); }catch(e){}
setInterval(() => { try{ nf137Returns(); }catch(e){} }, 1500);
