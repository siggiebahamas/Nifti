# Round 98.

import os
from patchlib import P, S
HERE = os.path.dirname(__file__)
rd = lambda n: open(os.path.join(HERE, n), encoding='utf-8').read()
CSS = ['r98.css', 'r98s.css', 'r98q.css', 'r98g.css']
JS = ["r98.js", "r98s.js", "r98q.js", "r98g.js"]
t = S['text']; k = t.index('</style>')
S['text'] = t[:k] + '\n' + '\n'.join(rd(c) for c in CSS) + '\n' + t[k:]
P("function renderSidebarForViewAsRole(){", '\n'.join(rd(j) for j in JS) + "\nfunction renderSidebarForViewAsRole(){")

# Settings: Files & storage card, right under Your plan
P('''          <div id="billingPlanContent"></div>
        </div>''', '''          <div id="billingPlanContent"></div>
        </div>

        <div class="settings-card" id="nf98StoreCard">
          <h2>🗂 Files &amp; storage</h2>
          <div id="nf98Storage"></div>
        </div>

        <div class="settings-card" id="nf98InvCard">
          <h2>🎁 Invite a shop</h2>
          <p class="nf98-invp">When a shop you know signs up with your link, you both get 2 months of Pro free after beta. It's plan time, not cash.</p>
          <div class="nf98-invbtn"><button type="button" class="btn btn-primary" onclick="nf98Invite()">Get my invite link</button></div>
        </div>''')


# Online store page: QR poster + Viber message kit, right under the title
P('''<div class="page-head"><h1 id="storePageTitle">Your online store</h1><p id="storePageSub">One link for Facebook, Viber and Messenger. Buyers order in a minute, and it lands here.</p></div>
        <div id="storeContent"></div>''', '''<div class="page-head"><h1 id="storePageTitle">Your online store</h1><p id="storePageSub">One link for Facebook, Viber and Messenger. Buyers order in a minute, and it lands here.</p></div>
        <div class="nf98-kitbar" id="nf98KitBar"><span class="ic"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3h-3zM20 14v.01M14 20h.01M17 20h4v-3"/></svg></span><div><b>Get your customers ordering from your link</b><span>A QR poster for the counter and one Viber message for all your buyers.</span></div><button type="button" class="btn btn-primary" onclick="nf98Kit()">Get my poster &amp; message</button></div>
        <div id="storeContent"></div>''')

# Landing: headline, sub, and "what chaos costs you"
P('<h1 class="r72-h1">Run your business. <span>Not the daily chaos.</span></h1>', '<h1 class="r72-h1">Stop chasing <span>utang on Viber.</span></h1>')
P('<p class="r72-deck">Orders. Stock. Cash. <span>Under control.</span></p>', '<p class="r72-deck nf98-sub">Every order, every peso owed and every file in one place, with reminders sent for you.</p>')
P('<section class="r72-jr r75-jr" id="mkJourney"', '''<section class="nf98-calc" id="mkCost" aria-labelledby="nf98CalcH">
  <div class="wrap">
    <div class="f5-head"><div class="p2-burst">WHAT CHAOS COSTS YOU</div><h2 id="nf98CalcH">Chasing utang by chat <span>costs real money.</span></h2><p>Move the sliders to match your shop.</p></div>
    <div class="box">
      <div class="sl">
        <label for="nf98cU"><span class="lt">Money customers owe you now <b id="nf98cUv">₱60,000</b></span><input type="range" id="nf98cU" min="0" max="500000" step="5000" value="60000" oninput="nf98Calc()"></label>
        <label for="nf98cH"><span class="lt">Hours a week chasing payments <b id="nf98cHv">6 hours</b></span><input type="range" id="nf98cH" min="0" max="30" step="1" value="6" oninput="nf98Calc()"></label>
        <label for="nf98cO"><span class="lt">Orders a week <b id="nf98cOv">80 orders</b></span><input type="range" id="nf98cO" min="0" max="500" step="10" value="80" oninput="nf98Calc()"></label>
      </div>
      <div class="res" aria-live="polite">
        <div class="big"><span>You likely lose every month</span><b id="nf98cT">₱4,296</b></div>
        <ul><li><span>Utang that never comes back</span><b id="nf98cA">₱1,200</b></li><li><span>Your time spent chasing</span><b id="nf98cB">₱2,064</b></li><li><span>Order mistakes</span><b id="nf98cC">₱1,032</b></li></ul>
        <p class="note">Estimates: 2% of what's owed goes unpaid each month, your time at ₱80 an hour, and 2 in every 100 orders have a ₱150 mistake (wrong item, wrong price or a missed charge). Your numbers will differ.</p>
        <a onclick="navigate('login'); try{ nf20ToSignup(); }catch(e){}" class="btn btn-primary">Start free</a>
      </div>
    </div>
  </div>
</section>
<section class="r72-jr r75-jr" id="mkJourney"''')
