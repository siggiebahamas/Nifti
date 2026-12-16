# Round 135: real shops never show sample data, the website never jumps into the app, Messages with no chats.
import os
from patchlib import P, S
HERE = os.path.dirname(__file__)
rd = lambda n: open(os.path.join(HERE, n), encoding='utf-8').read()
t = S['text']; k = t.index('</style>')
S['text'] = t[:k] + '\n' + rd('r135.css') + '\n' + t[k:]
# Opening Messages with no chats yet crashed the whole page (blank Messages for every new shop).
P("if(window.innerWidth > 768) selectConversation(getConversations()[0].id);", "if(window.innerWidth > 768 && getConversations()[0]) selectConversation(getConversations()[0].id);")
P("function renderSidebarForViewAsRole(){", rd('r135.js') + "\nfunction renderSidebarForViewAsRole(){")
