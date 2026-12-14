"""Verify the frozen Outpost code, embedded map and original assets byte for byte."""
from pathlib import Path
import re
import sys


baseline, candidate = map(Path, sys.argv[1:])
added = {'territory-ui.css', 'territory-function-helm.webp'}
before = {p.relative_to(baseline).as_posix() for p in baseline.rglob('*') if p.is_file()}
after = {p.relative_to(candidate).as_posix() for p in candidate.rglob('*') if p.is_file()}
assert after == before | added
for path in sorted(before - {'index.html'}):
    assert (baseline / path).read_bytes() == (candidate / path).read_bytes(), path

original = (baseline / 'index.html').read_bytes()
updated = (candidate / 'index.html').read_bytes()
frozen_sections = {
    'Territory Control': rb'<section[^>]* id="home">.*?</section>',
    'Outpost Map iframe': rb'<iframe id="map-frame"[^>]+>\s*</iframe>',
    'Report controls and output': rb'<p id="outpost-live-status".*?</main>',
    'Lower navigation': rb'<[^<>]+\bid="phx-r3-nav"[^<>]*>.*?</(?:div|nav)>',
}
for label, pattern in frozen_sections.items():
    expected = re.search(pattern, original, re.S)
    assert expected and re.search(pattern, updated, re.S).group() == expected.group(), label
for tag in ('script', 'style'):
    pattern = rb'<' + tag.encode() + rb'(?=[\s>])[^>]*>.*?</' + tag.encode() + rb'>'
    assert re.findall(pattern, original, re.S) == re.findall(pattern, updated, re.S), tag
print(f'BESTANDEN {len(before) - 1} non-HTML files, protected sections, all scripts and original styles are byte-identical.')
