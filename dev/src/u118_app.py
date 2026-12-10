# Round 118: no jump to top after any click; Getting started guided checklist.
import os
from patchlib import P, S
HERE = os.path.dirname(__file__)
rd = lambda n: open(os.path.join(HERE, n), encoding='utf-8').read()
t = S['text']
k = t.index('</style>')
S['text'] = t[:k] + '\n' + rd('r118.css') + '\n' + t[k:]
P("function renderSidebarForViewAsRole(){", rd('r118.js') + "\nfunction renderSidebarForViewAsRole(){")
