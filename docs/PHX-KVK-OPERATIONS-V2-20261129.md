# PHX-KVK-OPERATIONS-V2

Stand 29.11.2026. Isoliertes Arbeitspaket V2.0 für den bestehenden Kingdom Scout. Gesamtmission offen.

## Quellen und Rückweg

- Ausgangscommit `b365cc1d6bff09634af327409d4e5e323171273b`. Scout V1 in `preview/phalanx-kingdom-scout-report-v1-20261014.html`, Blob `18572b17cf432adc81cc5989b653038ef2a84e20`. HOME-Vorschau vom separaten Branch `work/phx-home-original-20261123`, Commit `82632c09a085172d6d3eb337cf46dfce97c5823a`, beim Abruf HTTP 200. Der ältere Cloudflare-Branch-Alias `phalanx-cloudflare-test-deploy` lieferte HTTP 404.
- Supabase-Management bestätigt Scout V4 ACTIVE (JWT an), True Power V7 ACTIVE (JWT an), KvK Sync V5 ACTIVE (eigener Webhook-Token, JWT-Gateway aus), MightPulse Poll V9 ACTIVE (JWT an).
- Archivstatus zum Prüfzeitpunkt. 565 Poll-Läufe für #1885, 26 Board-Kennungen historisch gespeichert, jüngster Lauf 29.11.2026 04:00 UTC, jüngster Quellenstand 00:24 UTC. Keine archivierten Poll-Läufe für #1924 in diesen Tabellen. Vier ältere Roster-Snapshots vom 24.09. bis 02.10.2026 und ein Readiness-Plan mit jüngster Änderung 12.10.2026.
- Quellbackup im lokalen Arbeitsbereich erstellt, Git-Bundle SHA-256 `66b7289583822a85910431fdad52e862c88ce916ebd11f96ec9f9dea7eb56326`, mit `git bundle verify` geprüft, in separates Verzeichnis geklont und mit `git fsck --full` auf dem Ausgangscommit geprüft. Datenbank- und Edge-Backup-Restore im Auftrag nicht ausgeführt. Vorherige App-Stände sind in Git erhalten. Staging-Branch und Cloudflare-Branch sind unabhängig vom bestehenden HOME-Deployment.

## Abgleich

| Bereich | Nachgewiesener Bestand und V2.0 | Offen |
|---|---|---|
| A KvK Preparation | Ältere Prep-Varianten unter `preview/kvk-prep-*` und historische Cloudflare-Integration `kvk-prep-v13.html`. | Verlässlicher Zeitplan und Phasen für die aktuelle Paarung, Tagesziele, Aufgaben, Punkte-, Ressourcen-, Eventplanung und Vergleich mit dauerhafter Datengrundlage. |
| B Opponent Intelligence | V2.0 des vorhandenen Scout vergleicht frei eingegebene Kingdoms für eine Kategorie pro Abruf. Quellstand, Abdeckung, 26 aus Poll V9 bekannte Kategorien und CSV. V4 liefert nur die ersten zehn Einträge aus 16 Kategorien, wenn seine Qualitätsprüfung bestanden ist. Direktzugriff über ein bereits vorhandenes Preview-Binding `MIGHTPULSE_API_KEY` kann Top 100 Spieler und Top 10 Allianzen liefern. | Status des Preview-Bindings, Auth-Liveprüfung und Abdeckung pro Kategorie für beide Kingdoms. V4-Mehrfachplatzierungen bleiben in Scout V1; in V2 folgt der Abgleich über verifizierte vollständige Boards. Kein eigener Hintergrund-Poll für Gegner. |
| C Threat Intelligence | Anklickbares Dossier für Einträge mit Spieler-ID. True Power V7 liefert private Mystic-Trial-Beobachtungen, Power-Referenzen und Kategorien. | True-Power-Integration mit eindeutigem ID-Abgleich, TG-Verteilung, belegte Rally- und Garrison-Kandidaten, Stärken-/Schwächenanalyse. Diese Werte bleiben UNKNOWN; keine Heuristik als Kampfwert. War Academy ausgenommen. |
| D Battle Readiness | Vorhandene Readiness-Ansichten, Tabellen für Pläne/Revisionen und serverseitige Regeln für Member/R4. V2 liest Planstatus des gewählten Gegners. | Einsatzdaten, Spielerentwicklung, Kampfstärke, Bereitschaft und integrierter Gegnervergleich sowie rollenbasierte Schreibabnahme. |
| E Combat Intelligence | Vorhandene KvK-Roster-Historie, Änderungsdaten und Importpfad. V2 liest Metadaten vorhandener Archiv-Snapshots. | Zuordnung zum aktuellen Match, bestätigte Schlachtresultate, Teilnahme, Vorher-Nachher-Vergleich und Auswertung. |
| F Operations | Vorhandene Readiness-Planlogik und Historie, V2-CSV für die sichtbaren Rankingergebnisse. | Integrierte Aufgabenverteilung, Einsatzplanung, Führung, strategische Berichte, Rollen- und Exportabnahme. |

## Sicherheit und Integration

Die Preview liest mit dem Nutzertoken und dem Publishable Key. Der Server prüft Auth und aktive Mitgliedschaft gegen Supabase. Die Rollen entsprechen dem bestehenden `nxs_role_at_least('member')`-Prädikat. Plan- und Archivdaten bleiben unter den vorhandenen RLS-Regeln. Der Workflow prüft den Produktionsbranch des Pages-Projekts und veröffentlicht ausschließlich das Preview-Paket unter einem eigenen Branch. Keine Auth-, DB-, Edge- oder Rechteänderung. Die Integration in die freigegebene App-Navigation und die vollständigen Regressionsprüfungen stehen aus.

## Prüfnachweis

Das erste Deployment `eccb20db546914b29ce98d81c1fbe7e22033ed42` wurde über [GitHub Actions](https://github.com/nxskingshot-ops/kingdom-1885/actions/runs/46227215539) erfolgreich ausgerollt. Der vorherige Anwendungsstand `653f213060b5996ea97efe83ae5da4c480afa0a3` ist im [GitHub-Actions-Lauf 46227369925](https://github.com/nxskingshot-ops/kingdom-1885/actions/runs/46227369925) vollständig bestanden und ausgerollt. Der Workflow hat den Produktionsbranch abgeglichen. Die Vorschau lieferte HTTP 200. Ranking und archivbezogener Abruf ohne Anmeldung sowie Ranking mit einem ungültigen Testtoken lieferten HTTP 401. [Isolierte Testvorschau](https://kvk-operations-v2-20261129.nexus-phalanx-kvk-test.pages.dev/).

| Prüfung | Status |
|---|---|
| Serverlogik lokal mit kontrollierten Daten: Rollen, Rankingform, Fehlerbehandlung, Gegnerfilter | BESTANDEN |
| Rankingwechsel, Spielerdossier, CSV, Fehlerzustand, Gegnerwechsel, Login/Reload und Abmeldung in Chromium bei 360 px | BESTANDEN mit kontrollierten Auth/API-Testdaten. 26 Reiter ohne Überlappung, 200 Beispielzeilen über zwei Kingdoms, CSV-Feld mit Formelpräfix abgesichert. |
| Quellbackup, Bundle-Integrität, Rücksicherung des Ausgangs- und Anwendungsstands | BESTANDEN. V2-Bundle SHA-256 `83e4735aea6b9f61fa9ed6bbf2bd274ecabddc50edbef9054feb2757db8a8860`, per `git bundle verify`, Restore-Clone und `git fsck --full` geprüft. |
| Scout V1 Android #1924, 7/7 strukturelle Rankingprüfungen | BESTANDEN laut Geräteprüfung des Projektverantwortlichen vom 29.11.2026 |
| V2 Live-Login/Reload, Live-Abruf #1885/#1924, Android-Gerät | NICHT GETESTET – mit autorisiertem Konto nachziehen |
| V2 Navigation aus der integrierten App, vollständige Rollen-RLS-Tests, betroffene Modulregressionen, DB-Wiederherstellung | NICHT GETESTET |

## Offene Abnahme

- Live-Abrufe brauchen eine aktive PHALANX-Mitgliedschaft. Für Top 100 und die zusätzlichen zehn Boards braucht das isolierte Deployment einen nachweislich verfügbaren direkten MightPulse-Quellenzugang. Im V4-Fallback stehen pro erfolgreichem Board maximal zehn Zeilen zur Verfügung.
- Die Tabellenrechte und Funktionsversionen wurden lesend geprüft. Erlaubte und verbotene Rollen wurden mit lokal kontrollierten Antworten getestet. Reale Sitzungen für Member, R4, R5 und GOD MODE, Navigation aus HOME/Command Center und produktionsfreie Schreibtests in einer isolierten Datenbank sind offen.
- Die Deploy-Differenz enthält ausschließlich neue V2.0-Dateien. GitHub `main` und der bestehende HOME-Branch haben bei der Nachprüfung ihre erfassten SHAs. Zur Rückkehr bleibt der originale Scout V1 verfügbar.

## MightPulse-Quellenprüfung am 29.11.2026

- **BESTANDEN** für die technische Prüfung der isolierten Konfiguration. [GitHub Actions 46227731964](https://github.com/nxskingshot-ops/kingdom-1885/actions/runs/46227731964), Diagnose-Commit `53bf7d3c88060f9fd1c8a4028f5b2d40ea356b5a`. In der Preview-Konfiguration des bestehenden Pages-Projekts fehlt das serverseitige Secret-Binding `MIGHTPULSE_API_KEY`. Der Workflow hat nur die Metadaten geprüft und hat keine Einstellungen geändert.
- **NICHT GETESTET** für direkten Live-Abruf der beiden Kingdoms. Für den optionalen separaten MightPulse-Test in Actions steht ebenfalls kein Credential zur Verfügung. Die laufende Vorschau verwendet damit den bestehenden Scout V4. Der per Kingdom wählbare V4 liefert maximal zehn Zeilen je erfolgreichem Board. Der alternative native Archiv-Endpunkt liefert fest #1885 und kann #1924 nicht ersetzen.
- Der Baustein für die bestehende Navigation ist das Modul Opponent Intelligence. Die Karte „KvK Vorbereitung“ im HOME-Stand `82632c09a085172d6d3eb337cf46dfce97c5823a` ist ein eigenständiger Einstieg und steht dort als „Anbindung folgt“. Beide Einstiege werden erst nach nachgewiesenem Datenzugang im vorgesehenen isolierten App-Stand zusammengeführt. Eine Freigabe für den Datenzugang muss dessen Geltungsbereich beachten, weil ein Pages-Preview-Secret projektweit auf Preview-Deployments wirken kann.

### Dokumentierter API-Zugang und Feldabgleich

- [MightPulse API](https://api.mightpulse.com/) dokumentiert 26 Kingdom-Rankings bis 100 Einträge mit Standard-API-Schlüssel aus dem Discord-Login. Eventkalender, KvK-Paarungen und Live-Prep-Punkte sind ein separater Mighty-Zugang. Für das Ranking-Arbeitspaket ist kein Mighty-Abonnement erforderlich. Für die automatische Prep-Integration bleibt eine freigegebene Datenquelle offen.
- Zusätzlich geprüfte Supabase-Read-only- und Audit-Funktionen sind auf #1885 beschränkt, geben nur Teilmengen/Qualitätsmetadaten zurück oder verlangen eine andere fachliche Eingabe wie eine konkrete Spieler-ID. Für vollständige Rankings von #1924 wurde dabei kein vorhandener geeigneter Endpunkt nachgewiesen.
- Archiv-Metadaten für #1885 bestätigen 100 Einträge sowohl für `personal_power` als auch für `alliance_power`. Die Allianzdaten verwenden `name` und `abbr`; Spieler-UID und `governor_id` sind getrennte Felder. Scout V2 berücksichtigt diese Felder im Direktzugriff. Dossier und CSV unterscheiden beide Spielerkennungen. Im Scout-V4-Fallback bleibt die Kingshot-Spieler-ID mangels Quellfeld UNKNOWN. Kein Live-Nachweis für #1924 aus diesem Archiv ableitbar.

- **BESTANDEN** für die Feldkorrektur in Commit `d08f6d84a158792ea069a17375dfc2b44bd469ca`. Vier lokale Servertests, Chromium bei 360 px mit Testdaten und [GitHub Actions einschließlich Preview-Deployment](https://github.com/nxskingshot-ops/kingdom-1885/actions/runs/46228190679) bestanden. Anschließende Prüfung der Preview bestätigte das aktualisierte JavaScript und HTTP 401 für Ranking ohne Anmeldung. Das lokale Git-Bundle `025ff634fbf07b3b0811b273e71cc61ada291650152c44389c202b2e5dc9c67f` wurde überprüft und auf exakt diesen Commit zurückgesichert.
- **NICHT GETESTET** für den autorisierten Top-100-Abruf #1885/#1924 und Android-Login mit echtem Mitgliedskonto. Der dokumentierte API-Abruf für #1924 lieferte ohne Schlüssel erwartungsgemäß HTTP 401.

### Cloudflare-Umgebung erneut geprüft

Die lesende [Prüfung 46230049602](https://github.com/nxskingshot-ops/kingdom-1885/actions/runs/46230049602) am 29.11.2026 um 06:39 Uhr MEZ bestätigte ein verschlüsseltes MightPulse-Binding in Production und kein entsprechendes Binding in Preview. Der Secret-Wert wurde weder abgefragt noch ausgegeben. Das erneute KvK-Preview-Deployment bleibt bis zur Hinterlegung in Preview ausstehend.
