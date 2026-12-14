# PHX Outpost Live · 14.12.2026

Ausgangspunkt `c506fa9697a98f3908c9c294f837e456707bb2da`. Der Rückkehrbranch `backup/phx-outpost-before-live-20261214` zeigt auf diesen Commit. Das Git-Archiv wurde entpackt und der AUTH-V2-Ausgangsbuild separat wiederhergestellt. Das wiederhergestellte App-HTML ist bytegleich mit dem Ausgangsbuild.

- Outpost Map 2.0 und Outpost Reports teilen sich im Preview einen authentifizierten App-Abruf. Der manuelle JSON-Import und die bisherigen Report-Exporte bleiben verfügbar. Der Kartenexport verwendet die sichtbare Filterauswahl und enthält getrennte Felder für beobachtete und historische Werte.
- Der Datenstand zeigt MightPulse-Zeit, letzten erfolgreichen Abruf und veraltete Daten an. Ohne gültigen neuen Abruf bleibt innerhalb der laufenden App der letzte gültige Stand sichtbar. Der Server behält seinen letzten gültigen Snapshot dauerhaft. Offizielle Zuweisungen bleiben unbekannt, bis es eine geprüfte Quelle gibt.
- Bestehende Sandbox, geometrische Regeln, Originalgrafiken, Farbzuordnung und Akademiemarkierungen bleiben im Preview erhalten. Der Karten-Viewport endet oberhalb der vorhandenen Schnellnavigation, damit Detail- und Exportsteuerung erreichbar bleiben.
- Separater Preview-Pfad `/outpost-live/` auf dem vorhandenen Testorigin. Die CI vergleicht vor Auslieferung die Bytes der bisherigen Pfade. Auth- und War-Room-Konfiguration werden aus dem bestehenden Vorschau-Build übernommen. Die alte Login-Adresse behält ihren freigegebenen Passwort-Reset. Für den neuen Pfad liegt keine bestätigte Reset-Weiterleitung vor.
- Der Edge-Endpunkt `phx-outpost-live-stage-v1` liefert eine explizite Feldliste nach Prüfung eines bestehenden App-Tokens. Cron verwendet das vorhandene serverseitige Secret. SQL-Funktionen und Protokoll sind ausschließlich der Serverrolle zugänglich. Historische Tabelle, Sheets-Sync und bestehende Rollen bleiben erhalten.
- Der Cron-Job `phx-outpost-live-stage-v1` ist für Minute 05 jeder geraden UTC-Stunde eingerichtet. Er prüft das kontoweite Kontingent über den kostenlosen Usage-Endpunkt. Ein Abruf ohne gültige und neuere 74er-Momentaufnahme erzeugt ausschließlich einen Prüfstatus. Snapshot und Änderungsereignisse werden beim Erfolg gemeinsam gespeichert.
- Kontingentprobe `747`: HTTP 200, 5.000 pro Tag, 4.868 verfügbar, 60 pro Minute verfügbar. Manueller End-to-End-Abgleich `748`: HTTP 200, neuer Snapshot `PHX-OUTPOST-LIVE-SNAPSHOT-20261214T095653.600Z`, 74 Datensätze, 74 eindeutige IDs, keine Besitzer- oder Bonusänderungen bei diesem Abruf.

## Testmatrix

| Prüfung | Ergebnis |
| --- | --- |
| 74/74 Outposts | BESTANDEN · Live-Readback und isolierter Test |
| Koordinaten-FREEZE | BESTANDEN · MD5 `d3e498a60d0aa1ff95de84c754255ea0` und Abweisung geänderter Koordinaten |
| Gebäudelevel | BESTANDEN · unveränderte Zuordnung, falsches Level abgewiesen |
| Gebäudetypen | BESTANDEN · historische Referenz, falscher Typ abgewiesen |
| Bonuswerte | BESTANDEN · Armory L2 +5 %, L4 +8 %, ungültiger Bonus abgewiesen |
| Aktuelle Besitzer | BESTANDEN · MightPulse-Abruf und gespeicherter Snapshot |
| MYM/MyM | BESTANDEN · exakte Tags |
| Historische Datenintegrität | BESTANDEN · 74 historische Datensätze, MD5 `52339197737b830e6a0e4f0830c5565c` |
| Offizielle Zuweisungen | BESTANDEN · getrennt als unbekannt. Tatsächliche Zuordnungen NICHT GETESTET · autoritative Quelle fehlt. |
| Fehlerhafte API-Antworten | BESTANDEN · isoliert |
| Fehlende Outposts | BESTANDEN · isoliert |
| Doppelte IDs | BESTANDEN · isoliert |
| Veraltete Daten | BESTANDEN · isoliert |
| Synchronisierungsfehler | BESTANDEN · isoliert, letzter gültiger Datenstand erhalten |
| History-Protokoll | BESTANDEN · isolierter PostgreSQL-Test für exakte Besitzer- und Bonusänderungen |
| Benutzerrollen | BESTANDEN · isoliert für anon, authenticated und service_role. Persönliches FaQu-Konto NICHT GETESTET. |
| Unberechtigte Zugriffe | BESTANDEN · isolierte SQL-Rollen, HTTP 401 ohne Sitzung, HTTP 403 für fremden Origin |
| Speichern und Laden | BESTANDEN · SQL-Transaktion, veralteter Parallelversuch abgewiesen und Live-Readback |
| Navigation | BESTANDEN · HOME → Territory Control → Karte und Reports mit Rückweg |
| Filter | BESTANDEN · exakte Allianz-Tags, Quadrant, Typ, Level, Suche und kombinierte Auswahl |
| Zoom | BESTANDEN · Zoom und Reset |
| Vollbild | BESTANDEN · Öffnen und Schließen |
| JSON-/CSV-Export | BESTANDEN · passende gefilterte Karte, Report-Text und Matrix-CSV |
| Reports | BESTANDEN · Direkteinstieg und automatische Übernahme derselben 74 Datensätze, ohne zweiten Abruf |
| Android-Darstellung | BESTANDEN in Chromium bei 393×852 CSS-Pixeln mit Touch-Kontext. Physisches Android NICHT GETESTET. |
| Desktop-Darstellung | BESTANDEN in Chromium bei 1440×900 CSS-Pixeln. |
| Regressionen | BESTANDEN · 27 vorhandene Session-, Identitäts- und Profiltests, AUTH-V2-Browserlauf des wiederhergestellten Ausgangsbuilds sowie 14 Live- und Speichertests |
| Backup-Integrität | BESTANDEN · Git-Archiv und historischer Export geprüft. Historische Exportdatei SHA-256 `422a81824e7a2392aa14f5ab3cce1665895cd745a9b7ed19974cb6685ca2d407`. |
| Isolierter Wiederherstellungstest | BESTANDEN · historischer Export in frischem PostgreSQL/PGlite einschließlich bytegleichem JSONB-Aggregat und gleicher DB-MD5. Git-Ausgangsbuild separat wiederhergestellt. |
| Geplanter Zwei-Stunden-Abgleich | BESTANDEN · Cron-Lauf um 11:05 MEZ, HTTP 200 (Abruf 750). Der wiederholte Quellstand wurde als `not_newer` erkannt. Der 74er-Snapshot blieb gültig und unverändert. |

Alpha 23 hat 1.101.982 Bytes und SHA-256 `e8109617ef6d4578f4bfd7ca3a519bceedbae0850b432e6f27e24ef2d82fe0b0`. Alpha 24 hat SHA-256 `4a6481b8b85cc5d0e432961d129d77000b42a31479d7f0201243bed28b02f937`. Stylesheet und drei eingebettete Bilder sind in den beiden Referenzen bytegleich. Die 74 Alpha-24-Datensätze entsprechen dem geprüften Overlay bei Koordinaten, Level, Besitzer, Bonus und beiden ID-Systemen. Eigenständiger Chromium-Test der gespeicherten Alpha 24 bei 393×852 bestanden, einschließlich Suche, Details, kombinierter Filter, MYM/MyM, Quadranten, Zoom, Vollbild, Leerzustand, JSON/CSV und JavaScript-Prüfung.

## Rückweg

Cron bei Rücknahme mit `cron.alter_job(2, active := false)` pausieren. Die Vorschau auf den früheren Cloudflare-Deploy zurücksetzen oder den isolierten Pfad durch erneute Auslieferung der gesicherten Vorschau entfernen. Beide Datenbestände und das Prüfprotokoll aufbewahren. Die unveränderte AUTH-V2-Vorschau bleibt der Rückweg für den App-Betrieb. Eine produktive Backend- oder Frontend-Rücknahme ist in diesem Testumfang nicht erforderlich.

## HTTPS-Bereitstellung

**BESTANDEN.** App-Commit `34af68d7415614b2c4cc903191177271866ea2a8`. [Isolierte HTTPS-Testversion](https://phx-home-v4-english-final-20.nexus-phalanx-kvk-test.pages.dev/outpost-live/). Der [ursprüngliche Cloudflare-Deploy](https://github.com/nxskingshot-ops/kingdom-1885/actions/runs/49260850398) war erfolgreich. Der erste Dateivergleich musste für Cloudflares kanonische Weiterleitungen korrigiert werden. Der [korrigierte Lauf](https://github.com/nxskingshot-ops/kingdom-1885/actions/runs/49261407093) verglich die vorhandene Vorschau bytegenau, übersprang eine identische Neuveröffentlichung und bestand die Browserprüfungen direkt auf HTTPS bei 393×852 und 1440×900. [Browser-Evidenz](https://github.com/nxskingshot-ops/kingdom-1885/actions/runs/49261407093/artifacts/16738346763).

## English Outpost module

Der Projektverantwortliche hat die vorherige Vorschau auf einem physischen Android-Gerät bestätigt. Die neue Sprachfassung gilt für Territory Control, Outpost Map, Reports und ihre Schnellnavigation auf dem isolierten Testpfad. Englische Texte umfassen Filter, Details, Statusmeldungen, Import und Exporte. Osten erscheint als **E / East**. Frühere JSON-Importe mit **O / Ost**, deutschen Feldnamen und Quadranten bleiben lesbar. Artwork, Markierungen, Farbzuordnung und Spielkoordinaten verwenden weiterhin den freigegebenen Stand. Die gespeicherten Alpha-23- und Alpha-24-Referenzen bleiben eigenständige Artefakte.

**BESTANDEN.** App-Commit `01f5c88e930919d4721cbf3e9fa5610eaddb6fa6`. Der [HTTPS-Prüflauf](https://github.com/nxskingshot-ops/kingdom-1885/actions/runs/49263272085) bestätigte den englischen Testpfad bei 393×852 und 1440×900. Der Browserlauf prüfte englische Navigation, E/East in Karte und Report, englische CSV-Kopfzeilen, die Lesbarkeit alter JSON-Importe mit O/Ost sowie den unveränderten Datenabruf mit 74 Outposts. Die englische Vorschau wurde auf keinem physischen Android-Gerät geprüft.

Der Android-Screenshot zeigte einen deutschsprachigen Untertitel als Bestandteil der Territory-Control-Grafik. Der isolierte Preview-Build überlagert diesen Bildstreifen mit dem englischen Untertitel als auswählbarem Seitentext. Die Grafikdatei und die Schaltflächenbereiche bleiben im Original erhalten.
