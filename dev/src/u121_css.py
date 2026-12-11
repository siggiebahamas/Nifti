# Round 121: faster style matching. A selector whose last part is :is(.a, .b, .c) is tested against every element on
# every style pass (the browser cannot index it by class). Where every item is a simple compound of the same specificity,
# it is split into plain selectors (.a / .b / .c), which the browser indexes. Same rules, same winners, much less work.
import re
from patchlib import S

def split_top(s, ch=','):
    out, d, cur = [], 0, ''
    for c in s:
        if c in '([': d += 1
        elif c in ')]': d -= 1
        if c == ch and d == 0: out.append(cur); cur = ''
        else: cur += c
    out.append(cur); return out

def last_compound_start(s):
    d = 0; last = 0
    for i, c in enumerate(s):
        if c in '([': d += 1
        elif c in ')]': d -= 1
        elif d == 0 and c in ' >+~': last = i + 1
    return last

def spec(a):
    a2 = re.sub(r'::?[a-zA-Z-]+\(.*?\)', ':x', a)
    ids = len(re.findall(r'#[\w-]+', a2)); cls = len(re.findall(r'\.[\w-]+|\[[^\]]*\]|(?<!:):[a-zA-Z-]+', a2)); tags = len(re.findall(r'(^|[\s>+~])[a-zA-Z][\w-]*', a2)) + len(re.findall(r'::[a-zA-Z-]+', a2))
    return (ids, cls, tags)

SIMPLE = re.compile(r'^[a-zA-Z]*(?:[.#][\w-]+|\[[^\]]+\]|:[a-zA-Z-]+(?:\([^()]*\))?)*$')
stats = {'expanded': 0, 'kept': 0}

def expand_sel(sel):
    s = sel.strip(); i = last_compound_start(s); pre, comp = s[:i], s[i:]
    if not comp.startswith(':is('): return [sel]
    d = 0; end = -1
    for j, c in enumerate(comp):
        if c == '(': d += 1
        elif c == ')':
            d -= 1
            if d == 0: end = j; break
    if end < 0: return [sel]
    inner, rest = comp[4:end], comp[end + 1:]
    if rest.startswith('(') or ':is(' in rest: return [sel]
    args = [a.strip() for a in split_top(inner)]
    if not args or any(not a or not SIMPLE.match(a) for a in args): stats['kept'] += 1; return [sel]
    sp = {spec(a) for a in args}
    if len(sp) != 1: stats['kept'] += 1; return [sel]
    stats['expanded'] += 1
    out = []
    for a in args:
        # a tag must come first in a compound: "div" + ".x" -> "div.x", but ".x" + "div" is not allowed
        if rest and re.match(r'^[a-zA-Z]', rest): return [sel]
        out.append(pre + a + rest)
    return out

def fix_prelude(m):
    p = m.group(0)
    if ':is(' not in p: return p
    p = re.sub(r'/\*.*?\*/', ' ', p, flags=re.S)
    if p.strip().startswith('@') or '{' in p: return p
    parts = split_top(p)
    if not any(':is(' in x for x in parts): return p
    lead = p[:len(p) - len(p.lstrip())]
    new = []
    for x in parts: new.extend(expand_sel(x))
    seen = set(); uniq = []
    for x in new:
        k = x.strip()
        if k and k not in seen: seen.add(k); uniq.append(k)
    return lead + ', '.join(uniq) + ' '

def fix_css(css):
    return re.sub(r'(?<=[{}])[^{}]+(?=\{)', fix_prelude, css)

t = S['text']
# page-level :has() rules re-check the whole page on every change; the same conditions are now classes set by r121.js
HAS = [
  ('.app-page.active:has(> .lens-tabs):has(> .page-head)', '.app-page.active.nf121-lt'),
  ('#view-app .content:has(> #page-messages.active)', '#view-app .content.nf121-msg'),
  ('body:has(#bkSnack) .app-toast-stack', 'body.nf121-snack .app-toast-stack'),
  ('#page-dashboard:has(#mhHome.nf73-staff)', '#page-dashboard.nf121-staff'),
  ('body:has(#page-messages.active) #nf118Coach', 'body.nf121-msgs #nf118Coach'),
]
hn = 0
for a, b in HAS:
    hn += t.count(a); t = t.replace(a, b)
t, k = re.subn(r':is\(#collectionsContent,\s*#chequesContent,\s*#taxFormsContent,\s*#returnsContent,\s*#pricesContent\):has\(>\s*\.nf-half\)', ':is(#collectionsContent,#chequesContent,#taxFormsContent,#returnsContent,#pricesContent).nf121-half', t)
print('u121_css has-rules rewritten', hn + k)
t = re.sub(r'(<style[^>]*>)(.*?)(</style>)', lambda m: m.group(1) + fix_css(m.group(2)) + m.group(3), t, flags=re.S)
S['text'] = t
print('u121_css expanded', stats['expanded'], 'kept', stats['kept'])
