/* ===== Round 132 =====
   1) My reports read the same numbers as the dashboard. Real accounts: the server reads your own records (coach-mail).
      Demo: the reports are built from the demo shop's own sales, orders, stock and books, with the same rules as the server.
   2) The Daily / Weekly / Monthly switch and "Email me this" repeat at the bottom of every report.
   3) "Email me this" opens a small panel: send to your login email or any address you type. If the sender isn't on yet,
      the report can be saved as a PDF instead. Getting started gets an "Add your email for reports" step.
   4) Founder panel: an Email sender card (Gmail address + app password, saved on the server only) with a test send. */
const NF132 = {mailTo: null};
function nf132E(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c])); }
const nf132Add = (s, n) => { const d = new Date(s + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };

/* ---------- 1. Demo report facts, same shape and rules as the SQL function nifti_report_facts ---------- */
function nf132Facts(){
  const d = APP_TODAY, dw = (new Date(d + 'T00:00:00Z').getUTCDay() + 6) % 7, f = nf132Add(d, -dw - 7), e = nf132Add(f, 6), btw = (x, a, b) => x >= a && x <= b;
  const so = getSupplierPOs().filter(p => !['draft', 'cancelled', 'quote'].includes(p.status) && !(p.invoice && p.invoice.opening));
  const tot = bkLiveSales().map(s => ({dt: s.date, v: Number(s.total) || 0})).concat(so.map(p => ({dt: p.createdDate, v: poTotal(p)})));
  const sum = (a, b) => tot.filter(x => btw(x.dt, a, b)).reduce((q, x) => q + x.v, 0);
  const ln = [];
  bkLiveSales().forEach(s => (s.lines || []).forEach(l => { if(!l.totalOnly) ln.push({dt: s.date, nm: String(l.product || l.name || '').trim(), q: Number(l.qty) || 0, pr: Number(l.unitPrice) || 0}); }));
  so.forEach(p => (p.lineItems || []).forEach(l => ln.push({dt: p.createdDate, nm: String(l.product || l.name || '').trim(), q: Number(l.qty) || 0, pr: Number(l.unitPrice) || 0})));
  const items = {}; ln.filter(x => x.nm && btw(x.dt, f, e)).forEach(x => { const k = x.nm.toLowerCase(); const r = items[k] = items[k] || {name: x.nm, qty: 0, rev: 0}; r.qty += x.q; r.rev += x.q * x.pr; });
  const s14 = {}; ln.filter(x => x.nm && btw(x.dt, nf132Add(d, -14), nf132Add(d, -1))).forEach(x => { const k = x.nm.toLowerCase(); s14[k] = (s14[k] || 0) + x.q; });
  const inv = {}; (inventoryData || []).forEach(i => { const k = String(i.name || '').trim().toLowerCase(); if(!k) return; const r = inv[k] = inv[k] || {name: i.name, on_hand: 0, lead: null, cost: null, reorder: false, unit: i.unit || ''};
    r.on_hand += Number(i.onHand) || 0; if(i.leadTime != null) r.lead = Math.max(r.lead || 0, Number(i.leadTime) || 0); const c = Number(i.unitCost) || bkItemCost(i.name) || 0; if(c) r.cost = Math.max(r.cost || 0, c); r.reorder = r.reorder || i.ropEnabled !== false; });
  const stock = Object.entries(inv).map(([k, r]) => Object.assign({}, r, {sold14: s14[k] || 0})).filter(r => r.on_hand > 0 || r.sold14 > 0)
    .sort((a, b) => (a.sold14 > 0 ? Math.max(a.on_hand, 0) / a.sold14 : 9999) - (b.sold14 > 0 ? Math.max(b.on_hand, 0) / b.sold14 : 9999) || b.on_hand * (b.cost || 0) - a.on_hand * (a.cost || 0));
  const st2 = stock.filter(r => r.sold14 > 0).slice(0, 40).concat(stock.filter(r => !r.sold14).sort((a, b) => b.on_hand * (b.cost || 0) - a.on_hand * (a.cost || 0)).slice(0, 5));
  // who owes: shop credit and delivery orders. Late = past the due date, or over 30 days old when no due date was set
  const ut = bkLiveSales().map(s => ({nm: (s.customer || 'Walk-in').trim() || 'Walk-in', dt: s.date, due: s.dueDate || null, bal: bkSaleBalance(s)}))
    .concat(so.filter(p => p.invoice && p.status !== 'paid' && p.invoice.status !== 'paid').map(p => ({nm: p.buyerName || 'Customer', dt: p.createdDate, due: p.invoice.dueDate || null, bal: computeInvoicePayments(p).balance})));
  const lateBy = {}; ut.filter(u => u.bal >= 1 && (u.due ? u.due < d : u.dt < nf132Add(d, -30))).forEach(u => { const k = u.nm.toLowerCase(), g = Math.round((new Date(d) - new Date(u.due || u.dt)) / 864e5);
    const r = lateBy[k] = lateBy[k] || {name: u.nm, bal: 0, days: 0, due: false}; r.bal += u.bal; r.days = Math.max(r.days, g); r.due = r.due || !!u.due; });
  const late = Object.values(lateBy).sort((a, b) => b.bal - a.bal);
  const bills = getBuyerPOs().filter(p => p.invoice && !['draft', 'cancelled', 'quote', 'paid'].includes(p.status) && p.invoice.status !== 'paid' && p.invoice.dueDate)
    .map(p => ({name: p.supplierName || 'your supplier', amount: computeInvoicePayments(p).balance, due: String(p.invoice.dueDate).slice(0, 10)})).filter(b => b.amount >= 1 && btw(b.due, nf132Add(d, -30), nf132Add(d, 7))).sort((a, b) => a.due < b.due ? -1 : 1).slice(0, 6);
  const arriving = getBuyerPOs().filter(p => ['confirmed', 'preparing', 'shipped', 'in_customs'].includes(p.status) && p.requestedDeliveryDate && btw(p.requestedDeliveryDate, d, nf132Add(d, 6))).map(p => ({name: p.supplierName || 'your supplier', date: p.requestedDeliveryDate}));
  // cash, bank and GCash from the books, the same accounts and groups as the server
  let cash = null; try{ if(LG.loaded && LG.lines.length){ const em = lgEntryMap(), A = ['1000', '1010', '1020']; const c = {now: 0, start: 0, end: 0, in: 0, suppliers: 0, bills: 0};
    LG.lines.filter(l => A.includes(l.a)).forEach(l => { const en = em[l.eid]; if(!en || en.date > d) return; const amt = (Number(l.d) || 0) - (Number(l.c) || 0), t = en.type || '';
      c.now += amt; if(en.date < f) c.start += amt; if(en.date <= e) c.end += amt;
      if(btw(en.date, f, e)){ if(['sale', 'sale_pay', 'po_pay'].includes(t)) c.in += amt; else if(t === 'po_bill_pay') c.suppliers -= amt; else if(t === 'payroll' || t === 'expense') c.bills -= amt; } });
    cash = c; } }catch(e){}
  return {day: d, from: f, to: e, ridge: null, days: Array.from({length: 7}, (_, i) => sum(nf132Add(f, i), nf132Add(f, i))), prev: sum(nf132Add(f, -7), nf132Add(f, -1)),
    last7: sum(nf132Add(d, -7), nf132Add(d, -1)), prev7: sum(nf132Add(d, -14), nf132Add(d, -8)), credit: ut.filter(u => btw(u.dt, f, e)).reduce((a, u) => a + Math.max(0, u.bal), 0), cash,
    items: Object.values(items).sort((a, b) => b.rev - a.rev).slice(0, 12).map(x => ({name: x.name, qty: x.qty, rev: Math.round(x.rev)})), stock: st2, stock_count: stock.length,
    owes: {count: late.length, total: late.reduce((a, r) => a + r.bal, 0), list: late.slice(0, 6)}, bills, arriving};
}
(function(){ if(typeof nf130Html !== 'function') return;
  nf130Html = async function(kind){
    const key = nf130Biz() + kind + APP_TODAY; if(NF130.cache[key]) return NF130.cache[key];
    let html;
    if(nf126Real()){ const {data, error} = await sb.functions.invoke('coach-mail', {body: {preview: true, report: kind}});
      if(error){ let m = ''; try{ m = (await error.context.json()).error; }catch(e){} throw new Error(m || "This report couldn't load. Try again in a minute."); }
      if(!data || !data.html) throw new Error((data && data.error) || "This report couldn't load. Try again in a minute."); html = data.html; }
    else { try{ if(!LG.loaded) await lgLoad(); }catch(e){}
      const base = new URL('email/summit/', location.origin + location.pathname.replace(/[^/]*$/, '')).href, S = await import(base + 'summit.js'), shop = (typeof selfName === 'function' && selfName()) || 'Dela Cruz Pet Supplies';
      if(kind === 'monthly'){ const C = nf126Build(nf126Demo(30)); html = S.monthly(S.monthlyData(C, shop, 'Last 30 days', false)).html; }
      else { const f = nf132Facts(); html = (kind === 'daily' ? S.daily(S.dailyData(f, shop, false)) : S.weekly(S.weeklyData(f, shop, false))).html; } }
    NF130.cache[key] = html; return html; };
  window.nf130Html = nf130Html; })();

/* ---------- 2 + 3. Bottom bar and the email panel ---------- */
function nf132Bar(where){
  return `<div class="nf130-bar nf132-bar ${where}"><div class="nf130-tabs" role="tablist">${NF130_K.map(([k, l]) => `<button type="button" role="tab" data-k="${k}" onclick="nf132Tab('${k}', '${where}')">${l}</button>`).join('')}</div><button type="button" class="nf127-btn s nf132-mailb" onclick="nf132MailOpen('${where}')">${nf126Ic(NF126I.mail, 18)}Email me this</button></div><div class="nf132-mail" data-w="${where}" hidden></div>`;
}
function nf132Tab(k, where){ nf130Show(k); if(where === 'bot'){ const p = document.querySelector('#nf130Pop .nf43-pb') || document.querySelector('#nf130Pop .sl-body'); if(p) p.scrollTop = 0; } }
(function(){ if(typeof nf130Open !== 'function') return; const op = nf130Open;
  nf130Open = function(kind){ const r = op.apply(this, arguments); const pop = document.getElementById('nf130Pop'); if(!pop) return r;
    const top = pop.querySelector('.nf130-bar'); if(top && !top.classList.contains('nf132-bar')){ top.outerHTML = nf132Bar('top'); }
    const v = pop.querySelector('#nf130View'); if(v && !pop.querySelector('.nf132-bar.bot')) v.insertAdjacentHTML('afterend', nf132Bar('bot'));
    nf130Show(NF130.kind); return r; };
  window.nf130Open = nf130Open; })();
async function nf132LoginEmail(){ try{ const {data} = await sb.auth.getUser(); return (data && data.user && data.user.email) || ''; }catch(e){ return ''; } }
async function nf132MailOpen(where){
  const box = document.querySelector(`#nf130Pop .nf132-mail[data-w="${where}"]`); if(!box) return;
  document.querySelectorAll('#nf130Pop .nf132-mail').forEach(x => { if(x !== box){ x.hidden = true; x.innerHTML = ''; } });
  if(!box.hidden){ box.hidden = true; box.innerHTML = ''; return; }
  let to = NF132.mailTo || '';
  if(!to && nf126Real()){ try{ const B = myBusiness.books_settings || {}; to = B.report_email || ''; }catch(e){} if(!to) to = await nf132LoginEmail(); }
  const lbl = {daily: 'Daily', weekly: 'Weekly', monthly: 'Monthly'}[NF130.kind] || '';
  box.innerHTML = `<div class="in"><label for="nf132To${where}"><b>Send the ${lbl.toLowerCase()} report to</b></label><div class="row"><input id="nf132To${where}" type="email" inputmode="email" autocomplete="email" placeholder="you@email.com" value="${nf132E(to)}"><button type="button" class="nf127-btn p" onclick="nf132MailSend('${where}')">Send</button></div>
    <small>${nf126Real() ? 'We use your login email unless you type another one. We remember the one you pick.' : 'In your own account, this sends the report to your email. (Demo)'}</small><div class="msg" role="status"></div></div>`;
  box.hidden = false; const i = box.querySelector('input'); if(i){ i.focus(); i.addEventListener('keydown', ev => { if(ev.key === 'Enter'){ ev.preventDefault(); nf132MailSend(where); } }); }
  if(where === 'bot') box.scrollIntoView({block: 'nearest'});
}
async function nf132MailSend(where){
  const box = document.querySelector(`#nf130Pop .nf132-mail[data-w="${where}"]`); if(!box) return; const inp = box.querySelector('input'), msg = box.querySelector('.msg'), btn = box.querySelector('.nf127-btn.p');
  const to = String(inp ? inp.value : '').trim().toLowerCase();
  if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(to)){ msg.className = 'msg bad'; msg.textContent = 'Type a full email address, like name@gmail.com.'; if(inp) inp.focus(); return; }
  NF132.mailTo = to;
  if(!nf126Real()){ msg.className = 'msg ok'; msg.textContent = `In your own account, the ${NF130.kind} report goes to ${to} now. (Demo)`; return; }
  btn.disabled = true; btn.textContent = 'Sending…'; msg.className = 'msg'; msg.textContent = '';
  try{ const {data, error} = await sb.functions.invoke('coach-mail', {body: {self: true, report: NF130.kind, to}});
    let j = data; if(error){ try{ j = await error.context.json(); }catch(e){ j = {error: error.message}; } }
    if(j && j.ok){ try{ myBusiness.books_settings = Object.assign({}, myBusiness.books_settings || {}, {report_email: to}); }catch(e){}
      msg.className = 'msg ok'; msg.textContent = `Sent to ${j.to}. Check your inbox in a minute (and Spam the first time).`; }
    else if(j && j.no_sender){ msg.className = 'msg warn'; msg.innerHTML = `Email sending is being switched on by the Nifti team. Your address is saved, so it starts arriving without you doing anything. For now: <button type="button" class="nf127-btn s" onclick="nf132Pdf()">Save as PDF</button>`; }
    else { msg.className = 'msg bad'; msg.textContent = (j && j.error) || "Couldn't send right now. Try again in a few minutes."; } }
  catch(e){ msg.className = 'msg bad'; msg.textContent = "Couldn't send: " + (e.message || e); }
  btn.disabled = false; btn.textContent = 'Send';
}
function nf132Pdf(){ const fr = document.querySelector(`#nf130View .nf130-one[data-k="${NF130.kind}"] iframe`); if(!fr || !fr.contentWindow){ showToast('Open the report first.', 'warn'); return; } try{ fr.contentWindow.focus(); fr.contentWindow.print(); }catch(e){ showToast("Couldn't open printing here.", 'error'); } }
try{ nf130Mail = function(){ nf132MailOpen('top'); }; window.nf130Mail = nf130Mail; }catch(e){}

/* ---------- Getting started: "Add your email for reports" ---------- */
function nf132MailDone(){ try{ if(nf126Real()) return !!((myBusiness.books_settings || {}).report_email); return localStorage.getItem('nf132_mail') === '1'; }catch(e){ return false; } }
try{ const _st132 = nf82Steps; nf82Steps = function(){ const st = _st132.apply(this, arguments); let admin = true; try{ admin = nf126Admin(); }catch(e){}
    if(admin && !st.some(s => s.k === 'email')){ const done = nf132MailDone(), sk = nf82Skipped(); const x = {k: 'email', t: 'Add your email for reports', d: 'Where your daily, weekly and monthly reports and alerts arrive.', m: '30 sec', done, skipped: !done && sk.includes('email')};
      const at = st.findIndex(s => s.k === 'sale'); st.splice(at >= 0 ? at + 1 : st.length, 0, x); }
    return st; }; window.nf82Steps = nf82Steps; }catch(e){}
try{ const _go132 = nf82StepGo; nf82StepGo = function(k){ if(k !== 'email') return _go132.apply(this, arguments); try{ nf83CloseOverlays(); }catch(e){} nf132EmailStep(); }; window.nf82StepGo = nf82StepGo; }catch(e){}
async function nf132EmailStep(){
  let to = ''; try{ to = nf126Real() ? ((myBusiness.books_settings || {}).report_email || await nf132LoginEmail()) : ''; }catch(e){}
  nf45Pop('nf132Em', 'Add your email for reports', `<div class="nf132-em"><p>Your daily, weekly and monthly reports, and alerts when cash comes up short, arrive here. ${nf126Real() ? 'We filled in your login email. Change it if you read another one more often.' : ''}</p>
    <label for="nf132EmIn"><b>Email address</b></label><input id="nf132EmIn" type="email" inputmode="email" autocomplete="email" placeholder="you@email.com" value="${nf132E(to)}"><div class="msg" id="nf132EmMsg" role="status"></div></div>`,
    `<button type="button" class="nf127-btn s" onclick="slClose('nf132Em')">Not now</button><button type="button" class="nf127-btn p" id="nf132EmGo" onclick="nf132EmailSave()">Save email</button>`);
  setTimeout(() => { const i = document.getElementById('nf132EmIn'); if(i){ i.focus(); i.addEventListener('keydown', e => { if(e.key === 'Enter'){ e.preventDefault(); nf132EmailSave(); } }); } }, 60);
}
async function nf132EmailSave(){
  const i = document.getElementById('nf132EmIn'), m = document.getElementById('nf132EmMsg'), b = document.getElementById('nf132EmGo'), v = String(i ? i.value : '').trim().toLowerCase();
  if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)){ m.className = 'msg bad'; m.textContent = 'Type a full email address, like name@gmail.com.'; if(i) i.focus(); return; }
  if(!nf126Real()){ try{ localStorage.setItem('nf132_mail', '1'); }catch(e){} slClose('nf132Em'); showToast('Saved. Reports will arrive at ' + v + '. (Demo)', 'success'); try{ nf82StartPaint(true); }catch(e){} return; }
  b.disabled = true; b.textContent = 'Saving…';
  const {data, error} = await sb.rpc('set_report_email', {p_email: v});
  if(error){ b.disabled = false; b.textContent = 'Save email'; m.className = 'msg bad'; m.textContent = error.message; return; }
  try{ myBusiness.books_settings = Object.assign({}, myBusiness.books_settings || {}, {report_email: data || v}); }catch(e){}
  NF132.mailTo = data || v; slClose('nf132Em'); showToast('Saved. Reports will arrive at ' + (data || v) + '.', 'success'); try{ nf82StartPaint(true); }catch(e){}
}

/* ---------- 4. Founder panel: Email sender ---------- */
(function(){ if(typeof nf25AdminServices !== 'function') return; const svc = nf25AdminServices;
  nf25AdminServices = async function(body){ const r = await svc.apply(this, arguments); try{ await nf132SenderCard(body); }catch(e){ console.warn('sender card', e); } return r; };
  window.nf25AdminServices = nf25AdminServices; })();
async function nf132SenderCard(body){
  if(!body || body.querySelector('.nf132-snd')) return; let s; try{ s = await adminRpc('admin_service_status'); }catch(e){ return; }
  const card = document.createElement('div'); card.className = 'panel-card nf132-snd';
  card.innerHTML = `<div class="adm-h">Email sender (reports, alerts, reminders)</div><div class="nf25-svcb"><div class="nf25-svch"><b>Nifti's Gmail sender</b><span class="nf25-pill ${s.email ? 'on' : ''}">${s.email ? 'On' : 'Off'}</span></div>
    <p>${s.email ? `Sending from <b>${nf132E(s.email_user || '')}</b>. ${Number(s.emails_week) || 0} email${Number(s.emails_week) === 1 ? '' : 's'} sent in the last 7 days.` : 'Off. Owners can read their reports in the app, but nothing is emailed yet. Every shop uses this one sender; their own login emails are where the reports arrive.'}</p>
    ${s.email_user && !s.email ? `<p class="nf133-next"><b>Almost done:</b> the sender is set to <b>${nf132E(s.email_user)}</b>. Paste its 16-letter app password below and tap Switch on.</p>` : ''}
    ${s.email ? `<p class="nf133-st">${s.email_last_ok ? `Last email sent ${nf132E(new Date(s.email_last_ok).toLocaleString('en-PH', {month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit'}))}.` : 'No email sent yet. Tap Send me a test.'}${s.email_last_error && (!s.email_last_ok || String(s.email_last_error).slice(0, 24) > String(s.email_last_ok).slice(0, 24)) ? ` <span class="bad">Last problem: ${nf132E(String(s.email_last_error).slice(25))}</span>` : ''}</p>` : ''}
    <ol><li>Make or pick a Gmail just for Nifti, for example <b>nifti.reports@gmail.com</b>.</li><li>Open <b>myaccount.google.com</b> on that Gmail → <b>Security</b> → turn on <b>2-Step Verification</b>.</li><li>Search <b>App passwords</b> at the top of that page, name it "Nifti", and tap <b>Create</b>. Google shows a 16-letter code.</li><li>Type the Gmail and paste the code below. Then tap <b>Send me a test</b>.</li></ol>
    <div class="nf25-in nf132-in"><input id="nf132SmU" type="email" autocomplete="off" placeholder="The Gmail address" aria-label="Sender Gmail address" value="${nf132E(s.email_user || '')}"><input id="nf132SmP" type="password" autocomplete="new-password" placeholder="The 16-letter app password" aria-label="App password"><button type="button" class="btn btn-primary" onclick="nf132SenderSave()">${s.email ? 'Replace' : 'Switch on'}</button></div>
    <div class="nf132-row">${s.email ? `<button type="button" class="btn btn-outline" id="nf132SmT" onclick="nf132SenderTest()">Send me a test</button><button type="button" class="btn btn-outline nf132-off" onclick="nf132SenderOff()">Switch off</button>` : ''}</div>
    <p class="nf25-p">The password is saved on the server only. It never shows again, not even to you.</p></div>`;
  body.insertBefore(card, body.firstChild);
}
async function nf132SenderSave(){
  const u = String((document.getElementById('nf132SmU') || {}).value || '').trim(), p = String((document.getElementById('nf132SmP') || {}).value || '').replace(/\s+/g, '');
  if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(u)){ showToast('Type the Gmail address first.', 'warn'); return; }
  if(p.length < 16){ showToast('Paste the 16-letter app password from Google.', 'warn'); return; }
  try{ await adminRpc('admin_set_secret', {p_name: 'smtp_user', p_value: u}); await adminRpc('admin_set_secret', {p_name: 'smtp_pass', p_value: p}); await adminRpc('admin_set_secret', {p_name: 'email_from', p_value: `Nifti <${u}>`}); }
  catch(e){ showToast(e.message, 'error'); return; }
  const c = document.querySelector('.nf132-snd'), body = c && c.parentElement; if(c) c.remove(); await nf132SenderCard(body); showToast('Saved. Now tap Send me a test.', 'success');
}
async function nf132SenderTest(){
  const b = document.getElementById('nf132SmT'); if(b){ b.disabled = true; b.textContent = 'Sending…'; }
  try{ const {data, error} = await sb.functions.invoke('coach-mail', {body: {test: true}}); let j = data; if(error){ try{ j = await error.context.json(); }catch(e){ j = {error: error.message}; } }
    if(j && j.ok) showToast(`Test sent to ${j.to}. If it isn't in your inbox, look in Spam.`, 'success'); else showToast((j && j.error) || "Couldn't send.", 'error'); }
  catch(e){ showToast("Couldn't send: " + (e.message || e), 'error'); }
  if(b){ b.disabled = false; b.textContent = 'Send me a test'; }
}
async function nf132SenderOff(){
  if(!confirm('Switch off email for every shop? Reports stay readable in the app.')) return;
  try{ await adminRpc('admin_set_secret', {p_name: 'smtp_pass', p_value: ''}); }catch(e){ showToast(e.message, 'error'); return; }
  const c = document.querySelector('.nf132-snd'), body = c && c.parentElement; if(c) c.remove(); await nf132SenderCard(body); showToast('Email switched off.', 'success');
}

/* ---------- 5. Books close autopilot, reviewed check by check (replaces the R131 run) ----------
   Rules follow the app's own double-entry posting (books_ledger.js lgExpected = server ledger_expected), so every check
   reads the same journal your accountant's statements come from. Each check says what it proves and what it can't. */
try{ const i = BK_CATS.findIndex(c => c.k === 'Taxes & permits'); if(i >= 0 && !BK_CATS.some(c => c.k === 'SSS, PhilHealth, Pag-IBIG paid')) BK_CATS.splice(i + 1, 0, {k: 'SSS, PhilHealth, Pag-IBIG paid', ic: '🏛', g: 'People'}); }catch(e){}
try{ LG_CAT_ACCT['SSS, PhilHealth, Pag-IBIG paid'] = '2300'; }catch(e){}
nf131CloseRun = function(m){
  const R = nf131Range(m), inM = d => String(d || '').slice(0, 7) === m, out = [], add = (k, grp, t, lvl, s, rows, fix) => out.push({k, grp, t, lvl, s, rows: rows || [], fix});
  const P = nf131P, em = (() => { try{ return lgEntryMap(); }catch(e){ return {}; } })();
  const balBy = (acct, side) => { const by = {}; LG.lines.filter(l => l.a === acct).forEach(l => { const e = em[l.eid]; if(!e || e.date > R.to) return; const k = l.p || '—'; by[k] = (by[k] || 0) + (side === 'd' ? l.d - l.c : l.c - l.d); }); return by; };
  // A. The books balance
  try{ const all = lgSums(null, R.to), mo = lgSums(R.from, R.to); let d = 0, c = 0, d2 = 0, c2 = 0; Object.values(all).forEach(v => { d += v.d; c += v.c; }); Object.values(mo).forEach(v => { d2 += v.d; c2 += v.c; });
    const diff = Math.max(Math.abs(d - c), Math.abs(d2 - c2));
    add('tb', 'Proof', 'Debits equal credits', diff < 1 ? 'ok' : 'block', diff < 1 ? `Balanced. ${bkMonthLabel(m)}: ${P(d2)} on each side. All books to month end: ${P(d)} on each side.` : `Off by ${P(diff)}. An entry was posted on one side only.`, [], diff < 1 ? null : ['See the trial balance', `LGV.range='month'; LGV.ref='${m}-01'; LGV.tab='tb'; go('ledger')`]); }catch(e){}
  try{ const days = {}; LG.lines.filter(l => l.a === '1000').forEach(l => { const e = em[l.eid]; if(!e || e.date > R.to) return; days[e.date] = (days[e.date] || 0) + l.d - l.c; });
    let bal = 0; const neg = []; Object.keys(days).sort().forEach(d => { bal += days[d]; if(bal < -1 && inM(d)) neg.push([bkDayLabel(d), `<span class="neg">${P(bal)}</span>`]); });
    add('negcash', 'Proof', 'Cash in the drawer never goes below zero', neg.length ? 'warn' : 'ok', neg.length ? `On ${neg.length} day${neg.length > 1 ? 's' : ''} the books show more cash going out than you had. Usually: cash you started with, or money the owner put in, was never recorded.` : 'Every day, the cash out was covered by cash you had.', neg.slice(0, 8), neg.length ? ['Record owner cash-in', "go('expenses')"] : null); }catch(e){}
  try{ const by = balBy('1100', 'd'), neg = Object.entries(by).filter(([, v]) => v < -1), tot = Object.values(by).reduce((a, v) => a + v, 0);
    add('ar', 'Proof', 'No customer shows a minus balance', neg.length ? 'warn' : 'ok', neg.length ? `${neg.length} customer${neg.length > 1 ? 's have' : ' has'} paid more than they were billed. Usually a payment put on the wrong customer, or a bill not recorded.` : `${P(tot)} owed by customers at month end. Every customer's balance makes sense.`, neg.slice(0, 6).map(([k, v]) => [nf131E(k), P(v)]), neg.length ? ['Open Getting paid', "go('collections')"] : null); }catch(e){}
  try{ const by = balBy('2000', 'c'), neg = Object.entries(by).filter(([, v]) => v < -1), tot = Object.values(by).reduce((a, v) => a + v, 0);
    add('ap', 'Proof', 'No supplier shows a minus balance', neg.length ? 'warn' : 'ok', neg.length ? `You paid ${neg.length} supplier${neg.length > 1 ? 's' : ''} more than they billed. Fine if it was a deposit for a coming order; otherwise a bill is missing.` : `${P(tot)} owed to suppliers at month end. Every supplier's balance makes sense.`, neg.slice(0, 6).map(([k, v]) => [nf131E(k), P(v)]), neg.length ? ['Open Payments', "go('collections')"] : null); }catch(e){}
  try{ const s = lgBal(lgSums(null, R.to), '1200');
    add('stockneg', 'Proof', 'Stock value is not negative', s < -1 ? 'block' : 'ok', s < -1 ? `The books show ${P(s)} of stock. You sold items that were never recorded as bought or counted in. Add the supplier bills or the starting stock.` : `${P(s)} of stock on the books at month end.`, [], s < -1 ? ['Open stock', "go('inventory')"] : null); }catch(e){}
  // B. Cash and payments
  let C = []; try{ C = clsChecks(m); }catch(e){} const g = k => C.find(x => x.k === k);
  { const x = g('cash'); if(x) add('cash', 'Cash', 'Cash counted every sales day', x.ok ? 'ok' : 'block', x.s, [], x.ok ? null : ['Count now', x.a]); }
  { const x = g('bank'); if(x) add('bank', 'Cash', 'Bank or GCash statement matched', x.ok ? 'ok' : 'warn', x.ok ? x.s : 'No statement uploaded for this month. Upload it so every deposit and GCash payment is matched to a real bank line.', [], x.ok ? null : ['Upload statement', x.a]); }
  try{ const pend = []; getSupplierPOs().forEach(p => ((p.invoice && p.invoice.payments) || []).forEach(x => { if(inM(bkPayDate(x) || p.createdDate) && (x.confirmStatus || 'confirmed') === 'pending') pend.push([`${nf131E(p.buyerName || 'Customer')} · ${nf131E(p.poNumber)}`, P(x.amount)]); }));
    let chq = 0; getSupplierPOs().forEach(p => ((p.invoice && p.invoice.payments) || []).forEach(x => { if(x.method === 'check' && x.checkStatus !== 'cleared' && (x.confirmStatus || 'confirmed') === 'confirmed' && bkPayDate(x) <= R.to) chq += Number(x.amount) || 0; }));
    add('pending', 'Cash', 'Customer payments confirmed', pend.length ? 'warn' : 'ok', (pend.length ? `${pend.length} GCash or bank payment${pend.length > 1 ? 's' : ''} not confirmed yet. Until you confirm, they don't count as cash.` : 'Every payment was checked against the bank or GCash.') + (chq ? ` ${P(chq)} in checks hasn't cleared, so it isn't counted as cash yet.` : ''), pend.slice(0, 6), pend.length ? ['Confirm them', "go('collections')"] : null); }catch(e){}
  // C. Sales
  { const x = g('bill'); if(x) add('bill', 'Sales', 'Every delivery billed', x.ok ? 'ok' : 'block', x.ok ? x.s : `${x.s}. A delivery only counts as a sale once it's billed, so these sales are missing from ${bkMonthLabel(m)}.`, [], x.ok ? null : ['Bill them', x.a]); }
  try{ let amt = 0; const it = {}, put = (n, v) => { amt += v; it[n] = (it[n] || 0) + v; };
    bkLiveSales().filter(s => inM(s.date)).forEach(s => (s.lines || []).forEach(l => { if(!l.totalOnly && !(Number(l.unitCost) > 0)) put(l.product, (Number(l.qty) || 0) * (Number(l.unitPrice) || 0)); }));
    getSupplierPOs().filter(p => p.invoice && !p.invoice.opening && !['draft', 'cancelled'].includes(p.status) && inM(p.invoice.issuedDate || p.createdDate)).forEach(p => (p.lineItems || []).forEach(l => { if(!(Number(l.unitCost) > 0) && !(bkStockCost(l.product) > 0)) put(l.product, (Number(l.qty) || 0) * (Number(l.unitPrice) || 0)); }));
    add('nocost', 'Sales', 'Every item sold has a cost', amt ? 'warn' : 'ok', amt ? `${P(amt)} of sales have no cost, so cost of goods is too low and profit looks too high. Add what you pay for these items.` : 'Profit uses a real cost for every item sold.', Object.entries(it).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([k, v]) => [nf131E(k), P(v)]), amt ? ['Add the costs', 'nf126Costs()'] : null); }catch(e){}
  try{ const v = BK.sales.filter(s => s.voidedAt && inM(s.date)), noWhy = v.filter(s => !String(s.voidReason || '').trim());
    add('void', 'Sales', 'Voided sales have a reason', noWhy.length ? 'warn' : 'ok', v.length ? `${v.length} voided (${P(v.reduce((a, s) => a + s.total, 0))}).${noWhy.length ? ` ${noWhy.length} with no reason written.` : ' Each has a reason.'}` : 'No voided sales.', v.slice(0, 6).map(s => [`${bkDayLabel(s.date)} · ${nf131E(s.voidedBy || s.by)}`, `${P(s.total)} · ${nf131E(s.voidReason || 'no reason')}`])); }catch(e){}
  try{ const old = []; let t = 0; bkLiveSales().filter(s => bkSaleBalance(s) > 0 && s.date <= R.to).forEach(s => { const age = Math.round((new Date(R.to) - new Date(s.date)) / 864e5); if(age > 60){ t += bkSaleBalance(s); old.push([`${nf131E(s.customer)} · ${age} days`, P(bkSaleBalance(s))]); } });
    add('aged', 'Sales', 'Old utang looked at', old.length ? 'warn' : 'ok', old.length ? `${old.length} balance${old.length > 1 ? 's' : ''} over 60 days old, ${P(t)}. Chase them, and ask your accountant whether some should be set aside as hard to collect.` : 'No utang older than 60 days.', old.slice(0, 6), old.length ? ['Chase them', "go('collections')"] : null); }catch(e){}
  try{ const fut = LG.entries.filter(e => e.date > APP_TODAY); add('future', 'Sales', 'Nothing dated in the future', fut.length ? 'warn' : 'ok', fut.length ? `${fut.length} entr${fut.length > 1 ? 'ies are' : 'y is'} dated after today. Usually a typo in the date.` : 'Every entry is dated today or earlier.', fut.slice(0, 6).map(e => [bkDayLabel(e.date), nf131E(e.memo || '')])); }catch(e){}
  // D. Expenses
  { const x = g('approve'); if(x) add('approve', 'Expenses', 'Every expense approved', x.ok ? 'ok' : 'warn', x.ok ? x.s : `${x.s}. Expenses waiting approval are left out of the books until approved.`, [], x.ok ? null : ['Approve them', x.a]); }
  try{ const ex = BK.expenses.filter(e => !e.deletedAt && inM(e.date) && (e.status || 'approved') === 'approved'), dup = [];
    ex.forEach((a, i) => ex.slice(i + 1).forEach(b => { if(Math.abs(a.amount - b.amount) < 0.01 && a.category === b.category && String(a.vendor || a.staff || '') === String(b.vendor || b.staff || '') && Math.abs(new Date(a.date) - new Date(b.date)) <= 3 * 864e5 && !a.repeat && !b.repeat) dup.push([`${nf131E(a.category)}${a.vendor || a.staff ? ' · ' + nf131E(a.vendor || a.staff) : ''}`, `${P(a.amount)} on ${bkDayLabel(a.date)} and ${bkDayLabel(b.date)}`]); }));
    add('dup', 'Expenses', 'No expense recorded twice', dup.length ? 'warn' : 'ok', dup.length ? `${dup.length} pair${dup.length > 1 ? 's' : ''} look the same: same amount, type and supplier within 3 days. Delete the copy if it is one.` : 'No double entries found.', dup.slice(0, 6), dup.length ? ['Open expenses', "go('expenses')"] : null);
    const noR = ex.filter(e => e.amount >= 1000 && !e.receipt && !/^(Salaries|Owner|Cash to bank|Staff advance)/.test(e.category));
    add('receipt', 'Expenses', 'Receipts kept for bigger expenses', noR.length ? 'warn' : 'ok', noR.length ? `${noR.length} expense${noR.length > 1 ? 's' : ''} of ₱1,000 or more without a receipt photo (${P(noR.reduce((a, e) => a + e.amount, 0))}). Without the official receipt, your accountant may not be able to deduct them.` : 'Every bigger expense has its receipt.', noR.slice(0, 6).map(e => [`${bkDayLabel(e.date)} · ${nf131E(e.category)}`, P(e.amount)]), noR.length ? ['Add receipts', "go('expenses')"] : null);
    const other = ex.filter(e => !LG_CAT_ACCT[e.category]), ot = other.reduce((a, e) => a + e.amount, 0), all = ex.reduce((a, e) => a + e.amount, 0) || 1;
    add('cat', 'Expenses', 'Expenses sorted into the right type', ot / all > 0.05 ? 'warn' : 'ok', ot / all > 0.05 ? `${nf126Pc(ot / all * 100, 0)} of expenses (${P(ot)}) are "Other". Give each one a type so your accountant files it right.` : 'Every expense has a clear type.', other.slice(0, 6).map(e => [`${bkDayLabel(e.date)} · ${nf131E(e.note || e.vendor || e.category)}`, P(e.amount)]), ot / all > 0.05 ? ['Fix the types', "go('expenses')"] : null); }catch(e){}
  try{ const due = getBuyerPOs().filter(p => p.invoice && p.invoice.dueDate && String(p.invoice.dueDate).slice(0, 10) <= R.to && p.invoice.status !== 'paid' && !['cancelled', 'draft', 'paid'].includes(p.status) && computeInvoicePayments(p).balance >= 1);
    add('bills', 'Expenses', 'Supplier bills paid on time', due.length ? 'warn' : 'ok', due.length ? `${due.length} supplier bill${due.length > 1 ? 's were' : ' was'} past due at month end (${P(due.reduce((a, p) => a + computeInvoicePayments(p).balance, 0))}). Pay, or agree a new date so you keep your terms.` : 'No supplier bill was overdue.', due.slice(0, 6).map(p => [nf131E(p.supplierName), `${P(computeInvoicePayments(p).balance)} · due ${bkDayLabel(String(p.invoice.dueDate).slice(0, 10))}`]), due.length ? ['Open Payments', "go('collections')"] : null); }catch(e){}
  // E. Stock
  { const x = g('stock'); if(x) add('stock', 'Stock', 'Stock counted at least once', x.ok ? 'ok' : 'warn', x.ok ? x.s : 'No stock count this month. Count your main items so the stock value in the books is real.', [], x.ok ? null : ['Count stock', x.a]); }
  try{ const loss = BK.moves.filter(x => inM(x.date) && ['bad', 'count', 'adjust'].includes(x.kind) && Number(x.qty) < 0), v = loss.reduce((a, x) => a + (-x.qty) * (Number(x.unitCost) || 0), 0), noWhy = loss.filter(x => !String(x.reason || '').trim());
    add('shrink', 'Stock', 'Stock losses explained', noWhy.length && v > 0 ? 'warn' : 'ok', v ? `${P(v)} of stock went missing, bad or changed by hand.${noWhy.length ? ` ${noWhy.length} with no reason written.` : ' Each has a reason.'}` : 'No stock losses this month.', loss.slice(0, 6).map(x => [`${nf131E(x.item)} · ${x.kind === 'bad' ? 'bad' : x.kind === 'count' ? 'count' : 'by hand'}`, `${-x.qty} · ${nf131E(x.reason || 'no reason')}`]), noWhy.length && v > 0 ? ['Open stock history', "go('inventory')"] : null); }catch(e){}
  // F. Payroll and government
  { const x = g('payroll'); if(x) add('payroll', 'Payroll', 'Payroll paid and posted', x.ok ? 'ok' : 'warn', x.s, [], x.ok ? null : ['Open payroll', x.a]); }
  try{ const all = lgSums(null, R.to), mo = lgSums(R.from, R.to), owed = lgBal(all, '2300'), accr = mo['2300'] ? mo['2300'].c : 0;
    if(owed > 1 || accr > 0) add('gov', 'Payroll', 'SSS, PhilHealth, Pag-IBIG paid on time', owed > accr + 1 ? 'warn' : 'ok', owed > accr + 1 ? `${P(owed - accr)} withheld in earlier months hasn't been recorded as paid to SSS, PhilHealth and Pag-IBIG. Pay it, then record it as the expense type "SSS, PhilHealth, Pag-IBIG paid".` : `${P(accr)} withheld this month. It's due to SSS, PhilHealth and Pag-IBIG next month.`, [], owed > accr + 1 ? ['Record the payment', "go('expenses')"] : null); }catch(e){}
  try{ const mo = lgSums(R.from, R.to), outV = mo['2100'] ? mo['2100'].c : 0, inV = mo['1400'] ? mo['1400'].d : 0;
    if(outV > 0 || inV > 0) add('vat', 'Payroll', 'VAT for the month, for your accountant', 'ok', `VAT on your sales ${P(outV)}, VAT on your purchases ${P(inV)}. Your accountant files this; Nifti only adds it up.`); }catch(e){}
  { const x = g('issues'); if(x) add('issues', 'Stock', 'Flagged problems checked', x.ok ? 'ok' : 'warn', x.s, [], x.ok ? null : ['Open them', x.a]); }
  const blocks = out.filter(x => x.lvl === 'block').length, warns = out.filter(x => x.lvl === 'warn').length, score = Math.max(0, Math.round(100 - blocks * 14 - warns * 4));
  return {checks: out, blocks, warns, score};
};
window.nf131CloseRun = nf131CloseRun;
// what it can and can't do, in plain words, at the bottom of the autopilot
(function(){ const h = nf131CloseHtml; nf131CloseHtml = function(m){ let s = h.apply(this, arguments); const per = (LG.periods || []).find(p => String(p.period).slice(0, 7) === m);
    if(per && per.status === 'locked') s = s.replace('<div class="tt">', '<div class="tt"><span class="nf132-closed">Closed</span>');
    const note = `<div class="nf132-limits"><b>What this check can and can't do</b><ul><li>It checks everything recorded in Nifti: every sale, payment, expense, stock change, cash count and payroll.</li><li>It can't find a sale, expense or payment that nobody entered. Those only show up when your cash, bank or stock count doesn't match.</li><li>It doesn't file taxes or sign off your books. Your accountant reviews the pack and files with BIR.</li></ul></div>`;
    return s.replace('<div class="pack">', note + '<div class="pack">'); }; window.nf131CloseHtml = nf131CloseHtml; })();
// closing a month with "Must fix" items asks first
(function(){ if(typeof clsLock !== 'function') return; const lk = clsLock;
  clsLock = async function(m){ try{ const r = nf131CloseRun(m); if(r.blocks){ const t = r.checks.filter(c => c.lvl === 'block').map(c => '• ' + c.t).join('\n'); if(!confirm(`Nifti found ${r.blocks} thing${r.blocks > 1 ? 's' : ''} that must be fixed before ${bkMonthLabel(m)} is right:\n${t}\n\nClose it anyway?`)) return; } }catch(e){}
    return lk.apply(this, arguments); }; window.clsLock = clsLock; })();

/* ---------- 6. Online store pickup: one clear pin on the map, pick from the list to move it, edit and delete addresses ----------
   Google's own place box (top-left of the embed) is cropped off, and the map's centre carries our pin, so the spot is obvious.
   No Waze button, no "This is the spot". */
const NF132_PIN = '<svg class="pin" viewBox="0 0 48 64" width="44" height="58" aria-hidden="true"><defs><linearGradient id="nf132pg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#22C55E"/><stop offset="1" stop-color="#15803D"/></linearGradient></defs><path d="M24 62C24 62 4 38.5 4 24a20 20 0 0 1 40 0c0 14.5-20 38-20 38z" fill="url(#nf132pg)" stroke="#FFFFFF" stroke-width="3"/><circle cx="24" cy="24" r="10.5" fill="#FFFFFF"/><path d="M18.5 22.5h11l-1-4h-9zM19 22.5v7h10v-7M22.5 29.5v-4h3v4" fill="none" stroke="#15803D" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round"/></svg>';
function nf132MapHtml(a, label, h){ h = h || 320; if(!a || a.length < 5) return `<p class="nf96-mph">Type the address to see it on the map.</p>`;
  return `<div class="nf132-map" style="height:${h}px"><iframe title="Map of ${nf132E(a)}" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="${nf96MapSrc(a)}" style="height:${h + 135}px"></iframe><span class="ring" aria-hidden="true"></span>${NF132_PIN}</div>
    <p class="nf132-at">${typeof nf95DI === 'function' ? nf95DI('pin', 16) : ''}<span>${label ? `<b>${nf132E(label)}</b> · ` : ''}${nf132E(a)}</span></p><small class="nf132-tip">The green pin is the spot buyers go to. Moved the map? Tap the round button or pick the address again.</small>`; }
// every other map in the app: no Waze button either
try{ nf96MapFrame = function(a, h, id){ if(!a) return ''; return `<div class="nf96-mw nf132-mw" style="height:${h || 340}px"><iframe class="nf96-map"${id ? ` id="${id}"` : ''} style="height:${(h || 340) + 135}px" title="Map of ${nf96E(a)}" loading="lazy" referrerpolicy="no-referrer-when-downgrade" allowfullscreen src="${nf96MapSrc(a)}"></iframe><span class="ring" aria-hidden="true"></span>${NF132_PIN}</div>`; }; window.nf96MapFrame = nf96MapFrame; }catch(e){}
nf95PickHtml = function(st){ const ls = nf95Places(st), cur = st.pickup_where || (ls[0] || {}).address || '', on = !!st.pickup, ci = Math.max(0, ls.findIndex(p => p.address === cur)), lab = (ls[ci] || {}).label || '';
  return `<div class="pk nf95-pk nf132-pk"><label class="tg"><input type="checkbox" id="nf94Pick" ${on ? 'checked' : ''} onchange="nf95PickOn(this.checked)"> <b>Buyers can pick up for free</b></label><small>Buyers choose Deliver or Pick up when they order.</small>
    <input type="hidden" id="nf94PickW" value="${nf132E(cur)}">
    <div class="sel"><select id="nf95PickSel" onchange="nf132PickSel(this.value)" ${on ? '' : 'disabled'} aria-label="Pickup address">${ls.map((p, i) => `<option value="${i}" ${i === ci ? 'selected' : ''}>${nf132E(p.label ? p.label + ' · ' : '')}${nf132E(p.address)}</option>`).join('')}<option value="new">+ Add a new address</option></select>
      <div class="ed" id="nf132PickEd" ${on && ls.length ? '' : 'hidden'}><button type="button" class="nf82-btn s" onclick="nf132PickEdit()">Edit</button><button type="button" class="nf82-btn s nf132-del" onclick="nf132PickDel()">Delete</button></div></div>
    <div class="nw" id="nf95PickNew" hidden><b class="nwh" id="nf132PickH">New pickup address</b><input id="nf95PickL" placeholder="Name it, e.g. Main store" maxlength="40"><input id="nf95PickA" placeholder="Full address, e.g. 12 Rizal St., Brgy. San Roque, Cainta" maxlength="200" oninput="nf95PickTyped()">
      <span class="r"><button type="button" class="nf82-btn s" onclick="nf95PickHere()">Use where I am now</button><button type="button" class="nf82-btn s" onclick="nf132PickCancel()">Cancel</button><button type="button" class="nf82-btn p" onclick="nf132PickSave()">Save address</button></span></div>
    <div class="mp" id="nf95PickMap" data-a="${nf132E(on ? cur : '')}">${on && cur ? nf132MapHtml(cur, lab) : ''}</div></div>`; };
window.nf95PickHtml = nf95PickHtml;
const NF132P = {edit: null};
nf95PickShow = function(a, label){ const m = document.getElementById('nf95PickMap'), w = document.getElementById('nf94PickW'), sel = document.getElementById('nf95PickSel');
  if(w && sel && sel.value !== 'new') w.value = a || ''; if(!m) return; clearTimeout(window._nf95Pm);
  window._nf95Pm = setTimeout(() => { const k = (a || '') + '|' + (label || ''); if(m.dataset.k !== k){ m.dataset.k = k; m.dataset.a = a || ''; m.innerHTML = nf132MapHtml(a, label); } }, 350); };
window.nf95PickShow = nf95PickShow;
nf95PickTyped = function(){ nf95PickShow(((document.getElementById('nf95PickA') || {}).value || '').trim(), ((document.getElementById('nf95PickL') || {}).value || '').trim()); }; window.nf95PickTyped = nf95PickTyped;
nf95PickOn = function(v){ const s = document.getElementById('nf95PickSel'); if(s) s.disabled = !v; const ed = document.getElementById('nf132PickEd'); if(ed) ed.hidden = !v || !nf95Places().length;
  const m = document.getElementById('nf95PickMap'); if(m && !v){ m.innerHTML = ''; m.dataset.k = ''; } else if(v) nf132PickSel((s || {}).value); }; window.nf95PickOn = nf95PickOn;
function nf132PickSel(v){ const nw = document.getElementById('nf95PickNew'), ed = document.getElementById('nf132PickEd'), ls = nf95Places();
  if(v === 'new'){ NF132P.edit = null; const h = document.getElementById('nf132PickH'); if(h) h.textContent = 'New pickup address'; ['nf95PickL', 'nf95PickA'].forEach(id => { const x = document.getElementById(id); if(x) x.value = ''; });
    if(nw) nw.hidden = false; if(ed) ed.hidden = true; const a = document.getElementById('nf95PickA'); if(a) a.focus(); nf95PickShow(''); return; }
  if(nw) nw.hidden = true; if(ed) ed.hidden = !ls.length; const p = ls[+v] || {}; nf95PickShow(p.address || '', p.label || ''); }
window.nf95PickPick = nf132PickSel;
function nf132PickEdit(){ const s = document.getElementById('nf95PickSel'), ls = nf95Places(), i = +(s || {}).value, p = ls[i]; if(!p) return; NF132P.edit = i;
  const nw = document.getElementById('nf95PickNew'), h = document.getElementById('nf132PickH'); if(h) h.textContent = 'Edit this pickup address';
  document.getElementById('nf95PickL').value = p.label || ''; document.getElementById('nf95PickA').value = p.address || ''; if(nw) nw.hidden = false; const ed = document.getElementById('nf132PickEd'); if(ed) ed.hidden = true;
  if(s) s.disabled = true; const a = document.getElementById('nf95PickA'); if(a) a.focus(); }
function nf132PickCancel(){ const s = document.getElementById('nf95PickSel'), ls = nf95Places(), st = nf89St(); NF132P.edit = null; if(s){ s.disabled = false; if(s.value === 'new'){ const ci = Math.max(0, ls.findIndex(p => p.address === st.pickup_where)); s.value = ls.length ? String(ci) : 'new'; } } nf132PickSel(s ? s.value : '0'); }
async function nf132PickSave(){ const v = id => ((document.getElementById(id) || {}).value || '').trim(), a = v('nf95PickA'), l = v('nf95PickL');
  if(a.length < 5){ showToast('Type the full pickup address first.', 'warn'); const f = document.getElementById('nf95PickA'); if(f) f.focus(); return; }
  const before = nf89St(), places = nf95Places(before).map(p => Object.assign({}, p)), keep = {pickup: !!before.pickup, pickup_where: before.pickup_where || null, pickup_places: before.pickup_places || []};
  const e = NF132P.edit; let where = before.pickup_where;
  if(e != null && places[e]){ const was = places[e].address; places[e] = {label: l.slice(0, 40) || places[e].label || 'Pickup ' + (e + 1), address: a.slice(0, 200)}; if(was === where) where = a.slice(0, 200); }
  else { if(places.some(p => p.address.toLowerCase() === a.toLowerCase())){ showToast('That address is already on your list.', 'warn'); return; } places.push({label: l.slice(0, 40) || 'Pickup ' + (places.length + 1), address: a.slice(0, 200)}); where = a.slice(0, 200); }
  NF132P.edit = null;
  const ok = await nf89StoreSave({pickup: true, pickup_where: where, pickup_places: places.slice(-8)}, null);
  if(ok !== false){ nf132PickRepaint(); if(typeof nf84Undo === 'function') nf84Undo(e != null ? 'Pickup address updated.' : `Pickup address saved: ${a}.`, () => nf89StoreSave(keep, 'Put back the way it was.').then(nf132PickRepaint)); } }
function nf132PickDel(){ const s = document.getElementById('nf95PickSel'), ls = nf95Places(), i = +(s || {}).value, p = ls[i]; if(!p) return;
  nf45Pop('nf132PDel', 'Delete this pickup address?', `<p class="nf132-dq"><b>${nf132E(p.label || 'Pickup')}</b><br>${nf132E(p.address)}</p><p class="nf132-dq">Buyers won't see it any more. Orders already placed keep their address.</p>`,
    `<button type="button" class="nf127-btn s" onclick="slClose('nf132PDel')">Keep it</button><button type="button" class="nf127-btn d nf132-dx" onclick="nf132PickDelGo(${i})">Delete</button>`); }
async function nf132PickDelGo(i){ slClose('nf132PDel'); const before = nf89St(), ls = nf95Places(before), gone = ls[i]; if(!gone) return;
  const keep = {pickup: !!before.pickup, pickup_where: before.pickup_where || null, pickup_places: before.pickup_places || []}, rest = ls.filter((_, j) => j !== i);
  const where = before.pickup_where === gone.address ? ((rest[0] || {}).address || null) : before.pickup_where;
  const ok = await nf89StoreSave({pickup_where: where, pickup_places: rest, pickup: rest.length ? !!before.pickup : false}, null);
  if(ok !== false){ nf132PickRepaint(); if(typeof nf84Undo === 'function') nf84Undo(`Deleted ${gone.label || 'the pickup address'}.`, () => nf89StoreSave(keep, 'Put back.').then(nf132PickRepaint)); } }
function nf132PickRepaint(){ const old = document.querySelector('.nf95-pk'); if(!old) return; const y = window.scrollY; old.outerHTML = nf95PickHtml(nf89St()); window.scrollTo(0, y); }

/* ---------- 7. New order window: Escape closes it, leaving the page closes it, a real red X ---------- */
(function(){ const open = () => { const m = document.getElementById('createPoModal'); return m && !m.classList.contains('hidden') && getComputedStyle(m).display !== 'none'; };
  document.addEventListener('keydown', e => { if(e.key === 'Escape' && open()) { e.stopPropagation(); try{ closeCreatePOModal(); }catch(x){} } }, true);
  if(typeof go === 'function' && !go._n132){ const g = go; go = function(){ try{ if(open()) closeCreatePOModal(); }catch(x){} return g.apply(this, arguments); }; go._n132 = 1; go._n131 = 1; window.go = go; }
  const fix = () => { const x = document.querySelector('#createPoModal span[onclick="closeCreatePOModal()"]'); if(x){ const b = document.createElement('button'); b.type = 'button'; b.className = 'nf132-x'; b.setAttribute('aria-label', 'Close'); b.textContent = '✕'; b.onclick = () => closeCreatePOModal(); x.replaceWith(b); } };
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fix); else fix(); })();
