# Chapters 1 and 2 recovery — 28 December 2026

## Recovered scope and preservation

Work remains local in `F:/Memo game/Decodify_Starter`, branch `feature/khadok`, HEAD `1e06c42a69cc6361f82a153748e02f58a958d3a3`. The 15 previously modified tracked files and the surviving untracked campaign, assets, documentation and tests were preserved. No staging, commit, reset, clean, push or deployment was performed. Chapter 3 was not started.

Before edits, archived the working files to `F:/Khadok-Recovery/2026-12-28/working-tree-before-recovery.tar` (54,016,512 bytes), including untracked source, assets, tests, ignored private references and `Test-Path`. Git metadata, dependencies and generated build/browser output were excluded. `tracked-before-recovery.patch` beside the archive holds the binary tracked diff. Keep this backup private because it contains reference material.

Compared all 46 existing files under `src/khadok/art/`, `src/entities/Player.ts` and `src/config/physics.ts` to extracted copies from the archive: **48/48 SHA-256 matches**. Existing Bangla/English resource files, character presentation, Chapter 1 route geometry and score were not edited. Recovery did not change any of the 15 already modified tracked files.

A full archive comparison also found **305/305 original files still present**. Only 13 existing files differ: eight Markdown reports/bibles/checklists, the lobby scene and campaign progress module, and three Khadok test files. New checkpoint/test/profile/evidence files are additive.

`Test-Path` is an empty regular file, zero bytes, created and last modified at 12:43:35 local time on 28 December. Its name matches a PowerShell command; source, tests and scripts contain no references to it. This is consistent with an accidental terminal/redirection artifact, but its exact originating command cannot be recovered from an empty file. It remains untouched and backed up.

## Exact implementation status

| Area | Current behavior | Remaining work |
|---|---|---|
| Chapter 1 | Opening, movement tutorial, optional Local Cat/fish, Saiful conversation, difficulty-based visual/timed or untimed rhythm, shutter, Echo Meow gate, brass yard, handcart, high/low bells, checkpoints, courtyard ending and Chapter 2 entry | Owner acceptance; final art/animation, pacing, physical-device, native Bangla, listening and assistive-technology review |
| Chapter 2 | Reception paperwork, Echo Meow grille, labeled cloth/tea/books sorting, wrong-shelf feedback preserving the parcel, parcel swapping, inspector, stamp, chapter completion/Pounce flag | A short first playable; branching paths, richer encounters and first-play pacing remain incomplete. No active Pounce movement is implemented |
| Chapters 3–10 | Existing campaign metadata and design briefs only | Chapter 3 requires explicit owner approval of recovered Chapters 1 and 2 |
| Audio | Surviving original synthesized music, ambience, rhythm and effects with independent music/ambience/effects controls | The latest implementation intentionally has captioned dialogue without the older synthesized speech/replay button. Recorded voices and final audio review remain open |
| Architecture | Shared Phaser loader/controller, separate versioned Khadok progress and checkpoints, independent original Decodify saves | Broader campaign systems remain roadmap work |

Historical documentation described several different sprite/audio iterations and older 39-test/80-unit totals. Current summaries now take precedence while retaining those historical notes. Removed only stray standalone `"Five` / `"All` fragments from six Markdown documents; dialogue text was preserved.

## Recovery fixes

- `LobbyScene.ts`: pause now uses the paused audio state, toggles with P/Esc, and offers the same three mix sliders, mute and reduced-motion settings as Chapter 1. R explicitly restarts the lobby puzzle during play.
- `lobbyState.ts`: validated `khadok.lobby-checkpoint.v1` stores paperwork, grille state, sorted parcel IDs and the held parcel. Reloading/re-entering Chapter 2 restores that state at authored safe anchors. No exact player coordinates or animation state are trusted from storage. Wrong shelves preserve the held item; swapping returns the previous parcel to its pickup point. Restart clears puzzle state; completion clears the checkpoint and retains campaign rewards. Malformed, inconsistent and unavailable storage are handled without blocking play.
- `progress.ts`: saving Chapter 2 completion merges newer Chapter 1 fish/story progress from storage rather than overwriting another tab's improvements.
- Added checkpoint/storage and cross-tab reward tests, plus browser coverage for pause audio/freeze, mix controls, parcel swapping, held-item reload, mobile Bangla interaction/reset and a timed Bangla rhythm mastery run.
- `scripts/profile-khadok.mjs`: repeatable local production profiling for legacy and both chapters, Canvas/AUTO, desktop/Pixel 7, with two 90-frame samples per configuration. It blocks external HTTP origins and saves its measurements/screenshots locally.

## Verification

Node 24.22.0 and npm were installed at `E:/` but missing from PATH. Copied the existing runtime/npm files into `F:/Khadok-Recovery` for process-local use; no dependencies were installed and package/lock files were not changed. Temporary files and npm cache use F:.

| Check | Observed result |
|---|---|
| Recovered baseline `npm.cmd run check` | Passed: six maps, zero map warnings, TypeScript, 82 unit tests and production build |
| Initial full Canvas browser suite | 42/42 passed in 3.1 minutes |
| Expanded `npm.cmd run check` | Passed: six maps, zero map warnings, TypeScript, 95 unit tests and production build |
| Final full Canvas browser suite | **44/44 passed in 3.3 minutes**, including the corrected new fixtures |
| Automatic-renderer spot checks | **4/4 passed in 28.0 seconds**: Guide fallback, keyboard Khadok entry, 12 Hz movement equivalence and original boot/movement |
| Repeated performance/layout measurements | Completed 24 samples across 12 configurations; all observed movement, zero page errors or external HTTP requests; [raw results](recovery-qa/performance.json) |

The first expanded browser run found two newly added fixture errors: mobile hides the E key label, so its accessible prompt name excludes E; the timed checkpoint fixture also needed to wait for the active grounded player after asynchronous chapter loading. Both were corrected without changing gameplay assertions.

Reviewed the fresh [Bangla timed encounter](recovery-qa/chapter-one-timed-bangla.png), [resumed lobby with held parcel](recovery-qa/lobby-resumed-desktop.png) and [mobile Bangla paperwork](recovery-qa/lobby-mobile-bangla.png). Caption text remains legible and the mobile paperwork card fits without horizontal overflow. The timed encounter uses an authored pre-encounter checkpoint fixture; the separate full Chapter 1 test traverses the complete street through native controls.

Reproduce from the checkout in PowerShell:

```powershell
$env:Path = 'F:\Khadok-Recovery;' + $env:Path
$env:TEMP = 'F:\Khadok-Recovery\temp'
$env:TMP = $env:TEMP
$env:npm_config_cache = 'F:\Khadok-Recovery\npm-cache'
npm.cmd run check
$env:DECODIFY_E2E_CANVAS = '1'
npm.cmd run test:e2e
Remove-Item Env:DECODIFY_E2E_CANVAS
npm.cmd run test:e2e -- --grep 'the keyboard opens|H shows the authored|rendering at 12 Hz|boots, starts'
```

For profiling, start `npm.cmd run preview -- --port 4318 --strictPort` in one terminal, then run `node scripts/profile-khadok.mjs` in another using the same process PATH.

## Fresh production performance and layout

Profiled separately from the test suite at `http://localhost:4318`, entering each campaign through its native menus. Desktop is 1440 × 810; mobile is Pixel 7 emulation. Each configuration has two 90-interval `requestAnimationFrame` samples on settled ground. Input measures an in-page keydown dispatch to JavaScript observing player movement, not physical input or display latency. Title navigation times and Chromium's approximate heap estimates are in the raw JSON; there is one local navigation per configuration, not a cold-cache loading benchmark.

| Campaign | Renderer / viewport | Median / p95 frame interval (ms), across two trials | Physics steps/s | JS input observation (ms) |
|---|---|---:|---:|---:|
| Original 1-1 | Canvas / desktop | 16.7 / 16.7 | 60.0–60.7 | 31.0–34.7 |
| Chapter 1 | Canvas / desktop | 16.7 / 16.7–16.8 | 60.6–60.7 | 32.2–33.6 |
| Chapter 2 | Canvas / desktop | 16.7 / 16.8 | 60.7 | 32.8–33.4 |
| Original 1-1 | Canvas / mobile | 16.7 / 16.7–16.8 | 60.0–60.7 | 33.7–36.1 |
| Chapter 1 | Canvas / mobile | 16.7 / 16.7 | 60.0–60.7 | 32.9–33.4 |
| Chapter 2 | Canvas / mobile | 16.7 / 16.7–16.8 | 60.7 | 32.4–32.9 |
| Original 1-1 | AUTO / desktop | 50.0 / 50.1–66.6 | 60.4–60.7 | 46.1–49.5 |
| Chapter 1 | AUTO / desktop | 50.0 / 50.1 | 60.5–60.8 | 41.0–45.4 |
| Chapter 2 | AUTO / desktop | 50.0 / 66.7 | 60.6 | 49.7–57.8 |
| Original 1-1 | AUTO / mobile | 33.4–50.0 / 50.1–66.7 | 58.8–60.6 | 38.2–43.8 |
| Chapter 1 | AUTO / mobile | 33.3 / 50.0 | 60.0–60.7 | 33.3–59.1 |
| Chapter 2 | AUTO / mobile | 50.0 / 50.1 | 59.3–60.7 | 47.5–48.8 |

Canvas remains the recommended local renderer: both chapters match the current original-campaign frame-pacing baseline and the historical approximately 16.7 ms Canvas result. AUTO selected ANGLE Vulkan **SwiftShader software rendering**, not the hardware GPU. Its 20–30 FPS presentation is still below the rendering targets despite approximately 60 Hz simulation. No new hardware-WebGL claim is made. The baseline source and controller were preserved; these current scene comparisons do not establish a controlled before/after device benchmark.

All 24 samples have zero horizontal overflow. Both Khadok chapters have zero canvas-center offset on both viewports. The unchanged original-campaign mobile layout has a 151.5 CSS-pixel downward canvas-center offset; this pre-existing legacy-layout limitation was recorded without changing its layout in this recovery.

Additional captures: [Chapter 1 desktop](recovery-qa/chapter-one-desktop.png), [Chapter 1 mobile](recovery-qa/chapter-one-mobile.png), [Chapter 2 desktop](recovery-qa/chapter-two-desktop.png), [Chapter 2 mobile](recovery-qa/chapter-two-mobile.png).

The verified production preview is available locally at [http://localhost:4318/?renderer=canvas](http://localhost:4318/?renderer=canvas). Its browser storage is independent of other localhost ports: clear Chapter 1 there to unlock Chapter 2 normally. Profiling fixtures used isolated browser contexts and did not change the owner's browser saves.

## Privacy and build

Git confirms the private reference directory is ignored and has no tracked entries. Compared 66 local reference files across the checkout and sibling reference directory against all 36 production files: zero raw filename or SHA-256 matches. Production text contains no `.khadok-references`, contact-sheet, original collage or source-video paths. The output totals 2,562,640 bytes (uncompressed, all files), below the provisional 8 MB initial compressed-load ceiling. This is a raw-file exclusion check; intentional derived cat portraits and material crops remain as supplied by the surviving implementation.

Live development-server checks at `http://localhost:5188` returned HTTP 200 for `/` and HTTP 403 for the reference contact sheet, the original night-road video and an absolute `/@fs/` request into the sibling private reference folder. The final build keeps the existing Vite warnings about the extensionless config import and the large Phaser/main chunk. Neither prevents a successful build.

## Acceptance limits

Automated browser tests and emulated touch profiles do not establish physical-device ergonomics, hardware GPU performance, audible mix quality, native-language editorial quality or screen-reader usability. Final likeness/art acceptance, any 3D rig requirement and standalone redistribution rights remain open. The current work is a recovered local playable implementation for owner review, not a release approval.
