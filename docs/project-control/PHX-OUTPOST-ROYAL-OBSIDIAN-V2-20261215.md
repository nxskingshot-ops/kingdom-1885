# PHX-OUTPOST-ROYAL-OBSIDIAN-V2-20261215

Optical acceptance of V1 failed based on physical Android screenshots 55110 and 55111. Owner authorized correction without a new design. The existing FREEZE remains binding. V1 app commit 1ccbb6b075a173d4268b2544607d3ea92cbde9c0 is the return point; V3.1 and V1 test paths are not overwritten. New branch work/phx-outpost-royal-obsidian-v2-20261215.

Six real graphic crops derived from original PNG (SHA-256 a2b9daafff5378df2d8e38eb16d62a3a0a8ed13ef8b19863859f24eee12acd93, Library libfile_9be53509cc448191b52df3615d5a5558) are stored in android-stage/artwork/outpost-royal-obsidian-v2 as binary WebP plus manifest and SHA256SUMS. They are resized, icon alpha-isolated, texture mirrored, frame nine-sliced; original PNG is not replaced. Full original binary archive is now in docs/project-control/freezes/outpost-royal-obsidian-20261214/original.png; local and Git blob fddb4f39b949a6c457ab95ab71ec1bb47b6b119b match. Reused the canonical blue-eyed function header, existing report metric icons, protected PYLON IX shield, and unchanged full map. Report's five data categories including Unknown remain, with Unknown as a compact separate row. All explanatory text, controls, exports and live functions remain. Map chrome only: replace banner and apply CSS to search/filter controls in runtime DOM; original iframe srcdoc, geometry, marker colors, map background, zoom, details and exports unchanged. No backend or permission modifications. V2 layout prevents map iframe from extending beneath footer.

Build from V1 copy, check asset hashes and compare pre-existing files; verify existing deployment paths before adding /outpost-royal-obsidian-v2/. Browser tests for both prior paths and candidate, 393x852, 1440x900, V2 852x393, actual graphical asset loading, unchanged map background, menu, navigation, scroll end, 74 data rows, filters, exports, timers and status simulation. Production forbidden. New test link not confirmed until GitHub run succeeds. Physical Android, visual comparison to FREEZE and real FaQu identity remain open. No intentional failed live sync.

## CI and change audit

Runtime candidate commit `e08ef934150bc77fb099fa4708109f37f1c17515`; original archive commit `98640bb6d87130e2d196411d45aa1ec43071fe94`. GitHub compare against V1 confirmed only V2 artwork, new V2 presentation scripts, test/verification scripts, workflow and documentation were added/modified; no existing backend, authentication, map data, V1 runtime scripts or HOME source changed. Original and all six derivatives have matching local/Git blob hashes.

[CI run 49472252235](https://github.com/nxskingshot-ops/kingdom-1885/actions/runs/49472252235) — observed status: in_progress, conclusion not available.
- Set up job: success
- Run actions/checkout@v4: success
- Run actions/setup-node@v4: success
- Build preview and check protection hashes: success
- Test live data, permissions, restore and app navigation: success
- Run actions/upload-artifact@v4: success
- Run actions/upload-artifact@v4: success
- Run actions/upload-artifact@v4: success
- Run actions/upload-artifact@v4: success
- Fail closed unless existing HTTPS assets match the pinned baseline: in_progress
- Deploy additional Royal Obsidian V2 path to existing nonproduction test branch: pending
- Verify immutable deployment and alias, including login CSP: pending
- Run actions/upload-artifact@v4: pending
- Post Run actions/setup-node@v4: pending
- Post Run actions/checkout@v4: pending

Physical Android and visual approval remain NOT TESTED. Do not mark complete solely on build success.

## First completed HTTPS verification and visual follow-up

Run 49472252235 completed SUCCESS including existing asset preflight, deployment, immutable origin and alias verification, login CSP and browser tests. V2 HTTPS: https://phx-home-v4-english-final-20.nexus-phalanx-kvk-test.pages.dev/outpost-royal-obsidian-v2/. Real Chromium screenshots from artifact 16846568750 (393×852, 852×393, 1440×900) reviewed. Data shown in those images is a test fixture, not current live state. Reports use the approved crop, stone, actual frame, correct icons. The 393px map screenshot revealed a truncated Quadrant label; landscape banner consumed 144px and original 90px module padding was counted twice. Targeted correction: keep all four filters and reduce label inset/font slightly; compact landscape banner to 60px; remove duplicate map wrapper padding; harmonize outer shell background. Map canvas and srcdoc remain byte-identical. Added regression assertions for filter label fit, available iframe height, and compact landscape banner. Local Playwright attempt was blocked by the container's Chromium administrator policy (ERR_BLOCKED_BY_ADMINISTRATOR), not an app result; the new CI run must verify the changes. No production changes.

## Owner acceptance gate · 2026-12-15

**DESIGN REJECTED** by owner after Android portrait screenshots 55130 (Reports) and 55131 (Map): result does not resemble the other finished modules. CI run 49473134564 succeeded for runtime commit `2df9b871857966600fcb501e601afb5660a580a7`, including deployment and HTTPS verification; this is not design acceptance. Portrait evidence shows English labels, 74/74 and timers/green LED; device interactions, landscape and account identity not verified.

Source audit: V2 applies separate border-image overlays to header buttons, individual metrics, quadrant cells, report sections, nav container and nav buttons; separate gradient fills for active navigation and distinct iframe chrome CSS. HOME V4.1 instead documents a coherent proportional original graphic with live elements layered over it (reference `a1d8f46ddecfa5fac1e2f0b6610ddb75816617dd`, docs/staging/PHX-HOME-V41-FINAL-INTEGRATION-20261207.md). This is an architectural comparison, not a completed visual comparison of all original modules.

Next gate: inspect actual approved HOME, War Room, Territory Control and PYLON IX views and canonical assets/components; identify shared header, typography, frame and navigation implementations. Show side-by-side reference evidence before further visual implementation. No invented theme; no changes to frozen map canvas, data, geometry, controls, exports, backend, roles or other modules. No production or deployment authorized by this audit. Preserve V2 commit and existing preview paths as return points. New design FREEZE not granted. Full source visual comparison remains open.
