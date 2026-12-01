"""Install HOME V4 over the established V3 preview without editing frozen www."""
import argparse
from pathlib import Path
import re
import shutil


SCRIPTS = Path(__file__).resolve().parent
ARTWORK = SCRIPTS.parent / 'artwork' / 'home-v4'
CARDS = {
    'kvk': ('KvK Preparation', 'Strategy & Battle Readiness', False),
    'territory': ('Territory Control', 'Outposts & Reports', True),
    'transfer': ('Transfer Scouting', 'Recruitment & Transfers', True),
    'alliance': ('Alliance Comparison', 'Alliance Strength & Rankings', False),
    'kingdom': ('Kingdom Scout', 'Kingdom & Opponent Intelligence', False),
    'player': ('Player Intelligence', 'Player Analysis & True Power', False),
    'battle': ('Battle Operations', 'Rallies, Tactics & Simulations', False),
    'development': ('Development Center', 'Progression & Optimization', False),
}


def replace_once(text, old, new):
    if text.count(old) != 1:
        raise ValueError(f'Unexpected staging source at {old[:90]!r}')
    return text.replace(old, new)


def card_copy(key):
    title, subtitle, ready = CARDS[key]
    subtitle = subtitle.replace('&', '&amp;')
    availability = '' if ready else '<span class="phx-home-pending" data-v4-text="pending">Integration pending</span>'
    return (
        f'<span class="phx-home-card-copy"><strong data-v4-text="{key}Title">{title}</strong>'
        f'<small data-v4-text="{key}Subtitle">{subtitle}</small>{availability}</span>'
    )


def integrate(web_root):
    index = web_root / 'index.html'
    html = index.read_text(encoding='utf-8')
    if html.count('data-phx-header="v3"') != 1:
        raise ValueError('HOME V4 requires the verified V3 header')
    html = replace_once(html, 'id="phx-r6-home"', 'id="phx-r6-home" data-home-layout="v4"')
    html = replace_once(html, '<option value="de">DE</option><option value="en">EN</option>',
                        '<option value="en">EN</option><option value="de">DE</option>')
    html = replace_once(html, "alliance:'NXS',language:'de'", "alliance:'NXS',language:'en'")
    html = replace_once(html, "profile.language||'de'", "['en','de','fr'].includes(profile.language)?profile.language:'en'")
    html = replace_once(html, "language.value : 'de'", "language.value : 'en'")

    start = html.index('<section class="phx-home-command"')
    end = html.index('</section>', start)
    cards = html[start:end]
    cards = replace_once(cards, '>Command Center</h2>', ' data-v4-text="command">Command Center</h2>')
    for key in list(CARDS)[:4]:
        pattern = rf'(data-home-card="{key}"[^>]*>\s*<svg[^\n]*\n\s*)<span class="phx-home-card-copy">.*?</span>'
        cards, changes = re.subn(pattern, lambda match: match[1] + card_copy(key), cards, count=1)
        if changes != 1:
            raise ValueError(f'Missing original HOME tile {key}')
    new_cards = []
    for key in list(CARDS)[4:]:
        new_cards.append(
            f'<div class="phx-home-card phx-home-card-new" data-home-card="{key}">'
            f'<img class="phx-home-card-scene" src="./home-v4/{key}-scene.webp" alt="">'
            f'<img class="phx-home-card-emblem" src="./home-v4/{key}-emblem.webp" alt="">'
            f'{card_copy(key)}</div>'
        )
    footer = '      </div>\n    '
    if not cards.endswith(footer):
        raise ValueError('Missing HOME grid closing tag')
    cards = cards[:-len(footer)] + '\n'.join(new_cards) + '\n' + footer
    html = html[:start] + cards + html[end:]
    html = replace_once(html, '</head>', '<link rel="stylesheet" href="./phx-home-v4.css">\n</head>')
    html = replace_once(html, '</body>', '<script src="./phx-home-v4.js" defer></script>\n</body>')
    index.write_text(html, encoding='utf-8')

    # The existing Transfer bridge owns both routes. Keep its original click and
    # history behavior while retaining the approved V4 subtitle.
    transfer = web_root / 'phx-pylon-transfer.js'
    js = transfer.read_text(encoding='utf-8')
    old = """    const subtitle = shortcut.querySelector('[data-home-text="pending"]');
    subtitle.removeAttribute('data-home-text');
    subtitle.textContent = 'PYLON IX';
"""
    js = replace_once(js, old, '')
    js = replace_once(js, "  atlas.textContent = 'Outpost Atlas';", "  atlas.dataset.v4Text = 'atlas';")
    js = replace_once(js, "  transfer.textContent = 'Transfer Scouting';", "  transfer.dataset.v4Text = 'transferTitle';")
    transfer.write_text(js, encoding='utf-8')

    # Attach a read-only membership adapter to the active profile request. Use
    # the same issuer, access token, refresh flow and stale-response guard.
    live = web_root / 'phx-war-room-live.js'
    js = live.read_text(encoding='utf-8')
    js = replace_once(js, '    renderIdentity(null);\n', """    document.dispatchEvent(new Event('phx:home-membership-cleared'));
    renderIdentity(null);
""")
    js = replace_once(js, '  async function loadProfile() {', """  async function lookupMembership(token, current) {
    try {
      const identity = await request('/auth/v1/user', { token });
      const id = identity.data?.id;
      if (current !== operation || identity.status !== 200 ||
          typeof id !== 'string' || !/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(id)) return;
      const membership = await request('/rest/v1/nxs_memberships?select=role,scouting_role,active,expires_at&user_id=eq.' + id, { token });
      if (current !== operation || membership.status !== 200 ||
          !Array.isArray(membership.data) || membership.data.length !== 1) return;
      document.dispatchEvent(new CustomEvent('phx:home-membership', { detail: membership.data[0] }));
    } catch {
      // An unavailable membership leaves the role and LED unverified.
    }
  }

  async function loadProfile() {""")
    js = replace_once(js, "    refresh.disabled = true;\n    try {\n      let token = await session.token();",
                      "    refresh.disabled = true;\n    let token;\n    try {\n      token = await session.token();")
    js = replace_once(js, '      if (current === operation) refresh.disabled = false;',
                      '''      if (current === operation) {
        refresh.disabled = false;
        if (token && session.currentToken()) void lookupMembership(token, current);
      }''')
    live.write_text(js, encoding='utf-8')

    for name in ('phx-home-v4.css', 'phx-home-v4.js'):
        shutil.copyfile(SCRIPTS / name, web_root / name)
    shutil.copytree(ARTWORK, web_root / 'home-v4', ignore=shutil.ignore_patterns('*.sha256'))


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('web_root', type=Path)
    integrate(parser.parse_args().web_root)
