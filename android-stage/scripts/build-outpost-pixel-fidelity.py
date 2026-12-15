"""Install verified Royal Obsidian artwork in an isolated V3.1 preview."""
from hashlib import sha256
from html import escape, unescape
from pathlib import Path
import re
import shutil
import subprocess
import sys

SCRIPTS = Path(__file__).resolve().parent
REFERENCE = SCRIPTS.parents[1] / 'docs/project-control/freezes/outpost-royal-obsidian-20261214/original.png'
REFERENCE_SHA256 = 'a2b9daafff5378df2d8e38eb16d62a3a0a8ed13ef8b19863859f24eee12acd93'

# Source pixel bounds (left, top, right, bottom) in the verified 1536 × 1024 PNG.
ARTWORK = {
    'header': (103, 39, 709, 116),
    'map-banner': (104, 162, 708, 325),
    'reports-banner': (827, 162, 1431, 371),
    'context-back': (113, 120, 361, 162),
    'context-map': (489, 120, 703, 162),
    'context-report': (1211, 120, 1426, 162),
    'timer-frame': (842, 372, 1417, 448),
    'hourglass': (891, 391, 920, 433),
    'kpi-frame': (841, 465, 1026, 587),
    'kpi-outposts': (914, 473, 955, 514),
    'kpi-alliances': (1107, 473, 1157, 514),
    'kpi-quadrants': (1298, 473, 1358, 514),
    'quadrant-frame': (835, 616, 1425, 849),
    'quadrant-title': (927, 609, 1337, 653),
    'quadrant-card': (858, 664, 985, 795),
    'quadrant-icon': (899, 672, 950, 721),
    'search-frame': (122, 410, 692, 456),
    'search-icon': (140, 420, 166, 447),
    'filter-frame': (118, 467, 258, 514),
    'filter-alliance': (134, 478, 155, 503),
    'filter-quadrant': (281, 478, 306, 503),
    'filter-type': (454, 478, 474, 503),
    'filter-level': (585, 478, 609, 503),
    'zoom-in': (635, 571, 693, 622),
    'zoom-out': (635, 626, 693, 676),
    'zoom-reset': (635, 680, 693, 730),
    'fullscreen': (635, 734, 693, 785),
    'count-frame': (115, 565, 250, 610),
    'count-icon': (131, 572, 154, 604),
    'nav-frame': (1278, 886, 1426, 990),
    'nav-fortress': (107, 887, 262, 990),
    'nav-map': (984, 887, 1129, 990),
    'nav-map-active': (261, 887, 410, 990),
    'nav-reports': (410, 887, 553, 990),
    'nav-reports-active': (1128, 887, 1277, 990),
}


def replace_once(text, old, new):
    if text.count(old) != 1:
        raise ValueError(f'Expected exactly one component: {old[:90]}')
    return text.replace(old, new)


def artwork(target):
    if sha256(REFERENCE.read_bytes()).hexdigest() != REFERENCE_SHA256:
        raise ValueError('Frozen Outpost original has changed')
    target.mkdir()
    checksums = []
    for name, (left, top, right, bottom) in ARTWORK.items():
        path = target / f'{name}.webp'
        subprocess.run([
            'convert', str(REFERENCE), '-crop', f'{right-left}x{bottom-top}+{left}+{top}',
            '+repage', '-strip', '-define', 'webp:lossless=true', str(path),
        ], check=True)
        checksums.append(f'{sha256(path.read_bytes()).hexdigest()}  {path.name}')
    (target / 'SHA256SUMS').write_text('\n'.join(checksums) + '\n')


HEADER = (
    '<div class="territory-function-header pixel-header">'
    '<button class="territory-menu-toggle" type="button" aria-label="Menu" '
    'popovertarget="territory-function-menu"></button>'
    '<h2 class="pixel-sr-only">NEXUS PHALANX · Outpost Intelligence</h2>'
    '<button type="button" data-back="home" aria-label="Return to Outposts and Reports"></button>'
    '</div>'
)


def context(view, title):
    return (
        f'<div class="pixel-context pixel-context-{view}">'
        '<button type="button" data-back="home" aria-label="Outposts and Reports"></button>'
        f'<h3 class="pixel-sr-only">{title}</h3></div>'
    )


def map_markup(match):
    original = unescape(match[2])
    updated, count = re.subn(
        r'(<header class="ph-header"><img src=")[^"]+(")',
        r'\g<1>./outpost-pixel/map-banner.webp\2', original, count=1,
    )
    if count != 1:
        raise ValueError('Map banner unavailable')
    for original_label, label in (('♙  Alliance', 'Alliance'), ('✧  Quadrant', 'Quadrant'),
                                  ('♜  Type', 'Type'), ('▥ Level', 'Level')):
        updated = replace_once(updated, f'class="ph-pill-label">{original_label}<',
                               f'class="ph-pill-label">{label}<')
    css = (SCRIPTS / 'outpost-pixel-map.css').read_text()
    updated = replace_once(updated, '</style><header class="ph-header">',
                           '</style><style>' + css + '</style><header class="ph-header">')
    # Preserve the frozen map's scripts, including inline map data and behavior.
    assert re.findall(r'<script\b.*?</script>', original, re.S) == re.findall(r'<script\b.*?</script>', updated, re.S)
    return match[1] + escape(updated, quote=True) + match[3]


def build(source, target):
    shutil.copytree(source, target)
    artwork(target / 'outpost-pixel')
    for name in ('outpost-pixel.css', 'outpost-discord.js'):
        shutil.copyfile(SCRIPTS / name, target / name)

    index = target / 'index.html'
    original = index.read_text()
    html = replace_once(original, '<link rel="stylesheet" href="./outpost-reports-v31.css">', '')
    html = replace_once(html, '</head>', '<link rel="stylesheet" href="./outpost-pixel.css">'
                        '<script src="./outpost-discord.js" defer></script></head>')
    old_map_context = ('<div class="context"><button data-back="home">← Outposts &amp; Reports</button>'
                       '<strong>Outpost Map 2.0</strong></div>')
    html = replace_once(html, old_map_context, HEADER + context('map', 'Outpost Map 2.0'))
    html, count = re.subn(r'(<iframe id="map-frame"[^>]+?srcdoc=")([\s\S]+?)(" title=")', map_markup, html)
    assert count == 1
    old_report = re.search(r'(<section class="intro hidden" id="report">)(<div class="context territory-function-header">.*?'
                           r'<img class="report-fortress" alt="" src="./report-fortress.webp">.*?</h3></div>)',
                           html, re.S)
    if not old_report:
        raise ValueError('V3.1 report header unavailable')
    html = replace_once(html, old_report[2], HEADER + context('report', 'Outpost Reports') +
                        '<img class="report-fortress" alt="" src="./outpost-pixel/reports-banner.webp">')
    html = replace_once(html, '<h3>Quadrant data quality</h3>',
                        '<h3 class="pixel-quadrant-title"><span class="pixel-sr-only">Quadrant Overview</span></h3>')
    html = replace_once(html, "count.textContent=String(entries.filter(r=>r.quadrant===key).length);",
                        "count.textContent=String(entries.filter(r=>r.quadrant===key).length);"
                        "item.dataset.quadrant=key;item.dataset.count=count.textContent;")
    html = replace_once(html, "await navigator.clipboard.writeText(output.textContent);status.textContent='Report copied.'",
                        "await window.phxCopyDiscordReport(output.textContent, status)")
    html = replace_once(html, "output.textContent=lines.join(", 
                        "document.getElementById('phx-discord-messages')?.remove();output.textContent=lines.join(")
    old_guide = '<p>Reports use the map data and can be filtered by alliance and quadrant.</p>'
    html = replace_once(html, old_guide, '')
    html = replace_once(html, '<p id="quadrant-audit-note">No map data loaded yet.</p><div aria-live="polite" class="quadrant-audit-grid" id="quadrant-audit-grid"></div>',
                        '<div aria-live="polite" class="quadrant-audit-grid" id="quadrant-audit-grid"></div>'
                        '<p id="quadrant-audit-note">No map data loaded yet.</p>')
    hall = r'<section aria-labelledby="hall-title".*?</section>'
    assert re.search(hall, original, re.S)[0] == re.search(hall, html, re.S)[0]
    index.write_text(html)
    for file in source.rglob('*'):
        if file.is_file() and file != source / 'index.html':
            assert file.read_bytes() == (target / file.relative_to(source)).read_bytes(), file


if __name__ == '__main__':
    build(*map(Path, sys.argv[1:]))
