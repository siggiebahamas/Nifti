# Round 96.

import os
from patchlib import P, S
HERE = os.path.dirname(__file__)
rd = lambda n: open(os.path.join(HERE, n), encoding='utf-8').read()
CSS = ['r96.css']
JS = ["r96.js", "r96b.js", "r96c.js"]
# walk-in sale paid partly now: the paid part is saved as a payment, the rest stays as utang (core save, live + offline queue)
P("const payments = QS.paidWith === 'credit' ? [] : [{method: QS.paidWith, amount: total, date: APP_TODAY}];",
  "const payments = QS.paidWith === 'credit' ? (Number(QS.nf96paid) > 0 ? [{method: QS.nf96m || 'cash', amount: Math.min(Math.round(Number(QS.nf96paid) * 100) / 100, total), date: APP_TODAY}] : []) : [{method: QS.paidWith, amount: total, date: APP_TODAY}];")
P("QS.paidWith === 'credit' ? `Saved. ${customer} owes ${bkPeso(total)}.`", "QS.paidWith === 'credit' ? `Saved. ${customer} owes ${bkPeso(bkSaleBalance(sale))}.`")
t = S['text']; k = t.index('</style>')
S['text'] = t[:k] + '\n' + '\n'.join(rd(c) for c in CSS) + '\n' + t[k:]
P("function renderSidebarForViewAsRole(){", '\n'.join(rd(j) for j in JS) + "\nfunction renderSidebarForViewAsRole(){")
