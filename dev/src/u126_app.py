# Round 126: Profit coach (Pro), Pro alerts, chase ladder, weekly owner summary
import os
from patchlib import P, S
HERE = os.path.dirname(__file__)
rd = lambda n: open(os.path.join(HERE, n), encoding='utf-8').read()
t = S['text']
k = t.index('</style>')
S['text'] = t[:k] + '\n' + rd('r126.css') + '\n' + t[k:]
P("function renderSidebarForViewAsRole(){", rd('r126.js') + "\nfunction renderSidebarForViewAsRole(){")
# compare table: credit limits move to Pro, and the Pro money tools get their own rows
Y = '<td><span class="mk-y">✓</span></td>'; N = '<td><span class="mk-n">—</span></td>'
a = '<tr><td>Credit limits per buyer</td>' + N + N + Y + '</tr>'
if S['text'].count(a) == 1:
    rows = ''.join('<tr><td>' + r + '</td>' + N + Y + Y + '</tr>' for r in ['Profit coach: your top money moves each month', 'Cash short and margin alerts', 'Who to chase today, firmer by itself', 'Weekly owner summary'])
    S['text'] = S['text'].replace(a, '<tr><td>Credit limits per buyer</td>' + N + Y + Y + '</tr>' + rows)
else: print('  (r126 compare row not found)')
