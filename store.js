/* Nifti online store: the lightweight version buyers get from Facebook, Messenger and Viber links.
   The full Nifti app is ~2MB; this page is a few KB with no libraries, so it opens fast on mobile
   data. It talks to the same database functions (get_store, submit_store_order). Tracking an order
   and signing up open the full app. */
(function(){
  var API = 'https://ctryvcloavfpecbrbzxy.supabase.co/rest/v1/rpc/';
  var KEY = 'sb_publishable_oWW-IMSOeNNFiQDjUnpWdQ_hlezb7wS';
  var STORAGE = 'https://ctryvcloavfpecbrbzxy.supabase.co/storage/v1/object/public/store-photos/';
  var script = document.currentScript;
  var BASE = script ? script.src.replace(/store\.js(\?.*)?$/, '') : (location.origin + '/');
  var slugMatch = location.pathname.match(/\/s\/([a-z0-9-]{3,40})\/?$/);
  var SLUG = window.NIFTI_STORE_SLUG || (slugMatch && slugMatch[1]) || '';
  var root = document.getElementById('store-root') || document.body;
  var S = {d: null, cart: {}, q: '', cat: '', how: 'delivery'};

  function esc(s){ return String(s == null ? '' : s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;'); }
  function peso(n){ return '₱' + Number(n || 0).toLocaleString('en-PH', {minimumFractionDigits: Number(n) % 1 ? 2 : 0, maximumFractionDigits: 2}); }
  function niceDate(d){ var x = new Date(String(d).slice(0,10) + 'T00:00:00'); return isNaN(x) ? esc(d) : x.toLocaleDateString('en-PH', {month:'short', day:'numeric'}); }
  function token(){
    try{
      for(var i = 0; i < localStorage.length; i++){
        var k = localStorage.key(i);
        if(/^sb-.*-auth-token$/.test(k)){ var v = JSON.parse(localStorage.getItem(k)); if(v && v.access_token && v.expires_at * 1000 > Date.now() + 60000) return v.access_token; }
      }
    }catch(e){}
    return null;
  }
  function rpc(fn, body){
    var t = token();
    return fetch(API + fn, {method: 'POST', headers: {'apikey': KEY, 'Authorization': 'Bearer ' + (t || KEY), 'Content-Type': 'application/json'}, body: JSON.stringify(body || {})})
      .then(function(r){ return r.json().then(function(j){ if(!r.ok) throw new Error((j && (j.message || j.hint)) || 'Something went wrong. Please try again.'); return j; }); });
  }
  function src(){
    var q = new URLSearchParams(location.search);
    if(q.get('src')) return q.get('src').slice(0, 20);
    if(q.get('fbclid') || /facebook|messenger/i.test(document.referrer || '')) return 'fb';
    if(/instagram/i.test(document.referrer || '')) return 'ig';
    return '';
  }
  // a shop's "Order link" carries the customer's first name so the form is already filled in
  function nameHint(){ try{ return (new URLSearchParams(location.search).get('n') || '').replace(/[<>"]/g, '').slice(0, 40); }catch(e){ return ''; } }
  function price(it){ return it.promo_price != null ? Number(it.promo_price) : (it.price != null ? Number(it.price) : null); }
  function totals(){
    var c = 0, t = 0, priced = true;
    Object.keys(S.cart).forEach(function(p){
      var it = S.d.items.filter(function(i){ return i.product === p; })[0], q = S.cart[p];
      if(!it || !(q > 0) || soldOut(it)) return; c++; var pr = price(it); if(pr == null) priced = false; else t += pr * q;
    });
    return {count: c, total: t, priced: priced};
  }
  function soldOut(it){ return !!(it && it.sold_out); }
  function hm(t){ var m = String(t || '').match(/^(\d\d):(\d\d)$/); if(!m) return ''; var h = +m[1], mi = m[2]; return (h % 12 || 12) + (mi !== '00' ? ':' + mi : '') + (h < 12 ? ' AM' : ' PM'); }
  function nowManila(){ try{ return new Date().toLocaleTimeString('en-GB', {timeZone: 'Asia/Manila', hour: '2-digit', minute: '2-digit', hour12: false}); }catch(e){ return ''; } }
  function pastCut(){ var c = S.d && S.d.cutoff; return !!(c && nowManila() > c); }
  function cutText(){ var c = S.d && S.d.cutoff; if(!c) return ''; return pastCut() ? 'Past today\'s ' + hm(c) + ' cut-off: new orders go out on the next delivery day' : 'Order by ' + hm(c) + ' today to make the next delivery'; }
  function cats(){ var seen = {}, out = []; (S.d.items || []).forEach(function(i){ var c = i.category; if(c && !seen[c] && (S.d.hidden || []).indexOf(i.product) < 0){ seen[c] = 1; out.push(c); } }); return out.sort(); }
  function save(){ try{ localStorage.setItem('nifti-cart:' + SLUG, JSON.stringify(S.cart)); }catch(e){} }

  function itemsHtml(){
    var d = S.d, q = S.q.toLowerCase(), feat = d.featured || [];
    var hid = d.hidden || [];
    var list = d.items.filter(function(i){ return hid.indexOf(i.product) < 0 && (!S.cat || i.category === S.cat) && (!q || i.product.toLowerCase().indexOf(q) >= 0 || String(i.category || '').toLowerCase().indexOf(q) >= 0); })
      .sort(function(a, b){ return soldOut(a) - soldOut(b) || (feat.indexOf(b.product) >= 0) - (feat.indexOf(a.product) >= 0) || (b.promo_price != null) - (a.promo_price != null) || a.product.localeCompare(b.product); });
    if(!list.length) return '<div class="ns-empty">No products match' + (S.cat ? ' in ' + esc(S.cat) : '') + '.</div>';
    return list.map(function(it){
      var n = S.cart[it.product] || 0, k = esc(JSON.stringify(it.product));
      var p = it.promo_price != null ? '<b class="ns-sale">' + peso(it.promo_price) + '</b> <s>' + peso(it.price) + '</s> <span class="ns-tag">' + (it.promo_until ? 'Sale until ' + niceDate(it.promo_until) : 'Sale') + '</span>'
        : it.price != null ? '<b>' + peso(it.price) + '</b>' : '<span class="ns-dim">Price on request</span>';
      var ph = S.d.photos && S.d.photos[it.product] ? STORAGE + encodeURI(S.d.photos[it.product]) : '';
      var so = soldOut(it);
      return '<div class="ns-item' + (so ? ' ns-so' : '') + '">' + (ph ? '<img class="ns-ph" src="' + esc(ph) + '" alt="" loading="lazy" onerror="this.remove()">' : '') + '<div class="ns-grow"><div class="ns-name">' + (feat.indexOf(it.product) >= 0 ? '⭐ ' : '') + esc(it.product) + (so ? ' <span class="ns-sold">Sold out</span>' : '') + '</div>'
        + '<div class="ns-price">' + p + (it.unit ? ' <span class="ns-dim">/ ' + esc(it.unit) + '</span>' : '') + '</div>'
        + (it.moq > 1 ? '<div class="ns-small">Min. ' + esc(it.moq) + ' ' + esc(it.unit || '') + '</div>' : '') + '</div>'
        + '<div class="ns-qty">' + (so ? '<span class="ns-soldb">Sold out</span>' : n ? '<button onclick=\'NS.step(' + k + ',-1)\'>−</button><input type="number" inputmode="numeric" value="' + n + '" onchange=\'NS.set(' + k + ',this.value)\'><button onclick=\'NS.step(' + k + ',1)\'>+</button>'
          : '<button class="ns-add" onclick=\'NS.step(' + k + ',1)\'>Add</button>') + '</div></div>';
    }).join('');
  }
  function cartBar(){
    var t = totals(), d = S.d, el = document.getElementById('ns-cart');
    if(!el) return;
    el.className = 'ns-cart' + (t.count ? '' : ' ns-hide');
    el.innerHTML = '<div><b>🛒 ' + t.count + ' item' + (t.count === 1 ? '' : 's') + '</b><div class="ns-small">' + (t.priced ? peso(t.total) : 'Price to follow')
      + (d.min_order && t.priced && t.total < d.min_order ? ' · min. ' + peso(d.min_order) : '') + '</div></div><button class="ns-btn" onclick="NS.checkout()">Order now →</button>';
  }
  function render(){
    var d = S.d;
    var pay = {gcash:'GCash', maya:'Maya', grabpay:'GrabPay', shopeepay:'ShopeePay', remittance:'Remittance', check:'Check', bank:'Bank'};
    var chips = [
      d.delivery_areas && '🚚 Delivers to ' + esc(d.delivery_areas), d.delivery_days && '📅 ' + esc(d.delivery_days), d.lead_time && '⏱ ' + esc(d.lead_time),
      d.cutoff && '⏰ ' + esc(cutText()), d.pickup && '🏪 Pickup available' + (d.pickup_where ? ' · ' + esc(d.pickup_where) : ''), d.delivery_fee != null && !(S.co && (S.co.fees || []).length) && '🚚 Delivery fee ' + (Number(d.delivery_fee) ? peso(d.delivery_fee) : 'free'),
      d.min_order && 'Min. order ' + peso(d.min_order),
      (d.pay_methods || []).length && '💳 ' + d.pay_methods.map(function(p){ return esc(pay[p] || p); }).join(', ') + (d.cod ? ', COD' : ''),
      !(d.pay_methods || []).length && d.cod && '💵 Cash on delivery'
    ].filter(Boolean);
    var phoneDigits = d.phone ? String(d.phone).replace(/[^0-9]/g, '').replace(/^63/, '').replace(/^0/, '') : '';
    var initials = (d.name || '?').split(/\s+/).map(function(w){ return w[0]; }).slice(0, 2).join('').toUpperCase();
    root.innerHTML = '<div class="ns-wrap">'
      + '<div class="ns-top"><b class="ns-brand">Nifti</b>' + (d.is_owner ? '<span class="ns-small">👀 This is what buyers see</span>' : '') + '</div>'
      + '<div class="ns-card"><div class="ns-row"><div class="ns-av">' + esc(initials) + '</div><div><h1>' + esc(d.name) + (d.verified ? ' <span title="Verified business" class="ns-ok">✔</span>' : '') + '</h1>'
      + '<div class="ns-dim">' + ([d.category, d.location].filter(Boolean).map(esc).join(' · ') || (d.type === 'buyer' ? 'Local store' : 'Wholesale supplier')) + (d.orders_band ? ' · ' + d.orders_band + ' orders lately' : '') + '</div></div></div>'
      + (d.headline ? '<div class="ns-head">' + esc(d.headline) + '</div>' : '') + (d.about ? '<div class="ns-about">' + esc(d.about) + '</div>' : '')
      + (chips.length ? '<div class="ns-chips">' + chips.map(function(c){ return '<span>' + c + '</span>'; }).join('') + '</div>' : '')
      + '<div class="ns-row ns-gap">' + (d.phone ? '<a class="ns-btn2" href="tel:' + esc(String(d.phone).replace(/[^0-9+]/g, '')) + '">📞 Call</a><a class="ns-btn2" href="viber://chat?number=%2B63' + esc(phoneDigits) + '">💬 Viber</a>' : '')
      + '<button class="ns-btn2" onclick="NS.ask()">💬 Ask a question</button><button class="ns-btn2" onclick="NS.share()">↗ Share</button></div></div>'
      + (S.reorder ? '<div class="ns-card ns-green"><b>🔁 Your usual order is ready</b><div class="ns-about">We added what you ordered last time. Change anything, then tap Order now.</div></div>' : '')
      + (d.price_mode === 'signup' && !d.show_prices ? '<div class="ns-card ns-green"><b>Wholesale prices are for registered buyers</b><div class="ns-about">Sign up free in 1 minute to see prices. You can also order now and they\'ll send you the price.</div><button class="ns-btn" onclick="NS.signup()">See prices, sign up free →</button></div>' : '')
      + (d.price_mode === 'hidden' ? '<div class="ns-card ns-about">Pick what you need and send your order. ' + esc(d.name) + ' replies with the price before confirming.</div>' : '')
      + '<div class="ns-card"><input class="ns-search" type="search" placeholder="🔍 Search ' + d.items.length + ' products" value="' + esc(S.q) + '" oninput="NS.search(this.value)">' + NS.catsHtml() + '<div id="ns-items">' + itemsHtml() + '</div></div>'
      + NS.foot()
      + '<div id="ns-cart"></div></div>';
    cartBar();
  }
  function refreshItems(){ var y = window.scrollY; document.getElementById('ns-items').innerHTML = itemsHtml(); cartBar(); window.scrollTo(0, y); }

  window.NS = {
    search: function(v){ S.q = v; document.getElementById('ns-items').innerHTML = itemsHtml(); },
    catsHtml: function(){ var cs = cats(); if(!cs.length) return '';
      return '<div class="ns-cats" id="ns-cats">' + [''].concat(cs).map(function(c){ return '<button type="button" class="' + (S.cat === c ? 'on' : '') + '" onclick=\'NS.cat(' + esc(JSON.stringify(c)) + ')\'>' + (c ? esc(c) : 'All') + '</button>'; }).join('') + '</div>'; },
    cat: function(c){ S.cat = c; var b = document.getElementById('ns-cats'); if(b) b.outerHTML = NS.catsHtml(); document.getElementById('ns-items').innerHTML = itemsHtml(); },
    how: function(h){ S.how = h; var addr = document.getElementById('ns-addrw'); if(addr) addr.style.display = h === 'pickup' ? 'none' : '';
      document.querySelectorAll('.ns-how label').forEach(function(l){ l.classList.toggle('on', l.getAttribute('data-h') === h); });
      var pi = document.getElementById('ns-paywrap'); if(pi){ var sv = {}; try{ sv = JSON.parse(localStorage.getItem('nifti-store-buyer') || '{}') || {}; }catch(e){} pi.innerHTML = NS.payHtml(sv); }
      NS.sums(); },
    howHtml: function(){ var d = S.d; if(!d.pickup) return '';
      var flat = d.delivery_fee != null && !(S.co && (S.co.fees || []).length);
      return '<label>How do you want it?</label><div class="ns-how">'
        + '<label data-h="delivery" class="' + (S.how !== 'pickup' ? 'on' : '') + '"><input type="radio" name="ns-how" value="delivery"' + (S.how !== 'pickup' ? ' checked' : '') + ' onchange="NS.how(\'delivery\')"><span><b>Deliver to me</b><small>' + (flat ? (Number(d.delivery_fee) ? peso(d.delivery_fee) + ' delivery fee' : 'Free delivery') : (S.co && (S.co.fees || []).length ? 'Fee depends on your area' : 'They\'ll tell you the fee')) + '</small></span></label>'
        + '<label data-h="pickup" class="' + (S.how === 'pickup' ? 'on' : '') + '"><input type="radio" name="ns-how" value="pickup"' + (S.how === 'pickup' ? ' checked' : '') + ' onchange="NS.how(\'pickup\')"><span><b>I\'ll pick it up</b><small>Free' + (d.pickup_where ? ' · ' + esc(d.pickup_where) : '') + '</small></span></label></div>'; },
    step: function(p, dir){
      var it = S.d.items.filter(function(i){ return i.product === p; })[0]; if(!it) return;
      var moq = Math.max(1, Number(it.moq) || 1), cur = S.cart[p] || 0;
      NS.set(p, dir > 0 ? (cur === 0 ? moq : cur + 1) : (cur - 1 < moq ? 0 : cur - 1));
    },
    set: function(p, v){ var n = Math.max(0, Math.min(1000000, Math.round(Number(v) || 0))); if(n) S.cart[p] = n; else delete S.cart[p]; save(); refreshItems(); },
    share: function(){
      var url = BASE + 's/' + SLUG + '/';
      if(navigator.share){ navigator.share({title: S.d.name, text: 'Order from ' + S.d.name + ' online:', url: url}).catch(function(){}); return; }
      try{ navigator.clipboard.writeText(url); alert('Link copied.'); }catch(e){ prompt('Copy this link:', url); }
    },
    ask: function(){
      var saved = {}; try{ saved = JSON.parse(localStorage.getItem('nifti-store-buyer') || '{}') || {}; }catch(e){}
      var m = document.createElement('div'); m.className = 'ns-modal'; m.id = 'ns-modal';
      m.onclick = function(e){ if(e.target === m) m.remove(); };
      m.innerHTML = '<div class="ns-sheet"><h2>Ask ' + esc(S.d.name) + '</h2><div class="ns-small">Price, stock, delivery, anything. They reply by call or Viber.</div>'
        + '<label>Your name</label><input id="ns-qname" maxlength="80" autocomplete="name" value="' + esc(saved.name || '') + '">'
        + '<label>Mobile number</label><input id="ns-qphone" type="tel" inputmode="tel" maxlength="20" placeholder="0917 123 4567" value="' + esc(saved.phone || '') + '">'
        + '<label>Your question</label><input id="ns-qmsg" maxlength="600" placeholder="e.g. Magkano po 100 bags? Pwede i-deliver sa Malabon?">'
        + '<div id="ns-err" class="ns-err"></div><button class="ns-btn ns-big" id="ns-qsend" onclick="NS.sendAsk()">Send question</button></div>';
      document.body.appendChild(m);
    },
    sendAsk: function(){
      function v(id){ var e = document.getElementById(id); return e ? e.value.trim() : ''; }
      var err = document.getElementById('ns-err'), btn = document.getElementById('ns-qsend');
      if(v('ns-qname').length < 2){ err.textContent = 'Please enter your name.'; return; }
      if(v('ns-qphone').replace(/\D/g, '').length < 10){ err.textContent = 'Please enter your mobile number so they can reply.'; return; }
      if(v('ns-qmsg').length < 3){ err.textContent = 'What would you like to ask?'; return; }
      btn.disabled = true; btn.textContent = 'Sending…';
      rpc('submit_store_inquiry', {p_slug: SLUG, p_name: v('ns-qname'), p_phone: v('ns-qphone'), p_message: v('ns-qmsg'), p_src: src() || null}).then(function(){
        try{ var sv = JSON.parse(localStorage.getItem('nifti-store-buyer') || '{}') || {}; sv.name = v('ns-qname'); sv.phone = v('ns-qphone'); localStorage.setItem('nifti-store-buyer', JSON.stringify(sv)); }catch(e){}
        document.querySelector('#ns-modal .ns-sheet').innerHTML = '<div class="ns-center"><div style="font-size:42px">✅</div><h2>Sent to ' + esc(S.d.name) + '</h2><div class="ns-about">They\'ll call or message you soon.</div><button class="ns-btn ns-big" onclick="document.getElementById(\'ns-modal\').remove()">Back to the store</button></div>';
      }).catch(function(e){ btn.disabled = false; btn.textContent = 'Send question'; err.textContent = e.message; });
    },
    signup: function(){ try{ sessionStorage.setItem('nifti-return', '#s/' + SLUG); }catch(e){} location.href = BASE + '#signup'; },
    checkout: function(){
      var d = S.d, t = totals(); if(!t.count) return; if(!d.pickup) S.how = 'delivery';
      if(t.priced && d.min_order && t.total < d.min_order && d.price_mode === 'public'){ alert('The minimum order is ' + peso(d.min_order) + '.'); return; }
      var saved = {}; try{ saved = JSON.parse(localStorage.getItem('nifti-store-buyer') || '{}') || {}; }catch(e){}
      var signed = !!token();
      Object.keys(S.cart).forEach(function(p){ var it = d.items.filter(function(i){ return i.product === p; })[0]; if(!it || soldOut(it)) delete S.cart[p]; }); save();
      var lines = Object.keys(S.cart).map(function(p){ var it = d.items.filter(function(i){ return i.product === p; })[0], pr = it ? price(it) : null, q = S.cart[p];
        return '<div class="ns-line"><span>' + esc(q) + ' × ' + esc(p) + '</span><span>' + (pr != null ? peso(pr * q) : '—') + '</span></div>'; }).join('');
      var m = document.createElement('div'); m.className = 'ns-modal'; m.id = 'ns-modal';
      m.onclick = function(e){ if(e.target === m) m.remove(); };
      m.innerHTML = '<div class="ns-sheet"><h2>Your order with ' + esc(d.name) + '</h2>' + lines
        + '<div id="ns-sums">' + NS.sumsHtml() + '</div>'
        + (signed ? '<div class="ns-note">Ordering as your Nifti account. You\'ll see it in your Orders.</div>'
          : '<label>Your name</label><input id="ns-name" maxlength="80" autocomplete="name" value="' + esc(saved.name || nameHint()) + '">'
          + '<label>Business name (optional)</label><input id="ns-biz" maxlength="120" autocomplete="organization" value="' + esc(saved.biz || '') + '">'
          + '<label>Mobile number</label><input id="ns-phone" type="tel" inputmode="tel" maxlength="20" placeholder="0917 123 4567" autocomplete="tel" value="' + esc(saved.phone || '') + '">')
        + NS.howHtml()
        + '<div id="ns-addrw"' + (S.how === 'pickup' ? ' style="display:none"' : '') + '><label>Deliver to</label><input id="ns-addr" maxlength="300" placeholder="Street, barangay, city" autocomplete="street-address" value="' + esc(saved.addr || '') + '">'
        + NS.areaHtml(saved) + '</div><div id="ns-paywrap">' + NS.payHtml(saved) + '</div>'
        + (d.cutoff ? '<div class="ns-note' + (pastCut() ? ' ns-warn' : '') + '">⏰ ' + esc(cutText()) + '.</div>' : '')
        + '<label>Needed by (optional)</label><input id="ns-date" type="date">'
        + '<label>Your PO number (optional)</label><input id="ns-ref" maxlength="60" placeholder="e.g. PO-1234">'
        + '<label>Note (optional)</label><input id="ns-note" maxlength="500" placeholder="e.g. Please deliver before 10am">'
        + '<input id="ns-hp" tabindex="-1" autocomplete="off" style="position:absolute;left:-9999px" aria-hidden="true">'
        + '<div id="ns-err" class="ns-err"></div><button class="ns-btn ns-big" id="ns-send" onclick="NS.submit()">Send order →</button>'
        + '<div class="ns-small ns-center">No payment now. ' + esc(d.name) + ' confirms your order first, then you pay them directly.</div></div>';
      document.body.appendChild(m);
    },
    // delivery fee by barangay or city, set by the store
    fee: function(){ var co = S.co, sel = document.getElementById('ns-area'), t = totals(), d = S.d; if(S.how === 'pickup') return 0;
      if(!sel && d.delivery_fee != null){ var ff = Number(d.delivery_fee) || 0; return co && co.free_over && t.priced && t.total >= Number(co.free_over) ? 0 : ff; }
      if(!co || !sel) return null; var v = sel.value; if(!v) return null;
      if(co.free_over && t.priced && t.total >= Number(co.free_over)) return 0;
      if(v === '__other') return co.other === 'fee' && co.other_fee != null ? Number(co.other_fee) : null;
      var f = (co.fees || []).filter(function(x){ return x.area === v; })[0]; return f ? Number(f.fee) || 0 : null; },
    areaHtml: function(saved){ var co = S.co; if(!co || !(co.fees || []).length) return '';
      return '<label>Your barangay or city</label><select id="ns-area" onchange="NS.sums()"><option value="">Pick one…</option>' + co.fees.map(function(f){ return '<option value="' + esc(f.area) + '"' + (saved.area === f.area ? ' selected' : '') + '>' + esc(f.area) + ' · ' + (Number(f.fee) ? peso(f.fee) : 'free') + '</option>'; }).join('')
        + (co.other !== 'no' ? '<option value="__other"' + (saved.area === '__other' ? ' selected' : '') + '>Somewhere else' + (co.other === 'fee' && co.other_fee != null ? ' · ' + peso(co.other_fee) : ' · they\'ll tell you the fee') + '</option>' : '') + '</select>'
        + (co.free_over ? '<div class="ns-small">Free delivery for orders of ' + peso(co.free_over) + ' and up.</div>' : ''); },
    pays: function(){ var co = S.co, d = S.d, out = []; var m = co ? (co.methods || {}) : null; var pk = S.how === 'pickup';
      if(m){ if(pk) out.push(['cop', 'Cash on pickup']); else if(m.cod) out.push(['cod', 'Cash on delivery']); if(m.gcash) out.push(['gcash', 'GCash']); if(m.maya) out.push(['maya', 'Maya']); if(m.bank) out.push(['bank', 'Bank transfer' + (co.bank && co.bank.bank ? ' (' + co.bank.bank + ')' : '')]); }
      else { if(pk) out.push(['cop', 'Cash on pickup']); else if(d.cod) out.push(['cod', 'Cash on delivery']); (d.pay_methods || []).forEach(function(p){ var n = {gcash: 'GCash', maya: 'Maya', bank: 'Bank transfer', grabpay: 'GrabPay', shopeepay: 'ShopeePay'}[p]; if(n) out.push([p, n]); }); }
      return out; },
    payHtml: function(saved){ var ps = NS.pays(); if(!ps.length) return '';
      var hasSaved = ps.some(function(p){ return p[0] === saved.pay; });
      return '<label>How will you pay?</label><div class="ns-pays">' + ps.map(function(p, i){ return '<label class="ns-pay"><input type="radio" name="ns-pay" value="' + p[0] + '"' + ((hasSaved ? saved.pay === p[0] : i === 0) ? ' checked' : '') + ' onchange="NS.payInfo()"><span>' + esc(p[1]) + '</span></label>'; }).join('') + '</div><div id="ns-payinfo">' + NS.payInfoHtml(hasSaved ? saved.pay : ps[0][0]) + '</div>'; },
    payInfoHtml: function(k){ var co = S.co || {}, a = co[k] || {};
      if(k === 'cod') return '<div class="ns-small">Pay the driver when your order arrives.</div>';
      if(k === 'cop') return '<div class="ns-small">Pay at the store when you pick it up.</div>';
      var det = a.number ? '<div class="ns-payd"><b>' + esc(a.number) + '</b>' + (a.name ? ' · ' + esc(a.name) : '') + (k === 'bank' && a.bank ? ' · ' + esc(a.bank) : '') + (a.qr ? '<img src="' + a.qr + '" alt="QR to pay">' : '') + '</div>' : '<div class="ns-small">' + esc(S.d.name) + ' sends you their details when they confirm.</div>';
      return det + '<label>Paid already? Reference number (optional)</label><input id="ns-payref" maxlength="40" inputmode="numeric" placeholder="e.g. 1009 876 543 210">'; },
    payInfo: function(){ var r = document.querySelector('input[name="ns-pay"]:checked'), b = document.getElementById('ns-payinfo'); if(r && b) b.innerHTML = NS.payInfoHtml(r.value); },
    sumsHtml: function(){ var t = totals(), f = NS.fee(), area = document.getElementById('ns-area');
      var rows = '', flat = !area && (S.how === 'pickup' || S.d.delivery_fee != null);
      if(flat){ rows += '<div class="ns-line"><span>Items</span><span>' + (t.priced ? peso(t.total) : 'Price to follow') + '</span></div><div class="ns-line"><span>' + (S.how === 'pickup' ? 'Pickup' : 'Delivery') + '</span><span>' + (f ? peso(f) : 'Free') + '</span></div>'; }
      if(S.how !== 'pickup' && area && area.value){ rows += '<div class="ns-line"><span>Items</span><span>' + (t.priced ? peso(t.total) : 'Price to follow') + '</span></div><div class="ns-line"><span>Delivery</span><span>' + (f == null ? 'They\'ll tell you' : f === 0 ? 'Free' : peso(f)) + '</span></div>'; }
      return rows + '<div class="ns-line ns-total"><span>Total</span><span>' + (t.priced ? peso(t.total + (f || 0)) + (S.how !== 'pickup' && area && area.value && f == null ? ' + delivery' : '') : 'Price to follow') + '</span></div>'; },
    afterPay: function(r, pay, fee, ref){ if(pay === 'cop') return '<div class="ns-note">Pay ' + (r.prices_known ? peso(Number(r.total || 0) + (fee || 0)) + ' ' : '') + 'when you pick it up.</div>';
      if(!pay || pay === 'cod'){ return pay === 'cod' ? '<div class="ns-note">Pay the driver ' + (r.prices_known ? peso(Number(r.total || 0) + (fee || 0)) : '') + ' when it arrives.</div>' : ''; }
      var a = (S.co || {})[pay] || {}, amt = r.prices_known ? peso(Number(r.total || 0) + (fee || 0)) : 'the total';
      var phoneDigits = S.d.phone ? String(S.d.phone).replace(/[^0-9]/g, '').replace(/^63/, '').replace(/^0/, '') : '';
      return '<div class="ns-card ns-green" style="text-align:left"><b>' + (ref ? 'Thanks! They\'ll check your payment.' : 'Pay ' + esc(amt) + ' by ' + esc(pay === 'gcash' ? 'GCash' : pay === 'maya' ? 'Maya' : 'bank transfer')) + '</b>'
        + (a.number && !ref ? '<div class="ns-payd"><b>' + esc(a.number) + '</b>' + (a.name ? ' · ' + esc(a.name) : '') + (a.bank ? ' · ' + esc(a.bank) : '') + (a.qr ? '<img src="' + a.qr + '" alt="QR to pay">' : '') + '</div>' : '')
        + (!ref ? '<div class="ns-small">After paying, send your screenshot so they can confirm faster.</div>' + (phoneDigits ? '<a class="ns-btn2 ns-big" href="viber://chat?number=%2B63' + phoneDigits + '">Send screenshot on Viber</a>' : '') : '') + '</div>'; },
    confirmHtml: function(r, who, fee, pk){ var d = S.d, tot = r.prices_known ? peso(Number(r.total || 0) + (fee || 0)) : 'price to follow';
      var tpl = r.confirm_msg || d.confirm_msg || 'Salamat po, {name}! We got your order {order} ({total}). We\'ll message you to confirm it soon.';
      var msg = tpl.replace(/\{name\}/g, who.name || 'po').replace(/\{order\}/g, r.po_number || '').replace(/\{total\}/g, tot);
      return '<div class="ns-card ns-green ns-conf"><div class="ns-small">Message from ' + esc(d.name) + '</div><div class="ns-cmsg">' + esc(msg) + '</div>'
        + (pk ? '<div class="ns-line"><span>Pick up at</span><b>' + esc(r.pickup_where || d.pickup_where || 'the store') + '</b></div>' : '')
        + (r.after_cutoff ? '<div class="ns-line"><span>Ordered after the ' + esc(hm(d.cutoff)) + ' cut-off</span><b>Goes out next delivery day</b></div>' : '') + '</div>'; },
    sums: function(){ var b = document.getElementById('ns-sums'); if(b) b.innerHTML = NS.sumsHtml(); },
    submit: function(){
      var d = S.d, err = document.getElementById('ns-err'), btn = document.getElementById('ns-send');
      function v(id){ var e = document.getElementById(id); return e ? e.value.trim() : ''; }
      if(v('ns-hp')) return;
      var who = {name: v('ns-name'), biz: v('ns-biz'), phone: v('ns-phone'), addr: v('ns-addr')};
      if(document.getElementById('ns-name') && who.name.length < 2){ err.textContent = 'Please enter your name.'; return; }
      if(document.getElementById('ns-phone') && who.phone.replace(/\D/g, '').length < 10){ err.textContent = 'Please enter your mobile number so they can reach you.'; return; }
      var pk = S.how === 'pickup';
      if(!pk && who.addr.length < 4){ err.textContent = 'Where should they deliver?'; return; }
      var areaSel = pk ? null : document.getElementById('ns-area'), area = areaSel ? areaSel.value : '';
      if(areaSel && !area){ err.textContent = 'Pick your barangay or city so they know the delivery fee.'; return; }
      var payR = document.querySelector('input[name="ns-pay"]:checked'), pay = payR ? payR.value : '', payRef = v('ns-payref').replace(/[^A-Za-z0-9 -]/g, '').slice(0, 40), fee = NS.fee();
      var payName = pay ? (NS.pays().filter(function(p){ return p[0] === pay; })[0] || [pay, pay])[1] : '';
      var areaName = pk ? 'Pickup' : area === '__other' ? 'Other area' : area ? area : (S.d.delivery_fee != null ? 'Delivery' : '');
      var tagLine = (payName ? '[Pay: ' + payName + (payRef ? ' · ref ' + payRef : '') + '] ' : '') + (area ? '[Delivery: ' + areaName + (fee != null ? ' ₱' + fee : '') + '] ' : '');
      who.area = area; who.pay = pay; if(pk) who.addr = v('ns-addr') || (function(){ try{ return (JSON.parse(localStorage.getItem('nifti-store-buyer') || '{}') || {}).addr || ''; }catch(e){ return ''; } })();
      try{ localStorage.setItem('nifti-store-buyer', JSON.stringify(who)); }catch(e){}
      btn.disabled = true; btn.textContent = 'Sending…';
      var base = {p_slug: SLUG, p_name: who.name || null, p_business: who.biz || null, p_phone: who.phone || null, p_address: pk ? 'Pick up at the store' : who.addr,
        p_items: Object.keys(S.cart).map(function(p){ return {product: p, qty: S.cart[p]}; }), p_src: src() || null, p_needed_by: v('ns-date') || null, p_ref: v('ns-ref') || null};
      var call = (S.v2 || pk || areaName === 'Delivery') ? rpc('submit_store_order_v2', Object.assign({}, base, {p_note: v('ns-note') || null, p_area: areaName || null, p_pay: payName || null, p_pay_ref: payRef || null}))
        : rpc('submit_store_order', Object.assign({}, base, {p_note: (tagLine + v('ns-note')).trim().slice(0, 500) || null}));
      call
      .then(function(r){
        if(S.v2 && r && Object.prototype.hasOwnProperty.call(r, 'delivery_fee')) fee = r.delivery_fee == null ? null : Number(r.delivery_fee);
        S.cart = {}; save(); document.getElementById('ns-modal').remove();
        root.innerHTML = '<div class="ns-wrap"><div class="ns-card ns-center"><div style="font-size:46px">✅</div><h1>Order sent to ' + esc(d.name) + '</h1>'
          + '<div class="ns-about">' + esc(r.po_number) + (r.prices_known ? ' · ' + peso(Number(r.total || 0) + (fee || 0)) + (fee ? ' with delivery' : '') : '') + '. They\'ll confirm it soon' + (d.phone ? ', or call them at ' + esc(d.phone) : '') + '.</div>'
          + NS.confirmHtml(r, who, fee, pk)
          + NS.afterPay(r, pay, fee, payRef)
          + '<a class="ns-btn ns-big" href="' + BASE + '#o/' + encodeURIComponent(r.token) + '">Track your order →</a><div class="ns-small">Save this link or screenshot this page. It shows every update.</div></div>'
          + (r.claim_code ? '<div class="ns-card ns-green"><b>Reorder in one tap next time</b><div class="ns-about">Create a free Nifti account. This order and your details will already be there.</div><a class="ns-btn2 ns-big" href="' + BASE + '#join/' + encodeURIComponent(r.claim_code) + '/b">Create free account →</a></div>' : '')
          + NS.foot(!!r.claim_code)
          + '</div>';
        window.scrollTo(0, 0);
      }).catch(function(e){ btn.disabled = false; btn.textContent = 'Send order →'; err.textContent = e.message; });
    }
  };

  NS.foot = function(noCta){
    var home = BASE + '?src=store&shop=' + encodeURIComponent(SLUG);
    return '<div class="ns-pf">' + (noCta ? '' : '<div class="ns-pfc"><div><b>Run a shop too?</b><span>Track your own utang free. Reminders go out for you.</span></div><a class="ns-btn" href="' + home + '#signup">Start free</a></div>')
      + '<a class="ns-pfby" href="' + home + '">Sent with <b>Nifti</b> · Get yours free</a></div>';
  };
  var css = document.createElement('style');
  css.textContent = 'body{margin:0;background:#F4F7F5;color:#1B1D21;font-family:system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;font-size:16px}'
    + '.ns-wrap{max-width:640px;margin:0 auto;padding:12px 12px 110px}.ns-top{display:flex;justify-content:space-between;align-items:center;padding:4px 4px 10px}.ns-brand{color:#1B6B40;font-size:20px}'
    + '.ns-card{background:#fff;border:1px solid #E1E7E3;border-radius:14px;padding:16px;margin-bottom:12px}.ns-green{background:#E6F2EA;border-color:#1B6B40}.ns-row{display:flex;align-items:center;gap:12px}.ns-gap{gap:8px;margin-top:12px;flex-wrap:wrap}'
    + '.ns-av{width:54px;height:54px;flex:0 0 54px;border-radius:14px;background:#1B6B40;color:#fff;font-weight:800;font-size:21px;display:flex;align-items:center;justify-content:center}'
    + 'h1{font-size:21px;margin:0;line-height:1.25}h2{font-size:19px;margin:0 0 8px}.ns-ok{color:#1B6B40}.ns-dim{opacity:.72;font-size:14px}.ns-small{font-size:12.5px;opacity:.7;margin-top:4px}.ns-center{text-align:center}'
    + '.ns-head{font-weight:700;margin-top:10px}.ns-about{font-size:14.5px;opacity:.85;margin:4px 0 8px;white-space:pre-line}.ns-chips{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}.ns-chips span{font-size:13px;background:#F4F7F5;border:1px solid #E1E7E3;border-radius:999px;padding:4px 10px}'
    + '.ns-btn,.ns-btn2{display:inline-block;border-radius:10px;padding:10px 16px;font-size:15px;font-weight:700;text-decoration:none;cursor:pointer;border:1.5px solid #1B6B40;font-family:inherit}.ns-btn{background:#1B6B40;color:#fff}.ns-btn2{background:#fff;color:#1B1D21;border-color:#D5DDD8}.ns-big{display:block;width:100%;box-sizing:border-box;text-align:center;margin:12px 0 6px;padding:13px}'
    + '.ns-search{width:100%;box-sizing:border-box;padding:11px 12px;border:1px solid #D5DDD8;border-radius:10px;font-size:16px;margin-bottom:6px}.ns-item{display:flex;align-items:center;gap:10px;padding:11px 0;border-bottom:1px solid #EEF2EF}.ns-ph{width:64px;height:64px;flex:none;border-radius:10px;object-fit:cover;background:#F4F7F5;border:1px solid #E3EAE6}.ns-grow{flex:1;min-width:0}.ns-name{font-weight:700}.ns-price{font-size:14px}.ns-sale{color:#C0392B}.ns-price s{opacity:.55}.ns-tag{font-size:11.5px;font-weight:800;color:#C0392B;background:#FBE6E3;border-radius:6px;padding:1px 6px}'
    + '.ns-qty{display:flex;align-items:center;gap:4px}.ns-qty button{min-width:38px;height:38px;border-radius:10px;border:1px solid #D5DDD8;background:#fff;font-size:19px;font-weight:800;cursor:pointer}.ns-qty input{width:58px;height:38px;text-align:center;border:1px solid #D5DDD8;border-radius:10px;font-size:16px;box-sizing:border-box}.ns-qty .ns-add{padding:0 16px;background:#1B6B40;color:#fff;border-color:#1B6B40;font-size:15px}'
    + '.ns-empty{padding:16px;text-align:center;opacity:.7}.ns-pf{display:grid;gap:12px;justify-items:center;margin:16px 0 90px}.ns-pfc{width:100%;box-sizing:border-box;display:flex;flex-wrap:wrap;gap:12px;align-items:center;justify-content:space-between;padding:14px 16px;border-radius:14px;background:#EAF6EE;border:1px solid #CBE6D4}.ns-pfc b{display:block;font-size:16px;color:#0B0F14}.ns-pfc span{display:block;font-size:14px;color:#0B0F14;margin-top:2px}.ns-pfby{font-size:14px;color:#0B0F14;text-decoration:none}.ns-pfby b{color:#1B6B40}'
    + '.ns-cart{position:fixed;left:0;right:0;bottom:0;background:#fff;border-top:1px solid #E1E7E3;box-shadow:0 -4px 16px rgba(0,0,0,.08);padding:12px 16px calc(12px + env(safe-area-inset-bottom));display:flex;justify-content:space-between;align-items:center;gap:10px}.ns-hide{display:none}'
    + '.ns-modal{position:fixed;inset:0;background:rgba(20,20,20,.45);z-index:10;display:flex;align-items:flex-end;justify-content:center}.ns-sheet{background:#fff;border-radius:16px 16px 0 0;padding:18px 16px 24px;width:100%;max-width:560px;max-height:92vh;overflow-y:auto;box-sizing:border-box}'
    + '.ns-sheet label{display:block;font-size:13.5px;font-weight:700;margin:10px 0 4px}.ns-sheet input{width:100%;box-sizing:border-box;padding:11px 12px;border:1px solid #D5DDD8;border-radius:10px;font-size:16px;font-family:inherit}'
    + '.ns-line{display:flex;justify-content:space-between;gap:8px;font-size:14.5px;padding:3px 0}.ns-total{font-weight:800;border-top:1px solid #E1E7E3;margin-top:6px;padding-top:6px}.ns-note{background:#E6F2EA;border-radius:10px;padding:10px;font-size:14px;margin-top:8px}.ns-err{color:#C0392B;font-weight:600;font-size:14px;margin-top:8px}';
  css.textContent += '.ns-sheet select{width:100%;box-sizing:border-box;padding:11px 12px;border:1px solid #D5DDD8;border-radius:10px;font-size:16px;font-family:inherit;background:#fff}'
    + '.ns-pays{display:grid;gap:6px}.ns-pay{display:flex!important;align-items:center;gap:10px;border:1px solid #D5DDD8;border-radius:10px;padding:10px 12px;margin:0!important;font-weight:600!important;cursor:pointer}.ns-pay input{width:20px!important;height:20px}'
    + '.ns-payd{background:#F4F7F5;border:1px solid #E1E7E3;border-radius:10px;padding:10px 12px;margin:8px 0;font-size:15px}.ns-payd img{display:block;width:180px;max-width:100%;margin-top:8px;border-radius:8px;background:#fff}';
  css.textContent += '.ns-cats{display:flex;gap:6px;overflow-x:auto;padding:4px 0 8px;scrollbar-width:none}.ns-cats button{flex:none;border:1.5px solid #D5DDD8;background:#fff;border-radius:999px;padding:7px 14px;font:inherit;font-size:14px;font-weight:700;cursor:pointer;color:#1B1D21}.ns-cats button.on{background:#E6F2EA;border-color:#1B6B40}'
    + '.ns-so .ns-name,.ns-so .ns-price{opacity:.6}.ns-sold{font-size:11.5px;font-weight:800;background:#FEE2E2;color:#1B1D21;border-radius:6px;padding:1px 6px;vertical-align:middle}.ns-soldb{font-size:13px;font-weight:800;padding:8px 12px;border-radius:10px;background:#FEE2E2;color:#1B1D21}'
    + '.ns-how{display:grid;grid-template-columns:1fr 1fr;gap:8px}.ns-how label{display:flex!important;gap:10px;align-items:flex-start;border:1.5px solid #D5DDD8;border-radius:12px;padding:12px;margin:0!important;cursor:pointer}.ns-how label.on{border-color:#1B6B40;background:#E6F2EA}.ns-how input{width:20px!important;height:20px;margin:2px 0 0}.ns-how span{display:grid;gap:2px}.ns-how b{font-size:15px}.ns-how small{font-size:13px;font-weight:600}'
    + '.ns-warn{background:#FFF7DB}.ns-conf{text-align:left}.ns-cmsg{font-size:16px;font-weight:600;margin:6px 0 8px;white-space:pre-line}';
  document.head.appendChild(css);

  if(!SLUG){ root.innerHTML = '<div class="ns-wrap"><div class="ns-card">This store link looks incomplete.</div></div>'; return; }
  try{ S.cart = JSON.parse(localStorage.getItem('nifti-cart:' + SLUG) || '{}') || {}; }catch(e){}
  root.innerHTML = '<div class="ns-wrap"><div class="ns-card">Loading the store…</div></div>';
  rpc('get_store', {p_slug: SLUG, p_src: src() || null}).then(function(d){
    if(!d){ root.innerHTML = '<div class="ns-wrap"><div class="ns-card ns-center"><div style="font-size:40px">🏪</div><h1>This store isn\'t open right now</h1><p class="ns-about">The link may be wrong, or the store is closed for now. Message the seller directly.</p></div></div>'; return; }
    S.d = d; document.title = d.name + ' · Order online';
    S.co = d.checkout || null;
    rpc('get_store_checkout', {p_slug: SLUG}).then(function(c){ if(c && typeof c === 'object'){ S.co = c; S.v2 = true; } }).catch(function(){});
    Object.keys(S.cart).forEach(function(p){ if(!d.items.some(function(i){ return i.product === p; })) delete S.cart[p]; });
    var re = new URLSearchParams(location.search).get('re');
    if(!re) return render();
    // a reorder link from the seller: their usual order goes in the cart, their details in the form
    rpc('get_reorder_cart', {p_token: re}).then(function(c){
      if(c && c.items && c.items.length){
        S.cart = {}; c.items.forEach(function(it){ if(d.items.some(function(i){ return i.product === it.product; }) && Number(it.qty) > 0) S.cart[it.product] = Number(it.qty); });
        S.reorder = Object.keys(S.cart).length > 0; save();
        if(c.buyer){ try{ var sv = JSON.parse(localStorage.getItem('nifti-store-buyer') || '{}') || {}; ['name', 'biz', 'phone', 'addr'].forEach(function(k){ if(!sv[k] && c.buyer[k]) sv[k] = c.buyer[k]; }); localStorage.setItem('nifti-store-buyer', JSON.stringify(sv)); }catch(e){} }
      }
      render();
    }).catch(function(){ render(); });
  }).catch(function(){ root.innerHTML = '<div class="ns-wrap"><div class="ns-card ns-center"><h1>Couldn\'t load the store</h1><p class="ns-about">Check your connection and try again.</p><button class="ns-btn" onclick="location.reload()">Try again</button></div></div>'; });
})();
