# Round 105: pay QR straight to the owner, cash day view, calendar amounts, expenses/payments/prices/deliveries/stock polish.
import os
from patchlib import P, S
HERE = os.path.dirname(__file__)
rd = lambda n: open(os.path.join(HERE, n), encoding='utf-8').read()
t = S['text']; k = t.index('</style>')
S['text'] = t[:k] + '\n' + rd('r105.css') + '\n' + t[k:]
P("function renderSidebarForViewAsRole(){", rd('r105.js') + "\nfunction renderSidebarForViewAsRole(){")
