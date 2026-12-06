# Landing icon kit (Round 103): refined duotone line icons, one stroke weight, in a soft round badge.
# Each glyph is drawn on a 24px grid (like the app's own icons): a pale fill shape for depth, then a crisp line.
# nk-<name>  = glyph in its badge (green for "with Nifti", rose for "before Nifti")
# nkg-<name> = glyph alone (for chips that already have a background)
L = {}
L['orders'] = ('<rect x="5" y="4" width="14" height="17" rx="2.5"/>',
  '<rect x="5" y="4" width="14" height="17" rx="2.5"/><path d="M9 4V3.2c0-.7.5-1.2 1.2-1.2h3.6c.7 0 1.2.5 1.2 1.2V4"/><path d="m8.5 10 1.3 1.3 2.4-2.6M14 10h1.5M8.5 15.5l1.3 1.3 2.4-2.6M14 15.5h1.5"/>')
L['owed'] = ('<path d="M4 8h14a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z"/>',
  '<path d="M4 8h14a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8z"/><path d="M4 8V7a2 2 0 0 1 1.5-1.9L15 3v5"/><path d="M15.5 12h4.5v4h-4.5a2 2 0 0 1 0-4z"/>')
L['cube'] = ('<path d="M12 3 20 7.5v9L12 21l-8-4.5v-9z"/>',
  '<path d="M12 3 20 7.5v9L12 21l-8-4.5v-9z"/><path d="m4 7.5 8 4.5 8-4.5M12 12v9M8 5.3l8 4.5"/>')
L['stock'] = ('<path d="M11 3 18 7v8l-7 4-7-4V7z"/>',
  '<path d="M11 3 18 7v8l-7 4-7-4V7z"/><path d="m4 7 7 4 7-4M11 11v8"/><circle cx="18" cy="18" r="3.6" fill="#fff"/><path d="M18 16.4v1.8M18 19.6h.01"/>')
L['log'] = ('<circle cx="9" cy="8" r="3.5"/>',
  '<circle cx="9" cy="8" r="3.5"/><path d="M3 20a6 6 0 0 1 9.5-4.9"/><path d="m15 20 .5-2.5 4.5-4.5 2 2-4.5 4.5z"/>')
L['noapp'] = ('<rect x="7" y="2.5" width="10" height="19" rx="2.5"/>',
  '<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/><path d="m10.2 11.6 3.6-3.6M10.8 9.2l.9-.9a1.7 1.7 0 0 1 2.4 2.4l-.9.9M13.2 12.8l-.9.9a1.7 1.7 0 0 1-2.4-2.4l.9-.9"/>')
L['shield'] = ('<path d="M12 3 19 6v5c0 5-3.4 8.6-7 10-3.6-1.4-7-5-7-10V6z"/>',
  '<path d="M12 3 19 6v5c0 5-3.4 8.6-7 10-3.6-1.4-7-5-7-10V6z"/><path d="m9 12 2.2 2.2L15.5 10"/>')
L['signal'] = ('<rect x="4.5" y="3" width="9" height="18" rx="2.2"/>',
  '<rect x="4.5" y="3" width="9" height="18" rx="2.2"/><path d="M8 18h2"/><path d="M16.5 9.5a3.5 3.5 0 0 1 0 5M19 7.5a6.5 6.5 0 0 1 0 9"/>')
L['lock'] = ('<rect x="5" y="10.5" width="14" height="10.5" rx="2.5"/>',
  '<rect x="5" y="10.5" width="14" height="10.5" rx="2.5"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/><path d="M12 14.5v2.5"/>')
L['later'] = ('<path d="M4 13 6.5 6h11L20 13v5a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z"/>',
  '<path d="M4 13 6.5 6h11L20 13v5a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z"/><path d="M4 13h4.2l1.4 2.5h4.8l1.4-2.5H20"/><path d="M9.5 9.5h5"/>')
L['cart'] = ('<path d="M6.5 7h13l-1.8 7.5H8.2z"/>',
  '<path d="M3 4h2.4l2.4 10.5h9.9L19.5 7H6.3"/><circle cx="9.5" cy="19" r="1.4"/><circle cx="16.5" cy="19" r="1.4"/>')
L['coins'] = ('<circle cx="15" cy="14" r="5.5"/>',
  '<ellipse cx="9" cy="6.5" rx="5" ry="2"/><path d="M4 6.5v4c0 1.1 2.2 2 5 2M4 10.5v4c0 1.1 2.2 2 5 2"/><path d="M14 6.5v1.6"/><circle cx="15" cy="14" r="5.5"/><path d="M13.8 17v-6h1.8a1.6 1.6 0 0 1 0 3.2h-1.8M12.6 12.2h4.6"/>')
L['chart'] = ('<path d="M4 20h16V9l-5 4-4-3-7 5z"/>',
  '<path d="M4 4v16h16"/><path d="m7 15 4-4 3 2.5L19.5 8"/><path d="M16 8h3.5v3.5"/>')
L['report'] = ('<path d="M6 3h8l4 4v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z"/>',
  '<path d="M6 3h8l4 4v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z"/><path d="M14 3v4h4M8 17v-3M11 17v-5M14 17v-2"/>')
L['route'] = ('<path d="M17 13s4-3.6 4-7a4 4 0 0 0-8 0c0 3.4 4 7 4 7z"/>',
  '<path d="M17 13s4-3.6 4-7a4 4 0 0 0-8 0c0 3.4 4 7 4 7z"/><circle cx="17" cy="6" r="1.4"/><circle cx="5.5" cy="18.5" r="2.5"/><path d="M8 18.5h5.5a3 3 0 0 0 0-6H11" stroke-dasharray="2 2.4"/>')
L['chats'] = ('<path d="M4 5h11a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2H9l-4 3v-3H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z"/>',
  '<path d="M4 5h11a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2H9l-4 3v-3H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z"/><path d="M19 9h1a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2v2.5L17 18h-4"/><path d="M6 9.5h7"/>')
L['notebook'] = ('<rect x="5" y="3" width="13" height="18" rx="2"/>',
  '<rect x="5" y="3" width="13" height="18" rx="2"/><path d="M3.5 7h3M3.5 12h3M3.5 17h3"/><path d="M10 9.3a1.9 1.9 0 1 1 2.6 1.8c-.5.2-.8.6-.8 1.1v.4M11.8 15.4h.01"/>')
L['shelf'] = ('<rect x="3" y="4" width="18" height="16" rx="2"/>',
  '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 12h18"/><path d="M7 8.5h3M14.5 15l3 3M17.5 15l-3 3"/>')
L['tag'] = ('<path d="M3.5 12.5V5a1.5 1.5 0 0 1 1.5-1.5h7.5L20.5 11.5a1.5 1.5 0 0 1 0 2.1l-6.9 6.9a1.5 1.5 0 0 1-2.1 0z"/>',
  '<path d="M3.5 12.5V5a1.5 1.5 0 0 1 1.5-1.5h7.5L20.5 11.5a1.5 1.5 0 0 1 0 2.1l-6.9 6.9a1.5 1.5 0 0 1-2.1 0z"/><circle cx="8" cy="8" r="1.3"/><path d="M11.3 12.2a1.6 1.6 0 1 1 2.2 1.5c-.4.2-.6.5-.6.9M12.9 16.6h.01"/>')

ROSE = {'chats', 'notebook', 'shelf', 'tag'}
GREEN = ('#14532D', '#D7F2E1', 'url(#nkBg)', '#CFE6D7')
RED = ('#9F1D1D', '#FDE1DE', 'url(#nkBgR)', '#F4D3CF')

def glyph(k, tone):
    fill, line = L[k]; ink, soft = tone[0], tone[1]
    return (f'<g fill="{soft}" stroke="none">{fill}</g>'
            f'<g fill="none" stroke="{ink}" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round">{line}</g>')

DEFS = '''<defs>
<linearGradient id="nkBg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#EEF8F1"/></linearGradient>
<linearGradient id="nkBgR" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#FFF2F0"/></linearGradient>
<linearGradient id="nkSpark" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFE45C"/><stop offset="1" stop-color="#F5B800"/></linearGradient>
<filter id="nkSh" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="3" stdDeviation="3" flood-color="#0E4D2A" flood-opacity=".10"/></filter>
</defs>
<symbol id="nfiSpk" viewBox="0 0 50 50"><g fill="none" stroke="url(#nkSpark)" stroke-width="5.5" stroke-linecap="round"><path d="M31 27 24 8"/><path d="M26 33 8 22"/><path d="M25 42 5 41"/></g></symbol>
'''

def build():
    out = ['<svg class="nfL-defs" width="0" height="0" aria-hidden="true" focusable="false">', DEFS]
    for k in L:
        tone = RED if k in ROSE else GREEN
        out.append(f'<symbol id="nkg-{k}" viewBox="0 0 24 24">{glyph(k, tone)}</symbol>')
        badge = (f'<g filter="url(#nkSh)"><circle cx="48" cy="47" r="38" fill="{tone[2]}"/></g>'
                 f'<circle cx="48" cy="47" r="37.3" fill="none" stroke="{tone[3]}" stroke-width="1.4"/>')
        out.append(f'<symbol id="nk-{k}" viewBox="0 0 96 96">{badge}<g transform="translate(24 23) scale(2)">{glyph(k, tone)}</g></symbol>')
    out.append('</svg>')
    return '\n'.join(out)

if __name__ == '__main__':
    import sys
    open(sys.argv[1], 'w').write(build())
