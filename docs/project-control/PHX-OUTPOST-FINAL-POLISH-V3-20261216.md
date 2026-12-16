# PHX-OUTPOST-FINAL-POLISH-V3

16.12.2026 · Technischer Kandidat für die isolierte Vorschau und anschließende Android-Abnahme.

## Version und Designentscheidung

| Referenz | Stand |
|---|---|
| Entwicklungsbranch | `work/phx-outpost-final-polish-v3-20261216` |
| V3-Ausgangsstand | `cdc25595d8c527dc8bec6365e1f22d50e6e71343` |
| V2-Rückkehrpunkt | `4b4f6fd3bdc5a85f3f351eba4122181eae980b2f` · [Prüflauf](https://github.com/nxskingshot-ops/kingdom-1885/actions/runs/49764062165) · [Unveränderliches Deployment](https://51c06281.nexus-phalanx-kvk-test.pages.dev/outpost-final-polish/) |
| V3-Preview | `/outpost-final-polish-v3/` auf dem vorhandenen Test-Origin · Bereitstellungsstand beim zugehörigen Actions-Lauf prüfen |
| Design-FREEZE | Kanonisches Original unter `freezes/outpost-royal-obsidian-20261214/original.png` · SHA-256 `a2b9daafff5378df2d8e38eb16d62a3a0a8ed13ef8b19863859f24eee12acd93` |
| Abnahme | Persönliche Prüfung durch FaQu steht aus. Die technische Kandidatenfassung setzt keinen neuen Design-FREEZE. |

Der Header verwendet zwei verlustfreie Ausschnitte für den Helm und den Zurück-Pfeil. PHALANX und der Untertitel sind eigenständiger Text. Der Kartenausschnitt mit beiden NXS-Bannern verbleibt im Map-Banner. Die Ausschnitte der ursprünglichen Menüfläche und des eingebrannten Titels erscheinen nicht im Funktionsheader.

## Feature- und Fehlerregister

| Fehler | Änderung | Technische Prüfung |
|---|---|---|
| BUG-004, BUG-013 | Gemeinsamer Header für Karte und Reports mit einem Titel, einem Zurück-Pfeil und blauäugigem Helm | BESTANDEN · Browser und Screenshotprüfung lokal |
| BUG-011, BUG-012 | UTC neben der Uhrzeit, kleineres Datum, spiegelbildliche Sanduhren, mittige Status-LED | BESTANDEN · Browser-Fixtures für UTC und drei LED-Zustände |
| BUG-008, BUG-014 | Zentraler Export pro Ansicht, Nachrichtenkarten, Clipboard-Rückmeldung und manueller Fallback | BESTANDEN · Chromium mit Betriebssystem-Clipboard und simuliertem Ausfall |
| BUG-009, BUG-016 | Obsidian-Flächen für Allianzmatrix, Vergleich, Filter, Allianz-Karten, Boni und Exporte | BESTANDEN · lokale Sichtprüfung mit Report-Fixtures |
| BUG-010, BUG-015 | Innenliegender Goldfokus und entfernte Alpha-Texte | BESTANDEN · Header-Fokustest und Screenshotprüfung lokal |
| BUG-017 | Normalansicht ohne erweiterten Import, Audit, Refresh und redundante Navigation | BESTANDEN · Sichtbarkeitsprüfung und Wiederherstellung per altem Report-Import im Browser |

Der bestehende Report-Import bleibt im generierten `outpost-final-polish-v3/index.html` unter `#report-advanced` und `#report-file` für gezielte lokale Wiederherstellungstests erhalten. `#report-use-map` und `#report-field-audit` verbleiben ebenfalls im Build. Für die operative Nutzung bleibt der manuelle Import im vorherigen isolierten V2 verfügbar. Der Test lädt eine ältere Report-JSON mit den historischen Feldnamen `allianz` und `sektor` in einer separaten Browsersitzung. Er schreibt dabei keine Daten nach Supabase.

Der Matrix-CSV-Export wendet die Reportfilter an. Die sichtbare Matrix zeigt weiterhin die Bestandszahlen des geladenen Datensatzes. Report-JSON enthält die vollständigen passenden Datensätze zusätzlich zu den bisherigen normalisierten Feldern. Karten- und Reportfilter bleiben unabhängig.

## Prüfprotokoll

| Prüfung | Ergebnis | Umfang |
|---|---|---|
| Git-Schutz und Originaldatei | BESTANDEN | Originalhash vor und nach dem Build. Der Builder prüft außerdem alle übernommenen Dateien gegen die Quelle. |
| Bestehende Tests | BESTANDEN | 47 Einzeltests für Exporte, Live-Modell, Session, persönlichen Profilhandler, Rollen und isolierten SQL-Restore |
| Lokale Browserregression | BESTANDEN | Chromium 145.0.7632.6 in 393 × 852, 852 × 393 und 1440 × 900. V2, Original Design V3 und Final Polish V3 separat getestet. |
| Navigation und Territory-Einstieg | BESTANDEN | Screenshot-Bytevergleich an den drei Größen. Map und Reports führen zum bestehenden Territory-Einstieg zurück. |
| Outposts, Reportberechnungen und Exporte | BESTANDEN | 74 eindeutige Fixture-Outposts, Kartensteuerung, Filtertrennung, MYM/MyM und FRA/Fra, JSON/CSV/TXT, Plain Text, Discord bis 1.900 Zeichen und Kingshot bis 520 Zeichen |
| Fallback und Restore | BESTANDEN | Letzter gültiger Datenstand bei Ausfall, Fehler- und unbekannte LED, alter JSON-Import und Clipboard-Fallback |
| Reale CORS-Prüfung | BESTANDEN | Beide Edge-Funktions-Preflights antworteten mit HTTP 204 und dem exakten erlaubten Origin. |
| Unveränderte Login-Dateien und CSP-Regeln im Build | BESTANDEN | Login-Dateien stammen aus der bestehenden Vorschau. Die V3-Header-Regeln übernehmen die Auth-V2-Vorgaben für den neuen Pfad. |
| V3-Dateien und Login-Header auf HTTPS | NICHT GETESTET | Die Vorabprüfung des Pfads lieferte HTTP 200 mit der allgemeinen PHALANX-Seite. Erst der V3-Dateivergleich und Browserlauf nach dem Deployment gelten als Nachweis. |
| Persönlicher War Room und reale MightPulse-Daten in V3 | NICHT GETESTET | Für die Browserprüfung wurden API-Antworten simuliert. |
| Physisches Android und Android-Clipboard | NICHT GETESTET | Bestandteil der persönlichen Abnahme durch FaQu. |

## Backup und Wiederherstellung

Der V3-Ausgangsstand `cdc2559` wurde als vollständiges Git-Bundle seiner Branch-Historie gesichert. SHA-256 `18e39781ebfda855c52eb06e64be018902d9b9fbbbccf47c558e2011cb15ab41`. `git bundle verify`, frischer Clone, `git fsck --full` und Vergleich des wiederhergestellten HEAD waren BESTANDEN. Die App-Bereitstellung erfolgt nach Sicherung der zusätzlich benötigten, fest referenzierten Git-Stände. Die historischen Deployments bleiben der Rückweg für die Vorschau. Eine Rücksetzung des Cloudflare-Alias ist eine gesonderte Betriebsaktion.

## Release-Gate und Android-Übergabe

Die V3-Pipeline baut die 886 öffentlichen Schutzdateien einschließlich V2 nach, prüft sie vor der Bereitstellung am erlaubten Alias und ergänzt den V3-Pfad. Der Nichtproduktionsbranch und beide CORS-Preflights sind Pflicht. Nach Bereitstellung vergleicht sie die vollständige Ausgabe am unveränderlichen Deployment und am erlaubten Alias einschließlich Login-CSP und Sicherheitsheadern. Der Browserlauf auf dem erlaubten Alias verwendet Fixtures.

Bei nachgewiesener HTTPS-Bereitstellung öffnet FaQu den V3-Pfad unter Android, meldet sich an und prüft Map und Reports aus Territory Control im Hoch- und Querformat. In beiden Ansichten sind der Header, die Uhr und der Rückweg zu prüfen. Aus Map und Reports jeweils eine Kingshot- oder Discord-Karte kopieren und den Inhalt in ein lokales Texteingabefeld einfügen. Anschließend Live-Sync und persönlichen War Room prüfen. Die positive Abnahme wird separat festgehalten.

## Android-Designfreigabe · 16.12.2026

🟢 FaQu hat mit „Grün“ die Android-Ansichten von Outpost Map 2.0 und Outpost Reports freigegeben. Der Design-FREEZE gilt für den geprüften App-Commit `1ca5e1e1fea272ea86c5001915c1ab44aa8b5411`, [GitHub-Prüflauf 49795118518](https://github.com/nxskingshot-ops/kingdom-1885/actions/runs/49795118518) und das [unveränderliche V3-Deployment](https://1e5e7140.nexus-phalanx-kvk-test.pages.dev/outpost-final-polish-v3/).

Geräte-Clipboard, aktuelle Live-Daten und persönlicher War Room bleiben ohne gesonderten Einzelprüfnachweis. Die Freigabe zur Produktion bleibt ein eigener Schritt.
