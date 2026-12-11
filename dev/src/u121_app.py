# Round 121: speed + Messages + landing/pricing + Getting started + Home + Shipping routes
import os
from patchlib import P, S
HERE = os.path.dirname(__file__)
rd = lambda n: open(os.path.join(HERE, n), encoding='utf-8').read()
t = S['text']
k = t.index('</style>')
S['text'] = t[:k] + '\n' + rd('r121.css') + '\n' + t[k:]
P("function renderSidebarForViewAsRole(){", rd('r121.js') + "\nfunction renderSidebarForViewAsRole(){")
