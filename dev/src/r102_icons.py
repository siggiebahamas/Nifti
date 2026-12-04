# Builds the landing page icon kit (Round 102): one hidden <svg> of <symbol>s.
# Every icon = a frosted tile (nk-tile) + a lit 3D glyph (nkg-*). Glyph-only symbols are used where the
# icon already sits on a card (hero tiles). Light comes from the top-left everywhere; one soft shadow style.
G = {}  # glyph bodies, drawn in a 96x96 box (busy area 20..76)

G['orders'] = '''
<g filter="url(#nkOs)"><rect x="27" y="22" width="40" height="50" rx="8" fill="url(#nkPaper)"/></g>
<rect x="27.6" y="22.6" width="38.8" height="48.8" rx="7.4" fill="none" stroke="#DCE9E1" stroke-width="1.2"/>
<rect x="38" y="17" width="18" height="10" rx="5" fill="url(#nkG)"/><rect x="40" y="18.5" width="14" height="3" rx="1.5" fill="#fff" opacity=".35"/>
<circle cx="36.5" cy="37" r="4" fill="url(#nkG)"/><path d="m34.6 37 1.4 1.4 2.6-3" stroke="#fff" stroke-width="1.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/><rect x="44" y="35" width="16" height="4" rx="2" fill="#C5D9CC"/>
<circle cx="36.5" cy="48" r="4" fill="url(#nkG)"/><path d="m34.6 48 1.4 1.4 2.6-3" stroke="#fff" stroke-width="1.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/><rect x="44" y="46" width="13" height="4" rx="2" fill="#C5D9CC"/>
<circle cx="36.5" cy="59" r="4" fill="none" stroke="#B7CDBF" stroke-width="1.8"/><rect x="44" y="57" width="10" height="4" rx="2" fill="#DCE8E0"/>
<g filter="url(#nkOs)"><circle cx="66" cy="66" r="12" fill="#fff"/><circle cx="66" cy="66" r="9.5" fill="url(#nkG)"/></g><ellipse cx="63" cy="62" rx="5" ry="2.6" fill="#fff" opacity=".35"/><path d="m61.6 66.2 3 3 5.6-6.2" stroke="#fff" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'''

G['owed'] = '''
<g filter="url(#nkOs)"><rect x="20" y="36" width="50" height="34" rx="9" fill="url(#nkG)"/></g>
<rect x="20" y="36" width="50" height="10" rx="5" fill="#fff" opacity=".18"/>
<path d="M50 48h20v12H50a6 6 0 0 1 0-12z" fill="#0C6B33"/><circle cx="56" cy="54" r="2.6" fill="#fff"/>
<g filter="url(#nkOs)"><circle cx="58" cy="32" r="14" fill="url(#nkYd)"/><circle cx="58" cy="31" r="11.5" fill="url(#nkY)"/></g>
<circle cx="58" cy="31" r="8.6" fill="none" stroke="#FFE88A" stroke-width="1.2"/>
<path d="M55.5 38V24.5h3.8a3.6 3.6 0 0 1 0 7.2h-3.8" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M52.5 27.3h11M52.5 29.8h11" stroke="#fff" stroke-width="1.5" stroke-linecap="round"/>
<path d="M48.5 27a11 11 0 0 1 6-6" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".55" fill="none"/>'''

CUBE = '''
<g filter="url(#nkOs)"><path d="M48 20 70 31v25L48 67 26 56V31z" fill="url(#nkBd)"/></g>
<path d="M48 20 70 31 48 42 26 31z" fill="url(#nkBt)"/><path d="M26 31l22 11v25L26 56z" fill="url(#nkB)"/>
<path d="M26 31l22 11 22-11" fill="none" stroke="#EAF3FF" stroke-width="1.3" opacity=".9"/>
<path d="M37 25.5l22 11v6" fill="none" stroke="#fff" stroke-width="2.4" opacity=".55" stroke-linecap="round"/>'''
G['cube'] = CUBE
G['stock'] = CUBE + '''
<g filter="url(#nkOs)"><circle cx="66" cy="66" r="12" fill="#fff"/><circle cx="66" cy="66" r="9.5" fill="url(#nkR)"/></g><ellipse cx="63" cy="62" rx="5" ry="2.6" fill="#fff" opacity=".3"/><path d="M66 60.5v6.5" stroke="#fff" stroke-width="2.8" stroke-linecap="round"/><circle cx="66" cy="71" r="1.7" fill="#fff"/>'''

G['log'] = '''
<g filter="url(#nkOs)"><rect x="20" y="22" width="52" height="48" rx="9" fill="url(#nkPaper)"/></g>
<rect x="20.6" y="22.6" width="50.8" height="46.8" rx="8.4" fill="none" stroke="#DCE9E1" stroke-width="1.2"/>
<circle cx="31" cy="34" r="5.5" fill="url(#nkG)"/><text x="31" y="36.3" font-family="Inter,Arial,sans-serif" font-size="6.6" font-weight="800" fill="#fff" text-anchor="middle">A</text><rect x="40" y="31" width="20" height="3.6" rx="1.8" fill="#C5D9CC"/><rect x="40" y="36" width="12" height="2.6" rx="1.3" fill="#E1EAE4"/>
<circle cx="31" cy="46" r="5.5" fill="url(#nkB)"/><text x="31" y="48.3" font-family="Inter,Arial,sans-serif" font-size="6.6" font-weight="800" fill="#fff" text-anchor="middle">J</text><rect x="40" y="43" width="16" height="3.6" rx="1.8" fill="#C5D9CC"/><rect x="40" y="48" width="10" height="2.6" rx="1.3" fill="#E1EAE4"/>
<circle cx="31" cy="58" r="5.5" fill="url(#nkY)"/><text x="31" y="60.3" font-family="Inter,Arial,sans-serif" font-size="6.6" font-weight="800" fill="#fff" text-anchor="middle">L</text><rect x="40" y="55" width="18" height="3.6" rx="1.8" fill="#C5D9CC"/><rect x="40" y="60" width="8" height="2.6" rx="1.3" fill="#E1EAE4"/>
<g filter="url(#nkOs)"><circle cx="67" cy="66" r="12" fill="#fff"/><circle cx="67" cy="66" r="9.5" fill="url(#nkG)"/></g><path d="M67 60.5V66l3.6 2.4" stroke="#fff" stroke-width="2.3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'''

PHONE = '''<g filter="url(#nkOs)"><rect x="{x}" y="{y}" width="30" height="56" rx="8" fill="url(#nkSl)"/></g>
<rect x="{sx}" y="{sy}" width="24" height="44" rx="4" fill="url(#nkScr)"/><rect x="{nx}" y="{ny}" width="9" height="2.4" rx="1.2" fill="#0B1220"/>
<path d="M{sx} {gy}l24-14v-6H{sx}z" fill="#fff" opacity=".35"/>'''
def phone(x, y):
    return PHONE.format(x=x, y=y, sx=x + 3, sy=y + 6, nx=x + 10.5, ny=y + 2.4, gy=y + 26)
G['noapp'] = phone(31, 18) + '''
<g fill="none" stroke="url(#nkG)" stroke-width="3.2" stroke-linecap="round"><path d="M43.5 47.5l-2.4 2.4a4.2 4.2 0 0 1-6-6l2.4-2.4"/><path d="M48.5 42.5l2.4-2.4a4.2 4.2 0 0 0-6-6l-2.4 2.4"/><path d="M41.5 44.5l5-5"/></g>
<g filter="url(#nkOs)"><circle cx="64" cy="66" r="12" fill="#fff"/><circle cx="64" cy="66" r="9.5" fill="url(#nkG)"/></g><path d="m59.6 66.2 3 3 5.6-6.2" stroke="#fff" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'''

G['shield'] = '''
<g filter="url(#nkOs)"><path d="M48 18 25 26.5V44c0 14.5 9.6 24.6 23 31 13.4-6.4 23-16.5 23-31V26.5z" fill="url(#nkGd)"/></g>
<path d="M48 23 29.5 30v14c0 12 7.8 20.4 18.5 25.8C58.7 64.4 66.5 56 66.5 44V30z" fill="url(#nkG)"/>
<path d="M48 23 29.5 30v14c0 12 7.8 20.4 18.5 25.8z" fill="#fff" opacity=".14"/>
<path d="M44.6 57V35h6.2a5.9 5.9 0 0 1 0 11.8h-6.2" fill="none" stroke="#fff" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M40 39.6h17M40 43.6h17" stroke="#fff" stroke-width="2.3" stroke-linecap="round"/>'''

G['signal'] = phone(22, 20) + '''
<circle cx="37" cy="49" r="6.5" fill="url(#nkG)"/><path d="m34.2 49.2 2 2 3.8-4.2" stroke="#fff" stroke-width="1.9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<g fill="none" stroke="url(#nkB)" stroke-linecap="round"><path d="M58 40a11 11 0 0 1 0 16" stroke-width="4"/><path d="M64.5 34a20 20 0 0 1 0 28" stroke-width="4"/><path d="M71 28a29 29 0 0 1 0 40" stroke-width="4" opacity=".45"/></g>'''

G['lock'] = '''
<path d="M36 44v-8a12 12 0 0 1 24 0v8" fill="none" stroke="url(#nkSv)" stroke-width="6" stroke-linecap="round"/>
<g filter="url(#nkOs)"><rect x="26" y="41" width="44" height="33" rx="9" fill="url(#nkG)"/></g>
<rect x="26" y="41" width="44" height="10" rx="5" fill="#fff" opacity=".2"/>
<circle cx="48" cy="55" r="4.4" fill="#fff"/><rect x="46.3" y="56" width="3.4" height="9" rx="1.7" fill="#fff"/>'''

G['later'] = '''
<g transform="rotate(-7 46 38)" filter="url(#nkOs)"><rect x="29" y="18" width="34" height="38" rx="6" fill="url(#nkPaper)"/><rect x="29" y="18" width="34" height="8" rx="4" fill="url(#nkG)"/><rect x="34" y="31" width="20" height="3.6" rx="1.8" fill="#C5D9CC"/><rect x="34" y="37.5" width="14" height="3.6" rx="1.8" fill="#C5D9CC"/></g>
<g filter="url(#nkOs)"><path d="M20 50h15l4 7h18l4-7h15v14a8 8 0 0 1-8 8H28a8 8 0 0 1-8-8z" fill="url(#nkB)"/></g>
<path d="M20 50h15l4 7h18l4-7h15v4H61l-4 7H39l-4-7H20z" fill="#fff" opacity=".22"/>
<g filter="url(#nkOs)"><circle cx="67" cy="30" r="11" fill="#fff"/><circle cx="67" cy="30" r="8.6" fill="url(#nkY)"/></g><path d="M67 25.4V30l3 2" stroke="#fff" stroke-width="2.1" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'''

G['cart'] = '''
<rect x="38" y="22" width="13" height="13" rx="3" fill="url(#nkY)"/><rect x="52" y="25" width="12" height="10" rx="3" fill="url(#nkB)"/>
<path d="M19 26h7.5l8 32h29" fill="none" stroke="url(#nkGd)" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
<g filter="url(#nkOs)"><path d="M30.5 33h41l-5.4 20H35.4z" fill="url(#nkG)"/></g>
<path d="M31.5 33h39l-1.4 5H32.8z" fill="#fff" opacity=".3"/><path d="M44 37v12M53 37v12M62 37v12" stroke="#fff" stroke-width="2" opacity=".6" stroke-linecap="round"/>
<circle cx="39" cy="66" r="5.4" fill="url(#nkSl)"/><circle cx="60" cy="66" r="5.4" fill="url(#nkSl)"/><circle cx="39" cy="66" r="1.9" fill="#fff"/><circle cx="60" cy="66" r="1.9" fill="#fff"/>'''

def coin(cx, cy):
    return f'<rect x="{cx-14}" y="{cy}" width="28" height="6" fill="url(#nkYs)"/><ellipse cx="{cx}" cy="{cy+6}" rx="14" ry="4.6" fill="#D98700"/><ellipse cx="{cx}" cy="{cy}" rx="14" ry="4.6" fill="url(#nkYt)" stroke="#E8A30F" stroke-width=".8"/>'
G['coins'] = '<g filter="url(#nkOs)">' + coin(37, 62) + coin(37, 55) + coin(37, 48) + '</g>' + '''
<g filter="url(#nkOs)"><circle cx="58" cy="47" r="16" fill="url(#nkYd)"/><circle cx="58" cy="45.6" r="13.4" fill="url(#nkY)"/></g>
<circle cx="58" cy="45.6" r="10" fill="none" stroke="#FFE88A" stroke-width="1.2"/>
<path d="M55 54V38h4.6a4.3 4.3 0 0 1 0 8.6H55" fill="none" stroke="#fff" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M51.5 41.4h13M51.5 44.4h13" stroke="#fff" stroke-width="1.7" stroke-linecap="round"/>
<path d="M47 41a12 12 0 0 1 7-7" stroke="#fff" stroke-width="2.2" stroke-linecap="round" opacity=".55" fill="none"/>'''

G['chart'] = '''
<g filter="url(#nkOs)"><rect x="25" y="52" width="11" height="20" rx="3.5" fill="url(#nkG)"/><rect x="40" y="42" width="11" height="30" rx="3.5" fill="url(#nkG)"/><rect x="55" y="32" width="11" height="40" rx="3.5" fill="url(#nkG)"/></g>
<rect x="27" y="54" width="3" height="15" rx="1.5" fill="#fff" opacity=".35"/><rect x="42" y="44" width="3" height="25" rx="1.5" fill="#fff" opacity=".35"/><rect x="57" y="34" width="3" height="35" rx="1.5" fill="#fff" opacity=".35"/>
<path d="M23 44 36 33l9 5 22-17" fill="none" stroke="url(#nkY)" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M58 20h10v10" fill="none" stroke="url(#nkY)" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round"/>'''

G['report'] = '''
<g filter="url(#nkOs)"><path d="M30 20h26l12 12v36a6 6 0 0 1-6 6H30a6 6 0 0 1-6-6V26a6 6 0 0 1 6-6z" fill="url(#nkPaper)"/></g>
<path d="M56 20v8a4 4 0 0 0 4 4h8z" fill="#D5E6DB"/>
<rect x="31" y="54" width="7" height="12" rx="2" fill="url(#nkG)"/><rect x="41" y="47" width="7" height="19" rx="2" fill="url(#nkG)"/><rect x="51" y="40" width="7" height="26" rx="2" fill="url(#nkG)"/>
<rect x="31" y="30" width="18" height="3.6" rx="1.8" fill="#C5D9CC"/><rect x="31" y="36.5" width="12" height="3.6" rx="1.8" fill="#DCE8E0"/>'''

G['route'] = '''
<g filter="url(#nkOs)"><path d="M20 30l17-6 22 6 17-6v42l-17 6-22-6-17 6z" fill="url(#nkMap)"/></g>
<path d="M37 24v42M59 30v42" stroke="#fff" stroke-width="1.6" opacity=".7"/>
<path d="M29 60c8-2 10-12 18-12s9 6 14-2" fill="none" stroke="#0B3B22" stroke-width="2.6" stroke-linecap="round" stroke-dasharray="1 5"/>
<circle cx="29" cy="60" r="4" fill="url(#nkG)" stroke="#fff" stroke-width="1.6"/>
<g filter="url(#nkOs)"><path d="M62 19a9 9 0 0 1 9 9c0 6.5-9 15-9 15s-9-8.5-9-15a9 9 0 0 1 9-9z" fill="url(#nkR)"/></g><circle cx="62" cy="28" r="3.4" fill="#fff"/>'''

# "before Nifti" glyphs (on rose tiles)
G['chats'] = '''
<g filter="url(#nkOs)"><path d="M22 24h26a8 8 0 0 1 8 8v8a8 8 0 0 1-8 8H32l-7 6v-6.3A8 8 0 0 1 20 40v-8a8 8 0 0 1 2-8z" fill="url(#nkPu)"/></g>
<g filter="url(#nkOs)"><path d="M44 38h22a8 8 0 0 1 8 8v8a8 8 0 0 1-8 8v6l-7-6H44a8 8 0 0 1-8-8v-8a8 8 0 0 1 8-8z" fill="url(#nkG)"/></g>
<circle cx="46" cy="50" r="2.3" fill="#fff"/><circle cx="54" cy="50" r="2.3" fill="#fff"/><circle cx="62" cy="50" r="2.3" fill="#fff"/>
<rect x="27" y="31" width="20" height="3.4" rx="1.7" fill="#fff" opacity=".85"/><rect x="27" y="37" width="12" height="3.4" rx="1.7" fill="#fff" opacity=".6"/>
<g filter="url(#nkOs)"><circle cx="69" cy="26" r="9" fill="url(#nkR)"/></g><text x="69" y="29.4" font-family="Inter,Arial,sans-serif" font-size="9" font-weight="900" fill="#fff" text-anchor="middle">12</text>'''

G['notebook'] = '''
<g filter="url(#nkOs)"><rect x="28" y="20" width="38" height="50" rx="6" fill="url(#nkY)"/></g>
<rect x="28" y="20" width="9" height="50" rx="4" fill="#D98700" opacity=".55"/>
<g fill="#5B3A00" opacity=".55"><circle cx="32.5" cy="28" r="1.6"/><circle cx="32.5" cy="38" r="1.6"/><circle cx="32.5" cy="48" r="1.6"/><circle cx="32.5" cy="58" r="1.6"/></g>
<rect x="42" y="30" width="18" height="3.4" rx="1.7" fill="#fff" opacity=".8"/><rect x="42" y="37" width="14" height="3.4" rx="1.7" fill="#fff" opacity=".6"/><rect x="42" y="44" width="16" height="3.4" rx="1.7" fill="#fff" opacity=".6"/>
<g filter="url(#nkOs)"><circle cx="66" cy="66" r="12" fill="#fff"/><circle cx="66" cy="66" r="9.5" fill="url(#nkR)"/></g><text x="66" y="70.4" font-family="Inter,Arial,sans-serif" font-size="12" font-weight="900" fill="#fff" text-anchor="middle">?</text>'''

G['shelf'] = '''
<g filter="url(#nkOs)"><rect x="20" y="20" width="56" height="52" rx="7" fill="url(#nkPaper)"/></g>
<rect x="20.6" y="20.6" width="54.8" height="50.8" rx="6.4" fill="none" stroke="#E4D6D6" stroke-width="1.2"/>
<rect x="24" y="42" width="48" height="4" rx="2" fill="#CBD5E1"/><rect x="24" y="64" width="48" height="4" rx="2" fill="#CBD5E1"/>
<rect x="29" y="30" width="10" height="12" rx="2" fill="url(#nkB)"/><rect x="29" y="52" width="10" height="12" rx="2" fill="none" stroke="#C9B9B9" stroke-width="1.6" stroke-dasharray="3 2.6"/><rect x="43" y="52" width="10" height="12" rx="2" fill="none" stroke="#C9B9B9" stroke-width="1.6" stroke-dasharray="3 2.6"/><rect x="43" y="30" width="10" height="12" rx="2" fill="none" stroke="#C9B9B9" stroke-width="1.6" stroke-dasharray="3 2.6"/>
<g filter="url(#nkOs)"><circle cx="66" cy="66" r="12" fill="#fff"/><circle cx="66" cy="66" r="9.5" fill="url(#nkR)"/></g><path d="m62.3 62.3 7.4 7.4M69.7 62.3l-7.4 7.4" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/>'''

G['tag'] = '''
<g filter="url(#nkOs)"><path d="M24 30v-6a4 4 0 0 1 4-4h18.3a4 4 0 0 1 2.8 1.2L72 44a4 4 0 0 1 0 5.6L53.6 68a4 4 0 0 1-5.6 0L25.2 45.2a4 4 0 0 1-1.2-2.8z" fill="url(#nkY)"/></g>
<circle cx="34" cy="30" r="4" fill="#fff"/><path d="M38 44l12-12" stroke="#fff" stroke-width="3" opacity=".55" stroke-linecap="round"/>
<g filter="url(#nkOs)"><circle cx="66" cy="66" r="12" fill="#fff"/><circle cx="66" cy="66" r="9.5" fill="url(#nkR)"/></g><text x="66" y="70.4" font-family="Inter,Arial,sans-serif" font-size="12" font-weight="900" fill="#fff" text-anchor="middle">?</text>'''

DEFS = '''<defs>
<linearGradient id="nkTg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#E2F3E8"/></linearGradient>
<linearGradient id="nkTr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#FDE9E7"/></linearGradient>
<linearGradient id="nkGl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFFFF" stop-opacity=".95"/><stop offset="1" stop-color="#FFFFFF" stop-opacity="0"/></linearGradient>
<linearGradient id="nkG" x1="0" y1="0" x2=".8" y2="1"><stop offset="0" stop-color="#5EE391"/><stop offset=".55" stop-color="#1FAE57"/><stop offset="1" stop-color="#0E8240"/></linearGradient>
<linearGradient id="nkGd" x1="0" y1="0" x2=".8" y2="1"><stop offset="0" stop-color="#25A85C"/><stop offset="1" stop-color="#0A5E2E"/></linearGradient>
<linearGradient id="nkY" x1="0" y1="0" x2=".8" y2="1"><stop offset="0" stop-color="#FFE68A"/><stop offset=".5" stop-color="#FBC22E"/><stop offset="1" stop-color="#EE9A00"/></linearGradient>
<linearGradient id="nkYd" x1="0" y1="0" x2=".8" y2="1"><stop offset="0" stop-color="#F7B812"/><stop offset="1" stop-color="#D27C00"/></linearGradient>
<linearGradient id="nkYs" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#DE9306"/><stop offset=".4" stop-color="#FFD150"/><stop offset="1" stop-color="#D98700"/></linearGradient>
<radialGradient id="nkYt" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#FFF8CC"/><stop offset=".6" stop-color="#FCD34D"/><stop offset="1" stop-color="#F4B000"/></radialGradient>
<linearGradient id="nkB" x1="0" y1="0" x2=".8" y2="1"><stop offset="0" stop-color="#8CC2FF"/><stop offset=".5" stop-color="#3B82F6"/><stop offset="1" stop-color="#1F55D9"/></linearGradient>
<linearGradient id="nkBd" x1="0" y1="0" x2=".8" y2="1"><stop offset="0" stop-color="#2D66E3"/><stop offset="1" stop-color="#173C9F"/></linearGradient>
<linearGradient id="nkBt" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#DCEBFF"/><stop offset="1" stop-color="#8FBCFF"/></linearGradient>
<linearGradient id="nkR" x1="0" y1="0" x2=".8" y2="1"><stop offset="0" stop-color="#FF9A9A"/><stop offset=".5" stop-color="#EF4444"/><stop offset="1" stop-color="#C21F1F"/></linearGradient>
<linearGradient id="nkPu" x1="0" y1="0" x2=".8" y2="1"><stop offset="0" stop-color="#A99BFF"/><stop offset="1" stop-color="#6650E6"/></linearGradient>
<linearGradient id="nkSl" x1="0" y1="0" x2=".7" y2="1"><stop offset="0" stop-color="#46536A"/><stop offset="1" stop-color="#111827"/></linearGradient>
<linearGradient id="nkScr" x1="0" y1="0" x2=".6" y2="1"><stop offset="0" stop-color="#F6FFF9"/><stop offset="1" stop-color="#CDEFD9"/></linearGradient>
<linearGradient id="nkSv" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#E2E8F0"/><stop offset="1" stop-color="#8E9BAE"/></linearGradient>
<linearGradient id="nkPaper" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#EEF4F0"/></linearGradient>
<linearGradient id="nkMap" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#E9F8EE"/><stop offset="1" stop-color="#BFE6CD"/></linearGradient>
<linearGradient id="nkSpark" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFE45C"/><stop offset="1" stop-color="#F5B800"/></linearGradient>
<filter id="nkTs" x="-25%" y="-25%" width="150%" height="160%"><feDropShadow dx="0" dy="4" stdDeviation="3.2" flood-color="#0E4D2A" flood-opacity=".15"/></filter>
<filter id="nkOs" x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx="0" dy="2.5" stdDeviation="2.2" flood-color="#0B3B1E" flood-opacity=".22"/></filter>
</defs>
<symbol id="nkTile" viewBox="0 0 96 96"><g filter="url(#nkTs)"><rect x="9" y="7" width="78" height="78" rx="24" fill="url(#nkTg)"/></g><rect x="9.8" y="7.8" width="76.4" height="76.4" rx="23.2" fill="none" stroke="#fff" stroke-width="1.6"/><path d="M9 33A26 26 0 0 1 35 7h26a26 26 0 0 1 26 26z" fill="url(#nkGl)" opacity=".75"/></symbol>
<symbol id="nkTileR" viewBox="0 0 96 96"><g filter="url(#nkTs)"><rect x="9" y="7" width="78" height="78" rx="24" fill="url(#nkTr)"/></g><rect x="9.8" y="7.8" width="76.4" height="76.4" rx="23.2" fill="none" stroke="#fff" stroke-width="1.6"/><path d="M9 33A26 26 0 0 1 35 7h26a26 26 0 0 1 26 26z" fill="url(#nkGl)" opacity=".75"/></symbol>
<symbol id="nfiSpk" viewBox="0 0 50 50"><g fill="none" stroke="url(#nkSpark)" stroke-width="5.5" stroke-linecap="round"><path d="M31 27 24 8"/><path d="M26 33 8 22"/><path d="M25 42 5 41"/></g></symbol>
'''
ROSE = {'chats', 'notebook', 'shelf', 'tag'}

def build():
    out = ['<svg class="nfL-defs" width="0" height="0" aria-hidden="true" focusable="false">', DEFS]
    for k, body in G.items():
        out.append(f'<symbol id="nkg-{k}" viewBox="0 0 96 96">{body.strip()}</symbol>')
        tile = 'nkTileR' if k in ROSE else 'nkTile'
        out.append(f'<symbol id="nk-{k}" viewBox="0 0 96 96"><use href="#{tile}"/><g transform="translate(48 46) scale(.9) translate(-48 -48)"><use href="#nkg-{k}"/></g></symbol>')
    out.append('</svg>')
    return '\n'.join(out)

if __name__ == '__main__':
    import sys
    open(sys.argv[1], 'w').write(build())
