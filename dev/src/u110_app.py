# Round 110: monthly summary page, payments bill cards, register wizard, landing showcase, menu names.
import os
from patchlib import P, S
HERE = os.path.dirname(__file__)
rd = lambda n: open(os.path.join(HERE, n), encoding='utf-8').read()
t = S['text']; k = t.index('</style>')
S['text'] = t[:k] + '\n' + rd('r110.css') + '\n' + t[k:]
P("function renderSidebarForViewAsRole(){", rd('r110.js') + "\nfunction renderSidebarForViewAsRole(){")
