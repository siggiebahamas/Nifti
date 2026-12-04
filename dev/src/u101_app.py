# Round 101: honest Today ticks, calm highlights card, stock tidy, grow and invite rebuild, delivery orders buttons.
import os
from patchlib import P, S
HERE = os.path.dirname(__file__)
rd = lambda n: open(os.path.join(HERE, n), encoding='utf-8').read()
t = S['text']; k = t.index('</style>')
S['text'] = t[:k] + '\n' + rd('r101.css') + '\n' + t[k:]
P("function renderSidebarForViewAsRole(){", rd('r101.js') + "\nfunction renderSidebarForViewAsRole(){")
