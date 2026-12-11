/* ===== Round 98: files & storage — nothing is ever deleted; older files rest in Archived ===== */
const NF98V = {mode: 'beta', files: null, vault: null, usage: null, busy: false, q: '', page: 1};
const NF98_GB = 1073741824;
function nf98Bytes(n){ n = Number(n) || 0; if(n >= NF98_GB){ let t = (n / NF98_GB).toFixed(n >= 10 * NF98_GB ? 0 : 2); if(t.includes('.')) t = t.replace(/\.?0+$/, ''); return t + ' GB'; } if(n >= 1048576) return Math.round(n / 1048576) + ' MB'; if(n >= 1024) return Math.round(n / 1024) + ' KB'; return n ? n + ' B' : '0 MB'; }
function nf98Pop(id, title, body, foot, opts){ document.querySelectorAll('.share-modal-backdrop').forEach(m => { if(m.id !== id) m.remove(); }); const m = nf45Pop(id, title, body, foot, opts); const sh = m.querySelector('.sl-sheet'); if(sh) sh.classList.add('nf98-sheet'); return m; }
function nf98Real(){ return typeof myBusiness !== 'undefined' && !!myBusiness && typeof sb !== 'undefined' && !!sb; }
function nf98Date(d){ try{ return new Date(d).toLocaleDateString('en-PH', {month: 'short', day: 'numeric', year: 'numeric'}); }catch(e){ return ''; } }
function nf98Ic(p, s){ return `<svg viewBox="0 0 24 24" width="${s || 18}" height="${s || 18}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`; }
const NF98_I = {
  file: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/>',
  photo: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="m21 17-5-5-9 8"/>',
  video: '<rect x="2" y="5" width="15" height="14" rx="2"/><path d="m17 10 5-3v10l-5-3z"/>',
  box: '<path d="M21 8 12 3 3 8v8l9 5 9-5z"/><path d="m3 8 9 5 9-5M12 13v8"/>',
  up: '<path d="M12 16V4M6 10l6-6 6 6"/><path d="M4 20h16"/>',
  back: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>',
  ok: '<path d="M20 6 9 17l-5-5"/>',
  warn: '<path d="M12 9v4M12 17h.01"/><path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/>',
  viber: '<path d="M21 11.5a8.4 8.4 0 0 1-12.3 7.4L3 21l2.1-5.7A8.4 8.4 0 1 1 21 11.5z"/>'
};
const NF98_KIND = {chat: ['Chat photos & files', '#2563EB'], viber: ['Viber files', '#7C3AED'], import: ['Viber files', '#7C3AED'], receipt: ['Receipts', '#0E9F6E'], proof: ['Payment proofs', '#65A30D'], tax: ['Tax forms', '#D97706'], order: ['Order photos', '#0891B2'], store: ['Store photos', '#DB2777'], logo: ['Store photos', '#DB2777'], other: ['Other', '#475467']};
function nf98TypeOf(name, mime){ const e = String(name || '').split('.').pop().toLowerCase(); if(/^image\//.test(mime || '') || /^(jpe?g|png|webp|heic|gif)$/.test(e)) return 'photo'; if(/^video\//.test(mime || '') || /^(mp4|mov|3gp|webm|mkv)$/.test(e)) return 'video'; return 'file'; }

/* ---------- demo: 3 years of a pet supply shop's files (photos, videos, POs, receipts) ---------- */
function nf98Demo(){
  if(NF98V.files) return NF98V.files;
  let seed = 11; const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
  const who = ['Bayview Animal Hospital', 'Riverside Pet Shop', 'Cavite Vet Clinic', 'Corazon Pet Grooming', 'Metro Pet Foods Inc.', 'Cebu Pet Distributors'];
  const K = [['import', 'IMG_', '.jpg', 2, 6], ['import', 'VID_', '.mp4', 14, 24], ['chat', 'PO ', '.pdf', .3, 2], ['receipt', 'Receipt ', '.jpg', .8, 3], ['import', 'IMG_', '.jpg', 2, 6], ['proof', 'GCash ', '.jpg', .3, 1], ['order', 'Delivery ', '.jpg', 1, 4], ['import', 'Price list ', '.pdf', .2, 1.5], ['tax', 'BIR 2307 ', '.pdf', .2, .6], ['import', 'VID_', '.mp4', 12, 22]];
  const out = [];
  for(let i = 0; i < 230; i++){ const k = K[i % K.length], d = addDaysIso(APP_TODAY, -Math.round(i * 4.8)), p = who[i % who.length], ds = d.replace(/-/g, '');
    const name = k[1] === 'IMG_' || k[1] === 'VID_' ? `${k[1]}${ds}_${String(900 + i).slice(-3)}${k[2]}` : `${k[1]}${k[1] === 'PO ' ? '08' + String(40 + i % 60) : p.split(' ')[0]}${k[2]}`;
    out.push({bucket: 'demo', path: 'demo/' + i, name, kind: k[0], bytes: Math.round((k[3] + rnd() * (k[4] - k[3])) * 1048576), party_name: p, file_date: d + 'T10:00:00', source: k[0] === 'import' ? 'viber' : null, restored_at: null}); }
  NF98V.files = out; return out;
}
function nf98DemoCap(){ return NF98V.mode === 'free' ? NF98_GB : 10 * NF98_GB; }
function nf98DemoRank(){ const fs = nf98Demo(), cap = nf98DemoCap(); let run = 0;
  [...fs].sort((a, b) => String(b.restored_at || b.file_date).localeCompare(String(a.restored_at || a.file_date)) || a.path.localeCompare(b.path)).forEach(f => { run += f.bytes; f.archived = run > cap; }); return fs; }
function nf98DemoUsage(){ const fs = nf98DemoRank(), open = fs.filter(f => !f.archived), arch = fs.filter(f => f.archived), kinds = {};
  open.forEach(f => { kinds[f.kind] = (kinds[f.kind] || 0) + f.bytes; });
  return {plan: NF98V.mode === 'free' ? 'free' : 'business', pilot: NF98V.mode !== 'free', cap: nf98DemoCap(), free_cap: NF98_GB, paid_cap: 10 * NF98_GB,
    used: open.reduce((a, f) => a + f.bytes, 0), files: open.length, archived: arch.length, archived_bytes: arch.reduce((a, f) => a + f.bytes, 0), kinds, demo: true}; }

async function nf98Usage(force){
  if(!nf98Real()) return (NF98V.usage = nf98DemoUsage());
  if(NF98V.usage && !force && Date.now() - (NF98V.usage._t || 0) < 60000) return NF98V.usage;
  const { data, error } = await sb.rpc('nf_storage_usage'); if(error) throw error; NF98V.usage = Object.assign(data || {}, {_t: Date.now()}); return NF98V.usage; }

/* ---------- Settings: Files & storage ---------- */
function nf98PlanLabel(u){ return u.pilot ? 'Beta' : ({free: 'Free', pro: 'Pro', business: 'Business'})[u.plan] || 'Free'; }
function nf98MeterHtml(u){
  const pc = u.cap ? Math.min(100, u.used / u.cap * 100) : 0, near = pc >= 90, kinds = {};
  Object.entries(u.kinds || {}).forEach(([k, b]) => { const [l, c] = NF98_KIND[k] || NF98_KIND.other; if(!kinds[l]) kinds[l] = {c, b: 0}; kinds[l].b += Number(b) || 0; });
  const ks = Object.entries(kinds).sort((a, b) => b[1].b - a[1].b);
  const segs = ks.map(([l, v]) => `<i style="width:${u.cap ? Math.max(.4, v.b / u.cap * 100) : 0}%;background:${v.c}" title="${nf98E(l)}"></i>`).join('');
  return `<div class="nf98-mt">
    <div class="top"><div class="n"><b>${nf98Bytes(u.used)}</b><span>of ${nf98Bytes(u.cap)} used</span></div><em class="pl">${nf98PlanLabel(u)} · ${nf98Bytes(u.cap)}</em></div>
    <div class="bar${near ? ' near' : ''}" role="img" aria-label="${Math.round(pc)}% used">${segs}</div>
    ${ks.length ? `<div class="ks">${ks.map(([l, v]) => `<span><i style="background:${v.c}"></i>${nf98E(l)} <b>${nf98Bytes(v.b)}</b></span>`).join('')}</div>` : ''}
    ${near ? `<p class="nf98-warn">${nf98Ic(NF98_I.warn, 16)}<span>Almost full. New files still save; your oldest files move to Archived to make room.</span></p>` : ''}
    <p class="note">Nothing is ever deleted. When your space fills up, your oldest files move to <b>Archived</b>. Bring any back in one tap.</p>
    <div class="caps"><span class="${u.plan === 'free' && !u.pilot ? 'on' : ''}"><b>Free</b>${nf98Bytes(u.free_cap || NF98_GB)}</span><span class="${u.plan === 'pro' && !u.pilot ? 'on' : ''}"><b>Pro</b>${nf98Bytes(u.paid_cap || 10 * NF98_GB)}</span><span class="${u.plan === 'business' || u.pilot ? 'on' : ''}"><b>Business</b>${nf98Bytes(u.paid_cap || 10 * NF98_GB)}</span></div>
    <div class="acts"><button type="button" class="btn btn-primary" onclick="nf98Imp()">${nf98Ic(NF98_I.viber, 17)}Bring in Viber files</button><button type="button" class="btn btn-outline" onclick="nf98Archived()">Archived files${u.archived ? ` · ${u.archived}` : ''}</button></div></div>`;
}
async function nf98StoreRender(){
  const el = document.getElementById('nf98Storage'); if(!el) return;
  let u; try{ u = await nf98Usage(); }catch(e){ el.innerHTML = `<p class="nf98-err">Couldn't load your storage just now. <button type="button" class="nf98-lk" onclick="nf98StoreRender()">Try again</button></p>`; return; }
  const demo = !nf98Real() ? `<div class="nf98-demo"><span>Demo: see it on</span><button type="button" class="${NF98V.mode === 'beta' ? 'on' : ''}" onclick="NF98V.mode='beta'; nf98StoreRender()">Beta · 10 GB</button><button type="button" class="${NF98V.mode === 'free' ? 'on' : ''}" onclick="NF98V.mode='free'; nf98StoreRender()">Free · 1 GB</button></div>` : '';
  const h = demo + nf98MeterHtml(u); if(el._h !== h){ el._h = h; el.innerHTML = h; }
}
window.nf98StoreRender = nf98StoreRender;
try{ if(typeof SETTINGS_HINTS === 'object') SETTINGS_HINTS['Files & storage'] = 'Space used, older files, bring in from Viber'; }catch(e){}
try{ if(typeof renderBillingSettings === 'function' && !renderBillingSettings._nf98){ const o = renderBillingSettings; const w = async function(){ const r = await o.apply(this, arguments); try{ nf98StoreRender(); }catch(e){} return r; }; Object.keys(o).forEach(k => { w[k] = o[k]; }); w._nf98 = 1; renderBillingSettings = w; window.renderBillingSettings = w; } }catch(e){}

/* ---------- Archived files: search, Bring back (with Undo) ---------- */
async function nf98ArchList(){
  if(!nf98Real()){ const q = NF98V.q.toLowerCase(); return nf98DemoRank().filter(f => f.archived && (!q || f.name.toLowerCase().includes(q) || String(f.party_name || '').toLowerCase().includes(q))).sort((a, b) => String(b.file_date).localeCompare(String(a.file_date))); }
  const { data, error } = await sb.rpc('nf_storage_archived', {p_q: NF98V.q || null, p_limit: 200, p_offset: 0}); if(error) throw error; return data || []; }
function nf98ArchRow(f, i){ const t = nf98TypeOf(f.name, f.mime), [kl] = NF98_KIND[f.kind] || NF98_KIND.other;
  return `<div class="nf98-ar"><span class="ic t-${t}">${nf98Ic(NF98_I[t], 18)}</span><div class="w"><b>${nf98E(f.name)}</b><small>${nf98E(kl)}${f.party_name ? ' · ' + nf98E(f.party_name) : ''} · ${nf98Date(f.file_date)}</small></div><span class="sz">${nf98Bytes(f.bytes)}</span><button type="button" class="btn btn-outline btn-sm" onclick="nf98Bring(${i})">${nf98Ic(NF98_I.back, 15)}Bring back</button></div>`; }
async function nf98Archived(keep){
  if(!keep){ NF98V.q = ''; NF98V.page = 1; }
  let u, list; try{ u = await nf98Usage(true); list = await nf98ArchList(); }catch(e){ return showToast("Couldn't open your archive. Check your internet and try again.", 'warn'); }
  NF98V.arch = list; const shown = list.slice(0, NF98V.page * 25);
  const body = `<div class="nf98-arch"><p class="lead">These files are kept safe. They don't count toward your ${nf98Bytes(u.cap)} and can't be opened until you bring them back. Bringing one back moves your next-oldest file here.</p>
    <input type="search" class="nf98-q" placeholder="Search a file or a name" value="${nf98E(NF98V.q)}" aria-label="Search archived files" oninput="clearTimeout(window._nf98aq); const v=this.value; window._nf98aq=setTimeout(()=>{ NF98V.q=v; NF98V.page=1; nf98Archived(true); }, 250)">
    ${shown.length ? `<div class="nf98-al">${shown.map(nf98ArchRow).join('')}</div>${list.length > shown.length ? `<button type="button" class="nf98-more" onclick="NF98V.page++; nf98Archived(true)">Show ${Math.min(25, list.length - shown.length)} more of ${list.length - shown.length}</button>` : ''}`
      : `<div class="nf98-empty">${nf98Ic(NF98_I.ok, 22)}<span>${NF98V.q ? 'No archived file matches that.' : `Nothing archived. Everything you saved is open.${u.plan === 'free' && !u.pilot ? '' : ' On Free, files past 1 GB land here.'}`}</span></div>`}
    <div class="nf98-sum"><span>${u.archived || 0} archived · ${nf98Bytes(u.archived_bytes)}</span><span>${nf98Bytes(u.used)} of ${nf98Bytes(u.cap)} open</span></div></div>`;
  const m = nf98Pop('nf98Arch', 'Archived files', body, '', {wide: true});
  if(keep){ const s = m.querySelector('.nf98-q'); if(s){ s.focus(); s.setSelectionRange(s.value.length, s.value.length); } }
}
window.nf98Archived = nf98Archived;
async function nf98Bring(i, quiet){
  const f = (NF98V.arch || [])[i]; if(!f || NF98V.busy) return; NF98V.busy = true;
  try{
    let moved = [];
    if(!nf98Real()){ const before = new Set(nf98DemoRank().filter(x => x.archived).map(x => x.path)); const t = nf98Demo().find(x => x.path === f.path); t.restored_at = new Date().toISOString();
      moved = nf98DemoRank().filter(x => x.archived && !before.has(x.path)); }
    else { const { data, error } = await sb.rpc('nf_storage_restore', {p_bucket: f.bucket, p_path: f.path}); if(error) throw error; moved = (data && data.moved) || []; }
    NF98V.usage = null; NF98V.vault = null; if(!quiet || document.getElementById('nf98Arch')) await nf98Archived(true); nf98StoreRender();
    const msg = moved.length ? `${f.name} is back. To make room, ${moved.length === 1 ? `${moved[0].name} moved` : `${moved.length} older files moved`} to Archived.` : `${f.name} is back.`;
    nf84Undo(msg, () => nf98Unbring(f), 8);
  }catch(e){ showToast("Couldn't bring it back: " + (e.message || 'try again'), 'warn'); }
  NF98V.busy = false;
}
window.nf98Bring = nf98Bring;
async function nf98Unbring(f){
  try{ if(!nf98Real()){ const t = nf98Demo().find(x => x.path === f.path); if(t) t.restored_at = null; }
    else { const { error } = await sb.rpc('nf_storage_unrestore', {p_bucket: f.bucket, p_path: f.path}); if(error) throw error; }
    NF98V.usage = null; NF98V.vault = null; if(document.getElementById('nf98Arch')) await nf98Archived(true); nf98StoreRender(); showToast('Undone. Back the way it was.', 'success');
  }catch(e){ showToast("Couldn't undo: " + (e.message || 'try again'), 'warn'); }
}

/* ---------- Bring in Viber files ---------- */
const NF98I = {who: '', whoName: '', files: [], step: 'pick', check: null, done: 0, failed: [], bytesDone: 0, running: false};
const NF98_MAX = 25 * 1048576;
function nf98Parties(){ let cs = []; try{ cs = (getConversations() || []).filter(c => c && c.name && !c.isTeam && c.id !== 'team'); }catch(e){} const seen = new Set(); return cs.filter(c => { const k = c.name.toLowerCase(); if(seen.has(k)) return false; seen.add(k); return true; }).map(c => ({id: String(c.id), name: c.name})); }
function nf98Seen(){ try{ return new Set(JSON.parse(localStorage.getItem('nf98-imported:' + (nf98Real() ? myBusiness.id : 'demo')) || '[]')); }catch(e){ return new Set(); } }
function nf98SeenAdd(sigs){ try{ const s = nf98Seen(); sigs.forEach(x => s.add(x)); localStorage.setItem('nf98-imported:' + (nf98Real() ? myBusiness.id : 'demo'), JSON.stringify([...s].slice(-5000))); }catch(e){} }
function nf98Sig(f){ return `${f.name}|${f.size}|${f.lastModified || 0}`; }
function nf98Imp(partyId, files){
  if(NF98I.running) return nf98ImpPaint();
  Object.assign(NF98I, {files: [], step: 'pick', check: null, done: 0, failed: [], bytesDone: 0});
  const ps = nf98Parties(), p = partyId ? ps.find(x => x.id === String(partyId)) : null;
  NF98I.who = p ? p.id : ''; NF98I.whoName = p ? p.name : '';
  nf98Pop('nf98Imp', 'Bring your Viber files into Nifti', '<div class="nf98-imp"><div id="nf98ImpB"></div><div id="nf98ImpF" class="nf98-ft"></div></div>', '', {wide: true});
  nf98ImpPaint(); if(files && files.length) nf98ImpAdd(files);
}
window.nf98Imp = nf98Imp;
function nf98WhoBox(){ const ps = nf98Parties();
  return `<label class="nf98-f"><span>Whose chat are these from?</span><select id="nf98Who" onchange="NF98I.who=this.value; NF98I.whoName=this.value ? this.options[this.selectedIndex].text : ''">
    <option value="">Not sure yet · keep them in Viber files</option>${ps.map(p => `<option value="${nf98E(p.id)}"${p.id === NF98I.who ? ' selected' : ''}>${nf98E(p.name)}</option>`).join('')}</select></label>`; }
function nf98ImpPaint(){
  const b = document.getElementById('nf98ImpB'), ft = document.getElementById('nf98ImpF'); if(!b || !ft) return;
  const I = NF98I, ok = I.files.filter(f => !f.skip), bytes = ok.reduce((a, f) => a + f.size, 0);
  if(I.step === 'pick' || I.step === 'check'){
    const big = I.files.filter(f => f.skip === 'big'), dup = I.files.filter(f => f.skip === 'dup');
    const dates = ok.map(f => f.lastModified).filter(Boolean).sort((a, c) => a - c);
    const c = I.check;
    let room = '';
    if(c && ok.length){
      if(c.move_out || c.new_archived){
        room = `<div class="nf98-room y">${nf98Ic(NF98_I.warn, 18)}<div><b>Your ${nf98Bytes(c.cap)} fills up with these.</b>
          ${c.move_out ? `<p>Your ${c.move_out} oldest file${c.move_out === 1 ? '' : 's'} (${nf98Bytes(c.move_out_bytes)}${c.move_out_newest ? `, ${nf98Date(c.move_out_newest)} and older` : ''}) will move to Archived.</p>` : ''}
          ${c.new_archived ? `<p>${c.new_archived} of these ${c.new_archived === 1 ? 'is' : 'are'} older than everything else, so ${c.new_archived === 1 ? 'it goes' : 'they go'} straight to Archived (${nf98Bytes(c.new_archived_bytes)}).</p>` : ''}
          <p>Archived files stay saved. Bring any back anytime from Settings.</p></div></div>`;
      } else room = `<div class="nf98-room g">${nf98Ic(NF98_I.ok, 18)}<div><b>All of it fits.</b><p>You'll be using ${nf98Bytes(c.used_after)} of ${nf98Bytes(c.cap)}.</p></div></div>`;
    } else if(I.step === 'check' && ok.length) room = `<div class="nf98-room">Checking your space…</div>`;
    b.innerHTML = `<p class="nf98-lead">Viber clears old photos and files from your phone. Save them here so you can find them for years.</p>
      ${nf98WhoBox()}
      <div class="nf98-drop" ondragover="event.preventDefault(); this.classList.add('on')" ondragleave="this.classList.remove('on')" ondrop="event.preventDefault(); this.classList.remove('on'); nf98ImpAdd(event.dataTransfer.files)">
        <label class="btn btn-primary nf98-pick">${nf98Ic(NF98_I.up, 18)}${I.files.length ? 'Add more files' : 'Choose photos and files'}<input type="file" multiple accept="image/*,video/*,application/pdf,.doc,.docx,.xls,.xlsx,.csv,.txt,.zip" onchange="nf98ImpAdd(this.files); this.value=''" hidden></label>
        <small>Photos, videos, PDFs and documents · up to 25 MB each · many at once</small></div>
      <details class="nf98-help"><summary>Where are my Viber files?</summary>
        <ol><li><b>Android:</b> open the <b>Files</b> app → Internal storage → Android → media → com.viber.voip → media. Open <b>Viber Images</b>, <b>Viber Videos</b> or <b>Viber Files</b>, then select all.</li>
        <li><b>iPhone:</b> in Viber, open the chat → tap the name at the top → <b>Media, links and files</b> → Select → Share → <b>Save to Files</b>. Then pick them here.</li>
        <li><b>Android, one at a time:</b> in Viber, hold a photo → Share → <b>Nifti</b>. This works after you add Nifti to your home screen. iPhones don't offer this, so use the steps above.</li></ol></details>
      ${I.files.length ? `<div class="nf98-sumr"><b>${ok.length} file${ok.length === 1 ? '' : 's'} ready · ${nf98Bytes(bytes)}</b>${dates.length ? `<span>${nf98Date(dates[0])}${dates.length > 1 ? ` to ${nf98Date(dates[dates.length - 1])}` : ''}</span>` : ''}<button type="button" class="nf98-lk" onclick="NF98I.files=[]; NF98I.check=null; NF98I.step='pick'; nf98ImpPaint()">Clear</button></div>
        ${big.length ? `<div class="nf98-prob">${nf98Ic(NF98_I.warn, 16)}<span><b>${big.length} file${big.length === 1 ? ' is' : 's are'} over 25 MB</b> and can't come in: ${big.slice(0, 3).map(f => `${nf98E(f.name)} (${nf98Bytes(f.size)})`).join(', ')}${big.length > 3 ? ` and ${big.length - 3} more` : ''}. Send long videos as a link instead.</span></div>` : ''}
        ${dup.length ? `<div class="nf98-prob soft">${nf98Ic(NF98_I.ok, 16)}<span><b>${dup.length} already in Nifti</b>, so ${dup.length === 1 ? "it's" : "they're"} skipped.</span></div>` : ''}
        ${room}` : ''}`;
    ft.innerHTML = I.files.length ? `<button type="button" class="btn btn-primary" ${ok.length && (I.check || !nf98Real()) ? '' : 'disabled'} onclick="nf98ImpGo()">Bring in ${ok.length} file${ok.length === 1 ? '' : 's'}</button>` : '';
    return;
  }
  if(I.step === 'run'){
    const pc = bytes ? Math.round(I.bytesDone / bytes * 100) : 0;
    b.innerHTML = `<div class="nf98-run"><b>Saving ${I.done + I.failed.length} of ${ok.length}</b><span>${nf98Bytes(I.bytesDone)} of ${nf98Bytes(bytes)}</span>
      <div class="bar"><i style="width:${pc}%"></i></div><p>Keep this page open until it finishes. You can keep using your phone.</p>
      ${I.failed.length ? `<p class="bad">${I.failed.length} couldn't be saved so far. You can try them again at the end.</p>` : ''}</div>`;
    ft.innerHTML = ''; return;
  }
  if(I.step === 'done'){
    const fail = I.failed;
    b.innerHTML = `<div class="nf98-done">${fail.length < ok.length ? `<span class="big">${nf98Ic(NF98_I.ok, 28)}</span><b>${I.done} file${I.done === 1 ? '' : 's'} saved</b><p>${I.whoName ? `Find them in Messages → ${nf98E(I.whoName)} → Files.` : 'Find them in Settings → Files & storage.'} They stay in Nifti even after Viber clears them.</p>` : ''}
      ${fail.length ? `<div class="nf98-fails"><b>${fail.length} couldn't be saved</b>${fail.slice(0, 6).map(f => `<div><span>${nf98E(f.name)}</span><em>${nf98E(f.why)}</em></div>`).join('')}${fail.length > 6 ? `<div><span>and ${fail.length - 6} more</span></div>` : ''}</div>` : ''}
      ${NF98I.after && (NF98I.after.archived || 0) > (NF98I.before || 0) ? `<p class="soft">To make room, ${(NF98I.after.archived || 0) - (NF98I.before || 0)} older file${(NF98I.after.archived || 0) - (NF98I.before || 0) === 1 ? '' : 's'} moved to Archived. Nothing was deleted.</p>` : ''}</div>`;
    ft.innerHTML = `${fail.length ? `<button type="button" class="btn btn-outline" onclick="nf98ImpRetry()">Try the ${fail.length} again</button>` : ''}${I.whoName && I.done ? `<button type="button" class="btn btn-outline" onclick="slClose('nf98Imp'); nf98OpenChat('${nf98E(I.who)}')">Open the chat</button>` : ''}<button type="button" class="btn btn-primary" onclick="slClose('nf98Imp')">Done</button>`;
  }
}
function nf98ImpAdd(list){
  const seen = nf98Seen(), have = new Set(NF98I.files.map(nf98Sig));
  [...(list || [])].forEach(f => { if(!f || have.has(nf98Sig(f))) return; have.add(nf98Sig(f));
    NF98I.files.push({file: f, name: f.name || 'File', size: f.size || 0, type: f.type || '', lastModified: f.lastModified || 0, skip: f.size > NF98_MAX ? 'big' : seen.has(nf98Sig(f)) ? 'dup' : ''}); });
  NF98I.step = 'check'; NF98I.check = null; nf98ImpPaint(); nf98ImpCheck();
}
async function nf98ImpCheck(){
  const ok = NF98I.files.filter(f => !f.skip); if(!ok.length){ nf98ImpPaint(); return; }
  const files = ok.map(f => ({bytes: f.size, date: f.lastModified ? new Date(f.lastModified).toISOString() : null}));
  try{
    if(!nf98Real()){ const cap = nf98DemoCap(), fs = nf98DemoRank().map(x => ({bytes: x.bytes, d: x.restored_at || x.file_date, isnew: false, arch: x.archived})).concat(files.map(x => ({bytes: x.bytes, d: x.date || new Date().toISOString(), isnew: true})));
      fs.sort((a, c) => String(c.d).localeCompare(String(a.d))); let run = 0; const r = {cap, move_out: 0, move_out_bytes: 0, move_out_newest: null, new_archived: 0, new_archived_bytes: 0, used_after: 0};
      fs.forEach(x => { run += x.bytes; const over = run > cap; if(!over) r.used_after += x.bytes; if(over && x.isnew){ r.new_archived++; r.new_archived_bytes += x.bytes; } if(over && !x.isnew && !x.arch){ r.move_out++; r.move_out_bytes += x.bytes; if(!r.move_out_newest || x.d > r.move_out_newest) r.move_out_newest = x.d; } });
      NF98I.check = r; }
    else { const { data, error } = await sb.rpc('nf_storage_check', {p_files: files}); if(error) throw error; NF98I.check = data; }
  }catch(e){ NF98I.check = {cap: 0, used_after: 0, move_out: 0, new_archived: 0, err: true}; }
  nf98ImpPaint();
}
function nf98Why(e){ const m = String((e && (e.message || e.error || e.statusCode)) || e || '');
  if(/payload too large|413|exceeded the maximum/i.test(m)) return 'Over 25 MB';
  if(/mime|not supported|invalid.*type/i.test(m)) return "This kind of file can't be saved";
  if(/row-level|security|permission|403|unauthor/i.test(m)) return "You can't save files for this shop";
  if(/fetch|network|failed to fetch|timeout|offline/i.test(m)) return 'No internet. Try again';
  return m ? m.slice(0, 60) : 'Something went wrong'; }
async function nf98ImpGo(){
  const I = NF98I, todo = I.files.filter(f => !f.skip && !f.saved); if(!todo.length || I.running) return;
  I.running = true; I.step = 'run'; I.done = I.files.filter(f => f.saved).length; I.failed = []; I.bytesDone = I.files.filter(f => f.saved).reduce((a, f) => a + f.size, 0);
  try{ I.before = (await nf98Usage(true)).archived || 0; }catch(e){ I.before = 0; }
  nf98ImpPaint();
  const real = nf98Real(), biz = real ? myBusiness.id : 'demo', who = I.who || 'unsorted', sigs = [];
  const one = async (f) => {
    const safe = String(f.name).replace(/[^\w.\-]+/g, '_').slice(-80), path = `${biz}/${String(who).replace(/[^\w\-]+/g, '_').slice(0, 60)}/${Date.now()}-${Math.random().toString(36).slice(2, 7)}-${safe}`;
    for(let t = 0; t < 2; t++){
      try{
        if(!real){ await new Promise(r => setTimeout(r, 60 + Math.min(400, f.size / 400000)));
          nf98Demo().unshift({bucket: 'demo', path: 'demo/i' + Date.now() + Math.random(), name: f.name, kind: 'import', bytes: f.size, party_name: I.whoName || null, party: I.who || null, file_date: f.lastModified ? new Date(f.lastModified).toISOString() : new Date().toISOString(), source: 'viber', restored_at: null, _url: URL.createObjectURL(f.file), mime: f.type}); }
        else { const up = await sb.storage.from('vault').upload(path, f.file, {contentType: f.type || 'application/octet-stream', upsert: false}); if(up.error) throw up.error;
          await sb.rpc('nf_vault_note', {p_bucket: 'vault', p_path: path, p_party: I.who || null, p_party_name: I.whoName || null, p_file_date: f.lastModified ? new Date(f.lastModified).toISOString() : null, p_source: 'viber'}); }
        f.saved = true; I.done++; I.bytesDone += f.size; sigs.push(nf98Sig(f)); nf98ImpPaint(); return;
      }catch(e){ if(t === 1 || /413|too large|mime|security|permission/i.test(String(e && e.message))){ I.failed.push({name: f.name, why: nf98Why(e), f}); nf98ImpPaint(); return; } }
    }
  };
  const q = todo.slice(); await Promise.all([0, 1, 2].map(async () => { while(q.length){ await one(q.shift()); } }));
  nf98SeenAdd(sigs);
  try{ if(real){ const { data } = await sb.rpc('nf_vault_finish'); I.after = data; NF98V.usage = Object.assign(data || {}, {_t: Date.now()}); } else { NF98V.usage = null; I.after = nf98DemoUsage(); } }catch(e){}
  NF98V.vault = null; I.running = false; I.step = 'done'; nf98ImpPaint(); nf98StoreRender();
  try{ const c = getActiveConv && getActiveConv(); if(c && document.querySelector('.nf89-fv') && typeof renderFilesView === 'function') renderFilesView(c); }catch(e){}
}
window.nf98ImpGo = nf98ImpGo;
function nf98ImpRetry(){ NF98I.files.forEach(f => { if(!f.saved && !f.skip) f.retry = true; }); NF98I.failed = []; nf98ImpGo(); }
window.nf98ImpRetry = nf98ImpRetry;
function nf98OpenChat(id){ try{ go('messages'); setTimeout(() => { try{ if(typeof selectConversation === 'function') selectConversation(id); }catch(e){} }, 300); }catch(e){} }

/* ---------- Messages → Files: imported Viber files sit with that chat's files ---------- */
async function nf98VaultLoad(){
  if(!nf98Real()){ NF98V.vault = nf98DemoRank().filter(f => f.source); return NF98V.vault; }
  if(NF98V.vault) return NF98V.vault;
  try{ const { data } = await sb.rpc('nf_vault_files', {p_party: null, p_limit: 500}); NF98V.vault = data || []; }catch(e){ NF98V.vault = []; }
  return NF98V.vault;
}
try{ if(typeof nf89Files === 'function' && !nf89Files._nf98){ const o = nf89Files; nf89Files = function(conv){ const out = o.apply(this, arguments);
  try{ const vs = NF98V.vault || (nf98Real() ? null : (NF98V.vault = nf98DemoRank().filter(f => f.source))); if(vs && conv){ const nm = String(conv.name || '').toLowerCase();
    vs.filter(f => (f.party && String(f.party) === String(conv.id)) || (f.party_name && f.party_name.toLowerCase() === nm)).filter((f, i) => nf98Real() || String(f.path).startsWith('demo/i') || i < 3).forEach(f => out.push({src: 'i', f, m: {}, name: f.name, date: String(f.file_date || '').slice(0, 10), time: '', type: nf89Type(f.name, nf98TypeOf(f.name, f.mime) === 'photo' ? 'photo' : ''), size: nf89Size(f.bytes), from: 'Viber', archived: !!f.archived})); }
    else if(!vs && nf98Real()) nf98VaultLoad().then(() => { try{ const c = getActiveConv(); if(c && document.querySelector('.nf89-fv')) renderFilesView(c); }catch(e){} }); }catch(e){}
  return out.sort((a, b) => String(b.date + b.time).localeCompare(String(a.date + a.time))); }; nf89Files._nf98 = 1; window.nf89Files = nf89Files; } }catch(e){}
async function nf98OpenVault(i){
  const x = (window._nf98fv || [])[i]; if(!x) return; const f = x.f;
  if(f.archived){ return nf98Pop('nf98Ask', 'This file is archived', `<p class="nf98-lead">${nf98E(f.name)} is saved but resting in Archived. Bring it back to open it. Your next-oldest file moves to Archived to make room.</p>`,
    `<button type="button" class="btn btn-primary" onclick="slClose('nf98Ask'); nf98BringFile('${nf98E(f.bucket)}', '${nf98E(f.path)}')">Bring it back</button>`); }
  try{ if(f._url) return window.open(f._url, '_blank', 'noopener');
    if(!nf98Real()) return showToast('In the demo, files you bring in open here. This sample has no real file.', 'info');
    const { data, error } = await sb.storage.from(f.bucket).createSignedUrl(f.path, 3600); if(error) throw error; window.open(data.signedUrl, '_blank', 'noopener');
  }catch(e){ showToast("Couldn't open it: " + (e.message || 'try again'), 'warn'); }
}
window.nf98OpenVault = nf98OpenVault;
async function nf98BringFile(bucket, path){ NF98V.arch = [{bucket, path, name: ((NF98V.vault || []).find(f => f.path === path) || {}).name || 'File'}]; await nf98Bring(0, true); NF98V.vault = null; await nf98VaultLoad(); try{ const c = getActiveConv(); if(c && document.querySelector('.nf89-fv')) renderFilesView(c); }catch(e){} }
window.nf98BringFile = nf98BringFile;
// imported rows open through the vault (archived ones offer Bring back); a button brings in more from Viber
try{ if(typeof nf89FilesHtml === 'function' && !nf89FilesHtml._nf98){ const o2 = nf89FilesHtml; nf89FilesHtml = function(conv){ let h = o2.apply(this, arguments);
  try{ const fs = nf89Files(conv), q = (window._nf89Fq || '').toLowerCase(), list = q ? fs.filter(f => f.name.toLowerCase().includes(q)) : fs, imp = list.filter(x => x.src === 'i'); window._nf98fv = imp;
    if(imp.length){ const box = document.createElement('div'); box.innerHTML = h;
      [...box.querySelectorAll('tbody tr')].forEach((tr, i) => { const x = list[i]; if(!x || x.src !== 'i') return; const td = tr.querySelector('td');
        if(td) td.innerHTML = `<button type="button" class="nm" onclick="nf98OpenVault(${imp.indexOf(x)})">${nf89Ico(x.type)}<span>${nf98E(x.name)}</span>${x.archived ? '<em class="nf98-archtag">Archived</em>' : ''}</button>`; });
      h = box.innerHTML; }
    h = h.replace('<b>All files &amp; attachments', `<button type="button" class="nf98-vb" onclick="nf98Imp('${nf98E(String(conv.id)).replace(/'/g, '')}')">${nf98Ic(NF98_I.viber, 15)}Bring in from Viber</button><b>All files &amp; attachments`);
  }catch(e){}
  return h; }; nf89FilesHtml._nf98 = 1; window.nf89FilesHtml = nf89FilesHtml; } }catch(e){}

/* ---------- Shared from Viber (Android: Share → Nifti) lands in the import popup ---------- */
async function nf98ShareIn(){
  if(!/import-viber|share-target/.test(location.hash + location.search)) return;
  let files = [];
  try{ const c = await caches.open('nifti-share'); const keys = await c.keys();
    for(const k of keys){ const r = await c.match(k); const b = await r.blob(); files.push(new File([b], decodeURIComponent(r.headers.get('x-name') || 'Shared file'), {type: b.type, lastModified: Number(r.headers.get('x-modified')) || Date.now()})); await c.delete(k); } }catch(e){}
  try{ history.replaceState(null, '', location.pathname); }catch(e){}
  const open = () => { try{ if(document.getElementById('view-app') && document.getElementById('view-app').offsetParent !== null){ nf98Imp('', files); return true; } }catch(e){} return false; };
  let n = 0; const t = setInterval(() => { if(open() || ++n > 40) clearInterval(t); }, 500);
}
window.addEventListener('load', () => setTimeout(nf98ShareIn, 800));
