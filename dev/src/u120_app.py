# Round 120: landing tabs/switch/plans/first week, Getting started button + popup, Home header, Messages fixes; no brown anywhere.
import os, re
from patchlib import P, S
HERE = os.path.dirname(__file__)
rd = lambda n: open(os.path.join(HERE, n), encoding='utf-8').read()
t = S['text']
k = t.index('</style>')
t = t[:k] + '\n' + rd('r120.css') + '\n' + t[k:]
# never brown: brown text/fill shades become black ink; the mustard yellow becomes a clean yellow
for h in ['713F12', '78350F', '92400E', '854D0E', '7C2D12', 'A16207', 'B45309', '9A3412']:
    t = re.sub('#' + h, '#0B0F14', t, flags=re.I)
t = re.sub('#CA8A04', '#EAB308', t, flags=re.I)
S['text'] = t
P("function renderSidebarForViewAsRole(){", rd('r120.js') + "\nfunction renderSidebarForViewAsRole(){")
