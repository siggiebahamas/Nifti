# Round 123: calls removed, Messages orders, order popup, Home, routes, landing, profit check-up
import os
from patchlib import P, S
HERE = os.path.dirname(__file__)
rd = lambda n: open(os.path.join(HERE, n), encoding='utf-8').read()
t = S['text']
k = t.index('</style>')
S['text'] = t[:k] + '\n' + rd('r123.css') + '\n' + t[k:]
P("function renderSidebarForViewAsRole(){", rd('r123.js') + "\nfunction renderSidebarForViewAsRole(){")
