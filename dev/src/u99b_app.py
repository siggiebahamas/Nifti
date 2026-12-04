# Round 100: one Today list fixes, highlights card, grow tools, landing redesign.
import os
from patchlib import P, S
HERE = os.path.dirname(__file__)
rd = lambda n: open(os.path.join(HERE, n), encoding='utf-8').read()
t = S['text']; k = t.index('</style>')
S['text'] = t[:k] + '\n' + rd('r100.css') + '\n' + t[k:]
P("function renderSidebarForViewAsRole(){", rd('r100.js') + "\nfunction renderSidebarForViewAsRole(){")

# Landing: four sections rebuilt from the founder's mockups (old ones stay in the page, hidden)
import base64, re
land = rd('r100_land.html')
img = 'data:image/webp;base64,' + base64.b64encode(open(os.path.join(HERE, 'assets', 'hero-owner.webp'), 'rb').read()).decode()
import importlib.util as _iu
_sp = _iu.spec_from_file_location('r102_icons', os.path.join(HERE, 'r102_icons.py')); _m = _iu.module_from_spec(_sp); _sp.loader.exec_module(_m)
ICONS = _m.build()
part = lambda k: land[land.index('<!--%s-->' % k) + len('<!--%s-->' % k):land.index('<!--/%s-->' % k)].replace('{{HERO_IMG}}', img).replace('{{ICONS}}', ICONS)
t = S['text']; k = t.index('</style>')
t = t[:k] + '\n' + rd('r100_land.css') + '\n' + t[k:]
def put(pat, new, label):
    global t
    m = [x for x in re.finditer(pat, t)]
    assert len(m) >= 1, label
    x = m[0]
    t = t[:x.start()] + new + x.group(0).replace(x.group(1), x.group(1) + ' nf100-old', 1) + t[x.end():]
put(r'<section (class="f4-hero)">\s*<div class="wrap f4-hero-grid">', part('HERO'), 'hero')
put(r'<section (class="r72-ch)" id="mkChanges"', part('CHANGES'), 'changes')
put(r'Compare every feature →</a></p></div></section>\s*<section (class="f6-faq)">', '', 'faq')
t = t.replace('<section class="f6-faq nf100-old">', part('FAQ') + '<section class="f6-faq nf100-old">', 1)
put(r'<div (class="wrap cta-wrap)">', part('CTA'), 'cta')
S['text'] = t
