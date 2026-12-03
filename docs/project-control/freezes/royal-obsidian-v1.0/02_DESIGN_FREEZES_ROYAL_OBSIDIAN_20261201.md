# 02 – DESIGN & FREEZES
Stand: 21.10.2026 | Status: dokumentierte Entscheidungen, Implementierung nicht pauschal bestätigt

## HOME
- Epischer, eigenständiger Spartan-Stil; freigegebene Gestaltung unangetastet.
- Großer Header, goldene Helmaugen, kein Burger-Menü.
- Kein Telefonstatusbalken. Goldgerahmter runder Helm-Avatar öffnet War Room.
- Name prominent und für lange Namen responsiv; Königreich/Allianz im goldenen Wappenschild.
- Sprache in HOME-Navigationsleiste; Avatar nur Standardhelm oder manuell hochgeladen.
- Profildaten sind dynamisch, nicht ins Hintergrundbild eingebrannt.
- Aktuell genehmigtes HOME-Referenzbild ist **noch nicht als kanonische Binärdatei in GitHub gesichert**.

## Territory Control · Design-FREEZE vom 10.11.2026

Matthi hat die im Android-Screenshot gezeigte Fassung ausdrücklich freigegeben. Header mit rotem Helm, roten Bannern und den Bedienelementen für Menü und Zurück, Festungsszene, Typografie, Rahmen und die Anordnung der Kacheln Outpost Map und Outpost Reports sind verbindlich geschützt. Änderungen an Gestaltung oder Layout bedürfen einer neuen ausdrücklichen Freigabe.

[Verbindlicher Android-Referenzscreen](https://chatgpt.com/library?file_id=libfile_07d50ac6655c8191895f61533e18c5cc&account_id=personal)

## Andere Ansichten
- MODULE: mittlerer Header, rote Helmaugen, Menü + Zurück.
- FUNKTIONEN: kompakter Header, blaue Helmaugen, Menü + Zurück.
- PYLON IX: roter Rundschild, goldener Lambda/Lorbeer, leuchtendes IX.
- PHALANX WORLD DESIGN V1: monumentale, kampfgezeichnete Festungswelt; Stein, Holz, Bronze, Banner, Trophäen; Rot/Gold bewusst als Akzente.
- Outpost Map 2.0: ältere Alpha24/Alpha35-Referenzen vorhanden; **neueste gültige Version und tatsächliche Integration vor Bearbeitung verifizieren**.
- Alte Navigation V1 vom 15.10. ist *provisorisch*, kein Ersatz neuerer FREEZEs.

## Primärdateien
https://github.com/nxskingshot-ops/kingdom-1885/blob/governance/phalanx-project-control-20261021/docs/project-control/freezes/PHX-HOME-HEADER-FREEZE-20261021-01.md
https://github.com/nxskingshot-ops/kingdom-1885/blob/governance/phalanx-project-control-20261021/docs/project-control/START-HERE-PHALANX-AI-HANDOFF-20261021.md

**Offen:** Exakte Originalgrafik archivieren und Prüfsumme bestimmen; alle neuesten FREEZEs gegen tatsächliche Codebasis abgleichen.


## PHX-DESIGN-ROYAL-OBSIDIAN-V1.0 · 01.12.2026
Status: durch Projektverantwortlichen freigegebener Design-FREEZE; technische Umsetzung und Abnahme offen.
Referenz: Variante C (rechts) im beigefügten Vergleichsbild. App-weiter verbindlicher Design- und Farbstandard.
- Obsidian, Nachtblau, spartanisches Rot, mattes Antikgold, Bronze, Elfenbein. Richtwerte: #14191F, #183047, #791C20, #B58C48, #785034, #F1E3C5.
- Dunkler Stein, Holz, Bronze, Fackellicht; Gold gezielt, nicht dominant. Goldene 3D-Icons erhalten. Grün ausschließlich gemäß bestehender Statusregel.
- HOME V4.1: Originalheader und Kommandotisch unverändert; PYLON IX mit Originalemblem und Schriftzug; Steuerungsleiste mit PYLON IX, dynamischer Rolle/LED/Live-Status und Settings.
- Sprachwahl EN/DE/FR ausschließlich in Settings (ersetzt frühere HOME-Sprachwahl); EN Standard, Auswahl persistent. Versionsanzeige in Settings; keine Footer-Plakette.
- Command Center mit Festungstor und Löwe; acht gleich große epische Querformatbanner, bestehende Reihenfolge und Funktionen erhalten.
- Alle Texte, Profile, Rollen und Status dynamisch; keine eingebrannten Daten. Keine Ersatz-App.
- Gilt app-weit als Vorlage; bestehende Modul-FREEZEs, Header-Farbcodes, Navigation, Daten und Berechtigungen bleiben geschützt. Konflikte vor Änderung ausdrücklich klären.
- BUG-001 Ladeansicht offen; BUG-002 Live-Profil und Reload laut Android-Nutzerprüfung erfolgreich, Sicherheitsregression und Restore-Test offen. Sechs Modulanbindungen offen. Kein HOME FINAL ohne Nachweis.
- Referenzbild: a_wide_high_detail_comparison_image_with_three_ve.png (Variante C rechts).
- SHA-256 des Vergleichsbilds: 32e6e12a8ad3803f59ecfcaa798e5bd0d64075cd8faccd06aae472d0896541c5
