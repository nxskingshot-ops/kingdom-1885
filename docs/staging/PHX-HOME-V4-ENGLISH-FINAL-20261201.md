# PHX-HOME-V4-ENGLISH-FINAL

Isolierte Umsetzung auf `work/phx-home-v4-english-final-20261201` ab V3 `339d9925b5e14b92c22adcddf28e7ae78d08abb3`. [GitHub-Testworkflow](https://github.com/nxskingshot-ops/kingdom-1885/actions/workflows/phx-home-v4-english-final-20261201.yml). [Modularchitektur und Sprachstandard](../project-control/PHX-HOME-V4-MODULE-ARCHITECTURE-V1.md). [Abgleich aller 74 Feature-IDs](../project-control/PHX-HOME-V4-FEATURE-CROSSWALK-20261201.md).

## Assets und Bestandsschutz

- Unverändertes [V3-Headerarchiv](artwork/PHX-HOME-HEADER-V3-FINAL-20261130.png), 1635 × 962, SHA-256 `957a82ddbe56b80a4475c3638ed779b73e7b3aa32bc382b9c4477a06b8b652b1`. Das V3-Buildverfahren behält Profilwappen, Lasche und beide dynamischen Live-Felder.
- [Genehmigte V4-Originalreferenz](https://chatgpt.com/library?file_id=libfile_ffcd22e557a48191ade412e848447dc4&account_id=personal), Image-ID `file_0000000013a0821089a57720a10d9ace`, 1086 × 1448, SHA-256 `2092684b972a9f536a3d445b4d69fae36c866bad1067523b68b9e9b56953716d`.
- Die vier Originalkacheln behalten ihre bisherigen SVG-Ausschnitte. Kommandotischblende, Stein, Lorbeer sowie die vier neuen Embleme und Szenen sind separate Bildausschnitte aus der freigegebenen Referenz. [Neue Assets und Prüfsummen](../../android-stage/artwork/home-v4/assets.sha256). Wertanzeigen, Status und Beschriftungen sind HTML. Zwei gleich breite Kacheln je Reihe, vertikales Scrollen und feste Mindest-Touchflächen.
- V4 erweitert die generierte Staging-Ausgabe. Eingefrorene `android-stage/www`-Quellen und die Outpost- und Transfer-Funktionen bleiben auf dem V3-Ausgangsstand. Epic Navigation V2 RC5 wird im V4-HOME nicht geladen. Keine RLS-, Auth-, Origin- oder Edge-Änderung.

## Status und echte Session

Der bestehende Settings-Einstieg nutzt das bereits vorhandene Kontoformular und dieselbe Session. Die Rollenanzeige liest die Auth-Identität und die eigene Zeile in `nxs_memberships` mit dem aktiven Nutzertoken. Die bestehende RLS-Regel `nxs_membership_read_self` wurde im regulären Projekt lesend bestätigt. Das explizite Backend-`admin` wird als ADMINISTRATOR angezeigt. Zusätzlich können die tatsächlich zugewiesenen `scouting_role`-Werte administrator, operator und observer angezeigt werden. R5/R4 und Spielernamen erzeugen keine Rollen. Die grüne LED erscheint ausschließlich zu einem bestätigten, aktiven und nicht abgelaufenen Rolleneintrag. Der Status verleiht keine Berechtigungen. GOD MODE bleibt separat.

`Verified live data` folgt der bestehenden Frischeprüfung des eigenen Profils. Der reguläre Live-Profil-Endpunkt liefert für die neue V4-Origin HTTP 403 (V3-Preflight auf der freigegebenen Origin HTTP 204). Deshalb bleibt der echtzeitfähige Profilabruf auf V4 offen. Die [isolierte V4-Vorschau](https://phx-home-v4-english-final-20.nexus-phalanx-kvk-test.pages.dev/) liefert HTTP 200. Cloudflare hat den Namen des Preview-Branchs `phx-home-v4-english-final-20261201` im öffentlichen Alias gekürzt. Der erste Workflow veröffentlichte V4 erfolgreich, die Prüfung der zu langen URL lieferte HTTP 404. Der nachfolgende Commit korrigiert die Prüfadresse. Der [zweite Actions-Lauf](https://github.com/nxskingshot-ops/kingdom-1885/actions/runs/46628202409) hat Build, Browser-Regressionen, isoliertes Deployment und den Bytevergleich aller vorgesehenen HTTPS-Assets bestanden. Der unabhängige HTTPS-Browsertest hat HOME, Settings, den War-Room-Einstieg und das eingebettete Transfer Scouting bei 393 CSS-Pixeln auf dem realen Alias bestätigt.

## Modulanschlüsse

| Modul | V4-Anschluss / offene Arbeit |
|---|---|
| Territory Control | Bestehende Route, Outpost Map und Reports mit Rückweg. |
| Transfer Scouting | Bestehender direkter Zugang und über PYLON IX. In der HTTPS-Preview eigener bestehender Transfer-Host mit bestehenden Zugriffskontrollen. |
| KvK Preparation | Offen. V13-Historie schützen. Belastbarer bestehender Battle-Readiness-Plan für #1924 fehlt. Kingdom Scout V2 bleibt ein getrennter Opponent-Intelligence-Stand. |
| Alliance Comparison | Offen. Alpha35 Top40 und Snapshot vom 13.10.2026 bewahren. Board vom 01.12.2026, Allianz-ID, separate Session und Ranking-Origin mit HTTP 403 als Anschlussaufgaben. |
| Kingdom Scout | Offen in HOME. [Separater Scout-V2-Teststand](https://kvk-operations-v2-20261129.nexus-phalanx-kvk-test.pages.dev/). Vollständiger Datenzugang für beide Kingdoms ist vor Einbindung noch nachzuweisen. |
| Player Intelligence | Offen. Bestehende Daten und Berechnungsqualität sowie Anbindung an die gemeinsame True-Power-Quelle prüfen. |
| Battle Operations | Offen. Historische Optimizer und Simulationsmodelle erhalten, Fachvalidierung offen. |
| Development Center | Offen. Historische Teilentwicklungen und geplante Funktionen erhalten. |

## Quellsicherung und Rückweg

BACKUP ERSTELLT. Lokales V3-Git-Bundle SHA-256 `7343c9a5c598630359424c7f460ef7802b570cb52a33f3c68bbbeaa13813710a`. INTEGRITÄT GEPRÜFT mit `git bundle verify` und `git fsck --full`. WIEDERHERSTELLUNG GETESTET durch separaten Clone und Checkout des V3-SHAs. Sicherung betrifft Git-Quellcode und Git-Assets. Datenbank- und Edge-Restore NICHT GETESTET. Rückweg ist der [separate V3-Teststand](https://phx-home-header-v3-20261130.nexus-phalanx-kvk-test.pages.dev/) mit seinem [bestätigten Actions-Lauf](https://github.com/nxskingshot-ops/kingdom-1885/actions/runs/46495585368).

## Testmatrix vom 01.12.2026

App-Commit `3f7b7ecc3dc74849bc25b226f5433c44bc995e55`. Workflow-Korrektur `e669a863fba51c3d61a05546b36f14cfe1859464`. [Erster Actions-Lauf](https://github.com/nxskingshot-ops/kingdom-1885/actions/runs/46627243458) und [Lauf mit korrigiertem Alias](https://github.com/nxskingshot-ops/kingdom-1885/actions/runs/46628202409).

| Anforderung | Ergebnis | Nachweis oder Grenze |
|---|---|---|
| Originalheader und freigegebene vier Originalkacheln | BESTANDEN | Archiv- und Laufzeitprüfung, V3-Ausschnitte bytegleich, Header-Seitenverhältnis 1635:962. |
| Kommandotisch, COMMAND CENTER, acht Kacheln, Englische Beschriftung, dunkler Hintergrund | BESTANDEN | Browser und Screenshot bei 393 CSS-Pixeln visuell geprüft. Screenshot-Reihe deckt sechs Breiten ab. |
| Lesbarkeit, zwei gleich große Kacheln je Reihe, keine abgeschnittenen Labels, Touchflächen mindestens 44 CSS-Pixel, vertikales Scrollen und kein horizontales Scrollen | BESTANDEN | Chromium bei 320, 360, 393, 430, 768 und 1440 CSS-Pixeln, einschließlich DE/FR-Textgrenzen. |
| An-/Abmeldung, Reload, Session Persistence, Fehler beim Konto und beim Token, dynamischer Name/Königreich/Allianz, verifizierter vs. veralteter Spielerdatensatz | BESTANDEN | Browser mit simulierten HTTP-Antworten in regulärer und isolierter Konfiguration bei 320/393/430 CSS-Pixeln. 27 bestehende Tests für Session, Handler und DB-Resolver ebenfalls bestanden. |
| Live-Profil, dynamische Identität und Verified live data mit dem tatsächlichen FaQu-Konto in der V4-Preview | FEHLGESCHLAGEN | Profil-Preflight auf der V4-Origin HTTP 403. Reale An- und Abmeldung sowie Reload mit FaQu in V4 NICHT GETESTET. Auth- und PostgREST-Preflights liefern separat HTTP 200. |
| Dynamische Rollen und grüne LED sowie Administrator, Operator und Observer | BESTANDEN | Browser mit simulierten Backend-Antworten. Auch Legacy-Administrator, abgelaufene Mitgliedschaft, R5 ohne App-Rolle und leeres Resultat getestet. Tatsächlicher authentifizierter V4-Rollenabruf NICHT GETESTET. |
| Unberechtigte Profil-/Rollenabfrage und GOD MODE | BESTANDEN für die geprüften Session-/Handler-Grenzen | Handler-Tests verwerfen authentifizierungslose, fremde und falsch gebundene Profilanfragen. RLS-Selbstleseregel lesend geprüft. Vollständige Live-Matrix, Zugriff auf geschützte Transfer-Funktionen und separater GOD-MODE-Zugang NICHT GETESTET. |
| War Room, PYLON IX, Settings und Rücknavigation | BESTANDEN | Beide War-Room-Zugänge und Rückwege, beide Transfer-Einstiege mit Rückweg, Settings mit bestehendem Kontoformular. |
| Acht Kacheln und Modulnavigation | BESTANDEN für zwei bestehende Routen und sechs klar markierte offene Anschlüsse | Territory Control und Transfer Scouting im Browser. Funktionale Navigation der sechs übrigen Module bleibt offen. |
| Territory Control, Outpost Map, Reports und HOME | BESTANDEN | Bestehende Navigation und Rückwege im Browser. |
| 74 Außenposten, vier Quadrantenfilter, Plus-/Minuszoom, Vollbild, JSON-/CSV-Export | BESTANDEN | Aktueller lesender Abruf aus der öffentlichen Tabelle, im Browser verwendet. Beide Exportdateien enthalten 74 Zeilen bzw. Objekte. Physischer Zwei-Finger-Zoom und Abgleich mit der Ingame-Karte NICHT GETESTET. |
| Historische Daten, Datenintegrität, Auth/RLS/Edge-Quellen | BESTANDEN für Quellbestand und ausgeführte Lesevorgänge | Git-Differenz enthält keine Daten-, Edge-, RLS- oder Sicherheitsdateien. Fehlende Live-Werte bleiben leer. Historischer End-to-End-Abgleich aller Snapshots und DB-Restore NICHT GETESTET. |
| EN als Standard, DE, FR, gespeicherte Wahl, keine Sprachmischung auf den neuen HOME-Oberflächen | BESTANDEN | Playwright in EN/DE/FR sowie Reload. Die PYLON-IX-Einstiege und ihre Rückwege wurden außerdem bei 393 CSS-Pixeln in allen drei Sprachen geprüft. Komplette sprachliche Vereinheitlichung der Altmodule inklusive Reports und Transfer-Ansicht NICHT GETESTET und als weitere Arbeit registriert. |
| Android-Geräteabnahme, reale Rollenmatrix, HOME V4 FINAL FREEZE | NICHT GETESTET | Physisches Android und autorisierte Konten sind für die Abnahme erforderlich. |

Browser-Screenshots und Prüfprotokoll sind zusätzlich als [PHALANX_HOME_V4_Testnachweise.zip](https://chatgpt.com/library?file_id=libfile_22f6569470c88191a2dae9c3d84bd5c8&account_id=personal) archiviert.
