# Round 113: home who-owes inline, grow page, sheet template, have & owe, landing screenshots, phone pass.
import os
from patchlib import P, S
HERE = os.path.dirname(__file__)
rd = lambda n: open(os.path.join(HERE, n), encoding='utf-8').read()
t = S['text']; k = t.index('</style>')
S['text'] = t[:k] + '\n' + rd('r113.css') + '\n' + t[k:]
P("function renderSidebarForViewAsRole(){", rd('r113.js') + "\nfunction renderSidebarForViewAsRole(){")
