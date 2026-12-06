# Round 104: Today grouping + legend, cash calendar cards, unified close buttons, stock/orders/deliveries polish.
import os
from patchlib import P, S
HERE = os.path.dirname(__file__)
rd = lambda n: open(os.path.join(HERE, n), encoding='utf-8').read()
t = S['text']; k = t.index('</style>')
S['text'] = t[:k] + '\n' + rd('r104.css') + '\n' + t[k:]
P("function renderSidebarForViewAsRole(){", rd('r104.js') + "\nfunction renderSidebarForViewAsRole(){")
