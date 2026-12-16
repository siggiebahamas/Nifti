# Round 134: stock tiles one row, move number replaces icon.
import os
from patchlib import P, S
HERE = os.path.dirname(__file__)
rd = lambda n: open(os.path.join(HERE, n), encoding='utf-8').read()
t = S['text']; k = t.index('</style>')
S['text'] = t[:k] + '\n' + rd('r134.css') + '\n' + t[k:]
P("function renderSidebarForViewAsRole(){", rd('r134.js') + "\nfunction renderSidebarForViewAsRole(){")
