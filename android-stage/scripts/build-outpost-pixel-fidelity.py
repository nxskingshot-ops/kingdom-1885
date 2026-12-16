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
    # Independent crops exclude the baked menu and both baked text lines.
    'header-helm': (177, 39, 357, 116),
    'header-back': (634, 39, 709, 116),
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
    if sha256(REFERENCE.read_bytes()).hexdigest() != REFERENCE_SHA256:
        raise ValueError('Frozen Outpost original changed during artwork extraction')
    (target / 'SHA256SUMS').write_text('\n'.join(checksums) + '\n')


HEADER = (
    '<div class="territory-function-header pixel-header">'
    '<img class="pixel-helm" src="./outpost-pixel/header-helm.webp" alt="">'
    '<h2 class="pixel-brand">PHALANX <span>OUTPOST INTELLIGENCE</span></h2>'
    '<button type="button" data-back="home" aria-label="Return to Outposts and Reports">'
    '<img src="./outpost-pixel/header-back.webp" alt=""></button>'
    '</div>'
)

SYNC_PANEL = (
    '<div class="pixel-sync" id="phx-map-sync" aria-label="Update status">'
    '<div><span>Last Sync</span><strong data-last>--:-- UTC</strong><small data-last-date>--</small></div>'
    '<span data-led data-state="unknown" role="img" aria-label="Sync status unknown"></span>'
    '<div><span>Next Sync</span><strong data-next>--:-- UTC</strong><small data-next-date>--</small></div></div>'
)
SYNC_CSS = """
.pixel-sync {display:grid;grid-template-columns:minmax(0,1fr) 24px minmax(0,1fr);align-items:center;
gap:3px;margin:0 3% 6px;padding:5px 2px;min-height:46px;border:8px solid transparent;
border-image:url("./outpost-pixel/timer-frame.webp") 14 / 1;background:#10100e padding-box;
color:#e8c98c;text-align:center;box-shadow:none}
.pixel-sync div{position:relative;min-width:0;display:grid;gap:2px;align-content:center;
padding-inline:clamp(20px,5.5vw,36px);background:none}
.pixel-sync div::before{content:"";position:absolute;inset-block:0;left:2px;
width:clamp(16px,5vw,28px);background:url("./outpost-pixel/hourglass.webp") center / contain no-repeat}
.pixel-sync div:last-child::before{left:auto;right:2px;transform:scaleX(-1)}
.pixel-sync small{font-size:clamp(9px,2.4vw,12px);line-height:1.15}
.pixel-sync strong{font:700 clamp(13px,4vw,26px)/1.2 Georgia,serif;
font-variant-numeric:tabular-nums;white-space:nowrap}
.pixel-sync div span{font-size:clamp(10px,2.8vw,13px);line-height:1.2;text-transform:uppercase}
.pixel-sync [data-led]{width:14px;height:14px;box-sizing:content-box;border:3px solid #997441;
border-radius:50%;background:#343a40;justify-self:center}
.pixel-sync [data-state="success"]{background:#35dc6c;box-shadow:0 0 8px #35dc6c88}
.pixel-sync [data-state="failed"]{background:#ef4444;box-shadow:0 0 8px #ef444488}
@media (orientation:landscape) and (max-height:500px){
  .pixel-sync,#report #phx-report-sync{padding-block:3px}
  .pixel-sync strong,#report #phx-report-sync strong{font-size:20px}
  .pixel-sync small{font-size:10px}
}
"""
EXPORT_CSS = """
.phx-export-menu {margin:6px 0;padding:5px;border:1px solid #b28a47;background:#17140f;color:#e8c98c;border-radius:4px}
.phx-export-menu summary {cursor:pointer;text-align:center;font:700 14px Georgia,serif;color:#e8c98c}
.phx-export-menu button {display:block;width:100%;margin:4px 0;min-height:44px;background:#282016!important;color:#e8c98c!important;border:1px solid #967140!important}
.phx-export-menu .phx-export-icon{display:inline-block;width:1.6em;color:#e8c98c}
.phx-export-menu + p:empty {display:none}
.phx-export-menu + p {color:#e8c98c;margin:4px 0}
#phx-export-messages {display:grid;gap:6px;margin-block:8px}
#phx-export-messages textarea {box-sizing:border-box;max-width:100%;color:#e8c98c;background:#17140f}
#export-json[hidden],#export-csv[hidden],#report-copy[hidden],#report-download[hidden],#matrix-csv[hidden] {display:none!important}
"""
EXPORT_CSS += """
.phx-export-menu summary{display:flex;align-items:center;justify-content:center;gap:8px;list-style:none;padding:6px 12px;min-height:32px;box-sizing:border-box}
.phx-export-menu summary::after{content:"";width:6px;height:6px;border:solid currentColor;border-width:0 2px 2px 0;transform:translateY(-2px) rotate(45deg)}
.phx-export-menu[open] summary::after{transform:translateY(2px) rotate(225deg)}
.phx-export-menu summary::-webkit-details-marker{display:none}
.phx-export-menu:not([open]){width:max-content;max-width:100%}
.phx-export-menu[open]{width:min(100%,320px);box-sizing:border-box}
#phx-export-messages .phx-message-card{display:grid;gap:4px;padding:8px;border:1px solid #967140;background:#17140f;border-radius:4px}
#phx-export-messages textarea{width:100%;border:1px solid #80653f;border-radius:4px;padding:6px}
#phx-export-messages button,#reset{background:#282016!important;color:#e8c98c!important;border:1px solid #967140!important}
body:is([data-view="map"],[data-view="report"]) :is(#map,#report) :is(button,select,input,summary,textarea):focus-visible,
body:has(.ph-header) :is(button,select,input,summary,textarea):focus-visible{outline:2px solid #d5ab62!important;outline-offset:-3px!important}
"""


def polish_clock(target):
    # Modify only the copied preview runtime, not the shared auth/live source.
    path = target / 'phx-outpost-live.js'
    js = path.read_text()
    anchor = "    led.title = led.getAttribute('aria-label');"
    js = replace_once(js, anchor, anchor + """
    const gameTime = new Intl.DateTimeFormat('en-GB', {hour:'2-digit', minute:'2-digit', hourCycle:'h23', timeZone:'UTC'});
    const gameDate = new Intl.DateTimeFormat('en-GB', {day:'2-digit', month:'2-digit', year:'numeric', timeZone:'UTC'});
    function showTime(display, key, value) {
      const field = display.querySelector('[data-' + key + ']');
      field.textContent = Number.isFinite(value) ? gameTime.format(new Date(value)) + ' UTC' : '--:-- UTC';
      const detail = display.querySelector('[data-' + key + '-date]');
      if (detail) detail.textContent = Number.isFinite(value) ? gameDate.format(new Date(value)) : '--';
    }
    const mapDoc = document.getElementById('map-frame')?.contentDocument;
    const mapPanel = mapDoc?.getElementById('phx-map-sync');
    for (const display of [panel, mapPanel]) {
      if (!display) continue;
      showTime(display, 'last', syncClock?.last);
      showTime(display, 'next', syncClock?.next);
      const indicator = display.querySelector('[data-led]');
      indicator.dataset.state = outcome;
      indicator.setAttribute('aria-label', led.getAttribute('aria-label'));
      indicator.title = led.title;
    }
    const mapStatus = mapDoc?.getElementById('status');
    if (mapStatus) mapStatus.toggleAttribute('data-warning',
      syncUnavailable || Boolean(previous?.stale || previous?.sync_failed)
      || !previous || /Stale data|Sync failed/i.test(status));
""")
    js = replace_once(js, '    for (const render of subscribers) render(previous, status);',
                      '    for (const render of subscribers) render(previous, status);\n    renderSyncClock();')
    js = js.replace("timeZone: 'Europe/Berlin'", "timeZone: 'UTC'").replace(' (Berlin)', ' (UTC)')
    js = replace_once(js, '    for (const render of subscribers) render(previous, status);',
                      '    for (const render of subscribers) render(previous, status);\n    document.dispatchEvent(new Event(\"phx:export-data-changed\"));\n    document.getElementById(\"map-frame\")?.contentDocument?.dispatchEvent(new Event(\"phx:export-data-changed\"));')
    path.write_text(js)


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
    css = (SCRIPTS / 'outpost-pixel-map.css').read_text() + EXPORT_CSS + SYNC_CSS + '\n#status:not([data-warning]){display:none}\n'
    updated, count = re.subn(r'(<header class="ph-header">.*?</header>)', lambda m: m[0] + SYNC_PANEL, updated, count=1, flags=re.S)
    assert count == 1
    updated = replace_once(updated, '</style><header class="ph-header">',
                           '</style><style>' + css + '</style><header class="ph-header">')
    updated = replace_once(updated, '<footer>Alpha 24 · Original PHALANX artwork · Read-only</footer>', '')
    updated, count = re.subn(r'<div class="ph-context">.*?</div>', '', updated, count=1, flags=re.S)
    assert count == 1
    # Preserve the frozen map's scripts, including inline map data and behavior.
    assert re.findall(r'<script\b.*?</script>', original, re.S) == re.findall(r'<script\b.*?</script>', updated, re.S)
    assert not re.search(r'Alpha 24|Read-only', updated, re.I)
    # Add an export adapter after the protected original scripts, without modifying them.
    updated += '<script src="./outpost-discord.js"></script><script>window.PhxInstallExport(document, "map", () => exportRows());</script>'
    return match[1] + escape(updated, quote=True) + match[3]


def build(source, target):
    shutil.copytree(source, target)
    artwork(target / 'outpost-pixel')
    for name in ('outpost-pixel.css', 'outpost-discord.js'):
        shutil.copyfile(SCRIPTS / name, target / name)

    with (target / 'outpost-pixel.css').open('a') as style:
        style.write(SYNC_CSS + EXPORT_CSS)
    polish_clock(target)
    index = target / 'index.html'
    original = index.read_text()
    html = replace_once(original, '<link rel="stylesheet" href="./outpost-reports-v31.css">', '')
    html = replace_once(html, '</head>', '<link rel="stylesheet" href="./outpost-pixel.css">'
                        '<script src="./outpost-discord.js" defer></script></head>')
    old_map_context = ('<div class="context"><button data-back="home">← Outposts &amp; Reports</button>'
                       '<strong>Outpost Map 2.0</strong></div>')
    html = replace_once(html, old_map_context, HEADER)
    html, count = re.subn(r'(<iframe id="map-frame"[^>]+?srcdoc=")([\s\S]+?)(" title=")', map_markup, html)
    assert count == 1
    old_report = re.search(r'(<section class="intro hidden" id="report">)(<div class="context territory-function-header">.*?'
                           r'<img class="report-fortress" alt="" src="./report-fortress.webp">.*?</h3></div>)',
                           html, re.S)
    if not old_report:
        raise ValueError('V3.1 report header unavailable')
    html = replace_once(html, old_report[2], HEADER +
                        '<img class="report-fortress" alt="" src="./outpost-pixel/reports-banner.webp">')
    # Keep the existing report handlers and recovery inputs available in the
    # generated HTML while removing their controls from the normal user view.
    html = replace_once(html, 'id="report-field-audit">', 'id="report-field-audit" hidden>')
    html = replace_once(html, '<details id="report-advanced">', '<details id="report-advanced" hidden>')
    bridge = '<p id="map-bridge-status" role="status">Waiting for map data. You can also import JSON.</p>'
    html = replace_once(html, bridge, '')
    html = replace_once(html, '<p id="outpost-live-status" role="status"></p>',
                        '<p id="outpost-live-status" role="status"></p>'
                        '<p id="map-bridge-status" role="status">Waiting for map data.</p>')
    html = replace_once(html, '<button id="report-back">', '<button id="report-back" hidden>')
    html = replace_once(html, 'No file loaded yet.', 'Waiting for outpost data.')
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
    html = replace_once(html, '<div id="phx-report-sync" aria-label="Update status">', '<div id="phx-report-sync" class="pixel-sync" aria-label="Update status">')
    html = replace_once(html, '<span>Since last update</span><strong data-since>--:--:--</strong>', '<span>Last Sync</span><strong data-last>--:-- UTC</strong><small data-last-date>--</small><strong data-since hidden>--:--:--</strong>')
    html = replace_once(html, '<span>Until next update</span><strong data-until>--:--:--</strong>', '<span>Next Sync</span><strong data-next>--:-- UTC</strong><small data-next-date>--</small><strong data-until hidden>--:--:--</strong>')
    assert 'pixel-context pixel-context-' not in html
    hall = r'<section aria-labelledby="hall-title".*?</section>'
    assert re.search(hall, original, re.S)[0] == re.search(hall, html, re.S)[0]
    html = replace_once(html, 'function matrixRows(){const groups=new Map();for(const r of entries)',
                        'function matrixRows(rows=entries){const groups=new Map();for(const r of rows)')
    html = replace_once(html, '...matrixRows().map(r=>[r.name',
                        '...matrixRows(window.phxFilteredReportRows()).map(r=>[r.name')
    for report_parser in ("let quadrant=verifiedOrMappedQuadrant(r);return {alliance:",
                          "if(!r||typeof r!=='object'||Array.isArray(r))return null;return {alliance:"):
        html = replace_once(html, report_parser, report_parser.replace('{alliance:', '{...r,alliance:'))
    # Expose report rows from the report's own filters.
    html = replace_once(html, "output.textContent=lines.join(", 
                        "window.phxFilteredReportRows = () => filtered.map(row => ({...row}));output.textContent=lines.join(")
    html = replace_once(html, '</body>', '<script>window.addEventListener("DOMContentLoaded", () => window.PhxInstallExport(document, "report", () => window.phxFilteredReportRows?.() || []));</script></body>')
    index.write_text(html)
    for file in source.rglob('*'):
        if file.is_file() and file not in (source / 'index.html', source / 'phx-outpost-live.js'):
            assert file.read_bytes() == (target / file.relative_to(source)).read_bytes(), file


if __name__ == '__main__':
    build(*map(Path, sys.argv[1:]))
