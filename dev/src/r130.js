/* ===== Round 130: Summit reports inside the app =====
   Daily, weekly and monthly, exactly as they are emailed (supabase/functions/coach-mail/summit.js), in one popup that
   fits computers and phones. Real accounts read their own numbers through coach-mail (preview). The demo uses sample data. */
const NF130 = {kind: 'daily', cache: {}};
const NF130_K = [['daily', 'Daily'], ['weekly', 'Weekly'], ['monthly', 'Monthly']];
function nf130Biz(){ try{ return myBusiness ? myBusiness.id : 'demo'; }catch(e){ return 'demo'; } }
async function nf130Html(kind){
  const key = nf130Biz() + kind + APP_TODAY; if(NF130.cache[key]) return NF130.cache[key];
  let html;
  if(nf126Real()){ const {data, error} = await sb.functions.invoke('coach-mail', {body: {preview: true, report: kind}});
    if(error){ let m = ''; try{ m = (await error.context.json()).error; }catch(e){} throw new Error(m || "This report couldn't load. Try again in a minute."); }
    if(!data || !data.html) throw new Error((data && data.error) || "This report couldn't load. Try again in a minute."); html = data.html; }
  else { const base = new URL('email/summit/', location.origin + location.pathname.replace(/[^/]*$/, '')).href, [S, X] = await Promise.all([import(base + 'summit.js'), import(base + 'sample.js')]), shop = 'Dela Cruz Pet Supplies', f = X.sampleFacts(APP_TODAY);
    html = (kind === 'daily' ? S.daily(S.dailyData(f, shop)) : kind === 'weekly' ? S.weekly(S.weeklyData(f, shop)) : S.monthly(S.monthlyData(X.sampleMonth(), shop, 'Last 30 days'))).html; }
  NF130.cache[key] = html; return html;
}
function nf130Open(kind){
  if(nf126Real() && !nf126Admin()){ showToast('Reports are for the owner and general manager.', 'warn'); return; }
  if(nf126Real() && !nf126Pro()){ nf26OpenPlans('pro'); return; }
  NF130.kind = kind || NF130.kind;
  nf45Pop('nf130Pop', 'Your reports', `<div class="nf130-bar"><div class="nf130-tabs" role="tablist">${NF130_K.map(([k, l]) => `<button type="button" role="tab" data-k="${k}" onclick="nf130Show('${k}')">${l}</button>`).join('')}</div><button type="button" class="nf127-btn s" id="nf130Mail" onclick="nf130Mail()">${nf126Ic(NF126I.mail, 18)}Email me this</button></div><div class="nf130-view" id="nf130View">${NF130_K.map(([k]) => `<div class="nf130-one" data-k="${k}" hidden></div>`).join('')}</div>`, '', {wide: true});
  nf130Show(NF130.kind);
}
// Each report is drawn once and kept, so switching tabs is instant. Its frame only changes height when the content does.
async function nf130Show(kind){
  NF130.kind = kind; const v = document.getElementById('nf130View'); if(!v) return;
  document.querySelectorAll('#nf130Pop .nf130-tabs button').forEach(b => { const on = b.dataset.k === kind; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); });
  v.querySelectorAll('.nf130-one').forEach(x => { x.hidden = x.dataset.k !== kind; });
  const box = v.querySelector(`.nf130-one[data-k="${kind}"]`), sc = v.closest('.nf43-pb') || v.parentElement; if(sc) sc.scrollTop = 0;
  if(!box || box.dataset.on) return; box.dataset.on = '1';
  box.innerHTML = '<div class="nf126-load"><span class="sp"></span>Reading your numbers…</div>';
  try{ const html = await nf130Html(kind); if(!box.isConnected) return;
    const fr = document.createElement('iframe'); fr.title = `${kind} report`; fr.setAttribute('sandbox', 'allow-same-origin allow-popups'); fr.setAttribute('scrolling', 'no');
    fr.onload = () => { const d = fr.contentDocument; if(!d || !d.body) return; let h = 0, q = 0;
      const fit = () => { q = 0; const n = Math.ceil(d.body.getBoundingClientRect().height); if(n > 0 && n !== h){ h = n; fr.style.height = n + 'px'; } };
      fit(); const ld = box.querySelector('.nf126-load'); if(ld) ld.remove();
      try{ new ResizeObserver(() => { if(!q) q = requestAnimationFrame(fit); }).observe(d.body); }catch(e){ d.querySelectorAll('img').forEach(i => { if(!i.complete) i.onload = fit; }); }
      // the report's buttons act right here instead of opening another tab
      d.addEventListener('click', e => { const a = e.target.closest && e.target.closest('a[href*="#do-"]'); if(!a) return; e.preventDefault(); const to = a.getAttribute('href').split('#')[1]; slClose('nf130Pop'); setTimeout(() => nf129Open(to), 60); }); };
    fr.srcdoc = html; box.appendChild(fr);
  }catch(e){ delete box.dataset.on; if(box.isConnected) box.innerHTML = `<div class="nf126-empty"><b>${nf126E(e.message || "This report couldn't load.")}</b><button type="button" class="btn btn-primary" onclick="nf130Show('${kind}')">Try again</button></div>`; }
}
async function nf130Mail(){
  const kind = NF130.kind; if(!nf126Real()){ showToast('In your own account, this emails the report to your login email. (Demo)', 'success'); return; }
  const b = document.getElementById('nf130Mail'), t = b ? b.innerHTML : ''; if(b){ b.disabled = true; b.textContent = 'Sending…'; }
  try{ const {data, error} = await sb.functions.invoke('coach-mail', {body: {self: true, report: kind}}); if(error){ let m = ''; try{ m = (await error.context.json()).error; }catch(e){} throw new Error(m || error.message); } if(data && data.error) throw new Error(data.error); showToast(`Sent to ${data.to}.`, 'success'); }
  catch(e){ showToast("Couldn't email it: " + (e.message || e), 'error'); }
  if(b && b.isConnected){ b.disabled = false; b.innerHTML = t; }
}
// Profit coach: a "My reports" button on top, and the daily switch under Emails
(function(){
  const setup = nf126SetupHtml;
  nf126SetupHtml = function(){ let h = setup.apply(this, arguments), B = {}; try{ B = (nf126Real() && myBusiness.books_settings) || NF126.demoMail || {}; }catch(e){}
    const on = B.email_daily !== false, row = `<div class="a"><span class="ic">${nf126Ic(NF126I.mail, 22)}</span><div class="tx"><b>Daily report email</b><span>Every morning: the forecast, what to order, who to remind, and the week ahead.</span></div><div class="ctl"><button type="button" id="nf130Dy" class="nf125-sw${on ? ' on' : ''}" role="switch" aria-checked="${on}" aria-label="Daily report email" onclick="this.classList.toggle('on'); this.setAttribute('aria-checked', this.classList.contains('on')); nf127SetDirty()"><i></i></button></div></div>`;
    const k = h.indexOf('<h2>Emails</h2>'), at = k < 0 ? -1 : h.indexOf('<div class="nf127-set">', k); if(at >= 0){ const p = at + '<div class="nf127-set">'.length; h = h.slice(0, p) + row + h.slice(p); }
    return `<section class="nf126-sec"><div class="nf127-sh"><h2>See your reports</h2><span>The same reports you get by email, ready any time</span></div><div class="nf130-go">${NF130_K.map(([k2, l]) => `<button type="button" class="nf127-btn p" onclick="nf130Open('${k2}')">${l} report</button>`).join('')}</div></section>` + h; };
  window.nf126SetupHtml = nf126SetupHtml;
  const save = nf127SaveSettings;
  nf127SaveSettings = async function(){ const b = document.getElementById('nf130Dy'), on = !!(b && b.classList.contains('on'));
    if(b && nf126Real()){ const was = !(myBusiness.books_settings && myBusiness.books_settings.email_daily === false); if(on !== was){ const {error} = await sb.rpc('set_daily_email', {p_on: on}); if(error){ showToast("Couldn't save the daily email: " + error.message, 'error'); return; } myBusiness.books_settings = Object.assign({}, myBusiness.books_settings || {}, {email_daily: on}); } }
    const r = await save.apply(this, arguments); if(!nf126Real()) NF126.demoMail = Object.assign({}, NF126.demoMail || {}, {email_daily: on}); return r; };
  window.nf127SaveSettings = nf127SaveSettings;
  const ren = nf126Render;
  nf126Render = async function(){ const r = await ren.apply(this, arguments); const hb = document.getElementById('nf126Hb'); if(hb && hb.querySelector('.nf127-mail') && !hb.querySelector('.nf130-btn')) hb.insertAdjacentHTML('beforeend', `<button type="button" class="nf127-mail nf130-btn" onclick="nf130Open()">${nf126Ic(NF126I.calendar, 18)}<span>My reports</span></button>`); return r; };
  window.nf126Render = nf126Render;
})();

