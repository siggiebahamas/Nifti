/* ================= Round 110 ================= */
const nf110E = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const nf110P = n => (Number(n) < 0 ? '−' : '') + '₱' + Math.round(Math.abs(Number(n) || 0)).toLocaleString('en-PH');
const nf110Ic = (p, s) => `<svg viewBox="0 0 24 24" width="${s || 20}" height="${s || 20}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;

/* ---------- 1. Monthly Summary: its own page in the menu (What you own and owe · Every peso · Worth a look) ----------
   "At a glance" repeated Money overview (sales, costs, profit by month), so it is gone. Worth a look is the one thing only
   this page had, so it became its own tab. The three "Your books" cards on Money overview are removed. */
try{ const mg = NF20_GROUPS.find(g => g.k === 'money'); if(mg && !mg.items.some(x => x[0] === 'ledger')){ const i = mg.items.findIndex(x => x[0] === 'money'); mg.items.splice(i + 1, 0, ['ledger', 'Have & Owe']); }
  NF20_PAGES.splice(0, NF20_PAGES.length, ...NF20_GROUPS.flatMap(g => g.items.map(x => x[0])), 'issues', 'followups'); }catch(e){ console.warn('nf110 menu', e); }
try{ nf90Books = function(){ document.querySelectorAll('#page-money .nf90-bk').forEach(s => s.remove()); }; window.nf90Books = nf90Books; }catch(e){}
try{ if(typeof NF20_ICONS !== 'undefined' && !NF20_ICONS.ledger) NF20_ICONS.ledger = '<path d="M4 4h16v16H4z"/><path d="M8 9h8M8 13h8M8 17h5"/>'; }catch(e){}

const NF110L = {fresh: true};
try{ const _go = go; go = function(p){ if(p === 'ledger' && NF110L.fresh !== false){ try{ if(!window._nfAcct || LGV.tab === 'summary') LGV.tab = 'bs'; }catch(e){} } NF110L.fresh = true; return _go.apply(this, arguments); }; window.go = go; }catch(e){}

// What you own and owe, told in plain words
function nf110BsHtml(){
  const asOf = LGV.asOf || APP_TODAY, s = lgSums(null, asOf), bal = c => lgR(lgBal(s, c));
  const codes = Object.keys(s), A = codes.filter(c => lgAcct(c).type === 'asset'), L = codes.filter(c => lgAcct(c).type === 'liability'), E = codes.filter(c => lgAcct(c).type === 'equity');
  const sum = xs => lgR(xs.reduce((a, c) => a + bal(c), 0));
  const earn = lgR(lgTotalOf(s, 'income') - lgTotalOf(s, 'expense'));
  const tA = sum(A), tL = sum(L), mine = lgR(tA - tL);
  const NAME = {'1000': 'Cash in the drawer', '1010': 'GCash & Maya', '1020': 'Bank', '1100': 'Customers still owe you', '1150': 'Cash advances to staff', '1200': 'Goods on your shelves',
    '1400': 'VAT you paid on purchases', '1410': 'Tax customers held back (2307)', '2000': 'Supplier bills not paid yet', '2050': 'Other bills not paid yet', '2060': 'Credit card to pay',
    '2100': 'VAT to pay the BIR', '2300': 'SSS, PhilHealth, Pag-IBIG to send', '2310': 'Other payroll deductions to send'};
  const SAY = {'1100': 'Comes in when they pay you.', '1150': 'Comes back when your staff pay it back or it is taken from their pay.', '1200': 'What you paid for the stock you still have. Turns into money when you sell it.',
    '1400': 'You can subtract this from the VAT you pay the BIR.', '1410': 'Claim this when you file your income tax.', '2000': 'Money for goods you already received.', '2100': 'VAT you collected from customers. It belongs to the BIR, not to you.',
    '2300': "Taken from your staff's pay, waiting to be sent."};
  const nm = c => NAME[c] || lgAcct(c).name.replace(/\s*\(vale\)/i, '');
  const line = (c, v, cls) => `<button type="button" class="ln ${cls || ''}" onclick="NF110L.fresh=false; LGV.acct='${c}'; LGV.tab='gl'; renderLedgerPage()"><span><b>${nf110E(nm(c))}</b>${SAY[c] ? `<small>${nf110E(SAY[c])}</small>` : ''}</span><em>${nf110P(v)}</em></button>`;
  const cashC = A.filter(c => ['1000', '1010', '1020'].includes(c) && Math.abs(bal(c)) >= 1), cash = sum(cashC);
  const otherA = A.filter(c => !['1000', '1010', '1020'].includes(c) && Math.abs(bal(c)) >= 1).sort((a, b) => bal(b) - bal(a));
  const owe = L.filter(c => Math.abs(bal(c)) >= 1).sort((a, b) => bal(b) - bal(a));
  const drawC = E.filter(c => c === '3100' || /draw|took/i.test(lgAcct(c).name)), putC = E.filter(c => !drawC.includes(c));
  const put = sum(putC), took = -sum(drawC); // drawings sit as a negative balance
  const ok = Math.abs(lgR(put - took + earn) - mine) < 1;
  const day = asOf === APP_TODAY ? 'today' : 'on ' + bkDayLabel(asOf);
  return `<section class="panel-card nf110-bs">
    <div class="eq">
      <div class="b have"><small>You have</small><b>${nf110P(tA)}</b><span>money, stock, and what customers owe you</span></div>
      <i aria-hidden="true">−</i>
      <div class="b owe"><small>You owe</small><b>${nf110P(tL)}</b><span>bills, taxes and contributions not paid yet</span></div>
      <i aria-hidden="true">=</i>
      <div class="b mine ${mine < 0 ? 'neg' : ''}"><small>Yours</small><b>${nf110P(mine)}</b><span>what the business is worth ${nf110E(day)}</span></div>
    </div>
    <p class="say">If you collected everything customers owe and paid every bill ${nf110E(day)}, <b>${nf110P(mine)}</b> would be left for you. Of what you have, <b>${nf110P(cash)}</b> is money you can spend right now.</p>
    <div class="cols">
      <div class="col">
        <h3><span class="dot g"></span>What you have <em>${nf110P(tA)}</em></h3>
        ${cashC.length ? `<div class="grp"><div class="gh"><b>Money you can spend now</b><em>${nf110P(cash)}</em></div><div class="chips">${cashC.map(c => `<button type="button" onclick="NF110L.fresh=false; LGV.acct='${c}'; LGV.tab='gl'; renderLedgerPage()"><small>${nf110E(nm(c))}</small><b>${nf110P(bal(c))}</b></button>`).join('')}</div></div>` : ''}
        ${otherA.map(c => line(c, bal(c))).join('')}
      </div>
      <div class="col">
        <h3><span class="dot r"></span>What you owe <em>${nf110P(tL)}</em></h3>
        ${owe.length ? owe.map(c => line(c, bal(c), 'o')).join('') : '<p class="none">Nothing. Every bill is paid.</p>'}
      </div>
    </div>
    <div class="how">
      <h3>How you got to ${nf110P(mine)}</h3>
      <div class="flow">
        <div class="st"><span class="op">${nf110Ic('<path d="M12 5v14M5 12h14"/>', 18)}</span><div><b>What the business started with</b><small>Money, stock and other things you put in when you began using Nifti${put !== sum(E.filter(c => c === '3900')) ? ', plus any money you added later' : ''}.</small></div><em>${nf110P(put)}</em></div>
        <div class="st ${earn < 0 ? 'neg' : 'pos'}"><span class="op">${earn < 0 ? nf110Ic('<path d="M5 12h14"/>', 18) : nf110Ic('<path d="M12 5v14M5 12h14"/>', 18)}</span><div><b>${earn < 0 ? 'The business lost money so far' : 'Profit the business made so far'}</b><small>All sales minus all costs since you started.</small></div><em>${nf110P(earn)}</em></div>
        ${took ? `<div class="st neg"><span class="op">${nf110Ic('<path d="M5 12h14"/>', 18)}</span><div><b>You took out for yourself</b><small>Money the owner took. Not a business cost.</small></div><em>${nf110P(-took)}</em></div>` : ''}
        <div class="st tot"><span class="op">=</span><div><b>Yours ${nf110E(day)}</b><small>${ok ? '✓ Same as what you have minus what you owe.' : 'Some records are still being added up.'}</small></div><em>${nf110P(mine)}</em></div>
      </div>
    </div>
    <details class="acct"><summary>Show the accountant's version (balance sheet)</summary>${(window._nf110BsOrig || (() => ''))()}</details>
  </section>`;
}
try{ if(!window._nf110BsOrig){ window._nf110BsOrig = lgBsHtml; lgBsHtml = nf110BsHtml; window.lgBsHtml = nf110BsHtml; } }catch(e){ console.warn('nf110 bs', e); }

function nf110Ledger(){
  const pg = document.querySelector('#page-ledger.active'); if(!pg) return;
  const h1 = pg.querySelector('.page-head h1'); if(h1){ const n = [...h1.childNodes].find(x => x.nodeType === 3 && x.textContent.trim()); if(n && n.textContent.trim() !== 'What You Have & Owe') n.textContent = 'What You Have & Owe '; }
  [...pg.querySelectorAll('p')].filter(p => /^Your month at a glance/.test(p.textContent.trim())).forEach(p => { p.textContent = 'What you own and owe, every peso in and out, and costs worth a look.'; });
  const help = pg.querySelector('.nf69-tab-help'), HT = {bs: 'What your business has, what it owes, and what is left for you. Tap any line to see every peso behind it.', summary: 'Costs that went up compared with the same days last month. Tap one to see each bill.'};
  if(help && HT[LGV.tab] && help.textContent !== HT[LGV.tab]) help.textContent = HT[LGV.tab];
  const tabs = pg.querySelector('.lg-tabs'); if(tabs && !tabs.dataset.nf110){ tabs.dataset.nf110 = 1;
    const b = [...tabs.querySelectorAll('button')].find(x => /summaryHtml|'summary'/.test(x.getAttribute('onclick') || '') || /At a glance|What changed/.test(x.textContent));
    if(b){ const sp = b.querySelector('span'); if(sp) sp.innerHTML = '<b>Worth a look</b><small>Costs that went up vs last month</small>'; else b.textContent = 'Worth a look'; tabs.appendChild(b);
      const ic = b.querySelector('svg'); if(ic) ic.outerHTML = nf110Ic('<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>', 22); } }
  const body = pg.querySelector('#lgBody'); if(!body || LGV.tab !== 'summary' || body.dataset.nf110w === String(LG.syncedAt) + LGV.period + LGV.month) return;
  body.dataset.nf110w = String(LG.syncedAt) + LGV.period + LGV.month;
  let worth = null; body.querySelectorAll(':scope > section, :scope > .panel-card, :scope > div.panel-card').forEach(sc => { if(/Worth a look/.test((sc.querySelector('h2, h3') || {}).textContent || '')) worth = sc; else sc.remove(); });
  body.querySelectorAll(':scope > .lg-glance, :scope > .nf23-glance, :scope > .nf-hint').forEach(x => x.remove());
  if(!worth) body.insertAdjacentHTML('beforeend', '<section class="panel-card nf110-none"><h2>Worth a look</h2><p>Nothing stands out. Your costs are in line with last month.</p></section>');
}
try{ NF45_AFTER.push(nf110Ledger); }catch(e){}

/* ---------- 2. Menu: headers and pages in title case; Stock Levels; Find Partners (customers and suppliers) ---------- */
const NF110_NAMES = {inventory: 'Stock Levels', discover: 'Find Partners', ledger: 'Have & Owe', routes: 'Shipping Routes'};
function nf110Title(t){ const small = new Set(['&', 'and', 'of', 'to', 'a', 'the', 'for', 'on']);
  return String(t).split(' ').map((w, i) => (i && small.has(w.toLowerCase())) ? w.toLowerCase() : w.replace(/^([a-z])/, c => c.toUpperCase()).replace(/-([a-z])/g, (m, c) => '-' + c)).join(' '); }
try{ const L = {sell: 'Sell & Deliver', stock: 'Stocks & Pricing', money: 'Money In & Out', more: 'Taxes & Checks'};
  NF20_GROUPS.forEach(g => { if(L[g.k]) g.label = L[g.k]; g.items.forEach(it => { it[1] = NF110_NAMES[it[0]] || nf110Title(it[1]); try{ if(typeof NF43_NAV !== 'undefined') NF43_NAV[it[0]] = it[1]; }catch(e){} }); }); }catch(e){}

function nf110Nav(){
  document.querySelectorAll('#view-app .sidebar .nf20-nav .nf20-h > span').forEach(s => { const w = nf110Title(s.textContent.trim()); if(s.textContent !== w) s.textContent = w; });
  [['inventory', 'Stock Levels'], ['discover', 'Find Partners']].forEach(([k, t]) => { const h = document.querySelector(`#page-${k}.active .page-head h1, #page-${k}.active h1`); if(!h) return;
    const n = [...h.childNodes].find(x => x.nodeType === 3 && x.textContent.trim()); if(n && !n.textContent.includes(t)) n.textContent = t + ' '; });
}
try{ NF45_AFTER.push(nf110Nav); }catch(e){}

/* ---------- 3. Expenses: the approval setting reads in two rows ---------- */
function nf110Rule(){ document.querySelectorAll('#page-expenses .nf75-rule .tx').forEach(tx => { if(tx.querySelector(':scope > .l')) return; const sm = tx.querySelector(':scope > small'); const l = document.createElement('span'); l.className = 'l';
  [...tx.childNodes].filter(n => n !== sm).forEach(n => l.appendChild(n)); tx.appendChild(l); }); }
try{ NF45_AFTER.push(nf110Rule); }catch(e){}
setInterval(() => { try{ nf110Rule(); }catch(e){} }, 1000);

/* ---------- 4. Home · Today's list: the cash register is part of the day ---------- */
const NF110_REGIC = '<rect x="3" y="9" width="18" height="11" rx="2"/><path d="M7 9V5h10v4M7 14h4M15 14h2M7 17h10"/>';
function nf110HomeReg(){
  const t = document.getElementById('nf99Today'); if(!t || !document.querySelector('#page-dashboard.active')) return;
  const S = typeof nf109RegGet === 'function' ? nf109RegGet() : {}, y = addDaysIso(APP_TODAY, -1), auto = !!(S.auto || S.sheet), miss = S.brand && !auto && ![...nf109RegDays()].some(d => d >= addDaysIso(APP_TODAY, -7));
  const brand = (NF110_BRANDS.find(b => b[0] === S.brand) || [])[1] || 'Your register';
  const html = !S.brand ? `<span class="ic">${nf110Ic(NF110_REGIC, 20)}</span><span class="tx"><b>Using a cash register?</b><small>Connect it once. Its sales then show up here with your stock and profit.</small></span><button type="button" class="nf82-btn s" onclick="go('sales'); setTimeout(() => nf110RegOpen(), 350)">Connect</button>`
    : miss ? `<span class="ic">${nf110Ic(NF110_REGIC, 20)}</span><span class="tx"><b>Bring in this week's register sales</b><small>${nf110E(brand)} · one file covers the whole week</small></span><button type="button" class="nf82-btn p" onclick="go('sales'); setTimeout(() => nf110RegOpen(), 350)">Bring in</button>`
    : `<span class="ic">${nf110Ic(NF110_REGIC, 20)}</span><span class="tx"><b>${nf110E(brand)} sales are up to date</b><small>${auto ? 'Syncing by itself every 15 minutes.' : 'This week\'s register sales are in.'}</small></span>`;
  let el = document.getElementById('nf110HomeReg'); if(!el){ el = document.createElement('div'); el.id = 'nf110HomeReg'; }
  el.className = 'nf110-hreg ' + (!S.brand ? 'n' : miss ? 'w' : 'g'); if(el.dataset.k !== html){ el.dataset.k = html; el.innerHTML = html; }
  if(!el.isConnected) t.after(el);
}
try{ NF45_AFTER.push(nf110HomeReg); }catch(e){}
setInterval(() => { try{ nf110HomeReg(); }catch(e){} }, 1200);

/* ---------- 5. Payments: supplier bills as cards the same size as the customer cards ----------
   Name, due date and what you already paid (with "not confirmed yet" when waiting), the amount on the right, and one row of
   equal buttons: Pay + Order details, or Order details + They confirmed when the supplier still has to confirm. */
function nf110BillCards(){
  const pg = document.querySelector('#page-collections.active'); if(!pg) return; const sec = pg.querySelector('.nf108-bills'); if(!sec) return;
  let rows = []; try{ rows = unpaidInvoicesFor('buyer').slice().sort((a, b) => String(a.due || '9999').localeCompare(String(b.due || '9999'))); }catch(e){ return; }
  const in7 = addDaysIso(APP_TODAY, 7);
  const html = rows.map(r => { const po = r.po, pend = nf109Pending(po), paid = pend.reduce((a, p) => a + (Number(p.amount) || 0), 0), due = r.due || (po.invoice && po.invoice.dueDate) || '';
    const late = r.daysOverdue > 0, soon = !late && due && due <= in7, cls = late ? 'late' : soon ? 'soon' : 'later', s = late ? 'r' : soon ? 'y' : 'g';
    const b = due < APP_TODAY ? '0' : due <= in7 ? '1' : '2';
    const ini = String(po.supplierName || '?').split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0]).join('').toUpperCase();
    const old = pend.reduce((m, p) => (!m || String(p.date) < m) ? String(p.date || APP_TODAY) : m, ''), d = old ? nf109Ago(old) : 0;
    const open = `setLens('buyer'); openOrderDetailModal('${po.id}', false)`;
    const btns = pend.length ? `<button type="button" class="nf82-btn p" onclick="event.stopPropagation(); ${open}">Order details</button><button type="button" class="nf82-btn s nf110-tc" onclick="event.stopPropagation(); nf109Conf('${po.id}')">✓ They confirmed</button>`
      : `<button type="button" class="nf82-btn p" onclick="event.stopPropagation(); ${open}">Pay</button><button type="button" class="nf82-btn s" onclick="event.stopPropagation(); ${open}">Order details</button>`;
    return `<article class="nf85-pc ${cls} nf110-bc${pend.length ? ' wait' : ''}" data-b="${b}">
      <div class="hd" role="button" tabindex="0" onclick="${open}"><span class="av" aria-hidden="true">${nf110E(ini)}</span>
        <div class="nm"><b>${nf110E(po.supplierName || 'Supplier')}</b><div class="st"><span class="s ${s}">${late ? `${r.daysOverdue} day${r.daysOverdue === 1 ? '' : 's'} late` : due ? 'Due ' + nf110E(nf109Day(due)) : 'No due date'}</span>${pend.length ? `<span class="s nf110-wait" title="You paid ${nf110P(paid)}${d >= 1 ? ' ' + d + ' day' + (d === 1 ? '' : 's') + ' ago' : ''}. The supplier has not confirmed it yet.">Awaiting OK</span>` : ''}</div></div>
        <div class="am"><b>${nf110P(r.balance)}</b><span class="k${paid ? ' paid' : ''}">${paid ? `${nf110P(paid)} paid` : 'you owe'}</span></div></div>
      <div class="ac nf110-ac">${btns}</div></article>`; }).join('');
  let box = sec.querySelector('.nf110-bills'); if(!box){ box = document.createElement('div'); box.className = 'nf110-bills'; sec.appendChild(box); }
  if(box.dataset.k !== html){ box.dataset.k = html; box.innerHTML = html || '<p class="nf109-none">No supplier bills to pay.</p>'; }
  sec.classList.add('nf110-on'); nf109BillFilter();
}
try{ nf109BillFilter = function(){ const pg = document.querySelector('#page-collections.active'); if(!pg) return; const f = pg.dataset.nf109bf || '', box = pg.querySelector('.nf108-bills .nf110-bills'); if(!box) return; let shown = 0;
  box.querySelectorAll('.nf110-bc').forEach(c => { const on = !f || c.dataset.b === f; if(c.hidden === on) c.hidden = !on; if(on) shown++; });
  let em = box.querySelector('.nf110-empty'); if(f && !shown){ if(!em){ box.insertAdjacentHTML('beforeend', '<p class="nf109-none nf110-empty"></p>'); em = box.querySelector('.nf110-empty'); } em.textContent = `No bills ${['overdue', 'due in the next 7 days', 'due later'][+f]}.`; } else if(em) em.remove();
  pg.querySelectorAll('.nf-half-buyer .nf93-t3 .t').forEach((t, i) => t.classList.toggle('nf107-on', f === String(i))); }; window.nf109BillFilter = nf109BillFilter; }catch(e){}

/* every payment customers made in the last 30 days, one tap away from Payments to confirm */
function nf110AllPays(){
  let led = []; try{ led = nf87BankData().led.filter(x => slDaysAgo(x.date) <= 30).sort((a, b) => String(b.date).localeCompare(String(a.date))); }catch(e){}
  const demo = typeof nf87Demo === 'function' && nf87Demo(); if(demo) led = led.slice(0, 3); const list = led, tot = led.reduce((a, x) => a + (Number(x.amount) || 0), 0);
  const st = x => x.pending ? ['y', 'To confirm'] : !x.counted ? ['r', 'Not received'] : ['g', 'Received'];
  nf98Pop('nf110Ap', 'Payments received · last 30 days', `<div class="nf110-ap"><div class="sm"><div><small>Payments</small><b>${led.length}</b></div><div><small>Total</small><b>${nf110P(tot)}</b></div></div>
    ${list.map(x => { const [c, t] = st(x); return `<button type="button" class="r" onclick="slClose('nf110Ap'); openOrderDetailModal('${x.po.id}', true)"><span class="w"><b>${nf110E(x.po.buyerName)}</b><small>${nf110E(PAYMENT_METHOD_LABELS[x.method] || x.method)}${x.ref ? ' · ref ' + nf110E(x.ref) : ''} · ${nf110E(nf109Day(x.date))}</small></span><span class="e"><b>${nf110P(x.amount)}</b><em class="p ${c}">${t}</em></span></button>`; }).join('') || '<p class="nf109-none">No payments in the last 30 days.</p>'}
    </div>`, '');
}
function nf110AllPaysLink(){ const conf = document.querySelector('#page-collections.active .nf77-conf'); if(!conf || conf.querySelector('.nf110-apl')) return;
  conf.insertAdjacentHTML('beforeend', '<button type="button" class="nf110-apl" onclick="nf110AllPays()">See every payment received in the last 30 days ›</button>'); }
try{ NF45_AFTER.push(() => { try{ nf110BillCards(); nf110AllPaysLink(); }catch(e){} }); }catch(e){}
setInterval(() => { try{ nf110BillCards(); nf110AllPaysLink(); }catch(e){} }, 900);

/* ---------- 6. Cash register: one simple path, one screen at a time ----------
   First time: 1) tap your register  2) follow 3 short steps to save today's sales file (or send the steps to whoever helps you)
   3) choose the file, check the totals, bring them in. After that the bar and Home say "Bring in sales": tap, pick the file, done.
   On a phone, the register's Share button can send the file straight to Nifti. Google Sheets and typing are tucked under "Other ways". */
const NF110R = {view: 'brand'};
const NF110_GUIDE = {
  loyverse: {link: ['Open Loyverse Back Office', 'https://r.loyverse.com/'], steps: ['Open Loyverse Back Office on your phone or computer.', 'Tap Reports, then Receipts.', 'Pick the day, then tap Export.']},
  utak: {steps: ['Open UTAK on the tablet you sell with.', 'Go to Reports, then Sales, then Item sales.', 'Pick the day, then tap Download.']},
  storehub: {steps: ['Open StoreHub BackOffice on your phone or computer.', 'Go to Reports, then Transactions.', 'Pick the day, then tap Export.']},
  square: {link: ['Open Square Dashboard', 'https://squareup.com/dashboard/'], steps: ['Open Square Dashboard on your phone or computer.', 'Go to Reports, then Item sales.', 'Pick the day, tap Export, then Detail CSV.']},
  mosaic: {steps: ["Open your register's reports.", 'Find the button that says Export, Download or Excel.', 'Pick the day and save the file.']},
  paper: {steps: []}
};
const NF110_BRANDS = [['loyverse', 'Loyverse', 'L'], ['utak', 'UTAK', 'U'], ['storehub', 'StoreHub', 'S'], ['square', 'Square', '□'], ['mosaic', 'Another register', '+'], ['paper', 'No register', '✎']];
function nf110Mobile(){ try{ return matchMedia('(pointer: coarse)').matches; }catch(e){ return false; } }
function nf110Dots(i){ return `<div class="nf110-dots" aria-label="Step ${i} of 3">${[1, 2, 3].map(n => `<i class="${n < i ? 'done' : n === i ? 'on' : ''}"></i>`).join('')}</div>`; }
function nf110RegOpen(){ const S = nf109RegGet(); if(S.brand){ NF108R.brand = S.brand; NF110R.view = 'get'; } else NF110R.view = 'brand'; NF108R.step = 1; nf108Pop(); }
window.nf110RegOpen = nf110RegOpen;
function nf110Pick(b){ NF108R.brand = b; NF110R.view = b === 'paper' ? 'paper' : 'get'; NF108R.step = 1; nf108Pop(); }
function nf110HelpText(){ const b = (NF110_BRANDS.find(x => x[0] === NF108R.brand) || [])[1] || 'the register', g = NF110_GUIDE[NF108R.brand] || NF110_GUIDE.mosaic;
  return `Hi! Can you help me get today's sales file from ${b}?\n${g.steps.map((s, i) => `${i + 1}. ${s}`).join('\n')}\nThen send me the file here on Viber. Salamat!`; }
function nf110Help(how){ const t = nf110HelpText(); if(how === 'viber'){ window.location.href = 'viber://forward?text=' + encodeURIComponent(t); return; }
  try{ navigator.clipboard.writeText(t).then(() => showToast('Steps copied. Paste them in a chat to whoever helps you.', 'success')); }catch(e){ showToast(t, 'info'); } }
function nf110RegBody(){
  const R = NF108R, S = nf109RegGet(), brandName = (NF110_BRANDS.find(x => x[0] === R.brand) || [])[1] || 'your register', g = NF110_GUIDE[R.brand] || NF110_GUIDE.mosaic;
  const file = `<label class="nf110-big"><input type="file" accept=".csv,.tsv,.txt,.xlsx,.xls,.ods" data-nf-cam="1" hidden onchange="nf108File(this)"><span class="ic">${nf110Ic('<path d="M12 16V4M7 9l5-5 5 5"/><path d="M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3"/>', 26)}</span><b>Choose the file</b><small>The file you just saved from ${nf110E(brandName)}</small></label>`;
  if(NF110R.view === 'brand') return { t: 'Connect your cash register', b: `<div class="nf110-reg">${nf110Dots(1)}
      <p class="lead">Keep using your register. Nifti reads its sales so your stock, profit and cash count fill in by themselves.</p>
      <b class="q">Which one do you use?</b>
      <div class="nf110-brands">${NF110_BRANDS.map(([k, n, i]) => `<button type="button" onclick="nf110Pick('${k}')"><span class="lg">${nf110E(i)}</span><b>${nf110E(n)}</b></button>`).join('')}</div>
      <button type="button" class="lk" onclick="nf108Sample()">Just looking? Try it with sample sales</button></div>` };
  if(NF110R.view === 'paper') return { t: 'No register? No problem', b: `<div class="nf110-reg">
      <p class="lead">Record each sale with <b>New sale</b>. It takes a few taps and keeps your stock right.</p>
      <div class="nf110-two"><button type="button" class="nf82-btn p" onclick="slClose('nf108Reg'); try{ openQuickSale(); }catch(e){}">Record a sale now</button></div>
      <details class="nf110-more"><summary>Have a list of today's sales on paper or in a sheet?</summary><p>Type or paste one item per line: date, item, qty, price.</p><textarea id="nf108Paste" rows="5" placeholder="12/08/2026, Adult Dog Food 1kg, 2, 228"></textarea><button type="button" class="nf82-btn p" onclick="nf108Paste()">Use these lines</button></details>
      <button type="button" class="lk" onclick="NF110R.view='brand'; nf108Pop()">‹ Back</button></div>` };
  // get the file
  const first = !S.brand;
  return { t: first ? `Get today's sales from ${brandName}` : `Bring in sales from ${brandName}`, b: `<div class="nf110-reg">${first ? nf110Dots(2) : ''}
      ${first ? `<ol class="nf110-steps">${g.steps.map((s, i) => `<li><span class="n">${i + 1}</span><span>${nf110E(s)}</span></li>`).join('')}<li><span class="n">${g.steps.length + 1}</span><span>Come back here and tap <b>Choose the file</b>.</span></li></ol>
        ${g.link ? `<a class="nf110-ext" href="${g.link[1]}" target="_blank" rel="noopener">${nf110E(g.link[0])} ↗</a>` : ''}`
      : `<p class="lead">Save today's sales file from ${nf110E(brandName)} the same way as last time, then choose it here.</p>`}
      ${file}
      ${nf110Mobile() ? `<p class="nf110-tip">${nf110Ic('<path d="M4 12v7a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-7"/><path d="M16 6l-4-4-4 4M12 2v14"/>', 18)}<span>On your phone? After you export, tap <b>Share</b> and pick <b>Nifti</b>. It opens here by itself.</span></p>` : ''}
      <div class="nf110-help"><b>Someone else handles the register?</b><span>Send them these steps. They save the file and send it to you.</span><div><button type="button" class="nf82-btn s" onclick="nf110Help('copy')">Copy the steps</button><button type="button" class="nf82-btn s" onclick="nf110Help('viber')">Send on Viber</button></div></div>
      <details class="nf110-more"><summary>Other ways</summary>
        <div class="gs"><b>Your register saves sales to a Google Sheet?</b><span>Link it once and new sales come in by themselves.</span>
          <ol><li>Open the Google Sheet with your sales.</li><li>Tap <b>Share</b> (top right), then change "Restricted" to <b>Anyone with the link</b>.</li><li>Tap <b>Copy link</b>.</li><li>Paste it below and tap <b>Link</b>.</li></ol>
          <div class="r"><input id="nf109GsU" type="url" placeholder="Paste the sheet link here" value="${nf110E(S.sheet || '')}"><button type="button" class="nf82-btn p" onclick="nf109SheetLink()">Link</button></div></div>
        <div class="gs"><b>Type or paste the sales instead</b><textarea id="nf108Paste" rows="4" placeholder="Date, Receipt, Item, Qty, Price"></textarea><button type="button" class="nf82-btn s" onclick="nf108Paste()">Use these lines</button></div>
      </details>
      <button type="button" class="lk" onclick="NF110R.view='brand'; nf108Pop()">${first ? '‹ Pick a different register' : 'Using a different register?'}</button></div>` };
}
function nf110CheckBody(){
  const R = NF108R, S = nf109RegGet(), sales = nf108Sales(), have = new Set((BK.sales || []).map(s => String(s.note || ''))), fresh = sales.filter(s => !have.has('Register ' + s.receipt + ' · ' + s.date));
  const lines = fresh.reduce((a, s) => a + s.lines.reduce((b, l) => b + (Number(l.qty) || 0), 0), 0), tot = fresh.reduce((a, s) => a + s.lines.reduce((b, l) => b + l.qty * l.unitPrice, 0), 0);
  const days = [...new Set(fresh.map(s => s.date))].sort(), dup = sales.length - fresh.length;
  const known = new Set((inventoryData || []).map(i => String(i.name).toLowerCase())), unk = [...new Set(fresh.flatMap(s => s.lines.map(l => l.product)).filter(p => !known.has(String(p).toLowerCase())))];
  const M = R.map || {}, okCols = M.item != null && (M.amount != null || M.price != null);
  const opt = k => `<select onchange="NF108R.map.${k} = this.value === '' ? null : Number(this.value); nf108Pop()"><option value="">(none)</option>${R.head.map((h, i) => `<option value="${i}" ${M[k] === i ? 'selected' : ''}>${nf110E(h || 'Column ' + (i + 1))}</option>`).join('')}</select>`;
  const dayTxt = days.length ? (days.length === 1 ? nf109Day(days[0]) : nf109Day(days[0]) + ' – ' + nf109Day(days[days.length - 1])) : '';
  return { t: 'Check and bring in', b: `<div class="nf110-reg">${!S.brand ? nf110Dots(3) : ''}
      ${fresh.length ? `<div class="nf110-sum"><div class="m"><b>${fresh.length}</b><small>sale${fresh.length === 1 ? '' : 's'}</small></div><div class="m"><b>${nf110P(tot)}</b><small>total</small></div><div class="m"><b>${lines}</b><small>items sold</small></div><div class="m"><b>${nf110E(dayTxt)}</b><small>day${days.length === 1 ? '' : 's'}</small></div></div>
        <div class="nf110-pv">${fresh.slice(0, 3).map(s => `<div class="rc"><div class="h"><b>${nf110E(s.receipt.startsWith('row') ? 'Sale' : s.receipt)}</b><span>${nf110E(nf109Day(s.date))} · ${nf110E(s.pay)}</span></div>${s.lines.map(l => `<div class="l"><span>${l.qty} × ${nf110E(l.product)}</span><b>${nf110P(l.qty * l.unitPrice)}</b></div>`).join('')}</div>`).join('')}</div>`
        : `<div class="nf110-ok">${nf110Ic('<path d="M20 6 9 17l-5-5"/>', 26)}<b>All of these sales are already in Nifti.</b><span>Nothing new to bring in.</span></div>`}
      ${unk.length ? `<p class="nf110-note">${unk.length} item${unk.length > 1 ? 's are' : ' is'} new to Nifti (${nf110E(unk.slice(0, 3).join(', '))}${unk.length > 3 ? '…' : ''}). The sales still come in. Add ${unk.length > 1 ? 'them' : 'it'} to Stock Levels later to track counts.</p>` : ''}
      ${dup && fresh.length ? `<p class="nf110-note">${dup} sale${dup > 1 ? 's were' : ' was'} already brought in and will be skipped.</p>` : ''}
      <details class="nf110-cols"${okCols ? '' : ' open'}><summary>${okCols ? 'Numbers look wrong? Fix the columns' : 'Tell Nifti which column is which'}</summary><div class="mp">${[['date', 'Date'], ['item', 'Item'], ['qty', 'Qty'], ['price', 'Price each'], ['amount', 'Line total'], ['receipt', 'Receipt no.'], ['pay', 'Paid with']].map(([k, l]) => `<label><span>${l}</span>${opt(k)}</label>`).join('')}</div></details>
      <div class="nf110-two">${fresh.length ? `<button type="button" class="nf82-btn p" onclick="nf108Import()">Bring in ${fresh.length} sale${fresh.length === 1 ? '' : 's'}</button>` : `<button type="button" class="nf82-btn p" onclick="slClose('nf108Reg')">Close</button>`}</div>
      <button type="button" class="lk" onclick="NF108R.step=1; NF110R.view='get'; nf108Pop()">‹ Use another file</button></div>` };
}
try{ nf108Pop = function(){ const v = NF108R.step === 2 ? nf110CheckBody() : nf110RegBody(); nf98Pop('nf108Reg', v.t, v.b, '', {}); const sh = document.querySelector('#nf108Reg .sl-sheet'); if(sh) sh.classList.add('nf110-regpop'); }; window.nf108Pop = nf108Pop; }catch(e){}
// after the first import: a short "done" screen that says how easy next time is
try{ const _imp2 = nf108Import; nf108Import = async function(){ const first = !nf109RegGet().brand, before = (BK.sales || []).length; const r = await _imp2.apply(this, arguments); const n = (BK.sales || []).length - before;
  if(n > 0 && first) setTimeout(() => { nf98Pop('nf108Reg', 'Connected!', `<div class="nf110-reg"><div class="nf110-ok big">${nf110Ic('<path d="M20 6 9 17l-5-5"/>', 34)}<b>${n} sale${n === 1 ? ' is' : 's are'} in Walk-in sales.</b><span>Stock, profit and the cash count are updated.</span></div>
      <div class="nf110-next"><b>Next time it takes 2 taps</b><ol><li>Tap <b>Bring in sales</b> at the top of Walk-in sales (or on your Home list).</li><li>Choose the file. Nifti remembers everything else.</li></ol></div>
      <div class="nf110-two"><button type="button" class="nf82-btn p" onclick="slClose('nf108Reg')">See my sales</button></div></div>`, '', {}); }, 300);
  return r; }; window.nf108Import = nf108Import; }catch(e){}
// the bar buttons and drops use the simple path
try{ const _bar = nf109RegBar; nf109RegBar = function(){ const r = _bar.apply(this, arguments); document.querySelectorAll('#page-sales .nf109-regbar .bt .nf82-btn.p').forEach(b => { if(!/Sync now/.test(b.textContent)) b.setAttribute('onclick', 'nf110RegOpen()'); }); return r; }; window.nf109RegBar = nf109RegBar; }catch(e){}
// Share → Nifti with a register file opens the register check instead of the Viber import
try{ const _imp = nf98Imp; nf98Imp = function(conv, files){ try{ const f = (files || []).find(x => /\.(csv|tsv|xlsx|xls|ods)$/i.test(x.name || ''));
    if(f && !conv){ const S = nf109RegGet(); const go2 = () => { try{ go('sales'); }catch(e){} if(S.brand) NF108R.brand = S.brand; nf108File({files: [f]}); };
      if(S.brand) return go2();
      if(/\.(csv|tsv)$/i.test(f.name)) return f.text().then(t => { const h = (t.split('\n')[0] || '').toLowerCase(); if(/item|product/.test(h) && /qty|quantity|amount|total|price/.test(h)) go2(); else _imp.call(this, conv, files); }); } }catch(e){}
  return _imp.apply(this, arguments); }; window.nf98Imp = nf98Imp; }catch(e){}

/* ---------- 7. Landing · See it in action: a stories rail + big live screens, almost no reading ----------
   Left: six features as story cards (icon, 2-word name, the one result that matters) with a progress bar that fills while
   it plays. Right: the screen itself, large, with the result popping out of it and the live notification sliding in.
   The paragraph and bullet lists are gone. Keeps the hero's type, green and yellow underline. */
function nf110Show(){
  const s = document.getElementById('mkShow'); if(!s || s.dataset.nf110) return; const tabs = s.querySelector('.nf20-stabs'), stage = s.querySelector('.nf20-stage'); if(!tabs || !stage) return;
  s.dataset.nf110 = '1'; s.classList.add('nf110-show');
  const h2 = s.querySelector('.f5-head h2'), p = s.querySelector('.f5-head p');
  if(h2) h2.innerHTML = 'Watch your shop <span class="u">run itself.<svg viewBox="0 0 200 14" preserveAspectRatio="none" aria-hidden="true"><path d="M3 10 C 50 3, 120 3, 197 8" fill="none" stroke="#FACC15" stroke-width="5" stroke-linecap="round"/></svg></span>';
  if(p) p.textContent = 'Tap a feature. See it work.';
  const wrap = document.createElement('div'); wrap.className = 'nf110-sx'; tabs.parentNode.insertBefore(wrap, tabs); wrap.appendChild(tabs); wrap.appendChild(stage);
  const panels = [...s.querySelectorAll('.nf20-sp')];
  [...tabs.querySelectorAll('button')].forEach((b, i) => { const pn = panels[i]; if(!pn) return; const out = pn.querySelector('.f4-out .tx');
    const big = out ? ((out.querySelector('b') || {}).textContent || '').trim() : '', rest = out ? [...out.childNodes].map(n => n.textContent).join(' ').replace(/what you get/i, '').replace(big, '').trim() : '';
    if(!b.querySelector('.m')) b.insertAdjacentHTML('beforeend', `<small class="m"><b>${nf110E(big)}</b> ${nf110E(rest)}</small><s class="pb" aria-hidden="true"></s>`);
    const art = pn.querySelector('.f4-art'), o = pn.querySelector('.f4-out'); if(art && o && o.parentNode !== art){ o.classList.add('nf110-res'); art.appendChild(o); } });
  const restart = () => { tabs.querySelectorAll('button').forEach(b => b.classList.remove('run')); const on = tabs.querySelector('button.on'); if(on){ void on.offsetWidth; if(!NF20S.stop) on.classList.add('run'); } };
  try{ const _g = nf20ShowGo; nf20ShowGo = function(){ const r = _g.apply(this, arguments); restart(); return r; }; window.nf20ShowGo = nf20ShowGo; }catch(e){}
  restart();
}
try{ document.addEventListener('DOMContentLoaded', () => setTimeout(nf110Show, 50)); setTimeout(nf110Show, 600); setTimeout(nf110Show, 2000); }catch(e){}
