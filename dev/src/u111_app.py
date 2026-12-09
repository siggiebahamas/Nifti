# Round 111: have & owe page, payments cards, prices composer, register setup, landing showcase.
import os
from patchlib import P, S
HERE = os.path.dirname(__file__)
rd = lambda n: open(os.path.join(HERE, n), encoding='utf-8').read()
t = S['text']; k = t.index('</style>')
S['text'] = t[:k] + '\n' + rd('r111.css') + '\n' + t[k:]
P("function renderSidebarForViewAsRole(){", rd('r111.js') + "\nfunction renderSidebarForViewAsRole(){")
