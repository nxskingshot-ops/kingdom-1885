"""Build the Reports original-artwork preview from the published V3.1 build."""
from hashlib import sha256
from pathlib import Path
import re
import shutil
import subprocess
import sys


def replace_once(text, old, new):
    if text.count(old) != 1:
        raise ValueError(f'Expected one Reports component: {old[:80]}')
    return text.replace(old, new)


source, target = map(Path, sys.argv[1:3])
scripts = Path(__file__).resolve().parent
reference = scripts.parents[1] / 'docs/project-control/freezes/outpost-royal-obsidian-20261214/original.png'
assert sha256(reference.read_bytes()).hexdigest() == 'a2b9daafff5378df2d8e38eb16d62a3a0a8ed13ef8b19863859f24eee12acd93'

shutil.copytree(source, target)
subprocess.run([
    'convert', str(reference), '-crop', '610x210+822+162', '+repage', '-strip',
    '-define', 'webp:lossless=true', str(target / 'report-fortress.webp'),
], check=True)

index = target / 'index.html'
original = index.read_text(encoding='utf-8')
markup = '<img class="report-fortress" alt="" src="./report-fortress.webp">'
title = '<div class="report-intelligence"><h3>Outpost Intelligence</h3></div>'
candidate = replace_once(
    original, markup + title,
    '<img class="report-fortress" width="610" height="210" '
    'alt="Outpost Intelligence" src="./report-fortress.webp">',
)
index.write_text(candidate, encoding='utf-8')

# Keep the existing function header and replace the Reports presentation in its own sheet.
stylesheet = target / 'outpost-reports-v31.css'
shared_header, separator, _ = stylesheet.read_text().partition('body[data-view="report"] {')
assert separator, 'V3.1 function header styles unavailable'
stylesheet.write_text(shared_header + (scripts / 'outpost-report-original.css').read_text())

for pattern in (
    r'<iframe id="map-frame".*?</iframe>',
    r'<section aria-labelledby="hall-title".*?</section>',
    r'<section[^>]*\bid="map".*?(?=<section[^>]*\bid="report")',
    r'<div lang="en" aria-label="Territory Control quick navigation".*?</div>',
):
    before, after = (re.search(pattern, html, re.S) for html in (original, candidate))
    assert before and after and before[0] == after[0], pattern
for file in source.rglob('*'):
    relative = file.relative_to(source)
    if file.is_file() and relative.as_posix() not in {
        'index.html', 'outpost-reports-v31.css', 'report-fortress.webp',
    }:
        assert file.read_bytes() == (target / relative).read_bytes(), relative
