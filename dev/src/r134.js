/* ===== Round 134 =====
   1) Stock Levels: the five summary tiles sit on one row with one-line labels; "Damaged or expired" is now "Bad stock".
   2) Moves: the icon is gone; a larger numbered circle takes its place.
   3) Regression guard (see dev/tests/regression.cjs): the checks that caught every past bug run on each deploy. */

/* ---------- 1. Stock tiles ---------- */
try{ (NF43_PAGES.inventory.rules || []).forEach(r => { if(String(r[0]) === String(/^Bad stock/i)) r[1] = x => ({t: 'Bad stock', tone: 'yel', ic: 'trash', v: x.v}); }); }catch(e){}
try{ (NF43_PAGES.inventory.rules || []).forEach(r => { const k = String(r[0]);
  if(k === String(/^Missing this month/i)) r[1] = x => ({t: 'Missing stock', tone: 'yel', ic: 'search', v: x.v});
  if(k === String(/^Promised to customers/i)) { const f = r[1]; r[1] = x => { const o = f(x); return o ? Object.assign(o, {t: 'Set aside'}) : o; }; } }); }catch(e){}
try{ (NF45_INFO || []).forEach(i => { if(i.page !== 'inventory') return; const s = String(i.re);
  if(/Missing in counts/.test(s)) i.re = /^(Missing in counts|Missing stock)/i; if(/Set aside for orders/.test(s)) i.re = /^(Set aside for orders|Set aside)/i; }); }catch(e){}
try{ (NF45_INFO || []).forEach(i => { if(i.page === 'inventory' && String(i.re) === String(/^Damaged or expired/i)) i.re = /^(Damaged or expired|Bad stock)/i; }); }catch(e){}

/* ---------- 2. Moves: number instead of icon ---------- */
(function(){ if(typeof nf126MoveHtml !== 'function') return; const mh = nf126MoveHtml;
  nf126MoveHtml = function(){ let h = mh.apply(this, arguments); const a = h.indexOf('<div class="nf133-lc">'); if(a < 0) return h;
    const s = h.indexOf('<span class="ic">', a), e = s < 0 ? -1 : h.indexOf('</svg></span>', s); if(s > 0 && e > s) h = h.slice(0, s) + h.slice(e + 13);
    return h; };
  window.nf126MoveHtml = nf126MoveHtml; })();

/* 3. Two old buttons pointed at functions that no longer existed (found by the new regression gate).
      Tapping them threw an error and did nothing. They now work. */
if(typeof window.nf62PreviewCustomer !== 'function'){ window.nf62PreviewCustomer = function(){ try{ showToast('Your customer gets a link they open on their phone. No app or account needed.', 'info'); }catch(e){} }; }
if(typeof window.deleteInvite !== 'function'){ window.deleteInvite = function(el){ const row = el && el.closest && (el.closest('[id^="inviteRow"]') || el.closest('.invite-row') || el.parentElement && el.parentElement.parentElement); if(!row) return; const par = row.parentNode, nx = row.nextSibling; row.remove();
  const back = () => { if(par) par.insertBefore(row, nx && nx.parentNode === par ? nx : null); };
  try{ if(typeof nf119Undo === 'function') nf119Undo('Invite deleted.', back); else showToast('Invite deleted.'); }catch(e){} }; }

/* 4. Old-style windows (from the first versions) ignored Escape and tapping outside, so they could be left covering
      the page (found by the regression gate: "Message all customers" on Messages). One safety net for all of them:
      Escape closes the top one through its own close function; tapping the dark area closes the read-only ones. */
const NF134_OLD = [['announcementComposerModal', 'closeAnnouncementComposer', 1], ['barcodeScannerModal', 'closeBarcodeScanner', 0], ['bulkInviteModal', 'closeBulkInviteModal', 0],
  ['compareSuppliersModal', 'closeCompareSuppliersModal', 1], ['createPoModal', 'closeCreatePOModal', 0], ['docPreviewModal', 'closeDocPreview', 1], ['helpCenterModal', 'closeHelpCenter', 1],
  ['importInvModal', 'closeImportInventoryModal', 0], ['manageWarehousesModal', 'closeManageWarehouses', 0], ['orderDetailModal', 'closeOrderDetailModal', 1], ['photoImportModal', 'closePhotoImportModal', 0],
  ['sendConfirmModal', 'closeSendConfirmModal', 0], ['supplierPreviewModal', 'closeSupplierPreview', 1], ['upgradePromptModal', 'closeUpgradePrompt', 1]];
function nf134Open(id){ const e = document.getElementById(id); if(!e || e.classList.contains('hidden')) return null; const c = getComputedStyle(e); return c.display === 'none' || c.visibility === 'hidden' ? null : e; }
function nf134Shut(id, fn){ try{ const f = window[fn] || (0, eval)('typeof ' + fn + ' === "function" ? ' + fn + ' : null'); if(typeof f === 'function'){ f(); } }catch(e){}
  const e = nf134Open(id); if(e) e.classList.add('hidden'); }
document.addEventListener('keydown', ev => { if(ev.key !== 'Escape') return;
  // let any newer handler act first; then close the old window that is still open, top one only
  (window.NF43P && NF43P.rt || setTimeout)(() => { const open = NF134_OLD.filter(([id]) => nf134Open(id)); if(!open.length) return;
    open.sort((a, b) => (+getComputedStyle(document.getElementById(b[0])).zIndex || 0) - (+getComputedStyle(document.getElementById(a[0])).zIndex || 0));
    nf134Shut(open[0][0], open[0][1]); }, 0); });
document.addEventListener('click', ev => { for(const [id, fn, outside] of NF134_OLD){ if(outside && ev.target && ev.target.id === id && nf134Open(id)){ nf134Shut(id, fn); return; } } });
// The announcement window gets the same red X as every other window, and no emoji in its title.
(function(){ if(typeof renderAnnouncementComposer !== 'function') return; const r = renderAnnouncementComposer;
  renderAnnouncementComposer = function(){ const o = r.apply(this, arguments); const el = document.getElementById('announcementComposerBody'); if(!el) return o;
    const x = [...el.querySelectorAll('.row-action')].find(s => s.textContent.trim() === '✕');
    if(x){ const b = document.createElement('button'); b.type = 'button'; b.className = 'nf134-x'; b.setAttribute('aria-label', 'Close'); b.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>'; b.onclick = () => closeAnnouncementComposer(); x.replaceWith(b); }
    const h = el.querySelector('h2'); if(h) h.textContent = h.textContent.replace(/^\s*📢\s*/, '');
    return o; };
  window.renderAnnouncementComposer = renderAnnouncementComposer; })();
