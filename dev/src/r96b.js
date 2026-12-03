/* ---------- Payments: supplier summary extras + both top cards the same height so the next cards and tips line up ---------- */
(function(){ const base = nf93SupHtml; nf93SupHtml = function(){ let h = base.apply(this, arguments);
  try{ const pos = (typeof getBuyerPOs === 'function' ? getBuyerPOs() : []).filter(po => po.invoice && po.status !== 'cancelled'), mo = String(APP_TODAY).slice(0, 7);
    let next = null, paidMo = 0, waiting = 0, open = 0;
    pos.forEach(po => { let c = null; try{ c = computeInvoicePayments(po); }catch(e){} if(!c) return;
      if(c.balance > 0.5){ open++; const d = po.invoice.dueDate || APP_TODAY; if(!next || d < next.d) next = {d, who: po.supplierName || 'Supplier'}; }
      waiting += Number(c.pendingAmount) || 0;
      (c.payments || []).forEach(p => { const d = String(p.date || p.paidAt || p.paid_at || p.createdAt || p.at || '').slice(0, 7); if(d === mo && (typeof paymentIsCounted !== 'function' || paymentIsCounted(p))) paidMo += Number(p.amount) || 0; }); });
    const day = d => { try{ return new Date(d + 'T00:00:00').toLocaleDateString('en-PH', {month: 'short', day: 'numeric'}); }catch(e){ return d; } };
    const sx = `<div class="nf96-sx"><div><small>Next bill due</small><b>${next ? day(next.d) : '—'}</b><i>${next ? nf93E(next.who) : 'Nothing open'}</i></div>
      <div><small>Paid this month</small><b>${nf93P(paidMo)}</b><i>to suppliers</i></div>
      <div><small>Sent, not confirmed</small><b>${nf93P(waiting)}</b><i>${waiting > 0 ? 'waiting on supplier' : 'all confirmed'}</i></div></div>`;
    h = h.replace('<p class="nf93-tip">Pay the red ones first', sx + '<p class="nf93-tip">Pay the red ones first');
  }catch(e){}
  return h; }; window.nf93SupHtml = nf93SupHtml; })();
function nf96PayAlign(){ const pg = document.getElementById('page-collections'); if(!pg || !pg.classList.contains('active')) return;
  const c = pg.querySelector('#nf93ThC .nf93-th'), s = pg.querySelector('#nf93ThS .nf93-th'); if(!c || !s) return;
  const side = Math.abs(c.getBoundingClientRect().top - s.getBoundingClientRect().top) < 4 && c.getBoundingClientRect().left !== s.getBoundingClientRect().left;
  const sig = [(c.parentElement.dataset.k || '').length, (s.parentElement.dataset.k || '').length, window.innerWidth, side].join('|');
  if(pg._nf96sig === sig) return; pg._nf96sig = sig;
  c.style.minHeight = ''; s.style.minHeight = ''; if(!side) return;
  const mh = Math.ceil(Math.max(c.getBoundingClientRect().height, s.getBoundingClientRect().height)) + 'px'; c.style.minHeight = mh; s.style.minHeight = mh; }
setInterval(() => { try{ nf96PayAlign(); }catch(e){} }, 700);
window.addEventListener('resize', () => { try{ const pg = document.getElementById('page-collections'); if(pg) pg._nf96sig = ''; nf96PayAlign(); }catch(e){} });
/* ---------- Prices & profit: an empty revenue or cost shows a yellow "Missing" bubble in that cell (no tag beside the name) ---------- */
function nf96Miss(tr){ if(!tr) return;
  tr.querySelectorAll('td:first-child .bk-tag').forEach(t => { if(/^no (cost|price|selling price)/i.test(t.textContent.trim())) t.remove(); });
  tr.querySelectorAll('td.nf47-sell input.bk-num, td.nf47-cost input.bk-num').forEach(i => { if(i.placeholder !== 'Missing') i.placeholder = 'Missing';
    const td = i.closest('td'), miss = !String(i.value).trim(); if(td.classList.contains('nf96-miss') !== miss) td.classList.toggle('nf96-miss', miss); }); }
(function(){ const base = nf47PriceRow; nf47PriceRow = function(tr){ const r = base.apply(this, arguments); try{ nf96Miss(tr); }catch(e){} return r; }; window.nf47PriceRow = nf47PriceRow; })();
(function(){ const base = nf47Prices; nf47Prices = function(page){ const r = base.apply(this, arguments); try{ if(page && page.id === 'page-profit') page.querySelectorAll('table.bk-tbl tbody tr').forEach(nf96Miss); }catch(e){} return r; }; window.nf47Prices = nf47Prices; })();
document.addEventListener('input', e => { const i = e.target; if(i && i.matches && i.matches('#page-profit td.nf47-sell input, #page-profit td.nf47-cost input')) nf96Miss(i.closest('tr')); }, true);
setInterval(() => { try{ const pg = document.getElementById('page-profit'); if(pg && pg.classList.contains('active')) pg.querySelectorAll('table.bk-tbl tbody tr').forEach(nf96Miss); }catch(e){} }, 1200);
/* ---------- Demo example cap: anything the person adds always shows ----------
   The demo shows at most 3 sample rows per list. Payroll lists always show everything, and any list that grows
   after its first visit (the person added a row) stops being cut, so a newly saved entry never hides. */
const NF96_CAPK = 'nf96-cap-base';
function nf96CapBase(){ try{ return JSON.parse(localStorage.getItem(NF96_CAPK) || '{}') || {}; }catch(e){ return {}; } }
(function(){ const base = nf86CapOne; nf86CapOne = function(c){
  if(!c || c.dataset.nf86all) return base.apply(this, arguments);
  if(c.closest('#prBody, #page-payroll')){ c.dataset.nf86all = '1'; c.querySelectorAll(':scope > .nf86-cut').forEach(k => k.classList.remove('nf86-cut')); const h = c.tagName === 'TBODY' ? c.closest('table') : c; const b = h && h.nextElementSibling; if(b && b.classList && b.classList.contains('nf86-seeall')) b.remove(); return; }
  const r = base.apply(this, arguments);
  try{ const kids = [...c.children].filter(k => k.classList.contains('nf86-cut') || k.offsetParent); const cut = c.querySelectorAll(':scope > .nf86-cut').length; if(!cut) return r;
    const pg = c.closest('.app-page'), sec = c.closest('section, .panel-card'), hd = sec && sec.querySelector('h2, h3, .panel-head, .hd'), key = (pg ? pg.id : '') + '|' + (hd ? hd.textContent.trim().slice(0, 40) : '') + '|' + c.tagName + '.' + (String(c.className || '').split(/\s+/)[0] || '');
    const m = nf96CapBase(), n = kids.length;
    if(m[key] == null){ m[key] = n; try{ localStorage.setItem(NF96_CAPK, JSON.stringify(m)); }catch(e){} }
    else if(n > m[key]){ c.dataset.nf86all = '1'; c.querySelectorAll(':scope > .nf86-cut').forEach(k => k.classList.remove('nf86-cut')); const h = c.tagName === 'TBODY' ? c.closest('table') : c; const b = h && h.nextElementSibling; if(b && b.classList && b.classList.contains('nf86-seeall')) b.remove(); const b2 = c.querySelector(':scope > .nf86-seeall'); if(b2) b2.remove(); }
  }catch(e){}
  return r; }; window.nf86CapOne = nf86CapOne; })();
/* ---------- Payroll list: date range without weekdays, and its own "Paid with" column ---------- */
function nf96Short(d){ try{ return new Date(String(d).slice(0, 10) + 'T00:00:00').toLocaleDateString('en-PH', {month: 'short', day: 'numeric'}); }catch(e){ return d || ''; } }
(function(){ try{ const cfg = NF25_TBL.find(c => c.page === 'payroll' && String(c.h) === String(/^Payroll$/)); if(!cfg) return;
  cfg.cols = [['Pay period', 't'], ['People'], ['Status', 'w'], ['Paid with'], ['Total', 'n']];
  cfg.cells = (p, node) => { const id = (((node && node.getAttribute('onclick')) || '').match(/prOpenRun\('([^']+)'\)/) || [])[1], r = id && typeof PR !== 'undefined' ? PR.runs.find(x => x.id === id) : null;
    const title = r ? `${nf96Short(r.period_from)} – ${nf96Short(r.period_to)}` : String(p.title || '').replace(/\b(Mon|Tue|Wed|Thu|Fri|Sat|Sun),\s*/g, '');
    const paid = r && r.status === 'paid', how = r ? ({cash: 'Drawer', gcash: 'GCash / e-wallet', bank: 'Bank'}[r.paid_from] || '') : '';
    const status = paid ? `<span class="nf96-st g">Paid ${nf93E ? nf93E(nf96Short(r.paid_on)) : nf96Short(r.paid_on)}</span>` : p.meta.slice(1).join(' · ');
    return [title, p.meta[0], status, how ? `<span class="nf96-how">${how}</span>` : '<span class="nf95-dash">—</span>', p.amt]; };
}catch(e){} })();
