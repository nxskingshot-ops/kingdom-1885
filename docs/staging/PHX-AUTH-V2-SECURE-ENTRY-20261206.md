# PHX-AUTH-V2-SECURE-ENTRY

Approved 2026-12-06. Isolated branch from 4d6c1e45161ee1a3e7d6567851e3a2a1558b009c; existing V4.1 preview remains rollback target. Branch is not a new independent backup.

## Approved requirements at branch baseline
- Standalone Royal Obsidian commander login before HOME; existing issuer and account controller retained.
- Validate restored session server-side, block unauthenticated direct routes; distinguish network outage from invalid session.
- Trusted-device persistence opt-in only after token rotation, cross-tab logout and storage risks reviewed; never persist passwords.
- Password visibility, recovery via existing issuer and verified redirect configuration; do not modify production configuration without approval.
- Successful login routes to HOME; account controls/sign-out in Settings; War Room remains dossier.
- EN/DE/FR, mobile accessibility, keyboard/autofill, generic credential errors.
- Preserve server-side identity, roles, GOD MODE, RLS, all freezes and existing modules. Client gate is not authorization.
- Test failed login, session restore/expiration/refresh, offline retry, logout, direct links, navigation, all roles, physical Android, data and module regression. No real data writes or role changes.

## Evidence at branch baseline
Source review: android-stage/www/phx-war-room-live.js and phx-war-room-session.js, build-home-auth-preview.sh and integrate-war-room-live-v28.py. Existing controller uses sessionStorage, refresh rotation and server logout; reuse it. Current status: branch and requirement register only; implementation, build, deployment, backup integrity and restore not verified.

## Implementierung vom 06.12.2026

- `build-home-auth-preview.sh <new-dir> regular cleanup-v1 v41 v2` erzeugt die zusätzliche HTTPS-Testvariante aus dem vorhandenen V4.1-Build. `/auth-v2/login/` ist der eigene Royal-Obsidian-Einstieg. Authentifizierte Direktlinks und Reloads behalten den Modulpfad. Eine neue Anmeldung führt zu HOME. Die bisherigen Buildargumente bleiben gültig.
- Das Zugangsgate prüft die Sitzung über `/auth/v1/user` und verwendet den etablierten Supabase-Controller zur Token-Rotation. Bei Verbindungsfehlern bleibt die Sitzung für einen erneuten Prüfversuch erhalten. Eine abgelaufene, nicht erneuerbare Sitzung führt zum Login. BACK/FORWARD aus dem Browsercache prüft den Zugang erneut.
- Settings zeigt die vom Auth-Server bestätigte E-Mail und bietet Abmeldung. Der War Room behält Dossier, Profilaktualisierung und seine bestehenden Einstellungen. Zugangsdaten und Logout befinden sich außerhalb des War Room. Login und Kontoaktionen unterstützen EN, DE und FR.
- „Angemeldet bleiben“ ist standardmäßig ausgeschaltet und setzt einen sicheren Browserkontext und Web Locks voraus. Standard-Sitzungen liegen pro Tab in `sessionStorage`. Bei aktiviertem Angemeldetbleiben enthält `localStorage` nur die Zugangstokens und ihren Ablaufzeitpunkt. Rotation und Logout werden zwischen AUTH-V2-Tabs serialisiert. Der lokale Logout sperrt die V2-Tabs auch bei einem Serverfehler. Der UI-Status weist dann auf die fehlende Serverbestätigung hin. V2 nutzt eigene Storage-Schlüssel. Nutzer melden sich für V2 einmal neu an.
- Browser-Speicher ist für Skripte derselben Origin lesbar. Die Vorschau verwendet wegen des exakt erlaubten Profil-Origins die bestehende HTTPS-Test-Origin. Der neue Login setzt eine eigene restriktive Content Security Policy. Die Tokens werden weder als URL-Parameter übertragen noch zusammen mit Passwörtern oder Profilwerten gespeichert. Vor einer Produktionsfreigabe bleibt eine gesonderte Prüfung des gemeinsamen Origins erforderlich.
- Für Passwort-Wiederherstellung nutzt V2 den vorhandenen Supabase-Issuer und PKCE. Der zeitbegrenzte Verifier ermöglicht den Link in einem neuen Tab desselben Browsers. Die Recovery-Sitzung wird ausschließlich für die Änderung des Passworts verwendet. Der Testworkflow liest die Redirect-Konfiguration und schaltet den Link in Login und Settings nur bei bestätigter HTTPS-Rückleitung frei. E-Mail-Layout und Versand werden dabei nicht verändert.
- Supabase-Rollen, Spielerzuordnungen, GOD MODE, RLS, Edge Functions, Daten und FREEZE-Dateien werden durch diese Änderung weder migriert noch umkonfiguriert. Das UI-Gate ersetzt keine serverseitige Berechtigungsprüfung. Der isolierte Workflow vergleicht V4 und V4.1 vor dem Deployment byteweise mit der laufenden Testbereitstellung und prüft, dass der Zielalias keine Production Branch ist.

## Prüf- und Sicherungsnachweise

| Prüfung | Ergebnis |
|---|---|
| Ausgangsstand | **BESTANDEN**. GitHub-Branch bei `caa3bfde63a0a67b24a21ad3a572415155ac15b8`. Der bestehende V4.1-Einstieg hatte vor der Änderung die dokumentierte SHA-256 `6992eb76ade1d88787011294f92f9f4189053bae309e38195a1e59f524ab0a04`. |
| Originalgrafiken | **BESTANDEN**. Beide vorhandenen SHA-256-Listen vollständig geprüft. |
| Bestehende Session-, Profil-Handler- und Identitätsprüfungen | **BESTANDEN**. 27 Tests, einschließlich Spielerzuordnung in einer isolierten PostgreSQL-Testinstanz und serverseitiger Ablehnung anonymer Profilabfragen. |
| Quellstand vor Änderung | **BACKUP ERSTELLT, INTEGRITÄT GEPRÜFT, WIEDERHERSTELLUNG GETESTET**. Git-Bundle lokal erzeugt, mit `git bundle verify` geprüft, separat geklont, mit `git fsck --full` geprüft und exakten Ausgangscommit verifiziert. SHA-256 `073f225f5883d791e45b22d939e6b740a3a7f747a69879427b02f974442e4389`. Der CI-Workflow sichert zusätzlich einen Quell-Snapshot als Artefakt. |
| Login und mobile Eingabe | **BESTANDEN**. Chromium bei 320, 393, 768 und 1440 CSS-Pixeln. Tab-Reihenfolge, Touchfläche, EN/DE/FR, Passwortanzeige und generischer Fehler bei falschem Passwort. |
| Sitzung und Settings | **BESTANDEN**. Direktaufrufe ohne Sitzung, Reload, Retry nach simuliertem Ausfall, Refresh und Ablauf, Opt-in-Wiederaufnahme, parallele Rotation, serverseitiger Logout und Bereinigung eines zweiten Tabs, jeweils mit simuliertem Issuer. |
| Module und Daten | **BESTANDEN**. HOME, War Room ohne Login, Territory → Map und Reports → HOME, PYLON IX → Transfer sowie Navigation zum Hero Shard Calculator. Karte mit 74 lesend aus Supabase abgerufenen Datensätzen. Nordfilter, Vollbild, Zoom und JSON-/CSV-Export geprüft. Live-Spieler und Rollen mit Testdaten. Ein eigenständiges Profil-HTTP-401 konnte keine Dossierdaten anzeigen und löste keine Login-Schleife aus. |
| Wiederherstellung des Passworts | **BESTANDEN** im Browser mit simuliertem Issuer. PKCE-Challenge und Callback, neuer Tab, Reload, Prüfung der Passwortbestätigung und Änderung am Auth-Endpunkt. Echter E-Mail-Versand: **NICHT GETESTET**. |
| Echte Nutzerkonten, Passwort-E-Mail, physisches Android, reale Rollen einschließlich GOD MODE | **NICHT GETESTET**. Lokale HTTP-Testantworten und Browser-Viewport ersetzen diese Abnahme nicht. |
| Wiederherstellung von Supabase-/Edge-Daten | **NICHT GETESTET**. Diese Änderung betrifft Frontend und den isolierten Testworkflow. |

Der Rückweg für Tester ist der bestehende [V4.1-Testeinstieg](https://phx-home-v4-english-final-20.nexus-phalanx-kvk-test.pages.dev/royal-obsidian/). Der Ausgangscommit bleibt im Entwicklungsbranch erreichbar.

## HTTPS-Testbereitstellung vom 06.12.2026

- **BESTANDEN.** [Direkter Testlogin](https://phx-home-v4-english-final-20.nexus-phalanx-kvk-test.pages.dev/auth-v2/login/) auf dem bestehenden isolierten Cloudflare-Pages-Alias. Ausgelieferter App-Commit `d7815104df8610e2f16fb5d615295385681af1dc`. [GitHub-Actions-Lauf 47624148437](https://github.com/nxskingshot-ops/kingdom-1885/actions/runs/47624148437) mit erfolgreichem Build, Browser-Regression, CORS-Prüfung, anonymer Profilabfrage HTTP 401, Deployment und abschließenden Bytevergleichen. Ein unabhängiger Cloud-Browser-Aufruf von `/auth-v2/#war-room` ohne Sitzung führte zum separaten Login.
- **BESTANDSSCHUTZ BESTANDEN.** Die bisherigen V4- und V4.1-Assets wurden vor dem Deployment byteweise verglichen. Die ausgelieferten Einstiegspunkte unter `/` und `/royal-obsidian/` stimmen mit den gesicherten Prüfsummen überein. `main` wurde nicht aktualisiert.
- **PASSWORT-RESET AUF HTTPS BLOCKIERT.** Der reine Leseaufruf der Supabase-Auth-Konfiguration ergab HTTP 403. Das Dashboard leitete zur Anmeldung weiter. Der Workflow hat deshalb ausschließlich die Reset-Funktion im HTTPS-Test deaktiviert. Der lokale PKCE-Browsertest bleibt bestanden. Eine im Supabase-Projekt bestätigte Rückleitung auf den Testlogin und ein Rücksetztest mit einem isolierten Konto stehen aus. Die Auth-Konfiguration wurde nicht geändert.
- **Nachweis und Rückweg.** [Browser-Nachweis](https://github.com/nxskingshot-ops/kingdom-1885/actions/runs/47624148437/artifacts/15976877818), SHA-256 `b4bb52973046b3d0de90b672147f2b969acaedf76a600e90ceeeea51fc0a10c4`. [Geprüfter Quell-Snapshot](https://github.com/nxskingshot-ops/kingdom-1885/actions/runs/47624148437/artifacts/15976728390), SHA-256 des Artefaktarchivs `83165b901fd06b07e3f2345e3a004639bca30f81b667724f5e74868864471648`.

## Nachprüfung vom 06.12.2026 mit echtem Auth-Issuer

**PASSWORT-RECOVERY ISOLIERT BESTANDEN.** Supabase Auth v2.199.0, PostgreSQL 17.5, Chromium mit 393 CSS-Pixeln und lokaler SMTP-Empfänger. Der AUTH-V2-Build aus `d7815104df8610e2f16fb5d615295385681af1dc` wurde für diesen Lauf ausschließlich im temporären Build auf den lokalen Issuer gesetzt. Mit einem synthetischen Testkonto wurden der Versand der tatsächlichen Reset-E-Mail, die erlaubte Rückleitung in einem zweiten Tab, der PKCE-Austausch, die Passwortänderung sowie die anschließende Ablehnung des alten und Anmeldung mit dem neuen Passwort über die App bis HOME verifiziert. Es wurde keine E-Mail an ein externes Postfach gesendet.

**GOD-MODE-TESTMODELLE BESTANDEN.** Fünf Prüfungen im vorhandenen PostgreSQL-Owner-Guard-Fixture und acht Prüfungen in der vorhandenen Rollenmatrix. Der erste Lauf fand einen Fehler im lokalen Testtrigger. Er blockierte Änderungen einfacher Testkonten, weil er bei UPDATE `OLD` zurückgab. Der korrigierte Testtrigger gibt für UPDATE `NEW` und für DELETE `OLD` zurück. Die Eigentümersperren werden weiterhin vor dem RETURN geprüft. Beide SQL-Dateien liefen in einer frischen lokalen PostgreSQL-Instanz mit anschließendem ROLLBACK. Die Rollenmatrix bildet die Autorisierungslogik ab. Die Live-Prüfung von GOD MODE mit den tatsächlichen Supabase-Rollen und Richtlinien steht weiter aus.

```text
PASS owner suspension rejected
PASS owner demotion rejected
PASS owner deletion rejected
PASS game link independent
PASS non-owner membership update
PASS owner recognized
PASS admin not owner
PASS admin cannot manage owner
PASS admin manages ordinary member
PASS r4 not admin
PASS disabled admin rejected
PASS owner self management
PASS owner manages member
BESTANDEN: real Supabase Auth recovery email → isolated test SMTP → new-tab PKCE → password update → old password rejected → new password signs into HOME.
```

**HTTPS-STATUS.** Der direkte Testlogin bleibt erreichbar. Der ausgelieferte Reset-Callback ist weiterhin deaktiviert. Für die Aktivierung muss Supabase die genaue Rückleitung auf `https://phx-home-v4-english-final-20.nexus-phalanx-kvk-test.pages.dev/auth-v2/login/` nachweislich erlauben. Die Cloud-Konfiguration, Testbereitstellung und realen Konten wurden bei der Nachprüfung nicht geändert. FaQu auf einem physischen Android-Gerät bleibt offen.

## Bestätigung der HTTPS-Rückleitung durch den Projektverantwortlichen

Am 06.12.2026 bestätigte das Supabase-Dashboard das Hinzufügen des fünften Eintrags. Der Projektverantwortliche hat damit die exakte Rückleitung auf `https://phx-home-v4-english-final-20.nexus-phalanx-kvk-test.pages.dev/auth-v2/login/` für diese Vorschau belegt. Der Workflow übernimmt bei HTTP 403 für den Konfigurations-Leseaufruf ausschließlich diese bestätigte Adresse. Bei erfolgreichem API-Zugriff entscheidet weiterhin die gelesene Konfiguration. Eine abweichende manuelle Adresse oder eine andere Origin wird abgelehnt. Die Bereitstellung prüft die alte V4-/V4.1-Fassung vorab und die Sichtbarkeit des Reset-Buttons im ausgelieferten HTTPS-Login anschließend im Browser.

**HTTPS-FREISCHALTUNG BESTANDEN.** [GitHub-Actions-Lauf 47631897065](https://github.com/nxskingshot-ops/kingdom-1885/actions/runs/47631897065) hat App-Commit `4627e4ec114ea1bd3595f20b5b7856d571b3e277` im isolierten Cloudflare-Alias bereitgestellt. Browsernachweis bei 393 CSS-Pixeln für den Direktaufruf des War Rooms ohne Sitzung, die Rückleitung auf den Testlogin und die Sichtbarkeit von „Send password reset link“. Die vorhandenen V4- und V4.1-Assets bestanden den Bytevergleich. Der lesende CORS-Preflight für den Supabase-Recovery-Endpunkt antwortete mit HTTP 200. Der E-Mail-Versand und Passwortwechsel sind mit lokalem Testkonto am echten isolierten Issuer bestanden. Der Versand eines HTTPS-Reset-Links an ein echtes Konto und die Android-Abnahme stehen aus.

## Android-Gerätenachweis vom 06.12.2026

**HOME MIT ECHTEM KONTO SICHTBAR.** Der vom Projektverantwortlichen eingereichte Android-Screenshot (10:18 Uhr MEZ) zeigt HOME mit `FaQu`, `#1885 · NXS`, `ADMINISTRATOR` mit grüner LED und `Verified live data`. Die Adresszeile ist gekürzt. **Offen laut diesem Nachweis:** vollständiger URL-Pfad und Anmeldeablauf, Reload, Logout, Passwort-E-Mail und Passwortwechsel mit FaQu sowie die Prüfung von GOD MODE mit den tatsächlichen Rollen.

**ANDROID-RELOAD VOM PROJEKTVERANTWORTLICHEN BESTÄTIGT.** Nach der Aufforderung, dieselbe Seite neu zu laden und FaQu sowie den grünen Live-Datenstatus zu prüfen, bestätigte der Projektverantwortliche im Chat „Passt“. Der vorherige Screenshot belegt HOME vor dem Reload. Passwort-Recovery mit FaQu und Live-GOD-MODE-Abnahme bleiben offen.

## Offene HOME-Darstellung auf Android

Vergleich des Android-Screenshots mit der freigegebenen Royal-Obsidian-Variante C: Bei den oberen Kacheln entsteht durch den L-förmigen SVG-Ausschnitt eine sichtbare Bildkante. Bei den neueren Kacheln (beispielsweise Kingdom Scout und Player Intelligence) bilden Emblem und Szene zwei sichtbar getrennte Bilder. Das Festungstor endet waagerecht hinter dem Command-Center-Schild. Die Statuszeile belegt in der Steuerleiste die ganze Breite, während sie in der Vorlage mittig unter der Rolle steht. Der Projektverantwortliche hat weitere Designfehler gemeldet. Die konkrete Korrektur des HOME-Layouts ist getrennt von der AUTH-Abnahme zu klären.

**Weitere sichtbare Abweichungen zur Variante C:** harter schwarzer Spalt samt eigener Bildkante am Übergang vom Kommandotisch zur Steuerleiste; abgerundete, flache Rahmen statt abgeschrägter Bronze-/Goldrahmen; abgeschnittene rechteckige Hintergründe an den Lorbeeren des Command-Center-Schilds; erheblich höhere Kacheln mit viel leerer Fläche und sichtbaren abrupten Übergängen zwischen Motiv und einfarbiger Fläche; abweichendes Transfer-Scouting-Symbol gegenüber dem Helm der Referenz; „Integration pending“ als freier Volltext statt als kompakter Statusplakette. Die Android-System- und URL-Leiste gehören im gezeigten Browser zur Geräteoberfläche. Die vierte Kachelreihe liegt teilweise unterhalb des sichtbaren Ausschnitts und ist anhand dieses Screenshots nicht vollständig beurteilbar.

## HOME V4.1 – Android-Darstellung im AUTH-V2-Testbuild

Die dokumentierten Abweichungen zur Royal-Obsidian-Variante C wurden in der AUTH-V2-HOME-Ansicht korrigiert. Das Festungstor zeigt Löwe, Banner und Rahmen als zusammenhängendes Motiv. Der Titel bleibt ein lokalisiertes HTML-Element. Der zugrunde liegende Originalheader bleibt bytegleich. Die Tischblende überdeckt die dunkle Naht. Die Steuerleiste ordnet den Live-Status direkt unter der Rolle an. Settings zeigt das Zahnrad über dem Schriftzug.

Die acht Banner behalten Reihenfolge, Texte, Status und Funktionen. Die Darstellung verwendet abgeschrägte Bronze-Rahmen, abgestufte Bildübergänge und kompakte offene Statusplaketten. Transfer Scouting verwendet den rotgoldenen Helm aus Variante C. Die vorhandenen Links, Rollen, Spielerzuordnungen und der HTTPS-Reset bleiben im bisherigen AUTH-V2-Ablauf. Der bestehende Workflow vergleicht V4- und V4.1-Bestandsartefakte vor Bereitstellung.

**Browserprüfung bestanden.** Banner haben gleiche Höhe und zeigen ihren Text ohne Überstand bei 320, 393, 768 und 1440 CSS-Pixeln in EN/DE/FR. Das bestehende AUTH-V2-Browserpaket prüfte zusätzlich Login, Reload, Settings, War Room, Territory, Reports, PYLON IX, Session-Rotation und Passwort-Recovery. Der physische Android-Nachweis für die überarbeitete Gestaltung steht aus.

**HTTPS-BEREITSTELLUNG BESTANDEN.** [GitHub-Actions-Lauf 47633135891](https://github.com/nxskingshot-ops/kingdom-1885/actions/runs/47633135891) hat App-Commit `5891d1c0a555f2aa468092d193f72acb7b5a6332` im AUTH-V2-Testpfad bereitgestellt. Die neue HOME-CSS und beide neuen Grafiken wurden nach der Bereitstellung mit den Artefakten desselben Builds verglichen. V4 und V4.1 bestanden den vorangestellten Bestandsvergleich. Der Passwort-Reset ist im HTTPS-Login sichtbar. [Browsernachweis mit HOME bei 393 CSS-Pixeln](https://github.com/nxskingshot-ops/kingdom-1885/actions/runs/47633135891/artifacts/15980776622).

**ANDROID-SICHTPRÜFUNG, 07.12.2026.** Der Nutzer-Screenshot (14:39 Uhr MEZ) zeigt HOME nach der Anmeldung mit FaQu und verifizierten Live-Daten. Sichtbar sind der Status direkt unter der Rolle, das vollständige Festungstor, die abgeschrägten Kachelrahmen und der Transfer-Helm. Visuell offen bleiben die rechteckige Tonwertkante hinter dem Command-Center-Titel und hart sichtbare Bildkanten an einigen Kacheln, insbesondere unter den Emblemen von KvK Preparation, Territory Control und Alliance Comparison. Die vierte Kachelreihe ist im Screenshot nur teilweise sichtbar. Die abschließende Designfreigabe bleibt offen.

**NACHKORREKTUR DER BILDKANTEN, 07.12.2026.** Der Hintergrund hinter dem Command-Center-Titel und die Motivkanten der Modulkacheln verwenden weiche Übergänge. Das vorhandene Artwork und die Banneranordnung bleiben erhalten. Lokale Sichtprüfung bei 393 CSS-Pixeln und Layoutprüfung in EN/DE/FR bei 320, 393, 768 und 1440 CSS-Pixeln bestanden. [GitHub-Actions-Lauf 47833303378](https://github.com/nxskingshot-ops/kingdom-1885/actions/runs/47833303378) bestätigte Browserregression, Bestandsschutz und HTTPS-Deployment von `0b38c2b88006a3374f98412d1fdf817cf834a629`. [Browsernachweis](https://github.com/nxskingshot-ops/kingdom-1885/actions/runs/47833303378/artifacts/16066257804). Physische Android-Sichtprüfung dieser Nachkorrektur steht aus.
