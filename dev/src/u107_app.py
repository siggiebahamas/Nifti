# Round 107: menu regroup, tracking page, supplier price lists, find suppliers, payments/expenses/money polish.
import os
from patchlib import P, S
HERE = os.path.dirname(__file__)
rd = lambda n: open(os.path.join(HERE, n), encoding='utf-8').read()
t = S['text']; k = t.index('</style>')
S['text'] = t[:k] + '\n' + rd('r107.css') + '\n' + t[k:]
P("function renderSidebarForViewAsRole(){", rd('r107.js') + "\nfunction renderSidebarForViewAsRole(){")
