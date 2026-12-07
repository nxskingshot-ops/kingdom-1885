"""Add the approved entry to a generated V4.1 test build."""
import argparse
from pathlib import Path
import re
import shutil
import subprocess

from importlib import import_module

home_v41 = import_module('integrate-home-v41')
replace_once = home_v41.replace_once
ASSETS = Path(__file__).with_name('auth-v2')
CARD_ART = ASSETS.parents[1] / 'artwork' / 'home-v41-original'
HOME_CARDS = ('kvk', 'territory', 'transfer', 'alliance', 'kingdom', 'player', 'battle', 'development')
APP_MARKER = '<html lang='
GATE = '''<div id="phx-auth-gate">
  <p role="status">Checking your session…</p>
  <button type="button" data-auth-text="retry" hidden>Try again</button>
  <noscript>JavaScript is required to sign in to PHALANX.</noscript>
</div>'''


def scripts(prefix='./', standalone=False):
    names = ['phx-auth-config.js', 'phx-auth-text.js', 'phx-auth-v2.js']
    if standalone:
        names.insert(0, 'phx-war-room-session.js')
    return '\n'.join(f'<script src="{prefix}{name}" defer></script>' for name in names)


def protect_document(html, prefix):
    html = replace_once(html, APP_MARKER, '<html data-phx-locked lang=')
    html = replace_once(html, '</head>',
                        f'<link rel="stylesheet" href="{prefix}phx-auth-v2.css">\n</head>')
    return html


def strip_between(text, first, last):
    start = text.index(first)
    end = text.index(last, start)
    return text[:start] + text[end:]


def integrate_home_art(root, html):
    art = root / 'home-v41'
    reference = home_v41.FREEZE / 'a_wide_high_detail_comparison_image_with_three_ve.png'
    subprocess.run([
        'convert', str(reference), '-crop', '500x140+1031+342', '+repage',
        # Feather the transparent areas around the baked title and badge fragment.
        '(', '-size', '500x140', 'xc:white', '-fill', 'black',
        '-draw', 'rectangle 110,68 390,98 rectangle 8,0 90,8',
        '-blur', '0x2', ')',
        '-alpha', 'off', '-compose', 'CopyOpacity', '-composite', '-quality', '91',
        str(art / 'command-gate-full.webp')
    ], check=True)
    # Keep the flags and crest proportional. Widen only the two arch shoulders.
    banner = art / 'command-gate-full.webp'
    panels = [
        ('77x140+0+0', 77), ('101x140+77+0', 275), ('145x140+178+0', 145),
        ('100x140+323+0', 274), ('77x140+423+0', 77),
    ]
    command = ['convert']
    for crop, width in panels:
        command.extend(['(', str(banner), '-crop', crop, '+repage', '-resize', f'{width}x140!', ')'])
    subprocess.run(command + ['+append', '-quality', '91', str(art / 'command-gate-wide.webp')], check=True)

    # Preserve crest and flags at their source aspect ratios; stretch shoulders only.
    for i, (crop, _) in enumerate(panels):
        subprocess.run(['convert', str(banner), '-crop', crop, '+repage',
                        '-quality', '95', str(art / f'command-gate-panel-{i}.webp')], check=True)

    cards = iter(HOME_CARDS)

    def replace_card_art(match):
        key = match['key']
        if key != next(cards, None):
            raise ValueError(f'Unexpected HOME card order at {key}')
        scene = f'{key}-scene.webp'
        emblem = 'territory-tower-emblem.webp' if key == 'territory' else f'{key}-emblem.webp'
        for asset in (scene, emblem):
            shutil.copyfile(CARD_ART / asset, art / asset)
        return (
            match['card'] +
            f'<img class="phx-home-card-scene" src="./home-v41/{scene}" alt="">' +
            f'<img class="phx-home-card-emblem" src="./home-v41/{emblem}" alt="">'
        )

    html, count = re.subn(
        r'(?P<card><(?:a|button|div) [^>]*?class="phx-home-card(?: [^"]*)?" '
        r'data-home-card="(?P<key>[a-z]+)"[^>]*>).*?(?=<span class="phx-home-card-copy">)',
        replace_card_art, html, flags=re.S,
    )
    if count != len(HOME_CARDS):
        raise ValueError(f'Expected {len(HOME_CARDS)} HOME cards, found {count}')
    stylesheet = 'phx-home-ornament-v41.css'
    shutil.copyfile(ASSETS / 'phx-home-visual.css', root / stylesheet)
    html = replace_once(html, '</head>', f'<link rel="stylesheet" href="./{stylesheet}">\n</head>')
    heading = '<h2 id="phx-home-command-heading" tabindex="-1" data-v4-text="command">Command Center</h2>'
    panels_html = '<span class="phx-home-gate-panels" aria-hidden="true">' + ''.join(
        f'<img src="./home-v41/command-gate-panel-{i}.webp" alt="">' for i in range(5)
    ) + '</span>'
    return replace_once(html, heading, '<div class="phx-home-gate">' + panels_html + heading + '</div>')


def integrate(root):
    index = root / 'index.html'
    html = protect_document(index.read_text(encoding='utf-8'), './')
    html = integrate_home_art(root, html)
    live = root / 'phx-war-room-live.js'
    js = live.read_text(encoding='utf-8')
    config = js[js.index('  const regular ='):js.index('  const account =')]
    regular = 'data-phx-auth="regular"' in html
    config = replace_once(config, "document.currentScript?.dataset.phxAuth === 'regular'", str(regular).lower())
    (root / 'phx-auth-config.js').write_text(
        "(() => {\n  'use strict';\n" + config +
        "  window.PhxAuthConfig = Object.freeze({ projectRef, project, apiKey, recoveryRedirect: '' });\n})();\n",
        encoding='utf-8')
    for name in ('phx-auth-v2.js', 'phx-auth-v2.css', 'phx-auth-text.js'):
        shutil.copyfile(ASSETS / name, root / name)
    login = root / 'login'
    login.mkdir()
    entry = (ASSETS / 'login.html').read_text(encoding='utf-8')
    entry = replace_once(entry, 'href="./phx-auth-v2.css"', 'href="../phx-auth-v2.css"')
    (login / 'index.html').write_text(replace_once(entry, '<!-- PHX_AUTH_SCRIPTS -->',
                                                 scripts('../', standalone=True)), encoding='utf-8')

    anchor = '<script src="./phx-war-room-session.js" defer></script>'
    html = replace_once(html, anchor, anchor + '\n' + scripts())
    html = replace_once(html, '</body>', GATE + '\n</body>')
    index.write_text(html, encoding='utf-8')

    js = strip_between(js, '  // The generated build', '  const account =')
    js = strip_between(js, '    <form data-live-login>', '    <dl data-live-values hidden>')
    js = replace_once(js, "${regular ? 'Sign in with your PHALANX account.' : 'Sign in with your approved PHALANX test account.'}", 'Checking live data')
    js = replace_once(js, '    <div data-live-actions hidden>', '    <div data-live-actions>')
    js = replace_once(js, '      <button type="button" data-live-logout>Sign out</button>\n', '')
    js = strip_between(js, '  // HOME entry uses', '  const homeSection')
    js = replace_once(js, 'accountBar.append(homeDataStatus, homeLogin)', 'accountBar.append(homeDataStatus)')
    js = strip_between(js, "  homeLogin.addEventListener('click'", '  accountPanel.id')
    js = replace_once(js, '(form.hidden ? refresh : form.elements.email).focus', 'refresh.focus')
    js = replace_once(js, "  const form = el('login');\n", '')
    js = replace_once(js, "  const actions = el('actions');\n", '')
    js = strip_between(js, '  let tabStorage;', '  function renderIdentity')
    js = replace_once(js, '  function renderIdentity', """  const { request, token: accessToken, check, endAccess } = window.PhxAuthV2;
  let operation = 0;

  function renderIdentity""")
    js = strip_between(js, '  function showSignedOut', '  const timeFormat')
    js = replace_once(js, '    if (!session.currentToken()) return;\n', '')
    js = js.replace('await session.token(', 'await accessToken(')
    js = js.replace("showSignedOut('Session expired. Sign in again.')", "endAccess('expired')")
    js = replace_once(js, "      if (result.status === 401) return endAccess('expired');", """      if (result.status === 401) {
        const authenticated = await check();
        if (current !== operation) return;
        if (!authenticated) return endAccess('expired');
        token = null;
      }""")
    js = replace_once(js, 'if (token && session.currentToken())', 'if (token)')
    js = strip_between(js, "  form.addEventListener('submit'", '})();')
    js = replace_once(js, '})();', """  let userId;
  document.addEventListener('phx:auth-verified', event => {
    if (userId === event.detail.id) return;
    userId = event.detail.id;
    void loadProfile();
  });
  document.addEventListener('phx:auth-ended', () => {
    ++operation;
    userId = undefined;
    clearProfile();
    setDataStatus('Checking live data');
  });
  refresh.addEventListener('click', loadProfile);
})();""")
    live.write_text(js, encoding='utf-8')

    v4 = root / 'phx-home-v4.js'
    js = v4.read_text(encoding='utf-8')
    js = replace_once(js, "  const login = bar.querySelector('.phx-home-live-login');\n", '')
    js = replace_once(js, '  login.hidden = true;\n', '')
    js = replace_once(js, '  // Settings reuses the established account form and session controller.', '  // Settings and the War Room have separate account and dossier controls.')
    js = replace_once(js, '    dialog.append(account);\n    account.hidden = false;\n', '')
    js = replace_once(js, "    if (account.parentElement !== dialog) return;\n", '')
    js = replace_once(js, '  const accountOrigin = account.parentElement;\n', '')
    js = strip_between(js, "    translateAccountText(0);", '    settings.focus();')
    v4.write_text(js, encoding='utf-8')

    for tool in (root / 'preview').glob('*.html'):
        html = tool.read_text(encoding='utf-8')
        if '</head>' not in html:
            html = replace_once(html, '<meta charset=', '<head><meta charset=')
            html = replace_once(html, '</style><h1>', '</style></head><body><h1>')
            html = replace_once(html, '</html>', '</body></html>')
        html = protect_document(html, '../')
        html = replace_once(html, '</body>', GATE + '\n' + scripts('../', standalone=True) + '\n</body>')
        tool.write_text(html, encoding='utf-8')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('web_root', type=Path)
    integrate(parser.parse_args().web_root)
