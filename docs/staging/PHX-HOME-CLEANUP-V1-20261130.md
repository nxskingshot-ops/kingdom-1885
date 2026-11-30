# PHALANX HOME Cleanup V1

Stand 30.11.2026 · isolierter Arbeitsbranch `work/phx-home-cleanup-v1-20261130`.

## Bestand und Änderung

- Basis `340ea69fd9c7ddf248f20561ce5df2760ec7bc4c`. Der reguläre Referenzbuild lieferte dasselbe HOME-HTML wie der bestehende [FaQu-Pilot](https://faqu-auth-pilot-20261130.nexus-phalanx-kvk-test.pages.dev/). SHA-256 `dc9602e3bc30058a7736fdc336a7d0323e4d1d2bf8c21de3e73c4051b0857f0e`. Der Pilot-Workflow setzt Transfer Scouting wie dokumentiert auf dessen eigenen HTTPS-Host.
- Die optionale Build-Variante `cleanup-v1` entfernt genau fünf Elemente der HOME-Navigationsleiste: HOME, War Room, Command Center, Territory Control und Reports. PYLON IX bleibt. Header, Kartenmarkup, CSS, Router und Auth-Skripte des Ausgangsstands sind bytegleich. Die Originaldateien unter `android-stage/www` und die bestehende Prüfsummenliste bleiben geschützt.
- Die vier Kacheln behalten ihre bisherige Funktion. Territory Control ist der aktive Karteneinstieg. Die Transfer-Kachel öffnet den bestehenden Transfer-Scouting-Pfad über PYLON IX. KvK Vorbereitung und Allianzvergleich sind im HOME dieses Builds weiterhin Ankündigungskacheln.
- Epic Navigation V2 RC5 (acht Banner) ist historisch und ausgemustert. Kein aktiver Design-FREEZE dieser Navigation. Das [Master Register](https://github.com/nxskingshot-ops/kingdom-1885/blob/governance/phalanx-project-control-20261021/docs/project-control/PHX-MASTER-REGISTER-V1-20261029.md) führt V2 schon als ausgemustert. Ältere Verweise bleiben als historische Dokumentation erhalten.

## Testprotokoll

| Prüfung | Ergebnis | Umfang |
|---|---|---|
| Alternativwege vor Entfernung | BESTANDEN | Chromium bei 320, 393 und 430 CSS-Pixeln. Ausgangsbuild mit beiden War-Room-Hotspots, Territory-Kachel, Outpost Map, Reports, PYLON IX und Rücknavigation. Command Center direkt sichtbar beziehungsweise durch Scrollen erreichbar. |
| Ausschließlich fünf Buttons entfernt | BESTANDEN | Bytevergleich der Staging-Builds. Der restliche Ausgabebaum der regulären Builds ist gleich. PYLON IX und Sprachwahl DE/EN/FR geprüft. |
| Vier Modulkacheln, Darstellung | BESTANDEN | Gleiche Abmessungen und identisches Markup/CSS. Pixelvergleich bei 320/393 exakt. Bei 430 ein Differenzpixel von 53.972 mit einer Abweichung von 1 im Rotkanal. |
| War Room, Territory Control, Outpost Map 2.0, Reports, PYLON IX/Transfer und Rückwege | BESTANDEN | Chromium bei 320/393/430 CSS-Pixeln auf isoliertem und regulärem Build. Die Transfer-Anmeldung wurde dabei getrennt gehalten. |
| 74 Außenposten, vier Quadrantenfilter, Rücksetzen, Zoom, Vollbild, JSON/CSV | BESTANDEN | Öffentlichen Serverstand lesend erfasst und im Browser wiedergegeben. Filter gegen X/Y der Serverantwort geprüft. Je 74 Datensätze in JSON und CSV. |
| Spielgetreue Quadrantenausrichtung | NICHT GETESTET | Unabhängiger Abgleich mit dem Spiel offen. |
| Anmeldung, dynamische HOME-/War-Room-Werte, Reload, Sitzungserneuerung, Abmeldung | BESTANDEN | Isolierter und regulärer Build mit simulierten HTTP-Antworten bei allen drei Breiten. Zusätzlich 26 Unit-/Integrationstests für Sitzung, Handler und Resolver bestanden. |
| Echte reguläre Auth und MightPulse auf neuer Origin | NICHT GETESTET | Der reguläre Edge-Endpunkt lehnte die neue Origin beim CORS-Preflight mit HTTP 403 ab. Produktive CORS- und Backend-Einstellungen wurden für den Cleanup nicht geändert. Die separate Android-Abnahme des [bisherigen FaQu-Piloten](./PHX-AUTH-HOME-WARROOM-20261130.md) bleibt ein eigener Nachweis. |
| Physisches Android für Cleanup V1 | NICHT GETESTET | Gerätetest erfordert Aufruf des neuen Builds auf dem Gerät. |
| Geschützte Transfer-API, KvK Operations/Intelligence, Kingdom Scout, Live-Rollen/GOD-Mode | NICHT GETESTET | Separater Funktionsnachweis offen. Die Zuständigkeiten und Dateien dieser Module werden durch die Entfernung der HOME-Buttons nicht geändert. |
| Account Intelligence, Alliance Position, Player Development, War Room Final | NICHT GETESTET | Folgepakete nach HOME-Abnahme. War Academy bleibt bis zu einer belastbaren Quelle zurückgestellt. |

Der eigene Cloudflare-Testalias baut die **isolierte** Konfiguration. Der reguläre Build wird in der Prüfmatrix verwendet. Status des Deployments und HTTPS-Abgleichs stehen im zur Revision gehörenden Workflow-Lauf.

## Sicherungen und Rückweg

- **BACKUP ERSTELLT** · [GitHub-Sicherungsbranch](https://github.com/nxskingshot-ops/kingdom-1885/tree/backup/phx-home-before-cleanup-20261130) auf `340ea69fd9c7ddf248f20561ce5df2760ec7bc4c`, zusätzlich lokales TAR.GZ von Android-Stage, Pilot-Workflow und Pilot-Protokoll. SHA-256 des TAR.GZ `b61eaf19dddebd9754f0482f5ebf3914aa5bbb133d65ce515425a6be7703ece9`.
- **INTEGRITÄT GEPRÜFT** · Archiv extrahiert, eingefrorene HOME-Datei gegen Git abgeglichen, Quellprüfung bestanden. **WIEDERHERSTELLUNG GETESTET** · Extraktion des Quellarchivs in separates Verzeichnis und Originaldateivergleich. Wiederherstellung des konkreten Produktionsdumps und Hosting-Rollback **NICHT GETESTET**.
- Rückweg für den Cleanup ist der Archivcommit oder ein Build ohne das optionale Argument `cleanup-v1`. Ein eventueller Rückbau betrifft ausschließlich den Cleanup-Testalias.

## Design-FREEZE PHX-HOME-HEADER-V3-FINAL-20261130

**FREIGEGEBEN** durch die Projektübergabe mit Referenz-Image-ID `6b32b191-c8ef-4b97-9d3e-6a85aed49ccb`. Zwei gespeicherte PNGs mit dem freigegebenen Namen sind bytegleich, 1635 × 962 Pixel, 2.541.939 Bytes und visuell deckungsgleich mit den beschriebenen Merkmalen. [Gespeicherte Designreferenz](https://chatgpt.com/library?file_id=libfile_ee6327457d248191bea32778d76029d3&account_id=personal) · SHA-256 `957a82ddbe56b80a4475c3638ed779b73e7b3aa32bc382b9c4477a06b8b652b1`. Der technische Bezug der Original-Image-ID zu diesen PNG-Bytes ist aus deren Metadaten allein nicht belegbar.

Die archivierte Freigabegrafik enthält Beispiel-Profilwerte. Bei der späteren Integration müssen die Beispielwerte vollständig überdeckt und durch die vorhandenen dynamischen Datenfelder ersetzt werden. Die Header-Integration und Android-Abnahme sind eigene Folgeschritte.
