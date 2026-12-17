# Round 136: real shops at zero everywhere, guided tours, Returns header, founder menu.
import os
from patchlib import P, S
HERE = os.path.dirname(__file__)
rd = lambda n: open(os.path.join(HERE, n), encoding='utf-8').read()
t = S['text']; k = t.index('</style>')
S['text'] = t[:k] + '\n' + rd('r136.css') + '\n' + t[k:]
P("function renderSidebarForViewAsRole(){", rd('r136.js') + '\n' + rd('r136_tour.js') + "\nfunction renderSidebarForViewAsRole(){")
