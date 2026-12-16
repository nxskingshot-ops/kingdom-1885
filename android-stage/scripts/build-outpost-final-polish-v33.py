"""V3.3: two approved presentation fixes on the verified V3.2 copy."""
from pathlib import Path
from html import escape, unescape
import re
import shutil
import sys

MAP_CSS = '#phx-outpost-list-title{font-family:Georgia,serif!important;color:#e8c98c!important;}'
REPORT_CSS = """
/* Hide only routine successful live-load messages, never import/errors/unknowns. */
#report:has(#quadrant-audit [data-quadrant="?"][data-count="0"]) #report-status[data-phx-routine="true"] {display:none;}
"""
def build(source, target):
    shutil.copytree(source, target)
    index = target / 'index.html'
    original = index.read_text()
    pattern = r'(<iframe id="map-frame"[^>]+?srcdoc=")([\s\S]+?)(" title=")'
    def update(match):
        document = unescape(match[2])
        assert document.count('<h3>Outpost list</h3>') == 1
        updated = document.replace('<h3>Outpost list</h3>', '<h3 id="phx-outpost-list-title">Outpost list</h3>')
        updated = updated.replace('</style>', '</style><style id="phx-v33-list-title">'+MAP_CSS+'</style>', 1)
        assert re.findall(r'<script\b.*?</script>', document, re.S) == re.findall(r'<script\b.*?</script>', updated, re.S)
        assert updated.replace('<style id="phx-v33-list-title">'+MAP_CSS+'</style>', '', 1).replace(' id="phx-outpost-list-title"', '', 1) == document
        return match[1]+escape(updated, quote=True)+match[3]
    updated, count = re.subn(pattern, update, original)
    assert count == 1
    # Observe only the presentation status, with exact success-message matching.
    # Any error, loading, manual import or unexpected message remains visible.
    adapter = """<script>
window.addEventListener('DOMContentLoaded',()=>{
  const status=document.getElementById('report-status');
  if(!status)return;
  const classify=()=>{status.dataset.phxRoutine=String(/^From Outpost Map: [1-9][0-9]* records loaded\\. Unknown quadrants are marked with \\?\\.$/.test(status.textContent.trim()));};
  new MutationObserver(classify).observe(status,{childList:true,characterData:true,subtree:true});
  classify();
});
</script>"""
    assert updated.count('</body>') == 1
    updated = updated.replace('</body>', adapter+'</body>')
    index.write_text(updated)
    with (target / 'outpost-pixel.css').open('a') as style:
        style.write(REPORT_CSS)
    for file in source.rglob('*'):
        if file.is_file() and file.relative_to(source).as_posix() not in ('index.html','outpost-pixel.css'):
            assert file.read_bytes() == (target / file.relative_to(source)).read_bytes(), file

if __name__ == '__main__':
    build(*map(Path,sys.argv[1:]))
