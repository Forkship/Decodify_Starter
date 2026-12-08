# Decodify Signal Foundry integration and release

## Team handoff

Use `0e229a9dbaaa4a8a0d7021e1f8db94deb4582ab0` as the shared starter baseline. Integration prepares the release from `chore/foundry-release`. Each teammate should confirm their branch, starter launch, and handoff before integration.

| Role | Branch | Handoff to Integration |
| --- | --- | --- |
| Gameplay | `feat/relay-gameplay` | PR or commit, accepted switch and gate JSON, gate footprint, and browser verification |
| Levels | `feat/foundry-levels`, `feat/foundry-finale` | Stage data and routes for 1-3 through 1-6 |
| Art and polish | `feat/foundry-art` | PR or commit, theme and texture keys, muted readability evidence, asset sources and licenses |
| UI and Integration | `chore/foundry-release`, `chore/foundry-track-d` | Six-card navigation, HUD and Result flow, combined QA results, release commit, source and demo links, and submission receipt |

Oywon owns Track D and release coordination. The Track D scope covers `LevelSelectScene.ts`, `HudScene.ts`, `ResultScene.ts`, `PauseScene.ts`, menu input in `src/main.ts` and `src/systems/InputManager.ts`, the README, this plan, and targeted regression tests. Art owns `BootScene.ts`. Gameplay owns relay interactions and feedback wiring. Levels owns the new level JSON files and `src/levels/worlds.ts`.

The Track D follow-up branch is `chore/foundry-track-d`, based on the existing release integration commit `1df8295`. For production checks on Windows use `npm.cmd run check`, then `npm.cmd run test:e2e`. Use a fresh browser profile and default physics for route checks.

Integration owns submission. Named teammate assignments and starter launch reports are pending. The configured team remote is [ahadsiddiki51/Decodify_Starter](https://github.com/ahadsiddiki51/Decodify_Starter). Confirm with the team which fork will hold the judged release.

## Integration order and decisions

1. Review each PR and its reproduction steps. Combine dependency-ready commits in an isolated checkout. Land relay support before levels that use it, and land the Foundry theme before levels that reference it. Merge the level registration and final feedback wiring, then update the release README and rerun verification on the combined commit.
2. At 3:00 elapsed, keep the two-route tower if both relay orders can finish through the final gate. If either order softlocks or the count is inconsistent, ask Levels to switch to one route and one required relay. Retest and update any gate labels and demo captions to match.
3. Freeze features at 4:15 elapsed and record the tested commit SHA. Keep both complete new stages, visible relay feedback, and the `U` judge shortcut. Aim to hand in at 4:50 elapsed once the organizer confirms the round's timing.

## QA and release evidence

The Track A finale merge brings Relay Yard, Signal Tower, Slag Run, and Core Vault into the Track D branch. `npm run check` passed with six valid levels and 25 passing unit tests. All four Chromium smoke tests passed, including the two-row menu with a saved score, judge unlock, and six-stage save and Result progression with simulated goal contact. The four-stage results below record the earlier candidate. Use the merged build for the next playthrough and demo.

| Check | Result |
| --- | --- |
| Starter `npm.cmd run check` | Passed at the shared baseline on Node v24.18.0. Two levels validated with zero warnings, 25 unit tests passed, and Vite built successfully with a bundle-size warning. |
| Teammate branches | Gameplay commit `4dbf03e` and Levels commit `6638535` were combined with Track D in `foundry-integration.local`. Art handoff is pending. |
| Combined build | `npm.cmd run check` passed in the isolated four-level checkout. Four levels validated without warnings, 25 unit tests passed, and Vite built successfully with a bundle-size warning. |
| Production browser smoke | Chromium verified all four card bounds at 390 × 700, keyboard focus and locked states, `U`, and Space launch. The HUD hint, pause/resume, and retry action passed. A mobile browser also verified tap-to-play, touch jump, and tap pause/resume. |
| Starter recording and retry | The local QA clip shows boot, gameplay, pause, resume, and restart without browser errors. A separate browser run also verified lethal contact and automatic retry. |
| Candidate checks | `npm.cmd run check` and `npm.cmd run test:e2e` both exited 0 on `201fcef`. Four Chromium tests passed, including fresh-save completion wiring for all four levels with simulated goal contact. The final freeze commit still needs both checks. |
| Natural progression | A separate continuous run passed 1-1 through 1-4 from a fresh save with normal keyboard input, default physics, and no judge shortcut. Both Signal Tower relay orders also passed in separate runs. |
| Relay and attempt state | Passed in a fixture room for closed and open collision, channel isolation, repeat contact, both switch orders, pause and resume, restart, and hazard death with reset. Repeat these checks on the shipped routes and verify stage exit clears the attempt. |
| Judge access and readability | Both added stages launched using `U` from fresh profiles. Recheck muted readability after the Art handoff. |
| Final README | Updated stages, mechanics, controls, and credits for the current cave build. Final Foundry asset credits are pending Art. The chapter runs offline without runtime AI. |
| Release SHA, source URL, video URL, independent access check, receipt | The tested cave build has a local captioned demo at `foundry-qa.local/decodify-signal-foundry-preview.webm` (2:23). Freeze, published links, Levels’ independent access check, and the submission receipt are pending. |

## Demo and submission

The isolated playthrough supports keeping the two-relay Signal Tower. Both orders opened the final gate and reached the exit. Repeat those paths after any gameplay, geometry, or feedback change before freezing the release.

Record a captioned or narrated 2–5 minute production-build demo. Show the first relay and gate together, Relay Yard's detour, and the tower route or routes that ship. Show the matching channel in the level JSON and the gameplay handler, then demonstrate a restart and the `U` shortcut. Keep the recording local until the release build is verified.

The [preliminary problem statement](docs/Decodify_Problem_Statement.pdf) requires a repository passing `npm run check`, an updated README, and the demo. The organizer's **Decodify - Hack the Game** email confirms the team code is required. Integration reported roughly two hours left at 19:23 Bangladesh time on 8 December. The preliminary form and exact cutoff still need confirmation from the participant instructions. The [general Fork event listing](https://www.forkship.tech/events/decent-december-hackathon) describes an eight-hour event and gives a separate submission window.
