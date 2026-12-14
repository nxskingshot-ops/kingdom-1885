# Outpost Reports V3.1 · Prüfung und Rückweg

Entwicklungsbranch `work/phx-outpost-reports-v31-20261214` · Prüfbasis `b805d87b67226258dd28ff265a497edb990e36a1` · Schutzbasis `e21dc09bc482b7d4ca897c4c6d6ee497cafe3988`.

## Release-Register

- Der [vorherige Lauf](https://github.com/nxskingshot-ops/kingdom-1885/actions/runs/49322481207) meldete eine Byteabweichung beim neuen Auth-Skript. Das erneut abgerufene Skript am [Deployment-Origin](https://af17fc61.nexus-phalanx-kvk-test.pages.dev/outpost-reports-v31/phx-auth-v2.js) und [Alias](https://phx-home-v4-english-final-20.nexus-phalanx-kvk-test.pages.dev/outpost-reports-v31/phx-auth-v2.js) entspricht dem Laufartefakt: HTTP 200, JavaScript, SHA-256 `8a91c1696e50e318e2ab2dd010ffa4fcf60db1ae0c5177468d3f62a99c14f62e`. Eine fehlende Datei liefert HTTP 200 mit HOME-HTML. Das ursprüngliche Antwortpaket wurde nicht gesichert. Eine verzögerte Alias-Umschaltung bleibt die naheliegende Erklärung.
- Nach dem vorherigen Deployment lieferte `/territory-ui/` ebenfalls HOME-HTML. Die 60 Dateien dieses Pfades wurden vom [ursprünglichen Deployment](https://f72a4954.nexus-phalanx-kvk-test.pages.dev/territory-ui/) bytegenau rekonstruiert. Die Pipeline prüft diesen Pfad gegen den ursprünglichen Origin und integriert ihn wieder. Sie prüft vorhandene Dateien vor dem Deployment und sämtliche Dateien danach am unveränderlichen Origin und am Alias. Sie kontrolliert außerdem den Login-CSP, JavaScript-MIME-Typ und Änderungen durch Fallbacks.
- Supabase meldete `phx-outpost-live-stage-v1` Version 2 und den aktiven Cron `5 */2 * * *` in GMT. Der bestehende Lesepfad enthält die V3.1-Statusfelder noch nicht. Die Anwendung zeigt fehlende Zeitwerte als `--:--:--` und bei unklarem Status die neutrale LED. Die geplante Backend-Aktivierung bleibt ein eigener Freigabepunkt. Es wurden weder zusätzliche Quellabrufe gestartet noch produktive Daten, SQL-Funktionen, Berechtigungen oder Cron-Jobs geändert.
- Vor einer Aktivierung die aktuellen Edge-Dateien und die Definition/ACL von `phx_outpost_stage_read()` sichern. Die vorherige Lesefunktion aus `staging/outpost-live-sync/storage-stage.sql` mit `CREATE OR REPLACE` und der dokumentierten ACL wiederherstellen, falls ein Rückweg erforderlich ist. Anschließend die vorherige Edge-Version wieder bereitstellen und einen authentifizierten GET prüfen. Der Wiederherstellungstest der Lesefunktion und Daten lief in isoliertem PostgreSQL.

## Feature- und FREEZE-Register

- HOME, Territory-Einstieg und das Karten-iframe sind geschützt. Der Build vergleicht den Territory-Einstieg und das Karten-iframe bytegenau mit `e21dc09`. Die 74 Außenposten, Koordinaten, Allianzfarben, Filter, Suche, Details, Zoom, Vollbild, Exporte und Reports bleiben an den vorhandenen Datenfluss gebunden.
- Reports übernimmt die bereits bereitgestellte kompakte Funktionskopfzeile aus `territory-ui`. Das Helmbild ist am ursprünglichen Deployment durch SHA-256 `5bd1fe63b377f60d667844974b2611f0906129c691cc960601790cfe481e0852` fixiert. Der Festungsausschnitt stammt aus der [freigegebenen Referenz](https://chatgpt.com/library?file_id=libfile_210583fbbad88191b960c6a36ad4f3a8&account_id=personal), SHA-256 der PNG `b71f753d80e52284ebd803f244991881623e2202b934f8780702147912aee080`. Das PYLON-IX-Emblem stammt aus der vorhandenen eingefrorenen HOME-Grafik.
- Historische `not_newer`-Einträge bleiben mehrdeutig. Die alte Validierung brach bei gleichem oder älterem Zeitstempel vor den Geometrieprüfungen ab. Neue `validated_unchanged`-Einträge erfordern vollständige Validierung und identische Werte bei identischem Quellzeitpunkt. Sie aktualisieren ausschließlich den erfolgreichen Abgleichzeitpunkt. Ältere oder widersprüchliche Daten sind Fehler. Ein überholter Schreibversuch liefert `superseded`, ohne Daten oder LED-Status zu überschreiben.

## Prüfmatrix

| Prüfpunkte | Ergebnis | Nachweis |
|---|---|---|
| Originalheader | BESTANDEN für Herkunft | Übernahme der bestehenden Implementierung und bitgenaue Helmgrafik. Android-Sichtabnahme ausstehend. |
| HOME-Regression | BESTANDEN für Build und Schutzprüfsummen | HOME-Artefakte und Eingangsregression via Chromium. |
| Territory-Control-Regression | BESTANDEN für Quellabgleich | Einstieg bytegleich. |
| Outpost Map 2.0 unverändert | BESTANDEN für Quellabgleich | Eingebettete Karte bytegleich. |
| 74 eindeutige Outposts | BESTANDEN | Validierter Prüfsnapshot. |
| Koordinaten-FREEZE | BESTANDEN | Koordinaten-/Level-Prüfsumme und Negativtest. |
| Allianzfarben | BESTANDEN für Quellabgleich | Geschütztes Karten-iframe. |
| Filter, Suche, Details, Zoom, Vollbild, JSON-/CSV-Export | BESTANDEN im vorherigen HTTPS-Build | [Erster Browsernachweis](https://github.com/nxskingshot-ops/kingdom-1885/actions/runs/49321791686/artifacts/16774106282). Die aktuelle Pipeline wiederholt die Prüfungen. |
| Reports, Import, Berechnungen, Navigation und Rücknavigation | BESTANDEN im vorherigen Build | Aktuelle UI-Regressionsprüfungen decken diese Pfade ab. |
| Benutzerrollen | BESTANDEN isoliert | Datenbank-RPC verweigert direkte Ausführung für anonyme und authentifizierte Rollen. |
| Authentifizierung | BESTANDEN mit Prüfkonto. Echtes FaQu-Konto NICHT GETESTET. | Simulierter Sitzungsaufbau und Login-CSP. |
| Speicherung und Datenintegrität | BESTANDEN isoliert | Transaktionaler Snapshot, konkurrierender Schreibversuch, historische Daten unverändert. |
| Grüne LED, Rote LED, Neutrale LED | NICHT GETESTET mit echtem V3.1-Backend | Browserprüfungen liefern kontrollierte Antworten. |
| Hochzählender Timer, Countdown | NICHT GETESTET mit echtem V3.1-Backend | Browserprüfungen verwenden kontrollierte Serverzeit. |
| Erfolgreicher Abgleich ohne Datenänderungen | BESTANDEN isoliert | Vollständige Validierung, Zeitstempel aktualisiert, Snapshot identisch. |
| Fehlgeschlagener Abgleich | BESTANDEN isoliert | Letzter Erfolg und gültiger Snapshot bleiben erhalten. |
| Wiederherstellung der Verbindung | NICHT GETESTET mit echtem V3.1-Backend | Browserprüfung simuliert Ausfall und anschließenden Erfolg. |
| Erhalt des letzten gültigen Snapshots | BESTANDEN isoliert | SQL- und Browserprüfung. |
| Mobile Darstellung | BESTANDEN im vorherigen Chromium-Build. Physisches Android NICHT GETESTET. | 393 × 852. |
| Desktop-Darstellung | BESTANDEN im vorherigen Chromium-Build | 1440 × 900. |
| HTTPS-Dateiintegrität | FEHLGESCHLAGEN im früheren CI-Lauf | Einzelabweichung nach Deployment, durch erneuten Abruf nicht reproduzierbar. |
| Bestehende Testpfade unverändert | FEHLGESCHLAGEN im früheren Deployment | `/territory-ui/` fehlte am Alias. Rekonstruktion separat gegen den Original-Origin bestätigt. |
| Backup-Integrität | BESTANDEN | Git-Rückkehrbranch zeigt auf den Ausgangscommit. Build-ZIP geprüft, SHA-256 `152a31835006875fba7ef3cb4304a7a3b07335cb7831473499e06ff96f6529ba`. |
| Wiederherstellbarkeit | BESTANDEN isoliert | Historischer Export und RPC-Wiederherstellung in PostgreSQL. Territory-Build gegen Original-Origin verglichen. |

## Android und Rückweg

Nach bestandenem HTTPS-Prüflauf auf dem Android-Gerät mit FaQu in der [V3.1-Vorschau](https://phx-home-v4-english-final-20.nexus-phalanx-kvk-test.pages.dev/outpost-reports-v31/) anmelden. HOME → Territory Control → Outpost Reports öffnen. Im Hoch- und Querformat Header, Menü und Zurück, Festung, beide Timer, LED, Quadranten, Filter und untere Navigation prüfen. Bis zu Matrix und Report-Export scrollen. Anschließend auf der Karte Suche, Filter und eine Detailansicht prüfen. Solange die Statusschnittstelle fehlt, sind Striche und neutrale LED erwartbar.

[Git-Rückkehrbranch](https://github.com/nxskingshot-ops/kingdom-1885/tree/backup/phx-outpost-reports-v31-baseline-20261214) · [Outpost-Live-Vorschau](https://phx-home-v4-english-final-20.nexus-phalanx-kvk-test.pages.dev/outpost-live/) · [unveränderlicher Territory-UI-Rückkehrpunkt](https://f72a4954.nexus-phalanx-kvk-test.pages.dev/territory-ui/).
