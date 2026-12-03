"""Install the approved Royal Obsidian HOME layer over the V4 staging build."""
import argparse
from pathlib import Path
import re
import shutil
import subprocess



SCRIPTS = Path(__file__).resolve().parent
REPO = SCRIPTS.parents[1]
FREEZE = REPO / 'docs/project-control/freezes/royal-obsidian-v1.0'
VERSION = 'PHX-HOME-V4.1-ROYAL-OBSIDIAN'
SCOUT = 'https://kvk-operations-v2-20261129.nexus-phalanx-kvk-test.pages.dev/'
TOOLS = {
    'battle': 'phalanx-robust-optimizer-alpha28-2026-10-12.html',
    'development': 'hero-intelligence-shard-calculator-v4-2026-10-12.html',
}
ROUTE_BOOT = """<script id="phx-initial-route">
  (() => {
    const root = document.documentElement;
    function selectSurface() {
      const hash = location.hash;
      return root.dataset.phxSurface = hash === '' || hash === '#phalanx-home' ? 'home'
        : hash === '#war-room' ? 'war' : 'module';
    }
    window.phxSelectSurface = selectSurface;
    window.addEventListener('hashchange', selectSurface);
    window.addEventListener('popstate', selectSurface);
    selectSurface();
  })();
</script>"""


def replace_once(text, old, new):
    if text.count(old) != 1:
        raise ValueError(f'Unexpected staging source at {old[:90]!r}')
    return text.replace(old, new)


def add_module_link(html, key, destination, status):
    pattern = rf'(<div class="phx-home-card[^"]*" data-home-card="{key}")(>.*?)(</div>)'
    html, count = re.subn(
        pattern,
        lambda match: (
            match[1].replace('<div', '<a', 1) + f' href="{destination}"' +
            match[2].replace('data-v4-text="pending">Integration pending',
                             f'data-v4-text="{status}">') + '</a>'
        ),
        html,
        count=1,
        flags=re.S,
    )
    if count != 1:
        raise ValueError(f'Cannot bind the existing {key} module')
    return html


def integrate(root):
    index = root / 'index.html'
    html = index.read_text(encoding='utf-8')
    html = replace_once(html, '<title>PHALANX A039 · Territory Control · Canonical Scene + Functional PYLON</title>',
                        ROUTE_BOOT + '<title>NEXUS PHALANX</title>')
    html = replace_once(html, '</head>', '<link rel="stylesheet" href="./phx-home-v41.css">\n</head>')
    html = replace_once(html, 'data-home-version="PHX-007-R15-EXPERIMENTAL"', f'data-home-version="{VERSION}"')
    html = replace_once(html, '<footer>PHALANX A039-R2 · Isolierte Alpha · kein Deployment</footer>', '')
    html = replace_once(html, 'const visible = location.hash === \'\' || location.hash === \'#phalanx-home\';',
                        "const visible = window.phxSelectSurface() === 'home';")
    # HOME and War Room are owned by the outer router. Keep the module router
    # installed, but don't apply its legacy Territory fallback on those routes.
    html = replace_once(html, "function apply(view){const valid=",
                        "function apply(view){if(window.phxSelectSurface() !== 'module'){delete document.body.dataset.view;return}const valid=")
    html = replace_once(html, "const defaults={name:'FaQu',level:'27',image:'',scale:100,x:50,y:50,kingdom:'1885',alliance:'NXS',language:'en'};",
                        "const defaults={name:'',level:'',image:'',scale:100,x:50,y:50,kingdom:'',alliance:'',language:'en'};")
    for value in ('FaQu', '27', '1885', 'NXS'):
        html, count = re.subn(rf'(<input id="phx-r1[01]-input-(?:name|level|kingdom|alliance)"[^>]*?) value="{value}"', r'\1', html, count=1)
        if count != 1:
            raise ValueError(f'Expected legacy preview value {value!r}')

    html = add_module_link(html, 'kingdom', SCOUT, 'scoutPreview')
    for key, filename in TOOLS.items():
        html = add_module_link(html, key, f'./preview/{filename}', 'battleTool' if key == 'battle' else 'developmentTool')
        (root / 'preview').mkdir(exist_ok=True)
        source = REPO / 'preview' / filename
        destination = root / 'preview' / filename
        if key == 'development':
            # Fix the existing calculator's parse error only in the preview copy.
            calculator = replace_once(source.read_text(encoding='utf-8'),
                                      "Number(document.querySelector('#target').value,k=",
                                      "Number(document.querySelector('#target').value),k=")
            destination.write_text(calculator, encoding='utf-8')
        else:
            shutil.copyfile(source, destination)
    (root / 'src').mkdir(exist_ok=True)
    shutil.copyfile(REPO / 'src/phalanx-robust-engine-v1.js', root / 'src/phalanx-robust-engine-v1.js')

    index.write_text(html, encoding='utf-8')
    script_path = root / 'phx-home-v4.js'
    js = script_path.read_text(encoding='utf-8')
    js = replace_once(js, "    settings: ['Settings', 'Einstellungen', 'Paramètres'],", """    settings: ['Settings', 'Einstellungen', 'Paramètres'],
    language: ['Language', 'Sprache', 'Langue'],
    version: ['Version', 'Version', 'Version'],
    scoutPreview: ['Scout V2 preview', 'Scout-V2-Vorschau', 'Aperçu Scout V2'],
    battleTool: ['Rally & Joiner Optimizer', 'Rally- & Joiner-Optimierer', 'Optimiseur ralliement'],
    developmentTool: ['Hero Shard Calculator', 'Heldenfragment-Rechner', 'Calculateur de fragments'],""")
    js = replace_once(js, '  bar.prepend(pylonButton);', """  const emblem = document.createElement('img');
  emblem.className = 'phx-v41-pylon-icon';
  emblem.alt = '';
  emblem.src = './home-v41/pylon-original.webp';
  pylonButton.querySelector('.phx-home-pylon-icon').replaceWith(emblem);
  bar.prepend(pylonButton);""")
    js = replace_once(js, "  dialog.innerHTML = '<h2 id=\"phx-v4-settings-title\"></h2><button type=\"button\" class=\"phx-v4-close\"></button>';",
                      """  dialog.innerHTML = '<h2 id="phx-v4-settings-title"></h2><button type="button" class="phx-v4-close"></button>' +
    '<p class="phx-v41-version"><span></span> <code></code></p>';
  const languageLabel = language.closest('label');
  languageLabel.querySelector('span').removeAttribute('aria-hidden');
  dialog.append(languageLabel);
  dialog.querySelector('.phx-v41-version code').textContent = home.dataset.homeVersion;""")
    js = replace_once(js, '    close.textContent = text(\'close\');', """    close.textContent = text('close');
    languageLabel.querySelector('span').textContent = text('language');
    language.setAttribute('aria-label', text('language'));
    dialog.querySelector('.phx-v41-version span').textContent = text('version');""")
    script_path.write_text(js, encoding='utf-8')

    shutil.copyfile(SCRIPTS / 'phx-home-v41.css', root / 'phx-home-v41.css')
    art = root / 'home-v41'
    art.mkdir()
    for source, geometry, width, target in [
        ('a_wide_high_detail_comparison_image_with_three_ve.png', '500x60+1031+342', '700x', 'command-gate.webp'),
        ('PYLON_IX_ICON_FREEZE_ORIGINAL.png', '928x928+306+22', '180x', 'pylon-original.webp'),
    ]:
        subprocess.run(['convert', str(FREEZE / source), '-crop', geometry, '+repage',
                        '-resize', width, '-quality', '90', str(art / target)], check=True)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('web_root', type=Path)
    integrate(parser.parse_args().web_root)
