# Chapter 2 definitive edition — 28 December 2026

## Local review build

**[Play normal production](http://localhost:4318/?renderer=canvas)**. **[Open development-only Chapter 2 preview](http://localhost:5210/?renderer=canvas&khadok-preview=chapter-two)**. Work remains unstaged/uncommitted on feature/khadok, at unchanged HEAD 1e06c42a69cc6361f82a153748e02f58a958d3a3. No reset, clean, commit, push, deployment or main change occurred. Chapter 3 has not been implemented. Earlier reports remain historical; this section supersedes their smaller sprites, crowded pause interface and title spelling.

## Launch investigation and correction

Chapter 2 was already in campaign.ts, its map was registered, LobbyScene was dynamically imported, Chapter 1 had a direct completion transition, and Pounce was already a functional fixed-step ability. There was no missing scene to reconstruct. The existing launch guard requires chapterOneCleared in **the current origin's** khadok.progress.v1. A fresh localhost port/profile therefore shows a locked Chapter 2, even when it was cleared elsewhere. localhost and 127.0.0.1 also have separate storage. The earlier reports explicitly described that port separation; the old menu did not explain it well. The owner's exact browser save/port was not inspected or altered, so no claim is made that one specific origin caused the reported instance.

Two additional code weaknesses were reproducible: a validated lobby checkpoint could survive without a valid completion summary, yet the summary-only launch guard would reject it; the singleton summary was not refreshed when returning to menus after another tab completed a chapter. The menu and launch path now refresh earned progress. A conservative repair recovers Chapter 1 from a validated existing lobby checkpoint or an explicit Chapter 2 completion, and Pounce from validated practice/completion. It keeps fish/story data and unknown summary extensions during repair, keeps the lobby checkpoint, and refuses to overwrite unknown future versions. Fish counts or malformed checkpoints do not unlock anything. Storage failures retain earned rewards in the current session. This is repair of known v1 data, not a speculative migration of arbitrary old schemas.

The chapter selection screen now explains the unlock and same-origin requirement. Bangla title is **দারোয়ান মামার রাজত্ব**. Three normal browser paths pass: Chapter 1 completion → পরবর্তী অধ্যায়; অধ্যায় নির্বাচন → দ্বিতীয় অধ্যায় খেলো; and যেখানে থেমেছিলে with a lobby checkpoint. The native Chapter 1 playthrough proves the first path; focused tests prove selection, Continue, repaired saves and reload. Normal progression requires no console commands.

## Exact local opening instructions

At http://localhost:4318/?renderer=canvas, finish Chapter 1 and choose পরবর্তী অধ্যায়, or use অধ্যায় নির্বাচন after earning Echo Meow. Continue restores the existing lobby checkpoint; with the first chapter complete and no active street replay it opens Chapter 2. Keep the same browser profile and port used to earn progress. No owner localStorage was cleared or copied.

For immediate inspection without changing campaign saves, open http://localhost:5210/?renderer=canvas&khadok-preview=chapter-two. Vite DEV provides a clearly labeled preview button and an in-memory prerequisite/checkpoint store. Reload starts fresh preview state. The normal preferences still apply. The browser audit confirms owner campaign and lobby checkpoint are unchanged after actual preview puzzle play; the normal production query cannot bypass unlocks. Production JS excludes the preview query branch. The existing local development server stays local. [Full instructions and commands](CHAPTER_02_LOCAL_PREVIEW.md) · [development audit](chapter-two-edition-qa/development-preview.json).

## Chapter production and route

The chapter follows a short skippable portrait-led arrival, exploration, Darwan Mama's two-part paperwork joke, practical Echo Meow grille opening, parcel matching/handling, Ifti's three-stamp inspection, saved Pounce reward, unlimited safe practice and ending. Existing useful puzzles and response rules are retained; no shared controller was rebuilt.

- Darwan Mama keeps his fictional olive-shirt/grey-moustache identity, ledger gestures and brief Bangladeshi dialogue. Ifti retains the authorized curly-hair, glasses and checked-shirt identity, matched portraits, explanation and approval poses. Ambient lines use the existing proximity hysteresis, expiry and system-feedback priority and dismiss on departure. Essential challenge captions remain readable when optional ambient captions are disabled.
- Cloth teaches label/shelf matching. Tea adds upright-cup handling; books add stable-stack choice. Wrong shelves and answers keep mission items and completed work. Each parcel now has a visible ◆/●/✦ symbol in addition to its name/color, so matching never depends exclusively on color or sound. Correct handling, form and inspection stages persist through reload.
- Optional overhead shelves add three rising, one-way landing surfaces. Native jumping reaches two bonus chimes; the final elevated chime responds to Echo Meow. The three-bit bonus state survives checkpoint reload. Main-route completion does not depend on these collectibles and has no new mandatory jumps. The combined route is fictional and independent of real access arrangements.
- Relaxed mode or assistance extends interaction reach from 56 to 72px. Normal keeps the visible inspection legend. Hard mode offers recall first and a working Show ledger option; assistance keeps the legend available. All mandatory puzzles remain untimed. Difficulty does not reduce movement responsiveness or add waiting.
- Pounce remains the tested 500px/s, 180ms directional burst with 950ms recovery, fixed physics ticks, wall/opposite-input cancellation and no restored active dash. Shift/X and one-tap mobile activation, caption, recovery meter, rush audio and optional paw particles work. Completion/unlock is saved **before** practice. Three numbered soft-runner rings, repeat practice and finish-without-practice remain available. Chapter 3 is explicitly upcoming; the ending exposes replay/practice/menu, with no dummy next action.

## Graphics and interface continuity

Mimo now uses the exact approved Chapter 1 384×240 ten-pose atlas, scale 0.20, shared catPose and unchanged player controller. Darwan Mama and Ifti have new 320×640 body frames exported from their larger preserved masters at source scale about 0.907, without upscaling. Each sheet is 960×640. Their matched 256px portraits remain appropriate at the displayed size. Actor layer opacity remains 1; discrete gestures and distance/state-driven cat poses stay downstream of collision. These are 2D drawn atlases, not full 3D rigs or continuous facial animation. No new real-person voice was produced.

The new 2172×724 lobby master uses the supplied brown marble/corridor material references: veined stone, green plaster, patterned floor, reflective doors, green window metalwork, plants, wood furniture and warm light. Geometry is invented and excludes private labels/access details. The environment renders at the established 1620×540 world display size with bounded parallax; camera panning uses displayWidth rather than native source width. Original repeated visible floor tiles are hidden while their separate collision bodies remain unchanged. A painted floor, independent contact shadows, raised shelf props, restrained light and optional motes create depth without changing the base movement or map. A source-width/display-width edge exposure found during review was corrected before final captures.

Chapter 2 now passes minimal=true to the existing HUD, showing objective, bonus count, pause, earned Pounce and relevant Echo/Talk controls. Desktop touch controls remain hidden; mobile keeps its native movement buttons. The four primary pause choices are Resume, Restart checkpoint, Settings and Main menu. Restart checkpoint preserves completed puzzle stages; the explicit full puzzle reset remains in settings. Pounce remapping, practice finish and hint move into the sectioned settings. The same audio/accessibility/language system and scroll container with visible back navigation are reused. Live language changes update HUD, world signs, movement-control labels and recovery accessibility text while the game stays paused. Existing credits and Chapter 1 cover remain untouched.

[Art provenance/export contract](asset-sources/CHAPTER_TWO_EDITION_PROVENANCE.md) · [asset dimensions and live renderer](chapter-two-edition-qa/asset-audit.json).

## Verification and Chapter 1 protection

Production check passes both map validations with zero warnings, TypeScript, **111 unit tests**, identity/secret checks and the ordinary production build. Full Canvas browser run: **59/59 (4.4m)**. Final focused checks: **5/5 (19.3s)**. AUTO compatibility: **8/8 (56.7s)**. See [exact verification notes](chapter-two-edition-qa/verification.json) for scope and earlier failed attempts.

The pre-pass archive is F:/Khadok-Recovery/chapter-two-edition-before-20261228-204000/working-tree.tar (227987968 bytes). All **540** baseline files remain present. All **74** existing runtime art files are byte-identical; new files are siblings. Fourteen frozen files, including Chapter 1 scene/rhythm/street/foundation/cast exports, both maps, fixed-step controller, Pounce, physics tuning and StreetAudio, match the archive. Only the intended shared menu/progress/overlay contracts changed. [Preservation audit](chapter-two-edition-qa/preservation.json).

Chapter 1's full native route, timed Bangla rhythm, demonstration/retry/pause, proximity dismissal, independent audio controls, saved completion and direct Chapter 2 transition remain covered. The previous full run exposed a synthetic quick pause press in the rhythm test; paced native input and an explicit Paused assertion retain the timing/progress assertions. No production rhythm clock or challenge acceptance window was relaxed. Final phone inspection also caught new Bangla strings damaged by a shell encoding conversion. They were corrected directly in UTF-8; a unit check now rejects question-mark/replacement corruption and mismatched interpolation, with browser assertions for the exact chapter title and bonus count. The report uses recaptured corrected screens.

Privacy audit: 0 private reference files tracked, 0 raw-reference hashes shipped, no fixture entry markers, and no WebP EXIF/XMP. Normal build has 47 files totaling 4,929,181 bytes. The complete local changed/untracked inventory is recorded. Test-Path remains the preserved zero-byte probable PowerShell terminal artifact. [Production audit](chapter-two-edition-qa/production-audit.json) · [file inventory](chapter-two-edition-qa/file-inventory.json).

## Actual performance

Two 90-frame trials per chapter/viewport/renderer on the normal production build, without a concurrent browser suite. The comparison uses the actual approved Chapter 1 refinement profile, not a guessed target. Values are milliseconds except simulation steps/sec; input is in-page key dispatch to observed movement, not physical device latency.

| Chapter | Viewport | Renderer | Median before → after | p95 before → after | Simulation after | Input after |
|---|---|---|---|---|---|---|
| 1 (regression control) | Desktop | canvas | 16.7–16.7 → 16.7–16.7 | 16.7–16.8 → 16.7–16.8 | 60.0–60.7 | 32.7–33.7 |
| 1 (regression control) | Desktop | auto | 66.6–66.6 → 66.6–66.6 | 66.7–66.7 → 66.7–66.7 | 60.8–60.8 | 57.0–58.0 |
| 1 (regression control) | Pixel 7 emulation | canvas | 16.7–16.7 → 16.7–16.7 | 16.7–16.8 → 16.7–16.7 | 60.0–60.0 | 31.6–34.7 |
| 1 (regression control) | Pixel 7 emulation | auto | 49.9–50.0 → 50.0–50.0 | 50.1–50.1 → 50.1–50.1 | 60.5–60.7 | 44.0–47.5 |
| 2 | Desktop | canvas | 16.7–16.7 → 16.7–16.7 | 16.7–16.7 → 16.7–16.8 | 60.7–60.7 | 32.3–34.3 |
| 2 | Desktop | auto | 83.3–83.3 → 66.7–66.7 | 83.4–100.0 → 83.4–83.4 | 60.6–60.8 | 68.6–86.7 |
| 2 | Pixel 7 emulation | canvas | 16.7–16.7 → 16.7–16.7 | 16.7–16.8 → 16.7–16.8 | 60.0–60.7 | 33.6–33.7 |
| 2 | Pixel 7 emulation | auto | 66.6–66.7 → 66.6–66.6 | 66.8–66.8 → 66.7–66.8 | 60.0–60.7 | 62.2–63.6 |

Chapter 2 launch-to-grounded readiness was 562.0–1590.0ms, including protocol/button/opening dismissal. Texture allocations and compressed sizes are recorded in the asset audit. The high-resolution cast and environment add memory; the same Mimo atlas is shared with Chapter 1 instead of duplicated. Canvas remains the recommended local renderer. AUTO uses SwiftShader software WebGL on this host and is not evidence of hardware GPU performance. An initial complete profile had more variable software-WebGL tails; it is retained as [first pass](chapter-two-edition-qa/performance-first-pass.json). The final 16-sample pass followed the walking-cue correction with no other browser job, before the final Unicode-only text correction. Frame timing, simulation, errors, external requests and viewport bounds are all recorded in [current measurements](chapter-two-edition-qa/performance.json); compare [approved baseline](chapter-one-refinement-qa/performance.json).

## Actual visual, motion and audio review

The normal production chapter was completed using native keyboard/button controls, seeding only Chapter 1's earned prerequisite in an isolated browser context. One Pounce activation frame was frozen for a still capture without changing its state; the separate full native route test supplies uninterrupted gameplay proof. The bonus-shelf path has a separate native jump/Echo test. Mobile inspection uses earned practice checkpoints, with actual movement/Pounce covered by the full mobile regression. Desktop 1440×900, Pixel 7 portrait and 839×412 landscape were inspected. Screens report zero horizontal overflow, visible buttons at least 44px tall, and a settings scroll boundary above the fixed footer. The separate Chapter 1 completion screenshots use a late checkpoint fixture; the full route test supplies gameplay proof. [Inspection record](chapter-two-edition-qa/inspection.json) · [before/after comparison](chapter-two-edition-qa/comparison.html). The before image was copied from the pre-pass archive, rather than a regression screenshot overwritten during testing.

- [01-chapter-selection](chapter-two-edition-qa/01-chapter-selection.png)
- [02-opening](chapter-two-edition-qa/02-opening.png)
- [03-lobby-mimo](chapter-two-edition-qa/03-lobby-mimo.png)
- [04-darwan](chapter-two-edition-qa/04-darwan.png)
- [05-echo-practice](chapter-two-edition-qa/05-echo-practice.png)
- [06-echo-open](chapter-two-edition-qa/06-echo-open.png)
- [07-parcel-cloth](chapter-two-edition-qa/07-parcel-cloth.png)
- [08-tea-handling](chapter-two-edition-qa/08-tea-handling.png)
- [09-books-handling](chapter-two-edition-qa/09-books-handling.png)
- [10-ifti-inspection](chapter-two-edition-qa/10-ifti-inspection.png)
- [11-pounce-reward](chapter-two-edition-qa/11-pounce-reward.png)
- [12-pounce-active](chapter-two-edition-qa/12-pounce-active.png)
- [13-chapter-complete](chapter-two-edition-qa/13-chapter-complete.png)
- [19-chapter-one-complete](chapter-two-edition-qa/19-chapter-one-complete.png)
- [20-direct-transition](chapter-two-edition-qa/20-direct-transition.png)
- [14-mobile-gameplay](chapter-two-edition-qa/14-mobile-gameplay.png)
- [15-mobile-pause](chapter-two-edition-qa/15-mobile-pause.png)
- [16-mobile-settings](chapter-two-edition-qa/16-mobile-settings.png)
- [16-landscape-gameplay](chapter-two-edition-qa/16-landscape-gameplay.png)
- [17-landscape-pause](chapter-two-edition-qa/17-landscape-pause.png)
- [18-landscape-settings](chapter-two-edition-qa/18-landscape-settings.png)

[Actual desktop route video](chapter-two-edition-qa/motion/desktop.webm) · [sampled motion review](chapter-two-edition-qa/motion-overview.png). Cat walking/Pounce poses, body/portrait consistency, grounded props, environment continuity and mobile layouts were visually reviewed. Screenshot acceptance is not a declaration of visual perfection or exact likeness approval.

The actual chapter audio capture is 30.2s, peak -17.7dBFS, RMS -38.0dBFS, with 0 clipped samples. It includes exploration, puzzle interactions, the reward and Pounce practice through the approved original lobby score/room tone/effects buses. The native route observed 78 walking-footfall cues after correcting the obsolete frame-1 condition to the actual walking cycle; landing cues are separate. Existing music/ambience/effects sliders, mute and pause remain functional. [Audio clip](chapter-two-edition-qa/actual-lobby-audio.webm) · [measurements](chapter-two-edition-qa/audio.json). **Subjective listening was not performed by the assistant**; the clip is provided for owner listening. Dialogue remains caption-led, so no claimed spoken Bangla can diverge from its subtitles.

## Remaining review and next milestone

Owner art/likeness acceptance, native Bangla editorial review, subjective listening, physical touch devices, assistive technology and hardware GPU testing remain open. Browser emulation and measured audio do not replace those checks. Public release permissions and starter licensing remain separate; nothing is published. The exact owner's original inaccessible browser save was not inspected; reproduced gate/origin/summary failure paths and all three current launch methods are documented.

The next milestone is **owner review of this Chapter 2 build**, followed by fixes from that review. Chapter 3 requires separate approval. Proposed commit for later approval only: **Complete Chapter 2 launch recovery, HD presentation and shared chapter systems**. No Git staging or commit was performed.
