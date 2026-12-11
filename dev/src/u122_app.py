# Round 122: Messages (Viber link calls, archive folder, composer), landing, Home, Shipping routes
import os
from patchlib import P, S
HERE = os.path.dirname(__file__)
rd = lambda n: open(os.path.join(HERE, n), encoding='utf-8').read()
t = S['text']
k = t.index('</style>')
S['text'] = t[:k] + '\n' + rd('r122.css') + '\n' + t[k:]
P("function renderSidebarForViewAsRole(){", rd('r122.js') + "\nfunction renderSidebarForViewAsRole(){")

# Features page plan cards = Pricing page plan cards: mirror every #view-pricing style rule under #view-index .nf122-pz
import re as _re
def _split_top(sel):
    out, depth, cur = [], 0, ''
    for ch in sel:
        if ch in '([': depth += 1
        elif ch in ')]': depth -= 1
        if ch == ',' and depth == 0: out.append(cur); cur = ''
        else: cur += ch
    out.append(cur); return out
def _mirror(css):
    res, i, n = [], 0, len(css)
    while i < n:
        j = css.find('{', i)
        if j < 0: break
        pre = css[i:j]
        # find matching close brace
        d, k = 1, j + 1
        while k < n and d:
            if css[k] == '{': d += 1
            elif css[k] == '}': d -= 1
            k += 1
        body = css[j+1:k-1]
        p = _re.sub(r'/\*.*?\*/', '', pre, flags=_re.S).strip()
        if p.startswith('@media') or p.startswith('@supports'):
            inner = _mirror(body)
            if inner: res.append(p + '{' + inner + '}')
        elif not p.startswith('@') and '#view-pricing' in p:
            sels = [s.strip() for s in _split_top(p) if '#view-pricing' in s]
            sels = [s.replace('#view-pricing', '#view-index #mkPlans#mkPlans .nf122-pz') for s in sels]
            if sels: res.append(','.join(sels) + '{' + body + '}')
        i = k
    return ''.join(res)
_t = S['text']
_css = ''.join(_re.findall(r'<style[^>]*>(.*?)</style>', _t, flags=_re.S))
_m = '' if os.environ.get('NF122_NOMIRROR') else _mirror(_css)
_k = _t.index('</style>')
S['text'] = _t[:_k] + '\n/* R122 mirrored pricing styles */\n' + _m + '\n' + _t[_k:]
print('u122 mirrored pricing rules', _m.count('{'))
