/* ================= R94 · Pay your staff, rebuilt =================
   Date range first (with the day in words), Saturdays / Sundays / holidays decide the days to pay.
   Pay rates are set once; a roster (search, filters, tick to include) says who gets which rate.
   Corrections of a paid payroll keep the older per-person form (PRF.orig). */
const NF94P = {run: null, g: [], p: [], q: '', f: 'all', add: false};
function nf94PrWords(iso){ try{ return new Date(iso + 'T00:00:00').toLocaleDateString('en-US', {weekday: 'short', month: 'short', day: 'numeric', year: 'numeric'}); }catch(e){ return ''; } }
function nf94PrCount(){ const out = {all: 0, sat: 0, sun: 0, months: 0}; if(!PRF || !PRF.from || !PRF.to || PRF.to < PRF.from) return Object.assign(out, {pay: 0});
  const d = new Date(PRF.from + 'T00:00:00'), end = new Date(PRF.to + 'T00:00:00'); let guard = 0;
  while(d <= end && guard++ < 400){ const w = d.getDay(); out.all++; if(w === 6) out.sat++; if(w === 0) out.sun++; out.months += 1 / new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate(); d.setDate(d.getDate() + 1); }
  const hol = Math.max(0, Number(PRF.hol) || 0);
  out.pay = Math.max(0, out.all - (PRF.sat === false ? out.sat : 0) - (PRF.sun ? 0 : out.sun) - hol);
  out.months = Math.max(0.5, Math.round(out.months * 2) / 2); return out; }
function nf94PrDef(basis){ const c = nf94PrCount(); return basis === 'month' ? c.months : c.pay; }
function nf94PrBlankG(){ return {basis: 'day', rate: '', extra: '', contrib: '', other: ''}; }
function nf94PrInit(){ NF94P.run = PRF; NF94P.base = PRF.lines.map(l => Object.assign({}, l)); NF94P.q = ''; NF94P.f = 'all'; NF94P.add = false;
  if(PRF.sat == null) PRF.sat = true; if(PRF.sun == null) PRF.sun = false; if(PRF.hol == null) PRF.hol = 0;
  const by = {}, g = [], p = [];
  PRF.lines.forEach(l => { const n = String(l.staff_name || '').trim(); if(!n) return; const filled = Number(l.rate) > 0;
    const k = filled ? [l.basis || 'day', Number(l.rate), (PRF.id || PRF.replaces) ? Number(l.extra) || 0 : 0, Number(l.contrib_employee) || 0, (PRF.id || PRF.replaces) ? Number(l.other_deduct) || 0 : 0].join('|') : 'empty';
    if(by[k] == null){ by[k] = g.length; g.push({basis: l.basis || 'day', rate: filled ? String(l.rate) : '', extra: filled && (PRF.id || PRF.replaces) ? String(l.extra || '') : '', contrib: filled ? String(l.contrib_employee || '') : '', other: filled && (PRF.id || PRF.replaces) ? String(l.other_deduct || '') : ''}); }
    const def = nf94PrDef(l.basis || 'day'), dv = String(l.days || '').trim();
    p.push({n, inc: true, g: by[k], days: (PRF.id || PRF.replaces) && dv !== '' && Number(dv) !== def ? dv : '', adv: String(l.vale_deduct || '')}); });
  if(!g.length) g.push(nf94PrBlankG());
  NF94P.g = g; NF94P.p = p; }
function nf94PrLine(pp){ const g = NF94P.g[pp.g] || NF94P.g[0], k = (NF94P.base || []).find(l => l.staff_name === pp.n) || {};
  return Object.assign({contrib_employer: '', note: ''}, k, {staff_name: pp.n, basis: g.basis, rate: g.rate, days: pp.days !== '' ? pp.days : String(nf94PrDef(g.basis)), extra: g.extra, contrib_employee: g.contrib, other_deduct: g.other, vale_deduct: pp.adv}); }
function nf94PrSync(){ if(!PRF || PRF.orig || NF94P.run !== PRF) return; PRF.lines = NF94P.p.filter(pp => pp.inc).map(nf94PrLine); }
nf92PrSync = function(){ nf94PrSync(); }; window.nf92PrSync = nf92PrSync;
function nf94PrTot(){ let gross = 0, ded = 0, net = 0; NF94P.p.filter(pp => pp.inc).forEach(pp => { const l = nf94PrLine(pp), c = prCalc(l); gross += c.gross; net += Math.max(0, c.net); ded += c.gross - c.net; }); return {gross, ded, net}; }
const nf94PrLetter = i => String.fromCharCode(65 + (i % 26));
function nf94PrRateLab(g, i){ const r = Number(g.rate) || 0; return `${nf94PrLetter(i)} · ${r ? bkPeso(r) + (g.basis === 'month' ? '/month' : '/day') : 'no rate yet'}`; }
function nf94PrCalc(g, gi){ const def = nf94PrDef(g.basis), c = prCalc({basis: g.basis, rate: g.rate, days: def, extra: g.extra, contrib_employee: g.contrib, other_deduct: g.other}), base = c.gross - (Number(g.extra) || 0);
  const ln = (k, v, cl) => `<div class="${cl || ''}"><span>${k}</span><b>${v}</b></div>`;
  return ln(`${bkPeso(Number(g.rate) || 0)} × ${def} ${g.basis === 'month' ? (def === 1 ? 'month' : 'months') : (def === 1 ? 'day' : 'days')}`, bkPeso(base))
    + ln('+ Overtime or extra', bkPeso(Number(g.extra) || 0)) + ln('− Gov\'t contributions', bkPeso(Number(g.contrib) || 0), 'm') + ln('− Other deductions', bkPeso(Number(g.other) || 0), 'm')
    + ln('Take home each', bkPeso(c.net), 't' + (c.net < 0 ? ' bad' : '')); }
(function(){ const old = prFormRender; prFormRender = function(){
  if(!PRF || PRF.orig) return old.apply(this, arguments);
  if(NF94P.run !== PRF) nf94PrInit();
  nf94PrSync();
  const c = nf94PrCount(), T = nf94PrTot(), inc = NF94P.p.filter(pp => pp.inc).length, miss = NF94P.p.filter(pp => !pp.inc), owe = (typeof prValeBalances === 'function' ? prValeBalances() : {});
  const cnt = {g: NF94P.g.map((_, gi) => NF94P.p.filter(pp => pp.inc && pp.g === gi).length)};
  const pin = (gi, k, lab) => `<label><small>${lab}</small><span class="nf86-pin"><em>₱</em><input inputmode="decimal" value="${nf92E(NF94P.g[gi][k] || '')}" placeholder="0" oninput="NF94P.g[${gi}].${k}=this.value; nf94PrLive()"></span></label>`;
  const grp = (g, gi) => `<div class="gr"><div class="gh"><b>Rate ${nf94PrLetter(gi)}</b><span class="ct">${cnt.g[gi]} ${cnt.g[gi] === 1 ? 'person' : 'people'}</span>
      <span class="seg"><button type="button" class="${g.basis !== 'month' ? 'on' : ''}" onclick="NF94P.g[${gi}].basis='day'; prFormRender()">Per day</button><button type="button" class="${g.basis === 'month' ? 'on' : ''}" onclick="NF94P.g[${gi}].basis='month'; prFormRender()">Per month</button></span>
      ${NF94P.g.length > 1 ? `<button type="button" class="x" onclick="nf94PrDropG(${gi})">Remove rate</button>` : ''}</div>
    <div class="gb"><div class="in">${pin(gi, 'rate', g.basis === 'month' ? 'Monthly rate' : 'Daily rate')}${pin(gi, 'extra', 'Overtime or extra')}${pin(gi, 'contrib', "Gov't contributions")}${pin(gi, 'other', 'Other deductions')}</div>
      <div class="calc" id="nf94PrC${gi}">${nf94PrCalc(g, gi)}</div></div></div>`;
  const opts = sel => NF94P.g.map((g, gi) => `<option value="${gi}" ${sel === gi ? 'selected' : ''}>${nf92E(nf94PrRateLab(g, gi))}</option>`).join('');
  const row = (pp, i) => { const g = NF94P.g[pp.g] || NF94P.g[0], l = nf94PrLine(pp), cc = prCalc(l), def = nf94PrDef(g.basis), o = Number(owe[pp.n]) || 0;
    return `<div class="tr ${pp.inc ? '' : 'off'}" data-i="${i}"><label class="ck" title="Pay this person"><input type="checkbox" ${pp.inc ? 'checked' : ''} onchange="NF94P.p[${i}].inc=this.checked; prFormRender()" aria-label="Pay ${nf92E(pp.n)}"></label>
      <b class="nm"><span>${nf92E(pp.n)}</span>${pp.inc ? '' : '<small>not paid</small>'}</b>
      <select class="gs" onchange="NF94P.p[${i}].g=Number(this.value); prFormRender()" aria-label="Rate for ${nf92E(pp.n)}">${opts(pp.g)}</select>
      <span class="nf86-pin dy"><input inputmode="decimal" value="${nf92E(pp.days)}" placeholder="${def}" oninput="NF94P.p[${i}].days=this.value.trim(); nf94PrLive()" aria-label="${g.basis === 'month' ? 'Months' : 'Days'} for ${nf92E(pp.n)}"><em>${g.basis === 'month' ? 'mo' : 'days'}</em></span>
      <span class="av"><span class="nf86-pin"><em>₱</em><input inputmode="decimal" value="${nf92E(pp.adv)}" placeholder="0" oninput="NF94P.p[${i}].adv=this.value; nf94PrLive()" aria-label="Advance to take back from ${nf92E(pp.n)}">${o > 0 ? `<i class="ow" title="They still owe ${bkPeso(o)}">of ${bkPeso(o)}</i>` : ''}</span></span>
      <b class="th ${cc.net < 0 ? 'bad' : ''}" id="nf94PrR${i}">${pp.inc ? bkPeso(cc.net) : '—'}</b>
      ${pp.added ? `<button type="button" class="rm" onclick="nf94PrDropP(${i})" aria-label="Remove ${nf92E(pp.n)}">✕</button>` : '<span class="rm"></span>'}</div>`; };
  const dd = (c.all ? [`${c.all} ${c.all === 1 ? 'day' : 'days'} in range`] : []).concat(PRF.sat === false && c.sat ? [`− ${c.sat} Sat`] : [], !PRF.sun && c.sun ? [`− ${c.sun} Sun`] : [], Number(PRF.hol) ? [`− ${PRF.hol} ${Number(PRF.hol) === 1 ? 'holiday' : 'holidays'}`] : []);
  const fl = [['all', 'Everyone', NF94P.p.length], ['in', 'Being paid', inc], ['out', 'Not paid', miss.length], ['own', 'Own days', NF94P.p.filter(pp => pp.days !== '').length]];
  slModal('prModal', `<div class="sl-sheet-h"><b>${PRF.id ? 'Payroll (draft)' : 'Pay your staff'}</b><button class="sl-x" onclick="slClose('prModal')">✕</button></div>
    <div class="nf86-prf nf92-prf nf94-pr">
      <section class="per">
        <div class="dr"><span class="k">Start</span><input type="date" value="${PRF.from}" onchange="PRF.from=this.value; prFormRender()" aria-label="Start date"><b class="w">${nf94PrWords(PRF.from)}</b></div>
        <div class="dr"><span class="k">End</span><input type="date" value="${PRF.to}" onchange="PRF.to=this.value; prFormRender()" aria-label="End date"><b class="w">${nf94PrWords(PRF.to)}</b></div>
        <div class="op"><label class="tg ${PRF.sat !== false ? 'on' : ''}"><input type="checkbox" ${PRF.sat !== false ? 'checked' : ''} onchange="PRF.sat=this.checked; prFormRender()"> Count Saturdays <small>${c.sat} in range</small></label>
          <label class="tg ${PRF.sun ? 'on' : ''}"><input type="checkbox" ${PRF.sun ? 'checked' : ''} onchange="PRF.sun=this.checked; prFormRender()"> Count Sundays <small>${c.sun} in range</small></label>
          <span class="hol"><span>Holidays (not paid)</span><span class="stp"><button type="button" onclick="PRF.hol=Math.max(0,(Number(PRF.hol)||0)-1); prFormRender()" aria-label="One less holiday">−</button><b>${Number(PRF.hol) || 0}</b><button type="button" onclick="PRF.hol=(Number(PRF.hol)||0)+1; prFormRender()" aria-label="One more holiday">+</button></span></span></div>
        <div class="sd"><span>Days to pay</span><b>${c.pay} ${c.pay === 1 ? 'day' : 'days'}</b><small>${dd.join(' ')}${NF94P.g.some(g => g.basis === 'month') ? ` · monthly pay counts as ${c.months} ${c.months === 1 ? 'month' : 'months'}` : ''}</small></div>
      </section>
      <div class="pills"><div class="pl"><span>People paid</span><b id="nf94PrN">${inc} of ${NF94P.p.length}</b></div><div class="pl"><span>Total pay</span><b id="nf94PrG">${bkPeso(T.gross)}</b></div><div class="pl"><span>Deductions</span><b id="nf94PrD">− ${bkPeso(T.ded)}</b></div><div class="pl big"><span>Take-home to pay out</span><b id="prTot">${bkPeso(T.net)}</b></div></div>
      <section class="grs"><div class="hd"><h3>Pay rates</h3><small>Set each rate once, then pick who gets it in the list below.</small></div>
        ${NF94P.g.map(grp).join('')}
        <button type="button" class="nf86-add" onclick="NF94P.g.push(nf94PrBlankG()); prFormRender()">+ Add another rate</button></section>
      <section class="ros"><div class="hd"><h3>Who gets paid</h3><button type="button" class="btn btn-primary nf94-addp" onclick="NF94P.add=!NF94P.add; prFormRender(); setTimeout(()=>{ const e=document.getElementById('nf94PrNew'); if(e) e.focus(); }, 30)">+ Add people</button></div>
        <small class="hint">Untick anyone not paid this time. Type in Days only for someone who worked a different number. Advance = cash you lent them, taken back from this pay.</small>
        ${NF94P.add ? `<div class="addp"><input id="nf94PrNew" placeholder="Type a name. Add several with commas: Ana, Ben, Carlo" onkeydown="if(event.key==='Enter') nf94PrAddNames()"><button type="button" class="btn btn-primary" onclick="nf94PrAddNames()">Add</button></div>` : ''}
        <div class="tb"><input type="search" placeholder="Search a name" value="${nf92E(NF94P.q)}" oninput="NF94P.q=this.value; nf94PrFilter()" aria-label="Search a name">
          <div class="fl">${fl.map(([k, l, n]) => `<button type="button" data-f="${k}" class="${NF94P.f === k ? 'on' : ''}" onclick="NF94P.f='${k}'; nf94PrFilter()">${l} <b>${n}</b></button>`).join('')}</div></div>
        <div class="tbl"><div class="hr"><span>Pay</span><span>Name</span><span>Rate</span><span>Days</span><span>Advance</span><span>Take home</span><span></span></div>
          ${NF94P.p.map(row).join('') || '<div class="none">No one yet. Tap Add people.</div>'}<div class="none nf94-nf" hidden>No one matches.</div></div>
        ${miss.length ? `<div class="miss"><span><b>${miss.length} not being paid:</b> ${miss.slice(0, 6).map(pp => nf92E(pp.n)).join(', ')}${miss.length > 6 ? ` and ${miss.length - 6} more` : ''}</span><button type="button" onclick="NF94P.p.forEach(pp=>pp.inc=true); prFormRender()">Pay them too</button></div>` : ''}
      </section>
      <div class="pf"><span class="lb">Paid from</span><span class="seg">${[['cash', 'Cash drawer'], ['gcash', 'GCash'], ['bank', 'Bank']].map(([k, l]) => `<button type="button" class="${(PRF.payFrom || 'cash') === k ? 'on' : ''}" onclick="PRF.payFrom='${k}'; prFormRender()">${l}</button>`).join('')}</span></div>
      <div class="sl-err" id="prErr">${nf92E(PRF.err || '')}</div>
      <div class="ac"><button class="btn btn-outline" onclick="nf94PrSync(); prSave(false)" ${PRF.saving ? 'disabled' : ''}>Save as draft</button><button class="btn btn-primary" onclick="nf94PrSync(); nf86PrPay()" ${PRF.saving ? 'disabled' : ''}>${PRF.saving ? 'Saving…' : `Pay ${bkPeso(T.net)} now`}</button></div>
    </div>`);
  const sh = document.querySelector('#prModal .sl-sheet'); if(sh) sh.classList.add('nf86-sheet', 'nf92-sheet', 'nf94-prs');
  nf94PrFilter(); };
  prFormRender._nf86 = 1; window.prFormRender = prFormRender; })();
function nf94PrFilter(){ const q = String(NF94P.q || '').trim().toLowerCase(); let shown = 0;
  document.querySelectorAll('#prModal .nf94-pr .tbl .tr').forEach(r => { const pp = NF94P.p[Number(r.dataset.i)]; if(!pp) return;
    const ok = (!q || pp.n.toLowerCase().includes(q)) && (NF94P.f === 'all' || NF94P.f === 'in' && pp.inc || NF94P.f === 'out' && !pp.inc || NF94P.f === 'own' && pp.days !== '');
    const want = ok ? '' : 'none'; if(r.style.display !== want) r.style.display = want; if(ok) shown++; });
  const nf = document.querySelector('#prModal .nf94-nf'); if(nf){ const h = shown > 0 || !NF94P.p.length; if(nf.hidden !== h) nf.hidden = h; }
  document.querySelectorAll('#prModal .nf94-pr .fl button').forEach(b => { const on = b.dataset.f === NF94P.f; if(b.classList.contains('on') !== on) b.classList.toggle('on', on); }); }
function nf94PrLive(){ nf94PrSync(); const T = nf94PrTot(), set = (id, v) => { const e = document.getElementById(id); if(e && e.textContent !== v) e.textContent = v; };
  NF94P.g.forEach((g, gi) => { const e = document.getElementById('nf94PrC' + gi), h = nf94PrCalc(g, gi); if(e && e.innerHTML !== h) e.innerHTML = h;
    document.querySelectorAll(`#prModal select.gs option[value="${gi}"]`).forEach(o => { const t = nf94PrRateLab(g, gi); if(o.textContent !== t) o.textContent = t; }); });
  NF94P.p.forEach((pp, i) => { const e = document.getElementById('nf94PrR' + i); if(!e) return; const c = prCalc(nf94PrLine(pp)); set('nf94PrR' + i, pp.inc ? bkPeso(c.net) : '—'); e.classList.toggle('bad', c.net < 0); });
  set('nf94PrG', bkPeso(T.gross)); set('nf94PrD', '− ' + bkPeso(T.ded)); set('prTot', bkPeso(T.net));
  const b = document.querySelector('#prModal .nf94-pr .ac .btn-primary'); if(b && !PRF.saving){ const t = `Pay ${bkPeso(T.net)} now`; if(b.textContent !== t) b.textContent = t; } }
function nf94PrAddNames(){ const e = document.getElementById('nf94PrNew'); if(!e) return; const have = new Set(NF94P.p.map(pp => pp.n.toLowerCase()));
  const names = String(e.value || '').split(',').map(s => s.trim().slice(0, 80)).filter(Boolean); let added = 0;
  names.forEach(n => { if(have.has(n.toLowerCase())) return; have.add(n.toLowerCase()); NF94P.p.push({n, inc: true, g: 0, days: '', adv: '', added: true}); added++; });
  if(!names.length){ PRF.err = 'Type a name first.'; } else { PRF.err = added ? '' : 'Already on the list.'; }
  NF94P.add = true; prFormRender(); const n = document.getElementById('nf94PrNew'); if(n) n.focus();
  if(added) showToast(`Added ${added} ${added === 1 ? 'person' : 'people'} on rate A. Change their rate in the list if needed.`, 'success'); }
function nf94PrDropP(i){ const pp = NF94P.p[i]; if(!pp) return; NF94P.p.splice(i, 1); prFormRender();
  if(typeof nf84Undo === 'function') nf84Undo(`Removed ${pp.n}`, () => { NF94P.p.splice(i, 0, pp); prFormRender(); }); }
function nf94PrDropG(gi){ const g = NF94P.g[gi]; if(!g || NF94P.g.length < 2) return; const was = NF94P.p.map(pp => pp.g);
  NF94P.g.splice(gi, 1); NF94P.p.forEach(pp => { if(pp.g === gi) pp.g = 0; else if(pp.g > gi) pp.g--; }); prFormRender();
  if(typeof nf84Undo === 'function') nf84Undo(`Removed rate ${nf94PrLetter(gi)}. Its people moved to rate A.`, () => { NF94P.g.splice(gi, 0, g); NF94P.p.forEach((pp, k) => { pp.g = was[k]; }); prFormRender(); }); }
