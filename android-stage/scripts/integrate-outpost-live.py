"""Wire the existing map and report to the shared, authenticated preview feed."""
from html import escape, unescape
from pathlib import Path
import re
import shutil
import sys

from outpost_english import map_english, module_english


def replace(text, old, new):
    assert text.count(old) == 1, old[:100]
    return text.replace(old, new)


root = Path(sys.argv[1])
index = root / 'index.html'
html = index.read_text(encoding='utf-8')
frame = re.search(r'(<iframe id="map-frame"[^>]+?srcdoc=")([\s\S]+?)(" title=")[^"]+(")', html)
assert frame
embedded = unescape(frame[2])
embedded, removed = re.subn(r'<script>\n/\* A020 isolated adapter:[\s\S]*?</script>', '', embedded, count=1)
assert removed == 1
export_start = embedded.index('\nconst fields = [')
export_end = embedded.index("\n$('status').textContent=data.length", export_start)
export_code = embedded[export_start:export_end]
embedded = embedded[:export_start] + embedded[embedded.index('\n', export_end + 1):]
embedded, removed = re.subn(
    r"paint\(\);fetch\('https://[^\n]+?public_outposts_verified_20261002[^\n]+\n",
    lambda _: export_code + """
paint();
let snapshotId;
function loadLive(state, status) {
  $('status').textContent = status;
  if (state?.snapshot_id === snapshotId) return;
  snapshotId = state?.snapshot_id;
  data = state?.rows ?? [];
  for (const [id, key] of [['a','alliance'], ['type','structure_type'], ['level','level']]) {
    const control = $(id), previous = control.value;
    control.options.length = 1;
    for (const value of [...new Set(data.map(row => row[key]))].sort()) {
      control.add(new Option(value, value));
    }
    if ([...control.options].some(option => option.value === previous)) control.value = previous;
  }
  $('export-json').disabled = $('export-csv').disabled = !data.length;
  const selection = data.find(row => row.id === sel?.id);
  if (selection) choose(selection);
  filter();
}
function subscribeLive() {
  const unsubscribe = parent.PhxOutpostLive.subscribe(loadLive);
  addEventListener('pagehide', unsubscribe, { once: true });
}
if (parent.PhxOutpostLive) subscribeLive();
else parent.addEventListener('phx:outpost-ready', subscribeLive, { once: true });
""", embedded, count=1)
assert removed == 1
embedded = replace(embedded, "const exportRows = data.map(row => ({", "const exportRows = () => items.map(row => ({")
embedded = replace(embedded, "'coord_x', 'coord_y', 'quadrant'];",
                   "'coord_x', 'coord_y', 'quadrant', 'bonus', 'observed_owner', 'owner_status', "
                   "'observed_at', 'mightpulse_id', 'historical_alliance', 'historical_bonus', 'official_assignment', 'verified'];")
embedded = replace(embedded, 'coord_y: row.coord_y, quadrant: quad(row)',
                   'coord_y: row.coord_y, quadrant: quad(row), bonus: row.bonus, observed_owner: row.observed_owner,\n'
                   '  owner_status: row.owner_status, observed_at: row.observed_at, mightpulse_id: row.mightpulse_id,\n'
                   '  historical_alliance: row.historical_alliance, historical_bonus: row.historical_bonus,\n'
                   '  official_assignment: row.official_assignment, verified: row.verified')
embedded = replace(embedded, ' = !exportRows.length;', ' = !data.length;')
embedded = replace(embedded, 'JSON.stringify(exportRows, null, 2)', 'JSON.stringify(exportRows(), null, 2)')
embedded = replace(embedded, '...exportRows.map(row =>', '...exportRows().map(row =>')
embedded = replace(embedded, "+' / Y:'+r.coord_y));", "+' / Y:'+r.coord_y+' · '+r.bonus));")
embedded = replace(embedded, ' extra.append(id,copy);', """ for (const text of [
   'MightPulse-ID: ' + r.mightpulse_id,
   'Historischer Besitzer: ' + (r.historical_alliance ?? 'Unbekannt'),
   'Historischer Bonus: ' + (r.historical_bonus ?? 'Unbekannt'),
   'Offizielle Zuweisung: ' + (r.official_assignment ?? 'Unbekannt')
 ]) {
   const field = document.createElement('p');
   field.textContent = text;
   extra.append(field);
 }
 extra.prepend(id);extra.append(copy);""")
# Object prototype properties are never valid palette entries.
embedded = replace(embedded, "fam[r.alliance]||['#a1adb8',0]", "(Object.hasOwn(fam,r.alliance)?fam[r.alliance]:['#a1adb8',0])")
html = html[:frame.start()] + frame[1] + escape(map_english(embedded)) + frame[3] + 'Outpost Map 2.0' + frame[4] + html[frame.end():]
html, removed = re.subn(r'<div class="warning">Bestehende eingebettete Karte;[\s\S]*?</div>', '', html, count=1)
assert removed == 1

# Keep the existing fixed navigation from covering the map's scrollable controls.
html = replace(html, 'body[data-view="map"] iframe{height:calc(100dvh - 62px);min-height:440px}',
               'body[data-view="map"] iframe{height:calc(100dvh - 130px - env(safe-area-inset-bottom));'
               'min-height:min(350px,calc(100dvh - 100px))}')
html = replace(html, '<h2>Outpost Reports</h2>',
               '<h2>Outpost Reports</h2><p id="outpost-live-status" role="status"></p>')
old_bridge = """window.addEventListener('message',event=>{if(event.source!==$('map-frame').contentWindow)return;"""
start = html.index(old_bridge)
end = html.index("sharedBtn.addEventListener('click'", start)
html = html[:start] + """let liveId;
window.addEventListener('phx:outpost-ready', () => window.PhxOutpostLive.subscribe((state, message) => {
  bridgeStatus.textContent = message.replaceAll('MightPulse · ', '').replaceAll('MightPulse data', 'Outpost data');
  const currentId = state?.snapshot_id;
  if (currentId === liveId) {
    if (sharedRows && reportSource === 'AUS OUTPOST MAP') render();
    return;
  }
  liveId = currentId;
  sharedRows = state?.rows ?? null;
  sharedBtn.disabled = !sharedRows;
  if (reportSource === 'MANUELLER JSON-IMPORT') return;
  if (sharedRows) loadEntries(sharedRows, 'Aus Outpost Map');
  else {
    entries = [];
    render();
    $('report-copy').disabled = $('report-download').disabled = true;
  }
}), { once: true });
""" + html[end:]
html = replace(html, "||'Unbekannt',quadrant:quadrant||'?'}}).filter(Boolean);",
               "||'Unbekannt',quadrant:quadrant||'?',bonus:r.observed_bonus,"
               "name:r.structure_type,level:r.level,x:r.coord_x,y:r.coord_y}}).filter(Boolean);")
html = replace(html, "card.append(breakdown);root.append(card)",
               """card.append(breakdown);
 const observed=list.filter(row=>row.bonus);
 if(observed.length){
   const details=document.createElement('details'), label=document.createElement('summary'), bonuses=document.createElement('ul');
   label.textContent='Aktuelle Boni';details.append(label,bonuses);
   for(const row of observed){
     const item=document.createElement('li');
     item.textContent=row.name+' L'+row.level+' · '+row.x+','+row.y+' · '+row.bonus;
     bonuses.append(item);
   }
   card.append(details);
 }
 root.append(card)""")
html = replace(html, "if(!counts.size)lines.push('Keine Treffer');",
               """if(!counts.size)lines.push('Keine Treffer');
 if(reportSource==='AUS OUTPOST MAP'){
   lines.push('', $('outpost-live-status').textContent);
   for(const row of filtered)lines.push(row.alliance+' · '+row.name+' L'+row.level+' · '+row.x+','+row.y+' · '+row.bonus);
 }""")

anchor = '<script src="./phx-auth-v2.js" defer></script>'
html = replace(html, anchor, anchor + '\n<script src="./phx-outpost-live.js" defer></script>')
html = module_english(html)
# Keep the original status text for reports, exports and stale-data warnings.
html = replace(html, '<p id="outpost-live-status" role="status"></p>', '''<div id="phx-report-sync" aria-label="Update status">
  <div><span>Since last update</span><strong data-since>--:--:--</strong></div>
  <span data-led data-state="unknown" role="img" aria-label="Sync status unknown"></span>
  <div><span>Until next update</span><strong data-until>--:--:--</strong></div>
</div><p id="outpost-live-status" role="status"></p>''')
html = replace(html, '</head>', '''<style id="phx-report-v31">
#report {background:radial-gradient(ellipse at 50% 0%,#263849 0%,#101e2b 40%,#09141e 100%);color:#e8dfce;padding-bottom:calc(90px + env(safe-area-inset-bottom))}
#report :is(h2,h3,h4){color:#e8c98c;font-family:Georgia,serif;letter-spacing:.035em}
#report :is(details,fieldset){border:1px solid #80653f;border-radius:6px;background:linear-gradient(180deg,#172735d9,#0d1822d9);margin-block:10px;padding:10px}
#report summary{color:#e8c98c;cursor:pointer}
#report :is(button,select){border-color:#97743e;color:#ead6aa;background-color:#172735}
#report :is(button,select):focus-visible{outline:2px solid #e8c98c;outline-offset:2px}
#report table{border-collapse:collapse}
#report :is(th,td){border-color:#5e5038}
#report th{color:#e8c98c}
#report #report-groups > *{border:1px solid #80653f;background:linear-gradient(180deg,#182b39,#101b26);border-radius:6px}
#report #phx-report-sync {display:grid;grid-template-columns:minmax(0,1fr) 24px minmax(0,1fr);align-items:center;gap:8px;padding:12px 8px;margin:12px 0;border:1px solid #97743e;border-radius:8px;background:linear-gradient(180deg,#172b3b,#081521);color:#e8c98c;text-align:center;box-shadow:inset 0 0 0 2px #101c25}
#report #phx-report-sync div{min-width:0;display:grid;gap:5px}
#report #phx-report-sync div span{font-size:clamp(10px,2.8vw,13px);line-height:1.2}
#report #phx-report-sync strong{font:700 clamp(15px,4vw,24px)/1.2 system-ui,sans-serif;font-variant-numeric:tabular-nums}
#report #phx-report-sync [data-led]{width:14px;height:14px;box-sizing:content-box;border:3px solid #997441;border-radius:50%;background:#343a40;justify-self:center}
#report #phx-report-sync [data-state="success"]{background:#35dc6c;box-shadow:0 0 8px #35dc6c88}
#report #phx-report-sync [data-state="failed"]{background:#ef4444;box-shadow:0 0 8px #ef444488}
</style></head>''')
if len(sys.argv) > 2:
    # Reuse the published function shell and helmet from the preserved Territory UI build.
    shell = Path(sys.argv[2])
    original = (shell / 'index.html').read_text(encoding='utf-8')
    report = original.split('id="report">', 1)[1]
    header = re.match(r'<div class="context territory-function-header">.*?'
                      r'<h2>Outpost Reports</h2></div><button[^>]+>[^<]+</button></div>',
                      report, re.S)[0]
    html = replace(html, '<div class="context"><button data-back="home">← Outposts &amp; Reports</button></div>'
                   '<h2>Outpost Reports</h2>', header +
                   '<img class="report-fortress" alt="" src="./report-fortress.webp">'
                   '<div class="report-intelligence"><h3>Outpost Intelligence</h3></div>')
    html = replace(html, '<main lang="en">', '''<div id="territory-function-menu" popover role="group" aria-label="Territory navigation">
  <button type="button" data-phx-report-menu="home">Outposts &amp; Reports</button>
  <button type="button" data-phx-report-menu="map">Outpost Map</button>
  <button type="button" data-phx-report-menu="report" aria-current="page">Outpost Reports</button>
</div><main lang="en">''')
    html = replace(html, '</head>', '<link rel="stylesheet" href="./outpost-reports-v31.css"></head>')
    shutil.copyfile(shell / 'territory-function-helm.webp', root / 'territory-function-helm.webp')
    shutil.copyfile(Path(__file__).with_name('outpost-reports-v31.css'), root / 'outpost-reports-v31.css')
    shutil.copyfile(Path(__file__).parents[1] / 'artwork/outpost-reports-v31/fortress.webp',
                    root / 'report-fortress.webp')
index.write_text(html, encoding='utf-8')
shutil.copyfile(Path(__file__).parent / 'auth-v2/phx-outpost-live.js', root / 'phx-outpost-live.js')
