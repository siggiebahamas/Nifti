# Round 102: Today's list ease, utang popup clarity, simple cash day, stock columns, deliveries, grow sharing.
import os
from patchlib import P, S
HERE = os.path.dirname(__file__)
rd = lambda n: open(os.path.join(HERE, n), encoding='utf-8').read()
t = S['text']; k = t.index('</style>')
S['text'] = t[:k] + '\n' + rd('r102.css') + '\n' + t[k:]
P("function renderSidebarForViewAsRole(){", rd('r102.js') + "\nfunction renderSidebarForViewAsRole(){")
