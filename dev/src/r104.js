/* ================= Round 104 ================= */
/* ---------- 1. Today's list: red rows together, then yellow; legend; bigger "x of y done" ---------- */
try{ const _l = nf101List; nf101List = function(){ const rows = _l.apply(this, arguments);
  const g = r => r.x.tone === 'r' ? 0 : 1; return rows.map((r, i) => [r, i]).sort((a, b) => g(a[0]) - g(b[0]) || a[1] - b[1]).map(z => z[0]); }; }catch(e){}
try{ const _h = nf99TodayHtml; nf99TodayHtml = function(){ const h = _h.apply(this, arguments);
  const leg = '<div class="nf104-leg"><span><i class="r"></i>Urgent</span><span><i class="y"></i>Waiting on you</span><span><i class="g"></i>Done</span></div>';
  return h.replace('</p></div>', '</p>' + leg + '</div>'); }; }catch(e){}

/* ---------- 2. Count the cash calendar: status cards like the founder's sample ---------- */
const NF104_WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const NF104_IC = {
  ok: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="#16A34A"/><path d="m7.5 12.3 3 3 6-6.6" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  short: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="#DC2626"/><path d="M12 7v6.5" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/><circle cx="12" cy="17" r="1.5" fill="#fff"/></svg>',
  over: '<svg viewBox="0 0 24 24"><path d="M12 3 22 20H2z" fill="#F59E0B" stroke="#F59E0B" stroke-width="2" stroke-linejoin="round"/><path d="M12 9v5" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/><circle cx="12" cy="17" r="1.4" fill="#fff"/></svg>',
  none: '<svg viewBox="0 0 24 24"><rect x="3.5" y="5" width="17" height="15" rx="3" fill="#475569"/><path d="M3.5 9.5h17" stroke="#fff" stroke-width="1.6"/><path d="M8 3v4M16 3v4" stroke="#475569" stroke-width="2.2" stroke-linecap="round"/><g fill="#fff"><circle cx="8" cy="13" r="1.1"/><circle cx="12" cy="13" r="1.1"/><circle cx="16" cy="13" r="1.1"/><circle cx="8" cy="16.5" r="1.1"/><circle cx="12" cy="16.5" r="1.1"/></g></svg>'};
function nf104Cal(){
  document.querySelectorAll('#mhDrawer').forEach(dr => { const cal = dr.querySelector('.cal'); if(!cal || typeof MH === 'undefined') return;
    const y = MH.cal.y, m = MH.cal.m; let by = {}; try{ by = mhCounts(); }catch(e){}
    cal.classList.add('nf104-cal');
    cal.querySelectorAll('.day:not(.blank)').forEach(d => { if(d.dataset.nf104) return;
      const dnEl = d.querySelector('.dn'); const dn = Number(((dnEl || {}).textContent || '').trim().split(/\s/)[0]) || 0; if(!dn) return;
      const k = y + '-' + String(m).padStart(2, '0') + '-' + String(dn).padStart(2, '0'), wd = NF104_WD[new Date(k + 'T00:00:00').getDay()];
      const nm = d.querySelector('.nm'), ini = nm && nm.querySelector('.ini'); const name = nm ? (nm.textContent || '').replace(ini ? ini.textContent : '', '').trim() : '';
      const c = by[k]; let st = 'none', lab = k === APP_TODAY ? 'To count' : k > APP_TODAY ? 'Not yet' : 'Not counted';
      if(c){ st = Math.abs(c.diff) < 0.5 ? 'ok' : c.diff < 0 ? 'short' : 'over'; lab = st === 'ok' ? 'OK' : st === 'short' ? 'Short' : 'Over'; }
      d.classList.add('nf104-d', 's-' + st); if(k === APP_TODAY) d.classList.add('nf104-today');
      d.innerHTML = `${k === APP_TODAY ? '<em class="tb">Today</em>' : ''}<span class="dn" hidden>${dn}</span><span class="wd">${wd}</span><b class="dd">${dn}</b><span class="pp" title="${nf102E(name)}">${nf102E(name || '—')}</span><i class="ln"></i><span class="ss">${NF104_IC[st]}${lab}</span>`;
      d.dataset.nf104 = '1'; });
    // summary cards above the calendar
    const mo = y + '-' + String(m).padStart(2, '0'), dim = new Date(y, m, 0).getDate();
    const days = []; for(let i = 1; i <= dim; i++){ const k = mo + '-' + String(i).padStart(2, '0'); if(k <= APP_TODAY) days.push(k); }
    const ok = days.filter(k => by[k] && Math.abs(by[k].diff) < 0.5).length, sh = days.filter(k => by[k] && by[k].diff <= -0.5).length, ov = days.filter(k => by[k] && by[k].diff >= 0.5).length, nc = days.filter(k => !by[k] && k < APP_TODAY).length;
    const n = Math.max(1, days.length), pc = v => Math.round(v / n * 100) + '%', dl = v => `on ${v} day${v === 1 ? '' : 's'}`;
    const html = [['ok', 'All good', ok], ['short', 'Short', sh], ['over', 'Over', ov], ['none', 'Not counted', nc]].map(([c, t, v]) => `<div class="sc s-${c}"><span class="ic">${NF104_IC[c]}</span><span class="tx"><b>${t}</b><small>${dl(v)}</small></span><span class="pc"><b>${pc(v)}</b><small>of the month so far</small></span></div>`).join('');
    let sum = dr.querySelector('.nf104-sum'); if(!sum){ sum = document.createElement('div'); sum.className = 'nf104-sum'; const head = dr.querySelector('.calhead'); if(head) head.after(sum); else cal.before(sum); }
    if(sum.dataset.k !== html){ sum.dataset.k = html; sum.innerHTML = html; }
    const leg = dr.querySelector('.nf103-leg'); if(leg) leg.remove(); });
}
try{ nf103CalPaint = function(){ try{ nf104Cal(); }catch(e){} }; }catch(e){}
try{ NF45_AFTER.push(() => { try{ nf104Cal(); }catch(e){} }); }catch(e){}
setInterval(() => { try{ if(document.querySelector('#mhDrawer .cal .day:not(.blank):not([data-nf104])')) nf104Cal(); }catch(e){} }, 700);

/* ---------- 3. Order popup: the journey paints the moment the popup opens ---------- */
try{ const _o = openOrderDetailModal; openOrderDetailModal = function(){ const r = _o.apply(this, arguments); try{ nf91TlPaint(true); }catch(e){} requestAnimationFrame(() => { try{ nf91TlPaint(true); }catch(e){} }); return r; }; window.openOrderDetailModal = openOrderDetailModal; }catch(e){}

/* ---------- 4. Stock: "Restock level" header ---------- */
function nf104Stock(){ const th = document.querySelector('#page-inventory.active #inventoryTable th.nf94-rh'); if(th && th.textContent.trim() !== 'Restock level') th.textContent = 'Restock level'; }
try{ NF45_AFTER.push(() => { try{ nf104Stock(); }catch(e){} }); }catch(e){}

/* ---------- 5. Deliveries run card: stops as a big list on the left, money on the right ---------- */
try{ nf95RunCard = function(r){
  const t = routeTotals(r), ss = (r.stops || []).map(s => nfStopState(r, s)), d = ss.filter(x => x === 'done').length, f = ss.filter(x => x === 'fail').length, p = ss.length - d - f;
  const out = Math.max(0, t.due - t.got), pc = t.due ? Math.min(100, Math.round(t.got / t.due * 100)) : 0;
  const chip = r.status === 'done' ? ['g', 'Finished'] : r.status === 'on_road' ? ['b', 'On the road'] : ['n', 'Planned'];
  const canRemit = t.n && t.done === t.n && (t.cash > 0 || t.cheque > 0) && !r.remit, hasMap = (r.stops || []).some(s => s.address), first = String(r.driver_name || 'rider').split(' ')[0];
  return `<div class="nf102-run nf104-run"><div class="top"><span class="av">${nf95DE(nf75Ini(r.driver_name))}</span><div class="w"><b>${nf95DE(r.driver_name || 'No rider yet')}${r.vehicle ? `<small> · ${nf95DE(r.vehicle)}</small>` : ''}</b><em class="nf45-chipk t-${chip[0]}">${chip[1]}</em></div>
      <div class="cnt"><b>${d}<span> of ${ss.length}</span></b><small>stops done</small></div></div>
    <div class="body"><ul class="stops"><li class="g"><i></i><b>${d}</b><span>done</span></li><li class="y"><i></i><b>${p}</b><span>to go</span></li><li class="r"><i></i><b>${f}</b><span>couldn't do</span></li></ul>
      <div class="money">${t.due > 0 ? `<div class="mh"><b>Money to collect</b><span>${pc}% collected</span></div>
        <div class="mb"><u class="g" style="width:${pc}%"></u></div>
        <div class="ms"><div><i class="g"></i><b>${nfP(t.got)}</b><small>Collected</small></div><div><i class="y"></i><b>${nfP(out)}</b><small>Outstanding</small></div><div><i class="n"></i><b>${nfP(t.due)}</b><small>Total due</small></div></div>` : `<div class="mh"><b>Nothing to collect on this run</b></div>`}</div></div>
    <div class="acts">${canRemit ? `<button type="button" class="btn btn-primary" onclick="nf45RemitOpen('${r.id}')">Count the cash ${nf95DE(first)} hands over</button>` : ''}${hasMap ? `<button type="button" class="btn btn-outline" onclick="nf96RunMap('${r.id}')">Map of stops</button>` : ''}<button type="button" class="btn btn-outline" onclick="nf95RunOpen('${r.id}')">Every stop ›</button></div></div>`; }; window.nf95RunCard = nf95RunCard; }catch(e){}
