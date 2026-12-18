# Round 138: sample shop without Getting started, hide from the page, plan badge.
import os
from patchlib import P, S
HERE = os.path.dirname(__file__)
rd = lambda n: open(os.path.join(HERE, n), encoding='utf-8').read()
t = S['text']; k = t.index('</style>')
S['text'] = t[:k] + '\n' + rd('r138.css') + '\n' + t[k:]
P("function renderSidebarForViewAsRole(){", rd("r138.js") + "\nfunction renderSidebarForViewAsRole(){")
