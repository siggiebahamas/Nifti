# Round 99: one Today list, money header, smooth pages, Back in popups, confirm popup, growth fixes.
import os
from patchlib import P, S
HERE = os.path.dirname(__file__)
rd = lambda n: open(os.path.join(HERE, n), encoding='utf-8').read()
t = S['text']; k = t.index('</style>')
S['text'] = t[:k] + '\n' + rd('r99.css') + '\n' + t[k:]
P("function renderSidebarForViewAsRole(){", rd('r99.js') + "\nfunction renderSidebarForViewAsRole(){")
