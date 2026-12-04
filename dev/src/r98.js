/* ===== Round 98 ===== */
function nf98E(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'})[c]); }

/* ---------- Units read right: 1 bag, 30 bags, 4 rolls, 2 boxes, 5 kg ---------- */
const NF98_SAME = new Set(['kg', 'g', 'mg', 'l', 'ml', 'lb', 'lbs', 'oz', 'm', 'cm', 'mm', 'ft', 'in', 'dozen', 'pcs', 'gal', 'sq m', 'sqm']);
function nf98Unit(u, q){ const s = String(u == null ? '' : u).trim(); if(!s) return s; const n = Number(String(q).replace(/,/g, ''));
  if(!(isFinite(n) && Math.abs(n) > 1)) return s;
  const m = s.match(/^(.*?)([A-Za-z]+)(\W*)$/); if(!m) return s; const [, pre, w, post] = m, lw = w.toLowerCase();
  if(NF98_SAME.has(lw) || NF98_SAME.has(s.toLowerCase()) || w.length < 2) return s;
  const up = w === w.toUpperCase() && w.length > 1; let r;
  if(lw === 'pc') r = 'pcs'; else if(lw === 'piece') r = 'pieces'; else if(/(?:s|x|z|ch|sh)$/.test(lw)){ if(/(?:ss|x|z|ch|sh)$/.test(lw)) r = lw + 'es'; else r = lw; }
  else if(/[^aeiou]y$/.test(lw)) r = lw.slice(0, -1) + 'ies'; else r = lw + 's';
  if(up) r = r.toUpperCase(); else if(w[0] === w[0].toUpperCase()) r = r[0].toUpperCase() + r.slice(1);
  return pre + r + post; }
window.nf98Unit = nf98Unit;

/* ---------- Deliveries ready table: plural units ---------- */
try{ if(typeof nf95ReadyTable === 'function' && !nf95ReadyTable._nf98){ const o98 = nf95ReadyTable; nf95ReadyTable = function(){ let h = o98.apply(this, arguments);
  try{ const ready = nf75Ready(); const lines = []; ready.forEach(po => (po.lineItems || []).forEach(l => lines.push(l)));
    let i = 0; h = h.replace(/<span class="qq"><b>([^<]*)<\/b> <small>([^<]*)<\/small><\/span>/g, (all, q, u) => { const l = lines[i++]; const qq = l ? l.qty : q; return `<span class="qq"><b>${q}</b> <small>${nf98E(nf98Unit(u.replace(/&amp;/g, '&'), qq))}</small></span>`; }); }catch(e){}
  return h; }; nf95ReadyTable._nf98 = 1; window.nf95ReadyTable = nf95ReadyTable; } }catch(e){}

/* ---------- Delivery orders: both column headers line up, so "+ New order" sits level on both sides ---------- */
function nf98OrdHead(){ const hs = [...document.querySelectorAll('#nfOrd .nf20-ch')]; if(hs.length < 2) return;
  const ct = hs.map(h => h.querySelector('.nf20-ct')); ct.forEach(c => { if(c && c.style.minHeight) c.style.minHeight = ''; });
  if(Math.abs(hs[0].getBoundingClientRect().top - hs[1].getBoundingClientRect().top) > 4) return;
  const row = hs.map((h, i) => Math.max(ct[i] ? ct[i].offsetHeight : 0, ...['.nf20-cm', '.nf20-ci'].map(q => { const e = h.querySelector(q); return e ? e.offsetHeight : 0; })));
  const top = Math.max(...row); ct.forEach((c, i) => { if(c && row[i] < top){ const v = top + 'px'; if(c.style.minHeight !== v) c.style.minHeight = v; } }); }
window.nf98OrdHead = nf98OrdHead;
try{ if(typeof nf20OrdersPaint === 'function' && !nf20OrdersPaint._nf98){ const o = nf20OrdersPaint; nf20OrdersPaint = function(){ const r = o.apply(this, arguments); try{ requestAnimationFrame(nf98OrdHead); }catch(e){} return r; };
  nf20OrdersPaint._nf98 = 1; window.nf20OrdersPaint = nf20OrdersPaint; nfoPaint = nf20OrdersPaint; window.nfoPaint = nf20OrdersPaint; } }catch(e){}
window.addEventListener('resize', () => { clearTimeout(window._nf98oh); window._nf98oh = setTimeout(() => { try{ nf98OrdHead(); }catch(e){} }, 150); });
