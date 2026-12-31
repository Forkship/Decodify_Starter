# Shaon summit boss, campaign hearts and money — 29 December 2026

Historical revision. The owner subsequently replaced money and midway Slide Punch counters with automatic fish-shooting combat and a victory-only power reward. See [the current fix report](FISH_BOSS_FIX_2026-12-29.md). Results below describe the earlier build.

This local revision follows the owner's request for visible three-heart health and money in every playable chapter, explicit Normal mode, and a real Chapter 3 summit boss. The owner clarified that Slide Punch must unlock midway through Shaon's fight and be used to win. No Chapter 4 work, commit, push or deployment is authorized by this revision or performed.

## Player-visible changes

All three playable chapters display three drawn heart icons, the saved money balance and the current difficulty. Chapter 1 retains its existing three-life checkpoint/death system; Chapter 2 shows saved/default three-heart health alongside its existing safe lobby challenges. Chapter 3 falls and actual projectiles consume health, with a 1.2-second damage recovery period. Losing the third heart opens a visible retry/menu screen, preserves the zero-heart state on reload, and restores a full three-heart attempt through explicit retry. It does not blank or hide Mimo.

Normal remains the default for fresh storage. Saved difficulty choices remain respected. Settings now show explicit Easy/Normal/Hard choices as well as the established current-mode control. Chapter 1's pause settings previously disabled difficulty selection; it now exposes the same working choices. Assistance remains separate from difficulty.

Original drawn taka coins appear on the normal routes in Chapters 1, 2 and 3. The campaign wallet stores stable collectible IDs, so collection persists across chapters/reloads, replay cannot duplicate coins and save import merges the earned sets. Old fish/keepsake progress is retained independently. This is an in-game collectible balance, with no purchases or external service.

## Summit encounter

Shaon's existing approved pose atlas/portraits move to the top landing. The climb, Pounce practice, sound toys, flags and ordered bells remain the approach; the lower Shaon exchange now comes from upstairs. The top landing is widened with matching map collisions and marble art to form a bounded arena. A six-point labeled health bar and text/shape attack warnings remain visible during combat.

The deterministic encounter telegraphs high and low stone throws, gives a dodge interval before the counter window, and alternates patterns. Jumping avoids the throws; Echo Meow can interrupt Shaon's guard with an encounter-specific response cooldown. Pounce provides the early counters. At half health the world pauses for a short Slide Punch lesson; the ability is saved immediately, remains earned through death/reload, and is required for the finishing counters. Slide Punch can also send a thrown stone back. Hard uses faster windups/projectiles and a later double throw; assistance widens the recovery window and slows shots. Correct progress never depends on hearing an audio cue.

Slide Punch uses F or its touch button, is grounded, lasts 220ms, travels at a bounded 560px/s and has a 1200ms cooldown. Its lower collision body keeps the same foot baseline and restores the original shape when the move ends/cancels. It shares KhadokPlayer's fixed-step world, wall clamping and input lifecycle; ordinary physics tuning is unchanged. Existing drawn Mimo poses provide the crouching/forward motion. All existing artwork, Bangla dialogue systems, shared audio/mix and accessibility settings remain in use. The earned move is also available when replaying earlier chapters and is ready for future chapter integration; no future chapter is implemented here.

Retry preserves the climbed route, money and learned skill, with a midpoint checkpoint once the first half is beaten. Pausing, settings, modal exits and reload stop the fight's clock and preserve the ability state. Defeating Shaon saves the completed chapter and ribbon. Older already-earned ribbons remain valid; their old saves do not receive an unearned Slide Punch automatically.

## Verification

The focused native keyboard fight has already reached victory from an earned summit checkpoint, with Slide Punch learned midway and used for the final counters, no browser errors and two hearts remaining. Three real projectile hits also reached a visible zero-heart screen, survived reload and retried with three hearts and fresh movement. Mobile touch Slide Punch activation, saved cooldown and paused attack clock have passed. The five new pure tests pass, including 1,000 boss-state sequences; these are not claimed as 1,000 full browser playthroughs.

Complete Canvas regression: **93/93 passed in 11.3 minutes**. Final focused boss coverage: **6/6 passed in 57.7 seconds**, including successful native stone reflection, replay with the earned skill retained, and direct access from a legacy completed save. These final checks cover two additional cases beyond the broad run; do not read this as one 95-case run. Final production validation passes TypeScript, three maps/zero warnings, **146 unit tests** and the ordinary build. The five new pure tests include the 1,000 deterministic boss-state sequences, separate from the existing 1,000 lobby-state trials.

Installed **Firefox 162.0.2** completed the Bangla fight using native keyboard/mouse events, learned Slide Punch midway and won with no logged errors. Only prior chapter/objective prerequisites were seeded; the driver did not inject boss damage or victory. Desktop, portrait and landscape Bangla captures show three hearts, shared money, current Normal mode, Shaon's health bar and the Slide Punch button; all measured buttons remain in bounds with zero horizontal overflow/errors. Visual review found and fixed the short-landscape boss bar covering Mimo: combat HUD now replaces redundant objective/keepsake text with a compact health/wallet layout and places the boss bar away from the play area.

AUTO/software WebGL: **7/8** compatibility cases passed (the four shared Pounce cases, zero-heart recovery, touch cooldown/pause, and shared stats/difficulty). The normal-fight scripted driver lost its hearts under this host's low-frame-rate SwiftShader software rendering and timed out waiting for movement on the visible retry screen. Canvas won normally, and Firefox Canvas independently won. This is an unresolved software-renderer automated-play limit, not a claimed all-renderer full-fight pass. Canonical local play remains Canvas; hardware GPU and physical-device certification are not claimed.

Earlier focused failures are retained in the work history: Chapter 1 pause settings hid the difficulty selector, which was enabled; an exact old progress snapshot test needed the new additive moneyIds field; and the new difficulty-warning text was restored with direct UTF-8 edits after a PowerShell pipe damaged it. The current Unicode/interpolation check passes. No art generation or reference-photo changes occurred in this pass.

Local evidence: docs/khadok/boss-qa/native-boss.json, firefox-boss-bn.json, visual-review.json, desktop/portrait/landscape combat/slide/pause PNGs and motion recordings. The actual fight, reflection, damage/retry, money import, cooldown and pause behaviors are covered independently. No subjective audio-listening approval is claimed; throws, hits, money and the new move reuse approved original Web Audio feedback.

## Preservation and local access

The pre-change source/test/script/documentation archive and tracked patch are at `F:/Khadok-Recovery/shaon-boss-20261229/before.tar` and `before.patch`. Earlier full backups retain private originals and local evidence. All new work remains uncommitted on feature/khadok, whose last pushed milestone is 06c86f68ee3c5f3527797efbeb4950c4e799cdc7. Private reference photographs/source masters and QA media stay ignored.

Run `npm.cmd run local` and open http://localhost:5210/?renderer=canvas. Choose Chapter 3 after earning Pounce, or use Continue for a saved stair/boss checkpoint. If the previous version was already completed, its ending now offers "Challenge Shaon at the summit" while keeping the earlier ribbon. Use Shift for Pounce, Q for Echo Meow and F for the earned Slide Punch; touch equivalents appear in the HUD.

## Final artifact and preservation

The final ordinary build has **55 files / 5,990,910 bytes**. The release audit checked 40 WebP metadata files and all 33 private-reference originals with no raw matches, private tracked files or development fixture markers. The exact-case audit parsed 150 source/test TS/CSS files and 155 imported inputs without errors. All **90** artwork files present before this revision are byte-identical, and src/config/physics.ts is unchanged. KhadokPlayer and the HUD are deliberately extended for the requested ability/health/wallet; they are no longer described as frozen by the older Chapter 3 report.

The final production Canvas recording reaches victory in 18.32 seconds on a known-route automated summit driver; first-time human pacing is not measured. Desktop/portrait/landscape boss recordings and local motion montages were visually reviewed. The native driver starts from a seeded earned summit checkpoint, rather than claiming a fresh campaign playthrough for that particular recording.

The final source/tests/scripts/docs and binary diff are backed up under F:/Khadok-Recovery/shaon-boss-20261229/. Git index remains empty and HEAD remains the earlier pushed Chapters 1-2 milestone. No commit, push, deployment, dependency reinstallation, reset or clean was performed for this revision. Chapter 4 remains untouched.

The final combat presentation also hides the inactive talk prompt while Shaon is attacking. The canonical development server remains at port 5210; temporary QA preview servers were stopped after testing.
