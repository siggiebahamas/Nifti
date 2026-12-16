# Round 133: no page jumps, Money loop fix, move numbers, fast reports, pickup add/recenter.
import os
from patchlib import P, S
HERE = os.path.dirname(__file__)
rd = lambda n: open(os.path.join(HERE, n), encoding='utf-8').read()
t = S['text']; k = t.index('</style>')
S['text'] = t[:k] + '\n' + rd('r133.css') + '\n' + t[k:]
P("function renderSidebarForViewAsRole(){", rd('r133.js') + "\nfunction renderSidebarForViewAsRole(){")
