# Round 140: every-load cleanup, login URL, keep signed in.
import os
from patchlib import P, S
HERE = os.path.dirname(__file__)
rd = lambda n: open(os.path.join(HERE, n), encoding='utf-8').read()
t = S['text']; k = t.index('</style>')
P("function renderSidebarForViewAsRole(){", rd("r140.js") + "\nfunction renderSidebarForViewAsRole(){")
# R142: runs before anything is drawn — a signed-in visit never paints the marketing page
EARLY = """<script>(function(){try{if(/[?&]demo=1\\b/.test(location.search))return;var s=Object.keys(localStorage).some(function(k){return /^sb-.*-auth-token$/.test(k)&&/access_token/.test(localStorage.getItem(k)||'')});if(!s)return;if(localStorage.getItem('nf140-keep')==='0'&&!sessionStorage.getItem('nf140-live'))return;document.documentElement.classList.add('nf142-in');var st=document.createElement('style');st.id='nf142E';st.textContent='html.nf142-in #view-index,html.nf142-in #view-login,html.nf142-in .landing-nav{display:none!important}html.nf142-in body::after{content:"Opening your shop\\\\2026";position:fixed;inset:0;z-index:99989;background:#fff;color:#111;display:flex;align-items:center;justify-content:center;font:600 16px system-ui,sans-serif}';(document.head||document.documentElement).appendChild(st)}catch(e){}})();</script>"""
S["text"] = S["text"].replace("<head>", "<head>" + EARLY, 1)
