
"""Build a separate graphical V2 from the already-tested Royal Obsidian V1."""
from hashlib import sha256
from pathlib import Path
import json
import re
import shutil
import sys

source, target = map(Path, sys.argv[1:3])
assert source.resolve() != target.resolve()
shutil.copytree(source, target)
scripts = Path(__file__).parent
art = scripts.parent / "artwork/outpost-royal-obsidian-v2"
manifest = json.loads((art / "assets.json").read_text())
assert manifest["reference_sha256"] == "a2b9daafff5378df2d8e38eb16d62a3a0a8ed13ef8b19863859f24eee12acd93"
assets = target / "royal-v2"
assets.mkdir()
assert {a["name"] for a in manifest["assets"]} == {"banner.webp","fortress.webp","frame.webp","map.webp","reports.webp","stone.webp"}
for entry in manifest["assets"]:
    data = (art / entry["name"]).read_bytes()
    assert sha256(data).hexdigest() == entry["sha256"], entry["name"]
    assert data == __import__("base64").b64decode(entry["base64"], validate=True)
    (assets / entry["name"]).write_bytes(data)
shutil.copyfile(scripts / "outpost-royal-obsidian-v2.css", target / "outpost-royal-obsidian-v2.css")
shutil.copyfile(scripts / "outpost-royal-obsidian-v2-map.css", assets / "map-chrome.css")
shutil.copyfile(scripts / "outpost-royal-obsidian-v2-map.js", assets / "map-chrome.js")
index = target / "index.html"
original = index.read_text(encoding="utf-8")
html = original
def replace_once(a, b):
    global html
    assert html.count(a) == 1, a[:80]
    html = html.replace(a, b)
replace_once('<img class="report-fortress" alt="" src="./report-fortress.webp">','<img class="report-fortress" alt="" src="./royal-v2/banner.webp">')
replace_once('</head>', '<link rel="stylesheet" href="./outpost-royal-obsidian-v2.css"><script src="./royal-v2/map-chrome.js" defer></script></head>')
for pattern in (r'<iframe id="map-frame".*?</iframe>', r'<section aria-labelledby="hall-title".*?</section>'):
    assert re.search(pattern, original, re.S)[0] == re.search(pattern, html, re.S)[0], pattern
index.write_text(html, encoding="utf-8")
# All pre-existing runtime files except the two explicit index substitutions remain byte-identical.
for path in source.rglob("*"):
    if path.is_file() and path.name != "index.html":
        assert path.read_bytes() == (target / path.relative_to(source)).read_bytes(), path
