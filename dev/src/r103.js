/* ================= Round 103 ================= */
/* ---------- 1. Today's list: colour = urgency. Red = urgent, yellow = waiting on you, green only when done ---------- */
try{ const _r = nf99Row; nf99Row = function(x, done, first, r){ const t = done ? x.tone : (x.tone === 'r' ? 'r' : 'y'); return _r.call(this, Object.assign({}, x, {tone: t}), done, first, r); }; window.nf99Row = nf99Row; }catch(e){}

/* ---------- 2. Count the cash: the day opens in the small popup everywhere; clear green buttons ---------- */
try{ nf30Full = function(k){ nf102Day(k); }; window.nf30Full = nf30Full; }catch(e){}
try{ const _d = nf30DayHtml; nf30DayHtml = function(k){ let h = _d.apply(this, arguments); let c = null; try{ c = mhCounts()[k]; }catch(e){}
  if(!c) return h;
  const why = nf84Why(), open = Math.abs(c.diff) >= 0.5 && !c.recs.some(r => r.reviewedAt || why['cash:' + r.id]);
  const btns = `<div class="nf103-dayb">${open ? `<button type="button" class="btn btn-primary" onclick="nf102Day('${k}')">Resolve this day</button>` : ''}<button type="button" class="btn ${open ? 'btn-outline nf103-g' : 'btn-primary'}" onclick="nf102Day('${k}')">See every item sold</button></div>`;
  return h.replace(/<div class="nf30-more">[\s\S]*?<\/div>\s*$/, btns); }; window.nf30DayHtml = nf30DayHtml; }catch(e){}

/* ---------- 3. Cash calendar: one strong colour per person, white days, solid result chips ---------- */
const NF103_PC = ['#2563EB', '#EA580C', '#0D9488', '#DB2777', '#4B5563', '#15803D'];
function nf103CalPaint(){
  document.querySelectorAll('#mhDrawer').forEach(dr => { const cal = dr.querySelector('.cal'); if(!cal) return;
    const cells = [...cal.querySelectorAll('.day')].filter(d => d.querySelector('.nm'));
    const nameOf = d => { const nm = d.querySelector('.nm'); const ini = nm.querySelector('.ini'); return (nm.textContent || '').replace(ini ? ini.textContent : '', '').trim(); };
    const names = [...new Set(cells.map(nameOf).filter(Boolean))].sort();
    cells.forEach(d => { const c = NF103_PC[names.indexOf(nameOf(d)) % NF103_PC.length]; if(d.dataset.nf103 !== c){ d.dataset.nf103 = c; d.style.setProperty('--pc', c); d.classList.add('nf103-pc'); } });
    const sig = names.join('|'); let leg = dr.querySelector('.nf103-leg');
    if(!names.length){ if(leg) leg.remove(); return; }
    if(!leg){ leg = document.createElement('div'); leg.className = 'nf103-leg'; const head = dr.querySelector('.calhead'); if(head) head.after(leg); else cal.before(leg); }
    if(leg.dataset.k !== sig){ leg.dataset.k = sig; leg.innerHTML = `<b>Who counts</b>${names.map((n, i) => `<span><i style="background:${NF103_PC[i % NF103_PC.length]}"></i>${nf102E(n)}</span>`).join('')}`; } });
}
try{ NF45_AFTER.push(() => { try{ nf103CalPaint(); }catch(e){} }); }catch(e){}
try{ const _cm = mhCalMove; mhCalMove = function(){ const r = _cm.apply(this, arguments); try{ nf103CalPaint(); }catch(e){} return r; }; window.mhCalMove = mhCalMove; }catch(e){}
