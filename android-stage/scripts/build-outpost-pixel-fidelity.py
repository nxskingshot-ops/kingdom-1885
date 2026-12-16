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
    '<h2 class="pixel-sr-only">PHALANX · Outpost Intelligence</h2>'
    '<span class="pixel-brand" aria-hidden="true">PHALANX</span>'
    '<button type="button" data-back="home" aria-label="Return to Outposts and Reports"></button>'
    '</div>'
)



# Approved visual changes, scoped to this preview. Frozen artwork stays unchanged.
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
.pixel-sync div{min-width:0;display:grid;gap:2px;padding-left:clamp(14px,4vw,25px);background:url("./outpost-pixel/hourglass.webp") left center / auto 55% no-repeat}
.pixel-sync small{font-size:clamp(9px,2.4vw,12px);line-height:1.15}
.pixel-sync strong[data-last],.pixel-sync strong[data-next]{font-size:clamp(19px,5vw,28px)}
.pixel-sync div span{font-size:clamp(10px,2.8vw,13px);line-height:1.2}
.pixel-sync strong{font:700 clamp(10px,2.9vw,16px)/1.2 Georgia,serif;font-variant-numeric:tabular-nums;overflow-wrap:anywhere}
.pixel-sync [data-led]{width:14px;height:14px;box-sizing:content-box;border:3px solid #997441;border-radius:50%;background:#343a40;justify-self:center}
.pixel-sync [data-state="success"]{background:#35dc6c;box-shadow:0 0 8px #35dc6c88}
.pixel-sync [data-state="failed"]{background:#ef4444;box-shadow:0 0 8px #ef444488}
"""
BRAND_CSS = """
:is(#map,#report) .pixel-header .pixel-brand {
 position:absolute;left:41%;right:13%;top:9%;height:43%;display:grid;place-items:center;
 background:transparent;
 color:#f1ce7b;font:700 clamp(19px,5.1vw,32px)/1 Georgia,serif;letter-spacing:.025em;
 text-shadow:0 1px 2px #000;pointer-events:none;white-space:nowrap
}
body[data-view="report"] #report #phx-report-sync div{padding-left:clamp(14px,4vw,25px);background:url("./outpost-pixel/hourglass.webp") left center / auto 55% no-repeat}
body[data-view="report"] #report #phx-report-sync strong[data-last],
body[data-view="report"] #report #phx-report-sync strong[data-next]{font-size:clamp(19px,5vw,28px)}
"""
# V3: symmetric outer artwork, equal text columns, unchanged clock semantics.
SYNC_CSS += """
.pixel-sync div:first-child {padding-inline:clamp(14px,4vw,25px) 0}
.pixel-sync div:last-child {padding-inline:0 clamp(14px,4vw,25px);background-position:right center}
.pixel-sync div {background-size:auto 55%}
.pixel-sync strong[data-last],.pixel-sync strong[data-next]{font-size:clamp(14px,4.2vw,26px);white-space:nowrap;overflow-wrap:normal}
.pixel-sync small{font-size:clamp(9px,2.4vw,12px)}
"""
BRAND_CSS += """
body[data-view="report"] #report #phx-report-sync div:first-child{padding-inline:clamp(14px,4vw,25px) 0}
body[data-view="report"] #report #phx-report-sync div:last-child{padding-inline:0 clamp(14px,4vw,25px);background-position:right center}
body[data-view="report"] #report #phx-report-sync div{background-size:auto 55%}
body[data-view="report"] #report #phx-report-sync strong[data-last],
body[data-view="report"] #report #phx-report-sync strong[data-next]{font-size:clamp(14px,4.2vw,26px)}
"""
EXPORT_CSS = """
.phx-export-menu {margin:6px 0;padding:5px;border:1px solid #b28a47;background:#17140f;color:#e8c98c;border-radius:4px}
.phx-export-menu summary {cursor:pointer;text-align:center;padding:10px;font:700 16px Georgia,serif;color:#e8c98c}
.phx-export-menu button {display:block;width:100%;margin:4px 0;min-height:44px;background:#282016!important;color:#e8c98c!important;border:1px solid #967140!important}
.phx-export-menu + p:empty {display:none}\n.phx-export-menu + p {color:#e8c98c;margin:4px 0}
#phx-export-messages {display:grid;gap:6px;margin-block:8px}
#phx-export-messages textarea {box-sizing:border-box;max-width:100%;color:#e8c98c;background:#17140f}
#export-json[hidden],#export-csv[hidden],#report-copy[hidden],#report-download[hidden],#matrix-csv[hidden] {display:none!important}
"""
EXPORT_CSS += """
.phx-export-menu summary{list-style:none;padding:6px 12px;font-size:14px;min-height:32px;box-sizing:border-box}
.phx-export-menu summary::-webkit-details-marker{display:none}
.phx-export-menu:not([open]){width:max-content;max-width:100%}
.phx-export-menu[open]{width:min(100%,320px);box-sizing:border-box}
#phx-export-messages .phx-message-card{display:grid;gap:4px;padding:8px;border:1px solid #967140;background:#17140f;border-radius:4px}
#phx-export-messages textarea{width:100%;border:1px solid #80653f;border-radius:4px;padding:6px}
#phx-export-messages button,#reset{background:#282016!important;color:#e8c98c!important;border:1px solid #967140!important}
:where(button,select,input,summary,textarea):focus-visible{outline:2px solid #d5ab62!important;outline-offset:-3px!important}
"""
def polish_clock(target):
    # Modify only the copied preview runtime, not the shared auth/live source.
    path = target / 'phx-outpost-live.js'
    js = path.read_text()
    anchor = "    led.title = led.getAttribute('aria-label');"
    js = replace_once(js, anchor, anchor + """
    const dateFormat = new Intl.DateTimeFormat('en-GB', {
      dateStyle: 'short', timeStyle: 'short', timeZone: 'UTC'
    });
    const date = value => Number.isFinite(value) ? dateFormat.format(new Date(value)) : '--';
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
    css = (SCRIPTS / 'outpost-pixel-map.css').read_text() + EXPORT_CSS + SYNC_CSS + '\n.ph-context{display:none!important}\n#status:not([data-warning]){display:none}\n'
    updated, count = re.subn(r'(<header class="ph-header">.*?</header>)', lambda m: m[0] + SYNC_PANEL, updated, count=1, flags=re.S)
    assert count == 1
    updated = replace_once(updated, '</style><header class="ph-header">',
                           '</style><style>' + css + '</style><header class="ph-header">')
    # Preserve the frozen map's scripts, including inline map data and behavior.
    assert re.findall(r'<script\b.*?</script>', original, re.S) == re.findall(r'<script\b.*?</script>', updated, re.S)
    # Add an export adapter after the protected original scripts, without modifying them.
    updated += '<script src="./outpost-discord.js"></script><script>window.PhxInstallExport(document, "map", () => exportRows());</script>'
    return match[1] + escape(updated, quote=True) + match[3]


def build(source, target):
    shutil.copytree(source, target)
    artwork(target / 'outpost-pixel')
    for name in ('outpost-pixel.css', 'outpost-discord.js'):
        shutil.copyfile(SCRIPTS / name, target / name)

    with (target / 'outpost-pixel.css').open('a') as style:
        style.write(SYNC_CSS + BRAND_CSS + EXPORT_CSS)
    # BUG-007: scope navigation changes to the two Outpost functions.
    # Retain underlying navigation handlers and all other module views.
    with (target / 'outpost-pixel.css').open('a') as style:
        style.write("""
body:is([data-view="map"],[data-view="report"]) {
  --pixel-footer: env(safe-area-inset-bottom);
}
body:is([data-view="map"],[data-view="report"]) #phx-r3-nav {
  display:none !important;
}
body:is([data-view="map"],[data-view="report"]) .pixel-header .territory-menu-toggle {
  visibility:hidden;
  pointer-events:none;
}
body:is([data-view="map"],[data-view="report"]) .pixel-header::before {
  content:none;
}
:is(#map,#report) .pixel-header button:focus-visible {
  outline:2px solid #e8c98c;
  outline-offset:-4px;
}
body:is([data-view="map"],[data-view="report"]) #territory-function-menu {
  display:none !important;
}
body:is([data-view="map"],[data-view="report"]) .pixel-header [data-back] {
  margin-left:auto;
}
""")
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
    assert 'NEXUS PHALANX · Outpost Intelligence' not in HEADER
    assert 'pixel-context pixel-context-' not in html
    hall = r'<section aria-labelledby="hall-title".*?</section>'
    assert re.search(hall, original, re.S)[0] == re.search(hall, html, re.S)[0]
    # Expose only the already filtered report rows, not independent map filters.
    html = replace_once(html, "output.textContent=lines.join(", 
                        "window.phxFilteredReportRows = () => filtered.map(row => ({...row}));output.textContent=lines.join(")
    html = replace_once(html, '</body>', '<script>window.addEventListener("DOMContentLoaded", () => window.PhxInstallExport(document, "report", () => window.phxFilteredReportRows?.() || []));</script></body>')
    index.write_text(html)
    for file in source.rglob('*'):
        if file.is_file() and file not in (source / 'index.html', source / 'phx-outpost-live.js'):
            assert file.read_bytes() == (target / file.relative_to(source)).read_bytes(), file


if __name__ == '__main__':
    build(*map(Path, sys.argv[1:]))
