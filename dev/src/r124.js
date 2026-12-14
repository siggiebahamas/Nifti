/* ===== R124 ===== crisp landing visuals, features plans = pricing plans, extras centring, Getting started text, Messages fixes, order menu, routes fixes */

/* ---------- Landing · See it in action: six crisp, hand-built app cards (vector text, sharp on every screen) ---------- */
const NF124_CK = '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>';
function nf124Win(title, body, cls){ return `<div class="nf124-mk ${cls || ''}"><div class="bar"><i></i><i></i><i></i><span>${title}</span></div><div class="bd">${body}</div></div>`; }
const NF124_MK = [
  // 1. what runs out
  () => nf124Win('Dela Cruz Pet Supplies · Stock', `<div class="hd"><div><b>3 items to reorder</b><span>Sorted by days left</span></div><em class="pill r">3 to order</em></div>
    ${[['Adult Dog Food 1kg', '12 left · sells 3 a day', 8, 'r', '4 days'], ['Cat Food Pouch 85g', '38 left · sells 3 a day', 34, 'y', '12 days'], ['Dog Food Sack 20kg', '64 left · sells 2 a day', 82, 'g', '40 days']].map(([n, s, w, c, d]) =>
      `<div class="st"><div class="nm"><b>${n}</b><span>${s}</span></div><div class="br"><i class="${c}" style="width:${w}%"></i></div><em class="pill ${c}">${d}</em></div>`).join('')}
    <div class="cta"><span>Order the red ones now so you never run out.</span><b class="go">Order now</b></div>`),
  // 2. who owes you
  () => nf124Win('Dela Cruz Pet Supplies · Who owes you', `<div class="sum"><div><small>Owed to you</small><b>₱29,416</b></div><div class="r"><small>Late</small><b>3 people</b></div></div>
    ${[['JM', 'JM Pet Shop', '₱12,240', '18 days late', 'r', 'Remind'], ['BA', 'Bayview Animal Hospital', '₱9,876', '6 days late', 'y', 'Remind'], ['RP', 'Riverside Pet Shop', '₱7,300', 'Due Friday', 'g', '']].map(([a, n, amt, d, c, btn]) =>
      `<div class="ow"><span class="av ${c}">${a}</span><div class="nm"><b>${n}</b><em class="pill ${c}">${d}</em></div><div class="am"><b>${amt}</b>${btn ? `<i class="go">${btn}</i>` : '<i class="ok">Reminder set</i>'}</div></div>`).join('')}`),
  // 3. driver routes
  () => nf124Win("Mark's route · Today", `<div class="hd"><div><b>4 stops today</b><span>₱8,450 collected so far</span></div><em class="pill g">2 of 4 done</em></div>
    <div class="prog"><i style="width:50%"></i></div>
    ${[['1', 'Cavite Vet Clinic', 'Delivered · ₱4,200 cash', 'd'], ['2', 'Corazon Pet Grooming', 'Delivered · ₱4,250 GCash', 'd'], ['3', 'Bayview Animal Hospital', 'Next · 10 bags dog food', 'n'], ['4', 'Riverside Pet Shop', 'Later · collect ₱7,300', '']].map(([k, n, s, c]) =>
      `<div class="sp ${c}"><span class="no">${c === 'd' ? NF124_CK : k}</span><div class="nm"><b>${n}</b><span>${s}</span></div>${c === 'n' ? '<i class="go">Arrived</i>' : c === 'd' ? '<i class="ok">Done</i>' : ''}</div>`).join('')}`),
  // 4. buying
  () => nf124Win('Messages · Metro Pet Foods Inc.', `<div class="ch"><div class="bb them">Good morning po! Same order as last week?</div>
    <div class="oc"><div class="oh"><span>Order 0012</span><em class="pill g">Confirmed</em></div>
      <div class="ol"><span>20 bags</span><b>Adult Dog Food 1kg</b><span>₱4,520</span></div><div class="ol"><span>2 bags</span><b>Cat Litter 10L</b><span>₱900</span></div>
      <div class="ot"><span>Arrives Thu, Dec 17</span><b>₱5,420</b></div></div>
    <div class="bb me">Confirmed. Salamat po!</div></div>
    <div class="cta"><span>Price and date agreed in writing.</span><b class="go">Reorder usual</b></div>`),
  // 5. your own store
  () => nf124Win('delacruzpets.nifti.ph', `<div class="sh"><span class="lg">DC</span><div><b>Dela Cruz Pet Supplies</b><span><i class="dot"></i>Open · delivers today</span></div></div>
    ${[['Adult Dog Food 1kg', '₱228', '₱240', 2], ['Cat Litter 10L', '₱450', '', 1], ['Cat Food Pouch 85g', '₱38', '', 0]].map(([n, p, was, q]) =>
      `<div class="pr"><div class="nm"><b>${n}${was ? ' <em class="pill r">Sale</em>' : ''}</b><span><strong>${p}</strong>${was ? ` <s>${was}</s>` : ''}</span></div>${q ? `<div class="qt"><i>−</i><b>${q}</b><i>+</i></div>` : '<i class="go">Add</i>'}</div>`).join('')}
    <div class="pay"><span>GCash</span><span>Maya</span><span>Cash on delivery</span></div>
    <div class="cart"><div><b>3 items</b><span>₱906 + ₱50 delivery</span></div><i class="go">Order now →</i></div>`),
  // 6. books
  () => nf124Win('Dela Cruz Pet Supplies · Books', `<div class="tl"><div class="t g"><small>You have</small><b>₱738,256</b><em>Cash, stock, money owed</em></div><div class="t r"><small>You owe</small><b>₱134,618</b><em>Suppliers and bills</em></div></div>
    <div class="net"><span>Yours after everything is paid</span><b>₱603,638</b></div>
    <div class="pf"><div class="ph"><b>Profit this month</b><em class="pill g">▲ 12% vs last month</em></div>
      <div class="rw"><span>Sales</span><b>₱412,300</b></div><div class="rw"><span>Cost of goods</span><b>− ₱329,800</b></div><div class="rw"><span>Expenses</span><b>− ₱38,200</b></div><div class="rw tot"><span>Real profit</span><b>₱44,300</b></div></div>`)
];
function nf124Land(){ try{
  const s = document.getElementById('mkShow'); if(!s) return;
  [...s.querySelectorAll('.nf20-sp')].forEach((pn, i) => { const m = pn.querySelector('.f4-main'), f = NF124_MK[i]; if(!m || !f || m.dataset.n124) return;
    m.dataset.n124 = '1'; m.className = 'f4-main nf124-main'; m.innerHTML = f(); });
}catch(e){ console.warn('nf124 land', e); } }
try{ const _l124 = nf113Land; nf113Land = function(){ const r = _l124.apply(this, arguments); nf124Land(); return r; }; window.nf113Land = nf113Land; }catch(e){}
[800, 2300, 4300].forEach(t => setTimeout(nf124Land, t));

/* ---------- Features page plans = exactly the Pricing page plans (same element tree, same computed styles) ---------- */
const NF124_PROPS = ['display','position','top','right','bottom','left','z-index','box-sizing','width','min-width','max-width','height','min-height','max-height','margin-top','margin-right','margin-bottom','margin-left','padding-top','padding-right','padding-bottom','padding-left',
  'flex-direction','flex-wrap','flex-grow','flex-shrink','flex-basis','order','align-items','align-content','align-self','justify-content','justify-items','justify-self','gap','row-gap','column-gap','grid-template-columns','grid-template-rows','grid-template-areas','grid-column','grid-row','grid-area','place-items',
  'font-family','font-size','font-weight','font-style','line-height','letter-spacing','text-align','text-transform','text-decoration-line','text-decoration-color','text-decoration-thickness','white-space','word-break','overflow-wrap','color','-webkit-text-fill-color','vertical-align',
  'background-color','background-image','background-size','background-position','background-repeat','border-top-width','border-right-width','border-bottom-width','border-left-width','border-top-style','border-right-style','border-bottom-style','border-left-style','border-top-color','border-right-color','border-bottom-color','border-left-color',
  'border-top-left-radius','border-top-right-radius','border-bottom-left-radius','border-bottom-right-radius','box-shadow','opacity','overflow-x','overflow-y','transform','stroke','fill','stroke-width','list-style-type','visibility','cursor'];
function nf124PlanStyle(force){ try{
  const src = document.querySelector('#view-pricing .nf26-pls'), box = document.querySelector('#view-index .nf122-pz'), cl = box && box.querySelector('.nf26-pls.nf122-clone'); if(!src || !cl) return;
  const W = innerWidth; if(cl.dataset.n124 === String(W) && !force) return;
  const a = [src, ...src.querySelectorAll('*')], b = [cl, ...cl.querySelectorAll('*')]; if(a.length !== b.length) return;
  a.forEach((s, i) => { const cs = getComputedStyle(s), t = b[i]; t.removeAttribute('style'); let css = ''; NF124_PROPS.forEach(p => { const v = cs.getPropertyValue(p); if(v !== '') css += `${p}:${v}!important;`; }); t.setAttribute('style', css); });
  cl.style.setProperty('width', '100%', 'important'); cl.style.setProperty('max-width', '1080px', 'important'); cl.style.setProperty('margin-left', 'auto', 'important'); cl.style.setProperty('margin-right', 'auto', 'important'); cl.dataset.n124 = String(W);
  box.style.setProperty('max-width', 'none', 'important'); box.style.setProperty('width', '100%', 'important'); box.style.setProperty('padding-left', '0', 'important'); box.style.setProperty('padding-right', '0', 'important');
  if(W < 600){ box.style.setProperty('margin-left', '-16px', 'important'); box.style.setProperty('margin-right', '-16px', 'important'); box.style.setProperty('width', 'calc(100% + 32px)', 'important'); } else { box.style.removeProperty('margin-left'); box.style.removeProperty('margin-right'); }
  box.style.setProperty('background', 'transparent', 'important'); const wrap = box.parentElement; if(wrap) wrap.style.setProperty('background', 'transparent', 'important');
}catch(e){ console.warn('nf124 plans', e); } }
try{ const _p124 = nf122Plans; nf122Plans = function(){ const r = _p124.apply(this, arguments); nf124PlanStyle(); return r; }; window.nf122Plans = nf122Plans; }catch(e){}
[1500, 3300, 7000].forEach(t => setTimeout(() => nf124PlanStyle(), t));
let NF124_RZ = 0; window.addEventListener('resize', () => { clearTimeout(NF124_RZ); NF124_RZ = setTimeout(() => nf124PlanStyle(true), 250); });

/* ---------- Messages: opening a chat inside Archived keeps you in Archived ---------- */
try{ const _sc124 = selectConversation; const w = function(id){ let before = ''; try{ before = nf33Tab(); }catch(e){}
    const r = _sc124.apply(this, arguments);
    if(before === 'arch'){ const back = () => { try{ if(NF33.tab !== 'arch' && !NF33.q){ NF33.tab = 'arch'; try{ localStorage.setItem('nifti-msg-folder', 'arch'); }catch(e){} nf33Paint(); } }catch(e){} }; back(); setTimeout(back, 60); setTimeout(back, 300); }
    return r; };
  Object.keys(_sc124).forEach(k => { w[k] = _sc124[k]; }); window.selectConversation = w; try{ selectConversation = w; }catch(e){} }catch(e){ console.warn('nf124 arch', e); }

/* ---------- New orders open the same order builder everywhere, and the + Create menu opens them reliably ---------- */
try{ const _cpo124 = openCreatePOModal; openCreatePOModal = function(existingId){ if(!existingId && typeof nfoNew === 'function' && typeof nfwOpen === 'function') return nfoNew(false); return _cpo124.apply(this, arguments); };
  window.openCreatePOModal = openCreatePOModal; }catch(e){ console.warn('nf124 po', e); }
try{ createAs = function(side, fn){ try{ closeCreateMenu(); }catch(e){} try{ setLens(side); }catch(e){} setTimeout(() => { try{ fn(); }catch(e){ console.warn('create', e); showToast('Could not open that. Try again.', 'error'); } }, 40); };
  window.createAs = createAs; }catch(e){ console.warn('nf124 createAs', e); }
