/* ===== Round 97 ===== */
function nf97E(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c])); }
/* ---------- New utang always shows ----------
   Home shows one person per column, so a new utang used to hide behind older ones. Anything added in the last 3 days
   now goes first in its column with a "New" tag, on Home and in Payments. */
function nf97NewIds(){ try{ const o = JSON.parse(localStorage.getItem('nf97-new-ut') || '{}'), now = Date.now(); let ch = false;
  Object.keys(o).forEach(k => { if(!(now - o[k] < 3 * 864e5)){ delete o[k]; ch = true; } }); if(ch) localStorage.setItem('nf97-new-ut', JSON.stringify(o)); return o; }catch(e){ return {}; } }
function nf97MarkNew(id){ if(!id) return; try{ const o = nf97NewIds(); o[id] = Date.now(); localStorage.setItem('nf97-new-ut', JSON.stringify(o)); }catch(e){} }
function nf97IsNew(g){ const o = nf97NewIds(); return !!(g && (g.items || []).some(i => o[i.id] || (i.sale && o[i.sale.id]))); }
(function(){ const base = nf83Rows; nf83Rows = function(){ const rows = base.apply(this, arguments), o = nf97NewIds(); if(!Object.keys(o).length) return rows;
  rows.forEach((g, i) => { g.fresh = nf97IsNew(g); g._i = i; });
  const rk = {late: 0, soon: 1, later: 2}; return rows.sort((a, b) => (rk[a.bucket] - rk[b.bucket]) || ((b.fresh ? 1 : 0) - (a.fresh ? 1 : 0)) || (a._i - b._i)); }; window.nf83Rows = nf83Rows; })();
function nf97Tag(h, g){ if(!g || !g.fresh) return h; const n = '<b>' + nf86E(g.name) + '</b>'; const i = h.indexOf(n); return i < 0 ? h : h.slice(0, i + n.length) + '<em class="nf97-new">New</em>' + h.slice(i + n.length); }
(function(){ const a = nf86MiniCard; nf86MiniCard = function(g){ return nf97Tag(a.apply(this, arguments), g); }; window.nf86MiniCard = nf86MiniCard;
  const b = nf85Card; nf85Card = function(g){ return nf97Tag(b.apply(this, arguments), g); }; window.nf85Card = nf85Card; })();
(function(){ const base = nf94SaveWalk; nf94SaveWalk = async function(){ const r = await base.apply(this, arguments); try{ const d = NF88O && NF88O.done; if(d && d.utang > 0) nf97MarkNew(d.saleId); }catch(e){} return r; }; window.nf94SaveWalk = nf94SaveWalk; })();
/* from the "Utang noted" box: close the popup and show the person on Home */
function nf97SeeUt(name){ try{ nf88Close(); }catch(e){} go('dashboard');
  setTimeout(() => { const w = document.querySelector('#page-dashboard .nf86-who'); if(!w) return; w.scrollIntoView({behavior: 'smooth', block: 'center'});
    const c = [...w.querySelectorAll('.nf86-mc')].find(x => (x.querySelector('.n b') || {}).textContent === name); if(c){ c.classList.add('nf97-flash'); setTimeout(() => c.classList.remove('nf97-flash'), 2600); } }, 700); }
window.nf97SeeUt = nf97SeeUt;

/* ---------- Order screen: name box has its own dropdown ----------
   Type to search, or tap ▾ to scroll through every saved customer / supplier. */
function nf97DdNames(){ try{ return nf95WhoNames(); }catch(e){ return []; } }
function nf97DdFill(q, open){ const box = document.querySelector('.nf97-dl'); if(!box) return; const all = nf97DdNames(), k = String(q || '').trim().toLowerCase();
  const ls = (k ? all.filter(n => n.toLowerCase().includes(k)) : all).slice(0, 200); window._nf97dd = ls;
  const html = ls.length ? ls.map((n, i) => `<button type="button" role="option" data-i="${i}" onmousedown="event.preventDefault()" onclick="nf97DdPick(${i})">${nf97E(n)}</button>`).join('')
    : `<p class="em">${k ? 'No match. It will be saved as a new name.' : 'No saved names yet. Type a name.'}</p>`;
  if(box.innerHTML !== html) box.innerHTML = html;
  if(open != null){ box.hidden = !open; const b = document.querySelector('.nf97-cb .dd'); if(b) b.setAttribute('aria-expanded', String(!!open)); } }
function nf97DdToggle(){ const box = document.querySelector('.nf97-dl'), inp = document.getElementById('nf95Who'); if(!box) return;
  if(box.hidden){ nf97DdFill('', true); if(inp) inp.focus(); } else nf97DdFill('', false); }
function nf97DdPick(i){ const n = (window._nf97dd || [])[i]; if(n == null) return; const inp = document.getElementById('nf95Who'); if(inp) inp.value = n; nf97DdFill('', false); nf95WhoSet(n); }
function nf97WhoDd(){ const inp = document.getElementById('nf95Who'); if(!inp || inp.dataset.nf97) return; inp.dataset.nf97 = '1'; inp.removeAttribute('list'); if(/^Walk-in —/.test(inp.placeholder)) inp.placeholder = 'Walk-in, or type a name';
  const p = inp.parentElement; if(!p) return; const f = document.createElement('span'); f.className = 'nf97-cb'; p.insertBefore(f, inp); f.appendChild(inp);
  const clr = p.querySelector(':scope > .clr'); if(clr) f.appendChild(clr);
  f.insertAdjacentHTML('beforeend', `<button type="button" class="dd" aria-label="Show all names" aria-haspopup="listbox" aria-expanded="false" onmousedown="event.preventDefault()" onclick="nf97DdToggle()"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg></button><div class="nf97-dl" role="listbox" hidden></div>`);
  inp.addEventListener('input', () => nf97DdFill(inp.value, true));
  inp.addEventListener('blur', () => setTimeout(() => nf97DdFill('', false), 150));
  inp.addEventListener('keydown', e => { const box = document.querySelector('.nf97-dl'); if(!box) return;
    if(e.key === 'Escape' && !box.hidden){ e.stopPropagation(); nf97DdFill('', false); return; }
    if(e.key === 'ArrowDown' || e.key === 'ArrowUp'){ e.preventDefault(); if(box.hidden) nf97DdFill(inp.value, true); const bs = [...box.querySelectorAll('button')]; if(!bs.length) return;
      let j = bs.findIndex(b => b.classList.contains('on')); j = e.key === 'ArrowDown' ? Math.min(bs.length - 1, j + 1) : Math.max(0, j - 1); bs.forEach((b, x) => b.classList.toggle('on', x === j)); bs[j].scrollIntoView({block: 'nearest'}); return; }
    if(e.key === 'Enter' && !box.hidden){ const on = box.querySelector('button.on'); if(on){ e.preventDefault(); e.stopPropagation(); nf97DdPick(+on.dataset.i); } } }, true); }
(function(){ const base = nf88Paint; nf88Paint = function(){ const r = base.apply(this, arguments); try{ nf97WhoDd(); }catch(e){} return r; }; window.nf88Paint = nf88Paint; })();
window.nf97DdToggle = nf97DdToggle; window.nf97DdPick = nf97DdPick;

/* ---------- Payments: everyone shows in "Biggest first" (10 rows, then "Show N more"), both top cards same height ---------- */
nf93Big = function(title, rows, note){ const mx = Math.max(1, ...rows.map(r => r.v)), lim = 10;
  const row = r => `<div><span title="${nf93E(r.l)}">${nf93E(r.l)}</span><s style="width:${Math.max(4, r.v / mx * 100).toFixed(1)}%;background:${typeof nf95Hue === 'function' ? nf95Hue(r.c) : r.c}"></s><b>${r.money === false ? r.v : nf93P(r.v)}</b></div>`;
  const more = rows.length - lim;
  return `<div class="nf93-big nf95-big"><h4>${nf93E(title)}${rows.length > 1 ? ` <em class="nf97-n">${rows.length}</em>` : ''}</h4>${rows.slice(0, lim).map(row).join('') || '<p class="nf93-none">Nothing here.</p>'}${more > 0 ? `<details class="nf97-more"><summary>Show ${more} more</summary>${rows.slice(lim).map(row).join('')}</details>` : ''}${note ? `<p class="nf93-tip">${note}</p>` : ''}</div>`; };
window.nf93Big = nf93Big;
function nf97NatH(card){ const cs = getComputedStyle(card), n = v => parseFloat(v) || 0; let h = n(cs.paddingTop) + n(cs.paddingBottom) + n(cs.borderTopWidth) + n(cs.borderBottomWidth);
  const kids = [...card.children].filter(k => getComputedStyle(k).display !== 'none'), gap = n(cs.rowGap);
  kids.forEach(k => { if(k.classList.contains('nf93-big')){ const bs = getComputedStyle(k), bk = [...k.children].filter(x => getComputedStyle(x).display !== 'none');
      h += bk.reduce((a, x) => a + x.getBoundingClientRect().height, 0) + n(bs.rowGap) * Math.max(0, bk.length - 1) + n(bs.paddingTop) + n(bs.paddingBottom); }
    else { const ks = getComputedStyle(k); h += k.getBoundingClientRect().height + n(ks.marginTop) + n(ks.marginBottom); } });
  return Math.ceil(h + gap * Math.max(0, kids.length - 1)); }
nf96PayAlign = function(){ const pg = document.getElementById('page-collections'); if(!pg || !pg.classList.contains('active')) return;
  const c = pg.querySelector('#nf93ThC .nf93-th'), s = pg.querySelector('#nf93ThS .nf93-th'); if(!c || !s) return;
  const a = c.getBoundingClientRect(), b = s.getBoundingClientRect(), side = Math.abs(a.top - b.top) < 4 && Math.abs(a.left - b.left) > 40;
  const v = side ? Math.max(nf97NatH(c), nf97NatH(s)) + 'px' : '';
  if(c.style.minHeight !== v) c.style.minHeight = v; if(s.style.minHeight !== v) s.style.minHeight = v; };
window.nf96PayAlign = nf96PayAlign;
document.addEventListener('toggle', e => { if(e.target && e.target.classList && e.target.classList.contains('nf97-more')) try{ nf96PayAlign(); }catch(x){} }, true);

/* ---------- Deliveries: ready table — customer alone, order in its own column, one line per item with its own qty ---------- */
nf95ReadyTable = function(){ const ready = nf75Ready(); if(!ready.length) return '';
  const rows = ready.map((po, i) => { const b = (buyersData || []).find(x => x.id === po.buyerId) || {}, addr = po.deliveryAddress || b.location || '', ls = po.lineItems || [], amt = typeof poTotal === 'function' ? poTotal(po) : 0;
    const lines = ls.map(l => `<span class="ln"><span class="p">${nf95DE(l.product)}</span><span class="qq"><b>${nf95DE(l.qty)}</b>${l.unit ? ` <small>${nf95DE(l.unit)}</small>` : ''}</span></span>`).join('') || '<span class="ln"><span class="p">No items yet</span><span class="qq">—</span></span>';
    return `<div class="tr" role="button" tabindex="0" onclick="if(!event.target.closest('a,button')) openOrderDetailModal('${po.id}', true)" onkeydown="if(event.key==='Enter') openOrderDetailModal('${po.id}', true)"><span class="n">${i + 1}</span><span class="c"><b>${nf95DE(po.buyerName)}</b></span>
      <span class="od"><b>${nf95DE(String(po.poNumber || '').replace(/^PO-\d{4}-/, '') || '—')}</b><small>${ls.length} item${ls.length === 1 ? '' : 's'}</small></span>
      <span class="it">${lines}</span><span class="a">${nfP(amt)}</span><span class="wh">${nf95Pin(addr)}</span></div>`; }).join('');
  return `<div class="nf95-rt-tbl nf97-rt"><div class="th"><span>#</span><span>Customer</span><span class="od">Order</span><span class="it"><span class="ln"><span class="p">Item</span><span class="qq">Qty</span></span></span><span class="a">Amount</span><span class="wh">Where</span></div>${rows}</div>`; };
window.nf95ReadyTable = nf95ReadyTable;

/* ---------- Maps: our own address card covers Google's "Open in Maps" box; Waze button for drivers ---------- */
nf96MapFrame = function(a, h, id){ if(!a) return ''; const wz = 'https://waze.com/ul?q=' + encodeURIComponent(a) + '&navigate=yes';
  return `<div class="nf96-mw"><iframe class="nf96-map"${id ? ` id="${id}"` : ''} style="height:${h || 340}px" title="Map of ${nf96E(a)}" loading="lazy" referrerpolicy="no-referrer-when-downgrade" allowfullscreen src="${nf96MapSrc(a)}"></iframe>
    <div class="cv nf97-cv"><span class="ad">${typeof nf95DI === 'function' ? nf95DI('pin', 15) : ''}<b>${nf96E(a)}</b></span><small>Drag the map to move · + and − to zoom</small><a class="wz" href="${wz}" target="_blank" rel="noopener" onclick="event.stopPropagation()">Open in Waze</a></div></div>`; };
window.nf96MapFrame = nf96MapFrame;

/* ---------- Online store: category box opens its list only when tapped; clearing it just empties it ---------- */
function nf97CatList(){ try{ return [...new Set(Object.values((nf89St().cats) || {}).filter(Boolean))].sort(); }catch(e){ return []; } }
function nf97CatBox(){ let b = document.getElementById('nf97CatDl'); if(!b){ b = document.createElement('div'); b.id = 'nf97CatDl'; b.className = 'nf97-dl nf97-fx'; b.setAttribute('role', 'listbox'); b.hidden = true; document.body.appendChild(b); } return b; }
function nf97CatShow(inp, q){ const b = nf97CatBox(), k = String(q || '').trim().toLowerCase(), all = nf97CatList().filter(c => c.toLowerCase() !== String(inp.value || '').trim().toLowerCase() || !k);
  const ls = k ? all.filter(c => c.toLowerCase().includes(k)) : all; if(!ls.length){ b.hidden = true; return; }
  window._nf97cat = {inp, ls}; b.innerHTML = ls.map((c, i) => `<button type="button" role="option" onmousedown="event.preventDefault()" onclick="nf97CatPick(${i})">${nf97E(c)}</button>`).join('');
  const r = inp.getBoundingClientRect(); b.style.left = Math.max(8, r.left) + 'px'; b.style.top = (r.bottom + 4) + 'px'; b.style.width = Math.max(180, r.width) + 'px'; b.hidden = false; }
function nf97CatHide(){ const b = document.getElementById('nf97CatDl'); if(b && !b.hidden) b.hidden = true; }
function nf97CatPick(i){ const s = window._nf97cat; if(!s) return; const v = s.ls[i]; s.inp.value = v; nf97CatHide(); s.inp.dispatchEvent(new Event('change', {bubbles: true})); s.inp.blur(); }
window.nf97CatPick = nf97CatPick;
document.addEventListener('mousedown', e => { const t = e.target; if(t && t.matches && t.matches('input.nf94-cat')){ if(t.getAttribute('list')) t.removeAttribute('list'); setTimeout(() => nf97CatShow(t, ''), 0); }
  else if(!(t && t.closest && t.closest('#nf97CatDl'))) nf97CatHide(); }, true);
document.addEventListener('input', e => { const t = e.target; if(!(t && t.matches && t.matches('input.nf94-cat'))) return; if(t.getAttribute('list')) t.removeAttribute('list');
  if(!t.value.trim()) nf97CatHide(); else nf97CatShow(t, t.value); }, true);
document.addEventListener('focusin', e => { const t = e.target; if(t && t.matches && t.matches('input.nf94-cat') && t.getAttribute('list')) t.removeAttribute('list'); }, true);
document.addEventListener('focusout', e => { const t = e.target; if(t && t.matches && t.matches('input.nf94-cat')) setTimeout(nf97CatHide, 120); }, true);
document.addEventListener('keydown', e => { const t = e.target; if(!(t && t.matches && t.matches('input.nf94-cat'))) return; if(e.key === 'Escape') nf97CatHide(); if(e.key === 'Enter'){ e.preventDefault(); nf97CatHide(); t.blur(); } }, true);
window.addEventListener('scroll', nf97CatHide, true);
(function(){ const base = nf90StoreHtml; nf90StoreHtml = function(){ return base.apply(this, arguments).split(' list="nf94Cats"').join(''); }; window.nf90StoreHtml = nf90StoreHtml; })();
