# Round 117: launch round. (1) record every "tidy" polling timer so it can also run before paint; (2) r117 css/js.
import os, re
from patchlib import P, S
HERE = os.path.dirname(__file__)
rd = lambda n: open(os.path.join(HERE, n), encoding='utf-8').read()
t = S['text']
grab = ("\n// R117: every page-tidy timer (300-2000 ms) is also recorded, so it can run in the same pass that draws the content\n"
        "window.NF_TIDY = window.NF_TIDY || [];\n"
        "(function(){ const si = window.setInterval; window.setInterval = function(fn, ms){ try{ const src = typeof fn === 'function' ? String(fn) : '';"
        " if(typeof fn === 'function' && ms >= 300 && ms <= 2000 && !/clearInterval|serviceWorker|bkFlush|realTodayDateStr|tries\\+\\+|\\bn\\+\\+|html2canvas|nf36vTick|Offline|QueueCount|await|fetch\\(|sb\\./.test(src)) window.NF_TIDY.push(fn); }catch(e){}"
        " return si.apply(this, arguments); }; })();\n")
scripts = [m for m in re.finditer(r'<script(?:\s[^>]*)?>', t)]
best = max(scripts, key=lambda m: (t.find('</script>', m.end()) - m.end()) if 'src=' not in m.group(0) else -1)
t = t[:best.end()] + grab + t[best.end():]
k = t.index('</style>')
S['text'] = t[:k] + '\n' + rd('r117.css') + '\n' + t[k:]
P("function renderSidebarForViewAsRole(){", rd('r117.js') + "\nfunction renderSidebarForViewAsRole(){")
