# Final delivery roadmap

| Milestone | Scope | Exit gate |
|---|---|---|
| 0 Audit | Inventory local architecture, Git status, test scripts, license, baseline profiling, current controls and save format | Written report; no code mutation; baseline results or blockers |
| 1 Foundation | Feature branch, campaign namespace, root rules reconciliation, sanitized asset manifest, placeholder registration, feature entry | Legacy tests remain green; original saves untouched; new campaign opens |
| 2 Vertical slice | Mimo placeholder/approved animation, street level, Saiful/local cat, one puzzle, checkpoint, dialogue, rewards, end screen; keyboard and touch | Complete level from start on desktop/mobile; performance near baseline; no art blocker for prototype |
| 3 Art kit | Approve cat turnarounds, atlas, street/lobby/stair/lift/kitchen visual layers, common props, fonts and audio | No raw private images; coherent art, correct pivots and contrast; measured asset budget |
| 4 Act I | Levels 2–5 and unlocks, NPC systems, Queen Mother nonviolent boss, Tuki cinematic | Five consecutive solo levels, tested unlocks, checkpoints, no softlocks |
| 5 Duo slice | Companion navigation, wait/follow, switching, paired switch, shared meat, level 6 | Both cats finish; stuck recovery; switch during jumps/pause/restart tested; mobile parity |
| 6 Act II | Fantasy roof 7–8, bus stop 9, courtyard/lake 10; final boss and single ending | All ten levels playable in sequence, no realistic roof/traffic stunt modeling, ending and replay correct |
| 7 Premium polish | Main menu, chapter select, audio, cinematic timing, ambient life, subtitles/localization, accessible settings, performance passes | Art and audio approved; no mandatory audio-only/color-only task; low/high profile measured |
| 8 Release candidate | Full regression, cross-browser and device testing, license/privacy scan, deployment preview | Zero critical issues/softlocks; all required tests pass or explicit owner-reviewed blockers; no raw references in build |

## Test plan
Unit: unlock ordering/idempotency, save migration, NPC state transitions, ability cooldown and pause, checkpoint restore incl. meat holder, paired puzzle, companion stuck recovery, one ending resolver, hint fallback. Validator: IDs unique, references registered, spawn/goal legal, puzzle dependencies satisfiable, checkpoint anchors, both-cat goal conditions, missing asset fallback. Browser: legacy campaign unchanged; first-run tutorial; desktop/mobile controls; chapter progression/reload; boss reset; duo switch and wait; pause in timed puzzle; reduced-motion and mute persistence; no AI endpoint; no network; resize/orientation; keyboard menu traversal; final ending. Manual: each level cleared by normal player and novice; observe readability, challenge repetition, density, pacing, companion reliability, language layout; check Chrome/Edge/Firefox/Safari where available. Performance: repeat same scripted input, same device/browser, record frame-time distribution and memory/loads; stress scene restarts. Privacy: inspect git diff, tracked files, build output and asset metadata. License: confirm starter redistribution and each asset.

## Scope limits
No online multiplayer, full 3D engine, paid store, procedural city, multiple endings or runtime generated story for v1. Future endings supported by flags only. Use one playable, polished slice before expanding. Do not wait on every art asset before prototyping.
