# Chapters 1–2 final local review — 28 December 2026

## Review build and stop gate

Open [the local playable build](http://localhost:4318/?renderer=canvas). Work is on feature/khadok and remains uncommitted. No reset, clean, staging, commit, push, deployment or main modification was performed. Chapter 3 has not been started; its existing metadata/design brief is not an implemented scene. Owner approval of Chapters 1–2 remains the next development gate.

## Independent identity and retired features

Khadok opens directly with five native menu choices, a rebalanced final credits button, Bangla-first live text and the supplied natural box-resting Mimo composition. Package name, browser title, description and root README use Journey of Mimo Tuktuki Khadok. The old launch button and campaign=decodify route no longer open predecessor gameplay.

The dependency audit moved the predecessor's level registry/maps, title-to-results lifecycle, guide endpoint/client, signal encounter adapters and demo pictures into tests/harness or the local historical archive. The e2e build imports that harness only for regression=physics. A normal production build removes the import branch and fixture chunk. The harness subclasses the production world/controller so wall, seam, 12 Hz cadence, narrow-edge, spring, moving-platform, lifecycle, save and offline fallback assertions remain meaningful. Generic reusable engine/texture/entity/save infrastructure remains available. The deployment hint-function configuration and optional proxy were retired. See [dependency map](LEGACY_DEPENDENCY_AUDIT.json).

Credits retain exactly Md Ftirayan; We Can't Code; Mohammad Omar Faruk; Ifte Chowdhury; Ahnaf Abirul Marshil, each with East West University. No professional roles were invented. Starter, Phaser and font acknowledgment is separately expandable; required license notices accompany the build.

## Character and environment changes

The new cover is a photo-derived composite based on the supplied sleeping/box photographs, not an untouched source photograph. Its natural sleeping pose, paw over the box edge, fur detail, deep green negative space and warm veranda lighting support the live menu. It also supplies the loading visual.

Mimo has a ten-frame drawn atlas: idle, blink, four walking phases, leap, fall, Pounce and landing. Body frames use uniform export scale and foot pivots. Rendering consumes movement state without modifying controller speed, input buffering, jump height, collision size or acceleration. Static-image breath/Pounce squash/stretch was removed. Saiful's six matching body/portrait states cover greeting, explanation, observation, mistake, encouragement and celebration, with held feedback gestures rather than a single rotating photo. Ifti and fictional Darwan Mama each have three matching ledger/interaction/approval states. The selected Saiful subject and all recognizable derived likenesses require owner review; these are 2D atlases, not articulated 3D models.

The existing daylight street, brass yard and definitive lobby plates remain intact. New recessed drainpipes, masonry brackets, restrained clotheslines, contact shadows and warm shop light extend decorative continuity along Chapter 1. Collision geometry is unchanged. The original lobby references continue to inform warm checker tiles, brown stone, pale green walls, planting, grille and parcel shelves. Existing Local Cat artwork/portrait remains preserved. [Art provenance](asset-sources/IDENTITY_ART_PROVENANCE.md) records tools, references, dimensions and limits.

## Dialogue, rhythm and audio

Nearby dialogue remains non-modal: movement stays responsive, the caption expires after 6.5 seconds or dismisses when Mimo leaves, and separate 82px enter/118px exit distances prevent boundary flicker. Ambient greeting plays once per visit with a nine-second repeat floor. System/checkpoint feedback has brief priority. Saiful's optional challenge still uses explicit focused cards and an exit. Lobby form, handling, retry and inspection cards now also have an explicit leave action.

Normal rhythm has three rounds of 3, 4 and 5 beats. The second alternates shorter/longer waits; the third narrows the cue window further. Compact beat pips supplement readable localized text. Early/late errors repeat only the current beat; correct work, misses and assisted status save additively in the existing checkpoint. Exit and reload preserve partial progress. Relaxed and hard modes and the untimed route remain available; mastery excludes untimed assistance and mistakes. Success has matching Saiful celebration/body/portrait feedback.

Bangla is the offline default, with short familiar encounter lines and matching optional English keys. The document language follows the setting. The old page-level mobile zoom prohibition was removed; menus permit pinch zoom. Captions and visual cues carry all required information. Original procedural percussion adds a dry filtered-noise transient, alongside the established market/lobby motifs, ambient wind/fan, steps, paper, parcel, stamp, Pounce and reward effects. Independent music/ambience/effects, mute, pause fading and no-AudioContext behavior remain covered. No actor recordings or real-person voice imitation were added.

## Chapter 2 completeness and compatibility

The complete route remains reception → two form answers → Echo Meow bell/grille → three parcel label/handling matches → three inspector stamps → saved Pounce reward → safe three-ring practice or accessible skip → authored Chapter 2 ending. Correct answers, carried parcel, prepared items, inspection, practice and bounded cooldown survive reload. Chapter 1 enters Chapter 2 directly and restores Echo Meow availability.

Pounce is an opt-in fixed-step player state: 500px/s for 180ms, with 950ms recovery from activation. Shift or remapped X and a one-tap button activate it. Opposite input and wall contact cancel the active burst without refunding recovery. Pause freezes cooldown; reload restores only remaining recovery, never an active dash. The reward is persisted before practice and remains earned on replay. Drawn extension and landing poses replace static scaling.

## Actual verification

Two shipped chapter maps validate without warnings; TypeScript, **103 unit tests**, production build and identity/secret checks pass. The complete Canvas suite passes **50/50 (3.8 minutes)**. AUTO spot checks pass **8/8 (1.1 minutes)**. The strengthened timed Bangla test also passed three consecutive focused runs. See [final review](CHAPTERS_01_02_FINAL_REVIEW.md) for measurements, visual evidence and limits.

During verification, the ambient line replacing a restored-checkpoint notice was fixed. Actual screenshot review also corrected oversized lobby caption portraits and the portrait-phone cover crop. Capture helpers now wait for the mounted menu/finished card entrance and select the chapter's actual audio context rather than Phaser's unused context. A test fixture's sprite-only teleport exposed a stale grounded flag; resetting the physics body fixed the helper while preserving both narrow-edge assertions. Timed-rhythm input now samples the visible cue every browser frame and waits for the registered beat before sending another key. Pounce's reverse-input assertion uses actual game steps and real keyboard input to exclude protocol delay from the 180ms burst. No production timing window was widened to pass a test.

Before this pass, all working content was backed up to F:/Khadok-Recovery/identity-before-20261228-144146/working-tree.tar (75,053,568 bytes). The final preservation audit accounts for **357/357** baseline files at their original or audited moved paths, with **53/53 recovered runtime art hashes unchanged** and unchanged physics tuning. Test-Path remains a zero-byte probable terminal artifact, retained in the backup and checkout. [Preservation evidence](identity-review-qa/preservation.json).

The normal production output has 45 files, 2.69 MiB uncompressed in total. All 33 private reference files are excluded from Git; no exact raw reference hash occurs in dist, no checked fixture/private markers occur in its JS, and 33 shipped WebPs contain no EXIF/XMP chunks. [Production audit](identity-review-qa/production-audit.json) · [metadata audit](identity-review-qa/webp-metadata.json) · [complete working-file inventory](identity-review-qa/file-inventory.json).

## Measured performance

Two settled 90-frame trials per chapter/viewport/renderer, no concurrent test suite. Times are milliseconds; ranges show the two trials. Input measurements are browser dispatch-to-observed-movement, not physical device or speaker latency.

| Chapter | Viewport | Renderer | Median frame | p95 frame | Physics steps/s | Input dispatch |
|---|---|---|---|---|---|---|
| chapter-one | Desktop | canvas | 16.7–16.7 | 16.8–16.8 | 60.0–60.7 | 33.8–34.1 |
| chapter-one | Desktop | auto | 49.9–50.0 | 50.1–50.1 | 60.8–60.8 | 42.6–43.0 |
| chapter-one | Pixel 7 emulation | canvas | 16.7–16.7 | 16.8–16.8 | 60.7–60.7 | 32.7–32.9 |
| chapter-one | Pixel 7 emulation | auto | 33.3–33.3 | 33.4–50.0 | 60.4–60.6 | 32.3–41.3 |
| chapter-two | Desktop | canvas | 16.7–16.7 | 16.8–16.8 | 60.7–60.7 | 31.8–33.1 |
| chapter-two | Desktop | auto | 50.0–50.0 | 66.7–66.8 | 60.6–60.8 | 54.0–55.5 |
| chapter-two | Pixel 7 emulation | canvas | 16.7–16.7 | 16.7–16.8 | 60.0–60.7 | 32.6–34.3 |
| chapter-two | Pixel 7 emulation | auto | 50.0–50.1 | 66.7–66.8 | 60.0–60.8 | 51.1–62.7 |

Against the prior definitive pass on this host, Canvas median intervals were 16.7–16.7ms before and 16.7–16.7ms after; p95 was 16.7–16.8ms before and 16.7–16.8ms after. Browser title-ready measurements span 315.7–550.0ms; measured JS heap spans 12.1–17.4MiB. This is a local/emulated comparison, not a physical-device guarantee. The main engine bundle is approximately 1.27MB uncompressed (341KB gzip); Vite emits its existing large-chunk warning and the build completes successfully.

Canvas is the recommended review option on this host. AUTO remains supported but uses software WebGL/SwiftShader here; its lower frame rate does not establish hardware-GPU performance. No external network requests or page errors were observed by the profile script. [Raw measurements](identity-review-qa/performance.json).

## Actual visual and motion evidence

Screenshots are from the running normal production build, in desktop and Pixel 7 portrait/landscape emulation. Waypoints and earned saves are isolated visual-inspection fixtures; the separate full native-input tests establish route completion. The active Pounce still freezes an actual game frame only for a readable screenshot. Each screenshot records overflow and visible target sizes in [inspection.json](identity-review-qa/inspection.json).

- [Main menu](identity-review-qa/01-main-menu.png)
- [Photo-derived Mimo cover](identity-review-qa/02-photo-derived-cover.webp)
- [Credits](identity-review-qa/03-credits.png)
- [Opening](identity-review-qa/04-opening.png)
- [Mimo gameplay pose](identity-review-qa/05-mimo-gameplay.png)
- [Chapter 1 neighbourhood](identity-review-qa/06-neighbourhood.png)
- [Saiful body](identity-review-qa/07-saiful-gameplay.png)
- [Saiful portrait](identity-review-qa/08-saiful-portrait.png)
- [Rhythm round 1](identity-review-qa/09a-rhythm-intro.png)
- [Rhythm round 2](identity-review-qa/09b-rhythm-alternating.png)
- [Rhythm round 3](identity-review-qa/09c-rhythm-finale.png)
- [Celebration](identity-review-qa/09d-saiful-celebration.png)
- [Nearby dialogue](identity-review-qa/10a-nearby-dialogue.png)
- [Dialogue dismissed](identity-review-qa/10b-dialogue-dismissed.png)
- [Lobby](identity-review-qa/11-lobby.png)
- [Darwan body](identity-review-qa/12a-darwan-gameplay.png)
- [Darwan portrait](identity-review-qa/12b-darwan-portrait.png)
- [Ifti body](identity-review-qa/12c-ifti-gameplay.png)
- [Pounce](identity-review-qa/13-pounce-landscape.png)
- [Mobile portrait](identity-review-qa/14-portrait-gameplay.png)
- [Mobile landscape](identity-review-qa/14-landscape-gameplay.png)

Motion recordings: [desktop](identity-review-qa/motion/desktop-inspection.webm), [mobile portrait](identity-review-qa/motion/mobile-portrait-inspection.webm), [mobile landscape](identity-review-qa/motion/mobile-landscape-inspection.webm). The review inspected actual frames for pose changes, stable feet, portrait/body consistency, caption dismissal, Bangla wrapping and controls. Still images and automated assertions are not owner art approval.

[Motion overview](identity-review-qa/motion-overview.png) · [movement frame sequence](identity-review-qa/movement-detail.png) · [mobile frame sequence](identity-review-qa/mobile-motion.png). Duplicate intermediate captures are preserved outside the checkout under F:/Khadok-Recovery/identity-video-iterations-20261228/. All 25 final screenshots have zero horizontal overflow and no visible button below the 44px target size. [Normal production entry/focus/reduced-motion proof](identity-review-qa/production-entry.json) additionally verifies that both predecessor query routes remain Khadok entry points, including regression=physics outside the e2e build.

## Audio evidence and remaining review limits

- [market-and-rhythm-audio](identity-review-qa/market-and-rhythm-audio.webm): 17.7 seconds; peak -14.6 dBFS, RMS -36.8 dBFS, 0 clipped samples.
- [lobby-and-pounce-audio](identity-review-qa/lobby-and-pounce-audio.webm): 5.4 seconds; peak -22.5 dBFS, RMS -40.2 dBFS, 0 clipped samples.

These local clips capture actual game output. Peak/RMS analysis and cue scheduling checks were performed; **subjective listening was not performed by the assistant** and remains an owner listening check. No auditory approval is inferred from sample levels. Physical phones, real GPU rendering, other browsers, assistive-technology use, novice pacing, native Bangla editorial review, exact likeness acceptance and public-release subject permissions remain unverified.

The cover is generated/edited from photo references; exact original pixel retention is not claimed. Pose changes are discrete 2D frames; continuous skeletal/facial interpolation remains future art work. No Chapter 3 is included.

## Publication status and proposed commit

The starter's separate redistribution license/contest naming status remains unresolved; Phaser MIT does not grant rights to all starter application code. Full notices and historical provenance are retained. The owner allowed private photos as image-editor reference inputs, while recognizable public likeness release is separate. See [licensing status and source links](LICENSE_STATUS.md). Nothing has been published.

Proposed commit title, for owner review only: **Complete Khadok Chapters 1–2 identity and production polish**.

- Establish direct Khadok entry/credits and isolate the predecessor in regression fixtures.
- Add photo-derived cover, matched character pose atlases, environmental continuity and localized feedback.
- Expand resumable three-round rhythm and proximity-aware ambient dialogue.
- Preserve and verify the complete Chapter 2 puzzles, Pounce reward, cooldown, practice and saves.
- Record regression, performance, privacy, preservation and visual evidence.

The full inventory distinguishes modified/deleted tracked paths and new untracked files. Deleted legacy paths are mapped to their retained fixture/archive destinations. No changes are staged; owner review precedes any commit or publication.
