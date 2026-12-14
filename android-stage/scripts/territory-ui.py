"""Apply the function-shell presentation to a copy of the Outpost Live build."""
import argparse
import base64
from pathlib import Path
import re
import shutil
import subprocess


def replace(source, old, new):
    if source.count(old) != 1:
        raise ValueError(f'Expected a single match for {old[:90]}')
    return source.replace(old, new)


def apply_shell(html):
    html = replace(html, '</head>', '<link rel="stylesheet" href="./territory-ui.css">\n</head>')
    html = replace(html, '<nav aria-label="Territory Module">',
                   '<nav aria-label="Territory Module" id="territory-function-menu" popover>')
    for target in ('home', 'map', 'report'):
        html = replace(html, f'id="b-{target}">', f'id="b-{target}" type="button" '
                       'popovertarget="territory-function-menu" popovertargetaction="hide">')

    back = '<button data-back="home">← Outposts &amp; Reports</button>'
    menu = ('<button class="territory-menu-toggle" type="button" aria-label="Menu" '
            'popovertarget="territory-function-menu"></button>')
    for title in ('<strong>Outpost Map 2.0</strong>', '<h2>Outpost Reports</h2>'):
        old = '<div class="context">' + back
        old += title + '</div>' if title.startswith('<strong>') else '</div>' + title
        header = ('<div class="context territory-function-header">' + menu
                  + '<div class="territory-function-title">'
                  + '<span class="territory-function-helm" aria-hidden="true"></span>'
                  + title + '</div>' + back + '</div>')
        html = replace(html, old, header)
    return html


parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('baseline', type=Path)
parser.add_argument('candidate', type=Path)
args = parser.parse_args()
source = (args.baseline / 'index.html').read_text(encoding='utf-8')
art = re.search(r'<img alt="Territory Control fortress[^"]*" draggable="false" '
                r'src="data:image/png;base64,([^"]+)"', source)
if not art:
    raise ValueError('Frozen Territory Control artwork is missing')

shutil.copytree(args.baseline, args.candidate)
(args.candidate / 'index.html').write_text(apply_shell(source), encoding='utf-8')
shutil.copyfile(Path(__file__).with_suffix('.css'), args.candidate / 'territory-ui.css')
# Derive only the function emblem from the existing artwork. The source remains intact.
subprocess.run(['convert', 'png:-', '-crop', '380x136+322+0', '+repage', '-strip',
                '-quality', '90', str(args.candidate / 'territory-function-helm.webp')],
               input=base64.b64decode(art[1], validate=True), check=True)
