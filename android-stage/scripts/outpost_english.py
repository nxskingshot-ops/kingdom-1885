"""English copy for the isolated Territory Control build and its embedded map."""

import re


def translate(source, phrases):
    for original, english in phrases.items():
        if original not in source:
            raise ValueError(f'Outpost English copy anchor is missing: {original}')
        source = source.replace(original, english)
    return source


def map_english(source):
    return translate(source, {
        'lang="de"': 'lang="en"',
        'Outpost Map Alpha 19': 'Outpost Map 2.0',
        'Original NEXUS PHALANX Artwork: Königin An, Wappen und Motto':
            'Original NEXUS PHALANX artwork featuring Queen An, the crest and the motto',
        'Lade die verifizierte Liste …': 'Loading verified outposts…',
        'Suche: Name, Allianz, Koordinaten …': 'Search by name, alliance or coordinates…',
        'Outpost-Filter': 'Outpost filters',
        'Alle Allianzen': 'All alliances',
        'Alle Quadranten': 'All quadrants',
        'Alle Gebäudetypen': 'All building types',
        'Alle Level': 'All levels',
        'Gebäudetyp': 'Building type',
        'Allianz': 'Alliance',
        '  Typ': '  Type',
        '>Nord<': '>North<',
        '>Ost<': '>East<',
        '>Süd<': '>South<',
        "'Nord'": "'North'",
        "'Ost'": "'East'",
        "'Süd'": "'South'",
        "['O',330,193]": "['E',330,193]",
        'Filter zurücksetzen': 'Reset filters',
        'Keine passenden Outposts · Filter anpassen oder zurücksetzen.': 'No matching outposts. Change or reset the filters.',
        'Gedrehte Koordinatenkarte': 'Rotated coordinate map',
        '<button id="zin">': '<button id="zin" aria-label="Zoom in">',
        '<button id="zout">': '<button id="zout" aria-label="Zoom out">',
        '<button id="home">': '<button id="home" aria-label="Reset map view">',
        'Karte im Vollbild öffnen': 'Open map fullscreen',
        'Vollbild schließen': 'Exit fullscreen',
        'Outpost-Liste': 'Outpost list',
        'JSON exportieren': 'Export JSON',
        'CSV exportieren': 'Export CSV',
        'Alpha 24 · originaler Phalanx-Artwork-Header · ausgewählter Hintergrund · unveränderter Home-Design-Freeze · schreibgeschützt':
            'Alpha 24 · Original PHALANX artwork · Read-only',
        'Outpost-Details aufklappen': 'Expand outpost details',
        'Outpost-Details einklappen': 'Collapse outpost details',
        'Outpost-Details schließen': 'Close outpost details',
        'Outpost-ID:': 'Outpost ID:',
        'MightPulse-ID:': 'MightPulse ID:',
        'Koordinaten kopieren': 'Copy coordinates',
        'Kopiert ✓': 'Copied ✓',
        'Historischer Besitzer:': 'Historical owner:',
        'Historischer Bonus:': 'Historical bonus:',
        'Offizielle Zuweisung:': 'Official assignment:',
        'Unbekannt': 'Unknown',
        'Weniger': 'Less',
        "'Suche'": "'Search'",
        "'Suche: '": "'Search: '",
        "'Typ'": "'Type'",
        "'Typ: '": "'Type: '",
        'Aktiv:': 'Active:',
        "name+'-Filter '+value+' entfernen'": "'Remove '+name+' filter '+value",
        'Andere': 'Other',
        'Hauptallianz': 'Main alliance',
        'Akademie': 'Academy',
        'Export gespeichert.': 'Export saved.',
        'Export abgebrochen.': 'Export canceled.',
        'Export konnte nicht gespeichert werden.': 'Unable to save export.',
    })


def module_english(source):
    main_start = source.index('<main>')
    main_end = source.index('</main>', main_start)
    main = translate(source[main_start:main_end], {
        '<main>': '<main lang="en">',
        '<a class="phx-v25-territory-back"':
            '<p class="phx-territory-caption"><span>Keep track of outposts.<br>Explore the map or open the reports.</span></p>'
            '<a class="phx-v25-territory-back"',
        'Territory Control – freigegebene Festungsszene mit goldenem Lambda, Outpost Map und Outpost Reports':
            'Territory Control fortress with a golden lambda, Outpost Map and Outpost Reports',
        'Zurück zu HOME': 'Back to HOME',
        'Outpost Map 2.0 öffnen': 'Open Outpost Map 2.0',
        'Outpost Reports öffnen': 'Open Outpost Reports',
        'PYLON IX öffnen': 'Open PYLON IX',
        'Dein Lagebericht – automatisch aus der Karte erstellt. Nach Allianzen geordnet und direkt filterbar.':
            'Reports use the map data and can be filtered by alliance and quadrant.',
        'Außenposten': 'Outposts',
        '>Allianzen<': '>Alliances<',
        'Quadranten berechnet': 'Mapped quadrants',
        'Quadranten-Datenqualität': 'Quadrant data quality',
        'Quadranten · Datenqualität': 'Quadrant data quality',
        'Noch keine Kartendaten übernommen.': 'No map data loaded yet.',
        'Vorläufige Berechnung mit x/y = 600. Die Ausrichtung wird noch mit dem geprüften Outpost-Report abgeglichen. Ungültige und widersprüchliche Werte bleiben unbekannt.':
            'Quadrants use the map boundaries at x/y = 600. Invalid or conflicting entries are marked as unknown.',
        'Datenfelder prüfen · Diagnose': 'Data field audit',
        'Zeigt ausschließlich Feldnamen und Anzahlen; keine Koordinaten oder persönlichen Daten.':
            'Shows field names and counts.',
        'Noch keine Datensätze geprüft.': 'No records audited yet.',
        'Erweiterte Optionen · Import &amp; Datenübernahme': 'Advanced options · Import and refresh',
        'Manueller Import als Reserve. Unbekannte Quadranten werden nicht geschätzt.':
            'Import JSON to run a report on a separate dataset. Unknown quadrants remain marked as unknown.',
        'Kartendaten erneut übernehmen': 'Use latest map data',
        'Noch keine Kartendaten verfügbar. Öffne einmal Outpost Map 2.0; danach werden die Daten automatisch übernommen. Alternativ JSON importieren.':
            'Waiting for map data. You can also import JSON.',
        '<label for="report-file">Outpost-Daten als JSON laden</label><input accept=".json,application/json" id="report-file" type="file"/>':
            '<button type="button" id="report-file-select">Choose outpost JSON file</button>'
            '<input accept=".json,application/json" id="report-file" type="file" hidden/>',
        'Alle Allianzen': 'All alliances',
        'Alle Quadranten': 'All quadrants',
        'Allianz × Quadrant': 'Alliance × Quadrant',
        'Allianz-Quadranten-Matrix': 'Alliance and quadrant matrix',
        '>Allianz<': '>Alliance<',
        '<option>O</option>': '<option>E</option>',
        '<th>O</th>': '<th>E</th>',
        'Unbekannt (?)': 'Unknown (?)',
        'Noch keine Datei geladen.': 'No file loaded yet.',
        'Automatisch aus den übernommenen Kartendaten berechnet. Groß-/Kleinschreibung der Allianzkennungen bleibt unverändert; keine stillschweigende Zusammenführung.':
            'Calculated from the loaded data. Alliance tags are case-sensitive.',
        'Matrix als CSV herunterladen': 'Download matrix as CSV',
        'Status: berechnet, noch nicht mit unabhängigem Referenzbericht abgeglichen.':
            'Calculated counts are pending independent verification.',
        'Historischer Stichprobenabgleich (16 Werte) · öffnen': 'Historical sample comparison (16 entries)',
        'Historischer Stichprobenabgleich': 'Historical sample comparison',
        'Vergleich mit den früher manuell geprüften Einzelangaben. Diese Angaben sind <strong>keine vollständige 74er-Referenz</strong>. Die Allianzkennungen werden exakt unterschieden.':
            'Compares 16 previously reviewed entries. Alliance tags are case-sensitive.',
        'Warte auf Kartendaten.': 'Waiting for map data.',
        'Ein Treffer in diesen Stichproben bestätigt noch nicht die gesamte Quadrantenausrichtung.':
            'The comparison covers only the sampled entries.',
        'Bericht nach Allianzen': 'Report by alliance',
        'Textbericht anzeigen': 'Show text report',
        'Bericht kopieren': 'Copy report',
        'TXT herunterladen': 'Download TXT',
        'Zurück zu Outposts &amp; Reports': 'Back to Outposts &amp; Reports',
    })
    source = source[:main_start] + main + source[main_end:]

    # The canonical 1024 × 1536 art contains the German caption as pixels.
    # Place the localized text over that strip without modifying the source image.
    source = translate(source, {'</head>': '''<style id="phx-territory-caption-style">
.phx-cinematic {
  container-type: inline-size;
}
.phx-territory-caption {
  position: absolute;
  inset: 67.75% 12% auto;
  height: 4.9%;
  display: grid;
  place-content: center;
  z-index: 1;
  margin: 0;
  background: linear-gradient(90deg, transparent, #04090d 8%, #04090d 92%, transparent);
  mask-image: linear-gradient(transparent, black 10%, black 92%, transparent);
  color: #eee7dc;
  font: normal 2.55cqw/1.2 Georgia, serif;
  text-align: center;
  pointer-events: none;
}
</style></head>'''})

    report_start = source.rindex('<script>', 0, source.index('function explicitQuadrant(row)'))
    report_end = source.index('</script>', report_start)
    report = translate(source[report_start:report_end], {
        "O:'O',OST:'O',EAST:'O',E:'O'": "O:'E',OST:'E',EAST:'E',E:'E'",
        "'O'": "'E'",
        'O:0': 'E:0',
        'row.O': 'row.E',
        'r.O': 'r.E',
        "'Nord'": "'North'",
        "'Ost'": "'East'",
        "'Süd'": "'South'",
        "'de'": "'en'",
        'Unbekannt': 'Unknown',
        'nicht angegeben': 'Not specified',
        'Noch keine Kartendaten übernommen.': 'No map data loaded yet.',
        'Quadranten zugeordnet (Regel x/y=600, noch nicht gegen Referenz geprüft): ': 'Mapped quadrants (x/y = 600): ',
        "' von '": "' of '",
        'Quelle:': 'Source:',
        "'Allianz'": "'Alliance'",
        "'Gesamt'": "'Total'",
        'Noch keine Daten': 'No data yet.',
        "'Referenz'": "'Reference'",
        "'Aktuell'": "'Current'",
        "'Gleich'": "'Match'",
        "'Abweichung'": "'Difference'",
        '${matched} Stichproben gleich · ${different} abweichend. Noch keine Gesamtfreigabe.':
            '${matched} matching samples · ${different} differences.',
        'KEINE QUELLE': 'NO SOURCE',
        'Datengrundlage: ': 'Dataset: ',
        ' Einträge · gefiltert: ': ' entries · filtered: ',
        'alle Allianzen': 'all alliances',
        'alle Quadranten': 'all quadrants',
        'Keine Treffer': 'No matches',
        ' Datensätze lokal geladen; ': ' records loaded; ',
        ' im aktuellen Bericht. ': ' in this report. ',
        ' ohne eindeutige Quadrantenzuordnung.': ' have an unknown quadrant.',
        'Keine Außenposten für diese Filter.': 'No outposts match these filters.',
        'Noch keine Kartendaten geladen.': 'No map data loaded yet.',
        "' Außenposten'": "' outposts'",
        'Aktuelle Boni': 'Current bonuses',
        ' gültige Datensatzobjekte · ': ' valid records · ',
        ' unterschiedliche Felder': ' distinct fields',
        'Ungültige Datensatzanzahl': 'Invalid number of records',
        "'Keine gültigen Datensätze'": "'No valid records'",
        'Alle Allianzen': 'All alliances',
        ' Datensätze übernommen; Quadranten gemäß vorhandener Karten-Geometrie zugeordnet; unklare Fälle bleiben ?. ':
            ' records loaded. Unknown quadrants are marked with ?.',
        'AUS OUTPOST MAP': 'FROM OUTPOST MAP',
        'Aus Outpost Map': 'From Outpost Map',
        'MANUELLER JSON-IMPORT': 'MANUAL JSON IMPORT',
        'Übernahme fehlgeschlagen: ': 'Unable to load map data: ',
        "file.addEventListener('change'": "$('report-file-select').addEventListener('click',()=>file.click());file.addEventListener('change'",
        'Datei zu groß (max. 5 MB).': 'File exceeds the 5 MB limit.',
        'Erwartet wird ein Array oder ein Objekt mit outposts/data/items als Array.':
            'Expected an array or an object containing an outposts, data or items array.',
        'Maximal 2000 Einträge.': 'A maximum of 2,000 entries is supported.',
        'Keine gültigen Datensätze gefunden.': 'No valid records found.',
        'Import fehlgeschlagen: ': 'Import failed: ',
        'Bericht kopiert.': 'Report copied.',
        'Kopieren nicht möglich: Bitte Text markieren.': 'Unable to copy the report. Select the text to copy it.',
    })
    source = source[:report_start] + report + source[report_end:]

    nav = re.search(r'<div aria-label="Territory Control Schnellnavigation" id="phx-r3-nav"[^>]*>.*?</div>', source)
    if not nav:
        raise ValueError('Outpost quick navigation is missing')
    navigation = translate(nav[0], {
        '<div aria-label=': '<div lang="en" aria-label=',
        'Territory Control Schnellnavigation': 'Territory Control quick navigation',
        'Öffne Festung': 'Open Fortress',
        'Öffne Karte': 'Open Map',
        'Öffne Berichte': 'Open Reports',
        'PYLON IX öffnen': 'Open PYLON IX',
        '>Festung<': '>Fortress<',
        '>Karte<': '>Map<',
        '>Berichte<': '>Reports<',
    })
    source = source[:nav.start()] + navigation + source[nav.end():]
    return translate(source, {'PHALANX · TERRITORY CONTROL · INTEGRIERTE ALPHA': 'PHALANX · TERRITORY CONTROL · INTEGRATED ALPHA'})
