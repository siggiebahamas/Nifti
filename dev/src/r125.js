/* ===== R125 ===== subscriptions (renewal, stop renewing, grace, read-only after a plan ends), plans visuals, Messages, orders, routes */
function nf125E(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'})[c]); }
function nf125Ic(p, s){ return `<svg viewBox="0 0 24 24" width="${s || 18}" height="${s || 18}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`; }
const NF125_PAID = ['pro', 'supplier_pro', 'buyer_pro', 'business'];
function nf125Day(d){ try{ return new Date(String(d).slice(0, 10) + 'T00:00:00').toLocaleDateString('en-PH', {month: 'short', day: 'numeric', year: 'numeric'}); }catch(e){ return String(d || ''); } }
function nf125Info(){ return (typeof myPlanInfo !== 'undefined' && myPlanInfo) || null; }
function nf125PlanName(k){ return k === 'business' ? 'Business' : NF125_PAID.includes(k) ? 'Pro' : 'Free'; }

/* ---------- Settings → Your plan: renewal you choose, stop any time, nothing cut early ---------- */
function nf125PlanCardHtml(){
  const i = nf125Info(), real = typeof nf25Real === 'function' ? nf25Real() : !!myBusiness;
  const tick = nf125Ic('<path d="M20 6 9 17l-5-5"/>', 16);
  if(!real || !i) return `<div class="nf125-pc"><div class="hd"><span class="pill g">Demo</span><b>Business access in the demo</b></div><p>In a real account, paid plans show the paid-until date here, a <b>Renew monthly</b> switch, and <b>Stop renewing</b>. Stopping never cuts your plan early.</p><div class="bt"><button type="button" class="btn btn-primary" onclick="nf26OpenPlans()">See plans &amp; pricing</button></div></div>`;
  if(i.pilot) return `<div class="nf125-pc"><div class="hd"><span class="pill g">Beta</span><b>Every Business feature, ₱0 during beta</b></div><p>Nothing to pay or renew yet. When beta ends we tell you first. You choose a plan or stay on Free, and <b>nothing you saved is deleted</b> either way.</p>
    <ul class="pts"><li>${tick}Renewal is opt-in. Nothing is ever charged automatically.</li><li>Stop renewing any time. Your plan runs until its last paid day.</li><li>If a plan ends, paid pages turn read-only. Every record stays.</li></ul>
    <div class="bt"><button type="button" class="btn btn-primary" onclick="nf26OpenPlans()">See plans &amp; pricing</button></div></div>`;
  const plan = i.assigned_plan, paid = NF125_PAID.includes(plan), name = nf125PlanName(plan), amt = '₱' + Number(i.renew_amount || 0).toLocaleString('en-US'), per = i.renew_cycle === 'yearly' ? 'year' : 'month';
  if(i.pending_request) return `<div class="nf125-pc"><div class="hd"><span class="pill y">Checking</span><b>Payment sent. We're checking it.</b></div><p>Usually within a few hours. You'll get a notification once it's confirmed.</p></div>`;
  if(!paid || (i.billing_status === 'Free')) return `<div class="nf125-pc"><div class="hd"><span class="pill">Free</span><b>You're on Free</b></div><p>Orders, utang, stock, sales and chat stay free forever. Pro adds the tools that find missing money.</p><div class="bt"><button type="button" class="btn btn-primary" onclick="nf26OpenPlans('pro')">See what Pro adds</button></div></div>`;
  if(i.billing_status === 'Expired') return `<div class="nf125-pc ended"><div class="hd"><span class="pill r">Ended</span><b>Your ${name} ended on ${nf125Day(i.paid_until)}</b></div><p>Everything you saved is still here. ${name} pages are <b>read-only</b> until you renew. Orders, utang, stock and chat keep working.</p><div class="bt"><button type="button" class="btn btn-primary" onclick="nf26OpenPlans('${plan === 'business' ? 'business' : 'pro'}')">Renew ${name} · ${amt}</button></div></div>`;
  const grace = !!i.in_grace, d = Number(i.days_left);
  const status = grace ? `<span class="pill r">Overdue</span><b>Payment overdue. Grace until ${nf125Day(i.grace_until)}</b>` : `<span class="pill g">Paid</span><b>${name} until ${nf125Day(i.paid_until)}</b><em>${d <= 0 ? 'ends today' : d === 1 ? '1 day left' : d + ' days left'}</em>`;
  return `<div class="nf125-pc${grace ? ' ended' : ''}"><div class="hd">${status}</div>
    <div class="rn"><div class="tx"><b>Renew ${per === 'year' ? 'yearly' : 'monthly'}</b><span>${grace ? `Your last bill was due ${nf125Day(i.paid_until)}. Pay ${amt} by ${nf125Day(i.grace_until)} to keep everything on.` : i.auto_renew ? `On. Your ${amt} bill comes 5 days before ${nf125Day(i.paid_until)}. Pay by GCash or bank, then send the receipt in one tap.` : `Off. Your plan ends on ${nf125Day(i.paid_until)}. Nothing is charged automatically.`}</span></div>
      <button type="button" class="nf125-sw${i.auto_renew ? ' on' : ''}" role="switch" aria-checked="${i.auto_renew ? 'true' : 'false'}" aria-label="Renew ${per === 'year' ? 'yearly' : 'monthly'}" onclick="nf125Renew(${!i.auto_renew})"><i></i></button></div>
    <div class="bt"><button type="button" class="btn btn-primary" onclick="nf26OpenPlans('${plan === 'business' ? 'business' : 'pro'}')">${grace ? 'Pay now · ' + amt : 'Pay the next ' + per + ' now · ' + amt}</button>${i.auto_renew ? `<button type="button" class="nf125-stop" onclick="nf125Stop()">Stop renewing</button>` : ''}</div>
    ${grace ? '' : `<p class="ft">Stopping keeps ${name} on until ${nf125Day(i.paid_until)}. After that, ${name} pages turn read-only and nothing is deleted.</p>`}</div>`;
}
async function nf125Renew(on){ try{ const { data, error } = await sb.rpc('set_auto_renew', {p_on: !!on, p_cycle: (nf125Info() || {}).renew_cycle || 'monthly'}); if(error) throw error; if(data) myPlanInfo = data;
    showToast(on ? 'Monthly renewal is on. Your bill comes 5 days before the due date.' : 'Renewal is off.', 'success'); nf125PaintCard(); nf125Banner(); }catch(e){ showToast(e.message || 'Could not change renewal.', 'error'); } }
function nf125Stop(){ const i = nf125Info() || {}, name = nf125PlanName(i.assigned_plan);
  slModal('nf125StopM', `<div class="sl-sheet-h"><b>Stop renewing ${name}?</b><button class="sl-x" onclick="slClose('nf125StopM')" aria-label="Close">✕</button></div>
    <div class="nf125-stopb"><ul><li><b>${name} stays on until ${nf125Day(i.paid_until)}.</b> Every feature keeps working until then.</li><li>After that, ${name} pages turn read-only. <b>Nothing is deleted.</b></li><li>Deliveries and orders already started can still be finished.</li><li>Turn renewal back on any time before the end date.</li></ul>
    <div class="bt"><button type="button" class="btn btn-outline" onclick="slClose('nf125StopM')">Keep renewing</button><button type="button" class="btn nf125-red" onclick="slClose('nf125StopM'); nf125Renew(false)">Stop renewing</button></div></div>`); }
function nf125PaintCard(){ const el = document.getElementById('billingPlanContent'); if(!el) return; let box = el.querySelector('.nf125-wrap'); if(!box){ box = document.createElement('div'); box.className = 'nf125-wrap'; const s = el.querySelector('.nf26-set'); if(s) s.replaceWith(box); else el.prepend(box); } const h = nf125PlanCardHtml(); if(box._h !== h){ box.innerHTML = h; box._h = h; } }
try{ const _rb125 = renderBillingSettings; const w = async function(){ let out; try{ out = await _rb125.apply(this, arguments); }catch(e){} try{ nf125PaintCard(); }catch(e){ console.warn('nf125 card', e); } return out; };
  Object.keys(_rb125).forEach(k => { w[k] = _rb125[k]; }); window.renderBillingSettings = w; try{ renderBillingSettings = w; }catch(e){} }catch(e){}

/* ---------- a calm top banner while a payment is overdue or after a plan ends ---------- */
function nf125Banner(){ try{
  const i = nf125Info(); let b = document.getElementById('nf125Bn'); const pg = document.querySelector('#view-app .app-page'), va = pg && pg.parentElement;
  const key = 'nf125-bn:' + (i && i.paid_until) + ':' + new Date().toISOString().slice(0, 10);
  let show = i && !i.pilot && (i.in_grace || i.billing_status === 'Expired'); try{ if(show && localStorage.getItem(key)) show = false; }catch(e){}
  if(!show || !va){ if(b) b.remove(); return; }
  const name = nf125PlanName(i.assigned_plan), amt = '₱' + Number(i.renew_amount || 0).toLocaleString('en-US');
  const html = i.in_grace ? `<b>${name} payment overdue.</b> Everything works until ${nf125Day(i.grace_until)}. Pay ${amt} to keep it.` : `<b>${name} ended.</b> Your data is all here. ${name} pages are read-only until you renew.`;
  if(!b){ b = document.createElement('div'); b.id = 'nf125Bn'; va.prepend(b); }
  b.className = i.in_grace ? 'gr' : 'ex';
  b.innerHTML = `<span>${html}</span><button type="button" class="go" onclick="nf26OpenPlans('${i.assigned_plan === 'business' ? 'business' : 'pro'}')">${i.in_grace ? 'Pay now' : 'Renew'}</button><button type="button" class="x" aria-label="Hide for today" onclick="try{localStorage.setItem('${key}','1')}catch(e){} this.parentElement.remove()">✕</button>`;
}catch(e){} }
try{ const _lp125 = loadMyPlan; loadMyPlan = async function(){ const r = await _lp125.apply(this, arguments); try{ nf125Banner(); nf125Gates(); }catch(e){} return r; }; window.loadMyPlan = loadMyPlan; }catch(e){}

/* ---------- #renew links from the bill notification open the payment step ---------- */
function nf125Hash(){ if(location.hash !== '#renew') return; const i = nf125Info(); try{ history.replaceState(null, '', location.pathname + location.search); }catch(e){}
  setTimeout(() => { try{ nf26OpenPlans(i && i.assigned_plan === 'business' ? 'business' : 'pro'); }catch(e){} }, 900); }
window.addEventListener('hashchange', nf125Hash); setTimeout(nf125Hash, 2500);

/* ---------- after a plan ends: paid pages stay visible, read-only, under a clear lock card ---------- */
function nf125RunsOpen(){ try{ return (routesCache || []).some(r => r.status !== 'done' && (r.stops || []).some(s => s.status === 'pending')); }catch(e){ return false; } }
try{ const _nl125 = nf26Locked; nf26Locked = function(page){ const l = _nl125.apply(this, arguments); if(l && page === 'routes' && nf125RunsOpen()) return false; return l; }; window.nf26Locked = nf26Locked; }catch(e){}
function nf125Gates(){ try{ const i = nf125Info(); document.querySelectorAll('#view-app .app-page.nf26-locked').forEach(p => {
    const c = p.querySelector(':scope > .nf26-lock'); if(!c || c.dataset.n125) return; c.dataset.n125 = '1';
    const was = i && i.was_plan, name = nf125PlanName(was || 'pro');
    c.insertAdjacentHTML('afterbegin', `<span class="nf125-lk">${nf125Ic('<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>', 16)} Read-only</span>`);
    c.insertAdjacentHTML('beforeend', `<p class="nf125-safe">${was ? `Your ${name} ended on ${nf125Day(i.paid_until)}. ` : ''}Everything saved here stays. You can see it below. Renew to edit and add new records again.</p>`); });
  }catch(e){} }
try{ const _g125 = nf26Gate; nf26Gate = function(){ const r = _g125.apply(this, arguments); try{ nf125Gates(); }catch(e){} return r; }; window.nf26Gate = nf26Gate; }catch(e){}

/* ---------- Messages: no Follow-ups folder; new leads live in "New on Viber" as rows you can reply to ---------- */
try{ nf86FuFolder = function(){ const b = document.querySelector('#nf39Fold .nf86-fu'); if(b) b.remove(); }; window.nf86FuFolder = nf86FuFolder; nf86FuCount = async function(){ nf86FuFolder(); }; window.nf86FuCount = nf86FuCount; }catch(e){}
function nf125Leads(){ try{ return nf45FuItems().filter(x => x.k === 'lead'); }catch(e){ return []; } }
let NF125_LD = 0; async function nf125LeadLoad(){ if(NF125_LD) return; NF125_LD = 1; try{ if(typeof fuLoad === 'function') await fuLoad(); }catch(e){} NF125_LD = 2; try{ if(document.querySelector('#page-messages.active')) nf33Paint(); }catch(e){} }
function nf125LeadsHtml(){ const ls = nf125Leads(); if(!ls.length) return '';
  const ini = n => String(n || '?').replace(/·.*/, '').trim().split(/\s+/).slice(0, 2).map(w => w[0] || '').join('').toUpperCase();
  return `<div class="nf125-lh">New leads · ${ls.length}</div>` + ls.map(it => `<button type="button" class="nf125-lead" onclick="fuOpenLead(${JSON.stringify(it.id).replace(/"/g, '&quot;')})"><span class="av">${nf125E(ini(it.name))}</span><span class="tx"><b>${nf125E(it.name)}</b><small>${nf125E(it.sub || it.why || 'New lead')}</small></span><span class="nw">${nf125E((it.why || 'New').replace(/^Lead · /, '').replace(/^./, c => c.toUpperCase()))}</span></button>`).join(''); }
try{ const _lh125 = nf39ListHtml; nf39ListHtml = function(tab){ let h = _lh125.apply(this, arguments); if(tab === 'new'){ nf125LeadLoad(); const lh = nf125LeadsHtml(); if(lh){ h = String(h || '').replace(/<p class="nf33-empty">[\s\S]*?<\/p>/, ''); h = lh + h; } } return h; }; window.nf39ListHtml = nf39ListHtml; }catch(e){}
try{ const _nv125 = nf39Nav; nf39Nav = function(tab){ const r = _nv125.apply(this, arguments); try{ nf125LeadLoad(); const n = nf125Leads().length, b = document.querySelector('#nf39Fold [data-f="new"]'); if(b && n){ let em = b.querySelector('em'); const base = em && !em.dataset.n125 ? (parseInt(em.textContent, 10) || 0) : Number((em && em.dataset.base) || 0); const tot = base + n;
      if(!em){ em = document.createElement('em'); b.appendChild(em); } em.className = ''; em.dataset.n125 = '1'; em.dataset.base = String(base); if(em.textContent !== String(tot)) em.textContent = tot > 99 ? '99+' : String(tot); }
    const f = document.querySelector('#nf39Fold .nf86-fu'); if(f) f.remove(); }catch(e){} return r; }; window.nf39Nav = nf39Nav; }catch(e){}

/* ---------- Shipping routes on phones: one-line order rows you tick, small rider chips, days in one row ---------- */
function nf125RoutesPhone(){ try{ const box = document.querySelector('#page-routes.active .nf76-ready'); if(!box) return; const ph = innerWidth <= 600; box.classList.toggle('nf125-cmp', ph); if(!ph) return;
  box.querySelectorAll('.nf115-lb').forEach(a => { if(a.dataset.n125) return; a.dataset.n125 = '1'; const hd = a.querySelector('header'); if(!hd) return;
    const n = a.querySelectorAll('ul li:not(.more)').length + (parseInt(((a.querySelector('ul li.more') || {}).textContent || '').replace(/\D/g, ''), 10) || 0), sm = hd.querySelector('small');
    const amt = (hd.querySelector('strong') || {}).textContent || ''; if(sm) sm.textContent = [amt, n ? `${n} item${n === 1 ? '' : 's'}` : '', sm.textContent.replace(/^TO · /, '')].filter(Boolean).join(' · ');
    const det = a.querySelector('footer .det'); if(det){ const d = document.createElement('button'); d.type = 'button'; d.className = 'nf125-det'; d.setAttribute('aria-label', 'Order details'); d.innerHTML = nf125Ic('<path d="m9 18 6-6-6-6"/>', 18); d.onclick = ev => { ev.stopPropagation(); det.click(); }; hd.appendChild(d); }
    hd.addEventListener('click', ev => { if(!box.classList.contains('nf125-cmp') || ev.target.closest('.nf123-pk, .nf125-det')) return; const pk = a.querySelector('.nf123-pk'); if(pk) pk.click(); }); });
  box.querySelectorAll('.nf116-who .rc[data-k="r"] span b').forEach(b => { if(b.dataset.full) return; b.dataset.full = b.textContent; });
}catch(e){ console.warn('nf125 routes', e); } }
NF45_AFTER.push(() => { if(document.querySelector('#page-routes.active')) nf125RoutesPhone(); });
(window.NF_TIDY = window.NF_TIDY || []).push(() => { if(document.querySelector('#page-routes.active')) nf125RoutesPhone(); });
try{ const _rp125 = nf123RoutesPass; nf123RoutesPass = function(){ const r = _rp125.apply(this, arguments); nf125RoutesPhone(); return r; }; window.nf123RoutesPass = nf123RoutesPass; }catch(e){}
window.addEventListener('resize', () => { try{ nf125RoutesPhone(); }catch(e){} });

/* ---------- Pro: the monthly profit check-up, in the app (same engine as the founder page) ---------- */
(function(){ const peso = n => '₱' + Math.round(Number(n) || 0).toLocaleString('en-US'), esc = nf125E;
var CK_SAMPLE = {business: {name: 'Dela Cruz Pet Supplies', type: 'supplier'}, owner_email: 'owner@example.com', from: '2026-11-11', to: '2026-12-11', days: 30,
  sales_now: 412300, sales_before: 448900, sales_count: 318, selling_days: 26, revenue_with_cost: 371000, cogs: 329800, products_no_cost: 6,
  below_cost: [{product: 'Cat Litter 10L', price: 430, cost: 455, qty: 64, lost: 1600}, {product: 'Dog Shampoo 500ml', price: 170, cost: 176, qty: 40, lost: 240}],
  thin_margin: [{product: 'Adult Dog Food 1kg', price: 240, cost: 226, qty: 610, margin_pct: 5.8}],
  top_products: [{product: 'Adult Dog Food 1kg', qty: 610, rev: 146400, margin_pct: 5.8, has_cost: true}, {product: 'Dog Food Sack 20kg', qty: 31, rev: 113150, margin_pct: 14.2, has_cost: true}],
  utang_total: 186400, utang_people: 14, utang_over_30: 97200, utang_top: [{customer_name: 'Bayview Animal Hospital', bal: 61200, days: 48}, {customer_name: 'Corazon Pet Grooming', bal: 38800, days: 35}, {customer_name: 'Riverside Pet Shop', bal: 21000, days: 12}], top_customer_share: 34.5,
  cash_short_total: 5820, cash_over_total: 300, cash_short_days: 7, cash_counted_days: 22, cash_by_person: [{who: 'Rico', short_days: 5, short: 4900}, {who: 'Ana', short_days: 2, short: 920}],
  expenses_now: 58200, expenses_before: 46100, expense_top: [{category: 'Fuel', amount: 18400}, {category: 'Salaries', amount: 24000}], expense_jumps: [{category: 'Fuel', now: 18400, before: 11200}],
  stock_value: 640000, slow_value: 118000, slow_items: [{name: 'Bird Seed 5kg', on_hand: 80, value: 36000}, {name: 'Aquarium Filter', on_hand: 22, value: 24200}], out_of_stock: 2, below_reorder: 5,
  cost_rises: [{item_name: 'Adult Dog Food 1kg', was: 214, now: 226, pct: 5.6, sell_after: 240}], orders_open: 9, invoices_unpaid: 6};
var ckPct = (a, b) => b > 0 ? Math.round(1000 * (a - b) / b) / 10 : null;
function ckAnalyse(m){
  const F = [], gaps = [], talk = [], days = m.days || 30, mo = 30 / Math.max(1, days);
  const margin = m.revenue_with_cost > 0 ? (m.revenue_with_cost - m.cogs) / m.revenue_with_cost : null, gp = m.revenue_with_cost - m.cogs;
  const tr = ckPct(m.sales_now, m.sales_before);
  // cash shorts
  if(m.cash_short_total > 300){ const top = (m.cash_by_person || [])[0], conc = top && m.cash_short_total > 0 && top.short / m.cash_short_total > 0.6;
    F.push({k: 'cash', w: m.cash_short_total * mo * 12, h: `Cash is going missing: ${peso(m.cash_short_total)} short on ${m.cash_short_days} of ${m.cash_counted_days} counted days`,
      why: conc ? `${peso(top.short)} of it happened on ${esc(top.who)}'s closes (${top.short_days} days). That pattern is rarely random.` : 'It is spread across people, which usually means loose habits (change from the drawer, unrecorded small expenses) more than one person.',
      fix: conc ? `Have ${esc(top.who)} count with a second person for 2 weeks, and record every peso taken out for change or small buys. If the shorts stop, it was process. If they continue only on their shifts, have a private talk.` : 'Count the drawer with two people at close, and record every cash-out (change, fuel, merienda) as an expense the moment it happens.',
      client: `Your cash counts came up short ${m.cash_short_days} times, ${peso(m.cash_short_total)} in total. That is about ${peso(m.cash_short_total * mo * 12)} a year if it keeps going. Count the drawer with two people at closing, and record every cash-out as an expense right away.`}); }
  else if(!m.cash_counted_days) gaps.push('No cash counts recorded. Ask them to close the drawer in Nifti daily; it is the single best leak detector.');
  // below cost
  if((m.below_cost || []).length){ const lost = m.below_cost.reduce((a, x) => a + (+x.lost || 0), 0);
    F.push({k: 'price', w: lost * mo * 12, h: `${m.below_cost.length} item${m.below_cost.length > 1 ? 's are' : ' is'} sold below cost (lost ${peso(lost)} this period)`,
      why: m.below_cost.map(x => `${esc(x.product)}: sells at ${peso(x.price)}, costs ${peso(x.cost)} (${x.qty} sold)`).join('; ') + '.',
      fix: 'Raise these today. At least cost plus 12-15%: ' + m.below_cost.map(x => `${esc(x.product)} → ${peso(Math.ceil(x.cost * 1.15 / 5) * 5)}`).join(', ') + '. If it is a deliberate traffic item, cap it per customer.',
      client: `These sell for less than they cost you: ${m.below_cost.map(x => `${x.product} (${peso(x.price)} vs cost ${peso(x.cost)})`).join(', ')}. Suggested new prices: ${m.below_cost.map(x => `${x.product} ${peso(Math.ceil(x.cost * 1.15 / 5) * 5)}`).join(', ')}.`}); }
  // supplier cost rises not passed on
  const unpassed = (m.cost_rises || []).filter(x => !x.sell_after || x.sell_after - x.now < (x.now * 0.08));
  if(unpassed.length){ F.push({k: 'rise', w: unpassed.reduce((a, x) => a + (x.now - x.was) * 50, 0) * 12, h: `Supplier raised cost on ${unpassed.length} item${unpassed.length > 1 ? 's' : ''}, selling price did not follow`,
      why: unpassed.map(x => `${esc(x.item_name)}: cost ${peso(x.was)} → ${peso(x.now)} (+${x.pct}%), still selling around ${x.sell_after ? peso(x.sell_after) : 'the old price'}`).join('; ') + '.',
      fix: 'Move the selling price the same week the cost moves. Use Prices & profit to announce it to regular customers so it does not feel sudden.',
      client: `Your supplier cost went up on ${unpassed.map(x => `${x.item_name} (+${x.pct}%)`).join(', ')}, but your selling price stayed. Update the price this week and let your regulars know.`}); }
  // thin margins on volume items
  if((m.thin_margin || []).length){ const t = m.thin_margin[0];
    F.push({k: 'thin', w: t.qty * 5 * mo * 12, h: `Best sellers on very thin margin (${esc(t.product)} at ${t.margin_pct}%)`,
      why: `High volume at a thin margin means a lot of work for little profit. ${m.thin_margin.map(x => `${esc(x.product)} ${x.margin_pct}%`).join(', ')}.`,
      fix: `Even ₱5 more on ${esc(t.product)} is ${peso(t.qty * 5 * mo)} a month at current volume. Test a small increase, or push a higher-margin pairing (bundle) at the counter.`,
      client: `${t.product} sells a lot but earns only ${t.margin_pct}% margin. Adding just ₱5 to its price is about ${peso(t.qty * 5 * mo)} more profit a month.`}); }
  // utang
  if(m.utang_total > 1000){ const sh = m.sales_now > 0 ? Math.round(100 * m.utang_total / (m.sales_now * mo)) : null, old = m.utang_over_30, top = (m.utang_top || [])[0];
    F.push({k: 'utang', w: old * 0.25 + m.utang_total * 0.02 * 12, h: `${peso(m.utang_total)} is owed to them by ${m.utang_people} customer${m.utang_people > 1 ? 's' : ''}${old ? `, ${peso(old)} of it over 30 days` : ''}`,
      why: `${sh != null ? `That is ${sh}% of a month of sales sitting with customers. ` : ''}${top ? `Biggest: ${esc(top.customer_name)} ${peso(top.bal)} (${top.days} days).` : ''} Money past 60 days is often never collected.`,
      fix: `${top ? `Call ${esc(top.customer_name)} this week and agree a payment date in Nifti. ` : ''}Set an utang limit per customer, turn on automatic reminders, and no new credit for anyone past 45 days until they pay part.`,
      client: `${peso(m.utang_total)} is still owed to you${old ? `, and ${peso(old)} of it is more than 30 days old` : ''}. Top ones: ${(m.utang_top || []).slice(0, 3).map(x => `${x.customer_name} ${peso(x.bal)} (${x.days} days)`).join(', ')}. Agree a payment date with each this week and turn on automatic reminders.`}); }
  // slow stock
  if(m.slow_value > 2000){ const sh = m.stock_value > 0 ? Math.round(100 * m.slow_value / m.stock_value) : null;
    F.push({k: 'slow', w: m.slow_value * 0.3, h: `${peso(m.slow_value)} of stock did not sell at all in ${days} days${sh != null ? ` (${sh}% of stock value)` : ''}`,
      why: (m.slow_items || []).map(x => `${esc(x.name)}: ${x.on_hand} on hand, ${peso(x.value)}`).join('; ') + '.',
      fix: 'Stop reordering these. Move them with a bundle or a small discount at the counter, or return to supplier if possible. That cash is better spent on items that run out.',
      client: `These did not sell at all this month: ${(m.slow_items || []).slice(0, 3).map(x => `${x.name} (${peso(x.value)})`).join(', ')}. Stop reordering them and clear them with a bundle or small discount.`}); }
  // stock-outs
  if(m.out_of_stock > 0) F.push({k: 'oos', w: m.out_of_stock * 3000, h: `${m.out_of_stock} item${m.out_of_stock > 1 ? 's that sell are' : ' that sells is'} out of stock${m.below_reorder ? `, ${m.below_reorder} more are low` : ''}`,
    why: 'Every day a selling item is out, the customer buys it elsewhere and may not come back.', fix: 'Reorder the out-of-stock sellers now and turn on reorder alerts for the top 20 items.',
    client: `${m.out_of_stock} item${m.out_of_stock > 1 ? 's that customers buy are' : ' customers buy is'} out of stock. Reorder now so you don't lose those sales.`});
  // expense jumps
  if((m.expense_jumps || []).length){ const j = m.expense_jumps[0];
    F.push({k: 'exp', w: (j.now - j.before) * 12, h: `${esc(j.category)} costs jumped ${peso(j.before)} → ${peso(j.now)}`,
      why: m.expense_jumps.map(x => `${esc(x.category)} +${Math.round(100 * (x.now - x.before) / x.before)}%`).join(', ') + ' versus the period before.',
      fix: `Ask what changed with ${esc(j.category).toLowerCase()} (new route, prices, or unrecorded personal use). Set an approval limit for it in Nifti.`,
      client: `${j.category} went from ${peso(j.before)} to ${peso(j.now)}. Check what changed and set an approval limit for it.`}); }
  // concentration
  if(m.top_customer_share > 30) F.push({k: 'conc', w: 0, h: `One customer is ${m.top_customer_share}% of credit sales`, why: 'If they slow down or switch supplier, sales drop hard. It also gives them pricing power.',
    fix: 'Do not panic, but grow two or three more accounts this quarter. Use the order link and online store to bring in smaller regulars.', client: `One customer makes up ${m.top_customer_share}% of your credit sales. Worth growing 2-3 more regular accounts so you're not dependent on one.`});
  if(m.products_no_cost > 0) gaps.push(`${m.products_no_cost} products sold have no cost price, so profit on them is unknown. Ask them to fill costs in Stock.`);
  if(!m.sales_count) gaps.push('No walk-in or delivery sales recorded in this period. The check-up is only as good as what they record.');
  if(!m.expenses_now) gaps.push('No expenses recorded. Profit looks better than it really is.');
  if(tr != null && tr < -10) talk.push(`Sales fell ${Math.abs(tr)}% versus the period before. Ask what happened: lost customer, stock-outs, price change, season?`);
  if(tr != null && tr > 10) talk.push(`Sales grew ${tr}%. Celebrate it, then check utang did not grow faster (growth on credit is not cash).`);
  if(margin != null) talk.push(`Gross margin is ${Math.round(margin * 1000) / 10}%. ${margin < 0.1 ? 'That is thin for a reseller; most healthy shops are at 12-25%.' : margin > 0.3 ? 'Strong. Protect it when suppliers raise costs.' : 'Reasonable. The fixes below can push it up a few points.'}`);
  F.sort((a, b) => b.w - a.w);
  return {F, gaps, talk, margin, gp, tr};
}
function ckClientText(m, A){
  const name = (m.business || {}).name || 'your shop', L = [];
  L.push(`Hi! Here's your profit check-up for ${name}, ${m.from} to ${m.to}.`);
  L.push(`## The numbers\nSales: ${peso(m.sales_now)}${A.tr != null ? ` (${A.tr >= 0 ? 'up' : 'down'} ${Math.abs(A.tr)}% from the period before)` : ''}\n${A.margin != null ? `Gross profit on items with a cost: ${peso(A.gp)} (${Math.round(A.margin * 1000) / 10}% margin)\n` : ''}Expenses: ${peso(m.expenses_now)}\nOwed to you: ${peso(m.utang_total)}`);
  if(A.F.length){ L.push('## Your top 3 fixes for next month\n' + A.F.slice(0, 3).map((f, i) => `${i + 1}. ${f.client}`).join('\n\n')); if(A.F.length > 3) L.push('## Also worth a look\n' + A.F.slice(3).map(f => `• ${f.client}`).join('\n')); }
  else L.push('## Good news\nNo big leaks this month. Keep recording sales, costs and cash counts so we can keep watching.');
  if(A.gaps.length) L.push('## To make next month\'s check-up sharper\n' + A.gaps.map(g => '• ' + g.replace(/Ask them to /, '').replace(/^./, c => c.toUpperCase())).join('\n'));
  L.push('Reply to this email if you want to go through any of it. Salamat!');
  return L.join('\n\n');
}

window.NF125_CKS = CK_SAMPLE; window.nf125CkAnalyse = ckAnalyse; window.nf125CkText = ckClientText; })();
function nf125CkOpen(){
  const real = typeof nf25Real === 'function' ? nf25Real() : !!myBusiness;
  slModal('nf125Ck', `<div class="sl-sheet-h"><b>Your profit check-up</b><button class="sl-x" onclick="slClose('nf125Ck')" aria-label="Close">✕</button></div><div id="nf125CkB" class="nf125-ck"><p class="ld">Reading your last 30 days…</p></div>`);
  const paint = m => { const b = document.getElementById('nf125CkB'); if(!b) return; const A = nf125CkAnalyse(m), P = n => '₱' + Math.round(Number(n) || 0).toLocaleString('en-US');
    const kpi = (l, v, s, c) => `<div class="k ${c || ''}"><small>${l}</small><b>${v}</b><span>${s || ''}</span></div>`;
    b.innerHTML = `<p class="per">${nf125Day(m.from)} to ${nf125Day(m.to)}${real ? '' : ' · sample numbers'}</p>
      <div class="ks">${kpi('Sales', P(m.sales_now), A.tr != null ? `${A.tr >= 0 ? '▲' : '▼'} ${Math.abs(A.tr)}% vs before` : '', A.tr != null && A.tr < 0 ? 'r' : 'g')}${kpi('Gross margin', A.margin != null ? Math.round(A.margin * 1000) / 10 + '%' : '—', A.margin != null ? P(A.gp) + ' profit' : 'add your costs', '')}${kpi('Owed to you', P(m.utang_total), m.utang_over_30 ? P(m.utang_over_30) + ' over 30 days' : '', m.utang_over_30 ? 'r' : '')}${kpi('Cash short', P(m.cash_short_total), (m.cash_short_days || 0) + ' days', m.cash_short_total > 0 ? 'r' : '')}</div>
      ${A.F.length ? `<h4>Your top ${Math.min(3, A.F.length)} fixes</h4><ol class="fx">${A.F.slice(0, 3).map(f => `<li><b>${String(f.h).replace(/ to them/g, ' to you')}</b><p>${nf125E(f.client)}</p>${f.w ? `<em>Worth about ${P(f.w)} a year</em>` : ''}</li>`).join('')}</ol>` : '<h4>No big leaks this month</h4><p>Keep recording sales, costs and cash counts so the next check-up stays sharp.</p>'}
      ${A.F.length > 3 ? `<details class="mr"><summary>Also worth a look (${A.F.length - 3})</summary><ul>${A.F.slice(3).map(f => `<li><b>${String(f.h).replace(/ to them/g, ' to you')}</b><p>${nf125E(f.client)}</p></li>`).join('')}</ul></details>` : ''}
      ${A.gaps.length ? `<div class="gp"><b>Make next month sharper</b><ul>${A.gaps.map(g => `<li>${nf125E(g.replace(/Ask them to /, '').replace(/^./, c => c.toUpperCase()))}</li>`).join('')}</ul></div>` : ''}`; };
  if(!real){ setTimeout(() => paint(JSON.parse(JSON.stringify(NF125_CKS))), 150); return; }
  sb.rpc('my_profit_checkup', {p_days: 30}).then(({data, error}) => { if(error) throw error; paint(data || {}); }).catch(e => { const b = document.getElementById('nf125CkB'); if(b) b.innerHTML = `<p class="ld">${nf125E(e.message || 'Could not read your numbers right now.')}</p>${/Pro/.test(e.message || '') ? `<div class="bt"><button type="button" class="btn btn-primary" onclick="slClose('nf125Ck'); nf26OpenPlans('pro')">See Pro</button></div>` : ''}`; }); }
function nf125CkCard(){ try{ const pg = document.querySelector('#page-money.active'); if(!pg || pg.querySelector('.nf125-ckc')) return; const head = pg.querySelector(':scope > .page-head') || pg.firstElementChild; if(!head) return;
  let locked = false; try{ locked = !hasFeature('profit_checkup') && !!myBusiness; }catch(e){}
  head.insertAdjacentHTML('afterend', `<div class="nf125-ckc"><span class="ic">${nf125Ic('<path d="M3 3v18h18"/><path d="m7 15 4-4 3 3 5-6"/>', 22)}</span><div class="tx"><b>Monthly profit check-up</b><span>What's leaking, who owes, and your top 3 fixes. Worked out from your own numbers.</span></div><button type="button" class="btn btn-primary" onclick="${locked ? "nf26OpenPlans('pro')" : 'nf125CkOpen()'}">${locked ? 'Pro · See plans' : 'See my check-up'}</button></div>`); }catch(e){} }
NF45_AFTER.push(nf125CkCard); (window.NF_TIDY = window.NF_TIDY || []).push(nf125CkCard);
try{ const pro = NF26_PLANS.find(p => p.k === 'pro'); if(pro && !pro.f.some(t => /check-up/i.test(t))) pro.f.splice(1, 0, 'Monthly profit check-up: what leaks and your top 3 fixes'); }catch(e){}
try{ if(typeof PRO_FEATURE_LABELS === 'object') PRO_FEATURE_LABELS.profit_checkup = 'The monthly profit check-up'; }catch(e){}
