# PHX-HOME V4 · Modularchitektur V1

Stand 01.12.2026. Architektur und Reihenfolge sind freigegeben. Der Laufzeitstatus steht im [Staging-Protokoll](../staging/PHX-HOME-V4-ENGLISH-FINAL-20261201.md). Alle 74 historischen Einträge stehen im [Feature-Abgleich](PHX-HOME-V4-FEATURE-CROSSWALK-20261201.md).

| Kachel | Zielumfang |
|---|---|
| 01 · KvK Preparation | KvK Dashboard, Battle Readiness, Own Kingdom Strength, Opponent Comparison, Event Planning, Timeline, Resource Preparation, Troop Preparation, Strategic Objectives, KvK Reports |
| 02 · Territory Control | Outpost Map 2.0 mit 74 Außenposten, Alliance Assignments, Outpost Intelligence, Operations, Editor, Reports, JSON- und CSV-Export, Kingshot Reports, Discord Reports, Filter, Zoom, Vollbild |
| 03 · Transfer Scouting | Candidate Search, Player Profiles, Candidate Comparison, True Power Assessment, Scouting Board, Transfer Planning, Invitation Management, Candidate Status, Transfer Reports |
| 04 · Alliance Comparison | Alliance Rankings, Alliance Profiles, Top40 Analysis, Member Comparison, True Power Comparison, Strength and Weakness Analysis, Historical Development, Ranking Movements |
| 05 · Kingdom Scout | Kingdom Profile, Kingdom Comparison, Opponent Intelligence, Top 5/10/20/100, Kingdom Rankings, Alliance Rankings, Players to Watch, Threat Assessment, Historical Development, Intelligence Reports |
| 06 · Player Intelligence | Player Search, Player Profiles, Player Comparison, True Power, Personal Power, Hero Power, Pet Power, Research Power, Governor Gear, Governor Charms, Hero Equipment, Mystic Trials, Town Center / True Gold, Intelligence Timeline |
| 07 · Battle Operations | Hero Intelligence, Hero Comparison, Skill Intelligence, Rally Optimizer, Rally Leader Optimizer, Joiner Optimizer, Smart March Optimizer, Troop Ratio Calculator, Bear Hunt Optimizer, Viking Defense Planner, Battle Simulator / WarSim, Monte Carlo Simulation, Battle Reports, Combat and Buff Analysis |
| 08 · Development Center | True Gold Calculator, Building Development, Research Planning, Resource Calculator, Speedup Calculator, Hero Gear Optimization, Governor Gear Optimization, Charm Optimization, Pet Development, Master Development, Cost-Benefit Analysis, Upgrade Priorities, Personal Development Strategy |

**War Room** umfasst das eigene Profil, persönliche Statistik, eigene True Power, Entwicklung, Rankings, Stärken und Schwächen sowie Empfehlungen. Die bestehenden War-Room-Detailvorgaben gelten. Umsetzung von WAR ROOM FINAL folgt nach HOME-Abnahme.

**PYLON IX** umfasst Personal Assistant, Strategic Advice, Player Intelligence, Opponent Intelligence, Transfer Intelligence, Development Advice, Recommendations, Knowledge Base, Onboarding und App Assistance. Geschützte Aktionen verwenden die bestehenden serverseitigen Zugriffsprüfungen.

**Settings** umfasst User Account, Password and Security, Player ID, Language, Notifications und Logout. User Management, Role Management und Access Approvals richten sich nach den bestehenden Berechtigungen. GOD MODE bleibt der separat geschützte Eigentümerzugang. V4 bindet das bestehende Kontoformular inklusive An-/Abmeldung und Profilabruf an, die übrigen Funktionen bleiben im Zielumfang.

**Gemeinsame Architektur.** Supabase, MightPulse, Intelligence Timeline, Player Profiles, Rankings, True Power, Kingshot Knowledge Base, Calculation Database, Combat Models und Access Control sind gemeinsam zu verwenden. True Power zentral berechnen und in allen Modulen wiederverwenden. True Gold und True Power getrennt führen. Fehlende Werte als nicht verfügbar kennzeichnen, historische Snapshots und Baselines bewahren. War Academy bis zu belastbaren Daten zurückstellen. Kampfmodelle nur mit belegter Validität als verifizierte Spielmechanik anzeigen.

## PHX-LANGUAGE-STANDARD-V1

EN ist Standard für die App. DE und FR bleiben wählbar. Gültige gespeicherte Sprachwahl hat Vorrang. Neue Nutzer und vorhandene Profile ohne gültige Wahl starten mit EN. HOME V4 verwendet den vorhandenen lokalen Sprachspeicher und übersetzt HOME, Settings und die bearbeiteten PYLON-IX-Einstiege. Die vollständige Vereinheitlichung der Altmodule inklusive Funktionen, Tabellen, Diagrammen, Reports, Hinweisen und Fehlern erfolgt in Modulreihenfolge. Bestehende Übersetzungen bleiben erhalten.
