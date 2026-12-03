/* R95 Payments: strong bar hues, row borders, decongested rows, equal filter pills */
const NF95_HUE = {'#FEE2E2': '#DC2626', '#FFE38A': '#FACC15', '#B7E4C7': 'linear-gradient(90deg,#2BB673,#16A34A)', '#D9DEE5': '#98A2B3'};
function nf95Hue(c){ return NF95_HUE[String(c || '').toUpperCase()] || c; }
nf93Bar = function(parts){ const tot = parts.reduce((a, p) => a + p.v, 0) || 1; return `<div class="nf93-bar nf95-bar" role="img" aria-label="${parts.map(p => p.l + ' ' + Math.round(p.v / tot * 100) + ' percent').join(', ')}">${parts.filter(p => p.v > 0).map(p => `<i style="width:${(p.v / tot * 100).toFixed(2)}%;background:${nf95Hue(p.c)}" title="${nf93E(p.l)}"></i>`).join('')}</div>`; };
nf93Big = function(title, rows, note){ const mx = Math.max(1, ...rows.map(r => r.v)); return `<div class="nf93-big nf95-big"><h4>${nf93E(title)}</h4>${rows.slice(0, 3).map(r => `<div><span>${nf93E(r.l)}</span><s style="width:${Math.max(4, r.v / mx * 100).toFixed(1)}%;background:${nf95Hue(r.c)}"></s><b>${r.money === false ? r.v : nf93P(r.v)}</b></div>`).join('') || '<p class="nf93-none">Nothing here.</p>'}${note ? `<p class="nf93-tip">${note}</p>` : ''}</div>`; };
try{ window.nf93Bar = nf93Bar; window.nf93Big = nf93Big; }catch(e){}
function nf95BankFix(html){
  const t = document.createElement('template'); t.innerHTML = html; const root = t.content;
  const tone = el => { const bg = String((el && el.getAttribute('style')) || '').toUpperCase(); return /FEE2E2/.test(bg) ? 'r' : /FFE38A/.test(bg) ? 'y' : /B7E4C7/.test(bg) ? 'g' : ''; };
  root.querySelectorAll('.nf93-flow .st').forEach(b => { const m = /--c:\s*([^;"]+)/.exec(b.getAttribute('style') || ''); if(m){ const k = tone({getAttribute: () => 'x' + m[1]}); b.classList.add('nf95-t' + (k || 'n')); } });
  root.querySelectorAll('.tr.r94').forEach(r => {
    const pl = r.querySelector('.end .pl'), k = tone(pl); if(k){ r.classList.add('nf95-b' + k); pl.classList.add('nf95-c' + k); }
    const end = r.querySelector('.end'), act = r.querySelector('.act');
    if(act && end){ act.querySelectorAll('button').forEach(b => end.appendChild(b)); act.remove(); }
    r.querySelectorAll('.mid small').forEach(s => { const x = s.textContent;
      if(/^Waiting for someone to check the slip$/i.test(x)) s.textContent = 'Not checked yet';
      else if(/ · not deposited yet$/.test(x)) s.textContent = x.replace(/ · not deposited yet$/, ''); });
    const oc = r.getAttribute('onclick') || '';
    if(end && /nf87DepOpen/.test(oc) && pl && /Not checked/.test(pl.textContent)){ const b = document.createElement('button'); b.type = 'button'; b.className = 'nf82-btn p nf95-rb'; b.textContent = 'Check slip'; b.setAttribute('onclick', 'event.stopPropagation();' + oc); end.appendChild(b); }
    if(end && /openOrderDetailModal/.test(oc) && pl && /To confirm/.test(pl.textContent)){ const b = document.createElement('button'); b.type = 'button'; b.className = 'nf82-btn p nf95-rb'; b.textContent = 'Confirm payment'; b.setAttribute('onclick', 'event.stopPropagation();' + oc); end.appendChild(b); }
  });
  const tabs = {cash: ['Cash with', 'the team'], deps: ['Deposits', 'recorded'], pays: ['Payments', 'last 30 days']};
  root.querySelectorAll('.nf93-bt .tb button').forEach(b => { const k = (/nf93BankTab\('(\w+)'\)/.exec(b.getAttribute('onclick') || '') || [])[1], em = b.querySelector('em'), n = em ? em.textContent : '0';
    if(!tabs[k]) return; b.classList.add('nf95-tab', 'k-' + k); b.innerHTML = `<span class="l"><b>${tabs[k][0]}</b><small>${tabs[k][1]}</small></span><em class="n${n === '0' ? ' z' : ''}">${n}</em>`; });
  const bt = root.querySelector('.nf93-bt'); if(bt) bt.classList.add('nf95-bt');
  return t.innerHTML;
}
(function(){ const orig = nf87BankRender;
  nf87BankRender = function(host){ if(!host) return orig.apply(this, arguments); let html = null;
    const fake = {closest: s => host.closest(s), querySelector: s => host.querySelector(s)}; Object.defineProperty(fake, 'innerHTML', {get: () => host.innerHTML, set: v => { html = v; }});
    try{ orig.call(this, fake); }catch(e){ return orig.apply(this, arguments); }
    if(html === null) return; const out = nf95BankFix(html); if(host.innerHTML !== out) host.innerHTML = out; };
  try{ window.nf87BankRender = nf87BankRender; }catch(e){}
})();
