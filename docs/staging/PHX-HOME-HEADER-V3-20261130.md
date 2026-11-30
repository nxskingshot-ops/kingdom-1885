# PHALANX HOME Header V3

Basis `a7c9b9c9f25656fe87a5fc68399821b18a240dc0` · isolierter Arbeitsbranch `work/phx-home-header-v3-20261130`.

Die [freigegebene PNG-Referenz](artwork/PHX-HOME-HEADER-V3-FINAL-20261130.png) ist unverändert archiviert. SHA-256 `957a82ddbe56b80a4475c3638ed779b73e7b3aa32bc382b9c4477a06b8b652b1`. Die vorhandenen Library-Kopien sind bytegleich. Die technische Zuordnung der ursprünglichen Chat-Image-ID zu den PNG-Metadaten ist nicht belegbar.

Der Staging-Build `cleanup-v1 v3` ersetzt in der ausgelieferten Grafik nur die zwei Beispielbeschriftungen durch benachbarte Plakettentextur. Alle Pixel außerhalb der beiden Rechtecke sind identisch zum Archiv. Der vorhandene Profilrenderer befüllt die sichtbaren Felder aus der verifizierten Antwort. Spielername, Königreich und Allianz erscheinen erst nach dem Datenabruf. Der bestehende War-Room-Router wird vom Profilwappen und der Lasche ausgelöst. PYLON IX, die vier Kacheln und der Checkout-Stand des HOME-Originals bleiben erhalten.

| Prüfung | Ergebnis | Nachweis |
|---|---|---|
| Archivbytegleichheit, Bildmaße und Pixelintegrität außerhalb der Beschriftung | BESTANDEN | Original 1635 × 962. Pixelvergleich mit lokal erzeugter Laufzeitgrafik. |
| Beide War-Room-Einstiege, Rückwege und HOME-Klickpfade | BESTANDEN | Lokales Chromium mit Mobilansicht bei 320, 393 und 430 CSS-Pixeln für isolierte und reguläre Buildvariante. |
| Abgemeldete Anzeige, dynamische Identität und lange/fehlende Werte | BESTANDEN | Dieselbe Browser-Matrix, mit simulierten Profilantworten einschließlich Werteaustausch, leerer Allianz und nicht verfügbaren Daten. |
| Login, Reload, Sitzungserneuerung und Logout | BESTANDEN | Browser-Matrix mit simulierten HTTP-Antworten. |
| 74 Outposts, Quadranten, Zoom, Vollbild, JSON und CSV | BESTANDEN | Vorhandene Prüfroutine mit lesend erfasstem öffentlichem Outpost-Stand. Unabhängiger Spielabgleich der Quadranten bleibt offen. |
| FaQu-Live-Profil in der V3-Vorschau | NICHT GETESTET | Persönlicher Test mit FaQu-Konto, Reload und Logout steht aus. |
| Physisches Android für V3 | BESTANDEN für Layout und Navigation, abgemeldet | Projektverantwortlicher bestätigte beide War-Room-Einstiege mit Rückweg. |

Der [V3-Testalias](https://phx-home-header-v3-20261130.nexus-phalanx-kvk-test.pages.dev/) ist für eine separate Prüfung mit regulärer Anmeldung freigegeben. Der reguläre Profil-Endpunkt erlaubt exakt die bisherige Pilot-Origin und diese V3-Origin. JWT-Prüfung, Kontobindung und Datenzugriff bleiben unverändert. Transfer Scouting läuft wie im FaQu-Pilot auf seinem separaten Host. Der zugehörige GitHub-Lauf dokumentiert die Bereitstellung.

Für den Rückweg der Edge Function das zusätzliche Feld `additionalHomePreviewOrigin` aus dem regulären Entrypoint entfernen und den ursprünglichen Handler aus `28aac6e33d006ef10ce22ba08db7d636b374b643` mit aktiver JWT-Prüfung deployen. Für den Frontend-Rückweg die isolierte V3-Bereitstellung aus demselben Commit nutzen.
