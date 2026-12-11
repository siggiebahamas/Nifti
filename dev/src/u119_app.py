# Round 119: Messages upgrade (room, quick replies, message menu, pins/notes/reminders, needs-reply), pricing polish, first week, bottom switch.
import os
from patchlib import P, S
HERE = os.path.dirname(__file__)
rd = lambda n: open(os.path.join(HERE, n), encoding='utf-8').read()
t = S['text']
k = t.index('</style>')
S['text'] = t[:k] + '\n' + rd('r119.css') + '\n' + t[k:]
P("function renderSidebarForViewAsRole(){", rd('r119.js') + "\nfunction renderSidebarForViewAsRole(){")
