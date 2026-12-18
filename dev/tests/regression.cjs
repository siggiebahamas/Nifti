/* Nifti regression gate.
   Runs against the folder that is about to be published (default: _site) before every deploy.
   If any check fails, the deploy stops and the live site stays on the last good version.

   Every check here exists because that bug really happened once. When a new bug is fixed,
   add a check for it here so it can never come back unnoticed.

   Usage: node dev/tests/regression.cjs [siteDir]
   Env:   QUICK=1 skips the slow button sweep (local runs only). */
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const fakeShop = require('./fakeshop.cjs'); // answers every database request inside the test browser: nothing reaches the real database

const ROOT = path.resolve(process.argv[2] || '_site');
const BASE = 'http://nifti.test/';
const QUICK = !!process.env.QUICK;
const PAGES = ['dashboard', 'coach', 'collections', 'money', 'sales', 'orders', 'inventory', 'routes', 'messages', 'expenses', 'store', 'profit', 'ledger', 'payroll', 'team', 'settings', 'returns', 'cheques', 'taxforms', 'shopgrow'];
const SWEEP = ['dashboard', 'orders', 'inventory', 'routes', 'money', 'coach', 'store', 'messages', 'collections', 'expenses'];
const MIME = { '.html': 'text/html', '.js': 'application/javascript', '.mjs': 'application/javascript', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.json': 'application/json', '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.apk': 'application/octet-stream' };

const fails = [];
const fail = (where, what) => { fails.push(`${where}: ${what}`); console.log('  FAIL', where, '-', what); };
const pass = (where) => console.log('  ok  ', where);
const wait = (p, ms) => p.waitForTimeout(ms);

async function serve(ctx) {
  await ctx.route(BASE + '**', route => {
    let u = decodeURIComponent(new URL(route.request().url()).pathname);
    if (u === '/' || u === '') u = '/index.html';
    const f = path.join(ROOT, u);
    if (f.startsWith(ROOT) && fs.existsSync(f) && fs.statSync(f).isFile())
      return route.fulfill({ status: 200, body: fs.readFileSync(f), headers: { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' } });
    return route.fulfill({ status: 404, body: 'not found' });
  });
}

/* Things that must be true on every app page, at every screen size. */
const PAGE_AUDIT = () => {
  const W = innerWidth, out = { sw: document.documentElement.scrollWidth, brown: [], ylw: [], bad: [], small: [], lock: '', ov: [], active: (document.querySelector('#view-app .app-page.active') || {}).id || '' };
  const rgb = s => { const m = String(s).match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?/); return m ? [+m[1], +m[2], +m[3], m[4] == null ? 1 : +m[4]] : null; };
  const hsl = ([r, g, b]) => { r /= 255; g /= 255; b /= 255; const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2; if (mx === mn) return [0, 0, l]; const d = mx - mn, s = l > .5 ? d / (2 - mx - mn) : d / (mx + mn); const h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; return [h * 60, s, l]; };
  const brownish = c => { if (!c || c[3] < .3) return false; const [h, s, l] = hsl(c); return h >= 12 && h <= 48 && s > .35 && l > .12 && l < .42; };
  const page = document.querySelector('#view-app .app-page.active');
  if (page) {
    page.querySelectorAll('*').forEach(el => {
      if (!el.offsetParent) return; const cs = getComputedStyle(el); const name = (typeof el.className === 'string' && el.className.split(' ')[0]) || el.tagName;
      for (const k of ['color', 'backgroundColor', 'borderTopColor', 'borderLeftColor']) { if (k.startsWith('border') && parseFloat(cs[k.replace('Color', 'Width')]) === 0) continue; if (brownish(rgb(cs[k]))) { out.brown.push(`${name} ${k} ${cs[k]}`); break; } }
      const own = [...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim());
      if (!own) return;
      const bg = rgb(cs.backgroundColor), tc = rgb(cs.color);
      if (bg && bg[3] > .5 && bg[0] > 200 && bg[1] > 150 && bg[1] < 215 && bg[2] < 60 && tc && tc[0] > 230 && tc[1] > 230 && tc[2] > 230) out.ylw.push(`${name} "${el.textContent.trim().slice(0, 30)}"`);
      const r = el.getBoundingClientRect(); if (r.width > 0 && parseFloat(cs.fontSize) < 12.5 && parseFloat(cs.fontSize) >= 1 && cs.visibility !== 'hidden') out.small.push(`${name} ${cs.fontSize} "${el.textContent.trim().slice(0, 24)}"`);
    });
    const txt = page.innerText || '';
    for (const re of [/\bundefined\b/, /\bNaN\b/, /\[object \w+\]/, /\bInfinity\b/, /₱\s*-?NaN/, /\bvale\b/i]) { const m = txt.match(re); if (m) out.bad.push(JSON.stringify(txt.slice(Math.max(0, m.index - 30), m.index + 30))); }
  }
  const bs = document.body.style, hs = document.documentElement.style;
  if (bs.overflow === 'hidden' || bs.position === 'fixed' || hs.overflow === 'hidden') out.lock = `body overflow=${bs.overflow} position=${bs.position} html overflow=${hs.overflow}`;
  out.ov = [...document.querySelectorAll('body *')].filter(e => { const c = getComputedStyle(e); if (c.position !== 'fixed' || c.pointerEvents === 'none' || c.visibility === 'hidden' || c.display === 'none' || +c.opacity === 0) return false; const r = e.getBoundingClientRect(); return r.width >= innerWidth * .9 && r.height >= innerHeight * .9; }).map(e => (e.id || e.className || e.tagName).toString().slice(0, 40));
  out.small = out.small.slice(0, 4); out.brown = out.brown.slice(0, 4); out.ylw = out.ylw.slice(0, 4);
  out.W = W; return out;
};

async function closeAll(p) {
  await p.keyboard.press('Escape'); await wait(p, 250);
  await p.evaluate(() => { [...document.querySelectorAll('.sl-x, .sl-close, [aria-label="Close"], .nf45-x, .nf133-rtx')].filter(x => x.offsetParent).forEach(x => { try { x.click(); } catch (e) { } }); });
  await wait(p, 350);
}

async function run(W) {
  const tag = W < 500 ? 'phone' : 'computer';
  console.log(`\n=== ${tag} (${W}px) ===`);
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: W, height: 900 }, isMobile: W < 500, hasTouch: W < 500, serviceWorkers: 'block' });
  await fakeShop(ctx, { signedIn: false });
  await serve(ctx);
  const p = await ctx.newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e.message || e).slice(0, 180)));
  const takeErrs = where => { const e = errs.splice(0); if (e.length) fail(where, 'script error: ' + e.slice(0, 3).join(' || ')); return e.length; };

  // 1. Landing page opens without errors, at the top, without sideways scroll.
  await p.goto(BASE); await wait(p, 2500);
  let L = await p.evaluate(() => ({ y: scrollY, sw: document.documentElement.scrollWidth, land: !!document.querySelector('#view-index') }));
  if (!L.land) fail(`${tag} landing`, 'landing page did not render');
  if (L.sw > W + 1) fail(`${tag} landing`, `sideways scroll (${L.sw}px wide)`);
  if (L.y > 5) fail(`${tag} landing`, `opened scrolled down at ${L.y}px`);
  // 2. Reloading never restores an old scroll spot (R133 "snaps to the bottom").
  await p.mouse.move(W / 2, 400); await p.mouse.wheel(0, 1500); await wait(p, 600);
  await p.reload(); await wait(p, 2500);
  L = await p.evaluate(() => scrollY);
  if (L > 5) fail(`${tag} landing reload`, `reload jumped to ${L}px instead of the top`);
  if (!takeErrs(`${tag} landing`)) pass(`${tag} landing + reload stays at top`);

  // 3. Demo opens.
  await p.evaluate(() => startDemoOrder()); await wait(p, 7000);
  if (!(await p.evaluate(() => !!document.querySelector('#view-app .app-page.active')))) { fail(`${tag} demo`, 'demo did not open'); await b.close(); return; }
  takeErrs(`${tag} demo start`);

  // 4. Every page: opens, no errors, no sideways scroll, no brown, no white-on-yellow, no "undefined/NaN", nothing tiny, nothing left locking the screen.
  for (const pg of PAGES) {
    await p.evaluate(pg => { try { go(pg); } catch (e) { } }, pg); await wait(p, 1600);
    const a = await p.evaluate(PAGE_AUDIT); const where = `${tag} ${pg}`; let bad = 0;
    if (a.active !== 'page-' + pg) { fail(where, `page did not open (active: ${a.active})`); bad++; }
    if (a.sw > W + 1) { fail(where, `sideways scroll (${a.sw}px wide on a ${W}px screen)`); bad++; }
    if (a.brown.length) { fail(where, 'brown colour: ' + a.brown.join(', ')); bad++; }
    if (a.ylw.length) { fail(where, 'white text on yellow: ' + a.ylw.join(', ')); bad++; }
    if (a.bad.length) { fail(where, 'broken text on screen: ' + a.bad.join(', ')); bad++; }
    if (a.small.length) { fail(where, 'text smaller than 13px: ' + a.small.join(', ')); bad++; }
    if (a.lock) { fail(where, 'page scrolling is locked: ' + a.lock); bad++; }
    if (a.ov.length) { fail(where, 'a full-screen layer is left covering the page: ' + a.ov.join(', ')); bad++; }
    bad += takeErrs(where);
    if (!bad) pass(where);
  }

  // 5. Every onclick handler in the app points at a function that exists.
  const names = await p.evaluate(() => {
    const src = document.documentElement.outerHTML + [...document.scripts].map(s => s.textContent).join('\n'), set = new Set();
    const re = /onclick=\\?["']\s*(?:event\.stopPropagation\(\);?\s*)?(?:return\s+)?([A-Za-z_$][\w$]*)\s*\(/g; let m;
    while ((m = re.exec(src))) { const before = src.slice(Math.max(0, m.index - 2), m.index); set.add(m[1]); }
    const builtin = new Set(['if', 'for', 'while', 'return', 'function', 'typeof', 'alert', 'confirm', 'prompt', 'setTimeout', 'Number', 'String', 'event', 'this', 'document', 'window', 'location', 'history', 'navigator', 'open', 'print', 'scrollTo', 'void']);
    return [...set].filter(n => !builtin.has(n)).filter(n => { try { return (0, eval)('typeof ' + n) !== 'function'; } catch (e) { return true; } });
  });
  // Template placeholders such as onclick="${fn}(...)" are filled in at runtime; they are not real names.
  const missing = names.filter(n => !['a', 'key', 'q', 'set', 'f', 'fn', 'k', 'x'].includes(n));
  if (missing.length) fail(`${tag} buttons`, 'buttons call functions that do not exist: ' + missing.slice(0, 12).join(', '));
  else pass(`${tag} every button's function exists`);

  // 6. Pages sit still when nobody touches them (R131/R133 jumps), and never spin in a busy loop (R133 Money loop).
  for (const pg of ['dashboard', 'orders', 'money', 'coach']) {
    await p.evaluate(pg => go(pg), pg); await wait(p, 2200);
    await p.mouse.move(W / 2, 500); await p.mouse.wheel(0, 450); await wait(p, 900);
    const y0 = await p.evaluate(() => scrollY), room = await p.evaluate(() => document.documentElement.scrollHeight - innerHeight);
    const measure = async () => { await p.evaluate(() => { window.__lt = []; try { window.__po && window.__po.disconnect(); window.__po = new PerformanceObserver(l => l.getEntries().forEach(e => window.__lt.push(e.duration))); window.__po.observe({ entryTypes: ['longtask'] }); } catch (e) { } });
      await wait(p, 5000); return p.evaluate(() => ({ y: scrollY, n: (window.__lt || []).length })); };
    let r = await measure();
    // A slow test machine can be busy once; a real loop stays busy. Measure again before calling it a loop.
    if (r.n > 3) { const r2 = await measure(); r = { y: r.y, n: Math.min(r.n, r2.n) }; }
    const where = `${tag} ${pg} idle`; let bad = 0;
    if (room > 500 && Math.abs(r.y - y0) > 40) { fail(where, `page moved by itself from ${y0}px to ${r.y}px`); bad++; }
    if (r.n > 3) { fail(where, `${r.n} heavy script runs in 5 idle seconds, twice in a row (something is looping)`); bad++; }
    bad += takeErrs(where); if (!bad) pass(where + ' (no jumps, no loops)');
  }

  // 7. Stock Levels: five tiles, labels on one line and not cut off, tapping a tile explains it (R134).
  await p.evaluate(() => { scrollTo(0, 0); go('inventory'); }); await wait(p, 1800);
  const st = await p.evaluate(() => { const ps = [...document.querySelectorAll('#page-inventory .nf43-pills .nf43-pill')].filter(e => e.offsetParent);
    return { n: ps.length, labels: ps.map(e => (e.querySelector('.k') || {}).textContent || ''), cut: ps.filter(e => { const k = e.querySelector('.k'), v = e.querySelector('.v'); return (k && k.scrollWidth > k.clientWidth + 1) || (v && v.scrollWidth > v.clientWidth + 1) || (k && k.getBoundingClientRect().height > parseFloat(getComputedStyle(k).lineHeight) * 1.6); }).map(e => (e.querySelector('.k') || {}).textContent), rows: new Set(ps.map(e => Math.round(e.getBoundingClientRect().top))).size }; });
  if (st.n !== 5) fail(`${tag} stock tiles`, `expected 5 tiles, found ${st.n}`);
  if (st.cut.length) fail(`${tag} stock tiles`, 'label or number cut off / on two lines: ' + st.cut.join(', '));
  if (W >= 1200 && st.rows !== 1) fail(`${tag} stock tiles`, `tiles wrap onto ${st.rows} rows on a computer`);
  if (st.labels.some(l => /damaged or expired/i.test(l))) fail(`${tag} stock tiles`, 'old long label "Damaged or expired" is back');
  await p.evaluate(() => { const t = [...document.querySelectorAll('#page-inventory .nf43-pills .nf43-pill')].filter(e => e.offsetParent)[2]; if (t) t.click(); }); await wait(p, 900);
  const popped = await p.evaluate(() => [...document.querySelectorAll('.sl-pop, .nf45-pop, [role="dialog"], .slide-over, .modal')].some(e => e.offsetParent && e.getBoundingClientRect().height > 80));
  if (!popped) fail(`${tag} stock tiles`, 'tapping a tile no longer opens its explanation');
  await closeAll(p);
  const st2 = await p.evaluate(PAGE_AUDIT);
  if (st2.ov.length || st2.lock) fail(`${tag} stock tiles`, 'explanation did not close cleanly: ' + (st2.lock || st2.ov.join(', ')));
  if (!takeErrs(`${tag} stock tiles`) && st.n === 5 && !st.cut.length) pass(`${tag} stock tiles (${st.labels.join(' / ')})`);

  // 8. Profit coach moves: the numbered circle is there and the old icon is not (R133/R134).
  await p.evaluate(() => go('coach')); await wait(p, 3000);
  const mv = await p.evaluate(() => ({ n: [...document.querySelectorAll('.nf133-n')].filter(e => e.offsetParent).length, ic: [...document.querySelectorAll('.nf133-lc .ic')].filter(e => e.offsetParent).length }));
  if (!mv.n) fail(`${tag} coach moves`, 'numbered circles are missing');
  if (mv.ic) fail(`${tag} coach moves`, `${mv.ic} icons are showing next to the numbers again`);
  if (mv.n && !mv.ic) pass(`${tag} coach moves numbered (${mv.n})`);

  // 9. Reports: daily, weekly and monthly all draw, and the window closes with Escape (R130-R133).
  await p.evaluate(() => nf130Open('daily'));
  for (const k of ['daily', 'weekly', 'monthly']) {
    await p.evaluate(k => nf130Show(k), k);
    let h = 0; for (let i = 0; i < 24 && h < 300; i++) { await wait(p, 500); h = await p.evaluate(k => { const f = document.querySelector(`#nf130View .nf130-one[data-k="${k}"] iframe`); return f ? f.getBoundingClientRect().height : 0; }, k); }
    if (h < 300) fail(`${tag} ${k} report`, 'report did not draw within 12 seconds'); else pass(`${tag} ${k} report draws (${Math.round(h)}px)`);
  }
  await closeAll(p);
  const rp = await p.evaluate(() => { const e = document.getElementById('nf130Pop'); return !!(e && e.offsetParent && e.getBoundingClientRect().height > 50); });
  if (rp) fail(`${tag} reports`, 'report window did not close with Escape');
  takeErrs(`${tag} reports`);

  // 10. Button sweep: press every visible button, close what opened like a person would (Escape / red X),
  //     and make sure nothing is left covering or freezing the page (R133 route sheet, New order window).
  if (!QUICK && W >= 1000) {
    for (const pg of SWEEP) {
      await p.evaluate(pg => { scrollTo(0, 0); go(pg); }, pg); await wait(p, 1600);
      const n = Math.min(40, await p.evaluate(() => [...document.querySelector('.app-page.active').querySelectorAll('button, [onclick], summary')].filter(e => e.offsetParent).length));
      let probs = 0;
      for (let i = 0; i < n; i++) {
        const lbl = await p.evaluate(i => { const a = document.querySelector('.app-page.active'); const e = [...a.querySelectorAll('button, [onclick], summary')].filter(e => e.offsetParent)[i]; if (!e) return null; const l = (e.innerText || e.getAttribute('aria-label') || e.title || e.className || '').toString().trim().replace(/\s+/g, ' ').slice(0, 40); if (/sign out|log out|delete|remove|reset|clear all|archive|cancel order|end demo|exit demo|sign up/i.test(l)) return null; try { e.click(); } catch (x) { } return l; }, i);
        if (lbl == null) continue; await wait(p, 550);
        await closeAll(p);
        const s = await p.evaluate(() => ({ lock: (document.body.style.overflow === 'hidden' || document.body.style.position === 'fixed' || document.documentElement.style.overflow === 'hidden'), ov: [...document.querySelectorAll('body *')].filter(e => { const c = getComputedStyle(e); if (c.position !== 'fixed' || c.pointerEvents === 'none' || c.visibility === 'hidden' || c.display === 'none' || +c.opacity === 0) return false; const r = e.getBoundingClientRect(); return r.width >= innerWidth * .9 && r.height >= innerHeight * .9; }).map(e => (e.id || e.className || e.tagName).toString().slice(0, 40)), pg: (document.querySelector('.app-page.active') || {}).id }));
        const e = errs.splice(0);
        if (s.lock || s.ov.length || e.length) { probs++; fail(`${tag} ${pg} button "${lbl}"`, [s.lock ? 'page left frozen' : '', s.ov.length ? 'layer left covering the page: ' + s.ov.join(', ') : '', e.length ? 'script error: ' + e[0] : ''].filter(Boolean).join('; ')); await p.evaluate(() => { document.body.style.overflow = ''; document.body.style.position = ''; document.documentElement.style.overflow = ''; }); }
        if (s.pg !== 'page-' + pg) { await p.evaluate(pg => go(pg), pg); await wait(p, 1000); }
      }
      if (!probs) pass(`${tag} ${pg}: ${n} buttons pressed, all closed cleanly`);
    }
  }
  await b.close();
}

/* A signed-in owner with a brand-new, EMPTY shop (R135). This is what every new customer sees first.
   - The website stays on the website (no jumping into the app, no pop-ups over it) with one "Open my shop" button.
   - Not one sample name or sample number shows anywhere in their own shop.
   - Every page opens with no script error (Messages used to crash with no chats).
   - "See the sample shop" still opens the full sample shop. */
const SAMPLE = /Dela Cruz|JM Pet|\bRico\b|\bLiza\b|Bayview|Kuya Ramil|Mang Bert|Cebu Pet|Metro Pet|Cat Food|Dog Food|Aling Nena|Marikina|Bulacan|Cat Litter|Dog Shampoo/g;
async function runEmpty(W) {
  const tag = (W < 500 ? 'phone' : 'computer') + ' empty shop';
  console.log(`\n=== ${tag} (${W}px, signed in, no data) ===`);
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: W, height: 900 }, isMobile: W < 500, hasTouch: W < 500, serviceWorkers: 'block' });
  const fk = await fakeShop(ctx); await serve(ctx);
  // this test owner is also the founder, so the founder pieces are checked too
  await ctx.route(/rpc\/(is_platform_admin|admin_service_status)/, r => r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify(/is_platform_admin/.test(r.request().url()) ? true : { email: false, email_user: 'nifti.admin@gmail.com' }) }));
  const p = await ctx.newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e.message || e).slice(0, 180)));
  const takeErrs = where => { const e = errs.splice(0); if (e.length) fail(where, 'script error: ' + e.slice(0, 3).join(' || ')); return e.length; };
  await p.goto(BASE); await wait(p, 8000);
  const st = await p.evaluate(() => ({ landing: !document.getElementById('view-index').classList.contains('hidden') && !!document.getElementById('view-index').offsetParent, app: !document.getElementById('view-app').classList.contains('hidden'), bar: !!document.querySelector('#nf135Bar .nf135-go'),
    pops: [...document.querySelectorAll('body *')].filter(e => { const c = getComputedStyle(e); if (c.position !== 'fixed' || c.display === 'none' || c.visibility === 'hidden' || +c.opacity === 0) return false; const r = e.getBoundingClientRect(); return r.width >= innerWidth * .5 && r.height >= innerHeight * .4 && e.id !== 'nf135Bar'; }).map(e => (e.id || e.className || e.tagName).toString().slice(0, 40)) }));
  if (!st.landing || st.app) fail(`${tag} website`, 'a signed-in visitor was thrown into the app instead of seeing the website');
  if (!st.bar) fail(`${tag} website`, 'the "Open my shop" button is missing for a signed-in visitor');
  if (st.pops.length) fail(`${tag} website`, 'app pop-ups opened over the website: ' + st.pops.join(', '));
  if (st.landing && st.bar && !st.app && !st.pops.length) pass(`${tag}: website first, one "Open my shop" button, no pop-ups`);
  takeErrs(`${tag} website`);
  await p.evaluate(() => document.querySelector('#nf135Bar .nf135-go').click()); await wait(p, 4000);
  await p.evaluate(() => { const l = [...document.querySelectorAll('a,button')].find(e => /I'll do this later/i.test(e.textContent) && e.offsetParent); if (l) l.click(); }); await wait(p, 500);
  for (const pg of PAGES) {
    await p.evaluate(pg => { try { go(pg); } catch (e) { } }, pg); await wait(p, 1500);
    const a = await p.evaluate(([PAT, PF]) => { const page = document.querySelector('#view-app .app-page.active'); const t = page ? page.innerText : ''; return { id: page && page.id, len: t.trim().length, sample: [...new Set(t.match(new RegExp(PAT, PF)) || [])], bad: (t.match(/\bundefined\b|\bNaN\b|\[object \w+\]|Invalid Date/g) || []), sw: document.documentElement.scrollWidth }; }, [SAMPLE.source, 'g']);
    const where = `${tag} ${pg}`; let bad = 0;
    if (a.id !== 'page-' + pg) { fail(where, 'page did not open'); bad++; }
    if (a.len < 40) { fail(where, 'page is blank'); bad++; }
    if (a.sample.length) { fail(where, 'sample-shop data is showing in a real shop: ' + a.sample.join(', ')); bad++; }
    if (a.bad.length) { fail(where, 'broken text: ' + a.bad.slice(0, 3).join(', ')); bad++; }
    if (a.sw > W + 1) { fail(where, `sideways scroll (${a.sw}px)`); bad++; }
    bad += takeErrs(where); if (!bad) pass(where + ' (no sample data)');
  }
  const tiles = await p.evaluate(() => { go('inventory'); return new Promise(r => setTimeout(() => r([...document.querySelectorAll('#page-inventory .nf43-pills .nf43-pill')].filter(e => e.offsetParent).length), 1500)); });
  if (tiles !== 5) fail(`${tag} stock tiles`, `expected 5 tiles in an empty shop, found ${tiles}`); else pass(`${tag} stock tiles: 5`);
  // the founder can always reach the Email sender: menu item visible, founder page tab has the password box (R135)
  const fm = await p.evaluate(() => { const a = document.getElementById('nf136Founder'); const oth = document.querySelector('#nf26Foot .nf90-oth'); return !!(a && a.offsetParent && /founder\.html/.test(a.getAttribute('onclick') || '') && (!oth || a.previousElementSibling === oth)); });
  if (W >= 1000 && !fm) fail(`${tag} founder`, 'the "Founder dashboard" button is missing from Others (or not opening founder.html)');
  const fp = await ctx.newPage(); await fp.goto(BASE + 'founder.html#email'); await wait(fp, 5000);
  const es = await fp.evaluate(() => ({ box: !!document.getElementById('esP'), tab: [...document.querySelectorAll('button')].some(b => /Email sender/.test(b.textContent)) }));
  if (!es.box || !es.tab) fail(`${tag} founder`, 'founder page has no Email sender tab / password box'); else if (W < 1000 || fm) pass(`${tag} founder: menu item + Email sender page with the password box`);
  await fp.close();
  // the sample shop is one tap away and still full
  const p2 = await ctx.newPage(); p2.on('pageerror', e => errs.push(String(e.message || e).slice(0, 180)));
  await p2.goto(BASE + '?demo=1'); await wait(p2, 3000); await p2.evaluate(() => startDemoOrder()); await wait(p2, 7000);
  const demo = await p2.evaluate(() => ({ biz: typeof myBusiness !== 'undefined' && myBusiness ? 'real' : 'sample', t: (document.querySelector('#view-app .app-page.active') || {}).innerText || '' }));
  if (demo.biz !== 'sample' || !/Dela Cruz|Pet/.test(demo.t)) fail(`${tag} sample shop`, '"See the sample shop" did not open the full sample shop'); else pass(`${tag} "See the sample shop" opens the full sample`);
  takeErrs(`${tag} sample shop`);
  if (fk.blocked.length) console.log(`  info  ${fk.blocked.length} saves were answered inside the test browser (none reached the real database)`);
  await b.close();
}

/* The 1-minute tour on every page (R136): it opens from the page's own "1-min tour" button, points at real things on the
   page, every step's card stays on screen, the pointed-at thing is on screen and not hidden under the card, and closing
   leaves nothing behind. Runs in the sample shop and in an empty real shop, on a computer and a phone. */
async function runTours(W, demo) {
  const tag = (W < 500 ? 'phone' : 'computer') + (demo ? ' sample' : ' empty') + ' tour';
  console.log(`\n=== ${tag} (${W}px) ===`);
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: W, height: W < 500 ? 844 : 900 }, isMobile: W < 500, hasTouch: W < 500, serviceWorkers: 'block' });
  await fakeShop(ctx, demo ? { signedIn: false } : {}); await serve(ctx);
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e.message || e).slice(0, 180)));
  await p.goto(BASE + (demo ? '?demo=1' : '')); await wait(p, 7000);
  if (demo) { await p.evaluate(() => { try { startDemoOrder(); } catch (e) { } }); await wait(p, 6000); }
  else { await p.evaluate(() => { const x = document.querySelector('#nf135Bar .nf135-go'); if (x) x.click(); }); await wait(p, 4000); }
  await p.evaluate(() => document.querySelectorAll('.nf20-ov,#nf26StartOv,#nf82Onb').forEach(e => e.remove()));
  for (const pg of PAGES.concat(['discover', 'books', 'oldrecords', 'datacenter', 'invite', 'close', 'help'])) {
    const where = `${tag} ${pg}`; let bad = 0;
    await p.evaluate(pg => { try { navigate(pg); } catch (e) { } }, pg); await wait(p, 1500);
    const btn = await p.evaluate(() => { const a = document.querySelector('#view-app .app-page.active'); const x = a && [...a.querySelectorAll('.nf53-btn')].find(e => e.offsetParent); if (x) x.click(); return !!x; });
    if (!btn) { fail(where, 'no "1-min tour" button on the page'); continue; }
    await wait(p, 700);
    const on = await p.evaluate(() => !!(typeof NF136TS !== 'undefined' && NF136TS.on && document.getElementById('nf136T')));
    if (!on) { fail(where, 'the tour did not open'); continue; }
    let n = await p.evaluate(() => NF136TS.steps.length), real = 0;
    for (let i = 0; i < n; i++) {
      n = await p.evaluate(() => NF136TS.steps.length);
      const st = await p.evaluate(() => { const c = document.querySelector('#nf136T .nf136t-card').getBoundingClientRect(), el = NF136TS.el, e = el ? el.getBoundingClientRect() : null;
        return { off: c.left < 0 || c.top < 0 || c.right > innerWidth + 1 || c.bottom > innerHeight + 1, el: !!e, elIn: !e || (e.top >= -2 && e.top < innerHeight - 40), under: !!e && e.height < innerHeight * .45 && !(c.bottom <= e.top + 6 || c.top >= e.top + Math.min(e.height, 40) || c.right <= e.left || c.left >= e.right), h: (document.querySelector('#nf136T h3') || {}).textContent || '' }; });
      if (st.el) real++;
      if (st.off) { fail(where, `step ${i + 1} card goes off screen ("${st.h}")`); bad++; }
      if (!st.elIn) { fail(where, `step ${i + 1} points at something off screen ("${st.h}")`); bad++; }
      if (st.under) { fail(where, `step ${i + 1} card covers what it points at ("${st.h}")`); bad++; }
      if (i < n - 1) { await p.evaluate(() => nf136TGo(1)); await wait(p, 420); }
    }
    if (real < 1) { fail(where, 'the tour points at nothing on the page'); bad++; }
    await p.evaluate(() => { const x = document.querySelector('#nf136T .nf136t-x'); if (x) x.click(); }); await wait(p, 300);
    const left = await p.evaluate(() => !!document.getElementById('nf136T') || document.documentElement.classList.contains('nf136t-on') || !!document.querySelector('.nf53-ov'));
    if (left) { fail(where, 'closing the tour left the dark layer behind'); bad++; }
    const e = errs.splice(0); if (e.length) { fail(where, 'script error: ' + e.slice(0, 2).join(' || ')); bad++; }
    if (!bad) pass(`${where}: ${n} steps, ${real} on real buttons, closes clean`);
  }
  // the menu never shows a heading with nothing under it, and Home stays in its place (R136)
  if (W >= 1000) { const m = await p.evaluate(() => [...document.querySelectorAll('#view-app .sidebar .nf20-g')].filter(g => g.offsetParent && ![...g.querySelectorAll('.nav-item')].some(n => n.offsetParent)).map(g => g.innerText.split('\n')[0]));
    if (m.length) fail(`${tag} menu`, 'empty menu heading showing: ' + m.join(', ')); else pass(`${tag} menu: no empty headings`); }
  await b.close();
}

/* A returning visitor (R136): someone who looked around the sample shop, then signs in to their own new shop.
   Not one sample name or sample peso may follow them into their own shop. */
async function runReturning() {
  const tag = 'returning visitor';
  console.log(`\n=== ${tag} (sample shop first, then their own empty shop) ===`);
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, serviceWorkers: 'block' });
  const fk = await fakeShop(ctx, { inject: false }); await serve(ctx);
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e.message || e).slice(0, 180)));
  await p.goto(BASE + '?demo=1'); await wait(p, 4000); await p.evaluate(() => { try { startDemoOrder(); } catch (e) { } }); await wait(p, 6000);
  for (const pg of ['money', 'sales', 'inventory', 'collections', 'payroll', 'expenses', 'dashboard']) { await p.evaluate(pg => { try { go(pg); } catch (e) { } }, pg); await wait(p, 900); }
  await p.evaluate(([k, s]) => localStorage.setItem(k, s), [fk.KEY, JSON.stringify(fk.SESSION)]);
  await p.goto(BASE); await wait(p, 8000);
  await p.evaluate(() => { const x = document.querySelector('#nf135Bar .nf135-go'); if (x) x.click(); }); await wait(p, 4000);
  await p.evaluate(() => { const l = [...document.querySelectorAll('a,button')].find(e => /I'll do this later/i.test(e.textContent) && e.offsetParent); if (l) l.click(); }); await wait(p, 500);
  const real = await p.evaluate(() => typeof myBusiness !== 'undefined' && !!myBusiness);
  if (!real) { fail(tag, 'did not open their own shop after signing in'); await b.close(); return; }
  for (const pg of PAGES) {
    await p.evaluate(pg => { try { go(pg); } catch (e) { } }, pg); await wait(p, 1200);
    const r = await p.evaluate(PAT => { const a = document.querySelector('#view-app .app-page.active'); const t = a ? a.innerText : ''; return { s: [...new Set(t.match(new RegExp(PAT, 'g')) || [])], peso: [...new Set(t.match(/₱\s?[1-9][\d,]{2,}/g) || [])].filter(x => !/^₱\s?(100|1,250)$/.test(x)) }; }, SAMPLE.source);
    const where = `${tag} ${pg}`;
    if (r.s.length) fail(where, 'sample names followed them into their own shop: ' + r.s.join(', '));
    if (r.peso.length) fail(where, 'sample amounts followed them into their own shop: ' + r.peso.slice(0, 4).join(', '));
    const e = errs.splice(0); if (e.length) fail(where, 'script error: ' + e.slice(0, 2).join(' || '));
    if (!r.s.length && !r.peso.length && !e.length) pass(where + ' (clean)');
  }
  await b.close();
}

/* Round 137: every page stays in the menu (no "Tucked away", nothing hidden by Nifti itself), the eye hides a page with
   Undo, Edit menu switches pages, settings search pops up matches, and a half-typed message survives switching chats and a reload. */
async function runR137() {
  console.log('\n=== menu, settings search, message drafts (R137) ===');
  const b = await chromium.launch();
  const ok = (c, m) => c ? pass('R137 ' + m) : fail('R137', m);
 // ---- empty real shop whose menu Nifti had hidden by itself
 { const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, serviceWorkers:'block' });
   await fakeShop(ctx, {business:{books_settings:{menu:{mode:'all',on:{},off:{books:1,cheques:1,payroll:1,discover:1,taxforms:1}}}}}); await serve(ctx);
   const p = await ctx.newPage(); const errs=[]; p.on('pageerror', e=>errs.push(e.message.slice(0,150)));
   await p.goto(BASE); await p.waitForTimeout(6000); await p.evaluate(()=>{ const x=document.querySelector('#nf135Bar .nf135-go'); if(x) x.click(); }); await p.waitForTimeout(5000);
   const vis = await p.evaluate(()=>['cheques','taxforms','books','payroll','discover'].map(k=>{ const n=document.querySelector(`#view-app .sidebar .nav-item[data-page="${k}"]`); return k+':'+!!(n&&n.offsetParent); }).join(' '));
   ok(!/false/.test(vis), 'real shop: pages Nifti hid by itself are back: '+vis);
   const tuck = await p.evaluate(()=>!!document.querySelector('.nf98-tg') || /Tucked away/.test(document.querySelector('#view-app .sidebar').innerText));
   ok(!tuck, 'no "Tucked away" anywhere');
   ok(await p.evaluate(()=>!!document.getElementById('nf137Tip') && !!document.getElementById('nf137Edit')), 'Edit menu + one-time tip shown');
   ok(await p.evaluate(()=>{ const e = document.getElementById('nf137Edit'), g = document.getElementById('nf89Gear'); return !!(e && g && e.nextElementSibling === g); }), 'Edit menu sits right above Settings');
   await p.evaluate(()=>navigate('dashboard')); await p.waitForTimeout(1500);
   ok(await p.evaluate(()=>{ const e = document.getElementById('nf82Start'); return !!(e && e.offsetParent); }), 'real shop still shows Getting started');
   ok(!errs.length, 'no script errors '+errs.join(' | ')); await ctx.close(); }
 // ---- sample shop: hide, undo, edit menu, search, drafts
 { const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, serviceWorkers:'block' });
   await fakeShop(ctx, {signedIn:false}); await serve(ctx);
   const p = await ctx.newPage(); const errs=[]; p.on('pageerror', e=>errs.push(e.message.slice(0,150)));
   await p.goto(BASE + '?demo=1'); await p.waitForTimeout(6000); await p.evaluate(()=>{ try{ startDemoOrder() }catch(e){} }); await p.waitForTimeout(6000);
   await p.evaluate(()=>document.querySelectorAll('.nf20-ov,#nf26StartOv,#nf82Onb').forEach(e=>e.remove()));
   const before = await p.evaluate(()=>location.hash + '|' + (document.querySelector('#view-app .app-page.active')||{}).id);
   ok(await p.evaluate(() => !document.querySelector('#view-app .sidebar .nf137-eye')), 'no hide button inside the menu (no accidental taps)');
   ok(await p.evaluate(() => !['nf82Start', 'nf121Gs', 'nf118Coach'].some(id => { const e = document.getElementById(id); return e && e.offsetParent; })), 'sample shop shows no Getting started');
   await p.evaluate(() => navigate('cheques')); await p.waitForTimeout(1600);
   await p.evaluate(() => { const b = document.querySelector('#page-cheques .nf138-hide button'); if (b) b.click(); }); await p.waitForTimeout(500);
   ok(await p.evaluate(() => !!document.getElementById('nf138Hp') && !!(document.querySelector('#view-app .sidebar .nav-item[data-page="cheques"]') || {}).offsetParent), '"Hide it from my menu" asks first, nothing hidden yet');
   await p.evaluate(() => { const b = [...document.querySelectorAll('#nf138Hp button')].find(x => /Hide it/.test(x.textContent)); b.click(); }); await p.waitForTimeout(900);
   const after = await p.evaluate(()=>({vis: !!(document.querySelector('#view-app .sidebar .nav-item[data-page="cheques"]')||{}).offsetParent, toast: (document.getElementById('nf137Toast')||{}).innerText||'', edit: (document.getElementById('nf137Edit')||{}).innerText||''}));
   ok(!after.vis && /hidden/.test(after.toast) && /1 hidden/.test(after.edit), 'Hide it hides Checks: '+JSON.stringify(after).slice(0,200));
   await p.click('#nf137Toast .u'); await p.waitForTimeout(900);
   ok(await p.evaluate(()=>!!(document.querySelector('#view-app .sidebar .nav-item[data-page="cheques"]')||{}).offsetParent), 'Undo brings Checks back');
   await p.click('#nf137Edit'); await p.waitForTimeout(700);
   const rows = await p.evaluate(()=>[...document.querySelectorAll('.nf137-mr')].map(r=>r.innerText.replace(/\s+/g,' ').trim()+':'+r.querySelector('input').checked));
   ok(rows.length >= 15 && rows.every(r=>/true$/.test(r)), 'Edit menu lists every page, all on ('+rows.length+'): '+rows.slice(0,6).join(', '));
   await p.evaluate(()=>{ const r=[...document.querySelectorAll('.nf137-mr')].find(x=>/BIR 2307/.test(x.innerText)); r.querySelector('input').click(); }); await p.waitForTimeout(900);
   ok(await p.evaluate(()=>!(document.querySelector('#view-app .sidebar .nav-item[data-page="taxforms"]')||{}).offsetParent), 'switch in Edit menu hides BIR 2307');
   await p.evaluate(()=>{ const r=[...document.querySelectorAll('.nf137-mr')].find(x=>/BIR 2307/.test(x.innerText)); r.querySelector('input').click(); }); await p.waitForTimeout(900);
   ok(await p.evaluate(()=>!!(document.querySelector('#view-app .sidebar .nav-item[data-page="taxforms"]')||{}).offsetParent), 'and back on');
   await p.evaluate(()=>{ try{ slClose('nf137Mp'); }catch(e){} });
   for (const [q, want] of [['password','Account & security'],['hide','Pages in your menu'],['cashier','What each job can open'],['logo','Business profile'],['vat','More settings'],['gcash','How buyers pay you']]) {
     await p.evaluate(()=>navigate('settings')); await p.waitForTimeout(700); await p.fill('#page-settings .nf18-ss input', ''); await p.type('#page-settings .nf18-ss input', q); await p.waitForTimeout(300);
     const d = await p.evaluate(()=>{ const x=document.getElementById('nf137SsDrop'); return x && !x.hidden ? x.innerText.replace(/\s+/g,' ') : 'HIDDEN'; });
     ok(d.includes(want), `search "${q}" → ${d.slice(0,80)}`); }
   await p.keyboard.press('Enter'); await p.waitForTimeout(800);
   // drafts
   await p.evaluate(()=>navigate('messages')); await p.waitForTimeout(1500);
   const ids = await p.evaluate(()=>getConversations().slice(0,2).map(c=>c.id));
   await p.evaluate(id=>selectConversation(id), ids[0]); await p.waitForTimeout(500);
   await p.fill('#msgInput', 'Half typed reply for chat one'); await p.dispatchEvent('#msgInput','input'); await p.waitForTimeout(200);
   await p.evaluate(id=>selectConversation(id), ids[1]); await p.waitForTimeout(500);
   const v2 = await p.inputValue('#msgInput');
   await p.evaluate(id=>selectConversation(id), ids[0]); await p.waitForTimeout(500);
   const v1 = await p.inputValue('#msgInput');
   ok(v2 === '' && v1 === 'Half typed reply for chat one', `draft stays with its chat (other chat: "${v2}", back: "${v1}")`);
   await p.reload(); await p.waitForTimeout(6000); await p.evaluate(()=>{ try{ startDemoOrder() }catch(e){} }); await p.waitForTimeout(5000);
   await p.evaluate(()=>navigate('messages')); await p.waitForTimeout(1200); await p.evaluate(id=>selectConversation(id), ids[0]); await p.waitForTimeout(1800);
   ok((await p.inputValue('#msgInput')) === 'Half typed reply for chat one', 'draft survives a reload');
   ok(!errs.length, 'no script errors '+errs.join(' | ')); await ctx.close(); }
  await b.close();
}

(async () => {
  if (!fs.existsSync(path.join(ROOT, 'index.html'))) { console.error('No index.html in ' + ROOT); process.exit(2); }
  const t0 = Date.now();
  for (const W of [1440, 390]) { try { await run(W); } catch (e) { fail(`${W}px run`, 'test crashed: ' + String(e.message || e).slice(0, 300)); } }
  for (const W of [1440, 390]) { try { await runEmpty(W); } catch (e) { fail(`${W}px empty-shop run`, 'test crashed: ' + String(e.message || e).slice(0, 300)); } }
  try { await runR137(); } catch (e) { fail('R137 run', 'test crashed: ' + String(e.message || e).slice(0, 300)); }
  try { await runReturning(); } catch (e) { fail('returning visitor run', 'test crashed: ' + String(e.message || e).slice(0, 300)); }
  for (const [W, demo] of [[1440, true], [390, true], [1440, false], [390, false]]) { if (QUICK && W < 500 && demo) continue; try { await runTours(W, demo); } catch (e) { fail(`${W}px tour run`, 'test crashed: ' + String(e.message || e).slice(0, 300)); } }
  console.log(`\n${fails.length ? fails.length + ' problem(s) found' : 'All checks passed'} in ${Math.round((Date.now() - t0) / 1000)}s`);
  if (fails.length) { console.log('\n' + fails.map(f => ' - ' + f).join('\n')); process.exit(1); }
})();
