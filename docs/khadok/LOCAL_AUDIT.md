# Khadok local audit

<!-- chapter-one-refinement:start -->
## Current Chapter 1 refinement — 28 December 2026

Reference-led larger sprites, corrected linear sampling, native environment exports, varied lower masonry, the new exact credits hierarchy, taught rhythm, minimal HUD, four-action pause and sectioned functional settings are implemented. Chapter 2 is preserved and its direct/reload transition verified. Validation (two shipped maps, no warnings), TypeScript, **105 unit tests**, production build and identity/secret checks pass. All **54 Canvas browser cases** passed across verification: 4.0m full run (53 passed), plus 36.2s focused recheck (1 passed). The sole final-full-run failure was a transient Chapter 2 caption observation, corrected through native input pacing and rechecked with all assertions retained. An earlier complete run passed 54/54 before the final settings scroller correction. AUTO compatibility: **8/8 in 1.4m**.

[Current report, before/after evidence and option audit](CHAPTER_01_FINAL_REFINEMENT_REPORT.md). Local build: http://localhost:4318/?renderer=canvas. Subjective listening, physical devices, native editorial/likeness acceptance and publication permissions remain owner review items. No commit/push/deploy or Chapter 3 work is authorized or performed. Older sections below are historical.
<!-- chapter-one-refinement:end -->


<!-- identity-review:start -->
## Current final identity audit

Two shipped chapter maps validate without warnings; TypeScript, **103 unit tests**, production build and identity/secret checks pass. The complete Canvas suite passes **50/50 (3.8 minutes)**. AUTO spot checks pass **8/8 (1.1 minutes)**. The strengthened timed Bangla test also passed three consecutive focused runs. See [final review](CHAPTERS_01_02_FINAL_REVIEW.md) for measurements, visual evidence and limits.

The pre-pass archive accounts for 357 files, including audited moves. 53 recovered art files and physics tuning remain unchanged. Production has no raw-reference hash match, fixture bundle or private EXIF/XMP metadata. Test-Path remains zero bytes and retained. See [final review](CHAPTERS_01_02_FINAL_REVIEW.md) and the machine-readable evidence/inventory. No Git publication or Chapter 3 work occurred.
<!-- identity-review:end -->


## Recovery audit — 28 December 2026

Git is available and confirms `feature/khadok`, with the existing implementation uncommitted and substantial untracked code/art/tests. No applicable `AGENTS.md` was found at the workspace or ancestor locations. Read the surviving progress/chapter/audit reports, creative and engineering contracts, asset/reference specifications, production/release guidance and all ten scene briefs. Chapter 3 remains blocked on owner acceptance of Chapters 1 and 2.

Created a local pre-edit archive and binary diff outside the checkout. Found Node 24.22.0 and npm at `E:/`, absent from PATH; copied the existing toolchain to `F:/Khadok-Recovery/` for reliable process-local execution. No dependency installation or package changes were needed. TEMP/TMP/npm cache use F:. `Test-Path` is an empty probable terminal artifact and was preserved. The recovered baseline passes `npm.cmd run check` with six maps, zero map warnings, 82 unit tests and production build. The first Canvas browser run passed 42/42 in 3.1 minutes; expanded verification includes 95 unit tests.

See [the recovery report](RECOVERY_REPORT_2026-12-28.md) for authoritative final results, preservation hashes, privacy checks, current scope and limitations. Older audit sections below retain historical measurements and blockers rather than representing the current checkout.

## Gate 0 recovery and first chapter

17 December 2026. Work took place locally on `feature/khadok` in `F:\Memo game\Decodify_Starter`. The supported baseline is Chromium with Canvas on this host. Chromium with automatic rendering remains selectable, and the application keeps Phaser AUTO as its default.

### Individual browser failure diagnosis

The original default run passed 20/35. The initial Canvas diagnostic passed 29/35. The table covers every distinct failing assertion or test from those two runs.

| Original test | Failure and diagnosis | Recovery |
|---|---|---|
| H shows authored hint before AI hint | The test could observe the mocked AI reply first after its nominal 250 ms delay. In Canvas the 400 ms opening tip could also replace the manual hint. | The test holds the mocked reply until it observes the authored message. The HUD cancels a pending tip when it receives newer feedback. |
| Keyless / missing endpoint | The opening tip replaced the offline authored result. The endpoint was deliberately absent in preview. | HUD priority fix. The test still asserts the authored hint and continued movement. |
| Blocked /api/hint | The aborted request preserved the local result until the startup timer replaced it. | HUD priority fix. The network error and exact local hint assertion remain. |
| Invalid model output | In Canvas the opening tip replaced the hint during the multiple-response loop. | HUD priority fix. All five invalid-response inputs remain. |
| Repeated deaths offer H | Wall waits and the suite time limit were reached while death/restart and offer timers advanced slowly; the default run observed zero requested hints. | Use real elapsed time for scene timers. The checks for two deaths and exactly one request still pass. |
| H outside the relay levels | The opening tip displaced the unsupported-level explanation. | HUD priority fix. The test still requires the explanation and zero requests. |
| E with no relay in reach | The range explanation was overwritten by the startup tip in Canvas. | HUD priority fix. The test still checks both denial and successful relay activation. |
| Jump against the right wall | Held jump rose 74.63 px against a threshold above 95 px. At the measured low render cadence, wall-clock key duration did not buy the expected amount of simulation time. | Run the same controller at fixed Arcade ticks and drive exact simulated key durations in the jump tests. |
| Flat ground / tile seams | x ended at 146.83 px in default headless Chromium and 289.82 px in the initial Canvas run. There were too few physics ticks during the wall-clock hold. | Fixed controller and physics cadence. The original x and y thresholds pass, and a new 12 Hz/60 Hz test checks equivalent distance. |
| Powered bridge crossing | x reached 402.17 px against a threshold above 560 px. The scheduled input window ended early in simulation time. | Fixed-step movement and real elapsed scene time. The crossing and no-hop assertions pass. |
| Short tap versus held jump | The original held jump reached 74.63 px. The first recovery run separately measured a nominal short tap at 79.52 px against a threshold below 75 px. The test timed the key using wall waits plus browser protocol dispatch. | The test advances the actual Phaser loop for the specified 40 ms tap and 400 ms hold, preserving both height thresholds and their difference. |
| Spring without/with held jump | The first peak was 228.75 px against a threshold above 230 px. The host's smoothed clock could end the observation window before the trajectory completed. | Real elapsed time and fixed ticks. Full spring launch and held/unheld comparison pass. |
| Pit spring to ledge | The right-hand case was observed on the pit floor at y = 499 against a threshold below 380. | Fixed ticks apply the same horizontal acceleration across the input interval. Both ledges pass. |
| Moving platform step-off | The rider stopped near x = 1818 against a threshold above 1990. The software renderer advanced too little movement during the fixed wall wait. | Physics/controller sync per tick. Carrying and step-off both pass without altering platform paths. |
| Death resets relay, lives, handlers | The wall wait expired while the scene had not fully restarted. | Scene timers use elapsed time. Reset, life count and listener assertions pass. |
| Pause freezes bridge timers | Resume advanced about 250 ms of simulated time in a 600 ms wall interval, below the required 300 ms. | Signals still freeze during scene pause, and active time advances at the fixed physics pace. |
| Leave and re-enter repeatedly | Timed out waiting for the next active Game scene on the slow run. No recurring handler leak was observed in the recovered run. | Elapsed-time lifecycle and original cleanup. The fresh-state and exact listener counts pass. |
| Full original progression | Timed out awaiting Result during the existing sequence of completions and deaths. | Fixed physics and elapsed timers. Level unlocks, best scores, life carry, game over and retry pass. |

### Renderer and runtime findings

Windows reports Intel UHD Graphics 620 and NVIDIA GeForce MX150. Chromium's CDP GPU report and the page's WebGL debug renderer both selected ANGLE Vulkan SwiftShader, with GPU compositing and rasterization using software or disabled. An Intel/NVIDIA adapter listed by Windows therefore did not translate to hardware WebGL in this headless session.

The legacy test scene used a 960 × 540 backing canvas, one gameplay camera and a separate HUD camera. At desktop DPR 1 the canvas displayed at 1280 × 720. At emulated Pixel 7 DPR 2.625 it displayed at about 412 × 232 with the same backing size. The scene held 163 display objects, including 145 images, four graphics objects and four sprites. The game reported 21 runtime texture keys on desktop and 23 with touch widgets. Generated textures were reused by Phaser. The draw-call probe counted only its instrumented calls, with counts varying by graphics path, so it cannot establish a total pipeline draw count. The probe ran a quiet stretch of 1-1 with no repeated particle bursts. Canvas and SwiftShader drew the same legacy scene at the same backing resolution. The backend mismatch is the strongest measured explanation for the frame-rate gap. Camera bounds and effects remain as authored, with reduced effects available.

Phaser's default smoothed delta substituted a shorter update for repeated long frames. Before recovery, default headless WebGL measured roughly 9.7–13.2 renders and 9.7–16.9 physics steps per second during gameplay. The recovery uses real frame delta and advances the existing Arcade world and controller together at 60 Hz, capping catch-up to six steps per render. Jump speed, acceleration, coyote time, jump buffering, and collision geometry retain their original settings. The HUD now also cancels a pending opening tip when user feedback arrives. Losing browser focus clears a queued jump. The compatibility URL `?renderer=canvas` is useful on software-rendered systems. The corresponding browser test switch is `DECODIFY_E2E_CANVAS=1`. AUTO remains the appropriate default for hardware-accelerated browsers. Use a real GPU-backed browser and physical mobile hardware for release measurements. One infrastructure retry needed the diagnostic preview to stop before Playwright could acquire Vite's project preview lock.

### Scope, files and checks

- Recovery code touched `src/main.ts`, `src/scenes/GameScene.ts`, `src/scenes/HudScene.ts`, `src/systems/InputManager.ts`, `playwright.config.ts`, and the Guide and regression browser tests.
- The isolated foundation adds `src/khadok/`, `src/levels/khadok/01.json`, and a title entry in `src/scenes/BootScene.ts`. It reuses the existing level loader, tile collision rules and controller. Optional tile textures and the campaign's temporary sound level are in `src/systems/LevelManager.ts` and `src/systems/Audio.ts`. Progress uses `khadok.progress.v1`. The legacy level registry, save keys and title identity remain Decodify.
- Level 1 includes the staged opening, checkpoint recovery, optional fish and Local Cat encounter, Saiful's visual rhythm with untimed play, keyboard/touch controls including directional jumps, and a chapter-clear screen that saves Echo Meow. The neighborhood and character drawings are original placeholders derived from the local art references. Approved sprites, layered final art and original chapter audio are pending. The nine later chapter records are metadata only.
- `npm.cmd run check` passed after recovery with four validated levels and 76 unit tests. The supported browser run then passed all 35 original tests and the new 12 Hz check, 36/36 in 2.9 minutes. Foundation verification passed five level files and 78 unit tests through `npm.cmd run check`, and 4/4 focused browser checks, covering the campaign entry, cadence, and original smoke tests.
- Current chapter tests are in `tests/e2e/khadok-entry.spec.ts`, `tests/e2e/khadok.spec.ts`, `tests/unit/khadok.test.ts`, and `tests/unit/khadokStreet.test.ts`. They exercise progress isolation, non-network gameplay, movement and mobile controls, checkpoint state, the untimed path, and the reward.
- Hackathon starter terms allow adapting the levels, art, mechanics and story under the Decodify identity. This was local work under that documented scope. The project has no separate confirmed redistribution grant, and final art using recognizable people still requires consent. [Forkship starter rules](https://github.com/Forkship/Decodify_Starter#keep-the-name)

**Gate 0 decision:** cleared for local implementation in the supported Canvas baseline. The selected compatibility environment is explicit. The default software-WebGL frame-rate limitation remains documented rather than changing the game's default renderer.

### Final verification and preview

- The final full supported-browser run passed 39/39 in 3.8 minutes, including all 35 original tests, the frame-cadence regression, campaign entry and both chapter checks. The Guide fallback, 12 Hz regression and original boot checks also passed 3/3 with automatic rendering in 48.9 seconds. The preceding combined run caught a timing-fixture failure, where the trace showed 1,176 ms between key commands for a planned 900 ms run. The player reached the trench and dropped 3.17 px. The test now advances exactly 900 ms and preserves both assertions. The powered bridge check likewise uses its original duration precisely.
- The later visual review corrected the portrait canvas offset within the Khadok UI only. The updated build passed `npm.cmd run check` with five maps, zero validation warnings, all 80 unit tests and TypeScript. The separately rerun chapter-entry and mobile checks covered the layout update. The production chapter is a lazy 7.21 kB gzipped JavaScript chunk. Vite retains the pre-existing main-chunk size and native config-loader warnings.
- Windows reported 0 free bytes on C: during the rerun and npm returned `ENOSPC`. Verification then ran successfully with process-scoped browser temp files and the npm cache on F:, beneath ignored `node_modules/.cache/khadok-local`. No machine-wide settings or user files were changed.
- Git returned no tracked private references and confirmed the ignore rule. The production scan found zero matches for the names or SHA-256 hashes of all 32 reference media files across 10 generated files. The live preview is `http://localhost:5173/?renderer=canvas`. The live dev probe returned HTTP 200 for the game and 403 for both private-file requests. The timed rhythm gate cleared in three taps, Echo Meow persisted after reload, and the portrait center offset measured zero pixels.

### Updated production profile

Used local Playwright Chromium against the production preview. Both campaigns were sampled in fresh contexts at 1280 × 720 and emulated Pixel 7. Each trial sampled 90 browser frame intervals after entering the level through its real menu, with Right held for 450 ms and Right plus Jump held for a further 320 ms. There were two Canvas trials and one software-WebGL trial per viewport. Input samples measure from the browser key event to JavaScript observing the first position change. This is a frame-phase-sensitive sample and has no physical display measurement. Heap is the Chromium page JavaScript heap estimate. The profile predates the CSS-only portrait centering correction.

| Campaign | Renderer and viewport | Median / p95 frame interval | Approx. physics steps/s | Input sample | Navigation to title | JS heap |
|---|---|---:|---:|---:|---:|---:|
| Decodify 1-1 | WebGL, desktop | 83.3 / 100.0 ms | 60.7 | 4.6 ms | 1433.4 ms | 18.4 MiB |
| Decodify 1-1 | WebGL, mobile-emulated | 66.7 / 83.3 ms | 61.3 | 4.7 ms | 1133.5 ms | 15.4 MiB |
| Decodify 1-1 | Canvas, desktop | 16.7 / 16.7 ms | 60.0–60.7 | 29.2–43.0 ms | 780.6–956.6 ms | 9.5 MiB |
| Decodify 1-1 | Canvas, mobile-emulated | 16.7 / 16.7–16.8 ms | 60.0–60.7 | 20.5–40.2 ms | 745.1–756.9 ms | 9.5–10.1 MiB |
| Khadok 1 | WebGL, desktop | 100.0 / 100.1 ms | 60.1 | 10.7 ms | 1388.5 ms | 24.8 MiB |
| Khadok 1 | WebGL, mobile-emulated | 66.6 / 66.7 ms | 60.9 | 12.3 ms | 1099.5 ms | 26.3 MiB |
| Khadok 1 | Canvas, desktop | 16.7 / 16.7–16.8 ms | 60.0–60.7 | 42.8–42.9 ms | 732.3–951.9 ms | 18.4–19.6 MiB |
| Khadok 1 | Canvas, mobile-emulated | 16.7 / 16.7–16.8 ms | 60.0–60.7 | 21.4–29.6 ms | 735.5–756.2 ms | 18.4 MiB |

Khadok's profiled scene used 26 cached textures, two parallax tile sprites, 365 images (mostly tiles), 22 rectangles, three text objects, two graphics objects, and two sprites. One gameplay camera rendered the world, with the interface in HTML. Canvas kept the original campaign's frame pacing on this host. Software WebGL remained slow at presentation even while the fixed simulation advanced close to 60 times per second. Physical mobile, hardware-WebGL and final-art load measurements remain pending.

### Resumed checkout verification

The implementation resides in `F:\Memo game\Decodify_Starter` on `feature/khadok`. The sibling `Decodify_Starter-main` is an extracted copy without a Git directory or `src/khadok/`. Tracked files modified by recovery were compared with the extracted copies. Temporary verification scripts and screenshots in the sibling folder explained the terminal paths. No source was copied between the two trees. On resumption C: had roughly 36 MB available and F: had 82.86 GB. The test processes retained the F: cache and temporary profiles.

Two resumed full browser runs reported 38/39 due to the 1-4 moving-platform handoff. The first trace showed about 1,068 ms between browser key commands intended to hold Right for 450 ms. The exact-duration rerun separately reproduced a stall at x = 1976, where the player's right collision edge meets the ledge. The platform previously only touched the ledge at the endpoint. The level data now gives it 8 px of overlap while keeping its speed, starting point and vertical path. The test retains live rider-carry assertions and stages the step-off at the outbound phase with 450 ms of simulated input and both original landing assertions.

Final verification after the endpoint fix passed `npm.cmd run check` with five valid levels, zero warnings from the validator, TypeScript, 80/80 unit tests and a successful production build. With test temp paths and npm cache on F:, `DECODIFY_E2E_CANVAS=1` and `npm.cmd run test:e2e -- --reporter=line` passed 39/39 in 4.5 minutes. With `DECODIFY_E2E_CANVAS=0`, the same command with `--grep 'H shows|12 Hz|boots, starts'` passed 3/3 in 1.5 minutes. The rebuilt production scan again found zero name or hash matches against all 32 private media files. Gate 0 remains cleared for the local supported baseline.

See [Chapter 1 report](CHAPTER_01_REPORT.md) for presentation review, screenshots, launch instructions, limitations and final test results.

## Gate 0 recheck in the configured checkout

17 December 2026. Verified `F:\Memo game\Decodify_Starter` on `feature/khadok` at `1e06c42`. The initial working tree contained the expected Khadok documentation and root ignore rule. The index contained no conflicts. Git required a checkout-specific `-c safe.directory='F:/Memo game/Decodify_Starter'` for read commands under the sandbox account. No global Git configuration was changed.

The current start guide, all Khadok specifications, and all private reference files were accessible. Compared 53 files under `docs/khadok/` and `.khadok-references/` against the reviewed package by SHA-256. They matched, including all ten briefs and the locally inspected photographs, panels, frames and source clip. The earlier review and architecture findings are retained below.

| Gate 0 check | Result in the configured checkout |
|---|---|
| `git check-ignore -v -- .khadok-references/originals/characters/mimo_collage.webp` | Root `.gitignore` protects the directory. |
| `git ls-files -- .khadok-references/ reference_contact_sheet.jpg` | Empty output. The second contact-sheet copy from the extracted folder is absent in this checkout. |
| `npm.cmd run check` | Passed in the host environment. Four levels validated with zero warnings, typecheck passed, all 76 unit tests passed, and Vite built successfully. The standalone sandboxed validator had failed on Windows user information lookup. |
| `npm.cmd run test:e2e` | Exit 1. Default headless Chromium finished 20 passed and 15 failed in 12.2 minutes before campaign edits. Both smoke tests passed. Failures covered Signal Guide timing, movement and jumps, springs, moving platforms, pause/reset and progression. |
| `npm.cmd run test:e2e -- --config 'F:/Memo game/Decodify_Starter-main/.khadok-baseline-canvas.cjs' --reporter=line` | Exit 1. The same 35 assertions in Chromium with `--disable-webgl` finished 29 passed and 6 failed in 3.3 minutes. This diagnostic used a temporary config with the original timeouts and one worker, served the preview on port 4318, and left the project test files intact. Its traces are under `test-results/canvas-baseline/`. |
| Production privacy | Listed the build output and scanned it for private reference directory and file names. The only media files were the existing demo PNGs. The Vite output reported 341.16 kB gzipped for the main JS chunk and 1.25 kB for the entry JS. |
| Dev-server privacy | The running dev server initially returned HTTP 200 for the contact sheet. Added Vite file-serving denials for private references and the standalone contact sheet while retaining the default deny entries. After the server restarted, the game returned 200 and both the contact sheet and an original reference image returned 403. The probes recorded status only. |

The Canvas retry passed jump, spring, moving-platform, pause/reset and progression checks. Four Guide checks and one relay feedback check saw the scheduled opening tip in place of the result of H or E. Those tests send input close to the HUD's 400 ms opening tip. The flat-ground check ended at x = 289.82 px against a threshold above 300 px, compared with x = 146.83 px in the default run. The cause of the remaining flat-ground shortfall is unverified.

The host name and scope remain Decodify, with local development limited to the organizer-documented hackathon use. Separate redistribution rights remain unverified. [Forkship starter rules](https://github.com/Forkship/Decodify_Starter#keep-the-name)

The browser failures block the campaign and Level 1 gate. The only code change is the dev-server privacy rule.

### Gameplay baseline measurements

Ran `node 'F:/Memo game/Decodify_Starter-main/.khadok-baseline-profile.cjs'` as a temporary Playwright driver against `http://localhost:5173/`. It entered level 1-1 through the normal menus in a fresh context, held Right for 450 ms, then held Right and Jump together for 320 ms. It collected 90 `requestAnimationFrame` intervals per run, two runs per profile. Input delay is measured from the browser's Right key event to the first frame that observes the player's x position change. Heap is Chromium's page JavaScript heap estimate. Mobile uses Playwright Pixel 7 emulation on the same machine.

| Renderer and profile | Median frame interval | p95 frame interval | Right-to-movement | Navigation-to-title | JS heap |
|---|---:|---:|---:|---:|---:|
| WebGL, 1280 × 720 desktop | 83.3 ms | 100 ms | 82.2–86.2 ms | 2.05–2.63 s | 33.47–37.77 MiB |
| WebGL, mobile emulation | 66.7 ms | 83.3–83.4 ms | 69.2–75.2 ms | 2.09–2.35 s | 33.47–35.57 MiB |
| Canvas, 1280 × 720 desktop | 16.7 ms | 16.7 ms | 25.9–26.9 ms | 1.67–1.89 s | 29.75 MiB |
| Canvas, mobile emulation | 16.7 ms | 16.7–16.8 ms | 26.3–27.1 ms | 1.64–1.74 s | 31.57 MiB |

These figures characterize the local headless environment. Device and preview-build performance remain unmeasured. The difference between local renderers is consistent with the timing sensitivity seen in the browser suite.

## Earlier audit of the extracted folder


17 December 2026. Audited `F:\Memo game\Decodify_Starter-main` with Node 24.22.0 and npm 11.19.1.

## Gate 0 result

**Blocked before campaign implementation.** The project folder and its ancestors have no `.git` metadata. Git could not establish a branch, inspect existing edits or conflicts, verify tracked references, or create `feature/khadok` from the existing history. The required npm baseline is also blocked by missing dependencies. The starter documentation establishes hackathon use. Permission for reuse outside that scope remains unverified.

Changes from this audit are limited to this report and two root `.gitignore` rules. The rules cover the private reference directory and a separate contact sheet present at the root. Game source, levels, package files and existing reference files were left in place. No dependencies were installed, and no branch, commit, push or deployment was made.

## Specifications and references

Read `KHADOK_START_HERE.md`, the primary `START_CODEX_PROMPT.md`, every other Markdown file supplied under `docs/khadok/`, and scene briefs 01–10. Searched the project and ancestor directories for applicable `AGENTS.md` files. None were found.

Reviewed the supplied character and environment collages, the separated panels and the four night-road frames via the local contact sheet, and opened the Level 1 neighborhood panel at its supplied resolution. FFmpeg decoded 31 images under `.khadok-references/`. FFprobe reported a 478 × 850 H.264 video stream and a 6.225-second duration for the source clip. FFmpeg decoded that video stream successfully. All supplied Khadok files were accessible. Reference inspection stayed local.

For Level 1, the photos suggest an orange-tabby silhouette with a green collar for Mimo, gray-and-white markings for Local Cat, and a layered daylight street with leafy edges, concrete construction textures and small shop awnings. The street-level arrangement will need original fictional geometry. Approved cat turnarounds, animation atlases, NPC sprites, layered neighborhood art, UI assets and original audio are pending. An original stylized placeholder set and a fictional stand-in for Saiful are suitable for the slice after the gates pass.

## Existing game

| Area | Local source findings |
|---|---|
| Toolchain | `package.json` requires Node ≥22.12.0. `package-lock.json` resolves Phaser 3.90.0, TypeScript 5.9.3, Vite 8.4.1, tsx 4.23.15, Vitest 5.1.2 and Playwright 1.65.2. These are locked versions. Local dependencies are absent. |
| Scene flow | `src/main.ts` registers Boot → Preload → Title → Level Select → Game. Game runs HUD in parallel, opens Pause and transitions to Result. `GameScene` disposes the HUD, guide, signal system and tuning panel on shutdown. Boot generates fallback textures. Preload can load custom sprite sheets before animation registration. |
| Levels and entities | `src/levels/worlds.ts` orders `1-1` through `1-4` in Meadow Grid. `LevelDef` uses rectangular ASCII rows, a tile legend, a player spawn and optional objects in tile units. `LevelManager` separates visual tiles from merged static collision runs, supports one-way surfaces, and invokes the string-keyed factories in `src/content/index.ts` through `src/core/Registry.ts`. Factories cover the goal, coins, walker, moving platform, keeper, relay and bridge. `validateLevel` checks structure, spawn, goal and relay/bridge channels. The CLI checks duplicate level IDs. Factory registration is a separate runtime seam. |
| Movement | `src/config/physics.ts` defaults to gravity 1,900 px/s², terminal fall speed 900 px/s, ground acceleration 2,400 px/s², ground deceleration 3,000 px/s², air acceleration 1,700 px/s² and top run speed 265 px/s. The jump starts at 650 px/s upward, with a 0.45 early-release multiplier, 110 ms coyote time and 130 ms jump buffering. `Player.ts` includes wall-axis correction and a spring launch at 1,000 px/s independent of the jump cut. Moving platform carrying and collider wiring live in `GameScene`. |
| Camera | The Phaser viewport is 960 × 540 with FIT scaling and rounded pixels. `GameScene` clamps to level bounds, uses 0.14 follow lerp per axis and a 150 × 90 px dead zone, and eases a 70 px facing look-ahead at `delta * 0.004` capped at 1. Its normal entry fade lasts 220 ms. The 60 FPS configuration is a target, with runtime performance pending. |
| Input and accessibility | Shared `InputManager` supports A/D or arrows for movement and Space/W/Z/Up for variable-height jump. Touch uses the same movement and jump intents and has a HUD pause control on coarse-pointer devices. E operates relays, H requests a hint, Esc/P pauses, R restarts, and backtick opens tuning. M mutes and V reduces effects. Settings honor the OS reduced-motion preference on first use and suppress shake, flash and particle bursts. The existing menus and HUD are canvas-based. Touch interact and hint are absent, and the keyboard capture needs focus-aware handling for accessible HTML overlays. |
| Persistence | `decodify.save.v1` stores versioned unlocks and per-level best scores, initially unlocking `1-1`. `decodify.settings.v1` stores mute and reduced effects. `decodify.tuning.v1` stores overrides. `GameState` is a shared in-memory run singleton. The original campaign uses three lives and restarts to the level start on a surviving death. |
| Offline hints | `GuideSystem` presents authored hints immediately in relay levels `1-3` and `1-4`. The optional `/api/hint` request can select a valid authored strategy ID in the background. Throttling and scene/state checks limit requests and discard stale replies. The authored hint works without a provider. |
| Build and deployment | `npm run build` runs TypeScript checking then Vite. The Vite config uses a relative base and the standard `public/` directory. `npm run test:e2e` configures one Chromium worker against a freshly built preview at `localhost:4317`. Vercel config sets a 10-second limit for `api/hint.ts`. There is no `dist/` in this workspace. |

## Baseline commands and results

| Command | Observed result |
|---|---|
| `git rev-parse --show-toplevel` and `git status --short --branch` | Fatal, this folder is outside a Git checkout. |
| `git check-ignore -v -- .khadok-references/originals/characters/mimo_collage.webp reference_contact_sheet.jpg` | Fatal, this folder is outside a Git checkout. The root rules were added by inspection. |
| `git ls-files -- .khadok-references/ reference_contact_sheet.jpg` | Fatal, this folder is outside a Git checkout. Tracking could not be verified. |
| `npm.cmd run validate` | Exit 1, `tsx` unavailable. |
| `npm.cmd run typecheck` | Exit 1, `tsc` unavailable. |
| `npm.cmd test` | Exit 1, `vitest` unavailable. |
| `npm.cmd run build` | Exit 1, `tsc` unavailable before Vite. |
| `npm.cmd run test:e2e` | Exit 1, `playwright` unavailable before browser startup. |
| `npm.cmd run check` | Exit 1, `tsx` unavailable before the submission checks. |
| Direct execution of the project validator via Node, below | Exit 0. All four level files passed with zero warnings. |

The fallback ran the existing validator source without installing packages or writing generated files. The resolve hook supplies the `.ts` extension normally resolved by `tsx`.

```powershell
@'
import { registerHooks } from 'node:module';
registerHooks({
  resolve(specifier, context, next) {
    return next(/^\.{1,2}\//.test(specifier) && !/\.\w+$/.test(specifier) ? specifier + '.ts' : specifier, context);
  }
});
await import('./scripts/validate-levels.ts');
'@ | node --input-type=module -
```

The repository includes tests for physics seams, wall jumps, spring reach, variable jumps, moving platforms, progression, reset and pause, authored hint fallback, audio failure, reduced effects and HUD bounds. Their results are pending on this copy. No local browser run, playthrough, preview or desktop/mobile performance data was obtained. Frame-time median and p95, input latency, loading time and memory remain unmeasured. Production scanning is also pending. Static inspection found no private assets in `public/` and no private-reference links in the client, server or build configuration.

## License and implementation handoff

The local README credits Forkship for the original scaffold and starter levels and documents use under the hackathon rules. Forkship's public rules allow entrants to change the story, hero, mechanics and art while keeping the Decodify submission identity in the host title, HTML title, README and package name. No standalone starter license was found. Khadok fits as a named campaign inside the existing host. The rules reviewed establish the hackathon scope, and separate redistribution permission remains unverified. [Forkship starter rules](https://github.com/Forkship/Decodify_Starter#keep-the-name) · [Decodify credits and licenses](https://github.com/iamomor/Decodify_Starter#credits-and-licenses)

Gate 0 needs the original Git checkout, verified privacy exclusions, authorized installation of the lockfile dependencies, an available Playwright Chromium browser, passing baseline checks, and confirmation that the intended use falls within the starter permissions. Once the gate passes, add the campaign behind a separate entry point and keep its registry and versioned progress outside legacy `allLevels()`/`nextLevel()` and `decodify.save.v1`. Reuse `LevelManager`, the entity factories, `Player`, and the game scene's collider and camera paths. Keep Khadok’s hint and puzzle state local. Test legacy progression and storage isolation before wiring Level 1. Compare desktop and mobile frame time and input latency under the same scripted gameplay and viewport before and after implementation.

## Chapter 1 definitive-edition verification

The latest work is in the genuine `feature/khadok` checkout. The sibling extracted folder holds temporary execution helpers only. The new default HTML title menu runs over the existing Phaser title scene, with an explicit legacy campaign entry and `?campaign=decodify` route. The HTML browser title and Forkship attribution retain Decodify. Chapter geometry and fixed-step simulation are shared with the existing loader and controller. The two intentional gaps are now visually traced as drains. Persisted checkpoints use `khadok.street-checkpoint.v1`, separate from chapter completion and legacy progress.

See [visual QA](CHAPTER_01_VISUAL_QA.md), [reference inventory](REFERENCE_INVENTORY.md), and [release checklist](RELEASE_CHECKLIST.md). No local 3D DCC was available at the inspected locations. This iteration produced original raster concept art, optimized plate exports and an eight-frame Canvas atlas. Graphics, detailed animation and audio remain subject to the release criteria.

### Definitive-edition results

| Check | Result |
|---|---|
| `npm.cmd run check` | Five level maps, zero validation warnings, TypeScript, 80 unit tests, and production build passed |
| Production Chromium, Canvas | 39/39 passed in 5.5 minutes, including all 35 original tests, the 12 Hz movement regression, campaign entry and both Chapter 1 scenarios. |
| Production Chromium, automatic renderer | 3/3 passed in 46.4 seconds for keyboard campaign entry, 12 Hz movement and legacy boot. Playwright reported all three passes. The temporary preview wrapper needed manual termination after reporting. |
| Timed route, checkpoint and Echo Meow | Passed with the real menu and keyboard controls. The player completed Saiful's timed challenge in three taps, resumed after a page reload, cleared the chapter, used Q to trigger Echo Meow on replay and verified the unlock after another reload. The separate offline test exercises the untimed route. |
| Privacy | Git ignored the reference directory and tracked zero entries. None of the 33 private files matched any of the 12 production files by name or SHA-256. The development server returned HTTP 200 for the game and 403 for the contact sheet and a source video. |

The original campaign checks cover boot, movement, level unlocks, life carry, game over, retry, Guide fallback, pause, HUD feedback and repeated scene teardown. The Khadok check uses a separate progress key and a checkpoint key, and compares the original save byte for byte. The supported renderer remains Canvas on this host. Phaser AUTO remains available, with software WebGL performance documented in the [Chapter 1 report](CHAPTER_01_REPORT.md).

In the first Definitive Edition regression attempt, variable test dispatch delay moved Mimo beyond Saiful before the interaction key arrived. The route fixture now releases Right as soon as the scripted position is reached. The relay fixture now waits for the active HUD and required messages. The repeated lifecycle scenario has a 90-second total budget on this host, with its original state and listener assertions. No production speed, jump or collision parameters changed for these recoveries.

The implementation resides in the Git checkout at `F:/Memo game/Decodify_Starter` on `feature/khadok`. The sibling `Decodify_Starter-main` had no Git metadata or Chapter 1 scene/report, and was used for verification helpers. At the start of the rerun C: had 226,455,552 bytes and F: had 83,064,860,672 bytes available. Temporary npm files and Playwright profiles used F:. The test preview used a separate local port to prevent conflicts. No repository data was pushed and no preview was deployed.

Gate 0 remains cleared for local development under the documented hackathon scope. Final art, device validation and standalone redistribution approval remain open. See the [release checklist](RELEASE_CHECKLIST.md).
