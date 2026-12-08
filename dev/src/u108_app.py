# Round 108: payments layout, pending cash days, register import, shipping routes name, font fixes.
import os
from patchlib import P, S
HERE = os.path.dirname(__file__)
rd = lambda n: open(os.path.join(HERE, n), encoding='utf-8').read()
t = S['text']; k = t.index('</style>')
S['text'] = t[:k] + '\n' + rd('r108.css') + '\n' + t[k:]
P("function renderSidebarForViewAsRole(){", rd('r108.js') + "\nfunction renderSidebarForViewAsRole(){")
