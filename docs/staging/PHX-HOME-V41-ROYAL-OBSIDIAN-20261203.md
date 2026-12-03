# PHX-HOME-V4.1-ROYAL-OBSIDIAN

Arbeitsstand vom 03.12.2026 auf dem isolierten Branch `work/phx-home-v41-royal-obsidian-20261203`. HOME-Abnahme und WAR ROOM FINAL folgen nach den offenen Prüfungen.

## Ausgangsstand und Freigabe

- V4-Branch bei `af22b2eb5792367f66c27eb93dd0b182e840d8fe`. Der Inhalt der ausgelieferten V4-Startseite entsprach dem lokal erneut erstellten V4-Build bytegenau, SHA-256 `1d5d6b2046f3deb18c5ed9190d4bd4284b44a5c16bf205e13cb929ad62adb092`. Der separat dokumentierte Origin-Branch `6a9d5738cb885d89a773c6df5d8e6d6b8aa3c3f6` ergänzt zwei Edge-Sicherungsdateien und enthält keinen anderen HOME-Code.
- [Royal-Obsidian-FREEZE mit Originalgrafik und Prüfsummen](../project-control/freezes/royal-obsidian-v1.0/). Die Vergleichsgrafik ist bytegleich mit der im Register freigegebenen Variante C. Das PYLON-Archiv enthält die bytegeprüfte Originalgrafik vom 17.10.2026. Nur der Schildbereich wird in der Oberfläche ausgeschnitten und skaliert.
- Der freigegebene V3-Header und die V4-Kommandotischblende stammen weiterhin aus dem etablierten Build. V4.1 ergänzt eine Steuerungsleiste in der Palette der Variante C und einen Festungstor-/Löwen-Ausschnitt. Text, Rollen, LED und Live-Status bleiben DOM-Inhalte. Die Versionsanzeige steht in Settings. EN, DE und FR verwenden weiterhin den bestehenden lokalen Sprachspeicher.
- BUG-001: Der alte Modulrouter interpretierte ein leeres Fragment als `#home` des Territory-Moduls, während der spätere HOME-Router dasselbe Fragment als App-HOME interpretierte. V4.1 bestimmt die Ansicht synchron vor dem Body. Der Legacy-Router aktiviert Territory ausschließlich bei Modulrouten. Direktlinks, Zurück und Vorwärts verwenden dieselbe Entscheidung.
- BUG-002: Physische Android-Abnahme des bisherigen V4-Tests laut Projektverantwortlichem bestanden. Aktueller Preflight an der bestehenden Preview-Origin HTTP 204, derselbe Profil-Endpunkt ohne Anmeldung HTTP 401. Geplanter V4.1-Pfad ist `/royal-obsidian/` auf derselben Origin. Die dortige Session verwendet denselben bestehenden Controller. Das Deployment prüft vorhandene V4-Dateien vor Veröffentlichung auf Bytegleichheit. Der bestehende V4-Einstieg bleibt der Rückweg.

## Module

| Modul | Anschluss und Grenze |
|---|---|
| Territory Control | Bestehendes Territory mit Outpost Map 2.0 und Reports. |
| Transfer Scouting | Vorhandener direkter Einstieg und über PYLON IX. In der HTTPS-Preview bleibt der separate, zugriffsgeschützte Transfer-Host eingebettet. |
| Kingdom Scout | Link zum vorhandenen Scout-V2-Staging mit dessen eigener Anmeldung. Lesender HTTP-Aufruf 200. Authentifizierte Datenabdeckung #1885/#1924 offen. |
| Battle Operations | Vorhandener Robust Optimizer Alpha28 samt Engine. Fachvalidierung und vollständiger Modulanschluss bleiben offen. |
| Development Center | Vorhandener Hero Shard Calculator V4. Die übrigen in der Modularchitektur registrierten Funktionen bleiben offen. |
| KvK Preparation | Anbindung offen. V13 ist ein historischer, separat zugriffsgeschützter Dashboard-Stand. Für die aktuelle Paarung fehlen verifizierte Planungsdaten und eine geprüfte Schnittstelle. |
| Alliance Comparison | Anbindung offen. Alpha35 Top40 ist ein historischer separater Stand. Aktueller Rankingzugriff, authentifizierter Allianzbezug und Quelle noch zu prüfen. |
| Player Intelligence | Anbindung offen. Der bestehende isolierte Teststand belegt keinen aktuellen spielerbezogenen Zugriff auf die zentrale True-Power-Quelle. |

## Quellsicherung und Nachweis

- **BACKUP ERSTELLT.** Git-Bundle des V4-Ausgangsstands, SHA-256 `a43d9379610d984ca40247ece5c714c496f70e359943df6ff9e57d461377e0c6`.
- **INTEGRITÄT GEPRÜFT.** `git bundle verify`, `git fsck --full` und SHA-256 der drei Originaldateien in Git. Zusätzlich besteht der historische Git-Tag `backup/nexus-daily-2026-12-03` für den dokumentierten main-Stand. Das vorhandene V4-Testnachweis-ZIP bestand den Archivtest.
- **WIEDERHERSTELLUNG GETESTET.** Git-Bundle separat geklont, exakten V4-Ausgangscommit ausgecheckt und Worktree-Integrität geprüft. **NICHT GETESTET:** Restore von Supabase-Nutzerdaten und der bereitgestellten Edge Function aus einer aktuellen Sicherung.
- **BESTANDEN:** 27 bestehende automatisierte Tests für Session, den isolierten PostgreSQL-Identitätsresolver und den Profil-Handler. Vollständige produktionsnahe Rechteprüfung mit echten autorisierten Konten, GOD MODE und produktiver RLS bleibt offen.

[Testworkflow](https://github.com/nxskingshot-ops/kingdom-1885/actions/workflows/phx-home-v41-royal-obsidian-20261203.yml).

## Testmatrix für V4.1

| Pflichtprüfung | Status und Nachweis |
|---|---|
| Originalheader und Kommandotisch | **BESTANDEN**. Generierte Header-PNG und Tischblende sind bytegleich mit V4. PYLON-Zuschnitt aus hashgeprüftem Original. |
| Layout und Touchflächen | **BESTANDEN**. Chromium 320, 360, 393, 430, 768 und 1440 CSS-Pixel. Physisches Android: **NICHT GETESTET**. |
| EN, DE, FR, Settings, Sprache nach Reload | **BESTANDEN** im Browser. Versionscode und Sprachauswahl nur im Settings-Dialog. |
| BUG-001: App-HOME, War Room, Territory und Reports beim initialen Parsen und Reload | **BESTANDEN**. Erfasst den Zustand, bevor der weiter unten stehende HOME-Router ausgeführt wird. |
| Login, Logout, Reload und Spielerdaten | **BESTANDEN** im Browser mit simulierten HTTP-Antworten. FaQu-Anmeldung und zugehöriger Live-Datensatz in V4.1: **NICHT GETESTET**. |
| Rollen und LED | **BESTANDEN** mit simulierten HTTP-Antworten. Tatsächliche Berechtigungen aller Rollen und GOD MODE in V4.1: **NICHT GETESTET**. |
| War Room, PYLON IX, Transfer und Rückwege | **BESTANDEN** für beide War-Room- und Transfer-Einstiege im Browser. Geschützter Transfer-Datenzugriff: **NICHT GETESTET**. |
| Territory, Outpost Map, Reports und HOME | **BESTANDEN** im Browser. Der Reports-Button bleibt über der festen Modulleiste erreichbar. Übernahme aller 74 Kartendatensätze, Nordfilter, JSON-Import und CSV-/TXT-Export waren in einer zusätzlichen Browserprüfung erfolgreich. |
| 74 Outposts, vier Quadranten, Filter, Zoom, Vollbild und JSON-/CSV-Export | **BESTANDEN** mit aktuell lesend abgerufenen 74 Datensätzen. Beide Exporte enthalten 74 Einträge. Physischer Pinch-Zoom und Abgleich mit der Ingame-Karte: **NICHT GETESTET**. |
| Kingdom Scout, Battle Operations, Development Center | **BESTANDEN** für die jeweiligen Einstiege und Browser-Rückkehr. Launcher, zwei bestehende Rechnerfunktionen und HTTP 200 für Scout geprüft. Beim historischen Shard Calculator wurde der Syntaxfehler im generierten Preview-Exemplar korrigiert, sodass der bestehende Rechner wieder läuft. Reale Scout-Rankings und fachliche Abnahme der Rechner bleiben **NICHT GETESTET**. |
| KvK Preparation, Alliance Comparison, Player Intelligence | **NICHT GETESTET**. Aktueller funktionsfähiger Anschluss offen. |
| Sicherheitsregression | **BESTANDEN** für die 27 ausgeführten Tests gegen Sessions, die Spieler-ID-Bindung und den Handler. End-to-End-Abnahme mit realen Rollen und die GOD-MODE-Abnahme **NICHT GETESTET**. |
| Git-Sicherung, Git-Integrität und Git-Restore | **BESTANDEN**. Supabase-/Edge-Restore einer aktuellen Sicherung: **NICHT GETESTET**. |
| Isolierte HTTPS-Testversion | **BESTANDEN**. Deployment und Bytevergleich in Actions sowie unabhängige HTTPS-Browserprüfung bei 393 CSS-Pixeln für Einstellungen, Sprachwechsel mit Reload, Territory und HOME. Physische Android-Abnahme: **NICHT GETESTET**. |

Der [erste Actions-Lauf](https://github.com/nxskingshot-ops/kingdom-1885/actions/runs/47133326727) stoppte vor Veröffentlichung. Die Folgekorrektur beseitigt die Überdeckung in Reports und den ursprünglichen Syntaxfehler im vorhandenen Shard Calculator.

## Bereitstellung und Abnahmenachweis

- [HOME V4.1 – HTTPS-Testversion](https://phx-home-v4-english-final-20.nexus-phalanx-kvk-test.pages.dev/royal-obsidian/). App-Commit `07d865f8e9595cc51d53d4db9db8919eb28b4bf4`. Der [Actions-Lauf 47134200076](https://github.com/nxskingshot-ops/kingdom-1885/actions/runs/47134200076) hat Build, Regressionen, Preview-Deployment und Bytevergleich bestanden. [Browser-Testartefakt](https://github.com/nxskingshot-ops/kingdom-1885/actions/runs/47134200076/artifacts/15740115834), SHA-256 `c986541a57a89d87e7226687edcfa06517c7334e53ce3f397174b91513ae3c83`.
- Die ausgelieferte V4.1-Startseite hat SHA-256 `6992eb76ade1d88787011294f92f9f4189053bae309e38195a1e59f524ab0a04`. Nach Veröffentlichung entspricht die bisherige Startseite unter `/` bytegenau dem gesicherten V4-Ausgangsstand. GitHub `main` blieb bei `b365cc1d6bff09634af327409d4e5e323171273b`, der frühere V4-Branch bei `af22b2eb5792367f66c27eb93dd0b182e840d8fe`.
- Supabase lesend verifiziert. `phx-war-room-own-profile` ist **ACTIVE**, Version **3**, `verify_jwt=true`. Der aktuell bereitgestellte Quellcode stimmt für `index.ts` und `handler.mjs` bytegleich mit dem [archivierten V3-Kandidaten](https://github.com/nxskingshot-ops/kingdom-1885/blob/6a9d5738cb885d89a773c6df5d8e6d6b8aa3c3f6/docs/staging/backups/PHX-OWN-PROFILE-V3-CANDIDATE-20261201.json) überein. RLS auf `nxs_memberships` ist aktiv und die Lesepolicy `nxs_membership_read_self` vorhanden. Es erfolgten keine Änderungen an Supabase.
- Abnahme auf physischem Android mit FaQu ausstehend. Die vollständige fachliche Modulabnahme und der Restore aus aktueller Supabase-/Edge-Sicherung stehen aus.

- **DATENBANK-BACKUP ERSTELLT, KOPIE GEPRÜFT.** Der [reguläre Sicherungslauf am 03.12.2026 um 01:31 Uhr MEZ](https://github.com/nxskingshot-ops/kingdom-1885/actions/runs/47004042366) hat den verschlüsselten PostgreSQL-Dump lokal validiert, hochgeladen und die externe Kopie verifiziert. Wiederherstellung dieses Dumps in eine laufende Datenbank: **NICHT GETESTET**.
