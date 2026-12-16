/* ================= Round 126: Profit coach (Pro), Pro alerts, chase ladder, weekly owner summary ================= */
// The coach reads the last 30 days against the 30 before, finds where profit leaks, ranks the fixes by pesos and effort,
// and gives each fix a button that does it (change a price, stop a reorder, remind a customer, set a limit).
const nf126E = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const nf126P = n => (Number(n) < 0 ? '−' : '') + '₱' + Math.round(Math.abs(Number(n) || 0)).toLocaleString('en-US');
const nf126Pc = (n, d) => (n == null || !isFinite(n)) ? '—' : (Math.round(n * Math.pow(10, d == null ? 1 : d)) / Math.pow(10, d == null ? 1 : d)) + '%';
const nf126Ic = (p, s) => `<svg viewBox="0 0 24 24" width="${s || 20}" height="${s || 20}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const nf126J = v => JSON.stringify(v).replace(/"/g, '&quot;');
const NF126I = {
  coach: '<path d="M3 3v18h18"/><path d="m7 15 4-4 3 3 5-6"/>', tag: '<path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8z"/><circle cx="7.5" cy="7.5" r="1.5"/>',
  cash: '<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/>', box: '<path d="M21 8 12 3 3 8v8l9 5 9-5z"/><path d="M3 8l9 5 9-5M12 13v8"/>',
  people: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M22 20a6.5 6.5 0 0 0-4-6"/>', bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.9 1.9 0 0 0 3.4 0"/>',
  bolt: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>', check: '<path d="M20 6 9 17l-5-5"/>', up: '<path d="m18 15-6-6-6 6"/>', down: '<path d="m6 9 6 6 6-6"/>', mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
  copy: '<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/>', gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
  ladder: '<path d="M7 3v18M17 3v18M7 7h10M7 12h10M7 17h10"/>', calendar: '<rect x="3" y="4" width="18" height="17" rx="2"/><path d="M3 9h18M8 2v4M16 2v4"/>', star: '<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1 6.2L12 17.3 6.5 20.2l1-6.2L3 9.6l6.2-.9z"/>'
};
const NF126 = {data: null, loading: false, err: null, days: 30, tab: 'plan', acts: {}, open: {}, teaser: null};
function nf126Real(){ try{ return !!myBusiness; }catch(e){ return false; } }
function nf126Pro(){ try{ return hasFeature('profit_checkup'); }catch(e){ return true; } }
function nf126Admin(){ try{ return getEffectiveRoles().some(r => ['Owner', 'General Manager'].includes(r)); }catch(e){ return true; } }
function nf126R5(x){ x = Number(x) || 0; return x >= 50 ? Math.ceil(x / 5) * 5 : Math.ceil(x); }

/* ---------- demo shop: a pet supplies seller, numbers that hang together ---------- */
function nf126Demo(days){
  days = days || 30; const F = days / 30, tw = {'Adult Dog Food 1kg': 0.93, 'Cat Litter 10L': 1.1, 'Dog Food Sack 20kg': 1.07, 'Puppy Milk 400g': 0.95, 'Chew Toys (assorted)': 1.12};
  const P = (product, qty, price, cost, qp, pp, cp, x) => { const f = F === 1 ? 1 : F * (tw[product] || 1); qty = Math.round(qty * f); qp = Math.round(qp * f);
    if(x && x.rev > 0) x = Object.assign({}, x, {rev: Math.round(x.rev * f)});
    return Object.assign({product, qty, rev: Math.round(qty * price), cogs: Math.round(qty * cost), qty_prev: qp, rev_prev: Math.round(qp * pp), cogs_prev: Math.round(qp * cp),
    min_price: price, max_price: price, cost, list_price: price, on_hand: 60, rop: 10, reorder_on: true, buyers: 12}, x || {}); };
  const products = [
    P('Adult Dog Food 1kg', 610, 240, 226, 540, 240, 214, {min_price: 225, max_price: 245, rev: 145200, on_hand: 120, rop: 80, buyers: 41}),
    P('Dog Food Sack 20kg', 31, 3650, 3130, 38, 3650, 3130, {on_hand: 5, rop: 4, buyers: 9}),
    P('Cat Food 1.2kg', 240, 185, 150, 232, 185, 150, {on_hand: 90, rop: 40, buyers: 33}),
    P('Puppy Milk 400g', 95, 360, 252, 88, 360, 252, {on_hand: 40, rop: 15, buyers: 21}),
    P('Cat Litter 10L', 64, 430, 455, 50, 430, 425, {on_hand: 30, rop: 12, buyers: 18}),
    P('Flea & Tick Drops', 45, 390, 255, 41, 390, 255, {on_hand: 26, rop: 10, buyers: 17}),
    P('Vitamins 60 tabs', 22, 520, 330, 25, 520, 330, {on_hand: 18, rop: 6, buyers: 11}),
    P('Chew Toys (assorted)', 70, 120, 60, 64, 120, 60, {on_hand: 85, rop: 20, buyers: 25}),
    P('Dog Shampoo 500ml', 40, 170, 176, 36, 170, 176, {on_hand: 22, rop: 8, buyers: 14}),
    P('Leash & Collar Set', 12, 280, 190, 14, 280, 190, {on_hand: 30, rop: 6, buyers: 9}),
    P('Bird Seed 5kg', 0, 520, 450, 2, 520, 450, {rev: 0, cogs: 0, on_hand: 80, rop: 5, buyers: 0}),
    P('Aquarium Filter', 0, 1290, 1100, 1, 1290, 1100, {rev: 0, cogs: 0, on_hand: 22, rop: 4, buyers: 0})
  ];
  const sum = (k) => products.reduce((a, p) => a + (Number(p[k]) || 0), 0);
  const d = (n) => { const x = new Date(APP_TODAY + 'T00:00:00'); x.setDate(x.getDate() + n); return x.toLocaleDateString('en-CA'); };
  const S = v => Math.round(v * F);
  return {business: {name: 'Dela Cruz Pet Supplies', type: 'supplier'}, from: d(-days), to: APP_TODAY, days, demo: true, period: APP_TODAY.slice(0, 7),
    sales_all_now: sum('rev'), sales_all_before: sum('rev_prev'), sales_now: sum('rev'), sales_before: sum('rev_prev'), sales_count: S(318), selling_days: S(26),
    rev_costed_now: sum('rev'), cogs_all_now: sum('cogs'), rev_costed_before: sum('rev_prev'), cogs_all_before: sum('cogs_prev'), products_no_cost: 2,
    products, order_sales_now: 214000,
    customers: [{name: 'Bayview Animal Hospital', rev: S(98400), gp: S(5900), rev_costed: S(98400)}, {name: 'Riverside Pet Shop', rev: S(64800), gp: S(8600), rev_costed: S(64800)},
      {name: 'Corazon Pet Grooming', rev: S(41900), gp: S(6900), rev_costed: S(41900)}, {name: 'Happy Paws Vet Clinic', rev: S(30100), gp: S(6200), rev_costed: S(30100)}, {name: 'Lucky Pets Marikina', rev: S(18600), gp: S(2700), rev_costed: S(18600)}],
    utang_total: 186400, utang_people: 14, utang_over_30: 97200, po_owed: 0, po_owed_over_30: 0,
    utang_top: [{customer_name: 'Bayview Animal Hospital', bal: 61200, days: 48}, {customer_name: 'Corazon Pet Grooming', bal: 38800, days: 35}, {customer_name: 'Riverside Pet Shop', bal: 21000, days: 12}],
    top_customer_share: 38.6,
    cash_short_total: S(5820), cash_over_total: S(300), cash_short_days: S(7), cash_counted_days: S(22), cash_by_person: [{who: 'Rico', short_days: S(5), short: S(4900)}, {who: 'Ana', short_days: S(2), short: S(920)}],
    opex_now: S(46000), opex_before: S(39800), expenses_now: S(46000), expenses_before: S(39800),
    opex_top: [{category: 'Salaries', amount: 18000}, {category: 'Fuel', amount: 12400}, {category: 'Rent', amount: 10000}, {category: 'Electricity', amount: 4200}, {category: 'Other', amount: 1400}],
    expense_jumps: [{category: 'Fuel', now: 12400, before: 7100}],
    stock_value: 640000, slow_value: 60200, slow_items: [{name: 'Bird Seed 5kg', on_hand: 80, value: 36000}, {name: 'Aquarium Filter', on_hand: 22, value: 24200}], out_of_stock: 0, below_reorder: 2,
    cost_rises: [{item_name: 'Adult Dog Food 1kg', was: 214, now: 226, pct: 5.6, sell_after: 240}, {item_name: 'Cat Litter 10L', was: 425, now: 455, pct: 7.1, sell_after: 430}],
    weekday: [{dow: 1, sales: S(71200), days: S(4)}, {dow: 2, sales: S(38900), days: S(4)}, {dow: 3, sales: S(60400), days: S(4)}, {dow: 4, sales: S(58800), days: S(4)}, {dow: 5, sales: S(79600), days: S(4)}, {dow: 6, sales: S(83300), days: S(4)}, {dow: 7, sales: S(21470), days: S(2)}],
    settings: {cash_alert: 100, margin_target: 15, margin_alerts: true, weekly_owner: true},
    ops: {days, kind: 'distributor', sales: S(412020), sales_prev: S(413440), tickets: S(310), orders: S(46), open_days: S(26), labor: S(18000), labor_prev: S(18000), labor_days: S(52), labor_days_prev: S(52), labor_extra: S(900), headcount: 2,
      staff: [{name: 'Liza Santos', days: S(26), cost: S(9000), extra: S(400), roles: ['Cashier'], tickets: S(240)}, {name: 'Rico Reyes', days: S(26), cost: S(9000), extra: S(500), roles: ['Driver', 'Stock'], tickets: S(70)}],
      weekday: [{dow: 1, sales: S(71200), days: S(4)}, {dow: 2, sales: S(38900), days: S(4)}, {dow: 3, sales: S(60400), days: S(4)}, {dow: 4, sales: S(58800), days: S(4)}, {dow: 5, sales: S(79600), days: S(4)}, {dow: 6, sales: S(70100), days: S(4)}, {dow: 7, sales: S(33020), days: S(2)}],
      drivers: [{name: 'Rico Reyes', runs: S(12), stops: S(46), done: S(45)}],
      expenses: [{category: 'Salaries', now: S(18000), prev: S(18000)}, {category: 'Fuel & transport', now: S(12400), prev: S(7100)}, {category: 'Rent', now: S(10000), prev: S(10000)}, {category: 'Electricity', now: S(4200), prev: S(3900)}]},
    previous: {period: d(-30).slice(0, 7), sales: 413440, gp: 67173, margin: 16.2, opex: 39800, owed: 162000, stock: 610000, slow: 51000, cash_short: 2100},
    actions: {}, prev_actions: [{key: 'oos', status: 'done', title: 'Reordered the dog food sacks before they ran out', worth: 4200}, {key: 'collect', status: 'later', title: 'Collect from the 3 oldest accounts', worth: 3100}]};
}

// Operations and manpower: is the team sized and scheduled for the work? Benchmarks are rules of thumb per kind of shop.
// Never "cut people" first: move day-offs to slow days, combine delivery runs, cross-train, and only then look at headcount.
const NF126_LABOR = {sarisari: [3, 8, 'sari-sari stores'], hardware: [5, 9, 'hardware and construction supply shops'], distributor: [4, 8, 'distributors and wholesalers'], food: [25, 35, 'carinderias and restaurants'], retail: [8, 14, 'retail shops']};
function nf126Ops(o, X){
  const out = {moves: [], card: null}; if(!o) return out;
  const {K, mo, tgt} = X, days = Number(o.days) || K.days, sales = Number(o.sales) || K.sales, kind = NF126_LABOR[o.kind] ? o.kind : (o.orders > o.tickets ? 'distributor' : 'retail');
  const band = NF126_LABOR[kind], labor = Number(o.labor) > 0 ? Number(o.labor) : Number(o.labor_from_expenses) || 0, ldays = Number(o.labor_days) || 0;
  const rate = ldays > 0 ? labor / ldays : null, openDays = Number(o.open_days) || Math.round(days * 6 / 7), onDuty = ldays > 0 && openDays > 0 ? ldays / openDays : null;
  const pct = sales > 0 && labor > 0 ? labor / sales * 100 : null, spl = ldays > 0 ? sales / ldays : null;
  const splPrev = Number(o.labor_days_prev) > 0 ? Number(o.sales_prev) / Number(o.labor_days_prev) : null;
  const ex = n => { const e = (o.expenses || []).filter(x => n.test(x.category)); return e.reduce((a, x) => a + (Number(x.now) || 0), 0); };
  const deliv = ex(/fuel|transport|deliver|shipping/i), dsum = (o.drivers || []).reduce((a, d) => ({runs: a.runs + (Number(d.runs) || 0), stops: a.stops + (Number(d.stops) || 0)}), {runs: 0, stops: 0});
  const mk = x => out.moves.push(Object.assign({worth: 0, cash: 0, conf: 'Medium', effort: 'This week', acts: [], type: 'Team'}, x));
  const P = nf126P, Pc = nf126Pc;
  out.card = {kind, band, labor, pct, spl, splPrev, rate, onDuty, headcount: Number(o.headcount) || (o.staff || []).length, staff: o.staff || [], drivers: o.drivers || [], deliv, dsum, weekday: o.weekday || [], days};
  // 1. Wages against the band for this kind of shop, and WHY they are high: sales fell, or paid days grew
  if(pct != null && pct > band[1] + 1 && labor > 3000){
    const fellSales = splPrev && spl < splPrev * 0.88, extra = (pct - band[1]) / 100 * sales;
    mk({key: 'labor', title: `Wages are ${Pc(pct, 0)} of sales. Shops like yours run ${band[0]}–${band[1]}%`, short: fellSales ? `Sales per paid day fell from ${P(splPrev)} to ${P(spl)}. The team stayed the same size.` : `You pay for more staff days than your sales need.`,
      why: `You paid ${P(labor)} in wages over ${days} days for ${Math.round(ldays)} paid days, about ${onDuty ? onDuty.toFixed(1) : '?'} people a day. Each paid day brings in ${P(spl)} of sales. For ${band[2]}, wages usually stay at ${band[0]}–${band[1]}% of sales. ${fellSales ? 'The work did not grow; sales per person dropped.' : 'More paid days than your sales need.'}`,
      how: `First move day-offs to your slowest day, so everyone works your busy days. Teach one person to cover counter and stock together on slow days. Hold any new hire until each paid day brings in at least ${P(nf126R5(labor / ldays / (band[1] / 100)))}. Look at headcount last, and only if the first three don't close the gap.`,
      kpi: `Wages back under ${band[1]}% of sales, or each paid day bringing in ${P(nf126R5(labor / ldays / (band[1] / 100)))}.`, worth: extra * mo * 0.35, conf: 'Medium', effort: 'This month', ops: 'labor',
      acts: [{l: 'See the team numbers', f: `nf131Do('labor')`, p: 1}]}); }
  // 2. A slow weekday staffed like a busy one: put the day-offs there
  const w = (o.weekday || []).filter(x => Number(x.days) > 0).map(x => ({dow: x.dow, avg: Number(x.sales) / Number(x.days), days: Number(x.days)}));
  if(w.length >= 5 && onDuty && onDuty >= 1.8 && rate){
    const avg = w.reduce((a, x) => a + x.avg, 0) / w.length, lo = w.slice().sort((a, b) => a.avg - b.avg)[0], hi = w.slice().sort((a, b) => b.avg - a.avg)[0];
    const DOW = ['', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
    if(lo.avg < avg * 0.72){ const save = rate * lo.days * mo;
      mk({key: 'shift', title: `Schedule day-offs on ${DOW[lo.dow]}s, your slowest day`, short: `${DOW[lo.dow]} sells ${Pc((1 - lo.avg / avg) * 100, 0)} less than an average day, with the same team on.`, effort: '10 minutes', conf: 'High',
        why: `${DOW[lo.dow]}s average ${P(lo.avg)} in sales; ${DOW[hi.dow]}s average ${P(hi.avg)}. About ${onDuty.toFixed(1)} people work every day either way, so a paid day on ${DOW[lo.dow]} earns about half what it earns on ${DOW[hi.dow]}.`,
        how: `Move each person's weekly day-off to ${DOW[lo.dow]}, so everyone is on for ${DOW[hi.dow]}. Nobody loses pay if they are monthly. If you pay by the day, one fewer person on ${DOW[lo.dow]} saves about ${P(rate)} a week. Check after 2 weeks that ${DOW[lo.dow]} customers still get served fast.`,
        kpi: `Sales per paid day on ${DOW[lo.dow]} up to at least ${P(nf126R5(lo.avg / Math.max(1, onDuty - 1)))}.`, worth: save, ops: 'shift', dow: lo.dow,
        acts: [{l: 'See the week', f: `nf131Do('shift')`, p: 1}]}); } }
  // 3. Delivery runs that go out half-empty
  if(dsum.runs >= 6 && dsum.stops > 0){
    const spr = dsum.stops / dsum.runs, perRun = (deliv + (rate || 0) * dsum.runs) / dsum.runs, perStop = perRun / spr;
    const ord = Number(o.orders) || 0, gpOrder = ord > 0 && K.margin ? sales / ord * K.margin : null, target = Math.max(6, Math.ceil(spr * 1.6)), runsAfter = Math.ceil(dsum.stops / target), saved = Math.max(0, dsum.runs - runsAfter);
    const best = (o.drivers || []).filter(d => Number(d.runs) >= 3).map(d => ({n: d.name, s: Number(d.stops) / Number(d.runs)})).sort((a, b) => b.s - a.s);
    if(spr < 6 && saved >= 2) mk({key: 'runs', title: `Combine delivery runs: ${dsum.runs} trips carried only ${dsum.stops} stops`, short: `About ${spr.toFixed(1)} stops a trip. Each trip costs about ${P(perRun)} in fuel and driver time.`, effort: 'This week', conf: 'High',
      why: `Over ${days} days your drivers made ${dsum.runs} trips and ${dsum.stops} stops, ${spr.toFixed(1)} stops a trip. Fuel and delivery costs were ${P(deliv)}, about ${P(perRun)} a trip with the driver's day, or ${P(perStop)} a stop${gpOrder ? `, against about ${P(gpOrder)} you earn on an average order` : ''}.${best.length > 1 && best[0].s > best[best.length - 1].s * 1.5 ? ` ${best[0].n} averages ${best[0].s.toFixed(1)} stops a trip and ${best[best.length - 1].n} ${best[best.length - 1].s.toFixed(1)}.` : ''}`,
      how: `Pick 2 or 3 fixed delivery days per area and tell buyers the cut-off. Hold orders until a trip has ${target} stops, unless it's urgent and they pay a rush fee. Plan stops in order on Shipping routes. That's about ${runsAfter} trips instead of ${dsum.runs}.`,
      kpi: `At least ${target} stops a trip; trips down to about ${runsAfter} a month.`, worth: saved * perRun * mo, ops: 'runs',
      acts: [{l: 'See the trips', f: `nf131Do('runs')`, p: 1}]}); }
  // 4. Paying a lot of extra and overtime: a schedule problem, not a people problem
  const xtra = Number(o.labor_extra) || 0;
  if(labor > 0 && xtra / labor > 0.12 && xtra > 1500) mk({key: 'extra', title: `${Pc(xtra / labor * 100, 0)} of wages went to extra and overtime pay`, short: `${P(xtra)} in extra pay. Usually that means the schedule, not the team size.`, effort: '1 hour',
    why: `Of ${P(labor)} in wages, ${P(xtra)} was extra pay on top of the normal rate. Regular overtime costs more than the same hours on a normal shift.`,
    how: `Look at which days the extra hours happen. If it's always the same days (stock arrival, month-end), start a shift later or bring in a part-timer for those days only.`,
    kpi: `Extra pay under 8% of wages.`, worth: (xtra - labor * 0.08) * mo * 0.6, ops: 'extra', acts: [{l: 'See the team numbers', f: `nf131Do('extra')`, p: 1}]});
  return out;
}

/* ---------- the analysis ---------- */
function nf126Build(m){
  const days = Number(m.days) || 30, mo = 30 / Math.max(1, days), S = m.settings || {}, tgt = Math.max(5, Number(S.margin_target) || 15) / 100;
  const sales = Number(m.sales_all_now != null ? m.sales_all_now : m.sales_now) || 0, salesPrev = Number(m.sales_all_before != null ? m.sales_all_before : m.sales_before) || 0;
  const revC = Number(m.rev_costed_now != null ? m.rev_costed_now : m.revenue_with_cost) || 0, cogsC = Number(m.cogs_all_now != null ? m.cogs_all_now : m.cogs) || 0;
  const margin = revC > 0 ? (revC - cogsC) / revC : null, cover = sales > 0 ? revC / sales : 0;
  const revCp = Number(m.rev_costed_before) || 0, cogsCp = Number(m.cogs_all_before) || 0;
  const marginPrev = revCp > 0 ? (revCp - cogsCp) / revCp : (m.previous && m.previous.margin != null ? m.previous.margin / 100 : null);
  const gp = margin != null ? sales * margin : null, gpPrev = marginPrev != null ? salesPrev * marginPrev : null;
  const opex = Number(m.opex_now != null ? m.opex_now : m.expenses_now) || 0, opexPrev = Number(m.opex_before != null ? m.opex_before : m.expenses_before) || 0;
  const profit = gp != null ? gp - opex : null, profitPrev = gpPrev != null ? gpPrev - opexPrev : null;
  const owed = (Number(m.utang_total) || 0) + (Number(m.po_owed) || 0), over30 = (Number(m.utang_over_30) || 0) + (Number(m.po_owed_over_30) || 0);
  const perDay = sales / days, dso = perDay > 0 ? owed / perDay : null, stock = Number(m.stock_value) || 0;
  const cogsDay = gp != null ? (sales - gp) / days : null, dio = cogsDay > 0 ? stock / cogsDay : null;
  const breakeven = margin > 0 ? opex / margin : null;
  const chg = (a, b) => b > 0 ? (a - b) / b * 100 : null;
  const K = {days, mo, sales, salesPrev, salesChg: chg(sales, salesPrev), margin, marginPrev, gp, gpPrev, opex, opexPrev, opexChg: chg(opex, opexPrev), profit, profitPrev, cover,
    owed, over30, dso, dio, stock, breakeven, perDay, tgt, cashTied: owed + stock,
    keep: sales > 0 && profit != null ? profit / sales * 100 : null, goods: margin != null ? (1 - margin) * 100 : null, run: sales > 0 ? opex / sales * 100 : null,
    keepPrev: salesPrev > 0 && profitPrev != null ? profitPrev / salesPrev * 100 : null};

  // products with both periods
  const P = (m.products || []).map(p => { const qty = Number(p.qty) || 0, rev = Number(p.rev) || 0, cogs = p.cogs != null ? Number(p.cogs) : null;
    const qp = Number(p.qty_prev) || 0, rp = Number(p.rev_prev) || 0, cp = p.cogs_prev != null ? Number(p.cogs_prev) : null;
    const cost = qty > 0 && cogs != null ? cogs / qty : (p.cost != null ? Number(p.cost) : null), price = qty > 0 ? rev / qty : (Number(p.list_price) || 0);
    return {name: p.product, id: p.item_id || null, qty, rev, cogs, qp, rp, cp, cost, price, pricePrev: qp > 0 ? rp / qp : null, costPrev: qp > 0 && cp != null ? cp / qp : null,
      gp: cogs != null ? rev - cogs : null, mg: cogs != null && rev > 0 ? (rev - cogs) / rev : null, unit: cost != null ? price - cost : null,
      minP: p.min_price != null ? Number(p.min_price) : null, maxP: p.max_price != null ? Number(p.max_price) : null, onHand: p.on_hand != null ? Number(p.on_hand) : null,
      rop: p.rop != null ? Number(p.rop) : null, reorder: p.reorder_on !== false, buyers: Number(p.buyers) || 0, list: p.list_price != null ? Number(p.list_price) : null}; });
  const byName = n => P.find(p => String(p.name).toLowerCase() === String(n || '').toLowerCase());

  // where profit moved: volume, mix, price, cost (revenue-weighted, so sacks and kilos compare fairly)
  let B = null; { const both = P.filter(p => p.cogs != null && p.cp != null && p.qty > 0 && p.qp > 0);
    const GP0 = P.filter(p => p.cp != null).reduce((a, p) => a + (p.rp - p.cp), 0), GP1 = P.filter(p => p.cogs != null).reduce((a, p) => a + (p.rev - p.cogs), 0);
    const R0 = P.filter(p => p.cp != null).reduce((a, p) => a + p.rp, 0);
    if(both.length >= 2 && R0 > 0){ const m0 = GP0 / R0; const r1old = both.reduce((a, p) => a + p.qty * p.pricePrev, 0), r0both = both.reduce((a, p) => a + p.rp, 0);
      const volume = (r1old - r0both) * m0, mix = both.reduce((a, p) => a + p.qty * p.pricePrev * ((p.pricePrev - p.costPrev) / p.pricePrev), 0) - r1old * m0;
      const price = both.reduce((a, p) => a + p.qty * (p.price - p.pricePrev), 0), cost = -both.reduce((a, p) => a + p.qty * (p.cost - p.costPrev), 0);
      const other = GP1 - GP0 - volume - mix - price - cost;
      const items = {vol: [], mix: [], price: [], cost: [], other: []};
      both.forEach(p => { const mi = (p.pricePrev - p.costPrev) / p.pricePrev;
        items.vol.push({name: p.name, v: (p.qty * p.pricePrev - p.rp) * m0, a: p.qp, b: p.qty});
        items.mix.push({name: p.name, v: p.qty * p.pricePrev * (mi - m0), mg: mi, s0: r0both ? p.rp / r0both : 0, s1: r1old ? p.qty * p.pricePrev / r1old : 0});
        items.price.push({name: p.name, v: p.qty * (p.price - p.pricePrev), a: p.pricePrev, b: p.price});
        items.cost.push({name: p.name, v: -p.qty * (p.cost - p.costPrev), a: p.costPrev, b: p.cost, price: p.price, pp: p.pricePrev}); });
      P.filter(p => both.indexOf(p) < 0).forEach(p => { const v = (p.cogs != null ? p.rev - p.cogs : 0) - (p.cp != null ? p.rp - p.cp : 0); if(Math.abs(v) >= 1) items.other.push({name: p.name, v, st: p.qty > 0 && !(p.qp > 0) ? 'new' : !(p.qty > 0) && p.qp > 0 ? 'stopped' : 'other'}); });
      B = {GP0, GP1, items, parts: [['Sold more or less', volume], ['Mix of items', mix], ['Your prices', price], ['Supplier costs', cost], ['New or stopped items', other]].filter(x => Math.abs(x[1]) >= 1)}; } }

  // product mix: revenue share (popularity) against margin (profitability)
  const PC = P.filter(p => p.mg != null && p.rev > 0), revAll = PC.reduce((a, p) => a + p.rev, 0), gpAll = PC.reduce((a, p) => a + p.gp, 0);
  const avgM = revAll > 0 ? gpAll / revAll : 0, thr = PC.length ? 0.7 / PC.length : 0;
  PC.forEach(p => { p.share = p.rev / revAll; p.q = p.share >= thr ? (p.mg >= avgM ? 'star' : 'puller') : (p.mg >= avgM ? 'earner' : 'sitter'); });
  const Q = {star: PC.filter(p => p.q === 'star'), puller: PC.filter(p => p.q === 'puller'), earner: PC.filter(p => p.q === 'earner'), sitter: PC.filter(p => p.q === 'sitter'),
    dead: (m.slow_items || []).map(x => ({name: x.name, value: Number(x.value) || 0, onHand: Number(x.on_hand) || 0, p: byName(x.name)})), avgM};
  PC.sort((a, b) => b.rev - a.rev);

  // ---- the moves ----
  const M = [], gaps = [];
  const mk = o => M.push(Object.assign({worth: 0, cash: 0, conf: 'High', effort: '5 minutes', acts: []}, o));
  const rank = p => PC.indexOf(p) + 1;
  // A. sold below cost
  const below = PC.filter(p => p.cost != null && p.price < p.cost - 0.5 && p.qty > 0);
  if(below.length){ const rows = below.map(p => { const np = nf126R5(p.cost / (1 - tgt)); return {name: p.name, cost: p.cost, price: p.price, qty: p.qty, sug: np, lost: p.qty * (p.cost - p.price)}; });
    const lost = rows.reduce((a, r) => a + r.lost, 0), worth = rows.reduce((a, r) => a + r.qty * mo * (0.85 * (r.sug - r.cost) - (r.price - r.cost)), 0), r0 = rows[0];
    mk({key: 'below', type: 'Price', short: rows.length === 1 ? `Every one you sell costs you ${nf126P(r0.cost - r0.price)}. You lost ${nf126P(lost)} on them.` : `You lose money every time these sell: ${nf126P(lost)} so far.`, title: rows.length === 1 ? `Stop losing money on ${r0.name}: sell it at ${nf126P(r0.sug)}` : `${rows.length} items sell below what they cost you. Reprice them today`,
      why: rows.length === 1 ? `Each one costs you ${nf126P(r0.cost)} but sells for about ${nf126P(r0.price)}. You sold ${r0.qty}, so you paid ${nf126P(r0.lost)} out of pocket to make those sales, before rent and wages.`
        : `You paid ${nf126P(lost)} out of pocket to make these sales: ${rows.map(r => `${r.name} (${nf126P(r.price)} vs cost ${nf126P(r.cost)})`).join(', ')}.`,
      how: `Price each at cost plus ${Math.round(tgt * 100)}% margin. The pesos shown already assume 15% fewer sales after the change. If an item is a deliberate crowd-puller, keep it cheap but limit it to one per customer.`,
      kpi: `Every item earns at least ${Math.round(tgt * 100)}% over its cost.`, worth, prices: rows, viz: 'prices',
      acts: [{l: 'Set the new prices', f: `nf126PriceOpen('below')`, p: 1}]}); }
  // B. supplier cost went up, selling price stayed
  const rises = (m.cost_rises || []).filter(x => Number(x.now) > Number(x.was) && (!x.sell_after || Number(x.sell_after) - Number(x.now) < Number(x.now) * tgt))
    .filter(x => !below.some(b => String(b.name).toLowerCase() === String(x.item_name).toLowerCase()));
  if(rises.length){ const rows = rises.map(x => { const p = byName(x.item_name), sell = Number(x.sell_after) || (p ? p.price : 0), was = Number(x.was), now = Number(x.now), q = p ? p.qty : 30;
      const mOld = sell > 0 ? (sell - was) / sell : null, mNew = sell > 0 ? (sell - now) / sell : null, pass = nf126R5(sell + (now - was)), keepPct = mOld != null && mOld < 0.95 ? nf126R5(now / (1 - mOld)) : pass;
      return {name: x.item_name, cost: now, was, price: sell, qty: q, sug: pass, keep: keepPct, mOld, mNew, pct: Number(x.pct) || Math.round((now - was) / was * 1000) / 10}; });
    const r0 = rows[0], worth = rows.reduce((a, r) => a + r.qty * mo * (r.cost - r.was) * 0.95, 0);
    mk({key: 'rise', type: 'Price', effort: '10 minutes', short: `Your supplier went up ${rows.map(r => r.pct + '%').join(' and ')}. Your price stayed the same.`, title: rows.length === 1 ? `Pass on the supplier increase on ${r0.name}` : `Pass on supplier increases on ${rows.length} items`,
      why: rows.map(r => `${r.name}: cost ${nf126P(r.was)} → ${nf126P(r.cost)} (+${r.pct}%), still selling at ${nf126P(r.price)}. Margin fell from ${nf126Pc(r.mOld * 100)} to ${nf126Pc(r.mNew * 100)}.`).join(' '),
      how: `Raise by the same peso amount your supplier did (${rows.map(r => `${r.name} → ${nf126P(r.sug)}`).join(', ')}). Customers accept a supplier-driven increase best when you tell them a week ahead and say why.`,
      kpi: 'Your margin on these items is back where it was.', worth, prices: rows, viz: 'prices', script: `Starting next week, ${rows.map(r => `${r.name} will be ${nf126P(r.sug)}`).join(', ')}. Our supplier raised their price, and we kept our increase to the same amount. Salamat!`,
      acts: [{l: 'Set the new prices', f: `nf126PriceOpen('rise')`, p: 1}, {l: 'Copy the message for customers', f: `nf126Copy('rise')`}]}); }
  // C. crowd pullers on a thin margin: a small, safe price test
  const pull = Q.puller.filter(p => p.mg < Math.max(tgt, avgM) && p.qty >= 10 && !below.includes(p) && !rises.some(x => String(x.item_name).toLowerCase() === String(p.name).toLowerCase()));
  if(pull.length){ const p = pull[0], step = p.price < 100 ? 2 : p.price < 300 ? 5 : p.price < 1000 ? 10 : nf126R5(p.price * 0.015), np = p.price + step, be = step / (p.unit + step);
    const worth = p.qty * mo * (0.95 * (p.unit + step) - p.unit);
    mk({key: 'test', type: 'Price', conf: 'Medium', short: `Your number ${rank(p)} seller earns only ${nf126Pc(p.mg * 100, 0)}. A tiny price step adds up fast.`, title: `Test ${nf126P(np)} on ${p.name} for 2 weeks`,
      why: `It's your number ${rank(p)} seller (${nf126Pc(p.share * 100, 0)} of sales) but earns only ${nf126Pc(p.mg * 100)}, about ${nf126P(p.unit)} a piece. ${nf126P(step)} more is a ${nf126Pc(step / p.price * 100)} change that most buyers don't notice on an item they buy every week.`,
      how: `Change only this item, for two weeks, and watch how many you sell. You can sell up to ${Math.round(be * 100)}% fewer and still earn the same, so the risk is small. Keep the old price for anyone buying 10 or more if they push back.`,
      kpi: `After 2 weeks you still sell at least ${100 - Math.round(be * 50)}% as many.`, worth, big: [`${Math.round(be * 100)}%`, `fewer sales before this costs you anything`], prices: [{name: p.name, cost: p.cost, price: p.price, qty: p.qty, sug: np}],
      acts: [{l: `Try ${nf126P(np)}`, f: `nf126PriceOpen('test')`, p: 1}]}); }
  // D. one item sold at many different prices: discounts that leak
  const leak = PC.filter(p => p.minP != null && p.maxP != null && p.minP < p.maxP * 0.97 && p.qty >= 10).map(p => ({p, amt: p.qty * (p.maxP - p.price)})).filter(x => x.amt * mo > 400).sort((a, b) => b.amt - a.amt);
  if(leak.length){ const x = leak[0], p = x.p;
    mk({key: 'leak', type: 'Price', conf: 'Medium', effort: '1 hour', short: `It sold anywhere from ${nf126P(p.minP)} to ${nf126P(p.maxP)}. Small discounts are adding up.`, title: `Hold one price on ${p.name}: discounts cost you ${nf126P(x.amt * mo)} a month`,
      why: `It sold anywhere from ${nf126P(p.minP)} to ${nf126P(p.maxP)}, ${nf126P(p.price)} on average. Had every sale been at ${nf126P(p.maxP)}, you'd have ${nf126P(x.amt)} more, all of it profit.`,
      how: `Pick one price. Give a discount only for volume (for example ${nf126P(nf126R5(p.maxP * 0.98))} each for 10 or more), and only you approve anything lower. Staff discounts to close a sale are the most common leak in a busy shop.`,
      kpi: `${p.name} sells within ₱5 of one price.`, worth: x.amt * mo * 0.6, prices: [{name: p.name, cost: p.cost, price: p.price, qty: p.qty, sug: p.maxP}],
      acts: [{l: `Set ${nf126P(p.maxP)} as the price`, f: `nf126PriceOpen('leak')`, p: 1}]}); }
  // E. getting paid
  const target = 21;
  if(owed > 1000 && dso != null && (dso > target || over30 > owed * 0.25)){ const free = dso > target ? (dso - target) * perDay : over30 * 0.5, tops = (m.utang_top || []).concat(m.po_owed_top || []).sort((a, b) => b.bal - a.bal).slice(0, 3);
    mk({key: 'collect', type: 'Collect', effort: 'This week', short: over30 > 0 ? `${nf126P(over30)} has been with customers for more than a month.` : `Customers take ${Math.round(dso)} days to pay you.`, title: over30 > 0 ? `Collect the ${nf126P(over30)} that is more than 30 days late` : `Get paid faster: ${Math.round(dso)} days is too long`,
      why: `Customers owe you ${nf126P(owed)}, the same as ${Math.round(dso)} days of sales. ${tops[0] ? `${tops[0].customer_name} alone owes ${nf126P(tops[0].bal)}${tops[0].days ? ` (${tops[0].days} days)` : ''}. ` : ''}Money past 60 days often never comes back, and while it's out you pay for stock with your own cash.`,
      how: `Call the top 3 this week and agree a date for each. From now on, no new utang for anyone past 45 days until they pay part. ${dso > target ? `Getting to ${target} days frees ${nf126P(free)} in cash` : `Collecting half of the late money frees ${nf126P(free)} in cash`} for stock that sells.`,
      kpi: dso > target ? `Days to get paid: ${Math.round(dso)} → ${target}.` : `Money over 30 days late: ${nf126P(over30)} → under ${nf126P(over30 / 2)}.`, worth: over30 * 0.04 + owed * 0.01, cash: free, tops, viz: 'owed',
      acts: [{l: 'Chase the top 3', f: `nf126Chase()`, p: 1}, {l: 'Set utang limits', f: `nf126Limits()`}]}); }
  // F. a big customer who earns little and pays late
  const shopM = avgM; (m.customers || []).forEach(c => { const share = sales > 0 ? c.rev / sales : 0, cm = c.rev_costed > 0 && c.gp != null ? c.gp / c.rev_costed : null;
    const debt = (m.utang_top || []).concat(m.po_owed_top || []).find(u => String(u.customer_name).toLowerCase() === String(c.name).toLowerCase());
    if(M.some(x => x.key === 'cust') || share < 0.1 || cm == null || cm >= shopM * 0.65 || !debt || (debt.days || 0) < 30) return;
    const up = Math.max(2, Math.round((shopM - cm) * 100 / 2));
    mk({key: 'cust', type: 'Customers', conf: 'Medium', effort: '1 hour', short: `A big buyer who earns you little and pays slowly.`, title: `Re-price or re-term ${c.name}`,
      why: `${c.name} is ${nf126Pc(share * 100, 0)} of your sales, but you earn only ${nf126Pc(cm * 100)} on what they buy (your shop average is ${nf126Pc(shopM * 100)}), and they take ${debt.days} days to pay. You are lending them ${nf126P(debt.bal)} for free.`,
      how: `Offer them two choices: today's prices with 15-day terms, or today's terms with prices ${up}% higher. Most pick paying faster. Either way you come out ahead, and you keep the account.`,
      kpi: `${c.name} pays within 15 days, or earns you ${nf126Pc((cm + up / 100) * 100, 0)}.`, worth: c.rev * mo * up / 100 * 0.5, cash: debt.bal * 0.5, cust: c.name,
      acts: [{l: 'Set their utang limit', f: `nf126Limits(${nf126J(c.name)})`, p: 1}, {l: 'Copy the offer', f: `nf126Copy('cust')`}],
      script: `Hi! We'd like to keep serving you well. From next month we can offer two options: our current prices with payment within 15 days, or our current terms with prices ${up}% higher. Let us know which works better for you. Salamat!`}); });
  // G. a star close to running out
  const risk = Q.star.concat(Q.puller).filter(p => p.onHand != null && p.qty > 0).map(p => ({p, daily: p.qty / days, left: p.onHand / (p.qty / days)})).filter(x => x.left < 10).sort((a, b) => a.left - b.left);
  if(risk.length){ const x = risk[0], p = x.p, lost = x.daily * p.unit, nr = Math.ceil(x.daily * 10);
    mk({key: 'oos', type: 'Stock', short: `About ${Math.max(0, Math.round(x.left))} days left of one of your best sellers.`, title: `Don't run out of ${p.name}`,
      why: `${p.onHand} left, about ${Math.max(0, Math.round(x.left))} day${Math.round(x.left) === 1 ? '' : 's'} at your pace. It earns you ${nf126P(lost)} a day; each day it's out, that profit and often the customer go to another shop.`,
      how: `Order now. Then set its reorder level to ${nr} (10 days of sales) so Nifti warns you while there's still time for the delivery.`,
      kpi: `${p.name} is never out of stock this month.`, worth: lost * 4, item: p.name, rop: nr,
      acts: [{l: `Set reorder level to ${nr}`, f: `nf126Rop(${nf126J(p.name)}, ${nr})`, p: 1}, {l: 'Order from supplier', f: `nf126Go('orders')`}]}); }
  // H. stock that does not sell
  if(Number(m.slow_value) > 2000){ const sh = stock > 0 ? m.slow_value / stock : null, items = Q.dead.slice(0, 3), star = (Q.star[0] || PC[0] || {}).name;
    mk({key: 'slow', type: 'Stock', effort: '1 hour', short: `${items.length === 1 ? "1 item hasn't" : items.length + " items haven't"} sold in ${days} days. That's cash stuck on a shelf.`, title: `Turn ${nf126P(m.slow_value)} of stuck stock back into cash`,
      why: `${items.map(x => x.name).join(', ')} ${items.length === 1 ? "hasn't" : "haven't"} sold in ${days} days. That's ${sh != null ? nf126Pc(sh * 100, 0) + ' of' : 'part of'} the money on your shelves earning nothing.`,
      how: `Stop reordering ${items.length === 1 ? 'it' : 'them'}. Sell at cost plus 3%, or bundle each with a best seller${star && items[0] ? ` ("${items[0].name} + ${star}")` : ''}. Put the cash into items that run out.`,
      kpi: `Half of it sold within 30 days.`, worth: m.slow_value * 0.02, cash: m.slow_value * 0.85, dead: items, viz: 'dead',
      acts: [{l: 'Stop reordering these', f: `nf126StopReorder()`, p: 1}, {l: 'Set clearance prices', f: `nf126PriceOpen('slow')`}]}); }
  // I. cash going missing
  if(Number(m.cash_short_total) > 300){ const top = (m.cash_by_person || [])[0], conc = top && top.short / m.cash_short_total > 0.6;
    mk({key: 'cash', type: 'Cash', effort: 'This week', short: `The drawer came up short ${m.cash_short_days} times, ${nf126P(m.cash_short_total)} in total.`, title: `Stop about ${nf126P(m.cash_short_total * mo)} a month going missing from the drawer`,
      why: `The drawer came up short on ${m.cash_short_days} of ${m.cash_counted_days} counted days, ${nf126P(m.cash_short_total)} in total.${conc ? ` ${nf126P(top.short)} of it was on ${top.who}'s closes (${top.short_days} days). A pattern like that is rarely random.` : ' It is spread across people, which usually means loose habits more than one person.'}`,
      how: conc ? `For two weeks, count with a second person at close and record every peso taken out (change, fuel, merienda) as an expense right away. If the shorts stop, it was process. If they continue only on ${top.who}'s shifts, have a private talk.` : 'Count with two people at close, and record every cash-out as an expense the moment it happens.',
      kpi: 'Short days drop to 1 or fewer a month.', worth: m.cash_short_total * mo * 0.8, conf: conc ? 'High' : 'Medium',
      acts: [{l: 'Open cash counts', f: `nf126Go('cashcount')`, p: 1}, {l: 'Alert me sooner', f: `nf126Alerts()`}]}); }
  else if(!Number(m.cash_counted_days)) gaps.push(['No cash counts this month. Closing the drawer in Nifti each day is the single best way to catch money going missing.', 'Count today', `nf126Go('cashcount')`]);
  // J. running costs grew faster than sales
  if(K.opexChg != null && K.opexChg > (K.salesChg || 0) + 10 && opex - opexPrev > 1000){ const j = (m.expense_jumps || [])[0];
    mk({key: 'opex', type: 'Costs', conf: 'Medium', effort: '1 hour', short: `Your running costs are growing faster than your sales.`, title: `Running costs grew ${Math.round(K.opexChg)}% while sales ${K.salesChg == null || Math.abs(K.salesChg) < 1 ? 'stayed flat' : K.salesChg < 0 ? 'fell ' + Math.abs(Math.round(K.salesChg)) + '%' : 'grew ' + Math.round(K.salesChg) + '%'}`,
      why: `${j ? `${j.category} went from ${nf126P(j.before)} to ${nf126P(j.now)}. ` : ''}Every peso of running cost needs ${margin > 0 ? nf126P(1 / margin) : 'several pesos'} of sales to pay for it at your margin.`,
      how: `${j ? `Ask what changed with ${String(j.category).toLowerCase()}: a new route, higher prices, or personal use going in the books. ` : ''}Set an approval limit so any spend above ₱2,000 needs your OK.`,
      kpi: 'Running costs back under ' + nf126Pc(opexPrev / Math.max(1, salesPrev) * 100, 0) + ' of sales.', worth: (opex - opexPrev) * 0.5,
      acts: [{l: 'Open expenses', f: `nf126Go('expenses')`, p: 1}]}); }
  // K. a high-margin item nobody pushes
  const earn = Q.earner.filter(p => p.mg >= avgM + 0.1).sort((a, b) => b.mg - a.mg)[0], anchor = Q.star.concat(Q.puller).sort((a, b) => b.qty - a.qty)[0];
  if(earn && anchor){ const extra = Math.max(3, Math.round(anchor.qty * 0.1)), worth = extra * earn.unit * mo;
    mk({key: 'earner', type: 'Mix', conf: 'Medium', effort: '5 minutes', short: `It earns ${nf126Pc(earn.mg * 100, 0)} on every sale, but few people see it.`, title: `Sell more ${earn.name}: it earns ${nf126Pc(earn.mg * 100, 0)}`,
      why: `It makes ${nf126P(earn.unit)} on every sale, ${Math.round(earn.unit / Math.max(1, anchor.unit))}× what ${anchor.name} makes, yet it's only ${nf126Pc(earn.share * 100, 0)} of your sales.`,
      how: `Put it at the counter and beside ${anchor.name}. If 1 in 10 people buying ${anchor.name} take one, that's ${extra} more a month. Give staff one line to say.`,
      kpi: `${earn.name} sales up ${extra} this month.`, worth, item: earn.name, script: `Sir/Ma'am, kasama po ba ng ${anchor.name} ang ${earn.name}? Mas sulit kapag sabay.`,
      acts: [{l: 'Copy the counter line', f: `nf126Copy('earner')`, p: 1}, {l: 'Open online store', f: `nf126Go('store')`}]}); }
  // L. one customer is too big a share
  if(Number(m.top_customer_share) >= 30) mk({key: 'conc', type: 'Customers', conf: 'Medium', effort: 'This month', worth: 0, short: 'If this one customer slows down, your sales drop hard.', title: `One customer is ${Math.round(m.top_customer_share)}% of your credit sales`,
    why: 'If they slow down or switch supplier, your sales drop hard. It also gives them the upper hand when they ask for discounts.',
    how: 'No need to panic. Grow 2 or 3 more regular accounts this quarter: send your order link to shops nearby and post your store link.', kpi: 'Top customer under 25% of credit sales.',
    acts: [{l: 'Open Grow', f: `nf126Go('shopgrow')`, p: 1}]});
  if(Number(m.products_no_cost) > 0) gaps.push([`${m.products_no_cost} item${m.products_no_cost > 1 ? 's' : ''} you sold ${m.products_no_cost > 1 ? 'have' : 'has'} no cost, so profit on ${m.products_no_cost > 1 ? 'them' : 'it'} is a guess.`, 'Add the costs', `nf126Costs()`]);
  if(!opex) gaps.push(['No running costs recorded. Profit looks better than it really is until rent, wages and bills are in.', 'Add expenses', `nf126Go('expenses')`]);
  if(!Number(m.sales_count) && !Number(m.order_sales_now)) gaps.push(['No sales recorded in these 30 days. The coach gets sharp after about two weeks of sales.', 'Record a sale', `nf126Go('sales')`]);
  if(cover < 0.8 && sales > 0) gaps.push([`Only ${nf126Pc(cover * 100, 0)} of your sales have a cost, so margins are estimated from those.`, 'Add the costs', `nf126Costs()`]);

  // operations and manpower (R131)
  const OPS = nf126Ops(m.ops, {K, mo, tgt}); OPS.moves.forEach(x => M.push(x));
  if(M.some(x => x.key === 'runs')){ const j = M.findIndex(x => x.key === 'opex' && /fuel|deliver|transport/i.test(String((m.expense_jumps || [])[0] && m.expense_jumps[0].category))); if(j >= 0) M.splice(j, 1); }
  // rank: pesos a month, adjusted for how sure and how easy
  const effW = {'5 minutes': 1, '10 minutes': 1, '1 hour': 1.25, 'This week': 1.4, 'This month': 2}, confW = {High: 1, Medium: 0.8};
  M.forEach(x => { x.score = (x.worth + x.cash * 0.04) * (confW[x.conf] || 0.8) / (effW[x.effort] || 1.2); });
  M.sort((a, b) => b.score - a.score);
  const top = [], rest = [];
  M.forEach(x => { if(top.length < 3 && x.score > 0 && !(top.filter(t => t.type === x.type).length >= 2)) top.push(x); else rest.push(x); });

  // weekday pattern
  let wk = null; { const w = (m.weekday || []).filter(x => x.days > 0).map(x => ({dow: x.dow, avg: x.sales / x.days})); if(w.length >= 5){ const avg = w.reduce((a, x) => a + x.avg, 0) / w.length; const lo = w.slice().sort((a, b) => a.avg - b.avg)[0], hi = w.slice().sort((a, b) => b.avg - a.avg)[0]; wk = {w, avg, lo, hi}; } }
  return {m, K, P, PC, Q, B, M, top, rest, gaps, wk, tgt, ops: OPS.card};
}

/* ---------- loading ---------- */
async function nf126Load(force){
  if(NF126.loading) return; if(NF126.data && !force) return;
  NF126.loading = true; NF126.err = null;
  try{
    if(!nf126Real()){ NF126.data = nf126Demo(NF126.days); NF126.acts = Object.assign({}, NF126.acts); }
    else if(!nf126Pro()){ NF126.data = null; try{ const {data} = await sb.rpc('my_profit_teaser'); NF126.teaser = data || null; }catch(e){ NF126.teaser = null; } }
    else { const {data, error} = await sb.rpc('my_profit_checkup', {p_days: NF126.days}); if(error) throw error; NF126.data = data || {}; try{ const o = await sb.rpc('my_ops_checkup', {p_days: NF126.days}); if(o && o.data){ let kd = null; try{ kd = nf82Onb().type || null; }catch(e){} NF126.data.ops = Object.assign({}, o.data, {kind: kd}); } }catch(e){} NF126.acts = Object.assign({}, (data && data.actions) || {}); }
  }catch(e){ NF126.err = e.message || 'Could not read your numbers right now.'; }
  NF126.loading = false; NF126.C = NF126.data ? nf126Build(NF126.data) : null;
}

/* ---------- the page ---------- */
// R127: rebuilt to read like a coach, not a report. Big type, one idea per block, details behind "Show me how".
const NF127T = {Price: ['tag', 'p', 'Pricing'], Collect: ['cash', 'c', 'Getting paid'], Customers: ['people', 'c', 'Customers'], Stock: ['box', 's', 'Stock'], Cash: ['cash', 'w', 'Cash drawer'], Costs: ['coach', 'w', 'Costs'], Mix: ['star', 'm', 'Product mix']};
function nf126Ensure(){
  try{ if(typeof appPages !== 'undefined' && !appPages.includes('coach')) appPages.push('coach'); }catch(e){}
  if(document.getElementById('page-coach')) return;
  const ref = document.getElementById('page-money') || document.querySelector('#view-app .app-page'); if(!ref) return;
  const p = document.createElement('div'); p.className = 'app-page'; p.id = 'page-coach';
  p.innerHTML = `<div class="page-head nf126-head"><div><h1>Profit coach</h1><p id="nf126Sub">Where your profit leaks, and the moves that fix it.</p></div><div class="nf126-hb" id="nf126Hb"></div></div><div id="nf126Body"></div>`;
  ref.parentNode.insertBefore(p, ref.nextSibling);
}
async function nf126Render(){
  nf126Ensure(); const body = document.getElementById('nf126Body'); if(!body) return;
  if(!nf126Admin() && nf126Real()){ body.innerHTML = `<div class="nf126-empty"><b>The profit coach is for the owner and general manager.</b><span>Ask your owner to share this month's moves with you.</span></div>`; return; }
  if(!NF126.data && !NF126.teaser && !NF126.err){ body.innerHTML = `<div class="nf126-load"><span class="sp"></span>Reading your last ${NF126.days} days…</div>`; await nf126Load(); }
  const hb = document.getElementById('nf126Hb'), sub = document.getElementById('nf126Sub');
  if(nf126Real() && !nf126Pro()){ if(hb) hb.innerHTML = ''; if(sub) sub.textContent = 'See how much of every sale you keep, and where it leaks.'; body.innerHTML = nf126LockedHtml(); return; }
  if(NF126.err){ body.innerHTML = `<div class="nf126-empty"><b>${nf126E(NF126.err)}</b><button type="button" class="btn btn-primary" onclick="nf126Reload()">Try again</button></div>`; return; }
  const C = NF126.C; if(!C) return;
  if(hb) hb.innerHTML = `<div class="nf127-per" role="group" aria-label="How far back to look">${[[30, '30 days'], [90, '90 days']].map(([d, l]) => `<button type="button" class="${NF126.days === d ? 'on' : ''}" aria-pressed="${NF126.days === d}" onclick="nf126Days(${d})">${l}</button>`).join('')}</div>
    <button type="button" class="nf127-mail" onclick="nf126Email()">${nf126Ic(NF126I.mail, 18)}<span>Email me this</span></button>`;
  if(sub) sub.innerHTML = `Your money moves for <b>${nf126Day(C.m.from)} – ${nf126Day(C.m.to)}</b>, compared with the ${C.K.days} days before.`;
  const tabs = [['plan', 'Your moves', 'bolt'], ['products', 'Products & prices', 'tag'], ['setup', 'Alerts & emails', 'bell']];
  body.innerHTML = `${NF126.days === 90 ? `<div class="nf127-note">${nf126Ic(NF126I.calendar, 20)}<span><b>Looking at 90 days.</b> One-off weeks matter less, so slow trends stand out. Every peso is still shown per month, so it compares with the 30-day view.</span></div>` : ''}
    <div class="nf127-tabs" role="tablist">${tabs.map(([k, l, ic]) => `<button type="button" role="tab" aria-selected="${NF126.tab === k}" class="${NF126.tab === k ? 'on' : ''}" onclick="nf126Tab('${k}')">${nf126Ic(NF126I[ic], 20)}<span>${l}</span></button>`).join('')}</div>
    <div id="nf126Tab">${nf126TabHtml(C)}</div>${C.m.demo ? '<p class="nf126-demo">These are sample numbers from a demo pet supplies shop. Your own coach reads your real sales, costs and stock.</p>' : ''}`;
}
function nf126TabHtml(C){ if(NF126.tab === 'money') NF126.tab = 'plan'; return NF126.tab === 'products' ? nf126ProductsHtml(C) : NF126.tab === 'setup' ? nf126SetupHtml(C) : nf126PlanHtml(C); }
function nf126Tab(k){ NF126.tab = k; const t = document.getElementById('nf126Tab'); if(t && NF126.C){ t.innerHTML = nf126TabHtml(NF126.C); document.querySelectorAll('.nf127-tabs button').forEach(b => { const on = b.getAttribute('onclick') === `nf126Tab('${k}')`; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); }); const tb = document.querySelector('.nf127-tabs'); if(tb && tb.getBoundingClientRect().top < 0) tb.scrollIntoView({block: 'start', behavior: 'smooth'}); } else nf126Render(); }
async function nf126Days(d){ if(NF126.days === d) return; NF126.days = d; NF126.data = null; NF126.C = null; NF126.err = null; await nf126Render(); showToast(d === 90 ? 'Now looking at the last 90 days.' : 'Now looking at the last 30 days.', 'success'); }
async function nf126Reload(){ NF126.data = null; NF126.C = null; NF126.err = null; await nf126Render(); }
function nf126Day(d){ try{ return new Date(String(d).slice(0, 10) + 'T00:00:00').toLocaleDateString('en-PH', {month: 'short', day: 'numeric'}); }catch(e){ return d; } }
function nf126Go(p){ try{ slClose('nf126Pop'); }catch(e){} try{ go(p); }catch(e){ try{ navigate(p); }catch(er){} } }
function nf126Coach(html, tone){ return `<div class="nf127-say ${tone || ''}"><span class="av">${nf126Ic(NF126I.coach, 20)}</span><p>${html}</p></div>`; }

/* ---- tab 1: the verdict, your numbers, the moves ---- */
function nf126PlanHtml(C){
  const K = C.K, sumW = C.top.reduce((a, x) => a + x.worth, 0), sumC = C.top.reduce((a, x) => a + x.cash, 0), done = C.top.filter(x => nf126St(x.key) === 'done').length;
  const drag = C.B ? C.B.parts.slice().sort((a, b) => a[1] - b[1])[0] : null, keep = K.keep, kp = K.keepPrev, neg = keep != null && keep < 0;
  const why = drag && drag[1] < 0 && kp != null && keep < kp ? {'Supplier costs': 'Supplier costs rose. Your prices stayed.', 'Your prices': 'Your selling prices slipped.', 'Mix of items': 'More of your sales were thin-margin items.', 'Sold more or less': 'You sold less.', 'New or stopped items': 'Some good items stopped selling.'}[drag[0]] : '';
  const trend = keep == null || kp == null ? '' : Math.abs(keep - kp) < 0.5 ? `<span class="tr fl">Same as the ${K.days} days before</span>` : `<span class="tr ${keep >= kp ? 'up' : 'dn'}">${nf126Ic(keep >= kp ? NF126I.up : NF126I.down, 16)}${keep >= kp ? 'Up' : 'Down'} from ${nf126P(kp)}</span>`;
  const pct = C.top.length ? Math.round(done / C.top.length * 100) : 0;
  return `<section class="nf128-hero${neg ? ' neg' : ''}">
      <div class="v"><span class="k">Out of every ₱100 you sold</span>
        ${keep == null ? `<p class="big na">Add your item costs to see what you keep.</p>` : `<p class="big">you ${neg ? 'lost' : 'kept'}&nbsp;<b>${nf126P(Math.abs(keep))}</b></p>`}
        ${trend || why ? `<p class="why">${trend}${why ? `<span>${why}</span>` : ''}</p>` : ''}
        ${C.top.length ? `<div class="win"><span class="ring" style="--p:${pct}">${done}/${C.top.length}</span><div><b>${done === C.top.length ? 'All moves done. Nice work.' : `${C.top.length} move${C.top.length > 1 ? 's' : ''} can add <em>+${nf126P(sumW)}</em> a month`}</b><span>${done === C.top.length ? 'The coach keeps watching as new sales come in.' : `${sumC >= 1000 ? `and free up ${nf126P(sumC)} in cash. ` : ''}${done ? `${done} done so far.` : 'Start with move 1 below.'}`}</span></div></div>` : `<div class="win"><span class="ring" style="--p:100">${nf126Ic(NF126I.check, 22)}</span><div><b>No big leaks right now.</b><span>The coach checks again as new sales come in.</span></div></div>`}</div>
      ${keep == null ? '' : nf126HundredHtml(K)}</section>
    ${nf126KpiHtml(C)}
    <section class="nf126-sec"><div class="nf127-sh"><h2>${C.top.length ? `Do these ${C.top.length} this month` : 'Your moves this month'}</h2><span>Biggest pesos for the least effort come first</span></div>
      ${C.top.length ? `<div class="nf127-moves">${C.top.map((x, i) => nf126MoveHtml(x, i + 1)).join('')}</div>` : '<div class="nf126-empty"><b>No big leaks this month.</b><span>Your prices, stock and collections look healthy. The coach checks again as new sales come in.</span></div>'}</section>
    ${C.rest.length ? `<section class="nf126-sec"><div class="nf127-sh"><h2>More ways to earn</h2><span>${C.rest.length} more, when you have time</span></div><div class="nf127-more">${C.rest.slice(0, NF126.allMore ? 99 : 3).map((x, i) => nf126MoveHtml(x, C.top.length + i + 1, true)).join('')}</div>${C.rest.length > 3 && !NF126.allMore ? `<button type="button" class="nf127-btn s nf127-all" onclick="NF126.allMore = true; nf126Repaint()">Show ${C.rest.length - 3} more ${nf126Ic(NF126I.down, 18)}</button>` : ''}</section>` : ''}
    ${nf126SinceHtml(C)}
    ${nf127GapsHtml(C)}`;
}
function nf127GapsHtml(C){ return C.gaps.length ? `<section class="nf126-sec"><div class="nf127-sh"><h2>Make next month sharper</h2><span>The coach is only as good as what you record</span></div><div class="nf127-gaps">${C.gaps.map(g => `<div class="g"><span class="ic">${nf126Ic('<circle cx="12" cy="12" r="9"/><path d="M12 8v5M12 16h.01"/>', 22)}</span><p>${nf126E(g[0])}</p><button type="button" class="btn btn-primary" onclick="${g[2]}">${nf126E(g[1])}</button></div>`).join('')}</div></section>` : ''; }
function nf126HundredHtml(K){
  // one continuous bar; every part keeps room for its amount, the rest is to scale
  const raw = {g: Math.max(0, K.goods || 0), r: Math.max(0, K.run || 0), k: Math.max(0, K.keep || 0)}, neg = (K.keep || 0) < 0;
  const MIN = 13, parts = neg ? ['g', 'r'] : ['g', 'r', 'k']; const w = {}; let fixed = 0, flex = 0;
  parts.forEach(p => { if(raw[p] < MIN){ w[p] = MIN; fixed += MIN; } else flex += raw[p]; });
  parts.forEach(p => { if(w[p] == null) w[p] = flex ? raw[p] / flex * (100 - fixed) : MIN; });
  const L = {g: ['Cost of goods'], r: ['Operating expenses'], k: ['Profit']};
  // whole pesos that add up to exactly ₱100 (largest remainder), the same rounding the emailed reports use
  const SH = {}; { const v = parts.map(p => Math.max(0, {g: K.goods, r: K.run, k: K.keep}[p] || 0)), t = v.reduce((a, b) => a + b, 0) || 1, pc = v.map(x => x / t * 100), fl = pc.map(Math.floor); let rest = 100 - fl.reduce((a, b) => a + b, 0);
    pc.map((x, i) => [x - fl[i], i]).sort((a, b) => b[0] - a[0]).forEach(([, i]) => { if(rest > 0){ fl[i]++; rest--; } }); parts.forEach((p, i) => { SH[p] = fl[i]; }); }
  return `<div class="nf128-hun nf26-raw" aria-label="Where every ₱100 of sales goes"><span class="k">Where every ₱100 went</span>
    <div class="bar">${parts.map(p => `<span class="s ${p}" style="flex:${w[p]}"><b>${nf126P(SH[p])}</b></span>`).join('')}</div>
    <div class="lb">${parts.map(p => `<span><i class="${p}"></i><b>${L[p][0]}</b></span>`).join('')}</div>
    ${K.breakeven ? `<p class="be ${K.sales >= K.breakeven ? 'ok' : 'bad'}">${nf126Ic(K.sales >= K.breakeven ? NF126I.check : '<circle cx="12" cy="12" r="9"/><path d="M12 8v5M12 16h.01"/>', 18)}<span>${K.sales >= K.breakeven ? `<b>${nf126Pc((K.sales / K.breakeven - 1) * 100, 0)} above</b> the ${nf126P(K.breakeven)} you need to cover your costs.` : `<b>${nf126P(K.breakeven - K.sales)} short</b> of the ${nf126P(K.breakeven)} you need to cover your costs.`}</span></p>` : ''}</div>`;
}
function nf126KpiHtml(C){
  const K = C.K, tgt = Math.round(C.tgt * 100);
  const chip = (v, good, txt) => v == null ? '' : Math.abs(v) < 1 && !txt ? '<em class="fl">Same as before</em>' : `<em class="${(v >= 0) === good ? 'up' : 'dn'}">${nf126Ic(v >= 0 ? NF126I.up : NF126I.down, 15)}${txt || nf126Pc(Math.abs(v), 0)}</em>`;
  const tile = (ic, cls, l, v, ch, mean) => `<div class="t ${cls}"><div class="h"><span class="ic">${nf126Ic(NF126I[ic], 20)}</span><span class="l">${l}</span></div><div class="n"><b>${v}</b>${ch || ''}</div><p>${mean}</p></div>`;
  return `<section class="nf128-kpi">
    ${tile('coach', 'a', 'Sales', nf126P(K.sales), chip(K.salesChg, true), K.salesPrev ? `vs ${nf126P(K.salesPrev)} the ${K.days} days before` : 'Your first period with Nifti')}
    ${tile('tag', 'b', 'Gross margin', K.margin == null ? '—' : nf126Pc(K.margin * 100), K.marginPrev != null && K.margin != null ? chip(K.margin - K.marginPrev, true, Math.abs(Math.round((K.margin - K.marginPrev) * 1000) / 10) + ' pts') : '', K.margin == null ? 'Add item costs to see it' : `Your target is ${tgt}%`)}
    ${tile('cash', 'c', 'Profit after costs', K.profit == null ? '—' : nf126P(K.profit), K.profitPrev != null && K.profit != null ? chip(K.profit - K.profitPrev, true, nf126P(Math.abs(K.profit - K.profitPrev))) : '', K.cover < 0.98 && K.cover > 0 ? 'Estimated from items with a cost' : 'After goods, rent, wages and bills')}
    ${tile('calendar', 'd', 'Days to get paid', K.dso == null ? '—' : Math.round(K.dso) + ' days', K.dso == null ? '' : `<em class="${K.dso <= 21 ? 'up' : 'dn'}">${K.dso <= 21 ? 'Healthy' : 'Slow'}</em>`, K.owed ? `${nf126P(K.owed)} with customers now` : 'Nobody owes you right now')}</section>`;
}
function nf126St(k){ const a = NF126.acts[k]; return a ? a.status : 'open'; }
function nf127Steps(t){ return String(t || '').replace(/([.!?])\s+(?=[A-Z0-9₱"])/g, '$1\u0001').split('\u0001').filter(s => s.trim().length > 2); }
function nf126MoveHtml(x, n, small){
  const st = nf126St(x.key), ty = NF127T[x.type] || ['bolt', 'p', x.type];
  if(NF126.open[x.key] == null && !small && n === 1 && !NF126._opened){ NF126.open[x.key] = true; NF126._opened = true; }
  const open = !!NF126.open[x.key], prim = x.acts.find(a => a.p) || x.acts[0];
  return `<article class="nf127-mv t-${ty[1]} ${st}${small ? ' sm' : ''}${open ? ' open' : ''}" data-k="${x.key}">
    <div class="top"><span class="ic">${st === 'done' ? nf126Ic(NF126I.check, 26) : nf126Ic(NF126I[ty[0]], 26)}</span>
      <div class="hd"><div class="tg"><span class="no">Move ${n}</span><span class="ty">${nf126E(ty[2])}</span><span class="ef">${nf126Ic('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', 14)}${nf126E(x.effort)}</span>${st === 'done' ? '<span class="dn">Done</span>' : st === 'later' ? '<span class="lt">Later</span>' : ''}</div>
        <h3>${nf126E(x.title)}</h3><p class="sh">${nf126E(x.short || '')}</p></div>
      <div class="w">${x.cash >= 1000 ? `<span class="pl c"><b>${nf126P(x.cash)}</b><small>cash freed</small></span>` : ''}${x.worth >= 50 ? `<span class="pl g"><b>+${nf126P(x.worth)}</b><small>a month</small></span>` : ''}${x.worth < 50 && x.cash < 1000 ? '<span class="pl n"><small>Protects your sales</small></span>' : ''}</div></div>
    <div class="ft">${prim && st !== 'done' ? `<button type="button" class="nf127-btn p" onclick="${prim.f}">${nf126E(prim.l)}</button>` : ''}
      <button type="button" class="nf127-btn s" onclick="nf126Toggle('${x.key}')" aria-expanded="${open}">${open ? 'Hide details' : 'Show me how'}${nf126Ic(open ? NF126I.up : NF126I.down, 18)}</button>
      <span class="sp"></span>${st === 'done' ? `<button type="button" class="nf127-btn g" onclick="nf126Mark('${x.key}', 'open')">Undo done</button>` : `<button type="button" class="nf127-btn d" onclick="nf126Mark('${x.key}', 'done')">${nf126Ic(NF126I.check, 18)}Mark done</button>`}</div>
    ${open ? `<div class="bd">
      <div class="col"><h4>${nf126Ic('<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>', 20)}What we found</h4><ul class="nf131-found">${nf127Steps(x.why).map(t => `<li>${nf126E(t)}</li>`).join('')}</ul>${nf126VizHtml(x)}</div>
      <div class="col"><h4>${nf126Ic('<path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>', 20)}Your game plan</h4><ol class="steps">${nf127Steps(x.how).map(t => `<li>${nf126E(t)}</li>`).join('')}</ol>
        <div class="ok">${nf126Ic(NF126I.check, 20)}<span><b>You'll know it worked when</b>${nf126E(x.kpi)}</span></div>
        <div class="more">${x.acts.filter(a => a !== prim).map(a => `<button type="button" class="nf127-btn s" onclick="${a.f}">${nf126E(a.l)}</button>`).join('')}${st !== 'later' && st !== 'done' ? `<button type="button" class="nf127-btn g" onclick="nf126Mark('${x.key}', 'later')">Not now</button>` : ''}</div></div></div>` : ''}
  </article>`;
}
function nf126Toggle(k){ NF126.open[k] = !NF126.open[k]; const C = NF126.C, el = document.querySelector(`.nf127-mv[data-k="${k}"]`); if(!el || !C) return; const x = C.M.find(m => m.key === k); const ti = C.top.indexOf(x); const n = ti >= 0 ? ti + 1 : C.top.length + C.rest.indexOf(x) + 1; el.outerHTML = nf126MoveHtml(x, n, ti < 0); }
function nf126VizHtml(x){
  if(x.big) return `<div class="nf127-big"><b>${nf126E(x.big[0])}</b><span>${nf126E(x.big[1])}</span></div>`;
  if(x.viz === 'prices' && x.prices) return `<div class="nf127-rulers">${x.prices.slice(0, 3).map(r => nf127Ruler(r)).join('')}</div>`;
  if((x.viz === 'owed' && x.tops && x.tops.length) || (x.viz === 'dead' && x.dead && x.dead.length)){ const rows = x.viz === 'owed' ? x.tops.map(t => [t.customer_name, t.bal, t.days ? t.days + ' days' : '', (t.days || 0) > 30]) : x.dead.map(t => [t.name, t.value, t.onHand + ' on the shelf', true]); const mx = Math.max(...rows.map(r => r[1]));
    return `<div class="nf127-bars">${rows.map(r => `<div class="r"><div class="nm"><b>${nf126E(r[0])}</b><small class="${r[3] ? 'late' : ''}">${nf126E(r[2])}</small></div><div class="br"><i class="${r[3] ? 'late' : ''}" style="width:${Math.max(8, r[1] / mx * 100)}%"></i></div><em>${nf126P(r[1])}</em></div>`).join('')}</div>`; }
  return '';
}
// a price ruler: red below cost, amber thin, green healthy; markers for cost, now and the suggested price
function nf127Ruler(r){
  const tgt = NF126.C ? NF126.C.tgt : 0.15, cost = Number(r.cost) || 0, now = Number(r.price) || 0, sug = Number(r.sug) || now, good = cost / (1 - tgt);
  const lo = Math.min(cost, now, sug) * 0.9, hi = Math.max(good, now, sug) * 1.08, pc = v => Math.max(0, Math.min(100, (v - lo) / (hi - lo) * 100));
  const same = Math.abs(sug - now) < 0.5, close = !same && Math.abs(pc(sug) - pc(now)) < 22, a = pc(Math.min(now, sug)), b = pc(Math.max(now, sug));
  const zone = v => v < cost ? 'r' : v < good ? 'a' : 'g';
  const flag = (cls, l, v, at, al) => `<span class="fl ${cls} ${al || ''}" style="left:${at}%"><em>${l} <b>${nf126P(v)}</b></em><i></i></span>`;
  const al = x => x < 14 ? 'al' : x > 86 ? 'ar' : '';
  return `<div class="nf128-ru"><div class="t"><b>${nf126E(r.name)}</b><span>${same ? `Keep it at <strong>${nf126P(now)}</strong>` : `${nf126P(now)} now → <strong>${nf126P(sug)}</strong>`}</span></div>
    <div class="area"><div class="flags">${same ? flag('n', 'Now', now, pc(now), al(pc(now))) : close ? `<span class="fl pair ${al((a + b) / 2)}" style="left:${(a + b) / 2}%"><em><span class="o">Now ${nf126P(now)}</span>${nf126Ic('<path d="M5 12h14M13 6l6 6-6 6"/>', 14)}<span class="nw">New ${nf126P(sug)}</span></em><i></i></span>` : flag('o', 'Now', now, pc(now), al(pc(now))) + flag('n', 'New', sug, pc(sug), al(pc(sug)))}</div>
      <div class="track"><span class="z r" style="width:${pc(cost)}%"></span><span class="z a" style="left:${pc(cost)}%;width:${pc(good) - pc(cost)}%"></span><span class="z g" style="left:${pc(good)}%;right:0"></span>
        ${same ? '' : `<span class="mv ${sug >= now ? 'u' : 'd'}" style="left:${a}%;width:${Math.max(0.8, b - a)}%"></span>`}
        <span class="pin o ${zone(now)}" style="left:${pc(now)}%"></span>${same ? '' : `<span class="pin n" style="left:${pc(sug)}%"></span>`}
        <span class="tick" style="left:${pc(cost)}%"></span></div>
      <div class="under"><span class="cost ${al(pc(cost))}" style="left:${pc(cost)}%">Cost ${nf126P(cost)}</span>${pc(good) - pc(cost) > 16 ? `<span class="gd ${al(pc(good))}" style="left:${pc(good)}%">${Math.round(tgt * 100)}% line ${nf126P(nf126R5(good))}</span>` : ''}</div></div>
    <div class="key"><span><i class="r"></i>Losing money</span><span><i class="a"></i>Thin, under ${Math.round(tgt * 100)}%</span><span><i class="g"></i>Healthy</span></div></div>`;
}
function nf126SinceHtml(C){
  const pv = C.m.previous; if(!pv) return '';
  const K = C.K, row = (ic, l, a, b, good, fmt) => { if(a == null || b == null) return ''; const same = Math.abs(a - b) < 0.05, ok = (a >= b) === good; return `<div class="r ${same ? '' : ok ? 'ok' : 'bad'}"><span class="ic">${nf126Ic(NF126I[ic], 18)}</span><span class="l">${l}</span><span class="v">${fmt(b)}<i>→</i><b>${fmt(a)}</b></span><em>${same ? 'Same' : ok ? 'Better' : 'Worse'}</em></div>`; };
  const pa = C.m.prev_actions || [], did = pa.filter(a => a.status === 'done');
  return `<section class="nf126-sec"><div class="nf127-sh"><h2>Since your last check-up</h2><span>${nf126E(nf126Month(pv.period))}</span></div><div class="nf127-since">
    <div class="card">${row('coach', 'Sales', K.sales, pv.sales, true, nf126P)}${row('tag', 'Gross margin', K.margin != null ? Math.round(K.margin * 1000) / 10 : null, pv.margin, true, v => v + '%')}${row('cash', 'Running costs', K.opex, pv.opex, false, nf126P)}${row('people', 'Owed to you', K.owed, pv.owed, false, nf126P)}${row('bell', 'Cash short', Number(C.m.cash_short_total) || 0, pv.cash_short, false, nf126P)}</div>
    ${pa.length ? `<div class="card acts"><b>Last month you did ${did.length} of ${pa.length} move${pa.length > 1 ? 's' : ''}</b>${pa.map(a => `<span class="${a.status === 'done' ? 'ok' : ''}">${nf126Ic(a.status === 'done' ? NF126I.check : NF126I.calendar, 18)}${nf126E(a.title || a.key)}</span>`).join('')}</div>` : ''}</div></section>`;
}
function nf126Month(p){ try{ return new Date(p + '-01T00:00:00').toLocaleDateString('en-PH', {month: 'long', year: 'numeric'}); }catch(e){ return p; } }

/* ---- tab 2: products and prices ---- */
const NF127Q = {star: ['Stars', 'Sell a lot, earn well.', 'Never let these run out. Hold their price.', 'star'], earner: ['Hidden earners', 'Earn well, sell little.', 'Put them where people see them: counter, beside best sellers.', 'bolt'],
  puller: ['Crowd pullers', 'Sell a lot, earn little.', 'A small price step here earns more than anything else.', 'people'], sitter: ['Slow and thin', 'Sell little, earn little.', 'Stop reordering. Bundle, reprice or clear them out.', 'box']};
function nf126ProductsHtml(C){
  if(!C.PC.length) return `<div class="nf126-empty"><b>No sold items with a cost yet.</b><span>Add what your items cost you in Stock, and this tab shows which ones make your money.</span><button type="button" class="btn btn-primary" onclick="nf126Costs()">Add the costs</button></div>`;
  const cell = k => { const q = NF127Q[k], items = (k === 'sitter' ? C.Q.sitter.concat(C.Q.dead.map(d => ({name: d.name, dead: d}))) : C.Q[k].slice().sort((a, b) => b.gp - a.gp));
    return `<div class="qc q-${k}"><div class="qh"><span class="ic">${nf126Ic(NF126I[q[3]], 22)}</span><div><b>${q[0]}</b><span>${q[1]}</span></div><em>${items.length}</em></div><p class="do">${nf126Ic('<path d="m9 18 6-6-6-6"/>', 16)}${q[2]}</p>
      <div class="its">${items.length ? items.slice(0, 5).map(p => `<button type="button" onclick="nf126Item(${nf126J(p.name)})"><span>${nf126E(p.name)}</span>${p.dead ? '<em class="nd">Not selling</em>' : `<em class="${p.mg < 0 ? 'neg' : ''}">${nf126Pc(p.mg * 100, 0)}</em>`}</button>`).join('') + (items.length > 5 ? `<small>+${items.length - 5} more in the list below</small>` : '') : '<small>None right now.</small>'}</div></div>`; };
  const rows = C.PC.slice().sort((a, b) => b.gp - a.gp), pos = rows.reduce((a, p) => a + Math.max(0, p.gp), 0) || 1, mx = Math.max(...rows.map(x => Math.abs(x.gp)), 1);
  return `<section class="nf126-sec"><div class="nf127-sh"><h2>Your product mix</h2><span>Every item you sold, sorted into 4 groups. Tap one to act on it.</span></div>
      <div class="nf127-mx"><span class="cx"></span><span class="ch">Sells a lot</span><span class="ch">Sells a little</span>
        <span class="rh">Earns well</span>${cell('star')}${cell('earner')}
        <span class="rh">Earns little</span>${cell('puller')}${cell('sitter')}</div>
      <p class="nf127-fine">"Earns well" means above your shop's average margin of ${nf126Pc(C.Q.avgM * 100, 0)}. "Sells a lot" means a bigger-than-usual share of your sales.</p></section>
    ${C.B ? nf126BridgeHtml(C) : ''}
    <section class="nf126-sec"><div class="nf127-sh"><h2>Every item, ranked by profit</h2><span>Tap any item to see its numbers or change its price</span></div>
      <div class="nf128-list"><div class="lh"><span>#</span><span>Item</span><span>Share of your profit</span><span>Margin</span><span>Profit</span><span></span></div>
      ${rows.map((p, i) => { const d = p.qp > 0 ? (p.qty - p.qp) / p.qp * 100 : null, sh = p.gp > 0 ? p.gp / pos * 100 : 0, ng = p.gp < 0;
        return `<button type="button" class="it ${ng ? 'neg' : ''}" onclick="nf126Item(${nf126J(p.name)})"><span class="rk">${i + 1}</span><span class="nm"><b>${nf126E(p.name)}</b><small>${p.qty.toLocaleString('en-US')} sold · ${nf126P(p.rev)}${d == null ? '' : ` · <i class="${d >= 0 ? 'up' : 'dn'}">${d >= 0 ? '+' : '−'}${Math.abs(Math.round(d))}%</i>`}</small></span>
          <span class="sh"><span class="bar"><i class="${ng ? 'neg' : ''}" style="width:${ng ? Math.max(3, Math.abs(p.gp) / mx * 100) : Math.max(3, p.gp / mx * 100)}%"></i></span><small>${ng ? 'Losing' : nf126Pc(sh, sh < 1 ? 1 : 0)}</small></span>
          <span class="mg ${p.mg < 0 ? 'neg' : 'ok'}">${nf126Pc(p.mg * 100, 0)}</span><span class="gp ${ng ? 'neg' : ''}">${ng ? '−' : ''}${nf126P(Math.abs(p.gp))}</span>${nf126Ic('<path d="m9 18 6-6-6-6"/>', 20)}</button>`; }).join('')}
      ${C.Q.dead.map(x => `<button type="button" class="it neg" onclick="nf126Item(${nf126J(x.name)})"><span class="rk">–</span><span class="nm"><b>${nf126E(x.name)}</b><small>Nothing sold in ${C.K.days} days · ${x.onHand} on the shelf</small></span><span class="sh"><span class="bar"></span><small>Not selling</small></span><span class="mg neg">0%</span><span class="gp neg">${nf126P(x.value)} stuck</span>${nf126Ic('<path d="m9 18 6-6-6-6"/>', 20)}</button>`).join('')}
    </div></section>`;
}
const NF128BR = {
  'Supplier costs': ['cash', ['Suppliers charged you more', 'Suppliers charged you less'], 'cost'],
  'Your prices': ['tag', ['You sold for less than before', 'You raised your prices'], 'price'],
  'Mix of items': ['box', ['More of your sales were thin-margin items', 'More of your sales were high-margin items'], 'mix'],
  'Sold more or less': ['coach', ['You sold fewer pieces', 'You sold more pieces'], 'vol'],
  'New or stopped items': ['bolt', ['Items that stopped or started selling', 'New items added profit'], 'other']};
function nf126BridgeHtml(C){
  const B = C.B, mx = Math.max(...B.parts.map(p => Math.abs(p[1])), 1), chg = B.GP1 - B.GP0;
  const order = B.parts.map((p, i) => [p, i]).sort((a, b) => a[0][1] - b[0][1]);
  if(NF126.brOpen == null){ const first = order[0]; NF126.brOpen = first && first[0][1] < 0 ? first[1] : -1; }
  return `<section class="nf126-sec" id="nf128Br"><div class="nf127-sh"><h2>Why your profit changed</h2><span>Tap a reason to see the items behind it, and fix them</span></div>
    <div class="nf128-br">
      <div class="sum"><div><span>Profit on goods, ${C.K.days} days before</span><b>${nf126P(B.GP0)}</b></div><span class="ar">${nf126Ic('<path d="M5 12h14M13 6l6 6-6 6"/>', 26)}</span><div><span>Now</span><b>${nf126P(B.GP1)}</b></div><em class="${chg >= 0 ? 'up' : 'dn'}">${chg >= 0 ? '+' : '−'}${nf126P(Math.abs(chg))}</em></div>
      ${order.map(([p, i]) => nf128BrRow(C, p, i, mx)).join('')}
    </div></section>`;
}
function nf128BrRow(C, p, i, mx){
  const d = NF128BR[p[0]] || ['bolt', [p[0], p[0]], 'other'], v = p[1], up = v >= 0, open = NF126.brOpen === i;
  const its = ((C.B.items || {})[d[2]] || []).filter(x => up ? x.v > 0.5 : x.v < -0.5).sort((a, b) => up ? b.v - a.v : a.v - b.v);
  const det = x => d[2] === 'cost' ? `Cost ${nf126P(x.a)} → ${nf126P(x.b)}. Price ${Math.abs(x.price - x.pp) < 1 ? `stayed at ${nf126P(x.price)}` : `${nf126P(x.pp)} → ${nf126P(x.price)}`}.`
    : d[2] === 'price' ? `Average price ${nf126P(x.a)} → ${nf126P(x.b)}.`
    : d[2] === 'vol' ? `Sold ${Math.round(x.a).toLocaleString('en-US')} → ${Math.round(x.b).toLocaleString('en-US')} pieces.`
    : d[2] === 'mix' ? `Earns ${nf126Pc(x.mg * 100, 0)}. Now ${nf126Pc(x.s1 * 100, 0)} of your sales, was ${nf126Pc(x.s0 * 100, 0)}.`
    : x.st === 'new' ? 'New this period.' : x.st === 'stopped' ? 'Stopped selling.' : 'Cost or sales missing before.';
  const fixP = d[2] === 'cost' && !up;
  const tip = {cost: up ? 'Keep your prices where they are. This is extra profit.' : 'Move your selling price the same week your cost moves.', price: up ? 'Your price changes stuck. Keep them.' : 'Usually discounts at the counter. Hold one price per item.', mix: up ? 'Keep these in stock and in sight.' : 'Put your high-margin items beside these, where people see them.', vol: up ? 'Make sure utang did not grow faster than sales.' : 'Check for stock-outs and buyers who stopped ordering.', other: 'Check items that stopped selling: stock-out or a buyer you lost?'}[d[2]];
  return `<div class="r ${up ? 'up' : 'dn'}${open ? ' open' : ''}">
    <button type="button" class="hd" aria-expanded="${open}" onclick="nf128Br(${i})"><span class="ic">${nf126Ic(NF126I[d[0]], 22)}</span>
      <span class="l"><b>${nf126E(d[1][up ? 1 : 0])}</b><small>${its.length ? `${its.length} item${its.length > 1 ? 's' : ''} · ${tip}` : tip}</small></span>
      <span class="track"><span class="mid"></span><i style="width:${Math.max(2, Math.abs(v) / mx * 50)}%"></i></span>
      <em>${up ? '+' : '−'}${nf126P(Math.abs(v))}</em><span class="cv">${nf126Ic(open ? NF126I.up : NF126I.down, 20)}</span></button>
    ${open ? `<div class="bd">${its.length ? `<div class="its">${its.slice(0, 6).map(x => `<div class="it"><div class="nm"><b>${nf126E(x.name)}</b><small>${det(x)}</small></div><em>${x.v >= 0 ? '+' : '−'}${nf126P(Math.abs(x.v))}</em>${fixP && C.P.some(q => q.name === x.name && q.cost != null) ? `<button type="button" class="nf127-btn p" onclick="nf126PriceOpen('item', ${nf126J(x.name)})">Fix price</button>` : `<button type="button" class="nf127-btn p" onclick="nf126Item(${nf126J(x.name)})">Open</button>`}</div>`).join('')}</div>${its.length > 6 ? `<p class="more">+${its.length - 6} smaller ones</p>` : ''}
      ${fixP && its.length > 1 ? `<div class="ac"><button type="button" class="nf127-btn p" onclick="nf126PriceOpen('items', ${nf126J(its.slice(0, 6).map(x => x.name).join('\u0001'))})">Fix all ${Math.min(6, its.length)} prices at once</button></div>` : ''}` : '<p class="more">No single item stands out. It is spread across many small ones.</p>'}</div>` : ''}</div>`;
}
function nf128Br(i){ NF126.brOpen = NF126.brOpen === i ? -1 : i; const s = document.getElementById('nf128Br'); if(s && NF126.C){ const y = window.scrollY; s.outerHTML = nf126BridgeHtml(NF126.C); window.scrollTo(0, y); } }
function nf126BridgeRead(big, C){
  const v = big[1], a = nf126P(Math.abs(v));
  if(big[0] === 'Mix of items') return v < 0 ? `The biggest change is <b>which items you sold</b>: more of your sales came from low-margin items, which cost you ${a}. Steering customers toward your hidden earners wins this back without raising a single price.` : `Your mix improved by ${a}: more of your sales came from items that earn well. Keep those in stock and in sight.`;
  if(big[0] === 'Supplier costs') return v < 0 ? `<b>Supplier increases</b> took ${a} that you did not pass on. This is the easiest one to win back: move your selling price the same week your cost moves.` : `Lower supplier costs added ${a}.`;
  if(big[0] === 'Your prices') return v < 0 ? `Your <b>selling prices slipped</b>, costing ${a}. Usually that is discounts at the counter. Hold one price per item.` : `Your price changes added ${a}.`;
  if(big[0] === 'Sold more or less') return v < 0 ? `You <b>sold less</b>, which cost ${a}. Check for stock-outs on your best sellers and customers who stopped ordering.` : `You <b>sold more</b>, worth ${a}. Make sure utang did not grow faster than sales.`;
  return `New or stopped items moved profit by ${v < 0 ? '−' : '+'}${a}.`;
}
// one item: plain verdict, a price ruler, three numbers, and what to do
function nf126Item(name){
  const C = NF126.C; if(!C) return; const p = C.P.find(x => x.name === name), d = C.Q.dead.find(x => x.name === name); if(!p && !d) return;
  const q = p && p.q && p.mg != null ? p.q : 'sitter', Q = NF127Q[q], daily = p && p.qty ? p.qty / C.K.days : 0, rop = Math.ceil(daily * 10);
  const verdict = d && !(p && p.qty) ? `Nothing sold in ${C.K.days} days. ${nf126P(d.value)} of your money is sitting on the shelf.` : p.mg == null ? 'No cost recorded, so the coach cannot tell what it earns yet.'
    : p.mg < 0 ? `You lose ${nf126P(-p.unit)} every time this sells.` : p.mg < C.tgt ? `It earns ${nf126P(p.unit)} a piece, under your ${Math.round(C.tgt * 100)}% target.` : `Healthy: it earns ${nf126P(p.unit)} on every piece.`;
  const sug = p && p.cost != null ? (p.mg < C.tgt ? nf126R5(p.cost / (1 - C.tgt)) : nf126R5(p.price * 1.02)) : null;
  const stat = (ic, l, v, cls) => `<div class="st ${cls || ''}"><span class="ic">${nf126Ic(NF126I[ic], 20)}</span><b>${v}</b><span>${l}</span></div>`;
  nf45Pop('nf126Pop', nf126E(name), `<div class="nf127-it q-${q}">
      <div class="vd"><span class="badge">${nf126Ic(NF126I[Q[3]], 18)}${Q[0]}</span><p>${nf126E(verdict)}</p></div>
      ${p && p.cost != null && p.qty ? nf127Ruler({name: 'Price check', cost: p.cost, price: p.price, sug}) : ''}
      <div class="sts">${p && p.qty ? stat('cash', 'profit on each one', p.unit != null ? nf126P(p.unit) : '—', p.unit < 0 ? 'neg' : '') + stat('box', `sold in ${C.K.days} days`, p.qty.toLocaleString('en-US')) + stat('coach', 'profit in total', p.gp != null ? nf126P(p.gp) : '—', p.gp < 0 ? 'neg' : '') : stat('box', 'on the shelf', (d ? d.onHand : 0).toLocaleString('en-US')) + stat('cash', 'money stuck', nf126P(d ? d.value : 0), 'neg')}</div>
      ${nf126Coach(`<b>What to do:</b> ${nf126E(Q[2])}${p && p.onHand != null && daily > 0 ? ` You have ${p.onHand.toLocaleString('en-US')} left, about ${Math.round(p.onHand / daily)} days at your pace.` : ''}`)}</div>`,
    `${p && p.cost != null && p.qty ? `<button type="button" class="nf127-btn p" onclick="nf126PriceOpen('item', ${nf126J(name)})">Change the price</button>` : ''}${q === 'star' && rop > 0 ? `<button type="button" class="nf127-btn s" onclick="nf126Rop(${nf126J(name)}, ${rop})">Warn me at ${rop} left</button>` : ''}${q === 'sitter' ? `<button type="button" class="nf127-btn s" onclick="nf126StopReorder(${nf126J(name)})">Stop reordering</button>` : ''}`);
  const sh = document.querySelector('#nf126Pop .sl-sheet'); if(sh) sh.classList.add('nf127-pop');
}

/* ---- tab 3: customers and cash ---- */
function nf126MoneyHtml(C){
  const K = C.K, cs = (C.m.customers || []).slice(0, 8), debts = (C.m.utang_top || []).concat(C.m.po_owed_top || []), shopM = C.Q.avgM || (K.margin || 0);
  const card = c => { const cm = c.rev_costed > 0 && c.gp != null ? c.gp / c.rev_costed : null, dbt = debts.find(u => String(u.customer_name).toLowerCase() === String(c.name).toLowerCase()), low = cm != null && cm < shopM * 0.65, late = dbt && (dbt.days || 0) > 30;
    const tag = low && late ? ['r', 'Costly: low margin and pays late'] : late ? ['y', 'Pays late'] : low ? ['y', 'Low margin'] : ['g', 'Good customer'];
    return `<div class="cu ${tag[0]}"><div class="h"><span class="av">${nf126E(String(c.name).split(/\s+/).map(w => w[0]).join('').slice(0, 2).toUpperCase())}</span><div><b>${nf126E(c.name)}</b><span class="tag ${tag[0]}">${tag[1]}</span></div></div>
      <div class="nums"><div><span>Bought</span><b>${nf126P(c.rev)}</b></div><div><span>You earned</span><b>${c.gp != null ? nf126P(c.gp) : '—'}</b></div><div><span>Owes you</span><b class="${late ? 'late' : ''}">${dbt ? nf126P(dbt.bal) : '₱0'}</b>${dbt && dbt.days ? `<small class="${late ? 'late' : ''}">${dbt.days} days</small>` : ''}</div></div>
      ${cm != null ? `<div class="mm"><span>Margin ${nf126Pc(cm * 100, 0)}</span><div class="tr"><i class="${low ? 'lo' : ''}" style="width:${Math.max(4, Math.min(100, cm / Math.max(shopM * 1.6, 0.01) * 100))}%"></i><b style="left:${Math.min(100, shopM / Math.max(shopM * 1.6, 0.01) * 100)}%" title="Shop average"></b></div><small>Line = your shop average (${nf126Pc(shopM * 100, 0)})</small></div>` : ''}
      ${dbt ? `<div class="ac"><button type="button" class="nf127-btn s" onclick="nf126Chase()">Remind</button><button type="button" class="nf127-btn s" onclick="nf126Limits(${nf126J(c.name)})">Set utang limit</button></div>` : ''}</div>`; };
  const tot = K.owed + K.stock, slow = Math.min(K.stock, Number(C.m.slow_value) || 0);
  const wkn = ['', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  return `<section class="nf126-sec"><div class="nf127-sh"><h2>Who earns you money</h2><span>Your biggest customers, and what each one is really worth</span></div>
      ${cs.length ? `<div class="nf127-cus">${cs.map(card).join('')}</div>` : '<div class="nf126-empty"><b>No regular customers recorded yet.</b><span>Put a customer name on sales and delivery orders to see who earns you money.</span></div>'}</section>
    <section class="nf126-sec"><div class="nf127-sh"><h2>Where your cash is sitting</h2><span>${nf126P(tot)} that is not in the drawer or the bank</span></div>
      <div class="nf127-cash">${tot > 0 ? `<div class="bar"><span class="o" style="flex:${Math.max(K.owed, tot * 0.12)}"></span><span class="s" style="flex:${Math.max(K.stock - slow, tot * 0.12)}"></span><span class="d" style="flex:${Math.max(slow, tot * 0.12)}"></span></div>` : ''}
        <div class="tiles"><div class="o"><span>Customers owe you</span><b>${nf126P(K.owed)}</b><small>${K.dso != null ? `${Math.round(K.dso)} days of sales` : ''}${K.over30 ? ` · ${nf126P(K.over30)} over 30 days` : ''}</small></div>
          <div class="s"><span>Stock that sells</span><b>${nf126P(K.stock - slow)}</b><small>${K.dio != null ? `About ${Math.round(K.dio)} days of stock` : ''}</small></div>
          <div class="d"><span>Stock that doesn't sell</span><b>${nf126P(slow)}</b><small>Nothing sold in ${K.days} days</small></div></div>
        ${K.dso != null && K.dso > 21 ? nf126Coach(`If customers paid in 21 days instead of ${Math.round(K.dso)}, <b>${nf126P((K.dso - 21) * K.perDay)}</b> would be back in your hands to buy stock that sells.`) : ''}
        <div class="ac"><button type="button" class="nf127-btn p" onclick="nf126Chase()">See who to chase today</button><button type="button" class="nf127-btn s" onclick="nf126Limits()">Set utang limits</button></div></div></section>
    ${C.wk ? `<section class="nf126-sec"><div class="nf127-sh"><h2>Your week, day by day</h2><span>Average sales on each day</span></div><div class="nf127-wk">${C.wk.w.map(d => `<div class="d ${d === C.wk.lo ? 'lo' : d === C.wk.hi ? 'hi' : ''}"><span class="v">₱${(d.avg / 1000).toFixed(d.avg >= 10000 ? 0 : 1)}k</span><span class="b"><i style="height:${Math.max(6, d.avg / C.wk.hi.avg * 100)}%"></i></span><span class="l">${wkn[d.dow].slice(0, 3)}</span></div>`).join('')}</div>
      ${nf126Coach(`<b>${wkn[C.wk.lo.dow]}</b> is your slowest day, about ${nf126Pc((1 - C.wk.lo.avg / C.wk.avg) * 100, 0)} below average, and <b>${wkn[C.wk.hi.dow]}</b> is your busiest. Use the slow day for restocking and deliveries, or run a one-day bundle to bring people in.`)}</section>` : ''}`;
}

/* ---- tab 4: alerts and emails, all editable right here ---- */
function nf126SetupHtml(C){
  const S = Object.assign({cash_alert: 100, margin_target: 15, margin_alerts: true, weekly_owner: true}, C.m.settings || {});
  let B = {}; try{ B = (nf126Real() && myBusiness.books_settings) || NF126.demoMail || {}; }catch(e){}
  const sw = (id, on) => `<button type="button" id="${id}" class="nf125-sw${on ? ' on' : ''}" role="switch" aria-checked="${!!on}" onclick="this.classList.toggle('on'); this.setAttribute('aria-checked', this.classList.contains('on')); nf127SetDirty()"><i></i></button>`;
  const row = (ic, t, d, ctl) => `<div class="a"><span class="ic">${nf126Ic(NF126I[ic], 22)}</span><div class="tx"><b>${t}</b><span>${d}</span></div><div class="ctl">${ctl}</div></div>`;
  return `<section class="nf126-sec"><div class="nf127-sh"><h2>Alerts that watch for you</h2><span>Sent to the owner, general manager and finance</span></div><div class="nf127-set">
      ${row('cash', 'Cash short', 'Tell me when a drawer closes short by at least this much. You also hear when the same person is short 3 times in 2 weeks.', `<label class="in"><i>₱</i><input id="nf127Cash" type="text" inputmode="decimal" value="${Number(S.cash_alert) || 100}" oninput="nf127SetDirty()" aria-label="Cash short alert amount"></label>`)}
      ${row('tag', 'Margin I aim for', 'The coach and margin alerts use this as your healthy line.', `<label class="in pc"><input id="nf127Mg" type="text" inputmode="decimal" value="${Number(S.margin_target) || 15}" oninput="nf127SetDirty()" aria-label="Target margin"><i>%</i></label>`)}
      ${row('bell', 'Margin alerts', 'When a supplier cost goes up and your price did not follow, with the price that fixes it.', sw('nf127Ma', S.margin_alerts !== false))}
      ${row('calendar', 'Monday summary', 'Last week on one screen every Monday morning, and what to do this week.', sw('nf127Wk', S.weekly_owner !== false))}</div></section>
    <section class="nf126-sec"><div class="nf127-sh"><h2>Emails</h2><span>A short, good-looking email. The buttons to act live in the app.</span></div><div class="nf127-set">
      ${row('mail', 'Monthly coach email', 'On the 1st: your moves for the month, worth in pesos, with a button to each one.', sw('nf127Em', B.email_monthly !== false))}
      ${row('mail', 'Monday summary email', 'Your week in one email every Monday morning.', sw('nf127Ew', B.email_weekly !== false))}
      ${row('mail', 'Alert emails', 'Cash short and margin alerts by email too, not just on your phone.', sw('nf127Ea', B.email_alerts === true))}</div>
      <div class="nf127-save"><button type="button" class="nf127-btn p" id="nf127Save" onclick="nf127SaveSettings()" disabled>Saved</button><button type="button" class="nf127-btn s" onclick="nf126Email()">${nf126Ic(NF126I.mail, 18)}Send me this month's email now</button><button type="button" class="nf127-btn s" onclick="nf126Week()">See last week</button></div></section>
    ${nf127GapsHtml(C)}`;
}
function nf127SetDirty(){ const b = document.getElementById('nf127Save'); if(b){ b.disabled = false; b.textContent = 'Save changes'; } }
async function nf127SaveSettings(){
  const num = id => Number(String((document.getElementById(id) || {}).value || '').replace(/[,₱%\s]/g, '')), on = id => !!(document.getElementById(id) && document.getElementById(id).classList.contains('on'));
  const cash = num('nf127Cash'), mg = num('nf127Mg'), ma = on('nf127Ma'), wk = on('nf127Wk'), em = on('nf127Em'), ew = on('nf127Ew'), ea = on('nf127Ea');
  if(!(cash >= 1 && cash <= 100000)){ showToast('Pick a cash amount from ₱1 to ₱100,000.', 'warn'); return; } if(!(mg >= 1 && mg <= 90)){ showToast('Pick a margin from 1% to 90%.', 'warn'); return; }
  const b = document.getElementById('nf127Save'); if(b){ b.disabled = true; b.textContent = 'Saving…'; }
  if(nf126Real()){ const r1 = await sb.rpc('set_coach_settings', {p_cash_alert: cash, p_margin_target: mg, p_margin_alerts: ma, p_weekly: wk}); const r2 = await sb.rpc('set_email_prefs', {p_monthly: em, p_weekly: ew, p_alerts: ea});
    const err = r1.error || r2.error; if(err){ showToast("Couldn't save: " + err.message, 'error'); if(b){ b.disabled = false; b.textContent = 'Save changes'; } return; }
    try{ myBusiness.books_settings = Object.assign({}, myBusiness.books_settings || {}, {cash_alert: cash, margin_target: mg, margin_alerts: ma, weekly_owner: wk, email_monthly: em, email_weekly: ew, email_alerts: ea}); }catch(e){} }
  else NF126.demoMail = {email_monthly: em, email_weekly: ew, email_alerts: ea};
  if(NF126.data){ NF126.data.settings = {cash_alert: cash, margin_target: mg, margin_alerts: ma, weekly_owner: wk}; NF126.C = nf126Build(NF126.data); }
  if(b){ b.textContent = 'Saved'; } showToast('Saved. The coach uses your new settings from now on.', 'success');
}

/* ---- locked: Free sees the number, Pro gets the how ---- */
function nf126LockedHtml(){
  const t = NF126.teaser || {}, has = t.has_data, f = Number(t.found) || 0, cats = t.cats || [];
  const ic = {price: 'tag', cash: 'cash', collect: 'people', slow: 'box', rise: 'tag', thin: 'star'};
  const rows = cats.length ? cats : [{k: 'price', label: 'Items sold below cost'}, {k: 'collect', label: 'Utang more than 30 days late'}, {k: 'slow', label: 'Stock that did not sell'}];
  return `<section class="nf127-lock"><div class="top"><span class="k">PRO</span><h2>${has && f >= 100 ? `The coach found about <em>${nf126P(f)}</em> leaking this month` : has && cats.length ? `The coach found ${cats.length} place${cats.length === 1 ? '' : 's'} where profit leaks` : 'A profit coach that works from your own numbers'}</h2>
      <p>${has ? "Here's where. Pro shows exactly which items and customers, ranks the fixes, and gives each one a button." : 'Record sales and costs for two weeks, and the coach shows how much leaks and where.'}</p></div>
    <div class="rows">${rows.map(c => `<div class="r"><span class="ic">${nf126Ic(NF126I[ic[c.k] || 'bolt'], 22)}</span><div class="tx"><b>${nf126E(c.label)}</b><span class="lk">${nf126Ic('<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>', 14)}Which ones and how to fix it: Pro</span></div><em>${c.amount != null ? nf126P(c.amount) : c.n ? c.n + ' item' + (c.n === 1 ? '' : 's') : ''}</em></div>`).join('')}</div>
    <ul><li>${nf126Ic(NF126I.check, 18)}Your top 3 moves every month, worth in pesos, with a button for each</li><li>${nf126Ic(NF126I.check, 18)}Alerts when cash comes up short or a cost eats your margin</li><li>${nf126Ic(NF126I.check, 18)}Who to chase today, and a Monday summary of your week</li></ul>
    <div class="ac"><button type="button" class="nf127-btn p" onclick="nf26OpenPlans('pro')">Get Pro · ₱990 a month</button><span>Free keeps recording everything. Pro thinks and chases for you.</span></div></section>`;
}

/* ---------- actions ---------- */
async function nf126Mark(k, status){
  const C = NF126.C; const x = C && C.M.find(m => m.key === k); const prev = NF126.acts[k] ? Object.assign({}, NF126.acts[k]) : null;
  NF126.acts[k] = {status, at: new Date().toISOString()}; nf126Repaint();
  if(nf126Real()){ try{ const {error} = await sb.rpc('coach_set_action', {p_key: k, p_status: status, p_title: x ? x.title.slice(0, 160) : null, p_worth: x ? Math.round(x.worth) : null}); if(error) throw error; }catch(e){ if(prev) NF126.acts[k] = prev; else delete NF126.acts[k]; nf126Repaint(); showToast("Couldn't save that: " + (e.message || e), 'error'); return; } }
  if(status !== 'open' && typeof nf84Undo === 'function') nf84Undo(status === 'done' ? 'Marked done.' : 'Moved to not now.', () => nf126Mark(k, prev ? prev.status : 'open'));
}
function nf126Repaint(){ if(!document.querySelector('#page-coach.active')) return; const t = document.getElementById('nf126Tab'); if(t && NF126.C){ const y = window.scrollY; t.innerHTML = nf126TabHtml(NF126.C); try{ window.scrollTo(0, y); }catch(e){} } }
function nf126Copy(k){
  const C = NF126.C, x = C && C.M.find(m => m.key === k); if(!x || !x.script) return;
  const done = () => showToast('Copied. Paste it in Viber or Messenger.', 'success');
  try{ navigator.clipboard.writeText(x.script).then(done, () => nf126CopyFallback(x.script, done)); }catch(e){ nf126CopyFallback(x.script, done); }
}
function nf126CopyFallback(t, done){ const a = document.createElement('textarea'); a.value = t; a.style.position = 'fixed'; a.style.opacity = '0'; document.body.appendChild(a); a.select(); try{ document.execCommand('copy'); done(); }catch(e){ showToast('Long-press to copy: ' + t.slice(0, 60) + '…'); } a.remove(); }

// price changes: one popup, live math, undo
const NF126PP = {rows: [], key: null, tell: false};
function nf126PriceOpen(key, name){
  const C = NF126.C; if(!C) return; let rows = [];
  if(key === 'items'){ rows = String(name || '').split('\u0001').map(n => C.P.find(x => x.name === n)).filter(p => p && p.cost != null).map(p => ({name: p.name, cost: p.cost, price: p.price, qty: p.qty, sug: p.mg != null && p.mg < C.tgt ? nf126R5(p.cost / (1 - C.tgt)) : nf126R5(p.price * 1.02)})); }
  else if(key === 'item'){ const p = C.P.find(x => x.name === name); if(!p) return; const sug = p.mg != null && p.mg < C.tgt ? nf126R5(p.cost / (1 - C.tgt)) : nf126R5(p.price * 1.02); rows = [{name: p.name, cost: p.cost, price: p.price, qty: p.qty, sug}]; }
  else if(key === 'slow'){ rows = C.Q.dead.filter(d => d.p || d.onHand).slice(0, 4).map(d => { const inv = (typeof inventoryData !== 'undefined' ? inventoryData : []).find(i => i.name === d.name) || {}; const cost = d.p ? d.p.cost : (Number(inv.unitCost) || (d.onHand ? d.value / d.onHand : 0)); const price = d.p ? d.p.price : (Number(inv.sellPrice) || cost * 1.15); return {name: d.name, cost, price, qty: 0, sug: nf126R5(cost * 1.03)}; }); }
  else { const x = C.M.find(m => m.key === key); rows = x && x.prices ? x.prices.map(r => Object.assign({}, r)) : []; }
  if(!rows.length) return;
  NF126PP.rows = rows.map(r => Object.assign(r, {v: r.sug})); NF126PP.key = key; NF126PP.tell = false;
  const canTell = nf126Real() && (typeof myCatalog !== 'undefined' && myCatalog || []).some(c => rows.some(r => r.name === c.product));
  nf45Pop('nf126Pop', rows.length === 1 ? `New price for ${nf126E(rows[0].name)}` : 'Set the new prices', `<div class="nf126-pp" id="nf126PP">${NF126PP.rows.map((r, i) => nf126PriceRow(r, i)).join('')}</div>
    ${canTell ? `<label class="nf126-tell"><input type="checkbox" onchange="NF126PP.tell=this.checked"> Also tell my regular buyers. Their price changes in 7 days.</label>` : ''}
    <p class="nf126-pn">Changes your selling price in Stock now. Past sales keep their old price.</p>`,
    `<button type="button" class="btn btn-outline" onclick="slClose('nf126Pop')">Cancel</button><button type="button" class="btn btn-primary" id="nf126PPSave" onclick="nf126PriceSave()">Save ${rows.length === 1 ? 'the new price' : rows.length + ' prices'}</button>`);
  nf126PriceLive();
}
function nf126PriceRow(r, i){
  const opts = [];
  if(r.cost){ [Math.round(NF126.C.tgt * 100), 25].forEach(t => { const v = nf126R5(r.cost / (1 - t / 100)); if(v > r.price && !opts.some(o => o[0] === v)) opts.push([v, `${t}% margin`]); }); }
  [r.price < 100 ? 2 : r.price < 300 ? 5 : 10].forEach(s => { const v = Math.round(r.price + s); if(!(r.cost && v <= r.cost) && !opts.some(o => o[0] === v)) opts.unshift([v, '+' + nf126P(s)]); });
  if(r.sug && !opts.some(o => o[0] === r.sug)) opts.unshift([r.sug, 'Suggested']);
  return `<div class="r" data-i="${i}"><div class="hd"><b>${nf126E(r.name)}</b><span>Now ${nf126P(r.price)}${r.cost ? ` · cost ${nf126P(r.cost)}` : ''}</span></div>
    <div class="ch">${opts.slice(0, 4).map(o => `<button type="button" class="${Math.abs(r.v - o[0]) < 0.01 ? 'on' : ''}" onclick="nf126PriceSet(${i}, ${o[0]})">${nf126P(o[0])}<small>${nf126E(o[1])}</small></button>`).join('')}
      <label class="in"><i>₱</i><input type="text" inputmode="decimal" value="${r.v}" aria-label="New price for ${nf126E(r.name)}" oninput="nf126PriceType(${i}, this.value)"></label></div>
    <div class="lv" id="nf126Lv${i}"></div></div>`;
}
function nf126PriceSet(i, v){ const r = NF126PP.rows[i]; if(!r) return; r.v = v; const el = document.querySelector(`#nf126PP .r[data-i="${i}"]`); if(el) el.outerHTML = nf126PriceRow(r, i); nf126PriceLive(); }
function nf126PriceType(i, s){ const r = NF126PP.rows[i]; if(!r) return; r.v = Number(String(s).replace(/[,₱\s]/g, '')) || 0; document.querySelectorAll(`#nf126PP .r[data-i="${i}"] .ch button`).forEach(b => b.classList.remove('on')); nf126PriceLive(); }
function nf126PriceLive(){
  let n = 0; NF126PP.rows.forEach((r, i) => { const el = document.getElementById('nf126Lv' + i); if(!el) return; const v = r.v; if(!(v > 0)){ el.innerHTML = '<span class="w">Type a price.</span>'; return; }
    if(Math.abs(v - r.price) >= 0.01) n++;
    const mg = r.cost ? (v - r.cost) / v : null, mo = NF126.C ? NF126.C.K.mo : 1, extra = r.qty ? r.qty * mo * (v - r.price) : null, u = r.cost ? r.price - r.cost : null, d = v - r.price;
    const be = u != null && d > 0 && u + d > 0 ? d / (u + d) : null;
    el.innerHTML = `${mg != null ? `<span class="${mg < 0 ? 'neg' : mg < NF126.C.tgt ? 'lo' : 'ok'}">Margin ${nf126Pc(mg * 100)}</span>` : ''}${extra && Math.abs(extra) >= 1 ? `<span>${extra >= 0 ? '+' : '−'}${nf126P(Math.abs(extra)).slice(0)} a month at the same sales</span>` : ''}${be != null && u > 0 ? `<span>Still worth it if you sell up to ${Math.round(be * 100)}% fewer</span>` : ''}${v < r.cost ? '<span class="neg">Below cost</span>' : ''}`; });
  const b = document.getElementById('nf126PPSave'); if(b){ b.disabled = !n; b.textContent = n ? `Save ${n === 1 ? 'the new price' : n + ' prices'}` : 'No change yet'; }
}
async function nf126PriceSave(){
  const ch = NF126PP.rows.filter(r => r.v > 0 && Math.abs(r.v - r.price) >= 0.01); if(!ch.length) return;
  const inv = typeof inventoryData !== 'undefined' ? inventoryData : [], cat = typeof myCatalog !== 'undefined' && myCatalog ? myCatalog : [], before = [];
  const miss = [];
  ch.forEach(r => { const it = inv.find(i => i.name === r.name), c = cat.find(x => x.product === r.name); if(!it && !c){ miss.push(r.name); return; } before.push({name: r.name, it: it ? it.sellPrice : undefined, c: c ? c.price : undefined});
    if(it){ try{ bkSetItemNumber(r.name, 'sellPrice', r.v); }catch(e){ it.sellPrice = r.v; } } if(c && !NF126PP.tell) c.price = r.v; });
  if(miss.length === ch.length){ showToast(`${miss.join(', ')} ${miss.length > 1 ? 'are' : 'is'} not in your Stock or price list yet. Add ${miss.length > 1 ? 'them' : 'it'} in Stock first.`, 'warn'); return; }
  try{ if(typeof scheduleNiftiSave === 'function') scheduleNiftiSave(); }catch(e){}
  if(NF126PP.tell && nf126Real()){ try{ const eff = addDaysIso(APP_TODAY, 7); const {error} = await sb.rpc('announce_price_changes', {p_changes: ch.filter(r => cat.some(c => c.product === r.name)).map(r => ({product: r.name, new_price: r.v})), p_effective: eff, p_note: null, p_buyers: null}); if(error) throw error; try{ priceChangesCache = null; }catch(e){} }catch(e){ showToast('Prices saved. Telling buyers failed: ' + (e.message || e), 'warn'); } }
  slClose('nf126Pop');
  const k = NF126PP.key, C = NF126.C;
  ch.forEach(r => { const p = C && C.P.find(x => x.name === r.name); if(p){ p.list = r.v; } });
  if(k && k !== 'item' && C && C.M.some(m => m.key === k) && nf126St(k) !== 'done') await nf126Mark(k, 'done');
  const undo = () => { before.forEach(b => { const it = inv.find(i => i.name === b.name), c = cat.find(x => x.product === b.name); if(it && b.it !== undefined){ try{ bkSetItemNumber(b.name, 'sellPrice', b.it); }catch(e){ it.sellPrice = b.it; } } if(c && b.c !== undefined) c.price = b.c; }); try{ scheduleNiftiSave(); }catch(e){} if(k && k !== 'item') nf126Mark(k, 'open'); showToast('Prices put back.', 'success'); };
  const okN = ch.length - miss.length, one = ch.find(r => !miss.includes(r.name));
  if(typeof nf84Undo === 'function') nf84Undo(`${okN === 1 ? one.name + ' now sells at ' + nf126P(one.v) : okN + ' prices updated'}.${NF126PP.tell ? ' Buyers are told today.' : ''}${miss.length ? ` Not in Stock yet: ${miss.join(', ')}.` : ''}`, undo, 10); else showToast('Saved.', 'success');
}
async function nf126Rop(name, n){
  const it = (typeof inventoryData !== 'undefined' ? inventoryData : []).find(i => i.name === name); if(!it){ showToast('Add this item to Stock first.', 'warn'); return; }
  const prev = {rop: it.rop, on: it.ropEnabled}; it.rop = n; it.ropEnabled = true;
  if(nf126Real() && it.id){ const {error} = await sb.from('inventory_items').update({rop: n, rop_enabled: true}).eq('id', it.id); if(error){ it.rop = prev.rop; it.ropEnabled = prev.on; showToast("Couldn't save: " + error.message, 'error'); return; } }
  try{ slClose('nf126Pop'); }catch(e){} if(nf126St('oos') !== 'done' && NF126.C && NF126.C.M.some(m => m.key === 'oos' && m.item === name)) await nf126Mark('oos', 'done');
  nf84Undo(`Nifti warns you when ${name} gets to ${n}.`, async () => { it.rop = prev.rop; it.ropEnabled = prev.on; if(nf126Real() && it.id) await sb.from('inventory_items').update({rop: prev.rop || 0, rop_enabled: prev.on !== false}).eq('id', it.id); });
}
async function nf126StopReorder(name){
  const C = NF126.C; const names = name ? [name] : (C ? C.Q.dead.map(d => d.name) : []); const inv = typeof inventoryData !== 'undefined' ? inventoryData : [];
  const items = names.map(n => inv.find(i => i.name === n)).filter(Boolean); if(!items.length){ showToast('These items are not in Stock.', 'warn'); return; }
  const prev = items.map(i => ({i, on: i.ropEnabled}));
  for(const i of items){ i.ropEnabled = false; if(nf126Real() && i.id){ const {error} = await sb.from('inventory_items').update({rop_enabled: false}).eq('id', i.id); if(error){ showToast("Couldn't save: " + error.message, 'error'); return; } } }
  try{ slClose('nf126Pop'); }catch(e){}
  nf84Undo(`No more reorder reminders for ${items.length === 1 ? items[0].name : items.length + ' items'}.`, async () => { for(const p of prev){ p.i.ropEnabled = p.on; if(nf126Real() && p.i.id) await sb.from('inventory_items').update({rop_enabled: p.on !== false}).eq('id', p.i.id); } });
}
function nf126Costs(){
  const C = NF126.C, inv = typeof inventoryData !== 'undefined' ? inventoryData : [];
  const sold = C ? C.P.filter(p => p.cogs == null && p.qty > 0).map(p => p.name) : [];
  let list = inv.filter(i => !(Number(i.unitCost) > 0) && sold.includes(i.name)); if(!list.length) list = inv.filter(i => !(Number(i.unitCost) > 0)); list = list.slice(0, 12);
  if(!list.length){ const notIn = sold.filter(n => !inv.some(i => i.name === n)); showToast(notIn.length ? `${notIn.slice(0, 3).join(', ')} ${notIn.length > 1 ? 'are' : 'is'} not in Stock. Add ${notIn.length > 1 ? 'them' : 'it'} there with the cost.` : 'Every item in Stock has a cost.', notIn.length ? 'warn' : 'success'); return; }
  nf45Pop('nf126Pop', 'Add the missing costs', `<p class="nf126-pn">What you pay your supplier for one. The coach and your profit use it from today.</p><div class="nf126-cs">${list.map((i, k) => `<label><span>${nf126E(i.name)}${i.sellPrice ? `<small>sells at ${nf126P(i.sellPrice)}</small>` : ''}</span><span class="in"><i>₱</i><input type="text" inputmode="decimal" data-n="${nf126E(i.name)}" aria-label="Cost of ${nf126E(i.name)}" placeholder="0"></span></label>`).join('')}</div>`,
    `<button type="button" class="btn btn-outline" onclick="slClose('nf126Pop')">Cancel</button><button type="button" class="btn btn-primary" onclick="nf126CostsSave()">Save costs</button>`);
}
function nf126CostsSave(){ let n = 0; document.querySelectorAll('#nf126Pop .nf126-cs input').forEach(el => { const v = Number(String(el.value).replace(/[,₱\s]/g, '')); if(v > 0){ try{ bkSetItemNumber(el.dataset.n, 'unitCost', v); n++; }catch(e){} } });
  slClose('nf126Pop'); if(n){ showToast(`${n} cost${n > 1 ? 's' : ''} saved. Refreshing your coach…`, 'success'); if(nf126Real()) setTimeout(nf126Reload, 1500); } }

// who to chase: the ladder of friendly → firm → call → final
function nf126Ladder(){
  let cs = []; try{ cs = nf82Custs(); }catch(e){ cs = []; }
  const step = g => { const d = g.maxLate == null ? -1 : g.maxLate; return d <= 0 ? 0 : d <= 7 ? 1 : d <= 14 ? 2 : d <= 30 ? 3 : 4; };
  return cs.filter(g => g.total >= 1).map(g => Object.assign(g, {step: step(g)})).sort((a, b) => b.step - a.step || b.total - a.total);
}
const NF126_STEPS = [['Coming due', 'A friendly heads-up before the due date.', 'g'], ['Friendly nudge', 'A few days late. A light reminder with the pay link.', 'g'], ['Firm reminder', 'Over a week late. Clear amount, clear date.', 'y'], ['Call them', 'Two weeks or more. Call and agree a date they commit to.', 'o'], ['Final notice', 'Over 30 days. Hold new utang until they pay part.', 'r']];
async function nf126Chase(){
  try{ if(typeof bkLoad === 'function' && !BK.loaded) await bkLoad(); if(typeof nf82GLoad === 'function') await nf82GLoad(); }catch(e){}
  const L = nf126Ladder().filter(g => g.step > 0); const pro = (() => { try{ return hasFeature('chase_ladder'); }catch(e){ return true; } })();
  if(!pro && nf126Real()){ nf26OpenPlans('pro'); return; }
  const body = L.length ? `<div class="nf126-lad">${[4, 3, 2, 1].map(s => { const gs = L.filter(g => g.step === s); if(!gs.length) return ''; const st = NF126_STEPS[s];
      return `<div class="st s-${st[2]}"><div class="sh"><b>${st[0]}</b><span>${st[1]}</span></div>${gs.slice(0, 6).map(g => `<div class="r"><div class="w"><b>${nf126E(g.name)}</b><small>${g.maxLate} day${g.maxLate === 1 ? '' : 's'} late</small></div><em>${nf126P(g.total)}</em><button type="button" class="btn ${s >= 3 ? 'btn-primary' : 'btn-outline'} sm" onclick="slClose('nf126Pop'); nf82Remind('${g.id}')">${s === 3 ? 'Message, then call' : 'Remind'}</button>${s === 4 && g.src === 'ut' ? `<button type="button" class="btn btn-outline sm" onclick="nf126Limits(${nf126J(g.name)})">Hold utang</button>` : ''}</div>`).join('')}</div>`; }).join('')}</div>`
    : '<div class="nf126-empty"><b>Nobody is late right now.</b><span>When someone passes their due date, they show up here on the right step.</span></div>';
  nf45Pop('nf126Pop', 'Who to chase today', `<p class="nf126-pn">Each step gets firmer by itself. The message already matches the step, so you just send it.</p>${body}`, '', {wide: true});
}
function nf126Limits(name){
  let cs = []; try{ cs = nf82Custs().filter(g => g.src === 'ut'); }catch(e){}
  const list = name ? [{name}] : cs.sort((a, b) => b.total - a.total).slice(0, 6);
  if(!list.length){ showToast('No customers with utang right now.', 'success'); return; }
  nf45Pop('nf126Pop', name ? `Utang limit for ${nf126E(name)}` : 'Set utang limits', `<p class="nf126-pn">When a new sale would push someone over their limit, Nifti warns whoever is selling. You can still allow it.</p><div class="nf126-cs">${list.map(g => { let lim = 0; try{ lim = nf82UtLimit(g.name); }catch(e){} const owes = g.total != null ? g.total : (() => { try{ return nf82UtOwes(g.name); }catch(e){ return 0; } })();
      return `<label><span>${nf126E(g.name)}<small>owes ${nf126P(owes)}</small></span><span class="in"><i>₱</i><input type="text" inputmode="decimal" data-n="${nf126E(g.name)}" value="${lim || ''}" placeholder="No limit" aria-label="Utang limit for ${nf126E(g.name)}"></span></label>`; }).join('')}</div>`,
    `<button type="button" class="btn btn-outline" onclick="slClose('nf126Pop')">Cancel</button><button type="button" class="btn btn-primary" onclick="nf126LimitsSave()">Save limits</button>`);
}
async function nf126LimitsSave(){
  const per = Object.assign({}, (typeof bkSettings === 'function' ? bkSettings().utang_limits : {}) || {}); let n = 0;
  document.querySelectorAll('#nf126Pop .nf126-cs input').forEach(el => { const v = Math.max(0, Math.round(Number(String(el.value).replace(/[,₱\s]/g, '')) || 0)), k = nf82Norm(el.dataset.n); if(v > 0) per[k] = v; else delete per[k]; n++; });
  if(await bkSaveSettings({utang_limits: per})){ slClose('nf126Pop'); showToast('Utang limits saved.', 'success'); try{ nf82Repaint(); }catch(e){} }
}
function nf126Alerts(){
  const S = (NF126.C && NF126.C.m.settings) || {cash_alert: 100, margin_target: 15, margin_alerts: true, weekly_owner: true};
  nf45Pop('nf126Pop', 'Alerts', `<div class="nf126-af">
    <label><span><b>Cash short alert</b><small>Tell me when a drawer is short by at least</small></span><span class="in"><i>₱</i><input id="nf126ACash" type="text" inputmode="decimal" value="${Number(S.cash_alert) || 100}"></span></label>
    <label><span><b>Margin I aim for</b><small>Warn me when a cost increase drops an item under</small></span><span class="in pc"><input id="nf126AMg" type="text" inputmode="decimal" value="${Number(S.margin_target) || 15}"><i>%</i></span></label>
    <div class="tg"><span><b>Margin alerts</b><small>When a supplier cost goes up and the price didn't follow</small></span><button type="button" class="nf125-sw${S.margin_alerts === false ? '' : ' on'}" role="switch" aria-checked="${S.margin_alerts !== false}" onclick="this.classList.toggle('on'); this.setAttribute('aria-checked', this.classList.contains('on'))" id="nf126AMa"><i></i></button></div>
    <div class="tg"><span><b>Weekly owner summary</b><small>Every Monday morning</small></span><button type="button" class="nf125-sw${S.weekly_owner === false ? '' : ' on'}" role="switch" aria-checked="${S.weekly_owner !== false}" onclick="this.classList.toggle('on'); this.setAttribute('aria-checked', this.classList.contains('on'))" id="nf126AWk"><i></i></button></div></div>`,
    `<button type="button" class="btn btn-outline" onclick="slClose('nf126Pop')">Cancel</button><button type="button" class="btn btn-primary" onclick="nf126AlertsSave()">Save</button>`);
}
async function nf126AlertsSave(){
  const num = id => Number(String((document.getElementById(id) || {}).value || '').replace(/[,₱%\s]/g, ''));
  const cash = num('nf126ACash'), mg = num('nf126AMg'), ma = document.getElementById('nf126AMa').classList.contains('on'), wk = document.getElementById('nf126AWk').classList.contains('on');
  if(!(cash >= 1 && cash <= 100000)){ showToast('Pick a cash amount from ₱1 to ₱100,000.', 'warn'); return; } if(!(mg >= 1 && mg <= 90)){ showToast('Pick a margin from 1% to 90%.', 'warn'); return; }
  if(nf126Real()){ const {error} = await sb.rpc('set_coach_settings', {p_cash_alert: cash, p_margin_target: mg, p_margin_alerts: ma, p_weekly: wk}); if(error){ showToast("Couldn't save: " + error.message, 'error'); return; } try{ myBusiness.books_settings = Object.assign({}, myBusiness.books_settings || {}, {cash_alert: cash, margin_target: mg, margin_alerts: ma, weekly_owner: wk}); }catch(e){} }
  if(NF126.data){ NF126.data.settings = {cash_alert: cash, margin_target: mg, margin_alerts: ma, weekly_owner: wk}; NF126.C = nf126Build(NF126.data); }
  slClose('nf126Pop'); showToast('Alerts saved.', 'success'); nf126Repaint();
}

/* ---- email: a short, readable copy for reference; the buttons live in the app ---- */
function nf126Text(C){
  const K = C.K, L = [], name = (C.m.business || {}).name || (nf126Real() ? myBusiness.name : 'your shop');
  L.push(`# Your profit coach: ${name}`);
  L.push(`${nf126Day(C.m.from)} to ${nf126Day(C.m.to)}, compared with the ${K.days} days before.`);
  L.push(`## The short version\nOut of every ₱100 you sold, you kept ${K.keep == null ? 'an unknown amount (add item costs)' : nf126P(K.keep)}.${C.top.length ? ` Your ${C.top.length} moves below add about ${nf126P(C.top.reduce((a, x) => a + x.worth, 0))} a month.` : ''}`);
  L.push(`## Your numbers\n• Sales: ${nf126P(K.sales)}${K.salesChg != null ? ` (${K.salesChg >= 0 ? 'up' : 'down'} ${Math.abs(Math.round(K.salesChg))}%)` : ''}\n• Gross margin: ${K.margin != null ? nf126Pc(K.margin * 100) : '—'}\n• Running costs: ${nf126P(K.opex)}\n• Profit after costs: ${K.profit != null ? nf126P(K.profit) : '—'}\n• Owed to you: ${nf126P(K.owed)}${K.dso != null ? ` (${Math.round(K.dso)} days of sales)` : ''}`);
  if(C.top.length) L.push('## Your moves this month\n' + C.top.map((x, i) => `${i + 1}. ${x.title}. ${x.how}${x.worth >= 50 ? ` Worth about ${nf126P(x.worth)} a month.` : ''}`).join('\n'));
  if(C.rest.length) L.push('## Also worth doing\n' + C.rest.slice(0, 4).map(x => `• ${x.title}.`).join('\n'));
  return L.join('\n\n');
}
async function nf126Email(){
  const C = NF126.C; if(!C) return;
  if(!nf126Real()){ showToast('In your own account, this emails the report to your login email. (Demo)', 'success'); return; }
  const b = document.querySelector('.nf126-mail'); if(b){ b.disabled = true; b.dataset.t = b.innerHTML; b.textContent = 'Sending…'; }
  try{ const {data, error} = await sb.functions.invoke('checkup-email', {body: {self: true, text: nf126Text(C), days: NF126.days}}); if(error) throw error; if(data && data.error) throw new Error(data.error); showToast(`Sent to ${data && data.to ? data.to : 'your email'}.`, 'success'); }
  catch(e){ let msg = e.message || String(e); try{ if(e.context && e.context.json){ const j = await e.context.json(); if(j && j.error) msg = j.error; } }catch(er){} showToast("Couldn't email it: " + msg, 'error'); }
  if(b){ b.disabled = false; b.innerHTML = b.dataset.t || 'Email me this'; }
}

/* ---------- weekly owner summary (Pro): last week in one popup ---------- */
function nf126WeekData(){
  const mon = (() => { const d = new Date(APP_TODAY + 'T00:00:00'); const k = (d.getDay() + 6) % 7; d.setDate(d.getDate() - k - 7); return d.toLocaleDateString('en-CA'); })();
  const sun = addDaysIso(mon, 6), pmon = addDaysIso(mon, -7), psun = addDaysIso(mon, -1), inv = typeof inventoryData !== 'undefined' ? inventoryData : [];
  const cost = n => { const i = inv.find(x => x.name === n); return i && Number(i.unitCost) > 0 ? Number(i.unitCost) : null; };
  const wk = (a, b) => { const r = {sales: 0, gp: 0, rc: 0, items: {}, exp: 0, short: 0, n: 0};
    (BK.sales || []).filter(s => !s.voidedAt && s.date >= a && s.date <= b).forEach(s => { r.sales += Number(s.total) || 0; r.n++; try{ r.paid = (r.paid || 0) + Math.max(0, (Number(s.total) || 0) - bkSaleBalance(s)); }catch(e){} (s.lines || []).forEach(l => { const nm = l.product || l.name, q = Number(l.qty) || 0, pr = Number(l.unitPrice != null ? l.unitPrice : l.price) || 0, c = cost(nm); const it = r.items[nm] || (r.items[nm] = {q: 0, rev: 0, gp: 0}); it.q += q; it.rev += q * pr; if(c != null){ it.gp += q * (pr - c); r.gp += q * (pr - c); r.rc += q * pr; } }); });
    (BK.expenses || []).filter(e => !e.deletedAt && e.date >= a && e.date <= b && !['Owner took money', 'Cash to bank', 'Owner put in cash'].includes(e.category)).forEach(e => { r.exp += Number(e.amount) || 0; });
    (BK.counts || []).filter(c => c.day >= a && c.day <= b && c.difference < 0).forEach(c => { r.short += -c.difference; }); return r; };
  return {mon, sun, cur: wk(mon, sun), prev: wk(pmon, psun)};
}
async function nf126Week(){
  if(nf126Real()){ let ok = true; try{ ok = hasFeature('weekly_owner'); }catch(e){} if(!ok){ nf26OpenPlans('pro'); return; } }
  try{ if(typeof bkLoad === 'function' && !BK.loaded) await bkLoad(); }catch(e){}
  let srv = null; if(nf126Real()){ try{ const {data} = await sb.rpc('my_weekly_recap', {p_offset: 1}); srv = data; }catch(e){} }
  const W = nf126WeekData(), c = W.cur, p = W.prev, ordersV = srv && srv.sell ? Number(srv.sell.orders_value) || 0 : 0, collected = (srv && srv.sell ? Number(srv.sell.collected) || 0 : 0) + (c.paid || 0);
  let owed = srv && srv.sell ? Number(srv.sell.owed_now) || 0 : 0; try{ owed += nf82Custs().filter(g => g.src === 'ut').reduce((a, g) => a + g.total, 0); }catch(e){}
  const sales = c.sales + ordersV, mg = c.rc > 0 ? c.gp / c.rc : null, items = Object.entries(c.items).sort((a, b) => b[1].gp - a[1].gp), best = items[0];
  const mover = Object.entries(c.items).map(([n, v]) => ({n, d: v.q - ((p.items[n] || {}).q || 0)})).sort((a, b) => Math.abs(b.d) - Math.abs(a.d))[0];
  const chg = (a, b) => b > 0 ? Math.round((a - b) / b * 100) : null, ch = chg(c.sales, p.sales);
  const tile = (l, v, s, cls) => `<div class="t ${cls || ''}"><span>${l}</span><b>${v}</b>${s ? `<small>${s}</small>` : ''}</div>`;
  const todo = []; if(NF126.C){ NF126.C.top.filter(x => nf126St(x.key) !== 'done').slice(0, 3).forEach(x => todo.push(x.title)); }
  if(!todo.length){ if(c.short > 0) todo.push(`Look into the ${nf126P(c.short)} cash short last week`); if(owed) todo.push(`Chase the oldest of the ${nf126P(owed)} owed to you`); todo.push('Count the drawer every day this week'); }
  nf45Pop('nf126Pop', `Your week: ${nf126Day(W.mon)} – ${nf126Day(W.sun)}`, `<div class="nf126-wkp">
    <div class="hd"><span>Sales last week</span><b>${nf126P(sales)}</b>${ch != null ? `<em class="${ch >= 0 ? 'up' : 'dn'}">${nf126Ic(ch >= 0 ? NF126I.up : NF126I.down, 14)}${Math.abs(ch)}% vs the week before</em>` : ''}</div>
    <div class="ts">${tile('Kept on sales', c.rc > 0 ? nf126P(c.gp) : '—', mg != null ? nf126Pc(mg * 100) + ' margin' : 'Add item costs')}${tile('Running costs', nf126P(c.exp), p.exp ? `${nf126P(p.exp)} the week before` : '')}${tile('Collected', nf126P(collected), owed ? nf126P(owed) + ' still owed' : 'Nobody owes you')}${tile('Cash short', nf126P(c.short), c.short > 0 ? 'Check who closed' : 'All counts matched', c.short > 0 ? 'bad' : 'good')}</div>
    ${best ? `<div class="ln">${nf126Ic(NF126I.star, 16)}<span><b>Best earner:</b> ${nf126E(best[0])}, ${nf126P(best[1].gp)} kept on ${best[1].q} sold</span></div>` : ''}
    ${mover && mover.d ? `<div class="ln">${nf126Ic(mover.d > 0 ? NF126I.up : NF126I.down, 16)}<span><b>Biggest change:</b> ${nf126E(mover.n)}, ${mover.d > 0 ? '+' : '−'}${Math.abs(mover.d)} vs the week before</span></div>` : ''}
    <div class="todo"><b>This week, do these</b>${todo.slice(0, 3).map((t, i) => `<span><i>${i + 1}</i>${nf126E(t)}</span>`).join('')}</div></div>`,
    `<button type="button" class="btn btn-primary" onclick="slClose('nf126Pop'); nf126Go('coach')">Open profit coach</button>`);
}
function nf126WeekHash(){ if(location.hash !== '#week') return; try{ history.replaceState(null, '', location.pathname + location.search); }catch(e){} setTimeout(() => { try{ nf126Week(); }catch(e){} }, 1200); }
window.addEventListener('hashchange', nf126WeekHash); setTimeout(nf126WeekHash, 2600);

/* ---------- entry points: Money page card (with the Free teaser), Home card on Mondays, Getting paid ladder ---------- */
function nf126Nav(){ try{ const sb = document.querySelector('.sidebar'); if(!sb || sb.querySelector('.nav-item[data-page="coach"]')) return; const ref = sb.querySelector('.nav-item[data-page="money"]'); if(!ref) return;
  const it = document.createElement('div'); it.className = 'nav-item'; it.dataset.page = 'coach'; it.setAttribute('onclick', "go('coach')"); it.style.position = 'relative';
  it.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">${NF126I.coach}</svg><span>Profit coach</span>`; ref.parentNode.insertBefore(it, ref.nextSibling);
  const box = sb.querySelector('.nf19-nav'); if(box) box.dataset.k = ''; try{ nf20Menu(); }catch(e){} try{ nf26MenuLocks(); }catch(e){} }catch(e){} }
function nf126MoneyCard(){
  try{ const pg = document.querySelector('#page-money.active'); if(!pg) return; pg.querySelectorAll('.nf125-ckc').forEach(x => x.remove()); if(pg.querySelector('.nf126-ckc') || !nf126Admin()) return;
    const head = pg.querySelector(':scope > .page-head') || pg.firstElementChild; if(!head) return; const locked = nf126Real() && !nf126Pro();
    const el = document.createElement('div'); el.className = 'nf126-ckc'; el.innerHTML = `<span class="ic">${nf126Ic(NF126I.coach, 22)}</span><div class="tx"><b>Profit coach</b><span id="nf126CkTx">${locked ? 'See how much of each sale you keep, and where it leaks.' : 'Your moves this month, ranked by pesos, with a button for each.'}</span></div><button type="button" class="btn btn-primary" onclick="nf126Go('coach')">${locked ? 'See what it found' : 'Open my coach'}</button>`;
    head.insertAdjacentElement('afterend', el);
    if(locked){ sb.rpc('my_profit_teaser').then(({data}) => { NF126.teaser = data; const t = document.getElementById('nf126CkTx'); if(t && data && data.has_data && Number(data.found) >= 100) t.textContent = `It found about ${nf126P(data.found)} in ${data.fixes} place${data.fixes === 1 ? '' : 's'} this month. Pro shows where.`; }).catch(() => {}); }
  }catch(e){} }
function nf126HomeCard(){
  try{ const pg = document.querySelector('#page-dashboard.active'); if(!pg || !nf126Admin()) return; const day = new Date(APP_TODAY + 'T00:00:00').getDay();
    const old = pg.querySelector('.nf126-hc'); if(day !== 1 && day !== 2){ if(old) old.remove(); return; } if(old) return;
    let pro = true; try{ pro = !nf126Real() || hasFeature('weekly_owner'); }catch(e){} if(!pro) return;
    const head = pg.querySelector(':scope > .page-head') || pg.firstElementChild; if(!head) return;
    const el = document.createElement('div'); el.className = 'nf126-hc'; el.innerHTML = `<span class="ic">${nf126Ic(NF126I.calendar, 20)}</span><div class="tx"><b>Your week in one screen</b><span>Last week's sales, what you kept, and what to do this week.</span></div><button type="button" class="btn btn-primary" onclick="nf126Week()">See last week</button><button type="button" class="x" aria-label="Hide" onclick="this.parentElement.remove()">✕</button>`;
    head.insertAdjacentElement('afterend', el); }catch(e){} }
function nf126LadderCard(){
  try{ const pg = document.querySelector('#page-collections.active'); if(!pg || !booksCanSeeTotals()) return; const old = pg.querySelector('.nf126-lc');
    const L = nf126Ladder(); const late = L.filter(g => g.step > 0); const sig = late.map(g => g.id + g.step).join('|'); if(old && old.dataset.s === sig) return;
    let pro = true; try{ pro = !nf126Real() || hasFeature('chase_ladder'); }catch(e){}
    const el = old || document.createElement('div'); el.className = 'nf126-lc'; el.dataset.s = sig;
    const cnt = s => late.filter(g => g.step === s), amt = s => cnt(s).reduce((a, g) => a + g.total, 0);
    el.innerHTML = `<div class="hd"><span class="ic">${nf126Ic(NF126I.ladder, 20)}</span><div><b>Who to chase today</b><span>${late.length ? `${late.length} late · ${nf126P(late.reduce((a, g) => a + g.total, 0))}` : 'Nobody is late right now'}</span></div>${pro ? `<button type="button" class="btn btn-primary" onclick="nf126Chase()"${late.length ? '' : ' disabled'}>Open the list</button>` : `<button type="button" class="btn btn-primary" onclick="nf26OpenPlans('pro')">Pro · See plans</button>`}</div>
      <div class="steps">${[1, 2, 3, 4].map(s => `<div class="s s-${NF126_STEPS[s][2]}"><span>${NF126_STEPS[s][0]}</span><b>${cnt(s).length}</b><small>${nf126P(amt(s))}</small></div>`).join('')}</div>`;
    if(!old){ const head = pg.querySelector(':scope > .page-head') || pg.firstElementChild; if(head) head.insertAdjacentElement('afterend', el); } }catch(e){} }

/* ---------- wiring ---------- */
(function(){
  try{ const mg = NF20_GROUPS.find(g => g.k === 'money'); if(mg && !mg.items.some(x => x[0] === 'coach')){ const i = mg.items.findIndex(x => x[0] === 'money'); mg.items.splice(i + 1, 0, ['coach', 'Profit coach']); }
    NF20_PAGES.splice(0, NF20_PAGES.length, ...NF20_GROUPS.flatMap(g => g.items.map(x => x[0])), 'issues', 'followups'); }catch(e){ console.warn('nf126 menu', e); }
  try{ if(typeof NF20_ICONS !== 'undefined' && !NF20_ICONS.coach) NF20_ICONS.coach = NF126I.coach; }catch(e){}
  try{ NF26_PRO_PAGES.coach = ['profit_checkup', 'Profit coach', ['Your top moves every month, worth in pesos', 'A button for each fix', 'Alerts for cash shorts and costs that eat margin']]; }catch(e){}
  try{ const _g = nf26Gate; nf26Gate = function(page){ if(page && page.id === 'page-coach'){ page.classList.remove('nf26-locked'); const l = page.querySelector(':scope > .nf26-lock'); if(l) l.remove(); return; } return _g.apply(this, arguments); }; window.nf26Gate = nf26Gate; }catch(e){}
  try{ const _a = isPageAllowedForViewAsRole; isPageAllowedForViewAsRole = function(p){ if(p === 'coach') return (() => { try{ return booksCanSeeTotals(); }catch(e){ return true; } })(); return _a.apply(this, arguments); }; window.isPageAllowedForViewAsRole = isPageAllowedForViewAsRole; }catch(e){}
  // the demo's "max 3 examples" rule is for lists of records, not the coach's tiles and moves
  try{ const _c1 = nf86CapOne; nf86CapOne = function(c){ if(c && c.closest && c.closest('#page-coach, .nf126-lc')) return; return _c1.apply(this, arguments); }; window.nf86CapOne = nf86CapOne; }catch(e){}
  nf126Ensure(); nf126Nav();
  try{ const _go = go; go = function(p){ if(p === 'coach') nf126Ensure(); const r = _go.apply(this, arguments); if(p === 'coach') setTimeout(nf126Render, 0); return r; }; window.go = go; }catch(e){}
  try{ NF45_AFTER.push(nf126Nav, nf126MoneyCard, nf126HomeCard, nf126LadderCard, () => { const pg = document.querySelector('#page-coach.active'); if(pg && !pg.querySelector('#nf126Body').childElementCount) nf126Render(); }); (window.NF_TIDY = window.NF_TIDY || []).push(nf126MoneyCard, nf126LadderCard); }catch(e){}
  // the old check-up popup now opens the coach page
  try{ nf125CkOpen = function(){ nf126Go('coach'); }; window.nf125CkOpen = nf125CkOpen; nf125CkCard = function(){}; window.nf125CkCard = nf125CkCard; }catch(e){}
  // plan lists: Pro sells "finds and recovers money"
  try{ const pro = NF26_PLANS.find(p => p.k === 'pro'), bus = NF26_PLANS.find(p => p.k === 'business');
    if(pro) pro.f = pro.f.filter(t => !/check-up/i.test(t)); if(bus) bus.f = bus.f.filter(t => !/credit limits and a who-pays-late/i.test(t)); }catch(e){}
  try{ if(typeof PRO_FEATURE_LABELS === 'object') Object.assign(PRO_FEATURE_LABELS, {profit_checkup: 'The profit coach', cash_alerts: 'Cash short pattern alerts', margin_alerts: 'Margin alerts', chase_ladder: 'Who to chase today', weekly_owner: 'The weekly owner summary'}); }catch(e){}
})();

/* R128: keep the price ruler's flags inside their card, however close or wide the prices are */
function nf128Clamp(root){ (root || document).querySelectorAll('.nf128-ru .area').forEach(a => { const ar = a.getBoundingClientRect(); a.querySelectorAll('.fl em, .under span').forEach(e => { e.style.translate = ''; const r = e.getBoundingClientRect(); if(!r.width) return; let dx = 0; if(r.right > ar.right) dx = ar.right - r.right; if(r.left + dx < ar.left) dx = ar.left - r.left; if(dx) e.style.translate = Math.round(dx) + 'px 0'; }); }); }
try{ const nf128Mo = new MutationObserver(ms => { if(ms.some(m => [...m.addedNodes].some(n => n.nodeType === 1 && (n.matches && n.matches('.nf128-ru, .share-modal-backdrop, #nf126Tab *') || (n.querySelector && n.querySelector('.nf128-ru')))))) requestAnimationFrame(() => nf128Clamp()); }); nf128Mo.observe(document.body, {childList: true, subtree: true}); window.addEventListener('resize', () => nf128Clamp()); }catch(e){}
