"""Apply the approved visual shell to a COPY of the V3.1 preview."""
from pathlib import Path
import re
import sys
import shutil

source, target = map(Path, sys.argv[1:3])
assert source.resolve() != target.resolve()
shutil.copytree(source, target)
index = target / "index.html"
original = index.read_text(encoding="utf-8")
html = original
old = '<div class="context"><button data-back="home">← Outposts &amp; Reports</button><strong>Outpost Map 2.0</strong></div>'
assert html.count(old) == 1, "Map shell anchor changed"
new = ('<div class="context territory-function-header">'
       '<button class="territory-menu-toggle" type="button" aria-label="Menu" popovertarget="territory-function-menu"></button>'
       '<div class="territory-function-title"><span class="territory-function-helm" aria-hidden="true"></span>'
       '<strong>Outpost Map 2.0</strong></div><button data-back="home">← Outposts &amp; Reports</button></div>')
html = html.replace(old, new)
assert html.count("</head>") == 1
html = html.replace("</head>", '<link rel="stylesheet" href="./outpost-royal-obsidian.css"></head>')
for pattern in (r'<iframe id="map-frame".*?</iframe>', r'<section aria-labelledby="hall-title".*?</section>'):
    assert re.search(pattern, original, re.S)[0] == re.search(pattern, html, re.S)[0]
index.write_text(html, encoding="utf-8")
shutil.copyfile(Path(__file__).with_suffix(".css"), target / "outpost-royal-obsidian.css")
for name in ("territory-tower-emblem.webp","kingdom-emblem.webp","alliance-emblem.webp","pylon-original.webp"):
    assert (target / "home-v41" / name).is_file(), name
for path in source.rglob("*"):
    if path.is_file() and path.name != "index.html":
        assert path.read_bytes() == (target / path.relative_to(source)).read_bytes(), path
