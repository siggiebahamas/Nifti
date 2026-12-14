# Round 125: subscriptions, plans, Messages, orders, routes
import os
from patchlib import P, S
HERE = os.path.dirname(__file__)
rd = lambda n: open(os.path.join(HERE, n), encoding='utf-8').read()
t = S['text']
k = t.index('</style>')
S['text'] = t[:k] + '\n' + rd('r125.css') + '\n' + t[k:]
P("function renderSidebarForViewAsRole(){", rd('r125.js') + "\nfunction renderSidebarForViewAsRole(){")
