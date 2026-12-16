# Round 129: links from the email reports open the right screen
import os
from patchlib import P, S
HERE = os.path.dirname(__file__)
P("function renderSidebarForViewAsRole(){", open(os.path.join(HERE, 'r129.js'), encoding='utf-8').read() + "\nfunction renderSidebarForViewAsRole(){")
# the coach page jumped down by itself while it settled (browser scroll anchoring), which moved people off the card a link opened
t = S['text']
k = t.index('</style>')
S['text'] = t[:k] + '\nhtml:has(#page-coach.active){overflow-anchor:none}\n' + t[k:]
