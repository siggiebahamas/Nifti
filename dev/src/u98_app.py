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

# Landing: headline and sub
P('<h1 class="r72-h1">Run your business. <span>Not the daily chaos.</span></h1>', '<h1 class="r72-h1">Stop chasing <span>utang on Viber.</span></h1>')
P('<p class="r72-deck">Orders. Stock. Cash. <span>Under control.</span></p>', '<p class="r72-deck nf98-sub">Every order, every peso owed and every file in one place, with reminders sent for you.</p>')
# (Round 99: the 'what chaos costs you' calculator was removed — people can't guess their hours or orders.)
