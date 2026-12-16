"""V3.2 presentation-only refinement of the verified V3.1 preview."""
from pathlib import Path
from html import escape, unescape
import re
import shutil
import sys

# Keep the original arrow artwork; clip only the four dark outer corners.
REPORT_CSS = """
body:is([data-view="map"],[data-view="report"]) .pixel-banner-back img {
  clip-path: polygon(20% 5%, 82% 5%, 96% 20%, 96% 80%, 80% 95%, 20% 95%, 5% 80%, 5% 20%);
}
#report #quadrant-audit:has([data-quadrant="?"][data-count="0"]) #quadrant-audit-note,
#report #quadrant-audit .audit-help {display:none;}
#report :is(.matrix-section,.report-group,.report-text) h3 {
  color:#e8c98c;font-family:Georgia,serif;
}
#report .phx-export-menu summary {font-family:Georgia,serif;color:#e8c98c;}
"""
MAP_CSS = """
#rows > button {
  background:#17140f !important;color:#e8dfce !important;
  border:1px solid #967140 !important;box-shadow:none !important;
}
#rows > button:focus-visible {outline:2px solid #d5ab62;outline-offset:-3px;}
#rows > button strong {color:#e8c98c;}
body h2:has(+ #rows),body h2:has(+ .phx-export-menu),
body h3:has(+ #rows),body h3:has(+ .phx-export-menu) {
  font-family:Georgia,serif;color:#e8c98c;
}
.phx-export-menu summary {font-family:Georgia,serif;color:#e8c98c;}
"""

def build(source, target):
    shutil.copytree(source, target)
    index = target / 'index.html'
    original = index.read_text()
    pattern = r'(<iframe id="map-frame"[^>]+?srcdoc=")([\s\S]+?)(" title=")'
    def update(match):
        document = unescape(match[2])
        assert document.count('</style>') >= 1
        updated = document.replace('</style>', '</style><style id="phx-v32-list-style">'+MAP_CSS+'</style>', 1)
        assert re.findall(r'<script\b.*?</script>', document, re.S) == re.findall(r'<script\b.*?</script>', updated, re.S)
        assert updated.replace('<style id="phx-v32-list-style">'+MAP_CSS+'</style>', '', 1) == document
        return match[1]+escape(updated, quote=True)+match[3]
    updated, count = re.subn(pattern, update, original)
    assert count == 1
    index.write_text(updated)
    with (target / 'outpost-pixel.css').open('a') as style:
        style.write(REPORT_CSS)
    for file in source.rglob('*'):
        if file.is_file() and file.relative_to(source).as_posix() not in ('index.html','outpost-pixel.css'):
            assert file.read_bytes() == (target / file.relative_to(source)).read_bytes(), file

if __name__ == '__main__':
    build(*map(Path,sys.argv[1:]))
