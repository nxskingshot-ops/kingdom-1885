# PHALANX HOME V4.1 · Command Center · 07.12.2026

Die [genehmigte Vorlage](PHX-HOME-V41-COMMAND-CENTER-DESIGN-FREEZE-20261207.md) ist im isolierten AUTH-V2-Arbeitsbranch integriert. Ausgangspunkt `021f14b808dbecbf5daacca6830901dfb3ac3cc3`. Der zuletzt ausgelieferte HOME-CSS-Stand wurde per HTTPS geladen und stimmte bytegenau mit dem Ausgangsbuild überein. [Vorheriger Preview-Lauf](https://github.com/nxskingshot-ops/kingdom-1885/actions/runs/47877285515)

## Grafik und Funktionsumfang

- Die bytegleiche [Original-PNG](../../android-stage/artwork/home-v41-command-center/original.png) misst 1774×887 Pixel. SHA-256 `4b988ab07db59eb162e9ec98c1fd1d5585c7f2880a6be36dbab1fc376451127e` stimmt mit dem Freeze und der unabhängig geladenen Originaldatei überein.
- AUTH V2 verwendet den durchgehenden, proportional skalierten Ausschnitt bis Zeile 850 unmittelbar vor den angeschnittenen Rasterkacheln im Original. Die beiden Lambda-Banner, Löwenkopf, Fackeln, Tisch und Rahmen nutzen diesen Ausschnitt. Die veröffentlichungsfähigen WebPs und ihre Prüfsummen liegen neben der Original-PNG.
- Fest eingebrannte Beispieltexte, Rollenanzeige und PYLON-Muster wurden in der Laufzeitgrafik ausgespart. PYLON IX nutzt das bestehende eingefrorene Emblem. Profil, Rolle, LED, Datenstatus und Settings bleiben echte App-Elemente. Der englische Schriftzug ist Teil der Vorlage. Der programmatische Titel bleibt in allen Sprachen vorhanden. DE und FR verwenden den übersetzten Titel über der freigestellten Schriftfläche.
- Acht HOME-Kacheln mit bestehenden Bildern, Inhalten, Zielen, Reihenfolge und Status. Mobile Abstände sowie Kachelschrift und Bildspalten sind auf die Zielhöhe abgestimmt. War Room, PYLON IX und der Transfer-Einstieg bleiben verfügbar.
- Vergleich gegen den wiederhergestellten Ausgangsbuild. Unterschiede beschränken sich auf HOME-Auszeichnung, HOME-CSS, zusammenhängende Grafikdateien und die DOM-Positionierung bzw. Sprache des HOME-Bereichs. Login, Account-Sitzung, War-Room-Liveprofil, Module und Profildaten-Code sind bytegleich. Die produktive Umgebung und die Backend-Konfiguration waren nicht Teil der Änderung.

## Rückweg

- **BACKUP ERSTELLT.** Git-Quellarchiv. Lokale Archiv-SHA-256 `af06eb10be15d14e14a91f8de8f183a76c0b82c8c4dc6d93dabfa692ff9d7c03`. Der [Rückkehrbranch](https://github.com/nxskingshot-ops/kingdom-1885/tree/backup/phx-home-before-v41-final-integration-20261207) zeigt auf den exakten Ausgangspunkt.
- **INTEGRITÄT GEPRÜFT.** 834 archivierte Dateien wurden einzeln mit dem Git-Objekt und der extrahierten Datei abgeglichen. Der Workflow archiviert zusätzlich die Ausgangsquelle zur Prüfevidenz.
- **WIEDERHERSTELLUNG GETESTET.** Der AUTH-V2-Ausgangsbuild wurde separat aus dem entpackten Git-Quellarchiv gebaut. Bei Rücknahme die Integration im Arbeitsbranch revertieren und ausschließlich das vorhandene Preview ausrollen. Datenbank- und Edge-Restore: **NICHT GETESTET**.

## Prüfergebnis

| Prüfung | Status |
|---|---|
| AUTH-V2-Build, Schutzgrafiken, Quell- und Asset-Hashes | **BESTANDEN** lokal. |
| HOME-Layout bei sieben Chromium-Viewports in EN, DE und FR | **BESTANDEN**. Acht Kacheln ohne Scrollen bei 393×725 und 420×774 CSS-Pixeln. Bei 320×568 bleibt die letzte Kachel per Scrollen erreichbar. |
| PYLON IX, Transfer, Settings, War Room und fünf bestehende Kacheleinstiege | **BESTANDEN** im vorhandenen Browsertest. Kingdom Scout und Transfer verwenden dabei Testantworten. |
| Territory Control, Outpost Map und Reports mit Rückweg | **BESTANDEN** in Chromium. 74 bestehende Outposts lesend abgerufen, Filter, Zoom, Vollbild sowie JSON-/CSV-Export geprüft. Kein Schreibtest auf Live-Daten. |
| Anmeldung, Reload, Logout, Rollenwechsel, Datenstatus und Wiederherstellung | **BESTANDEN** mit Browser-Fixtures. 27 bestehende Tests für Session, Identität, Datenzugriff und Profil-Handler bestanden. |
| Sämtliche acht Navigationsziele verfügbar | **FEHLGESCHLAGEN** als Gesamtkriterium. KvK Preparation, Alliance Comparison und Player Intelligence stehen wie im Ausgangsstand auf „Integration pending“. |
| Echtes FaQu-Konto, MightPulse-Profilabruf, sämtliche realen Rollen und GOD MODE | **NICHT GETESTET**. |
| Physische Android-Sichtprüfung | **NICHT GETESTET**. |

HTTPS-, Workflow- und Artefaktnachweise folgen nach dem Preview-Lauf.
