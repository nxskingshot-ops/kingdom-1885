# PHALANX Auth · HOME · War Room

Stand 30.11.2026. Entwicklungsbranch `work/phx-auth-home-warroom-20261130`. Produktionsfreigabe offen.

## Herkunft und Implementierung

- HOME-/War-Room-Basis `82632c09a085172d6d3eb337cf46dfce97c5823a`. Default-Branch `b365cc1`, KvK-Branch `be91cb3` und Journal `7b3eca0` geprüft. Neuerer KvK-Code gehört zum getrennten KvK-Projektstand.
- Letzter historisch auf Android bestätigter Login mit Reload in der Linie um `3fc690c`. Die drei vorgegebenen HTTPS-Adressen liefern HTTP 200. Der feste HOME-Alias liefert dasselbe HTML wie die Originalbereitstellung `8dd221b1`. `34109c0c` liefert die ältere abweichende Fassung.
- Referenz für den ursprünglichen regulären Passwort-Login ist `preview/phalanx-command-center-mightpulse-menu-test-20261014.html`. Der reguläre Buildkandidat verwendet denselben Supabase-Passwort-Grant und dasselbe Projekt über den bereits vorhandenen tabgebundenen Sitzungscontroller. Auth, Refresh, Logout und Edge Function sind an genau ein Projekt gebunden. Der isolierte Build bleibt auf dem Testprojekt. Die War-Room-Anmeldung ist dieselbe Sitzung wie auf HOME.
- Die Freigabevorlage `integration/war-room-live-profile/current-player-link-existing-accounts.sql` verwendet den vorhandenen Resolver-Vertrag und abgeschlossene Einladungen. Bestandskonten können nach dokumentierter Prüfung serverseitig zugeordnet werden. Aktive Mitgliedschaft, bestätigtes Konto und eindeutige Spielerzuordnung sind Pflicht. Für widersprüchliche Zuordnungen und für Mehrfachbelegung derselben Spieler-ID wird der Profilzugriff abgelehnt. Die Vorlage enthält keine Benutzerzuordnungen.
- HOME und War Room nutzen die vorhandenen dynamischen Identitätsfelder und dieselbe Profilantwort. HOME zeigt den Datenstatus auch bei leeren Plaketten. Die Queen-An-Grafik bleibt bei SHA-256 `44af7b03d8fc1e68ac950b663aef8605bb1c9406e471eec4d10634b2083a9ada`. War-Room-Grafik und eingefrorenes HOME-HTML sind bytegleich. Die ausgelieferte Route PYLON IX → Transfer übernimmt die bereits dokumentierte PR42-Fassung. War Academy wird beim Preview-Build ausgespart.
- Transfer nutzt heute seinen bestehenden regulären Auth-Client. Seine Rollen- und API-Verträge bleiben bestehen. Der isolierte HOME-Token wird nicht an diesen Client übergeben. Einheitliche Auth über HOME und War Room hinaus bleibt offen. KvK und Kingdom Scout behalten ihre separaten Projektstände.

## Tatsächliche Serverprüfungen

| Prüfung | Ergebnis | Nachweis |
|---|---|---|
| Reguläres Konto vorhanden und bestätigt | BESTANDEN | Lesende Supabase-Abfrage |
| Aktive reguläre Admin-Mitgliedschaft | BESTANDEN | Lesende Supabase-Abfrage |
| Produktiver Profilresolver und Edge Function verfügbar | FEHLGESCHLAGEN | Kein War-Room-Resolver oder Quota-RPC in der regulären Datenbank. Eigene Profilfunktion nur im Testprojekt, Version 4 aktiv. |
| Freigegebene reguläre Spielerzuordnung vorhanden | FEHLGESCHLAGEN | Keine geschlossene Einladung für das Bestandskonto und keine gebundene Einladung für Spieler-ID 291410048 |
| Korrekte isolierte Zuordnung | BESTANDEN | Am 30.11. um 16:52 Uhr MEZ aktiv. Läuft am 06.12.2026 um 15:40 Uhr MEZ ab |
| Falsche Anmeldedaten | BESTANDEN | Isolierter Passwort-Grant, eigener fiktiver Testwert, HTTP 400 `invalid_credentials` |
| Anonymer Aufruf des eigenen Profils | BESTANDEN | Isolierter Endpoint, HTTP 401 |
| CORS des bestehenden HOME-Alias | BESTANDEN | HTTP 204 mit exakt erlaubter Origin |
| CORS eines neuen Alias außerhalb der Freigabe | BESTANDEN | HTTP 403 |
| Anmeldung mit persönlichem Bestandskonto | NICHT GETESTET | Vorheriger Fehler der isolierten Anmeldung bleibt separat. Kein Passwort verwendet oder geändert. |
| Neuer authentifizierter MightPulse-Abruf | NICHT GETESTET | Keine aktuelle authentifizierte persönliche Sitzung |
| Physisches Android, installierte App/PWA, natives Zurück | NICHT GETESTET | Geräteprüfung offen |
| Produktive Rollenaktionen und GOD Mode | NICHT GETESTET | Dieser Branch ändert das bestehende Rollenmodell nicht. |

## Sicherung und Rückweg

- BACKUP ERSTELLT · GitHub-Sicherungsbranch `backup/phx-home-before-auth-20261130` auf Commit `82632c09` sowie lokales Quellarchiv für Android und Profilintegration. SHA-256 des Archivs `d02f67dcd9ff17cf84a54b106614a2da4eae28df6e11e7c1e5a60799beb1eeea`.
- INTEGRITÄT GEPRÜFT · Quellarchiv extrahiert. Auth-Controller gegen Git und Queen-An-Grafik gegen Soll-Hash geprüft. WIEDERHERSTELLUNG GETESTET · Quellarchiv im temporären Verzeichnis. Hosting, Auth-Sitzungen und Backend-Wiederherstellung NICHT GETESTET.
- BACKUP-NACHWEIS der isolierten Zuordnung vom 29.11. vorhanden. Das JSON enthält den vorherigen Datensatz mit Projekt, Tabelle und Ablauf. Prüfung der Wiederherstellung für diese Zuordnung NICHT GETESTET. In diesem Durchgang wurden keine Backend-Daten verändert.
- Falls der feste Testalias zurückgesetzt werden muss, die zuvor aktive Bereitstellung mit der Ausgabe von `8dd221b1` anhand der HTML- und Skript-Hashes abgleichen, dann den historischen Stand erneut auf den Alias bereitstellen. Kein Rollback des Hauptprojekts auslösen.

## Freigabegrenze für das reguläre Backend

1. Den tatsächlichen produktiven Schaltpunkt, die Origin, vorhandene Profil-/Quota-Funktionen, Datenbankrollen und Laufzeitkonfiguration lesend festhalten. Separates Backup von betroffenen Objekten und Deployment-Konfiguration erstellen und in einer isolierten Kopie wiederherstellen.
2. Nach ausdrücklicher Freigabe den geprüften Resolver und die erforderlichen serverseitigen Profil-/Quota-Komponenten bereitstellen. Verifizierten Nachweis für das Bestandskonto dokumentieren und die Zuordnung ausschließlich serverseitig bei eindeutiger Identität und aktiver Mitgliedschaft erfassen. Bestehende Einladungen, Auth-Konten und Rollen erhalten.
3. Erst nach bestandenem Servernachweis die reguläre Konfiguration bereitstellen. Bei Problemen zuerst den vorherigen Frontend-Stand wieder ausliefern und den neuen Endpoint außer Betrieb nehmen. Zuordnungsdaten vor einem separaten Datenbank-Rollback sichern.
4. Der Projektverantwortliche prüft sein bestehendes Passwort und das eigene Profil direkt im freigegebenen HTTPS-Build auf Android. Der aktuelle isolierte Browser-Build ist für das separate Testkonto vorgesehen.

[Governance-Einstieg](https://github.com/nxskingshot-ops/kingdom-1885/blob/governance/phalanx-project-control-20261021/docs/project-control/START-HERE-PHALANX-AI-HANDOFF-20261021.md)

## Automatisierte und simulierte Prüfungen

| Prüfung | Ergebnis | Umfang |
|---|---|---|
| Login, falsches Passwort, Reload, Refresh, Logout, erneuter Login, abgelaufene Sitzung | BESTANDEN | Browser mit simulierten HTTP-Antworten, isolierte und reguläre Konfiguration, je 320/393/430 CSS-Pixel |
| Gleiche HOME-/War-Room-Sitzung | BESTANDEN | Derselbe Login liefert HOME und War Room. Reload löst keinen zweiten Passwort-Login aus. |
| Unberechtigtes Konto, fremde ID, Rollenfilter des Resolvers | BESTANDEN | Browser-403, Edge-Handler-Tests und lokaler PostgreSQL-Test mit Testkonten. Kein produktiver Rollentest. |
| Gleichzeitiger Refresh und Logout | BESTANDEN | Lokal. Session wird aus dem Tab entfernt und die rotierte Session wird am richtigen Endpunkt abgemeldet. |
| Originalgrafik, beide Plaketten, abweichende Werte, lange Namen, fehlende Allianz, veraltete Werte | BESTANDEN | Browser und SHA-256-Prüfung |
| HOME-Einstiege, Avatar, War-Room-Lasche und Rücknavigation | BESTANDEN | Browser |
| Eigene ID, Name, Kingdom, Allianz, Power, Zeitstempel, Status | BESTANDEN | Simulierte eigene Profilantwort |
| War-Room-Einstellungen und Schnellzugriffe | BESTANDEN | Einstellungen und Konfiguration im Browser geöffnet. Persistenz aller Optionen NICHT GETESTET. |
| Territory Control, Reports und Command Center | BESTANDEN | Browsernavigation |
| Outpost Map 2.0, 74 Datensätze, JSON und CSV | BESTANDEN | Öffentliche Serverdaten frisch gelesen, im Browser erneut abgespielt und in beiden Exporten jeweils 74 Datensätze gezählt |
| Outpost-Quadrantenfilter, Zoom und Vollbild | BESTANDEN | Nordfilter gegen Koordinaten der öffentlichen Antwort, Reset auf 74, Zoom rein/raus und Vollbildwechsel im Browser |
| Spielgetreue Quadrantenreferenz | NICHT GETESTET | Externe Referenz im Spiel nicht separat abgeglichen. |
| PYLON IX → Transfer Scouting → zurück | BESTANDEN | Browser und vorhandenes Transfer-HTML. Geschützte API-Aufrufe NICHT GETESTET. |
| KvK-Bestand, Kingdom Scout, Live-Rollen, vollständige Datenintegrität | NICHT GETESTET | Eigene Prüfpfade außerhalb dieser Browsermatrix |
| Native Android-Toucheingaben und Systemzurück | NICHT GETESTET | Browser mit mobilem Viewport und Touch-Emulation getestet. |

## Nachweis für die Cloudflare-Vorschau

- [Bestätigter HTTPS-Testlink](https://home-plaque-visual-20261117.nexus-phalanx-kvk-test.pages.dev/) · isoliertes Testprojekt für HOME und War Room.
- [Erste Bereitstellung des Korrekturstands](https://github.com/nxskingshot-ops/kingdom-1885/actions/runs/46456840854) aus Commit `66d38172f7bddd94e27ebec0eea3917734576a58`. Build, 26 automatisierte JavaScript-/PostgreSQL-Tests, sechs mobile Browserdurchläufe und Cloudflare-Upload BESTANDEN. Der letzte Prüfschritt dieses Laufs war FEHLGESCHLAGEN, da der Prüfbefehl den HTTP-308-Redirect von Pages für HTML nicht verfolgte.
- BESTANDEN · Separater HTTPS-Vergleich mit Redirects. HTML, Session-Skript, Profil-Skript, Original-PNG und Transfer-HTML stimmen bytegenau mit dem Korrekturstand überein. Der Live-Browser öffnete bei 393 CSS-Pixeln HOME, das Testkontoformular im War Room und Transfer Scouting über PYLON IX. Der isolierte Profilendpunkt bestätigte den CORS-Preflight für die feste Testadresse mit HTTP 204.
- [Korrigierter Bereitstellungslauf](https://github.com/nxskingshot-ops/kingdom-1885/actions/runs/46457355109) aus Commit `593a81923e8a90fe5671fadad1eed5e14f632f19`. BESTANDEN · Build, Tests, [Cloudflare-Bereitstellung](https://74040368.nexus-phalanx-kvk-test.pages.dev/) und HTTPS-Dateivergleich am festen Alias. Die feste Testadresse oben verwenden, da sie für den Profilabruf freigegeben ist.

## Produktionskandidat und Abnahmegrenze

- Reguläre Komponenten laut Konten- und Funktionsprüfung benötigt: der Bestandskonten-Resolver, dessen geschützte Zuordnungstabelle, das bestehende Quota-Setup aus `source-quota.sql` und die bestehende Edge Function mit passender Origin-Konfiguration. Der Frontend-Build `regular` muss auf dieselbe reguläre Instanz zeigen wie der Resolver. Vorher erfolgt keine öffentliche Bereitstellung dieser Konfiguration.
- Nachweise vor Umschaltung: vorhandene Serverkonfiguration inventarisieren und sichern, SQL- und Funktionsstand isoliert wiederherstellen sowie regulären Login mit aktivem Konto, Nichtmitgliedschaft, Kontowechsel, abgelaufene Sitzungen, widersprüchliche Zuordnung und Rückweg prüfen. Eine Zuordnung erteilt keine Rollen.
- Bestandsschutz für produktive Module: eigener Profilresolver und Quota-RPC sind von Rollenverwaltung, Transfer Scouting und KvK getrennt. Für echte Rollen-/GOD-Mode-Abläufe, Live-Module und den physischen Android-Test fehlt die Abnahme.

## Android-Geräteversuch · 30.11.2026

| Prüfung | Ergebnis | Nachweis |
|---|---|---|
| Testvorschau und War-Room-Anmeldeformular auf dem Android-Gerät aufgerufen | BESTANDEN | Screenshot des Projektverantwortlichen, Geräteuhr etwa 17:08 Uhr |
| Anmeldeversuch für FaQu über das isolierte Testformular | FEHLGESCHLAGEN | Meldung „Could not sign in with that test account.“ Die Vorschau authentifiziert gegen das isolierte Supabase-Projekt. |
| Anmeldung am regulären Auth-Projekt und eigenes Live-Profil auf Android | NICHT GETESTET | Der Screenshot zeigt das Testkontoformular und belegt keinen Versuch gegen das reguläre Auth-Projekt. |

## Prüfung vor der Freigabe des regulären FaQu-Logins

- Lesend erneut geprüft: genau ein bestätigtes Konto und eine aktive Mitgliedschaft, keine bereits geschlossene Freigabe für 291410048. Die regulären Einladungs- und Mitgliedschaftstabellen sind vorhanden. Verifizierungs- und Quotentabelle, Resolver, Quota-RPC und eigene Profilfunktion sind dort noch nicht eingerichtet. Im isolierten Projekt bleibt Version 4 der Profilfunktion aktiv.
- BESTANDEN · Lokale PostgreSQL-Wiederholung mit beiden tatsächlichen SQL-Kandidaten. Das gebundene Testkonto erhielt 20 erfolgreiche Quota-Freigaben, der 21. Aufruf und ein ungebundenes Konto wurden abgelehnt. Der Rückweg sperrte erst die neuen RPCs, wobei die Zuordnungszeile erhalten blieb. Nach lokaler Rücknahme der vier neuen Objekte entsprachen Konto-, Mitgliedschafts- und Einladungszeilen dem Ausgangszustand. Reproduzierbar mit `integration/war-room-live-profile/verify-rollout-and-rollback.cjs` und PGlite.
- NICHT GETESTET · Produktive Wiederherstellung, regulärer Passwort-Login und tatsächliche Profilsitzung. Die reguläre Edge-Konfiguration für den Mighty-Pulse-Zugang ist vor der Freischaltung ohne Ausgabe des Secret-Werts zu bestätigen. Das bloße Vorhandensein anderer MightPulse-Funktionen ist dafür kein Nachweis.

### Ausführung nach ausdrücklicher Freigabe

1. Vor dem ersten Schreibschritt die Verfügbarkeit eines aktuellen Rücksicherungsstands sowie den exakten HTTPS-Zielstand prüfen und dokumentieren. Die freigegebene isolierte Testadresse führt weiterhin ausschließlich zur isolierten Anmeldung. Für den FaQu-Test einen separaten HTTPS-Pilotlink mit exakter Origin-Freigabe vorbereiten.
2. Die geprüften additiven SQL-Objekte im regulären Backend einrichten und ausschließlich die bestätigte Bestandskonto-Zuordnung zu 291410048 eintragen. Bereits abgeschlossene, eindeutige Einladungen werden im Resolver anhand der bestehenden aktiven Mitgliedschaft berücksichtigt. Keine Änderung an Einladungen, Rollen, Kennwörtern oder Auth-Einstellungen.
3. Die eigene Profilfunktion mit regulärer Projektbindung und festgelegter Pilot-Origin einrichten. Die bereits getesteten Bedingungen für Tokenprüfung, eigene Spieler-ID und Quota beibehalten. Anonyme Anfragen, fremde Origins und falsche Projekte dürfen keinen Zugriff erhalten. Erst nach diesen Serverprüfungen den regulären HTTPS-Pilot veröffentlichen.
4. Der Projektverantwortliche meldet sich auf Android mit dem bestehenden Passwort an und prüft FaQu auf HOME und im War Room, einschließlich Reload, Datenfrische und Abmeldung.
5. Bei einem Fehlschlag den Pilotlink auf den vorigen Stand zurückstellen, die neue Edge-Anbindung stoppen und die Ausführung der beiden neuen RPCs deaktivieren. Die neue Zuordnung bleibt dabei erhalten. Eine spätere Entfernung neuer Tabellen setzt eine gesonderte Datensicherung und Freigabe voraus.

## Freigegebener FaQu-Pilot mit regulärer Anmeldung · 30.11.2026

- **BACKUP ERSTELLT, INTEGRITÄT GEPRÜFT:** [verschlüsselter Produktionsdump vom 30.11.](https://github.com/nxskingshot-ops/kingdom-1885/actions/runs/46411305251) um 12:39 Uhr MEZ. Archivprüfung, Entschlüsselungsvergleich und Vergleich der extern gespeicherten Kopie bestanden. **WIEDERHERSTELLUNG GETESTET** für das lokale Additions-/Rollback-Szenario. Wiederherstellung des aktuellen Produktionsdumps **NICHT GETESTET**.
- **BESTANDEN · reguläres Backend:** Migration `phx_war_room_regular_auth_faqu_pilot` und Edge Function `phx-war-room-own-profile` Version 1 mit JWT-Prüfung eingerichtet. Genau eine explizit verifizierte Zuordnung zu 291410048. Auflösung in einem lesenden SQL-Test mit dem verifizierten Konto geprüft. Ungebundener Prüfkontext erhält weder Profil noch Quota. Das Admin-Konto blieb aktiv. Passwort, Mitgliedschaften und Einladungen wurden nicht geändert.
- **BESTANDEN · Serverprüfungen:** Pilot-Preflight HTTP 204 mit exakter Origin. Anonyme und ungültige Auth-Anfragen HTTP 401. Die bisherige isolierte HOME-Origin erhält HTTP 403. Der Start der Edge Function mit dem regulären Source-Secret wurde über den Pilot-Preflight bestätigt. Ein eigener authentifizierter MightPulse-Abruf bleibt **NICHT GETESTET**.
- **BESTANDEN · Bereitstellung:** [FaQu-Pilot mit regulärem PHALANX-Konto](https://faqu-auth-pilot-20261130.nexus-phalanx-kvk-test.pages.dev/) · [erfolgreicher Workflow und HTTPS-Dateivergleich](https://github.com/nxskingshot-ops/kingdom-1885/actions/runs/46459808619). Der Live-Browser zeigte bei 393 CSS-Pixeln das reguläre Anmeldeformular und die Rücknavigation. Transfer Scouting wurde weiterhin auf seinem eigenen Host aus PYLON IX erreicht. Der isolierte HOME-Alias behält sein separates Testkonto.
- **NICHT GETESTET · persönlicher End-to-End-Nachweis:** Bestehendes FaQu-Passwort, tatsächliche Live-Profilwerte, Reload und Abmeldung im physischen Android-Browser. Dieser Schritt erfolgt mit dem Projektverantwortlichen. GOD-Mode und die übrigen produktiven Rollenabläufe sind weiterhin separat abzunehmen.

## Android-Gerätenachweis am regulären FaQu-Pilot · 30.11.2026

| Prüfung | Ergebnis | Nachweis |
|---|---|---|
| Reguläre FaQu-Anmeldung auf Android | BESTANDEN | War Room und HOME zeigen eine angemeldete Sitzung mit verifiziertem Profil. Das reguläre Backend verzeichnet einen authentifizierten Profilabruf für die Zuordnung. |
| War Room · echter MightPulse-Abruf, Identität und Power | BESTANDEN | FaQu · #1885 · NXS · Spieler-ID 291410048 · Power 206.256.101. Captured und Checked am 30.11.2026 um 17:31:49 MEZ. |
| HOME · beide Profilplaketten | BESTANDEN | Linke Plakette FaQu, rechte Plakette #1885 · NXS. Die Oberfläche zeigt „Verified live data“. |
| Reload mit erhaltener Sitzung und Abmeldung auf dem Gerät | NICHT GETESTET | Die Screenshots belegen die beiden angemeldeten Ansichten. Ein tatsächlicher Browser-Reload und eine Abmeldung sind daraus nicht ersichtlich. |
| Account Intelligence · separate verifizierte Bewertung | NICHT GETESTET | Der gezeigte Stand meldet „Verified account assessment unavailable“. Der eigene Live-Profilabruf ist separat nachgewiesen. |

### Android-Sitzung nach mehr als einer Stunde · 30.11.2026

| Prüfung | Ergebnis | Nachweis |
|---|---|---|
| Ursprüngliche reguläre Sitzung erneuert | BESTANDEN | Lesende Prüfung in `auth.sessions`: erstellt um 17:31:47 Uhr MEZ, erneuert um 18:39:43 Uhr MEZ. Im Prüfzeitraum ist keine zweite Sitzung des Pilotkontos sichtbar. |
| Live-Profil mit erneuerter Sitzung | BESTANDEN | Android-Screenshot gegen 18:39 Uhr zeigt weiterhin das verifizierte FaQu-Profil. Der reguläre Quota-Zähler bestätigt zwei weitere authentifizierte Profilabrufe in der Stunde ab 18:00 Uhr MEZ. |
| Browser-Reload mit erhaltener Sitzung auf Android | BESTANDEN | Der Projektverantwortliche bestätigt, dass der Screenshot von 18:39 Uhr unmittelbar nach dem Neuladen entstand. Das FaQu-Live-Profil war wieder sichtbar. Der Server bestätigt die Erneuerung derselben Sitzung. |
| Abmeldung auf Android | BESTANDEN | Screenshot um 18:42 Uhr MEZ zeigt „Signed out“, ausgeblendete FaQu-Werte und das reguläre Anmeldeformular. Eine lesende Prüfung im regulären Backend findet die zuvor bestätigte Sitzung nicht mehr. |


**Android-Abnahme des FaQu-Loginpiloten: BESTANDEN.** Reguläre Anmeldung, verifizierter Live-Profilabruf, beide HOME-Plaketten, Browser-Reload, Erneuerung der Sitzung und Abmeldung wurden auf dem Gerät nachgewiesen.
