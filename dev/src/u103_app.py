# Round 103: Today urgency colours, cash day popup everywhere + calendar person colours, stock/team/deliveries alignment.
import os
from patchlib import P, S
HERE = os.path.dirname(__file__)
rd = lambda n: open(os.path.join(HERE, n), encoding='utf-8').read()
t = S['text']; k = t.index('</style>')
S['text'] = t[:k] + '\n' + rd('r103.css') + '\n' + t[k:]
P("function renderSidebarForViewAsRole(){", rd('r103.js') + "\nfunction renderSidebarForViewAsRole(){")
