# Outpost Original Design Restoration V3 · 15.12.2026

Technical basis is Outpost Reports V3.1, from the existing preview build pipeline and its previously deployed app commit `79abcc0e2ccaf25d6be3b81084881403e2222836`. The branch starts at design-rejection record `62c6b498b17132c6b912d8e20b6e92a3ecd1bc93` so the V2 rollback and existing preview files can still be reproduced. V2 runtime rollback is `2df9b871857966600fcb501e601afb5660a580a7`. The V3 candidate is built directly from the V3.1 folder before applying any V2 presentation.

## Original design sources

- The frozen Outpost PNG is Git blob `fddb4f39b949a6c457ab95ab71ec1bb47b6b119b`, SHA-256 `a2b9daafff5378df2d8e38eb16d62a3a0a8ed13ef8b19863859f24eee12acd93`. The Reports fortress, soldier, banners and title are one contiguous `610×210+822+162` crop, encoded as lossless WebP. The surrounding mock device, clock, counters, ownership and navigation are outside that crop.
- HOME V4.1 uses original artwork at intrinsic proportions and the existing stone surface. Reports reuses the same stone file. War Room V2 uses a near-black surface and Georgia titles. Territory UI supplies the existing menu, blue-eyed function helmet and Back control through the V3.1 function header. The existing Reports metric icons and the approved PYLON IX shield are reused from the app build.
- The complete map view, the Territory landing, bottom-navigation markup, the existing HOME and War Room modules, auth and the feed retain their V3.1 source. The build compares these inputs byte for byte. Only the Reports hero markup, the Reports presentation and the Reports hero asset are written in the new candidate. All timers, counters, quadrant values, LED states, exports and stale-data warnings retain the existing runtime.
- The new path is only published to the nonproduction Pages branch after the existing HTTPS assets match the generated baseline. The deployment check includes the original and new paths, login headers and a Chromium run on HTTPS. Test screenshots use a fixture account and 74-row snapshot.

## Evidence and rollback

Use the Actions run for this branch to find the tested build, the mobile/desktop screenshots and the HTTPS verification. The physical Android design acceptance and real FaQu login require a device session. No live sync is forced for the test. The V3.1 and rejected V2 paths remain independent return points. Rebuilding the prior preview from `2df9b87` restores the previous preview bundle if an isolated alias rollback becomes necessary.
