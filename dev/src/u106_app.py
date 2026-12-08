# Round 106: QR in Nifti chat, item list per cash day, expenses/payments/money/find customers/prices/plans polish.
import os
from patchlib import P, S
HERE = os.path.dirname(__file__)
rd = lambda n: open(os.path.join(HERE, n), encoding='utf-8').read()
t = S['text']; k = t.index('</style>')
S['text'] = t[:k] + '\n' + rd('r106.css') + '\n' + t[k:]
P("function renderSidebarForViewAsRole(){", rd('r106.js') + "\nfunction renderSidebarForViewAsRole(){")
