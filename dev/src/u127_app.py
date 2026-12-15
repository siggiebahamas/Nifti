# Round 127: coach rebuilt, Free vs Pro, Pro month after beta, features plans exact
import os
from patchlib import P, S
HERE = os.path.dirname(__file__)
rd = lambda n: open(os.path.join(HERE, n), encoding='utf-8').read()
t = S['text']
k = t.index('</style>')
S['text'] = t[:k] + '\n' + rd('r127.css') + '\n' + t[k:]
P("function renderSidebarForViewAsRole(){", rd('r127.js') + "\nfunction renderSidebarForViewAsRole(){")
old = 'When the beta ends, we tell you first, and you choose a plan or stay on Free.'
new = 'When the beta ends, we tell you first, and every shop gets a <b>free Pro month</b>. Then you choose a plan or stay on Free. Your records stay either way.'
n = S['text'].count(old)
S['text'] = S['text'].replace(old, new)
print('  r127 beta note', n)
