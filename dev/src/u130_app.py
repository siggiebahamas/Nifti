# Round 130: Summit reports (daily, weekly, monthly) inside the app. The report template itself stays in
# supabase/functions/coach-mail/summit.js; the deploy copies it to /email/summit/ for the demo.
import os
from patchlib import P, S
HERE = os.path.dirname(__file__)
rd = lambda n: open(os.path.join(HERE, n), encoding='utf-8').read()
t = S['text']; k = t.index('</style>')
S['text'] = t[:k] + '\n' + rd('r130.css') + '\n' + t[k:]
P("function renderSidebarForViewAsRole(){", rd('r130.js') + "\nfunction renderSidebarForViewAsRole(){")
