"""V3.1: copy the verified V3 preview; remove only its redundant function headers."""
from pathlib import Path
import re
import shutil
import sys
from hashlib import sha256

BACK = ('<button class="pixel-banner-back" type="button" data-back="home" '
        'aria-label="Return to Outposts and Reports">'
        '<img src="./outpost-pixel/header-back.webp" alt=""></button>')
CSS = """
/* V3.1 approved exception: no separate header or burger on these two views. */
body:is([data-view="map"],[data-view="report"]) > main {scroll-padding: 10px 0 12px;}
body[data-view="map"] #map {position:relative;}
#report > .pixel-report-banner {position:relative;margin:0;}
body:is([data-view="map"],[data-view="report"]) :is(#map,#report) .pixel-banner-back {
  position:absolute;top:2px;right:2px;z-index:25;
  display:grid;place-items:center;box-sizing:border-box;
  width:44px;height:44px;min-width:44px;min-height:44px;
  margin:0;padding:4px;border:0!important;border-radius:4px;
  background:transparent!important;box-shadow:none!important;
}
:is(#map,#report) .pixel-banner-back::before {content:none;}
:is(#map,#report) .pixel-banner-back img {display:block;width:36px;height:36px;object-fit:contain;}
"""

def build(source, target):
    shutil.copytree(source, target)
    index = target / 'index.html'
    original = index.read_text()
    pattern = r'<div class="territory-function-header pixel-header">.*?</div>'
    headers = list(re.finditer(pattern, original, re.S))
    assert len(headers) == 2, 'Expected exactly two V3 headers'
    assert all('data-back="home"' in h[0] for h in headers)
    banner = '<img class="report-fortress" alt="" src="./outpost-pixel/reports-banner.webp">'
    assert original.count(headers[1][0] + banner) == 1
    updated = original.replace(headers[1][0] + banner,
        '<div class="pixel-report-banner">' + banner + BACK + '</div>', 1)
    assert updated.count(headers[0][0]) == 1
    updated = updated.replace(headers[0][0], BACK, 1)
    assert not re.search(pattern, updated, re.S)
    # The iframe, including all of its original scripts and map data, stays byte-identical.
    iframe = r'<iframe id="map-frame".*?</iframe>'
    assert re.search(iframe, original, re.S)[0] == re.search(iframe, updated, re.S)[0]
    hall = r'<section aria-labelledby="hall-title".*?</section>'
    assert re.search(hall, original, re.S)[0] == re.search(hall, updated, re.S)[0]
    index.write_text(updated)
    style = target / 'outpost-pixel.css'
    with style.open('a') as out:
        out.write(CSS)
    for file in source.rglob('*'):
        if file.is_file() and file.name not in ('index.html', 'outpost-pixel.css'):
            copy = target / file.relative_to(source)
            assert sha256(file.read_bytes()).digest() == sha256(copy.read_bytes()).digest(), file

if __name__ == '__main__':
    build(*map(Path, sys.argv[1:]))
