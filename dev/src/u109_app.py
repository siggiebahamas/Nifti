# Round 109: payments safeguards, cash/bank steps, expenses table, register sync, money pills, menu names, landing fonts.
import os
from patchlib import P, S
HERE = os.path.dirname(__file__)
rd = lambda n: open(os.path.join(HERE, n), encoding='utf-8').read()
t = S['text']; k = t.index('</style>')
S['text'] = t[:k] + '\n' + rd('r109.css') + '\n' + t[k:]
P("function renderSidebarForViewAsRole(){", rd('r109.js') + "\nfunction renderSidebarForViewAsRole(){")
