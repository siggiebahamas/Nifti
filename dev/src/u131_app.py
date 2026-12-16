# Round 131: books close autopilot, move popups, coach polish, team panel.
import os
from patchlib import P, S
HERE = os.path.dirname(__file__)
rd = lambda n: open(os.path.join(HERE, n), encoding='utf-8').read()
t = S['text']; k = t.index('</style>')
S['text'] = t[:k] + '\n' + rd('r131.css') + '\n' + t[k:]
P("function renderSidebarForViewAsRole(){", rd('r131.js') + "\nfunction renderSidebarForViewAsRole(){")
