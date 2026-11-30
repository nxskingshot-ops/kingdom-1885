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
| FaQu-Live-Profil in der V3-Vorschau | NICHT GETESTET | Der reguläre Profilendpunkt lehnt den CORS-Preflight der V3-Origin mit HTTP 403 ab. Für V3 wurde kein Backend geändert. |
| Physisches Android für V3 | NICHT GETESTET | Android-Sichtprüfung des Vorgängers ist dokumentiert. Die Klickwege des Vorgängers auf dem Gerät wurden noch nicht vollständig bestätigt. |

Der [V3-Testalias](https://phx-home-header-v3-20261130.nexus-phalanx-kvk-test.pages.dev/) dient der isolierten Prüfung. Der zugehörige GitHub-Lauf dokumentiert die Bereitstellung. Rückweg ist der vorhandene Cleanup-Commit oder der Staging-Build ohne das optionale Argument `v3`. Der bestehende FaQu-Pilot ist separat.
