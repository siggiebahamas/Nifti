/* ===== Round 114 ===== */

/* ---------- 1. Pricing page: features-style hero, plan icons, try-the-demo band ---------- */
function nf114Pricing(){ try{
  const v = document.getElementById('view-pricing'); if(!v || v.dataset.nf114) return; const hero = v.querySelector('.p2-hero'), pick = v.querySelector('.p2-pick'); if(!hero || !pick) return; v.dataset.nf114 = '1'; v.classList.add('p2-nx');
  const chk = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.2 4.2L19 7"/></svg>';
  const ben = (ic, t, s) => `<li><span class="bi"><svg viewBox="0 0 24 24" aria-hidden="true">${ic}</svg></span><span class="bt"><b>${t}</b><small>${s}</small></span><span class="ok">${chk}</span></li>`;
  hero.innerHTML = `<div class="p2-nx-wrap p2-nx-hg">
    <div class="p2-nx-hl">
      <h1 class="p2-nx-h1"><span class="l1"><svg class="bolt" viewBox="0 0 40 64" aria-hidden="true"><path d="M24 4 6 35h13l-3.5 25L34 25H21z" fill="#FACC15" stroke="#FACC15" stroke-width="5" stroke-linejoin="round"/></svg>Every feature.</span><span class="l2"><span class="ul">₱0<svg viewBox="0 0 300 24" preserveAspectRatio="none" aria-hidden="true"><path d="M4 16C70 6 150 6 296 12" stroke="#FACC15" stroke-width="9" fill="none" stroke-linecap="round"/></svg></span> during beta.<svg class="spark" viewBox="0 0 40 34" aria-hidden="true"><path d="M6 30 16 18M18 8l2 12M30 14l-8 8" stroke="#FACC15" stroke-width="5" stroke-linecap="round"/></svg></span></h1>
      <p class="p2-nx-sub">Free, Pro or Business. Pick one today and pay nothing while Nifti is in beta.</p>
      <ul class="p2-nx-ben">${ben('<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M3 10h18M7 15h3"/>', 'No card needed', 'There is no payment step during the beta.')}${ben('<path d="M12 3v12M7 10l5 5 5-5M5 21h14"/>', 'Your records stay yours', 'Download everything any time, on any plan.')}${ben('<path d="M4 7h13l-3-3M20 17H7l3 3"/>', 'Change plans any time', 'Move up, move down, or stay on Free.')}</ul>
      <div class="p2-nx-cta"><a class="p2-nx-btn p" onclick="navigate('login'); try{ nf20ToSignup(); }catch(e){}">Get Started<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a><a class="p2-nx-btn o" onclick="startDemoOrder()">Try Demo</a></div>
    </div>
    <div class="p2-nx-hr" aria-hidden="true"><span class="blob b1"></span><span class="blob b2"></span>
      <div class="p2-nx-bill"><div class="bh"><span class="lg">N</span><div><b>Your Nifti bill</b><small>This month</small></div></div>
        <div class="br"><span><i class="t f">F</i>Free</span><b>₱0</b></div>
        <div class="br"><span><i class="t p">P</i>Pro</span><b><s>₱990</s> ₱0</b></div>
        <div class="br"><span><i class="t b">B</i>Business</span><b><s>₱2,990</s> ₱0</b></div>
        <div class="bt"><span>To pay</span><strong>₱0</strong></div>
        <span class="stamp">BETA · FREE</span></div>
      <div class="p2-nx-chip c1"><span>${chk}</span>Every Business feature</div>
      <div class="p2-nx-chip c2"><span>${chk}</span>No contract</div>
    </div></div>`;
  // plan icons
  const PI = {free: '<path d="M4 11l8-6 8 6v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z"/>', pro: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>', business: '<rect x="2" y="7" width="12" height="9" rx="1"/><path d="M14 10h4l3 3v3h-7"/><circle cx="6" cy="18" r="2"/><circle cx="17" cy="18" r="2"/>'};
  v.querySelectorAll('.nf26-pl').forEach(pl => { const k = ['free', 'pro', 'business'].find(c => pl.classList.contains(c)); const h = pl.querySelector('h3'); if(k && h && !h.querySelector('.p2-nx-pi')) h.insertAdjacentHTML('afterbegin', `<span class="p2-nx-pi ${k}"><svg viewBox="0 0 24 24" aria-hidden="true">${PI[k]}</svg></span>`); });
  // try the demo band, right after the plans
  if(!v.querySelector('.p2-nx-demo')){ const sec = document.createElement('section'); sec.className = 'p2-nx-demo';
    sec.innerHTML = `<div class="p2-nx-wrap p2-nx-dg"><div class="dl"><span class="p2-nx-tag">TRY IT FIRST</span><h2>See your shop run itself. <span>No sign-up.</span></h2>
      <ul>${['A sample pet supply shop, fully set up', 'Tap around: orders, utang, stock, deliveries, books', 'Nothing you do is saved or sent'].map(t => `<li><span>${chk}</span>${t}</li>`).join('')}</ul>
      <div class="p2-nx-cta"><a class="p2-nx-btn p" onclick="startDemoOrder()">Try the demo now<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a><span class="tm">Opens in seconds</span></div></div>
      <div class="dr" aria-hidden="true"><div class="win"><div class="wb"><i></i><i></i><i></i></div><img src="./landing/stock.webp" alt="" loading="lazy" width="708" height="533"></div><div class="ph"><img src="./landing/routes.webp" alt="" loading="lazy" width="390" height="560"></div></div></div>`;
    const anchor = v.querySelector('.f6-extras-sec') || pick.nextSibling; pick.parentNode.insertBefore(sec, v.querySelector('.p2-pick + *') || anchor); }
  v.querySelectorAll('.p2-burst').forEach(b => b.classList.add('p2-nx-tag'));
}catch(e){ console.warn('nf114 pricing', e); } }
try{ setTimeout(nf114Pricing, 700); setTimeout(nf114Pricing, 2200); const _nv14 = navigate; navigate = function(p){ const r = _nv14.apply(this, arguments); if(p === 'pricing') setTimeout(nf114Pricing, 30); return r; }; window.navigate = navigate; }catch(e){}

/* ---------- 2. Home · Who owes you: every button goes where it says ---------- */
function nf114Pay(id){ try{ const g = (nf83Rows() || []).find(x => x.id === id); nf87WhoPop(g ? g.bucket : 'all', id);
  let n = 0; const t = setInterval(() => { const b = [...document.querySelectorAll('#nf86T button')].find(x => /They paid/.test(x.textContent)); if(b || ++n > 20){ clearInterval(t); if(b){ b.click(); setTimeout(() => { const i = document.querySelector('#nf86T .nf79-rp input, #nf86T input[type=number], #nf86T input[inputmode]'); if(i){ i.focus(); try{ i.select(); }catch(e){} } }, 80); } } }, 50);
}catch(e){ console.warn('nf114 pay', e); } }
try{ const _m14 = nf83Main; nf83Main = function(g){ let h = _m14.apply(this, arguments); if(typeof h === 'string' && /nf83Open\('[^']+', 'pay'\)/.test(h)) h = h.replace(/nf83Open\('([^']+)', 'pay'\)/, "nf114Pay('$1')").replace('class="nf82-btn s"', 'class="nf82-btn p"'); return h; }; window.nf83Main = nf83Main; }catch(e){}
function nf114OwesMe(){ try{ nf83BringOpen('utang'); const m = document.getElementById('nf83Bring'); if(m){ m.classList.add('nf114-only'); const h = m.querySelector('.sl-sheet-h b'); if(h) h.textContent = 'Someone owes you money'; } }catch(e){ console.warn('nf114 owes', e); } }
document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('#mhHome .nf83-who .ha button, #page-collections .nf83-who .ha button'); if(b && /Someone owes me/.test(b.textContent)){ e.preventDefault(); e.stopImmediatePropagation(); nf114OwesMe(); } }, true);

/* ---------- 3. Have & Owe: worded comparisons, working Pick a date, accountant reports open on screen ---------- */
nf111Vs = function(now, was, goodUp){ const d = Math.round(now - was), good = goodUp ? d > 0 : d < 0, cls = Math.abs(d) < 1 ? 'same' : good ? 'good' : 'bad', when = NF111.cmp === 'day' ? 'yesterday' : NF111.cmp === 'week' ? 'last week' : NF111.cmp === 'month' ? 'last month' : nf113Day(NF111.cmp);
  const big = Math.abs(d) < 1 ? 'Same as ' + when : (d > 0 ? '▲ ' : '▼ ') + nf111P(Math.abs(d)) + (d > 0 ? ' more' : ' less');
  return `<div class="vs ${cls}"><b>${big}</b><span>${Math.abs(d) < 1 ? nf111P(was) : 'than ' + when + ' (' + nf111P(was) + ')'}</span></div>`; }; window.nf111Vs = nf111Vs;
function nf114PickDate(el){ const i = el.querySelector('input'); if(!i) return; try{ if(i.showPicker){ i.showPicker(); return; } }catch(e){} i.focus(); i.click(); }
const NF114B = {pnl: 'Profit & loss', bs: 'Balance sheet', cash: 'Cash flow', journal: 'Every entry', tb: 'Trial balance'};
function nf114Range(){ const p = NF113H.per; return p === 'lastmonth' ? lgRange('month', bkPrevMonth(APP_TODAY.slice(0, 7)) + '-01') : lgRange(p === 'year' ? 'year' : 'month', APP_TODAY); }
function nf114Tbl(head, rows, foot){ return `<div class="nf114-tw"><table class="nf114-t"><thead><tr>${head.map((h, i) => `<th${i ? ' class="n"' : ''}>${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr class="${r.cls || ''}">${r.c.map((c, i) => `<td${i ? ' class="n"' : ''}>${c}</td>`).join('')}</tr>`).join('')}</tbody>${foot ? `<tfoot><tr>${foot.map((c, i) => `<td${i ? ' class="n"' : ''}>${c}</td>`).join('')}</tr></tfoot>` : ''}</table></div>`; }
function nf114BooksBody(k){ const r = nf114Range(), P = v => nf111P(v), E = nf111E;
  if(k === 'pnl'){ const p = lgPnlFor(r.from, r.to, ''); const rows = [{c: ['Counter sales', P(p.counter)]}, {c: ['Sales to customers', P(p.orders)]}, {c: ['Credits and returns', '− ' + P(p.credits)]}, {c: ['<b>Sales</b>', `<b>${P(p.revenue)}</b>`], cls: 'sub'}, {c: ['Cost of goods sold', '− ' + P(p.cogs)]}, {c: ['<b>Gross profit</b>', `<b>${P(p.gross)}</b>`], cls: 'sub'}];
    Object.entries(p.opex).sort((a, b) => b[1] - a[1]).forEach(([c, v]) => rows.push({c: [E(lgAcct(c).name), '− ' + P(v)]})); if(p.other) rows.push({c: ['Other income', P(p.other)]});
    return nf114Tbl(['Line', 'Amount'], rows, ['Net profit', P(p.net)]) + `<p class="nf114-note">${p.revenue ? `Gross margin ${Math.round(p.gross / p.revenue * 100)}%. ` : ''}Sales minus every cost recorded from ${E(nf113Day(r.from))} to ${E(nf113Day(r.to))}.</p>`; }
  if(k === 'bs'){ const s = lgSums(null, APP_TODAY), grp = {asset: [], liability: [], equity: []}; Object.keys(s).sort().forEach(c => { const a = lgAcct(c), v = lgBal(s, c); if(grp[a.type] && Math.abs(v) >= 1) grp[a.type].push([c, a.name, v]); });
    const profit = lgR(lgTotalOf(s, 'income') - lgTotalOf(s, 'expense')), sum = t => lgR(grp[t].reduce((x, y) => x + y[2], 0)), rows = [];
    [['asset', 'What you have'], ['liability', 'What you owe'], ['equity', "Owner's share"]].forEach(([t, l]) => { rows.push({c: [`<b>${l}</b>`, ''], cls: 'grp'}); grp[t].forEach(([c, n, v]) => rows.push({c: [E(n), P(v)]})); if(t === 'equity') rows.push({c: ['Profit so far', P(profit)]}); rows.push({c: [`<b>Total ${l.toLowerCase()}</b>`, `<b>${P(t === 'equity' ? sum(t) + profit : sum(t))}</b>`], cls: 'sub'}); });
    const vatIn = lgBal(s, '1400');
    return nf114Tbl(['As of ' + E(nf113Day(APP_TODAY)), 'Balance'], rows) + `<p class="nf114-note">What you have = what you owe + owner's share.${vatIn ? ` VAT you paid on purchases (${P(vatIn)}) is its own line here; on the simple page it is taken off "VAT to pay the BIR", so the totals there are smaller by that amount.` : ''}</p>`; }
  if(k === 'tb'){ const s = lgSums(r.from, r.to, ''); let td = 0, tc = 0; const rows = Object.keys(s).sort().filter(c => s[c].d || s[c].c).map(c => { td += s[c].d; tc += s[c].c; return {c: [E(c + ' · ' + lgAcct(c).name), P(lgR(s[c].d)), P(lgR(s[c].c)), P(lgBal(s, c))]}; });
    return nf114Tbl(['Account', 'Debits', 'Credits', 'Balance'], rows, ['Totals', P(lgR(td)), P(lgR(tc)), Math.abs(td - tc) < 1 ? '✓ Balanced' : 'Off by ' + P(Math.abs(td - tc))]); }
  const em = lgEntryMap(), inR = e => e && e.date >= r.from && e.date <= r.to;
  if(k === 'cash'){ const CA = ['1000', '1010', '1020'], all = lgSums(null, addDaysIso(r.from, -1)), start = CA.reduce((a, c) => a + lgBal(all, c), 0); let inn = 0, out = 0; const ls = LG.lines.filter(l => CA.includes(l.a) && inR(em[l.eid])).map(l => { const e = em[l.eid]; inn += Number(l.d) || 0; out += Number(l.c) || 0; return {e, l}; }).sort((a, b) => String(b.e.date).localeCompare(String(a.e.date)));
    const sum = nf114Tbl(['Cash, GCash, Maya and bank', 'Amount'], [{c: ['Cash at the start (' + E(nf113Day(r.from)) + ')', P(lgR(start))]}, {c: ['Money in', '+ ' + P(lgR(inn))]}, {c: ['Money out', '− ' + P(lgR(out))]}], ['Cash at the end', P(lgR(start + inn - out))]);
    const list = nf114Tbl(['Date · what', 'In', 'Out'], ls.slice(0, 40).map(({e, l}) => ({c: [`${E(nf113Day(e.date))} · ${E(e.memo || LG_SRC[e.type] || '')}<small>${E(lgAcct(l.a).name)}</small>`, l.d ? P(l.d) : '', l.c ? P(l.c) : '']})));
    return sum + `<h4 class="nf114-h4">Every movement${ls.length > 40 ? ` (latest 40 of ${ls.length}, download for all)` : ''}</h4>` + list; }
  const es = Object.values(em).filter(inR).sort((a, b) => String(b.date).localeCompare(String(a.date))), byE = {}; LG.lines.forEach(l => { (byE[l.eid] = byE[l.eid] || []).push(l); });
  const rows = []; es.slice(0, 40).forEach(e => { rows.push({c: [`<b>${E(nf113Day(e.date))} · ${E(e.memo || LG_SRC[e.type] || '')}</b>`, '', ''], cls: 'grp'}); (byE[e.id] || []).forEach(l => rows.push({c: [E(lgAcct(l.a).name), l.d ? P(l.d) : '', l.c ? P(l.c) : '']})); });
  return `<p class="nf114-note">${es.length} entries in this period${es.length > 40 ? '. Showing the latest 40; download for all' : ''}. Every entry's debits equal its credits.</p>` + nf114Tbl(['Entry · account', 'Debit', 'Credit'], rows);
}
function nf114BooksHtml(){ const k = NF113H.view, per = [['month', 'This month'], ['lastmonth', 'Last month'], ['year', 'This year']], r = nf114Range(); let body = '';
  try{ body = nf114BooksBody(k); }catch(e){ console.warn('nf114 books', e); body = '<p class="nf114-note">This report could not be shown. The download still works.</p>'; }
  return `<div class="nf111 nf114-bk"><div class="nf114-top"><button type="button" class="nf114-back" onclick="NF113H.view=null; nf111Paint()">‹ Back to What You Have &amp; Owe</button></div>
    <section class="nf114-rep"><div class="rh"><div><h3>${NF114B[k]}</h3><p>${k === 'bs' ? 'As of today, ' + nf111E(nf113Day(APP_TODAY)) : nf111E(r.label || (r.from + ' to ' + r.to))}</p></div>
      <button type="button" class="nf82-btn p nf114-dl" onclick="nf113Dl('${k}')">${nf111Ic('<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>', 18)}Download for Excel</button></div>
      ${k === 'bs' ? '' : `<div class="per">${per.map(([p, l]) => `<button type="button" class="${NF113H.per === p ? 'on' : ''}" onclick="NF113H.per='${p}'; nf111Paint()">${l}</button>`).join('')}</div>`}
      <div class="tabs">${Object.entries(NF114B).map(([x, l]) => `<button type="button" class="${x === k ? 'on' : ''}" onclick="NF113H.view='${x}'; nf111Paint()">${l}</button>`).join('')}</div>
      ${body}</section></div>`; }
try{ const _h14 = nf111Html; nf111Html = function(){ if(NF113H.view && NF114B[NF113H.view]) return nf114BooksHtml(); let h = _h14.apply(this, arguments);
    h = h.replace(/onclick="nf113Dl\('(\w+)'\)"><span class="i">/g, `onclick="NF113H.view='$1'; nf111Paint(); window.scrollTo(0, 0)"><span class="i">`)
      .replace(/<span class="d">[\s\S]*?<\/span><\/button>/g, '<span class="d">›</span></button>')
      .replace('Download the books and send them. Each file opens in Excel or Google Sheets.', 'Tap a report to see it here. Each one has a Download button for Excel when you need to send it.')
      .replace('<label class="pk', '<label onclick="nf114PickDate(this)" class="pk');
    return h; }; window.nf111Html = nf111Html; }catch(e){ console.warn('nf114 ho', e); }

/* ---------- 4. Grow Your Shop: landing-style hero art, dashboard-style buttons ---------- */
function nf114GrowArt(){ let q = ''; const P = [[0,0],[0,1],[1,0],[2,2],[3,1],[1,3],[3,3],[2,0],[0,3]]; P.forEach(([x, y]) => { q += `<rect x="${41 + x * 8}" y="${51 + y * 8}" width="7" height="7" rx="1.5" fill="#0B0F14"/>`; });
  return `<svg class="art" viewBox="0 0 360 240" aria-hidden="true"><defs><radialGradient id="nf114gb" cx=".45" cy=".4" r=".7"><stop offset="0" stop-color="#C9EFD6"/><stop offset="1" stop-color="#F0FDF4"/></radialGradient><filter id="nf114gs" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="10" stdDeviation="9" flood-color="#0C4020" flood-opacity=".18"/></filter></defs>
    <circle cx="214" cy="128" r="108" fill="url(#nf114gb)"/>
    <g filter="url(#nf114gs)"><rect x="72" y="82" width="168" height="134" rx="18" fill="#fff" stroke="#E1ECE4"/>
      <rect x="62" y="64" width="188" height="36" rx="12" fill="#15803D"/>${[0,1,2,3,4].map(i => `<rect x="${78 + i * 34}" y="64" width="17" height="36" fill="#22A353"/>`).join('')}${[0,1,2,3,4,5].map(i => `<circle cx="${74 + i * 33}" cy="100" r="11" fill="${i % 2 ? '#22A353' : '#15803D'}"/>`).join('')}
      <rect x="94" y="136" width="44" height="80" rx="8" fill="#EAF6EE" stroke="#15803D" stroke-width="2.5"/><circle cx="130" cy="178" r="3" fill="#15803D"/>
      <rect x="152" y="122" width="72" height="48" rx="9" fill="#EAF6EE"/><path d="M160 140h56M160 156h56" stroke="#15803D" stroke-width="3" stroke-linecap="round"/><rect x="164" y="128" width="12" height="10" rx="2" fill="#FACC15"/><rect x="184" y="144" width="14" height="10" rx="2" fill="#86EFAC"/>
      <rect x="152" y="180" width="72" height="24" rx="12" fill="#FACC15"/><text x="188" y="197" text-anchor="middle" font-family="Inter,sans-serif" font-size="13" font-weight="900" fill="#0B0F14">OPEN</text></g>
    <g filter="url(#nf114gs)"><rect x="248" y="40" width="96" height="182" rx="20" fill="#0B0F14"/><rect x="254" y="48" width="84" height="166" rx="14" fill="#fff"/><rect x="254" y="48" width="84" height="30" rx="14" fill="#1F6B45"/><rect x="254" y="64" width="84" height="14" fill="#1F6B45"/><text x="296" y="68" text-anchor="middle" font-family="Inter,sans-serif" font-size="10" font-weight="800" fill="#fff">New orders</text>
      ${[0,1,2].map(i => `<rect x="262" y="${88 + i * 40}" width="68" height="32" rx="9" fill="${i ? '#F8FAFC' : '#DCFCE7'}" stroke="${i ? '#E4E7EC' : '#86EFAC'}"/><circle cx="274" cy="${104 + i * 40}" r="6" fill="${i ? '#CBD5E1' : '#16A34A'}"/><rect x="284" y="${97 + i * 40}" width="${i ? 30 : 36}" height="5" rx="2.5" fill="#0B0F14" opacity="${i ? .35 : .85}"/><rect x="284" y="${106 + i * 40}" width="22" height="5" rx="2.5" fill="${i ? '#94A3B8' : '#15803D'}"/>`).join('')}
      <rect x="262" y="190" width="68" height="16" rx="8" fill="#1F6B45"/></g>
    <g filter="url(#nf114gs)"><rect x="30" y="40" width="58" height="58" rx="15" fill="#fff" stroke="#E1ECE4"/>${q}</g>
    <circle cx="52" cy="190" r="25" fill="#FACC15"/><path d="M42 198l9-10 6 6 9-11M60 183h6v6" stroke="#0B0F14" stroke-width="3.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M318 24l-6 10M332 30l-11 6M330 14l-8 14" stroke="#FACC15" stroke-width="4" stroke-linecap="round"/></svg>`; }
try{ const _g14 = nf113GrowHtml; nf113GrowHtml = function(){ const h = _g14.apply(this, arguments); const a = h.indexOf('<div class="hero">'), b = h.indexOf('<section class="link">'); if(a < 0 || b < 0) return h;
  return h.slice(0, a) + `<div class="hero nf114-gh"><div class="tx"><h1>Grow your shop.<span><i class="ul">More orders</i>, no ads.</span></h1><p>Your order link, a QR poster, an invite and a monthly post. Each takes a minute.</p>
    <div class="chips"><span>${nf100Ic('bag', 18)}Order link</span><span>${nf100Ic('qr', 18)}QR poster</span><span>${nf100Ic('gift', 18)}Invite a shop</span><span>${nf100Ic('star', 18)}Month highlights</span></div></div>${nf114GrowArt()}</div>` + h.slice(b); }; window.nf113GrowHtml = nf113GrowHtml; }catch(e){ console.warn('nf114 grow', e); }

/* ---------- 5. Google Sheet: step-by-step, hand-holding setup ---------- */
const NF114_GSHEET_COPY = ''; // when the founder shares a ready Google Sheet, put its ID here: the first button then opens "Make a copy"
function nf114SheetGuide(S){
  const st = (n, t, body) => `<li class="s"><span class="n">${n}</span><div class="sb"><b class="t">${t}</b>${body}</div></li>`;
  const mockSheet = `<div class="mk-sh"><div class="row h"><span>Date</span><span>Receipt no.</span><span>Item</span><span>Qty</span><span>Price each</span><span class="t">Total</span><span>Paid with</span></div>
    <div class="row"><span>12/09/2026</span><span>1001</span><span class="l">Dog food 1kg</span><span>2</span><span>180</span><span class="t">360</span><span>Cash ▾</span></div>
    <div class="row"><span>12/09/2026</span><span>1001</span><span class="l">Cat litter 5L</span><span>1</span><span>250</span><span class="t">250</span><span>Cash ▾</span></div>
    <div class="row"><span class="cur">|</span><span></span><span></span><span></span><span></span><span class="t"></span><span></span></div></div>
    <div class="lg"><span class="g">Green titles: never change them</span><span class="y">Yellow boxes: type here</span><span class="a">Light green: fills itself</span></div>`;
  const get = NF114_GSHEET_COPY
    ? `<a class="nf82-btn p big" href="https://docs.google.com/spreadsheets/d/${NF114_GSHEET_COPY}/copy" target="_blank" rel="noopener">${nf111Ic(NF111R_IC.sheet, 20)}Open my ready-made Google Sheet</a><p class="h">Google asks <b>"Make a copy?"</b>. Tap <b>Make a copy</b>. The sheet is now yours.</p>`
    : `<a class="nf82-btn p big" href="./templates/nifti-sales-sheet.xlsx" download>${nf111Ic('<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>', 20)}Download the Nifti sales sheet</a>
       <ol class="sub"><li>Open <b>sheets.google.com</b> and sign in with your Google (Gmail) account.</li><li>Tap the big <b>+ Blank spreadsheet</b>.</li><li>Tap <b>File</b> (top left), then <b>Import</b>, then <b>Upload</b>.</li><li>Pick the file you just downloaded: <b>nifti-sales-sheet.xlsx</b>.</li><li>Choose <b>Replace spreadsheet</b>, then tap <b>Import data</b>.</li></ol>
       <div class="mk-menu"><span>File</span><span>Edit</span><span>View</span><div class="dd"><i>New</i><i>Open</i><i class="on">Import</i><i>Make a copy</i></div></div>`;
  return `<ol class="nf114-gs">
    ${st(1, 'Get your Nifti sales sheet', get)}
    ${st(2, 'Learn the 3 colours', mockSheet)}
    ${st(3, 'Type one line for each item sold', `<div class="dos"><div><b>Do this</b><p>✓ <code>12/09/2026</code> for the date</p><p>✓ <code>2</code> for Qty</p><p>✓ <code>180</code> for Price each</p><p>✓ The <b>same receipt no.</b> for things bought together</p></div><div class="no"><b>Not this</b><p>✗ <code>Dec 9</code> or <code>yesterday</code></p><p>✗ <code>two pcs</code></p><p>✗ <code>₱180.00</code> or <code>180 pesos</code></p><p>✗ Two items on one line</p></div></div><p class="h">Fill <b>every yellow box</b> on a line. A line with no price yet is skipped until you finish it. Sales from today show up in Nifti about 15 to 30 minutes after you type them, so a sale you are still typing is never added half-done. The sheet stops you if you type something it can't read, and tells you what to fix.</p><p class="h"><b>Never delete or change a line Nifti already added.</b> Fix it in Nifti (Walk-in Sales) instead, so your stock and money stay right.</p>`)}
    ${st(4, 'Share the sheet so Nifti can read it', `<ol class="sub"><li>Tap the green <b>Share</b> button (top right).</li><li>Under <b>General access</b>, tap <b>Restricted</b> and change it to <b>Anyone with the link</b>.</li><li>Leave it on <b>Viewer</b>. Nifti only reads; it never changes your sheet.</li><li>Tap <b>Copy link</b>.</li></ol>
      <div class="mk-share"><b>Share "Nifti sales"</b><small>General access</small><div class="ga"><span class="gl">🌐</span><span class="on">Anyone with the link ▾</span><span class="vw">Viewer ▾</span></div><div class="ft"><span class="cl">🔗 Copy link</span><span class="dn">Done</span></div></div>`)}
    ${st(5, 'Paste the link here and connect', `<div class="nf111-gl"><input id="nf109GsU" type="url" placeholder="Paste the sheet link here" value="${nf111E(S.sheet || '')}"><button type="button" class="nf82-btn p" onclick="nf109SheetLink()">Connect sheet</button></div>
      <p class="h">Make sure the <b>Sales</b> tab (bottom left of the sheet) is open when you copy the link. Nifti then checks the sheet every 15 minutes, even when Nifti is closed.</p>`)}
  </ol>
  <details class="nf114-own"><summary>I already have my own sales sheet</summary><ul><li>The <b>first row</b> must have the column names: Date, Receipt no., Item, Qty, Price (or Total), Paid with. Other names like Product or Amount work too.</li><li>One row for each item sold. Rows with the same receipt no. become one sale.</li><li>Sales on another tab? Open that tab first, then copy the link.</li><li>Nifti shows you the sales and the columns it found before anything is added.</li></ul></details>
  <p class="nf114-help">Stuck? Fix a mistake already added in Nifti (Walk-in Sales), not in the sheet. Nifti never adds the same line twice.</p>`;
}
try{ const _rb14 = nf110RegBody; nf110RegBody = function(){ if(NF110R.view === 'sheet'){ const S = nf109RegGet();
      return {t: 'Sales from a Google Sheet', b: `<div class="nf110-reg nf114-gsw"><div class="nf114-gsh"><span>${nf111Ic(NF111R_IC.sheet, 26)}</span><div><b>5 easy steps. About 5 minutes, only once.</b><small>After that, every sale you type in the sheet shows up in Nifti by itself.</small></div></div>${nf114SheetGuide(S)}<button type="button" class="lk" onclick="NF110R.view='brand'; nf108Pop()">‹ Back</button></div>`}; }
    return _rb14.apply(this, arguments); }; window.nf110RegBody = nf110RegBody; }catch(e){ console.warn('nf114 sheet', e); }
