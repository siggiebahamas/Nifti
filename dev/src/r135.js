/* ===== Round 135: real shops never show sample data; the website never jumps into the app on its own =====
   What went wrong (found with a signed-in, empty test shop; see dev/tests/fakeshop.cjs):
   a) The landing page's preview loads the sample shop's books before sign-in finishes and marks them "loaded",
      so a real shop's own (empty) books were never fetched: real owners saw sample sales, utang, cash counts.
   b) A signed-in visitor opening the website was thrown straight into the app with pop-ups, which looks like
      the website "logging into the demo" by itself. "Try the demo" opened the owner's own empty shop.
   c) Opening Messages with no chats crashed (fixed in u135_app.py), Online store stats crashed with no data. */

const NF135_AUTH_KEY = 'sb-ctryvcloavfpecbrbzxy-auth-token';
function nf135Signed(){ try{ const v = JSON.parse(localStorage.getItem(NF135_AUTH_KEY) || 'null'); return !!(v && (v.access_token || (v.currentSession && v.currentSession.access_token))); }catch(e){ return false; } }
const NF135_Q = (() => { try{ return new URLSearchParams(location.search); }catch(e){ return new URLSearchParams(''); } })();
const NF135 = {
  demoTab: NF135_Q.get('demo') === '1',
  appish: NF135_Q.get('app') === 'android' || (() => { try{ return matchMedia('(display-mode: standalone)').matches || navigator.standalone === true; }catch(e){ return false; } })(),
  hold: false, bootDone: false, purged: false
};

/* ---------- 1. The sample shop in its own tab, even when signed in ---------- */
// "?demo=1" shows the sample shop. The owner stays signed in; this tab simply doesn't read the account.
if(NF135.demoTab){ try{ if(typeof sb !== 'undefined' && sb && sb.auth){ const none = async () => ({data: {session: null, user: null}, error: null}); sb.auth.getSession = none; sb.auth.getUser = none; } }catch(e){} }
function nf135Base(){ return location.origin + location.pathname.replace(/[^/]*$/, ''); }
function nf135OpenSample(){ try{ sessionStorage.setItem('nifti-in-app', '1'); }catch(e){} location.href = nf135Base() + '?demo=1'; }
function nf135OpenMine(){ try{ nf19SetInApp(true); }catch(e){} if(NF135.demoTab){ location.href = nf135Base(); return; } NF135.hold = false; nf135Bar(false); navigate('dashboard'); }
window.nf135OpenSample = nf135OpenSample; window.nf135OpenMine = nf135OpenMine;
(function(){ if(typeof startDemoOrder !== 'function') return; const sd = startDemoOrder;
  startDemoOrder = function(){ if(typeof myBusiness !== 'undefined' && myBusiness && !NF135.demoTab){ nf135OpenSample(); return; } return sd.apply(this, arguments); };
  window.startDemoOrder = startDemoOrder; })();
// In the sample tab, the green strip tells a signed-in owner their own shop is untouched, with a way back.
(function(){ if(typeof toggleTourBanner !== 'function') return; const tb = toggleTourBanner;
  toggleTourBanner = function(show){ const r = tb.apply(this, arguments);
    try{ const b = document.getElementById('demoModeBanner'); if(show && b && NF135.demoTab && nf135Signed()) b.innerHTML = 'This is the sample shop. Your own shop is not touched. <a href="#" onclick="nf135OpenMine();return false;" style="color:#fff;text-decoration:underline;font-weight:800">Back to my shop →</a>'; }catch(e){}
    return r; };
  window.toggleTourBanner = toggleTourBanner; })();

/* ---------- 2. Signed-in visitors see the website first, with one clear button into their shop ---------- */
// Straight into the app only when that is clearly wanted: the installed app, the Android app, a link to a page,
// or a reload while already inside the app.
NF135.hold = !NF135.demoTab && !NF135.appish && nf135Signed() && !(typeof nf19InApp === 'function' && nf19InApp()) && !((location.hash || '').length > 1);
if(NF135.hold) document.documentElement.classList.add('nf135-held');
function nf135Bar(on){
  let b = document.getElementById('nf135Bar');
  if(!on){ if(b) b.remove(); if(document.documentElement.classList.contains('nf135-held')) document.documentElement.classList.remove('nf135-held'); return; }
  const name = (typeof myBusiness !== 'undefined' && myBusiness && myBusiness.name) || 'your shop';
  if(!b){ b = document.createElement('div'); b.id = 'nf135Bar'; document.body.appendChild(b); }
  b.innerHTML = `<span>You're signed in to <b>${String(name).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]))}</b></span><button type="button" class="nf135-go" onclick="nf135OpenMine()">Open my shop</button><button type="button" class="nf135-lk" onclick="nf135OpenSample()">See the sample shop</button>`;
}
(function(){ const nv = window.navigate; if(typeof nv !== 'function') return;
  const w = function(page){
    const real = typeof myBusiness !== 'undefined' && !!myBusiness;
    if(real && !NF135.purged) nf135Purge();
    const isApp = typeof appPages !== 'undefined' && appPages.includes(page);
    // the website's own "Log in" button, for someone already signed in, opens their shop
    if(real && page === 'login'){ return nf135OpenMine(); }
    if(NF135.hold && real && isApp){ nv.call(this, 'index'); nf135Bar(true); return; }
    if(isApp) nf135Bar(false);
    return nv.apply(this, arguments);
  };
  w._nf7 = nv._nf7; window.navigate = w; try{ navigate = w; }catch(e){} })();
// While held on the website, the app's own welcome pop-ups and celebrations wait until the owner opens the shop.
(function(){ if(typeof nf19AfterBoot !== 'function') return; const ab = nf19AfterBoot;
  nf19AfterBoot = function(){ NF135.bootDone = true; if(NF135.hold && typeof myBusiness !== 'undefined' && myBusiness){ nf135Bar(true); return; } return ab.apply(this, arguments); };
  window.nf19AfterBoot = nf19AfterBoot; })();

/* ---------- 3. Real shops start clean: no sample books, customers or activity ---------- */
const NF135_REF = {}; ['downstreamSales', 'downstreamCustomers', 'teamActivityLog', 'teamChatMessages', 'teamTasks', 'supportMessages'].forEach(n => { try{ NF135_REF[n] = (0, eval)(n); }catch(e){} });
function nf135Purge(){
  NF135.purged = true;
  try{ if(typeof BK !== 'undefined' && !BK.__real){ BK.expenses = []; BK.counts = []; BK.countDays = []; BK.moves = []; BK.sales = []; BK.menu = []; BK.loaded = false; BK.loading = null; BK.__real = true;
    if(typeof bkLoad === 'function') Promise.resolve(bkLoad(true)).then(() => { try{ bkRefreshViews(); }catch(e){} try{ const a = document.querySelector('#view-app .app-page.active'); if(a && typeof go === 'function') go(a.id.slice(5)); }catch(e){} }).catch(() => {}); } }catch(e){}
  // caches the website preview filled with sample numbers before sign-in finished
  try{ if(typeof NF126 !== 'undefined'){ NF126.data = null; NF126.C = null; NF126.teaser = null; NF126.loading = false; NF126.err = null; NF126.acts = {}; NF126._opened = false; } }catch(e){}
  try{ if(typeof NF98Q !== 'undefined'){ NF98Q.sig = null; NF98Q.sigT = 0; NF98Q.conf = null; } }catch(e){}
  try{ if(typeof NF130 !== 'undefined') NF130.cache = {}; }catch(e){}
  try{ if(typeof NF82G !== 'undefined' && NF82G.claims && NF82G.claims.some(c => !c || !c.business_id)) NF82G.claims = []; }catch(e){}
  // sample-only lists (a real shop reads its own from the server)
  ['demoRoutes', 'demoPriceChanges', 'demoCreditMemos'].forEach(n => { try{ const a = (0, eval)(n); if(Array.isArray(a)) a.length = 0; }catch(e){} });
  for(const n in NF135_REF){ try{ if((0, eval)(n) === NF135_REF[n] && Array.isArray(NF135_REF[n]) && NF135_REF[n].length) (0, eval)(n + ' = []'); }catch(e){} }
  try{ if(typeof inventoryData !== 'undefined' && typeof BK_DEMO_COST !== 'undefined'){ for(let i = inventoryData.length - 1; i >= 0; i--){ const it = inventoryData[i]; if(it && (it.name === 'Dog Shampoo 500ml' || it.name === 'Dog Food Can 400g') && !it.id && !it.dbId && !it.uuid) inventoryData.splice(i, 1); } } }catch(e){}
}
// the sample books are never seeded into a signed-in shop
(function(){ if(typeof bkSeedDemo !== 'function') return; const sd = bkSeedDemo;
  bkSeedDemo = function(){ if(typeof myBusiness !== 'undefined' && myBusiness) return; BK.__real = false; return sd.apply(this, arguments); };
  window.bkSeedDemo = bkSeedDemo; })();
(function(){ if(typeof bkLoad !== 'function') return; const bl = bkLoad;
  bkLoad = function(force){ if(typeof myBusiness !== 'undefined' && myBusiness && !BK.__real){ nf135Purge(); return BK.loading || Promise.resolve(); } return bl.apply(this, arguments); };
  window.bkLoad = bkLoad; })();

/* ---------- 4. Pages that crashed or hid a tile with no data ---------- */
(function(){ if(typeof renderStoreStats !== 'function') return; const rs = renderStoreStats;
  renderStoreStats = async function(body){ try{ return await rs.apply(this, arguments); }catch(e){ if(body) body.innerHTML = '<div class="panel-card nf135-empty"><b>No store visits yet</b><span>Share your store link. Visits, orders and where buyers came from show here.</span></div>'; } };
  window.renderStoreStats = renderStoreStats; })();
// Stock Levels always shows all five tiles, even at zero.
try{ (NF43_PAGES.inventory.rules || []).forEach(r => { if(String(r[0]) === String(/^Promised to customers/i)) r[1] = x => ({t: 'Set aside', tone: 'blu', ic: 'tag', v: nf43Plural(nf43Num(x.v), 'item')}); }); }catch(e){}

// The welcome questions wait until the owner opens the shop (they used to pop up over the website).
(function(){ if(typeof nf82OnbOpen !== 'function') return; const oo = nf82OnbOpen;
  nf82OnbOpen = function(step){ if(NF135.hold && document.getElementById('view-app') && document.getElementById('view-app').classList.contains('hidden')){ NF135.onb = step || 1; return; } return oo.apply(this, arguments); };
  window.nf82OnbOpen = nf82OnbOpen; })();
(function(){ const om = nf135OpenMine; nf135OpenMine = function(){ const r = om.apply(this, arguments); if(NF135.onb){ const s = NF135.onb; NF135.onb = 0; setTimeout(() => { try{ nf82OnbOpen(s); }catch(e){} }, 400); } return r; }; window.nf135OpenMine = nf135OpenMine; })();
// Profit coach with no sales yet: a plain date range instead of "Invalid Date".
(function(){ if(typeof nf126Day !== 'function') return; const d0 = nf126Day;
  nf126Day = function(d){ const r = d0.apply(this, arguments); return (!d || /Invalid/.test(String(r))) ? '' : r; }; window.nf126Day = nf126Day;
  if(typeof nf126Render === 'function'){ const rr = nf126Render; nf126Render = async function(){ const r = await rr.apply(this, arguments);
    try{ const sub = document.getElementById('nf126Sub'); if(sub && /for <b>\s*–\s*<\/b>|for <b> – <\/b>/.test(sub.innerHTML)) sub.innerHTML = `Your money moves for <b>the last ${NF126.days || 30} days</b>. They fill in as you record sales and costs.`; }catch(e){}
    return r; }; window.nf126Render = nf126Render; } })();

/* ---------- 5. The founder can always find the Founder dashboard ----------
   The "pages you use" menu only listed shop pages, so the founder's own dashboard (where the email sender is set up)
   was hidden from the menu. It now always sits at the bottom of the menu for the founder's account only. */
function nf135FounderMenu(){
  if(document.body.getAttribute('data-owner') !== '1') return;
  const it = document.querySelector('#view-app .sidebar .nav-item[data-page="admin"]'); if(!it) return;
  const box = document.querySelector('#view-app .sidebar .nf19-nav');
  if(box && it.parentElement !== box) box.appendChild(it);
  if(it.classList.contains('nf18-off')) it.classList.remove('nf18-off');
  const sp = it.querySelector('span:not(.nav-badge)'); if(sp && sp.textContent !== 'Founder dashboard') sp.textContent = 'Founder dashboard';
}
(function(){ if(typeof nf18Menu !== 'function') return; const m = nf18Menu; nf18Menu = function(){ const r = m.apply(this, arguments); try{ nf135FounderMenu(); }catch(e){} return r; }; window.nf18Menu = nf18Menu; })();
(function(){ if(typeof detectPlatformOwner !== 'function') return; const d = detectPlatformOwner; detectPlatformOwner = async function(){ const r = await d.apply(this, arguments); try{ nf135FounderMenu(); }catch(e){} return r; }; window.detectPlatformOwner = detectPlatformOwner; })();
