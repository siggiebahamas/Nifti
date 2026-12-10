# Round 116: nav, pricing, grow copy, sheet, pills, reports, routes, order popup, pilot fixes.
import os
from patchlib import P, S
HERE = os.path.dirname(__file__)
rd = lambda n: open(os.path.join(HERE, n), encoding='utf-8').read()
t = S['text']; k = t.index('</style>')
S['text'] = t[:k] + '\n' + rd('r116.css') + '\n' + t[k:]
P("function renderSidebarForViewAsRole(){", rd('r116.js') + "\nfunction renderSidebarForViewAsRole(){")

