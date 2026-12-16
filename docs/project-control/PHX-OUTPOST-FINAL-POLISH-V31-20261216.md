# PHX-OUTPOST-FINAL-POLISH-V3.1

16.12.2026 · User approved removing the separate PHALANX header and burger menu in Outpost Map 2.0 and Outpost Reports only. Original gold back arrow is retained, placed at the top right of the existing banner. Sync stays directly below. No new global freeze or production approval.

Baseline / rollback: `1ca5e1e1fea272ea86c5001915c1ab44aa8b5411`; V3 immutable preview: https://1e5e7140.nexus-phalanx-kvk-test.pages.dev/outpost-final-polish-v3/ . Existing V3 is retained.

Builder copies V3 and modifies only its outer HTML and CSS. The map iframe and Territory entry are asserted byte-identical; other copied files are checked by hash. Map back button is an overlay above the iframe banner; report back button is within the scrolling banner and is reached by scrolling back to the top. Browser gate checks visible touch target, bounds, menu/header absence, existing navigation and regression suite. New test path: `/outpost-final-polish-v31/`. CI must confirm all tests and existing preview files before nonproduction deployment. Physical Android, real session, visual overlap, actual live data and clipboard remain pending until verified. No production changes authorized.

Status: source implementation committed; CI, HTTPS and Android acceptance not yet established. No new backup restore test claimed.
