# Round 139: signed-in owners stay in their shop; real shops never show sample data.
import os
from patchlib import P, S
HERE = os.path.dirname(__file__)
rd = lambda n: open(os.path.join(HERE, n), encoding='utf-8').read()
t = S['text']; k = t.index('</style>')
P("function renderSidebarForViewAsRole(){", rd("r139.js") + "\nfunction renderSidebarForViewAsRole(){")
