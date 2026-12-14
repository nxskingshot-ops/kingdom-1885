# Outpost Reports V3.1 · Prüfung und Rückweg

Entwicklungsbranch `work/phx-outpost-reports-v31-20261214` · Prüfbasis `b805d87b67226258dd28ff265a497edb990e36a1` · Schutzbasis `e21dc09bc482b7d4ca897c4c6d6ee497cafe3988`.

[HTTPS-Testversion](https://phx-home-v4-english-final-20.nexus-phalanx-kvk-test.pages.dev/outpost-reports-v31/) · App-Commit `79abcc0e2ccaf25d6be3b81084881403e2222836` · [CI-Lauf](https://github.com/nxskingshot-ops/kingdom-1885/actions/runs/49326199934) · [Browsernachweis auf HTTPS](https://github.com/nxskingshot-ops/kingdom-1885/actions/runs/49326199934/artifacts/16772059799) · [Geprüftes Build-Paket](https://github.com/nxskingshot-ops/kingdom-1885/actions/runs/49326199934/artifacts/16773469573)

## Release-Register

- Der [vorherige Lauf](https://github.com/nxskingshot-ops/kingdom-1885/actions/runs/49322481207) meldete eine Byteabweichung beim neuen Auth-Skript. Das erneut abgerufene Skript am [Deployment-Origin](https://af17fc61.nexus-phalanx-kvk-test.pages.dev/outpost-reports-v31/phx-auth-v2.js) und [Alias](https://phx-home-v4-english-final-20.nexus-phalanx-kvk-test.pages.dev/outpost-reports-v31/phx-auth-v2.js) entspricht dem Laufartefakt: HTTP 200, JavaScript, SHA-256 `8a91c1696e50e318e2ab2dd010ffa4fcf60db1ae0c5177468d3f62a99c14f62e`. Eine fehlende Datei liefert HTTP 200 mit HOME-HTML. Das ursprüngliche Antwortpaket wurde nicht gesichert. Eine verzögerte Alias-Umschaltung bleibt die naheliegende Erklärung.
- Nach dem vorherigen Deployment lieferte `/territory-ui/` ebenfalls HOME-HTML. Die 60 Dateien dieses Pfades wurden vom [ursprünglichen Deployment](https://f72a4954.nexus-phalanx-kvk-test.pages.dev/territory-ui/) bytegenau rekonstruiert. Die Pipeline prüft diesen Pfad gegen den ursprünglichen Origin und integriert ihn wieder. Sie prüft vorhandene Dateien vor dem Deployment und sämtliche Dateien danach am unveränderlichen Origin und am Alias. Sie kontrolliert außerdem den Login-CSP, JavaScript-MIME-Typ und Änderungen durch Fallbacks.
- Die Pipeline bestätigte 175 bereits vorhandene Dateien vor der Veröffentlichung, 60 wiederhergestellte Territory-Dateien am ursprünglichen Origin und jeweils 296/296 Dateien am [neuen Deployment-Origin](https://d24e870d.nexus-phalanx-kvk-test.pages.dev/outpost-reports-v31/) und am Alias. Anmeldung, CSP, Navigation und Regressionen bestanden im HTTPS-Browserlauf mit Testkonto und Testdaten.
- Für den isolierten Testbetrieb wurde die bestehende Vorschaufunktion `phx-outpost-live-stage-v1` von Version 2 auf Version 3 aktualisiert. Die Stage-Lesefunktion liefert den letzten validierten Erfolg. Aufrufrechte, JWT-Validierung im Handler, CORS und der aktive Cron `5 */2 * * *` in GMT blieben erhalten. Der öffentliche Preflight liefert 204, ein anonymer GET 401 und ein fremder Origin 403. Die sieben ausgelieferten Edge-Dateien entsprechen bytegenau den geprüften Dateien.
- Die lesende Datenbankprüfung auf dem Testbestand bestätigte 74 Zeilen und den echten Abgleich um 14:05:04 UTC (15:05:04 MEZ) vom 14.12.2026. Nur `service_role` darf die Stage-RPC direkt aufrufen. Das Testen einer bereits protokollierten Fehlersituation erfolgte isoliert. Es wurden für diese Prüfung keine zusätzlichen Datenanbieterabfragen ausgelöst.
- Erster planmäßiger Abgleich nach Aktivierung: Cron-Start am 14.12.2026 um 17:05:00 MEZ (16:05:00 UTC), bestätigter Erfolg um 17:05:05 MEZ. Das Stage-V3-Protokoll meldet `ok`, 74 Zeilen, keine Änderungen der Besitz-/Bonuswerte und eine entsprechend fortgeschriebene letzte Erfolgszeit. Der Abgleich lief über den bestehenden Cron.
- Die sieben zuvor ausgelieferten Edge-Dateien stimmen mit dem Rückkehrcommit überein. Das Archiv mit diesen Dateien und beiden SQL-Definitionen samt ACL wurde auf Integrität geprüft, SHA-256 `9602fa7032e8fd048cf700248850e96f8ff6152c1c30d7e24a2af4f00f07c0f3`. Für Backend-Rückkehr zunächst den Funktion-Bundle aus `e21dc09` erneut bereitstellen, dann die Lesefunktion aus `staging/outpost-live-sync/storage-stage.sql` mit `CREATE OR REPLACE` und der dokumentierten ACL wiederherstellen. Der Wiederherstellungstest der Lesefunktion und Daten lief in isoliertem PostgreSQL.


## Feature- und FREEZE-Register

- HOME, Territory-Einstieg und das Karten-iframe sind geschützt. Der Build vergleicht den Territory-Einstieg und das Karten-iframe bytegenau mit `e21dc09`. Die 74 Außenposten, Koordinaten, Allianzfarben, Filter, Suche, Details, Zoom, Vollbild, Exporte und Reports bleiben an den vorhandenen Datenfluss gebunden.
- Reports übernimmt die bereits bereitgestellte kompakte Funktionskopfzeile aus `territory-ui`. Das Helmbild ist am ursprünglichen Deployment durch SHA-256 `5bd1fe63b377f60d667844974b2611f0906129c691cc960601790cfe481e0852` fixiert. Der Festungsausschnitt stammt aus der [freigegebenen Referenz](https://chatgpt.com/library?file_id=libfile_210583fbbad88191b960c6a36ad4f3a8&account_id=personal), SHA-256 der PNG `b71f753d80e52284ebd803f244991881623e2202b934f8780702147912aee080`. Das PYLON-IX-Emblem stammt aus der vorhandenen eingefrorenen HOME-Grafik.
- Historische `not_newer`-Einträge bleiben mehrdeutig. Die alte Validierung brach bei gleichem oder älterem Zeitstempel vor den Geometrieprüfungen ab. Neue `validated_unchanged`-Einträge erfordern vollständige Validierung und identische Werte bei identischem Quellzeitpunkt. Sie aktualisieren ausschließlich den erfolgreichen Abgleichzeitpunkt. Ältere oder widersprüchliche Daten sind Fehler. Ein überholter Schreibversuch liefert `superseded`, ohne Daten oder LED-Status zu überschreiben.

## Prüfmatrix

| Prüfpunkte | Ergebnis | Nachweis |
|---|---|---|
| Originalheader | BESTANDEN für Build und Chromium | Bestehende kompakte Funktionskopfzeile, Menü, Zurück und Sticky-Verhalten geprüft. Physische Sichtabnahme ausstehend. |
| HOME-Regression | BESTANDEN | Schutzprüfsummen; HOME → Territory und zurück im HTTPS-Browserlauf. |
| Territory-Control-Regression | BESTANDEN | Einstieg bytegleich; Chromium-Regression. |
| Outpost Map 2.0 unverändert | BESTANDEN | Karten-iframe bytegleich. |
| 74 eindeutige Outposts | BESTANDEN | SQL, Datenvalidierung und HTTPS-Browserlauf. |
| Koordinaten-FREEZE | BESTANDEN | Prüfsumme über Koordinaten und Level; Negativtests. |
| Allianzfarben | BESTANDEN | Originales Karten-iframe mit identischer Farbzuordnung. |
| Filter | BESTANDEN | Allianz-, Typ-, Level- und Quadrantenfilter im HTTPS-Browserlauf. |
| Suche | BESTANDEN | Koordinatensuche und leere Trefferliste. |
| Details | BESTANDEN | Einzelansicht, Bonus und historische/offizielle Felder. |
| Zoom | BESTANDEN | Vergrößern und Standardausschnitt. |
| Vollbild | BESTANDEN | Erweiterte Kartenansicht und Rückkehr. |
| JSON-/CSV-Export | BESTANDEN | Kartenexporte und Report-Matrix-CSV aus dem Browser geladen und geprüft. |
| Reports | BESTANDEN | Gruppen, Bonusdetails, Matrix und Text-Export. |
| Import | BESTANDEN | Import von JSON mit älteren Feldnamen. |
| Berechnungen | BESTANDEN | Quadrantenzuordnung, Gruppen und Matrix mit 74 Zeilen und Prüfdaten. |
| Navigation und Rücknavigation | BESTANDEN | HOME, Territory, Karte, Reports, Menü, Zurück und aktive Ansicht. |
| Benutzerrollen | BESTANDEN für RPC-Berechtigungen | Anon und Authenticated ohne direkten RPC-Zugriff; Service-Rolle erlaubt. Persönliche App-Rollenprüfung ausstehend. |
| Authentifizierung | BESTANDEN im Prüfkonto und bei Anonym-/Origin-Abweisung | Echtes FaQu-Konto NICHT GETESTET. |
| Speicherung und Datenintegrität | BESTANDEN | Transaktionaler Snapshot, konkurrierender Schreibversuch und unveränderter historischer Datenbestand in isolierter Datenbank. |
| Grüne LED | BESTANDEN mit Prüfdaten | Grüne LED auf physischem Android bestätigt. Die Identität des aktiven Kontos ist im Screenshot nicht sichtbar. |
| Rote LED | BESTANDEN mit Prüfdaten | Echter Fehler nach dem Rollout NICHT GETESTET. |
| Neutrale LED | BESTANDEN mit Prüfdaten | Unbestätigter Status und unerreichbare Schnittstelle. |
| Hochzählender Timer | BESTANDEN mit Prüfdaten | Aufwärtsbewegung im mobilen und Desktop-Browser geprüft, mit Edge-Zeit plus monoton verstrichener Browserzeit. Anzeige im korrekten Format auf physischem Android bestätigt. Zeitverlauf am Gerät NICHT GETESTET. |
| Countdown | BESTANDEN mit Prüfdaten | Abwärtsbewegung, planmäßiger UTC-Termin, beide Zeitumstellungen und HH:MM:SS geprüft. Ein abgelaufener Countdown änderte den Status nicht. Anzeige im korrekten Format auf physischem Android bestätigt. Zeitverlauf am Gerät NICHT GETESTET. |
| Erfolgreicher Abgleich ohne Datenänderungen | BESTANDEN live und isoliert | Planmäßiger Lauf um 17:05 MEZ ohne Besitz-/Bonusänderungen. Separater Test für denselben Quellzeitpunkt mit identischem Snapshot. |
| Fehlgeschlagener Abgleich | BESTANDEN isoliert | Letzter Erfolg und gültiger Snapshot bleiben erhalten. |
| Wiederherstellung der Verbindung | BESTANDEN im HTTPS-Browserlauf | Simulierter Ausfall, Fehlerstatus und anschließende erfolgreiche Antwort. |
| Erhalt des letzten gültigen Snapshots | BESTANDEN | SQL- und HTTPS-Browserprüfung mit simuliertem Ausfall. |
| Mobile Darstellung | BESTANDEN in Chromium 393 × 852 | Header bleibt sichtbar, letzter Report-Button liegt oberhalb der Navigation. Android im Hochformat per Screenshot bestätigt. Querformat und Scrollende am Gerät NICHT GETESTET. |
| Desktop-Darstellung | BESTANDEN in Chromium 1440 × 900 | Gleiche Regressionsprüfungen wie mobil. |
| HTTPS-Dateiintegrität | BESTANDEN | 296/296 an Deployment-Origin und Alias, einschließlich Login-CSP. |
| Bestehende Testpfade | BESTANDEN | 175 Bestandspfade geprüft und 60 Territory-UI-Dateien wiederhergestellt. |
| Backup-Integrität | BESTANDEN | Git-Rückkehrbranch zeigt auf Ausgangscommit; Paket und sieben Edge-Dateien geprüft. |
| Wiederherstellbarkeit | BESTANDEN isoliert | Historischer Export und RPC-Wiederherstellung in PostgreSQL; Territory-Build gegen Original-Origin verglichen. Backend-Rollback auf der laufenden Stage NICHT GETESTET. |

## Android-Gerätenachweis

**BESTANDEN im Hochformat, per Screenshot.** Outpost Map 2.0 zeigt 74/74 Außenposten, den frischen Datenstand um 19:05 MEZ, Allianzlegende, Filter und Kartensteuerung. Outpost Reports zeigt den kompakten Funktionsheader, die grüne LED, beide Timer im Format HH:MM:SS (01:05:04 / 00:54:50), 74 Außenposten, 11 Allianzen und 74/74 zugeordnete Quadranten. Die aktive Ansicht ist in beiden Screens hervorgehoben. Die sichtbare Reports-Statusleiste enthält keinen Anbieternamen.

**NICHT GETESTET am Gerät anhand dieser Bilder.** FaQu-Kontoidentität und Anmeldevorgang, Querformat, Menü- und Zurück-Aktion, Verhalten beim Scrollen bis zum letzten Report-Element, Export sowie rote und neutrale LED.

## Android und Rückweg

Auf dem Android-Gerät mit FaQu in der [V3.1-Vorschau](https://phx-home-v4-english-final-20.nexus-phalanx-kvk-test.pages.dev/outpost-reports-v31/) anmelden. HOME → Territory Control → Outpost Reports öffnen. Im Hoch- und Querformat Header, Menü und Zurück, Festung, beide Timer, LED, Quadranten, Filter und untere Navigation prüfen. Bis zu Matrix und Report-Export scrollen. Anschließend auf der Karte Suche, Filter und eine Detailansicht prüfen. Falls die Vorschau keine bestätigte Statusantwort erhält, zeigt sie Striche und eine neutrale LED. Ein echter fehlgeschlagener Abgleich darf nicht künstlich ausgelöst werden.

[Git-Rückkehrbranch](https://github.com/nxskingshot-ops/kingdom-1885/tree/backup/phx-outpost-reports-v31-baseline-20261214) · [Outpost-Live-Vorschau](https://phx-home-v4-english-final-20.nexus-phalanx-kvk-test.pages.dev/outpost-live/) · [unveränderlicher Territory-UI-Rückkehrpunkt](https://f72a4954.nexus-phalanx-kvk-test.pages.dev/territory-ui/).
