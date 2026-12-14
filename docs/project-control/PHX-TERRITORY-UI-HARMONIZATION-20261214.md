# PHX-TERRITORY-UI-HARMONIZATION-20261214

## Ausgangspunkt und funktionaler FREEZE

- Outpost-Live-Ausgangscommit [e21dc09bc482b7d4ca897c4c6d6ee497cafe3988](https://github.com/nxskingshot-ops/kingdom-1885/commit/e21dc09bc482b7d4ca897c4c6d6ee497cafe3988). Die aufgerufene Live-Vorschau unter `/outpost-live/` liefert die gleiche HTML-Datei wie der lokal reproduzierte Build.
- Geschützt sind die vollständige Territory-Control-Einstiegssektion, das originale Outpost-Map-iframe einschließlich Karte, Koordinaten, Marker, Allianzfarben, Filter, Legende und Steuerung, die Report-Berechnungen sowie bestehende Schnittstellen, Exporte, Navigation und Berechtigungen.
- Die isolierte Kandidatenfassung ergänzt zwei Funktions-Header mit blauem Augenakzent, Menüzugriff und Zurück. Das Menü verwendet die vorhandenen, englisch beschrifteten Schaltflächen. Die untere Navigation liegt nach dem jeweiligen Inhalt im normalen Seitenfluss. Die Reports übernehmen Bronze-, Gold- und Steintöne aus Royal Obsidian. Der Helmausschnitt stammt aus der eingefrorenen Territory-Einstiegsgrafik. Der Augenakzent entsteht per CSS. Für den Report-Hintergrund werden die vorhandene Steintextur und die vorhandene Territory-Szene verwendet.
- Für die Rückkehr zum Ausgangsstand den Git-Ausgangspunkt auschecken oder die vorhandene isolierte [Outpost-Live-Vorschau](https://phx-home-v4-english-final-20.nexus-phalanx-kvk-test.pages.dev/outpost-live/) verwenden. Der Deployment-Workflow vergleicht die bereits ausgelieferten Dateien vor einer Ergänzung des separaten Testpfads.

## Sicherung und Prüfungen

| Prüfung | Ergebnis |
|---|---|
| Quellarchiv | **BACKUP ERSTELLT.** Git-Archiv aus `e21dc09`, SHA-256 `b8a470bd324ded6f044a3fb44ad9016a83f4182811a65c31d957ffb17f03f8d7`. Originalbranch und Commit bleiben der entfernte Rückkehrpunkt. |
| Archivdateien | **INTEGRITÄT GEPRÜFT.** Alle versionierten Dateien stimmen nach dem Entpacken mit den Prüfsummen des Ausgangs-Checkouts überein. |
| Wiederherstellung | **WIEDERHERSTELLUNG GETESTET.** Der rekonstruierte Outpost-Live-Build aus dem entpackten Archiv stimmt mit dem lokalen Ausgangsbuild überein. Seine HTML-Datei entspricht bytegenau der bestehenden HTTPS-Vorschau. |
| Regressionen | **BESTANDEN.** 41 Tests für Outpost-Daten, Historie, Auth/Session, Profilanbindung und Wiederherstellung des historischen Datenexports in isoliertem PostgreSQL. |
| Geschützter Build | **BESTANDEN.** Territory-Einstieg, Map-iframe, Report-Steuerung, untere Navigation, alle Skriptblöcke, ursprünglichen Styles und 57 ausgelieferte Dateien außerhalb der HTML-Datei sind bytegleich. |
| Browserregression | **BESTANDEN.** Chromium bei 320×720, 393×852, 852×393 und 1440×900. Geprüft mit simuliertem Login und validiertem 74-Outpost-Datensatz. |
| Pixelvergleich | **BESTANDEN.** Territory-Einstieg und Karten-iframe zeigen bei 393×852 und 1440×900 jeweils 0 abweichende Pixel. Beim Kartenbild sind die äußeren Bedienelemente für die Aufnahme ausgeblendet. |
| Passwort-Reset | Der zusätzliche Auth-Browsertest erreicht auf dem Testpfad keinen Reset-Button. In beiden Outpost-Vorschauen ist der Button durch die unveränderte Konfiguration ausgeblendet. Der Rücksprung ist in AUTH V2 an den freigegebenen Pfad `/auth-v2/login/` gebunden. |
| Echtes FaQu-Konto und physisches Android | **NICHT GETESTET.** Sichtabnahme und echter Login auf dem isolierten Testlink bleiben offen. |
| Produktion | Keine Freigabe erteilt. |

## Isolierte Bereitstellung

[Testversion für die Sichtabnahme](https://phx-home-v4-english-final-20.nexus-phalanx-kvk-test.pages.dev/territory-ui/). App-Commit `2e923b4eb4c017ab93f5ad06b3adac6959246f74`. Der [erste Prüflauf](https://github.com/nxskingshot-ops/kingdom-1885/actions/runs/49284426224) veröffentlichte das isolierte Paket erfolgreich. Der sofortige HTTPS-Bytevergleich traf während der Umstellung auf die vorherige Antwort des Cloudflare-Alias. Der Prüfworkflow erkennt eine bereits ausgelieferte Fassung anhand der Dateiinhalte und prüft bei einer verzögerten Umstellung erneut.

**BESTANDEN.** Der [abschließende HTTPS-Prüflauf](https://github.com/nxskingshot-ops/kingdom-1885/actions/runs/49285069383) bestätigte die ausgelieferte HTML-Datei, Anmeldung, Skripte und Design-Dateien per Bytevergleich. Die Navigation und Datenregression bestanden zusätzlich auf der HTTPS-Vorschau mit simuliertem Konto und Testdatensatz in vier Chromium-Größen. Der Lauf übersprang die erneute Bereitstellung, weil bereits die geprüften Dateien ausgeliefert wurden. Der Server akzeptiert den Testorigin und weist anonyme Aufrufe des Outpost-Feeds mit HTTP 401 sowie einen fremden Origin mit HTTP 403 ab.

## Android-Sichtabnahme

Auf dem isolierten Testpfad mit FaQu anmelden und HOME → Territory Control öffnen. Einstieg mit dem bisherigen Stand vergleichen. Karte öffnen und Header, Menü, Zurück, Marker, Filter, Zoom und Vollbild prüfen. Reports über Karte oder Einstieg öffnen. Rahmen, Lesbarkeit, Matrix und unteren Navigationsbereich im Hoch- und Querformat prüfen. Für Beanstandungen Screenshot und Ausrichtung festhalten.
