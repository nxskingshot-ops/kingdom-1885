# PHX-HOME-ARTWORK-RESTORE-V1

Date: 2026-12-07. Status: DESIGN REJECTED / RESTORE OPEN.

Owner rejected backgrounds of all eight HOME cards in physical Android screenshots at 16:43 CET. Isolated restoration authorized; no production release authorized.

Base commit: f028bb39b39cb830ebde978ec6c8e6e933b8dc10. Reference retrieved visually via GitHub base64 file read: docs/project-control/freezes/royal-obsidian-v1.0/a_wide_high_detail_comparison_image_with_three_ve.png, blob 076df2d14c6bf1835aaa0107ca40e2fc6c1b77e2. Variant C only. SHA256 not independently recomputed in this session.

All eight card backgrounds FAILED owner acceptance: KvK Preparation, Territory Control, Transfer Scouting, Alliance Comparison, Kingdom Scout, Player Intelligence, Battle Operations, Development Center. Reference contains baked text, frames and status badges; hidden image regions cannot be recovered exactly by cropping. Search for clean originals before reconstruction; any reconstructed art must be distinguished from originals and visually approved. Do not mask old text with new text or present upscaled fragments as original high-resolution art.

Protect original header, command table, PYLON IX, Command Center, AUTH V2, role and live profile, navigation, module order, existing links and pending statuses, data and all freezes. Do not alter production or database.

Open: locate eight clean artwork sources; visual compare; prepare text-free coherent banners; isolated integration; verify backup integrity and restore; browser regressions at 320/393/768/1440 EN/DE/FR, navigation, auth, reload, roles, data integrity; HTTPS preview; physical Android acceptance. No implementation or new tests yet. Branch is a source rollback reference, not a complete backup.

## Quellenabgleich und Integration

Der Arbeitsbranch `work/phx-auth-v2-secure-entry-20261206` stand vor der Änderung auf `f028bb39b39cb830ebde978ec6c8e6e933b8dc10`. Letzter dokumentierter App-Deploy: `0b38c2b88006a3374f98412d1fdf817cf834a629`, [Actions 47833303378](https://github.com/nxskingshot-ops/kingdom-1885/actions/runs/47833303378). Die von der HTTPS-Vorschau geladene HOME-CSS entsprach dem wiederhergestellten Ausgangsbuild (SHA-256 `db8d6717f771791f9e6f125b4f9e6efdfd51986af4bbb352b345728b5dd00883`).

Das [RC5-HTML](https://chatgpt.com/library?file_id=libfile_2ef8bcdb40908191af00c804d279ceaa&account_id=personal) ist bytegleich mit beiden HTML-Kopien im geprüften [Freeze-Archiv](https://chatgpt.com/library?file_id=libfile_b90fdb78fb9c81919d4083f5547fc220&account_id=personal). SHA-256 `635053c7bd5c846ef66a941d71c4915ce1dba95bc1198e56d27904be19b6d505`. Das Manifest bestätigt die Freigabe am 15.10.2026. RC5 enthält Command Center, KvK Operations, Kingdom Intelligence, Territory Control, Transfer Command, PHALANX Lab, Reports & Data und Settings & About. Das ältere V2-HTML vom Quellenregister wurde ebenfalls gehasht (`a7f015ec6efebabc0038754b5c9f94524be7bfc1b2f6cc13b436dd905526d8f5`).

Für die aktuelle HOME-Kachelreihe ist die jüngere [freigegebene Royal-Obsidian-Variante C](../project-control/freezes/royal-obsidian-v1.0/) maßgeblich. Das Vergleichsbild hat die im FREEZE hinterlegte SHA-256 `32e6e12a8ad3803f59ecfcaa798e5bd0d64075cd8faccd06aae472d0896541c5`. Die vorhandenen acht V4.1-Kacheln und ihre Texte, Reihenfolge, Datenattribute und Ziele wurden beibehalten. In Git und den gezielt geprüften gespeicherten Referenzen lagen keine separaten deckungsgleichen, schriftfreien C-Landschaften vor. Alle Embleme verwenden freigestellte Pixel aus C in nativer Auflösung. Die durch Beschriftung, Rahmen und Embleme verdeckten Szenen wurden als schriftfreie Hintergründe anhand von C rekonstruiert. Die Rekonstruktion ist keine pixelidentische Wiederherstellung der verdeckten Originalbereiche.

| Kachel | Wiederhergestelltes Emblem | Rekonstruierter Hintergrund | Navigation im Ausgangsstand |
|---|---|---|---|
| KvK Preparation | Gekreuzte Schwerter und Lorbeer | Bergfestung bei Sonnenuntergang | Integration pending |
| Territory Control | Goldener Turm mit Felsfuß | Blaues Gebirge | Territory → Outpost Map / Reports |
| Transfer Scouting | Goldhelm mit rotem Helmbusch | Dunkles Gebirgstal | Direkter Einstieg und über PYLON IX |
| Alliance Comparison | Drei rot-blau-grüne Banner | Befestigte Gebirgskulisse | Integration pending |
| Kingdom Scout | Goldenes Fernrohr | Ferne Bergfestung bei Dämmerung | Scout-V2-Staging |
| Player Intelligence | Goldhelm mit Lorbeer | Gebirge bei Dämmerung | Integration pending |
| Battle Operations | Roter Lambda-Schild mit gekreuzten Speeren | Felsige Festung mit Truppensilhouetten | Robust Optimizer |
| Development Center | Hammer und Amboss | Dunkle Schmiede | Hero Shard Calculator |

Die 16 Bilddateien und ihre Prüfsummen liegen unter `android-stage/artwork/home-v41-original/`. Nur `integrate-auth-v2.py` übernimmt sie in den vorhandenen AUTH-V2-Build. `phx-home-visual.css` verwendet eine achteckige CSS-Kontur mit zwei Bronzekanten und ohne radiale Bildmasken an den Kacheln. Die Darstellung hängt nicht von `corner-shape` ab. Der wiederhergestellte und der geänderte Build unterscheiden sich lediglich in der generierten Kachel-Auszeichnung, der HOME-CSS und den Kachelgrafiken. Der Deploy-Workflow prüft zusätzlich die Asset-Prüfsummen und die ausgelieferten Grafikbytes.

## Rückkehrpunkt und Quellsicherung

- **BACKUP ERSTELLT.** Git-Archiv des Ausgangscommits, SHA-256 `ab9629c2fa0e0b37b9a4078b37765b230ef880803f7a690305d472f977f9beb3`. Dauerhafter [Git-Rückkehrpunkt](https://github.com/nxskingshot-ops/kingdom-1885/tree/backup/phx-home-before-original-restoration-20261207) auf demselben Ausgangscommit.
- **INTEGRITÄT GEPRÜFT.** Alle 815 archivierten Dateien wurden nach dem Entpacken einzeln per SHA-256 mit den Archivdaten abgeglichen. Der RC5-Freeze-ZIP-Test und beide HTML-Prüfsummen sind bestanden.
- **WIEDERHERSTELLUNG GETESTET.** Separat entpacktes Quellarchiv bis zum vollständigen AUTH-V2-Ausgangsbuild gebaut. Die zum Vergleich herangezogene HOME-CSS stimmt mit dem davor ausgelieferten HTTPS-Stand überein. Datenbank- und Edge-Restore einer aktuellen Sicherung: **NICHT GETESTET**.

## Prüfmatrix des lokalen Kandidaten

| Prüfung | Status und Nachweis |
|---|---|
| Build | **BESTANDEN**. Vorhandenes Buildskript, Baseline und Kandidat gebaut. |
| Grafikdateien | **BESTANDEN**. 16 Soll-Prüfsummen geprüft und IMG-Dateien in Chromium dekodiert. |
| Relevante Browserfehler | **BESTANDEN**. Keine JS-Seitenfehler im getesteten AUTH-/Navigationsfluss. |
| Acht Embleme | **BESTANDEN**. Sichtabgleich der Freistellungen und Browser-Assets, visuelle Endabnahme offen. |
| Acht Landschaften | **BESTANDEN** für Motivabgleich und Anzeige. Finale Designabnahme der Rekonstruktionen **NICHT GETESTET**. |
| Acht Bronzerahmen | **BESTANDEN**. Einheitliche Polygonkontur und Browser-Sichtprüfung. |
| Battle Operations mit Lambda-Schild | **BESTANDEN**. Emblem aus Variante C. |
| Dynamische Beschriftung | **BESTANDEN**. Text aus HTML und vorhandener Übersetzung, alle acht Kacheln sichtbar. |
| Mehrsprachigkeit | **BESTANDEN**. EN, DE und FR in Settings und HOME. |
| Simuliertes Android-Hochformat | **BESTANDEN** in Chromium bei 320×760 und 393×852 CSS-Pixeln. |
| Simuliertes Android-Querformat | **BESTANDEN** in Chromium bei 852×393 CSS-Pixeln. |
| Physisches Android-Hochformat | **NICHT GETESTET**. |
| Physisches Android-Querformat | **NICHT GETESTET**. |
| Desktop | **BESTANDEN** bei 768 und 1440 CSS-Pixeln. |
| Horizontale Überläufe | **BESTANDEN** bei allen fünf Viewports. |
| Abgeschnittene Texte | **BESTANDEN** in allen drei Sprachen bei den fünf Viewports. |
| Alle acht Navigationsziele | **FEHLGESCHLAGEN** als Gesamtkriterium. Fünf bestehende Einstiege geprüft. KvK Preparation, Alliance Comparison und Player Intelligence sind bereits im Ausgangsstand ohne Ziel. |
| Rücknavigation | **BESTANDEN** im vorhandenen App-Router und Browser. |
| Login | **BESTANDEN** mit simuliertem Auth-Issuer bei korrekten und falschen Daten. Echtes Konto im Kandidaten **NICHT GETESTET**. |
| Session bei Reload | **BESTANDEN** mit Browser-Fixtures, Ablauf, Rotation und Offline-Retry. |
| Logout | **BESTANDEN** mit simuliertem Server und zwei Tabs. |
| Settings | **BESTANDEN**. |
| War Room | **BESTANDEN** mit verifiziertem Testprofil und Rücklink. |
| Dynamische Profildaten | **BESTANDEN** mit authentifiziertem Testprofil, Ablehnung und Fehlerfällen. Echter MightPulse-Datensatz im Kandidaten **NICHT GETESTET**. |
| PYLON IX | **BESTANDEN**. Direkter Einstieg, Transfer und Rückkehr. |
| Territory Control | **BESTANDEN**. |
| Outpost Map 2.0 | **BESTANDEN**. 74 lesend abgerufene Datensätze, Nordfilter, Zoom, Vollbild-UI und JSON-/CSV-Export. |
| Reports | **BESTANDEN**. Einstieg und Rückweg. |
| Rollen und Berechtigungen | **BESTANDEN** für unveränderten App-/Backend-Code und getestete Rollen-Fixtures. Reale Rollen sämtlicher Konten und GOD MODE end-to-end **NICHT GETESTET**. |
| Unbeabsichtigte Datenänderungen | **BESTANDEN** für Prüfumfang: lokale Fixtures, lesende HTTP-Abfragen und keine Schema-/Backend-Änderungen. |
| Geschützte Module | **BESTANDEN** für geprüfte Routen und bytegleichen Modulcode. Fachliche Vollabnahme sämtlicher Module **NICHT GETESTET**. |

27 bestehende Tests für Session, Identitätsauflösung und Profil-Handler sind bestanden. Scout und Transfer-Staging antworteten bei lesenden HTTPS-Aufrufen mit 200. Der Browser prüfte den Scout-Link mit einer abgefangenen Testantwort. Auth-, Rollen- und Profil-Fixtures sind keine Freigabe für Live-Konten. Die visuelle Freigabe erfolgt am Vergleich der acht Kacheln durch den Projektverantwortlichen.

## Erste HTTPS-Bereitstellung

[Actions 47862333978](https://github.com/nxskingshot-ops/kingdom-1885/actions/runs/47862333978) hat Commit `057e237bca4ff2f8c057f8df0e57f077caf8769f` gebaut, die Regressionstests bestanden und den Kandidaten in Cloudflare hochgeladen. Der sofortige Bytevergleich am Testalias war bei der bestehenden CSS-Adresse zunächst **FEHLGESCHLAGEN**. Die Hash-Adresse lieferte bereits die neue CSS. Am Alias war die alte CSS ohne Query noch abrufbar, während die Abfrage mit Commit-Query die neue CSS lieferte. Die Folgekorrektur gibt der generierten CSS eine eigene URL und wiederholt den Bytevergleich bei verzögerter Verteilung. AUTH-Code und Grafikbytes sind identisch mit dem ersten Kandidaten.


## Isolierte HTTPS-Testbereitstellung · 07.12.2026

**BESTANDEN** für App-Commit `c864ab59773a35be8bfd5ede07714cc0627c73e1`. [Teststand öffnen](https://phx-home-v4-english-final-20.nexus-phalanx-kvk-test.pages.dev/auth-v2/?build=c864ab59773a35be8bfd5ede07714cc0627c73e1). [Actions 47863098951](https://github.com/nxskingshot-ops/kingdom-1885/actions/runs/47863098951) hat Build, Regression, Quellsicherung, Vergleich der bisherigen V4-/V4.1-Einstiege, Pages-Deploy und die anschließenden HTTPS-Bytevergleiche einschließlich Kachelgrafiken bestanden. Am HTTPS-Einstieg wurde die Weiterleitung vom War Room zur Anmeldung ohne Sitzung sowie der sichtbare Passwort-Reset geprüft. Der bestehende Preview-Host ist für Profil-CORS und Reset-Rückleitung autorisiert. Die technische Cloudflare-Deployment-ID lautet `7558fa33`.

Ein unabhängiger Abruf vom Preview-Host bestätigte die HOME-Seite mit und ohne Versionsparameter, das neue Stylesheet und alle 16 Kachelgrafiken bytegenau. Drei auch vor dieser Änderung im Build aus den Referenzen erzeugte Gate-/PYLON-WebP-Dateien unterscheiden sich beim Vergleich mit dem lokalen Build. Der jeweilige HTTPS-Bytevergleich mit den Dateien aus demselben CI-Build war erfolgreich.

- [Browser-Screenshots und Prüfartefakt](https://github.com/nxskingshot-ops/kingdom-1885/actions/runs/47863098951/artifacts/16079616044), SHA-256 `1f23ec56b540b592f110b368672d0bf47c0b50e111ad16b012b453ed368b2465`.
- [Quellarchive und Prüfsummen](https://github.com/nxskingshot-ops/kingdom-1885/actions/runs/47863098951/artifacts/16080160414), ZIP-SHA-256 `52b95d3313181cd05d646261406bdacc5e97a7289b4729a3c2a36fb20998fc3c`.
- [Vergleich aller acht Kacheln](https://chatgpt.com/library?file_id=libfile_a1f6c46f08488191948618850e58cb27&account_id=personal).

**Abnahmestatus:** technisch bereitgestellt. Sichtprüfung auf einem physischen Android-Gerät mit FaQu und visuelle Freigabe offen. Die drei bereits vor der Änderung fehlenden Modulanschlüsse bleiben als offene Punkte registriert.

## Territory Control · einheitliches Metallemblem

Der Projektverantwortliche hat den malerischen Turmausschnitt zur Korrektur benannt. Das Etappenziel ist ein einzelner freistehender Bronzeturm, der im Material und in der Tiefenwirkung zu Helm, Fernrohr und Amboss passt. Dafür wurde ein neues Motiv mit transparentem Hintergrund erstellt. `territory-tower-emblem.webp` ersetzt den bisherigen Ausschnitt. Die Prüfsumme ist im Artwork-Manifest hinterlegt. Der lokale Buildvergleich gegen `c864ab59773a35be8bfd5ede07714cc0627c73e1` bestätigt, dass sich nur die Turmdatei und ihr Bildpfad im HOME-HTML unterscheiden. Der vorangegangene App-Stand bleibt als Rückkehrpunkt in Git erhalten.

**BESTANDEN** für `34e0cfb6c0700b8ebede89abb45aafe975963246`. Die [isolierte Bereitstellung und Browserregression](https://github.com/nxskingshot-ops/kingdom-1885/actions/runs/47868596050) sind erfolgreich. Ein unabhängiger HTTPS-Abruf von HOME und Turm-WebP ist bytegleich mit dem lokalen Build. Der Browservergleich bei 393 CSS-Pixeln zeigt das freistehende Emblem neben den übrigen Symbolen. Die persönliche Sichtabnahme auf Android steht aus. [Testversion](https://phx-home-v4-english-final-20.nexus-phalanx-kvk-test.pages.dev/auth-v2/?build=34e0cfb6c0700b8ebede89abb45aafe975963246)

## HOME kompakt im mobilen Hochformat

Die Android-Ansicht wird bis 600 CSS-Pixel Breite im Hochformat verdichtet. Das Command-Center-Banner wird proportional skaliert, die vertikalen Abstände und Mindesthöhen der Kacheln werden verkleinert. Das Header-Motiv, die Kachelgrafiken, die Schriftgrößen der Kacheln und die Kartenreihenfolge sind erhalten. Die Vorlage ergibt aus dem sichtbaren Browserbereich rund 1,84 CSS-Pixel Höhe je CSS-Pixel Breite. Die Chromium-Prüfung verlangt für 393×725 und 420×774 CSS-Pixel, dass alle acht Kacheln in EN, DE und FR mit sichtbarer Chrome-Leiste kompatibler Fensterhöhe ohne Scrollen passen. Bei 320×568 bleibt die letzte Kachel durch reguläres Scrollen vollständig erreichbar. Der Buildvergleich zum Turm-Teststand weist eine neue CSS-Datei und ihre Referenz im HOME-HTML aus.

**BESTANDEN** für `cc834d0832bca8f2d144e05cae24f6a0ec10e7f7`. [Browserprüfung und isolierte Bereitstellung](https://github.com/nxskingshot-ops/kingdom-1885/actions/runs/47870170321) waren erfolgreich. Separat geladene HOME- und CSS-Dateien stimmen mit dem lokalen Build überein. Bei 393×725 CSS-Pixeln endet die letzte Kachel in Chromium auf Höhe 684 (EN), 709 (DE) und 720 (FR). Die Sichtprüfung dieser Änderung auf einem physischen Android-Gerät steht aus. [Testversion](https://phx-home-v4-english-final-20.nexus-phalanx-kvk-test.pages.dev/auth-v2/?build=cc834d0832bca8f2d144e05cae24f6a0ec10e7f7)

## Command Center über die volle Kachelbreite

Nach Sichtprüfung auf Android wurde das schmale mittige Banner korrigiert. Das Banner reicht im mobilen Hochformat über die gesamte Breite des Kachelrasters und erhält die kompakte Höhe. Eine zusätzliche 848×140-WebP-Variante verwendet die vorhandenen Motive und verbreitert nur die beiden seitlichen Bogenabschnitte. Der Titel bleibt dynamisch. Die Browserprüfung verlangt die gleiche Breite für Banner und Raster sowie vollständige Sichtbarkeit der acht Kacheln bei 393×725 und 420×774 CSS-Pixeln in EN, DE und FR. Der Vergleich mit dem zuvor bereitgestellten Stand bestätigt bytegleiche Header-, Kachel- und Moduldateien.

**BESTANDEN** für `e56069f555229fed686485c3f698640a76c97e0a`. Die [isolierte HTTPS-Bereitstellung mit Browserregression](https://github.com/nxskingshot-ops/kingdom-1885/actions/runs/47873724544) ist erfolgreich. Separat geladene HOME- und CSS-Dateien stimmen mit dem lokalen Build überein. Das breite Banner wurde vom Testalias mit 848×140 Pixeln ausgeliefert. Die Sichtprüfung dieser Anpassung auf einem physischen Android-Gerät steht aus. [Testversion](https://phx-home-v4-english-final-20.nexus-phalanx-kvk-test.pages.dev/auth-v2/?build=e56069f555229fed686485c3f698640a76c97e0a)

## Command Center nutzt den freien Platz im Hochformat

Nach dem Android-Vergleich wird der vorhandene Platz im sichtbaren Fenster dem Command-Center-Banner zugeteilt. Das Banner bleibt bündig mit dem Kachelraster. Die erste Reihe folgt nach zwei CSS-Pixeln Abstand. Die Höhe wächst ausgehend vom bisherigen kompakten Format bis zu einer Obergrenze von 28 Prozent der HOME-Breite. Größere Kartentexte erhalten Vorrang. Die Browserprüfung verlangt die bündige Breite und den Zwei-Pixel-Abstand, eine größere Bannerhöhe in EN und vollständige Kachelsichtbarkeit bei 393×725 und 420×774 CSS-Pixeln in EN, DE und FR. Der kleinere Viewport 320×568 bleibt scrollbar. Der Buildvergleich bestätigt, dass sich nur die HOME-CSS und deren Verweis unterscheiden.


## Command Center · Ornament Fix · 07.12.2026

Android-Sichtprüfung zeigt eine Verzerrung des Löwenkopfes durch background-size 100% 100%. Freigegeben ist ausschließlich die proportionale Korrektur. Ausgangscommit `2f08db23f95a22da8a6a4b143aea8f1ff52b2357`; Git-Rückkehrpunkt `backup/phx-home-before-ornament-fix-20261207`. Originalmotiv Royal Obsidian C, unveränderte fünf Quellausschnitte; im mobilen Hochformat werden Mittelteil und Flaggen proportional skaliert, nur die Bogenschultern füllen den Rest. Bannergeometrie und Karten bleiben unverändert. Neue Browserassertionen prüfen die drei Seitenverhältnisse und nahtlose Panelgeometrie; vorhandene Fit-, Sprach- und Navigationsprüfungen bleiben erhalten. Status: Implementierungskandidat; CI, HTTPS und physische Sichtabnahme noch offen. Git-Rückkehrpunkt ist kein vollständiges Backup oder Restore-Nachweis.
