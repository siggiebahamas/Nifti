# Round 115: landing sharpness + pricing, grow, sheet safeguards, red text colour, books colours, yellow labels.
import os
from patchlib import P, S
HERE = os.path.dirname(__file__)
rd = lambda n: open(os.path.join(HERE, n), encoding='utf-8').read()
t = S['text']; k = t.index('</style>')
S['text'] = t[:k] + '\n' + rd('r115.css') + '\n' + t[k:]
P("function renderSidebarForViewAsRole(){", rd('r115.js') + "\nfunction renderSidebarForViewAsRole(){")
# One red for text everywhere (#DC2626). Only the CSS `color` property changes; backgrounds, borders,
# fills and strokes (pills, icons, logos) keep their own reds.
import re as _re
_REDS = 'B42318|B91C1C|C81E1E|912018|A3160C|9F1D14|9B1C12|B4232C|D92D20|A52820|B9301C|F87171|7A2A20|C0392B|B3261E|A3261B|7F1D1D|8F1D14|C0261B|B4412B|9A3421|991B1B|EF4444|E11D48|BE123C|9F1239'
S['text'] = _re.sub(r'(?<![-\w])color(\s*):(\s*)#(' + _REDS + r')\b', lambda m: 'color' + m.group(1) + ':' + m.group(2) + '#DC2626', S['text'], flags=_re.I)
