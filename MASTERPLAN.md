# Decodify Signal Foundry integration and release

## Team handoff

Use `0e229a9dbaaa4a8a0d7021e1f8db94deb4582ab0` as the shared starter baseline. Integration prepares the release from `chore/foundry-release`. Each teammate should confirm their branch, starter launch, and handoff before integration.

| Role | Branch | Handoff to Integration |
| --- | --- | --- |
| Gameplay | `feat/relay-gameplay` | PR or commit, accepted switch and gate JSON, gate footprint, and browser verification |
| Levels | `feat/foundry-levels` | PR or commit with 1-3 and 1-4 registered, plus the intended routes and difficult jumps |
| Art and polish | `feat/foundry-art` | PR or commit, theme and texture keys, muted readability evidence, asset sources and licenses |
| Integration and release | `chore/foundry-release` | Combined QA results, release commit, source and demo links, and submission receipt |

Integration owns submission. Named teammate assignments and starter launch reports are pending. The configured team remote is [ahadsiddiki51/Decodify_Starter](https://github.com/ahadsiddiki51/Decodify_Starter). Confirm with the team which fork will hold the judged release.

## Integration order and decisions

1. Review each PR and its reproduction steps. Combine dependency-ready commits in an isolated checkout. Land relay support before levels that use it, and land the Foundry theme before levels that reference it. Merge the level registration and final feedback wiring, then update the release README and rerun verification on the combined commit.
2. At 3:00 elapsed, keep the two-route tower if both relay orders can finish through the final gate. If either order softlocks or the count is inconsistent, ask Levels to switch to one route and one required relay. Retest and update any gate labels and demo captions to match.
3. Freeze features at 4:15 elapsed and record the tested commit SHA. Keep both complete new stages, visible relay feedback, and the `U` judge shortcut. Aim to hand in at 4:50 elapsed once the organizer confirms the round's timing.

## QA and release evidence

| Check | Result |
| --- | --- |
| Starter `npm.cmd run check` | Passed at the shared baseline on Node v24.18.0. Two levels validated with zero warnings, 25 unit tests passed, and Vite built successfully with a bundle-size warning. |
| Teammate branches | Gameplay commit `4dbf03e` integrated locally. Levels and Art handoffs pending. |
| Combined build | Release preparation and Gameplay passed `npm.cmd run check` together in the isolated checkout. The full chapter build is pending Levels and Art. |
| Production browser smoke | Three tests passed on the combined release preparation and Gameplay build. A separate four-card browser fixture at 390 × 700 verified the card layout, `U` unlock, and quick launch with `4`. |
| Starter recording and retry | The local QA clip shows boot, gameplay, pause, resume, and restart without browser errors. A separate browser run also verified lethal contact and automatic retry. |
| Final `npm.cmd run check` and `npm.cmd run test:e2e` | Pending the tested release commit. Browser smoke covers menu and progression wiring. |
| Natural progression | Pending a fresh-save playthrough through 1-1, 1-2, Relay Yard, and Signal Tower under default physics. Record failures and retest after fixes. |
| Relay and attempt state | Passed in a fixture room for closed and open collision, channel isolation, repeat contact, both switch orders, pause and resume, restart, and hazard death with reset. Repeat these checks on the shipped routes and verify stage exit clears the attempt. |
| Judge access and readability | Use a second fresh profile and `U` to launch the new stages individually. Check the production build for console errors and play with audio muted at a narrow viewport. |
| Final README | Pending shipped stage and mechanic details, verified controls, and Art’s asset credits. The chapter is scoped for offline play without runtime AI. |
| Release SHA, source URL, video URL, independent access check, receipt | Pending a combined release. Have Levels open the source and video with judging access and verify the commit and recording before hand-in. |

## Demo and submission

Record a captioned or narrated 2–5 minute production-build demo. Show the first relay and gate together, Relay Yard's detour, and the tower route or routes that ship. Show the matching channel in the level JSON and the gameplay handler, then demonstrate a restart and the `U` shortcut. Keep the recording local until the release build is verified.

The [preliminary problem statement](docs/Decodify_Problem_Statement.pdf) requires a repository passing `npm run check`, an updated README, and the demo. The organizer's **Decodify - Hack the Game** email confirms the team code is required. Integration reported roughly two hours left at 19:23 Bangladesh time on 8 December. The preliminary form and exact cutoff still need confirmation from the participant instructions. The [general Fork event listing](https://www.forkship.tech/events/decent-december-hackathon) describes an eight-hour event and gives a separate submission window.
