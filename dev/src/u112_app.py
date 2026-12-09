# Round 112: auto register sync, have & owe, landing, payments, prices, order popup.
import os
from patchlib import P, S
HERE = os.path.dirname(__file__)
rd = lambda n: open(os.path.join(HERE, n), encoding='utf-8').read()
t = S['text']; k = t.index('</style>')
S['text'] = t[:k] + '\n' + rd('r112.css') + '\n' + t[k:]
P("function renderSidebarForViewAsRole(){", rd('r112.js') + "\nfunction renderSidebarForViewAsRole(){")
