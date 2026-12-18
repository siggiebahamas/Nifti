# Round 137: one tour button, every page in the menu, settings search, plans.
import os
from patchlib import P, S
HERE = os.path.dirname(__file__)
rd = lambda n: open(os.path.join(HERE, n), encoding='utf-8').read()
t = S['text']; k = t.index('</style>')
S['text'] = t[:k] + '\n' + rd('r137.css') + '\n' + t[k:]
P("function renderSidebarForViewAsRole(){", rd("r137.js") + "\nfunction renderSidebarForViewAsRole(){")
