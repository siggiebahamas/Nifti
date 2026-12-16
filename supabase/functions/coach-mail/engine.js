// GENERATED from dev/src/r126.js by gen_coach_engine.py. Do not edit here.
const nf126E = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const nf126P = n => (Number(n) < 0 ? '−' : '') + '₱' + Math.round(Math.abs(Number(n) || 0)).toLocaleString('en-US');
const nf126Pc = (n, d) => (n == null || !isFinite(n)) ? '—' : (Math.round(n * Math.pow(10, d == null ? 1 : d)) / Math.pow(10, d == null ? 1 : d)) + '%';
const nf126J = v => JSON.stringify(v).replace(/"/g, '&quot;');
function nf126R5(x){ x = Number(x) || 0; return x >= 50 ? Math.ceil(x / 5) * 5 : Math.ceil(x); }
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
export { nf126Build, nf126P, nf126Pc };
