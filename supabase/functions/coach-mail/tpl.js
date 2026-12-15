// Nifti emails: one newsletter look for every email. Table layout + inline styles so Gmail, Outlook and phones agree.
export const APP = 'https://siggiebahamas.github.io/Nifti/';
const C = {page: '#EFE8D8', paper: '#FBF8F1', ink: '#111827', line: '#1F2937', soft: '#E7DFCC', green: '#14532D', green2: '#16A34A', mint: '#DCFCE7', amber: '#F59E0B', sand: '#FEF3C7', red: '#B91C1C', rose: '#FEE2E2', navy: '#0B3B5C', sky: '#DBEAFE'};
const SERIF = "Georgia,'Times New Roman',serif", SANS = "Arial,Helvetica,sans-serif";
export const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
export const peso = n => (Number(n) < 0 ? '−' : '') + '₱' + Math.round(Math.abs(Number(n) || 0)).toLocaleString('en-US');
const pct = (n, d = 1) => n == null || !isFinite(n) ? '—' : (Math.round(n * Math.pow(10, d)) / Math.pow(10, d)) + '%';

function btn(href, label, tone){ const bg = tone === 'light' ? '#FFFFFF' : C.green, fg = tone === 'light' ? C.green : '#FFFFFF', bd = tone === 'light' ? `border:2px solid ${C.green};` : '';
  return `<a href="${href}" style="display:inline-block;background:${bg};color:${fg};${bd}font-family:${SANS};font-size:16px;font-weight:700;text-decoration:none;padding:14px 26px;border-radius:12px">${label}</a>`; }
function kicker(t){ return `<div style="font-family:${SANS};font-size:12px;letter-spacing:3px;font-weight:700;color:${C.ink};text-transform:uppercase">${t}</div>`; }
function rule(){ return `<tr><td style="padding:0 28px"><div style="border-top:1.5px solid ${C.line};line-height:0;font-size:0">&nbsp;</div></td></tr>`; }
function section(label){ return `<tr><td style="padding:26px 28px 10px">${kicker(label)}</td></tr>`; }

// the frame every email shares: masthead, title block, picture, body, footer
function frame(o){
  return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><title>${esc(o.subject)}</title></head>
<body style="margin:0;padding:0;background:${C.page}">
<div style="display:none;max-height:0;overflow:hidden;font-size:1px;color:${C.page}">${esc(o.preview || '')}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${C.page}"><tr><td align="center" style="padding:24px 10px">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="width:100%;max-width:600px;background:${C.paper};border:1px solid ${C.soft};border-radius:6px">
  <tr><td style="padding:18px 28px;border-bottom:1.5px solid ${C.line}"><table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
    <td style="font-family:${SANS};font-size:13px;letter-spacing:3px;font-weight:700;color:${C.ink}">NIFTI · ${esc(o.brand || 'PROFIT COACH')}</td>
    <td align="right" style="font-family:${SANS};font-size:13px;letter-spacing:2px;font-weight:700;color:${C.ink}">${esc(o.issue || '')}</td></tr></table></td></tr>
  <tr><td align="center" style="padding:30px 28px 6px">${kicker(o.kicker)}
    <div style="font-family:${SERIF};font-size:42px;line-height:1.1;color:${C.ink};margin:12px 0 6px">${o.title}</div>
    <div style="font-family:${SERIF};font-style:italic;font-size:19px;color:${C.ink}">${o.sub || ''}</div></td></tr>
  <tr><td style="padding:22px 28px 6px"><img src="${o.img}" width="544" alt="" style="display:block;width:100%;max-width:544px;height:auto;border-radius:14px;border:0"></td></tr>
  ${o.body}
  <tr><td align="center" style="padding:26px 28px 30px">${o.cta}</td></tr>
  <tr><td style="padding:18px 28px 22px;border-top:1.5px solid ${C.line};font-family:${SANS};font-size:12.5px;line-height:1.6;color:${C.ink}">${o.foot || ''}<br>Nifti · ${esc(o.shop || '')}</td></tr>
</table></td></tr></table></body></html>`;
}
const foot = (what) => `You get this ${what} because you run this shop on Nifti. Change or turn off emails in <a href="${APP}#coach" style="color:${C.green}">Profit coach → Alerts &amp; emails</a>.`;
function tiles(list){ // 2 x 2 number tiles
  const cell = t => t ? `<td width="50%" valign="top" style="padding:6px"><div style="background:#FFFFFF;border:1px solid ${C.soft};border-radius:12px;padding:14px 16px"><div style="font-family:${SANS};font-size:12.5px;font-weight:700;color:${C.ink}">${t[0]}</div><div style="font-family:${SERIF};font-size:26px;color:${t[2] || C.ink};margin-top:4px">${t[1]}</div>${t[3] ? `<div style="font-family:${SANS};font-size:13px;color:${C.ink};margin-top:2px">${t[3]}</div>` : ''}</div></td>` : '<td></td>';
  let rows = ''; for(let i = 0; i < list.length; i += 2) rows += `<tr>${cell(list[i])}${cell(list[i + 1])}</tr>`;
  return `<tr><td style="padding:4px 22px 0"><table role="presentation" width="100%" cellpadding="0" cellspacing="0">${rows}</table></td></tr>`; }
function hundred(K){ // where every ₱100 went: a bar that always leaves room for each label
  const raw = {g: Math.max(0, K.goods || 0), r: Math.max(0, K.run || 0), k: Math.max(0, K.keep || 0)}, parts = (K.keep || 0) < 0 ? ['g', 'r'] : ['g', 'r', 'k'], MIN = 16, w = {}; let fixed = 0, flex = 0;
  parts.forEach(p => { if(raw[p] < MIN){ w[p] = MIN; fixed += MIN; } else flex += raw[p]; }); parts.forEach(p => { if(w[p] == null) w[p] = raw[p] / flex * (100 - fixed); });
  const col = {g: ['#E2E8F0', C.ink, 'Goods'], r: ['#FDE68A', '#713F12', 'Costs'], k: [C.green2, '#FFFFFF', 'You keep']}, val = {g: K.goods, r: K.run, k: K.keep};
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:separate;border-spacing:3px 0"><tr>${parts.map(p => `<td width="${Math.round(w[p])}%" align="center" style="background:${col[p][0]};color:${col[p][1]};border-radius:10px;padding:12px 4px;font-family:${SANS}"><div style="font-size:19px;font-weight:700">${peso(val[p])}</div><div style="font-size:11.5px;font-weight:700">${col[p][2]}</div></td>`).join('')}</tr></table>`; }

/* 1. Monthly profit coach */
export function monthly(d){
  const K = d.C.K, top = d.C.top.slice(0, 3), sum = top.reduce((a, x) => a + x.worth, 0);
  const moves = top.map((x, i) => `<tr><td style="padding:14px 28px;border-bottom:1px solid ${C.soft}"><table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
      <td width="44" valign="top"><div style="width:34px;height:34px;line-height:34px;border-radius:17px;background:${C.green};color:#fff;text-align:center;font-family:${SANS};font-weight:700;font-size:16px">${i + 1}</div></td>
      <td valign="top" style="font-family:${SANS};color:${C.ink}"><div style="font-size:17px;font-weight:700;line-height:1.35">${esc(x.title)}</div><div style="font-size:15px;line-height:1.5;margin-top:4px">${esc(x.short || '')}</div>
        <div style="margin-top:8px"><span style="font-family:${SERIF};font-size:20px;color:${C.green2}">${x.worth >= 50 ? '+' + peso(x.worth) + ' a month' : ''}</span>${x.cash >= 1000 ? `<span style="font-size:13.5px;font-weight:700;color:${C.navy}">&nbsp;&nbsp;· frees ${peso(x.cash)}</span>` : ''}</div>
        <div style="margin-top:10px"><a href="${APP}#coach" style="font-size:14.5px;font-weight:700;color:${C.green}">${esc((x.acts && x.acts[0] && x.acts[0].l) || 'Do it in Nifti')} →</a></div></td></tr></table></td></tr>`).join('');
  const body = `<tr><td align="center" style="padding:24px 28px 8px;font-family:${SANS};color:${C.ink}"><div style="font-size:16px">Out of every ₱100 you sold, you kept</div><div style="font-family:${SERIF};font-size:54px;line-height:1.1;color:${(K.keep || 0) < 0 ? C.red : C.green}">${K.keep == null ? '—' : peso(K.keep)}</div>
      <div style="font-size:15px;margin:6px 0 14px">${K.keepPrev != null ? `${K.keep >= K.keepPrev ? 'Up' : 'Down'} from ${peso(K.keepPrev)} the ${K.days} days before.` : ''}${top.length ? ` Three moves can add about <b>${peso(sum)} a month</b>.` : ''}</div>${K.keep != null ? hundred(K) : ''}</td></tr>
    ${section(top.length ? `Do these ${top.length} this month` : 'Your month')}${rule()}${top.length ? moves : `<tr><td style="padding:14px 28px;font-family:${SANS};font-size:16px">No big leaks this month. Keep recording, and the coach keeps watching.</td></tr>`}
    ${section('Your numbers')}${tiles([['Sales', peso(K.sales), null, K.salesChg != null ? (Math.abs(K.salesChg) < 1 ? 'About the same as before' : `${K.salesChg >= 0 ? '+' : '−'}${Math.abs(Math.round(K.salesChg))}% vs before`) : ''], ['Gross margin', K.margin != null ? pct(K.margin * 100) : '—', null, K.marginPrev != null && K.margin != null ? `${K.margin >= K.marginPrev ? '+' : '−'}${Math.abs(Math.round((K.margin - K.marginPrev) * 1000) / 10)} pts` : ''], ['Profit after costs', K.profit != null ? peso(K.profit) : '—', (K.profit || 0) < 0 ? C.red : null, ''], ['Owed to you', peso(K.owed), null, K.dso != null ? Math.round(K.dso) + ' days of sales' : '']])}`;
  return {subject: `Your money moves for ${d.month}: ${top.length ? '+' + peso(sum) + ' a month' : 'no big leaks'}`, html: frame({subject: 'Your money moves', preview: top.length ? `${top.length} moves worth about ${peso(sum)} a month. Out of every ₱100 you kept ${peso(K.keep)}.` : 'No big leaks this month.',
    issue: d.issue, kicker: 'Your month in one email', title: 'Your money moves', sub: `for ${esc(d.shop)}, ${esc(d.month)}`, img: d.img('coach'), body, cta: btn(APP + '#coach', 'Open my profit coach'), foot: foot('monthly email'), shop: d.shop})};
}
/* 2. Monday summary */
export function weekly(d){
  const w = d.W, ch = w.prev > 0 ? Math.round((w.sales - w.prev) / w.prev * 100) : null;
  const body = `<tr><td align="center" style="padding:24px 28px 8px;font-family:${SANS};color:${C.ink}"><div style="font-size:16px">Sales last week</div><div style="font-family:${SERIF};font-size:54px;line-height:1.1;color:${C.green}">${peso(w.sales)}</div>
      ${ch != null ? `<div style="display:inline-block;margin-top:8px;font-size:14px;font-weight:700;border-radius:999px;padding:5px 12px;background:${ch >= 0 ? C.mint : C.rose};color:${ch >= 0 ? C.green : C.red}">${ch >= 0 ? '▲' : '▼'} ${Math.abs(ch)}% vs the week before</div>` : ''}</td></tr>
    ${tiles([['Kept on sales', w.gp != null ? peso(w.gp) : '—', null, w.margin != null ? pct(w.margin * 100) + ' margin' : ''], ['Running costs', peso(w.exp), null, ''], ['Collected', peso(w.collected), null, w.owed ? peso(w.owed) + ' still owed' : 'Nobody owes you'], ['Cash short', peso(w.short), w.short > 0 ? C.red : null, w.short > 0 ? 'Check who closed' : 'All counts matched']])}
    ${w.best ? `<tr><td style="padding:18px 28px 0;font-family:${SANS};font-size:15.5px;color:${C.ink}">★ <b>Best earner:</b> ${esc(w.best.product)}, ${peso(w.best.gp)} kept on ${w.best.qty} sold</td></tr>` : ''}
    ${section('This week, do these')}${rule()}${w.todo.slice(0, 3).map((t, i) => `<tr><td style="padding:12px 28px;border-bottom:1px solid ${C.soft};font-family:${SANS};font-size:16px;color:${C.ink}"><b style="display:inline-block;width:26px;height:26px;line-height:26px;border-radius:13px;background:${C.green};color:#fff;text-align:center;font-size:13px;margin-right:10px">${i + 1}</b>${esc(t)}</td></tr>`).join('')}`;
  return {subject: `Your week: ${peso(w.sales)} in sales${ch != null ? ` (${ch >= 0 ? '+' : '−'}${Math.abs(ch)}%)` : ''}`, html: frame({subject: 'Your week', preview: `${peso(w.sales)} in sales, ${peso(w.collected)} collected. Three things for this week inside.`, brand: 'MONDAY SUMMARY',
    issue: d.issue, kicker: 'Your week in one email', title: esc(d.range), sub: 'what happened, and what to do this week', img: d.img('week'), body, cta: btn(APP + '#week', 'See my week in Nifti'), foot: foot('Monday summary'), shop: d.shop})};
}
/* 3. Cash short alert */
export function cashAlert(d){
  const body = `<tr><td align="center" style="padding:24px 28px 8px;font-family:${SANS};color:${C.ink}"><div style="font-size:16px">Short in total</div><div style="font-family:${SERIF};font-size:54px;line-height:1.1;color:${C.red}">${peso(d.total)}</div><div style="font-size:15px;margin-top:6px">${esc(d.detail)}</div></td></tr>
    ${section('What usually fixes it')}${rule()}${['Count the drawer with two people at close for one week.', 'Record every peso taken out (change, fuel, merienda) as an expense right away.', 'If shorts stop, it was process. If they continue on one shift, have a private talk.'].map((t, i) => `<tr><td style="padding:12px 28px;border-bottom:1px solid ${C.soft};font-family:${SANS};font-size:16px;color:${C.ink}"><b style="display:inline-block;width:26px;height:26px;line-height:26px;border-radius:13px;background:${C.amber};color:#fff;text-align:center;font-size:13px;margin-right:10px">${i + 1}</b>${t}</td></tr>`).join('')}
    <tr><td style="padding:16px 28px 0;font-family:${SERIF};font-style:italic;font-size:15.5px;color:${C.ink}">A pattern is a reason to look, not proof that anyone did anything wrong.</td></tr>`;
  return {subject: `Heads-up: ${d.title}`, html: frame({subject: 'Cash short', preview: `${peso(d.total)} short. ${d.detail}`, brand: 'CASH ALERT', issue: d.issue, kicker: 'Worth a look', title: 'The drawer came up short', sub: esc(d.title), img: d.img('cash'), body,
    cta: btn(APP + '#cashcount', 'Open cash counts'), foot: foot('alert'), shop: d.shop})};
}
/* 4. Margin alert */
export function marginAlert(d){
  const cell = (l, v, s, col) => `<td width="33%" align="center" valign="top" style="padding:6px"><div style="background:#fff;border:1px solid ${C.soft};border-radius:12px;padding:12px 6px;font-family:${SANS}"><div style="font-size:12.5px;font-weight:700;color:${C.ink}">${l}</div><div style="font-family:${SERIF};font-size:22px;color:${col || C.ink};margin-top:4px">${v}</div><div style="font-size:12.5px;color:${C.ink}">${s}</div></div></td>`;
  const body = `<tr><td style="padding:22px 22px 0"><table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>${cell('Your cost', peso(d.now), `was ${peso(d.was)}`, C.red)}${cell('You sell at', peso(d.sell), 'no change yet')}${cell('Your margin', pct(d.mNew * 100), `was ${pct(d.mOld * 100)}`, C.red)}</tr></table></td></tr>
    <tr><td align="center" style="padding:22px 28px 4px;font-family:${SANS};color:${C.ink}"><div style="font-size:16px">To keep a healthy margin, sell at</div><div style="font-family:${SERIF};font-size:54px;line-height:1.1;color:${C.green}">${peso(d.sug)}</div><div style="font-size:15px;margin-top:6px">Move your price the same week your cost moves. Customers take it best when you tell them a week ahead.</div></td></tr>`;
  return {subject: `Cost up on ${d.item}: sell at ${peso(d.sug)} to keep your margin`, html: frame({subject: 'Margin alert', preview: `Cost ${peso(d.was)} → ${peso(d.now)}, you still sell at ${peso(d.sell)}.`, brand: 'PRICE WATCH', issue: d.issue, kicker: 'Heads-up', title: 'Your cost went up', sub: esc(d.item), img: d.img('margin'), body,
    cta: `${btn(APP + '#coach', 'Change the price')}&nbsp;&nbsp;${btn(APP + '#profit', 'Tell my buyers', 'light')}`, foot: foot('alert'), shop: d.shop})};
}
/* 5. Pro month (trial) */
export function trial(d){
  const end = d.stage === 'end';
  const body = `${tiles([['Pro found', d.found >= 100 ? peso(d.found) : '—', C.green, 'leaking, with a fix for each'], ['Moves done', String(d.done || 0), null, 'from your coach'], ['Alerts sent', String(d.alerts || 0), null, 'cash shorts and cost rises'], ['Late payers chased', String(d.chased || 0), null, 'with the right message']])}
    <tr><td align="center" style="padding:20px 28px 0;font-family:${SANS};font-size:16px;line-height:1.55;color:${C.ink}">${end ? 'Your shop is on Free now. <b>Every record stays.</b> Pro pages are read-only until you keep Pro.' : `Keep the coach, alerts and chase list for <b>₱990 a month</b>. If you don't, you move to Free on ${esc(d.endDate)} and every record stays.`}</td></tr>`;
  return {subject: end ? 'Your Pro month has ended. Your records are safe.' : `Your free Pro month ends in ${d.days} day${d.days === 1 ? '' : 's'}`, html: frame({subject: 'Your Pro month', preview: d.found >= 100 ? `Pro found about ${peso(d.found)} for you this month.` : 'Keep Pro for ₱990 a month.', brand: 'YOUR PRO MONTH', issue: d.issue,
    kicker: end ? 'Your Pro month' : 'Almost done', title: end ? 'Thanks for trying Pro' : `${d.days} day${d.days === 1 ? '' : 's'} left`, sub: "here's what Pro did for you", img: d.img('trial'), body, cta: btn(APP + '#renew', 'Keep Pro · ₱990 a month'), foot: 'You get this once, near the end of your free Pro month.', shop: d.shop})};
}
