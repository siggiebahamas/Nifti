# Round 114: landing screens + pricing, home pills, grow, sheet template, have & owe books.
import os
from patchlib import P, S
HERE = os.path.dirname(__file__)
rd = lambda n: open(os.path.join(HERE, n), encoding='utf-8').read()
t = S['text']; k = t.index('</style>')
S['text'] = t[:k] + '\n' + rd('r114.css') + '\n' + t[k:]
P("function renderSidebarForViewAsRole(){", rd('r114.js') + "\nfunction renderSidebarForViewAsRole(){")
