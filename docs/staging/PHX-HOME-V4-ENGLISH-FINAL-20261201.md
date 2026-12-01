# PHX-HOME-V4-ENGLISH-FINAL

Isolierte Umsetzung auf `work/phx-home-v4-english-final-20261201` ab V3 `339d9925b5e14b92c22adcddf28e7ae78d08abb3`. [GitHub-Testworkflow](https://github.com/nxskingshot-ops/kingdom-1885/actions/workflows/phx-home-v4-english-final-20261201.yml). [Modularchitektur und Sprachstandard](../project-control/PHX-HOME-V4-MODULE-ARCHITECTURE-V1.md). [Abgleich aller 74 Feature-IDs](../project-control/PHX-HOME-V4-FEATURE-CROSSWALK-20261201.md).

## Assets und Bestandsschutz

- Unverändertes [V3-Headerarchiv](artwork/PHX-HOME-HEADER-V3-FINAL-20261130.png), 1635 × 962, SHA-256 `957a82ddbe56b80a4475c3638ed779b73e7b3aa32bc382b9c4477a06b8b652b1`. Das V3-Buildverfahren behält Profilwappen, Lasche und beide dynamischen Live-Felder.
- [Genehmigte V4-Originalreferenz](https://chatgpt.com/library?file_id=libfile_ffcd22e557a48191ade412e848447dc4&account_id=personal), Image-ID `file_0000000013a0821089a57720a10d9ace`, 1086 × 1448, SHA-256 `2092684b972a9f536a3d445b4d69fae36c866bad1067523b68b9e9b56953716d`.
- Die vier Originalkacheln behalten ihre bisherigen SVG-Ausschnitte. Kommandotischblende, Stein, Lorbeer sowie die vier neuen Embleme und Szenen sind separate Bildausschnitte aus der freigegebenen Referenz. [Neue Assets und Prüfsummen](../../android-stage/artwork/home-v4/assets.sha256). Wertanzeigen, Status und Beschriftungen sind HTML. Zwei gleich breite Kacheln je Reihe, vertikales Scrollen und feste Mindest-Touchflächen.
- V4 erweitert die generierte Staging-Ausgabe. Eingefrorene `android-stage/www`-Quellen und die Outpost- und Transfer-Funktionen bleiben auf dem V3-Ausgangsstand. Epic Navigation V2 RC5 wird im V4-HOME nicht geladen. Keine RLS-, Auth-, Origin- oder Edge-Änderung.

## Status und echte Session

Der bestehende Settings-Einstieg nutzt das bereits vorhandene Kontoformular und dieselbe Session. Die Rollenanzeige liest die Auth-Identität und die eigene Zeile in `nxs_memberships` mit dem aktiven Nutzertoken. Die bestehende RLS-Regel `nxs_membership_read_self` wurde im regulären Projekt lesend bestätigt. Das explizite Backend-`admin` wird als ADMINISTRATOR angezeigt. Zusätzlich können die tatsächlich zugewiesenen `scouting_role`-Werte administrator, operator und observer angezeigt werden. R5/R4 und Spielernamen erzeugen keine Rollen. Die grüne LED erscheint ausschließlich zu einem bestätigten, aktiven und nicht abgelaufenen Rolleneintrag. Der Status verleiht keine Berechtigungen. GOD MODE bleibt separat.

`Verified live data` folgt der bestehenden Frischeprüfung des eigenen Profils. Der reguläre Live-Profil-Endpunkt liefert für die neue V4-Origin HTTP 403 (V3-Preflight auf der freigegebenen Origin HTTP 204). Deshalb bleibt der echtzeitfähige Profilabruf auf V4 offen. Standort für die isolierte Bereitstellung ist der im Workflow fest hinterlegte Cloudflare-Preview-Alias `phx-home-v4-english-final-20261201`. Der Workflow prüft den Produktionsbranch vor Deployment und vergleicht veröffentlichte Bytes mit dem Build.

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
