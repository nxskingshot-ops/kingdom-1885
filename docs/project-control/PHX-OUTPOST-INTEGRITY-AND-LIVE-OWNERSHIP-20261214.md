# PHX OUTPOST INTEGRITY AND LIVE OWNERSHIP
Stand 2026-12-14. User approved coordinate freeze and preparation of owner synchronization. No production integration or data mutation authorized by this record.

## Evidence
- Base: c3f5b4e08ebc12041405a8a93a1144ae2cb39106 (AUTH V2 branch head observed before changes).
- Freeze: freezes/PHX-OUTPOST-COORDINATE-FREEZE-V1-20261214.json, commit 7ddaf04a2d8cd2c341a71920b5d88540052d9d1d, byte-equal readback.
- Snapshot: ../staging/PHX-OUTPOST-AUDIT-SNAPSHOT-20261214.json, commit ca388434462d889841cf50da2935bc6516a7f225, byte-equal readback.
- Existing isolated diagnostic phalanx-outpost-audit-readonly-v1 v1; request 743 HTTP 401, request 744 HTTP 200, checked 2026-12-14T07:06:59.722Z. Source fresh flag true; 74 source records verified per provider.
- 74/74 coordinate, level and normalized building-name matches (strip Lv. prefix); 63/74 numeric bonus matches. Armory Lv1: 8 local 10% vs source 5%; Lv3: 3 local 20% vs source 8%. Independent game confirmation required before correction.
- 49 exact owner-tag matches; 50 case-folded matches (case folding is diagnostic only; tags can be distinct). 24 case-folded differences are not evidence of unauthorized occupation.
- Legacy public_outposts contains 68 rows; canonical historical verified table contains 74. Only 22 shared coordinate pairs. Do not repair legacy by overwriting it.
- Coordinate freeze is a versioned governance artifact, not a DB trigger or branch-protection setting.

## Approved scope and design
1. Freeze coordinates, levels and source ID mapping. Preserve all existing data and app layouts.
2. Keep historical alliance label, formally approved allocation, and observed owner separate. Official allocation remains unknown until authoritative kingdom report reconciled. Preserve exact tags and use stable alliance IDs where available; never merge tags by case alone.
3. Proposed live snapshot storage separate from master table, append-only with source timestamp, received timestamp, kingdom, source outpost ID and owner ID/tag; preserve null/unknown vs confirmed unoccupied. Private access until existing role policy and public data scope verified.
4. Fetch using existing authenticated read-only diagnostic; validate exact 74 unique IDs and matching coordinate/level pairs against freeze; reject incomplete/duplicate/wrong kingdom/stale response. On mismatch keep previous good snapshot and report error.
5. Compare observed ownership to approved allocation only when both known. Generate report preview with provenance/time; no automatic accusation or message dispatch.
6. Schedule only after API quotas/cost, access rules, isolated integration and rollback approved. No schedule created in this step.

## Remaining gates
- Inspect actual app data wiring and current deployment; no app changes.
- Verify 11 Armory bonuses independently; retain current values until confirmed.
- Locate and verify official kingdom allocation report.
- Prepare and test isolated storage/validation/report implementation (invalid source, missing/duplicate IDs, changed coordinates, stale timestamp, missing allocation, exact tag identity, permission tests, regression).
- Database backup and restore proof before schema or production changes; no new DB backup or restore tested in this documentation step.
- No production merge, no new deployment, no cron, no data or permission changes.
