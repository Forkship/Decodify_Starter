# Chapter 1 final graphical, gameplay and UX refinement — 28 December 2026

## Local review milestone

[Play the normal production build](http://localhost:4318/?renderer=canvas). Work remains local on feature/khadok and unstaged/uncommitted. No reset, clean, push, deployment or main modification occurred. Chapter 2's implementation is preserved and its integration is verified; Chapter 3 has not started. This report supersedes previous contributor information and Chapter 1 presentation descriptions. Historical reports/evidence remain preserved.

## Corrected credits

A Work from Team — **WeCantCode**. Developed by — **Md. Iftee Raiyan**. Alongside — **Mohd. Omor Faruk**, **Ahnaf Choudhury**, **Apurbo Kumar Shill**, in that order. The single shared affiliation is Department of Computer Science and Engineering / East West University / Bangladesh. The page uses a strong team heading, separate developer/collaborator groups, one affiliation and a visible return control. Exact hierarchy/order and single university occurrence pass desktop/mobile assertions. Third-party notices remain in a separate keyboard-accessible acknowledgments disclosure.

## Actual causes and rendering corrections

The supplied screenshot was consistent with multiple interacting causes, not just compression:

1. Main Phaser config still enabled pixelArt, which disables interpolation and forces integer rendering. CSS separately forced image-rendering: pixelated at every viewport scale. Both made semi-realistic images visibly blocky on a 1440px desktop rendering a 960px canvas.
2. Mimo used 128×80 source frames and Saiful 128×192. Their world sizes were reasonable, but the small atlases plus nearest-neighbour output magnified lost fur/face detail. Mimo's previous exported visible pixels were only about 67.8% fully opaque; the new export is about 92.3% fully opaque, retaining antialiased edges. Saiful improves from about 89.5% to 96.0%. These whole-silhouette fractions include edge pixels; they are not a claim that fur edges should be opaque.
3. The street/yard masters were 2172×724, but their runtime exports were 1485×495 / 1503×501. The new exports keep native master resolution with high-quality WebP encoding. Their display dimensions remain the old world dimensions, preserving camera bounds/composition. The visual source is not a reconstructed photograph.
4. The camera follow inherited integer rounding, even after changing the main renderer. Chapter 1 now explicitly uses a fractional camera, while fixed-step world movement is unchanged.
5. Lower terrain repeated a tiny high-contrast diagonal material. It is replaced by continuous staggered, varied concrete masonry and low-contrast damp patches, clipped to the exact solid spans. Redundant lower visual tiles are hidden; separate collision bodies remain unchanged. The texture is split into ≤2048px GPU chunks; character/environment sheets stay below 4096px.

The final renderer reports pixelArt=false, antialias=true, roundPixels=false, CSS image-rendering=auto, Canvas smoothing=true, zoom=1, full actor layer alpha and linear texture filtering. The game retains a **960×540 logical canvas** and Phaser FIT scaling. Desktop evidence is 1440×810 CSS pixels; phone evidence uses the device's actual emulated DPR. This remains a bounded-resolution 2D renderer, not native 4K/DPR photography. Smooth scaling does not restore missing source information; the improved character detail comes from new drawn masters and larger exports. No sharpening filter was applied.

## Character and environment production

The built-in image editor used the previously authorized genuine Mimo/group-photo references to create new sibling masters. Mimo keeps ginger fur, pale muzzle/nose blaze, olive eyes, green collar, striped limbs and ringed tail. Ten 384×240 frames cover idle variants, four walking phases, ascent, descent, Pounce and landing. Export uses 12px+ padding and a stable foot baseline. Scale 0.20 keeps the previous approximate world size. Gait follows distance; faster movement increases playback naturally. Turning mirrors the art without delaying input. The collision body, acceleration, jump buffering/coyote time and ability state are unchanged.

Saiful's new six-pose body sheet uses 320×640 frames at 0.18 scale, keeping his height close to the previous 115px presentation. The shirt, hair, beard and warm light match the existing six dialogue expressions, whose 256px source resolution already exceeds their ordinary displayed portrait size. His observed/encouraging/mistake/celebration frames are held appropriately; no oversized NPC or stretched photograph compensates for resolution. Local Cat benefits from corrected sampling and keeps its recovered source/portrait/contact shadow. Chapter 2 retains its original body/portrait exports.

The new exports are 2D drawn pose atlases, not 3D rigs or exact photographic pixels. The genuine-photo-derived box cover is preserved. Likeness and fine markings remain owner art acceptance. Source masters/export settings are recorded in [provenance](asset-sources/CHAPTER_ONE_REFINEMENT_PROVENANCE.md) and [asset audit](chapter-one-refinement-qa/asset-audit.json).

Native-resolution street/yard plates retain weathered concrete, shutters, corrugated roofs, grilles, plants and invented shopfront geometry. Existing signs, shelf supports, lamps and props remain; their world scale is preserved. The lower masonry now supports the scene instead of competing with it. Shallow architecture movement, grounded props/actor shadows, restrained plant rotation, birds and optional particles provide depth. Reduced motion disables applicable movement; the separate visual-effects setting controls decorative birds/particles. No new platform gap, collision surface or Chapter 2 puzzle was introduced.

## Saiful's redesigned challenge

The challenge opens with a short two-line exchange. Watch demonstration starts a one-beat interactive practice, outside the scored rounds. Each round then demonstrates its pattern, enters a preparation state and clearly announces the player's turn. The three normal rounds retain 3, 4 and 5 beats, varied waits and progressively narrower windows. A compact row of rings, NOW/wait text and remaining-beat count state exactly when to press E or the native button. Demonstration input is ignored. During untimed play, text explicitly says to tap when ready rather than waiting for a timed cue.

Every hit has original percussion and immediate feedback. An early/late mistake keeps all correct beats, briefly explains the retry and prepares the same beat again. A full demonstration is not repeated after every error. Completion celebrates Saiful's approval and opens the shutter. The active challenge clock advances only while mode is rhythm; pause/settings do not advance demonstration, input or retry timing. Partial scored progress, misses and assisted status survive exit/reload. The untimed path remains available; required cues are visual and announced through a status element. Tests cover demonstration rejection, practice, three-round completion, mistake preservation, pause/settings freezing and checkpoint restoration.

## Dialogue, HUD and settings

Nearby captions are short, non-modal, one greeting per visit, with separate enter/exit radii, a repeat cooldown and expiry. Walking away removes the caption/prompt and clears target state. There is no recorded dialogue audio to overlap; procedural challenge cues stop advancing outside the challenge. Deliberate conversation has a clear exit. Story/challenge text remains visible even when optional ambient captions are disabled.

Ordinary Chapter 1 HUD now contains objective, fish count, pause and relevant earned ability controls. The old always-present Interact/Hint row and explanatory tutorial paragraph are removed from ordinary play. Contextual Talk and Echo Meow appear only in reach; touch movement buttons remain on touch devices. H still gives a keyboard hint; touch users can request a hint through settings. Pounce remains available on earned replays.

Pause has exactly four primary actions: Resume, Restart from checkpoint, Settings, Return to main menu (localized in Bangla). Settings has independent audio, accessibility, language and controls sections. Its content scrolls internally with visible back navigation. Language updates the settings, document, HUD and live world signs while gameplay stays paused. Difficulty is selected in title settings, avoiding a misleading mid-pattern difficulty change. No unsupported dialogue-volume slider is shown; the UI states that dialogue is caption-led.

| Visible option | Verified behavior |
|---|---|
| Resume / back from settings | Correct input/audio mode restored; settings itself never resumes gameplay; challenge clock stays frozen |
| Restart checkpoint | Safe saved location, puzzle state and fish restored; unlocks preserved; full route reload checks retained |
| Music / ambience / sound-effects sliders | Correct independent live gains checked while audible; values persist through pause, scenes and reload |
| Master mute | Active chapter output approaches silence; unmute retains selected channel values |
| Reduced motion | Persisted existing setting disables applicable movement/FX; respects OS preference |
| Visual effects | Persisted separate switch controls decorative particles/birds; no physics change |
| Ambient captions | Optional proximity captions can be disabled; essential story/challenge captions remain |
| Untimed assistance | Persisted preference sets actual challenge assistance; an in-challenge toggle remains available |
| Language | Bangla/English updates live paused UI/world signs and persists after reload |
| Difficulty | Functional title selection; applied when a chapter is constructed; relaxed/normal/hard state tests remain |
| Hint | Actual authored hint from H or ordinary-play pause settings; hidden where not relevant |
| Return to title | Scene-owned UI/audio cleaned up, checkpoint retained, direct Khadok entry restored |
| Chapters / Continue / New Game | Unlock gating, valid resume and missing/invalid save handling use the existing validators; Continue after completion opens Chapter 2 |
| Credits / acknowledgments | Exact new contributor hierarchy, one affiliation, readable licenses and return control |

## Completion and Chapter 2 integration

Chapter 1's goal remains gated by rhythm completion, the Echo Meow plate and both bells. Completion saves chapter/story/fish progress and Echo Meow before presenting a concise Chapter 1 complete screen. It names the new ability and approved next chapter title, with prominent Next chapter, replay and menu choices. Direct transition starts the existing Chapter 2 opening; valid existing Chapter 2 checkpoints continue to restore through its established architecture. Reloading on the completion milestone leaves Continue able to open Chapter 2. Native full-route and isolated reload-at-completion tests both pass.

Chapter 2's scene, puzzles, level, Pounce state/controller and source assets are preserved relative to the pre-pass archive; only shared rendering/menu/localization integration changed. Its full route, checkpoints, ability cooldown/cancellation and mobile practice remain covered. No Chapter 2 expansion or Chapter 3 work occurred.

## Verification and actual performance

Validation (two shipped maps, no warnings), TypeScript, **105 unit tests**, production build and identity/secret checks pass. All **54 Canvas browser cases** passed across verification: 4.0m full run (53 passed), plus 36.2s focused recheck (1 passed). The sole final-full-run failure was a transient Chapter 2 caption observation, corrected through native input pacing and rechecked with all assertions retained. An earlier complete run passed 54/54 before the final settings scroller correction. AUTO compatibility: **8/8 in 1.4m**.

The pre-edit archive is F:/Khadok-Recovery/chapter-one-refinement-before-20261228-191300/working-tree.tar. 453 baseline files are accounted for; 70 existing runtime art files, Player/physics tuning and the listed Chapter 2 implementation files match by hash. Test-Path remains zero bytes. Privacy audit: 0 raw references tracked, 0 raw-reference matches in the normal build, no fixture launch branch and no shipped WebP EXIF/XMP. [Preservation](chapter-one-refinement-qa/preservation.json) · [production audit](chapter-one-refinement-qa/production-audit.json) · [complete file inventory](chapter-one-refinement-qa/file-inventory.json).

Two 90-frame trials per chapter/viewport/renderer, before and after, with no concurrent test suite. Frame and input times are ms; simulation is steps/sec. These are local browser measurements, not physical phone or speaker latency.

| Chapter 1 viewport | Renderer | Median before → after | p95 before → after | Simulation after | Dispatch to observed motion |
|---|---|---|---|---|---|
| Desktop | canvas | 16.7–16.7 → 16.7–16.7 | 16.7–16.8 → 16.7–16.8 | 60.7–61.3 | 32.0–54.7 |
| Desktop | auto | 66.7–66.7 → 66.6–66.6 | 83.4–100.0 → 66.7–66.7 | 60.4–60.6 | 58.2–61.2 |
| Pixel 7 emulation | canvas | 16.7–16.7 → 16.7–16.7 | 16.8–16.8 → 16.7–16.8 | 60.0–60.0 | 18.3–34.3 |
| Pixel 7 emulation | auto | 50.0–50.0 → 49.9–50.0 | 50.1–66.7 → 50.1–50.1 | 60.5–60.8 | 43.0–44.6 |

Title-ready time (all Chapter 1 trials) was 461.1–661.3ms before and 315.5–447.1ms after. Chapter launch-to-grounded readiness after the art update was 665.0–1460.0ms, including button/protocol latency and opening dismissal; no comparable pre-pass chapter-ready sample was recorded.

Canvas is the recommended local renderer. AUTO is compatible but uses SwiftShader software graphics on this host; physical GPU/device performance is unverified. The old/new source dimensions, compressed sizes, alpha coverage and estimated RGBA memory are in the asset audit. New body sheets require about 8.2MiB RGBA together; native environment plates add about 6.3MiB over their prior exports. No controller tuning or simulation rate was reduced for cosmetic quality. [Before measurements](chapter-one-refinement-before-qa/performance.json) · [after measurements](chapter-one-refinement-qa/performance.json) · [live renderer audit](chapter-one-refinement-qa/renderer-audit.json).

Earlier test attempts exposed transient retry/cooldown observations and software-WebGL trace/cleanup stalls. These are recorded in [verification notes](chapter-one-refinement-qa/verification.json). Final checks retain the gameplay assertions; actual input-frame observations remove protocol races. AUTO ran without tracing with a 120-second test budget; no game timing was extended.

## Actual visual, motion and audio evidence

The running normal production game was inspected at desktop, phone portrait and landscape sizes. Waypoints/earned saves used for isolated screenshots are inspection fixtures; the separate native-input playthrough proves route completion. Observable oversized world text, settings-footer clipping and mobile fieldset content bleeding behind navigation were corrected before final captures. The settings scroller is a normal container with labeled fieldsets inside. The final screenshots have zero horizontal overflow and visible controls meet the 44px minimum height. [Before/after comparison](chapter-one-refinement-qa/comparison.html) · [inspection assertions](chapter-one-refinement-qa/inspection.json).

- [desktop-menu](chapter-one-refinement-qa/desktop-menu.png)
- [desktop-credits](chapter-one-refinement-qa/desktop-credits.png)
- [desktop-mimo](chapter-one-refinement-qa/desktop-mimo.png)
- [desktop-jump](chapter-one-refinement-qa/desktop-jump.png)
- [desktop-pause](chapter-one-refinement-qa/desktop-pause.png)
- [desktop-settings](chapter-one-refinement-qa/desktop-settings.png)
- [route-1400](chapter-one-refinement-qa/route-1400.png)
- [route-3100](chapter-one-refinement-qa/route-3100.png)
- [route-3600](chapter-one-refinement-qa/route-3600.png)
- [route-4500](chapter-one-refinement-qa/route-4500.png)
- [route-5100](chapter-one-refinement-qa/route-5100.png)
- [desktop-dialogue](chapter-one-refinement-qa/desktop-dialogue.png)
- [desktop-dismissed](chapter-one-refinement-qa/desktop-dismissed.png)
- [desktop-saiful](chapter-one-refinement-qa/desktop-saiful.png)
- [desktop-portrait](chapter-one-refinement-qa/desktop-portrait.png)
- [desktop-demonstration](chapter-one-refinement-qa/desktop-demonstration.png)
- [desktop-rhythm-input](chapter-one-refinement-qa/desktop-rhythm-input.png)
- [desktop-rhythm-win](chapter-one-refinement-qa/desktop-rhythm-win.png)
- [mobile-menu](chapter-one-refinement-qa/mobile-menu.png)
- [mobile-credits](chapter-one-refinement-qa/mobile-credits.png)
- [mobile-mimo](chapter-one-refinement-qa/mobile-mimo.png)
- [mobile-jump](chapter-one-refinement-qa/mobile-jump.png)
- [mobile-pause](chapter-one-refinement-qa/mobile-pause.png)
- [mobile-settings](chapter-one-refinement-qa/mobile-settings.png)
- [mobile-dialogue](chapter-one-refinement-qa/mobile-dialogue.png)
- [mobile-dismissed](chapter-one-refinement-qa/mobile-dismissed.png)
- [mobile-saiful](chapter-one-refinement-qa/mobile-saiful.png)
- [mobile-portrait](chapter-one-refinement-qa/mobile-portrait.png)
- [mobile-demonstration](chapter-one-refinement-qa/mobile-demonstration.png)
- [mobile-rhythm-input](chapter-one-refinement-qa/mobile-rhythm-input.png)
- [mobile-rhythm-win](chapter-one-refinement-qa/mobile-rhythm-win.png)
- [landscape-gameplay](chapter-one-refinement-qa/landscape-gameplay.png)
- [landscape-pause](chapter-one-refinement-qa/landscape-pause.png)
- [landscape-settings](chapter-one-refinement-qa/landscape-settings.png)
- [chapter-complete](chapter-one-refinement-qa/chapter-complete.png)
- [chapter-two-transition](chapter-one-refinement-qa/chapter-two-transition.png)

[Desktop motion](chapter-one-refinement-qa/motion/desktop.webm) · [phone motion](chapter-one-refinement-qa/motion/mobile.webm). Local video frames were sampled and visually inspected: [route overview](chapter-one-refinement-qa/motion-overview.png), [200ms movement detail](chapter-one-refinement-qa/movement-detail.png), [phone movement](chapter-one-refinement-qa/mobile-motion.png). The desktop sequence shows walking, ascent, descent and landing with a consistent ginger silhouette, stable ground anchor and responsive travel; no visual frame changes the collision body. Phone contact sheets preserve video aspect ratio. Pose transitions remain a discrete 2D atlas, rather than continuous skeletal animation. Owner likeness approval is not inferred from screenshots. Nine raw duplicate/intermediate recordings are preserved outside the repository at F:/Khadok-Recovery/chapter-one-refinement-video-iterations-20261228; named final clips remain alongside the report.

Actual game audio was captured locally: [audio review clip](chapter-one-refinement-qa/actual-game-audio.webm), 12.9 seconds, peak -11.1dBFS, RMS -36.9dBFS, 0 clipped samples. It contains exploration/movement and demonstration/reply percussion. Mix/mute/pause behavior was tested against live audio gains. **Subjective listening was not performed by the assistant**; listening acceptance remains an owner check. No recorded voices, reference-video audio or real-person voice cloning was added.

## Limits, rights and proposed Git summary

Owner visual/likeness acceptance, native Bangla editorial review, subjective listening, physical phones, assistive technology and hardware-backed WebGL remain open. High-resolution 2D assets and smooth filtering improve the current bounded logical renderer; they are not a claim of restored photographic information, native-DPR rendering or a full character rig. The photo-derived cover direction is unchanged. Existing starter redistribution/naming clarification and public recognizable-likeness permission remain release gates; notices/provenance are preserved. All work stays local.

Proposed commit title for later owner approval: **Refine Chapter 1 rendering, rhythm and accessible UI**.

- Correct photographic-art sampling and add reference-led character/native environment exports.
- Replace repetitive lower terrain while preserving collision and movement.
- Teach Saiful's rhythm with practice, demonstrations, clear input/retry states and saved progress.
- Introduce minimal HUD, four-action pause and functional sectioned settings.
- Replace credits exactly and clarify saved completion/Chapter 2 entry.
- Record unit/browser/renderer/settings/performance/privacy and visual evidence.

Nothing is staged, committed, pushed or deployed. Present this build for owner review before further chapter work.
