# PHX-AUTH-V2-SECURE-ENTRY

Approved 2026-12-06. Isolated branch from 4d6c1e45161ee1a3e7d6567851e3a2a1558b009c; existing V4.1 preview remains rollback target. Branch is not a new independent backup.

## Requirements (all implementation/test gates open)
- Standalone Royal Obsidian commander login before HOME; existing issuer and account controller retained.
- Validate restored session server-side, block unauthenticated direct routes; distinguish network outage from invalid session.
- Trusted-device persistence opt-in only after token rotation, cross-tab logout and storage risks reviewed; never persist passwords.
- Password visibility, recovery via existing issuer and verified redirect configuration; do not modify production configuration without approval.
- Successful login routes to HOME; account controls/sign-out in Settings; War Room remains dossier.
- EN/DE/FR, mobile accessibility, keyboard/autofill, generic credential errors.
- Preserve server-side identity, roles, GOD MODE, RLS, all freezes and existing modules. Client gate is not authorization.
- Test failed login, session restore/expiration/refresh, offline retry, logout, direct links, navigation, all roles, physical Android, data and module regression. No real data writes or role changes.

## Evidence
Source review: android-stage/www/phx-war-room-live.js and phx-war-room-session.js, build-home-auth-preview.sh and integrate-war-room-live-v28.py. Existing controller uses sessionStorage, refresh rotation and server logout; reuse it. Current status: branch and requirement register only; implementation, build, deployment, backup integrity and restore not verified.
