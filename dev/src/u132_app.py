# Round 132: reports from real data, email panel + sender, books close review, coach polish, store pickup map.
import os
from patchlib import P, S
HERE = os.path.dirname(__file__)
rd = lambda n: open(os.path.join(HERE, n), encoding='utf-8').read()
t = S['text']; k = t.index('</style>')
S['text'] = t[:k] + '\n' + rd('r132.css') + '\n' + t[k:]
P("function renderSidebarForViewAsRole(){", rd('r132.js') + "\nfunction renderSidebarForViewAsRole(){")
