# Round 140: every-load cleanup, login URL, keep signed in.
import os
from patchlib import P, S
HERE = os.path.dirname(__file__)
rd = lambda n: open(os.path.join(HERE, n), encoding='utf-8').read()
t = S['text']; k = t.index('</style>')
P("function renderSidebarForViewAsRole(){", rd("r140.js") + "\nfunction renderSidebarForViewAsRole(){")
