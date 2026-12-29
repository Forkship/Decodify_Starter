# Chapters 1–2 local Git milestone — 29 December 2026

The owner approved Chapter 2 and authorized a verified Chapters 1–2 milestone followed by local Chapter 3 development. Chapter 3 must be excluded from this milestone; Chapter 4 remains unauthorized.

## Preservation and scope

Before this refinement, the complete working implementation and ignored local material were archived outside the repository at `F:/Khadok-Recovery/chapter3-milestone-20261229/before.tar` (665,703,936 bytes), with the tracked binary diff alongside. No recovered files were reset, cleaned or restored. The zero-byte `Test-Path` probable terminal artifact remains ignored and preserved.

The only new gameplay refinement to the approved foundation is Chapter 2 parcel animation. Pickup eases from the actual package to Mimo’s moving carry anchor; placement eases into the destination. Movement remains responsive during pickup. Repeated interactions are ignored during the 320ms transaction. Pause/Escape settle it once, reduced FX completes immediately, and reload during placement keeps the saved carried parcel until placement has actually committed. Existing keeper approval frames, original parcel/chime effects, HUD and localized feedback are reused. New browser coverage exercises movement while picking up, placement/pause, repeated interaction and reload.

## Review

`node scripts/audit-milestone.mjs` records the complete candidate inventory, intentional legacy deletions, protected private-folder exclusion, common secret-pattern scan and exact WeCantCode credit strings. The historical starter scenes/AI/maps have surviving relocated test fixtures or archived migration sources. No Chapter 3 source or assets are present at this checkpoint. Source masters, QA recordings, raw reference photos, `.env` and `Test-Path` remain outside Git.

The ordinary production audit found no raw-reference hashes, private tracked files or development/fixture markers. Exact-case source imports pass. This is a local preservation commit, not an approved public asset release.

## Public push decision

Public push is withheld under the owner’s explicit fallback. Rechecked the [Forkship README](https://github.com/Forkship/Decodify_Starter) and [adapted repository attribution](https://github.com/iamomor/Decodify_Starter): the starter’s contest naming condition remains, and the adapted attribution describes use under hackathon rules without a separate starter license. These do not establish standalone renamed redistribution permission. Public distribution permission for recognizable human likenesses also remains separate from authorized local derived artwork. No push or deployment will occur while those items remain unresolved.

## Verification

Full Canvas regression: **82/82 passed in 7.6 minutes**, including the native-control Chapter 1 playthrough into Chapter 2. Final focused Chapter 2 + parcel checks: **4/4 passed in 58.7 seconds**, covering the final one-parcel rule and reload during placement. TypeScript, 137 unit tests, two maps/zero warnings and a normal build passed earlier in this pass; final compatibility/native review and build results follow below. Preservation comparison: all **167** original source files remain, **85** art files are byte-identical, and LobbyScene is the only changed original source file. An initial browser run was stopped because a concurrently executed normal build replaced its fixture build. That setup error is excluded from acceptance; subsequent builds run sequentially.

Final acceptance: **5/5 AUTO checks (1.4m)**; final `npm.cmd run check` passed with 137 unit tests, TypeScript, two valid maps/zero warnings and ordinary production build. Installed **Firefox 162.0.2** completed the Bangla lobby through all parcels, inspection and Pounce reward using native keyboard/mouse with zero logged errors. Desktop/mobile parcel stills and 10.28s/9.4s recordings were captured and visually reviewed; mobile interactions use touch with keyboard traversal in that focused recording (not a physical-device claim). No overflow or browser errors. The full regression?s Chapter 1 normal-control playthrough reached Chapter 2; seeded checkpoints are explicitly limited to focused QA. Local evidence: `milestone-qa/`.

Final ordinary distribution: 47 files, 5,178,923 bytes; 35 WebP metadata checks; 33 private originals checked, no raw-reference hash matches; 139 exact-case imported inputs verified. No new audio composition was added; approved original effects are reused. Subjective listening and physical-device certification are not claimed.

The local commit hash is recorded in subsequent progress/Chapter 3 documentation because a commit cannot contain its own hash. No public push or deployment.
