# Round 124: crisp landing cards, features plans, extras, Getting started, Messages, order menu, routes
import os
from patchlib import P, S
HERE = os.path.dirname(__file__)
rd = lambda n: open(os.path.join(HERE, n), encoding='utf-8').read()
t = S['text']
k = t.index('</style>')
S['text'] = t[:k] + '\n' + rd('r124.css') + '\n' + t[k:]
P("function renderSidebarForViewAsRole(){", rd('r124.js') + "\nfunction renderSidebarForViewAsRole(){")
