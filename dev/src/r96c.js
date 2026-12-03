/* ---------- Maps stay on the page ----------
   Every map pin opens a map right here (a popup, or under the pin when a popup is already open). The map can be
   dragged and zoomed; nothing opens Google Maps in a new tab. Zoomed close enough to see the streets around a stop. */
function nf96E(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c])); }
function nf96MapSrc(a, z){ a = String(a || ''); if(!/philippines|pilipinas|\bph\b/i.test(a)) a += ', Philippines'; return 'https://www.google.com/maps?q=' + encodeURIComponent(a) + '&z=' + (z || 16) + '&output=embed'; }
function nf96MapFrame(a, h, id){ return a ? `<div class="nf96-mw"><iframe class="nf96-map"${id ? ` id="${id}"` : ''} style="height:${h || 340}px" title="Map of ${nf96E(a)}" loading="lazy" referrerpolicy="no-referrer-when-downgrade" allowfullscreen src="${nf96MapSrc(a)}"></iframe><span class="cv" aria-hidden="true">${typeof nf95DI === 'function' ? nf95DI('pin', 14) : ''}Map · drag to move</span></div>` : ''; }
function nf96MapQ(href){ try{ const u = new URL(href, location.href); if(!/google\.[a-z.]+$/.test(u.hostname) || !/^\/maps/.test(u.pathname)) return ''; const q = u.searchParams.get('query') || u.searchParams.get('q'); if(q) return q; const m = /\/maps\/search\/([^/?]+)/.exec(u.pathname); return m ? decodeURIComponent(m[1].replace(/\+/g, ' ')) : ''; }catch(e){ return ''; } }
function nf96MapOpen(a, title){ if(!a) return; nf45Pop('nf96Map', title || 'Map', `<div class="nf96-mapw"><p class="ad">${typeof nf95DI === 'function' ? nf95DI('pin', 18) : '📍'}<b>${nf96E(a)}</b></p>${nf96MapFrame(a, 380)}<p class="nt">Drag the map to look around. Use + and − to zoom.</p></div>`, '', {wide: true}); }
function nf96MapInline(link, a){ const host = link.closest('dd, li, .row, .r, div') || link.parentElement; const nx = host.nextElementSibling;
  if(nx && nx.classList.contains('nf96-inmap')){ nx.remove(); return; }
  host.insertAdjacentHTML('afterend', `<div class="nf96-inmap">${nf96MapFrame(a, 260)}<button type="button" class="nf82-btn s" onclick="this.parentElement.remove()">Hide map</button></div>`); }
document.addEventListener('click', e => { const a = e.target && e.target.closest ? e.target.closest('a[href*="google.com/maps"], a[href*="maps.google."]') : null; if(!a) return;
  const q = nf96MapQ(a.getAttribute('href')); if(!q) return; e.preventDefault(); e.stopPropagation();
  if(a.closest('.sl-sheet, .sl-modal, .nf45-pop, [role=dialog], #nf95PickMap')) nf96MapInline(a, q); else nf96MapOpen(q); }, true);
/* deliveries: one map for the whole run, tap a stop to move the map there */
function nf96RunStops(rid){ const rt = (typeof routesCache !== 'undefined' ? routesCache : []).find(r => r.id === rid); return rt ? (rt.stops || []).map((s, i) => ({i, n: s.buyer_name, a: s.address, st: typeof nfStopState === 'function' ? nfStopState(rt, s) : ''})) : []; }
function nf96RunMap(rid, sid){ const ls = nf96RunStops(rid).filter(s => s.a); if(!ls.length){ showToast('No addresses on this run yet.', 'warn'); return; }
  const rt = (routesCache || []).find(r => r.id === rid) || {}; let k = 0; if(sid){ const j = (rt.stops || []).findIndex(s => s.id === sid); const f = ls.findIndex(s => s.i === j); if(f >= 0) k = f; } else { const f = ls.findIndex(s => s.st !== 'done' && s.st !== 'fail'); if(f >= 0) k = f; }
  window._nf96Run = ls;
  nf45Pop('nf96Map', 'Map of today’s stops', `<div class="nf96-rmap"><ol class="ls">${ls.map((s, j) => `<li><button type="button" class="${j === k ? 'on' : ''} s-${s.st || 'p'}" onclick="nf96RunPick(${j})"><span class="n">${s.i + 1}</span><span class="w"><b>${nf96E(s.n)}</b><small>${nf96E(s.a)}</small></span><em>${s.st === 'done' ? 'Done' : s.st === 'fail' ? 'Couldn’t do' : 'Pending'}</em></button></li>`).join('')}</ol>
    <div class="mp">${nf96MapFrame(ls[k].a, 420, 'nf96RunF')}<p class="nt">Tap a stop to move the map there. Drag to look around.</p></div></div>`, '', {wide: true}); }
function nf96RunPick(j){ const ls = window._nf96Run || [], s = ls[j]; if(!s) return; const f = document.getElementById('nf96RunF'); if(f) f.src = nf96MapSrc(s.a);
  document.querySelectorAll('.nf96-rmap .ls button').forEach((b, i) => b.classList.toggle('on', i === j)); }
window.nf96RunMap = nf96RunMap; window.nf96RunPick = nf96RunPick; window.nf96MapOpen = nf96MapOpen;
(function(){ if(typeof nf95RunCard !== 'function') return; const base = nf95RunCard; nf95RunCard = function(r){ let h = base.apply(this, arguments);
  if(r && (r.stops || []).some(s => s.address)) h = h.replace(/<button type="button" class="btn btn-outline btn-sm" onclick="nf95RunOpen\(/, `<button type="button" class="btn btn-outline btn-sm nf96-mapb" onclick="nf96RunMap('${r.id}')">Map</button>$&`);
  return h; }; window.nf95RunCard = nf95RunCard; })();
/* ---------- Online store ---------- */
/* cut-off: "Other time" opens a simple hour / minute / AM-PM picker with a Set button */
nf95CutHtml = (function(base){ return function(v){ let h = base.apply(this, arguments); const other = v && !NF95_CUTS.some(c => c[0] === v);
  const m = /^(\d\d):(\d\d)$/.exec(other ? v : '') || [], hh = m[1] != null ? +m[1] : 15, mm = m[2] || '00', h12 = ((hh + 11) % 12) + 1, pm = hh >= 12;
  h = h.replace(/<label class="(on)?"><span>[^<]*<\/span><input type="time"[^>]*><\/label>/, `<button type="button" class="ot${other ? ' on' : ''}" onclick="nf96OtOpen(this)" aria-expanded="false">${other ? nf94Hm(v) : 'Other time'}</button>`);
  const pick = `<div class="nf96-ot" hidden><span>Cut-off at</span><select id="nf96OtH" aria-label="Hour">${Array.from({length: 12}, (_, i) => i + 1).map(n => `<option ${n === h12 ? 'selected' : ''}>${n}</option>`).join('')}</select><b>:</b>
    <select id="nf96OtM" aria-label="Minutes">${['00', '15', '30', '45'].map(x => `<option ${x === mm ? 'selected' : ''}>${x}</option>`).join('')}</select>
    <select id="nf96OtA" aria-label="AM or PM"><option ${pm ? '' : 'selected'}>AM</option><option ${pm ? 'selected' : ''}>PM</option></select>
    <button type="button" class="nf82-btn p" onclick="nf96OtSet()">Set</button><button type="button" class="nf82-btn s" onclick="this.parentElement.hidden=true">Cancel</button></div>`;
  return h.replace('<div class="day"', pick + '<div class="day"'); }; })(nf95CutHtml);
window.nf95CutHtml = nf95CutHtml;
function nf96OtOpen(b){ const p = b.closest('.nf95-cut').querySelector('.nf96-ot'); if(!p) return; p.hidden = !p.hidden; b.setAttribute('aria-expanded', String(!p.hidden)); if(!p.hidden){ const s = p.querySelector('select'); if(s) s.focus(); } }
function nf96OtSet(){ const g = id => (document.getElementById(id) || {}).value; let h = Number(g('nf96OtH')) % 12; if(g('nf96OtA') === 'PM') h += 12; const t = String(h).padStart(2, '0') + ':' + (g('nf96OtM') || '00'); nf95CutSet(t); showToast('Cut-off set to ' + nf94Hm(t) + '. Press Save to keep it.', 'success'); }
window.nf96OtOpen = nf96OtOpen; window.nf96OtSet = nf96OtSet;
/* pickup: map in the page with "This is the spot", and a Save address button for a new address */
function nf96PickMapHtml(a, isNew){ return a && a.length > 5 ? `${nf96MapFrame(a, 230)}<div class="mf"><span class="ok" hidden>✓ Location confirmed</span><button type="button" class="nf82-btn s nf96-spot" onclick="nf96Spot(this, ${isNew ? 'true' : 'false'})">${typeof nf95DI === 'function' ? nf95DI('pin', 15) : ''}This is the spot</button></div>` : `<p class="nf96-mph">Type the address to see it on the map.</p>`; }
nf95PickHtml = (function(base){ return function(st){ let h = base.apply(this, arguments); const ls = nf95Places(st), cur = st.pickup_where || (ls[0] || {}).address || '', on = !!st.pickup;
  h = h.replace(/<div class="mp" id="nf95PickMap">[\s\S]*<\/div><\/div>$/, `<div class="mp" id="nf95PickMap" data-a="${nf96E(on ? cur : '')}">${on && cur ? nf96PickMapHtml(cur, false) : ''}</div></div>`);
  h = h.replace('<span class="r"><button type="button" class="nf82-btn s" onclick="nf95PickHere()">Use where I am now</button></span>', '<span class="r"><button type="button" class="nf82-btn s" onclick="nf95PickHere()">Use where I am now</button><button type="button" class="nf82-btn p" onclick="nf96PickSave()">Save address</button></span>');
  return h; }; })(nf95PickHtml);
window.nf95PickHtml = nf95PickHtml;
nf95PickShow = function(a){ const m = document.getElementById('nf95PickMap'), w = document.getElementById('nf94PickW'); if(w) w.value = a || ''; if(!m) return; clearTimeout(window._nf95Pm);
  const isNew = (document.getElementById('nf95PickSel') || {}).value === 'new';
  window._nf95Pm = setTimeout(() => { const k = (a || '') + '|' + isNew; if(m.dataset.k !== k){ m.dataset.k = k; m.dataset.a = a || ''; m.innerHTML = nf96PickMapHtml(a, isNew); } }, 500); };
window.nf95PickShow = nf95PickShow;
function nf96Spot(b, isNew){ if(isNew){ nf96PickSave(); return; } const ok = b.parentElement.querySelector('.ok'); if(ok) ok.hidden = false; b.hidden = true; }
async function nf96PickSave(){ const v = id => ((document.getElementById(id) || {}).value || '').trim(), a = v('nf95PickA'), l = v('nf95PickL');
  if(a.length < 5){ showToast('Type the full pickup address first.', 'warn'); const f = document.getElementById('nf95PickA'); if(f) f.focus(); return; }
  const before = nf89St(), places = nf95Places(before).slice(); if(!places.some(p => p.address === a)) places.push({label: l.slice(0, 40) || 'Pickup ' + (places.length + 1), address: a.slice(0, 200)});
  const keep = {pickup: !!before.pickup, pickup_where: before.pickup_where || null, pickup_places: before.pickup_places || []};
  const ok = await nf89StoreSave({pickup: true, pickup_where: a.slice(0, 200), pickup_places: places.slice(-8)}, null);
  if(ok && typeof nf84Undo === 'function') nf84Undo(`Pickup address saved: ${a}. Buyers see it when they pick Pick up.`, () => nf89StoreSave(keep, 'Put back the way it was.')); }
window.nf96Spot = nf96Spot; window.nf96PickSave = nf96PickSave;
/* cut-off box: bigger black title on its own line, no extra line under it */
(function(){ const base = nf90StoreHtml; nf90StoreHtml = function(){ let h = base.apply(this, arguments); return h.replace('<b>Order cut-off time</b><small>Buyers see it before they order.</small>', '<b class="nf96-ct">Order cut-off time</b>'); }; window.nf90StoreHtml = nf90StoreHtml; })();
