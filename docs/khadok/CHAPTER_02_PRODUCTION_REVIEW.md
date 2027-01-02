# Chapter 2 production review — 29 December 2026

## Local review build

Run **npm.cmd run local** in F:/Memo game/Decodify_Starter. Open **http://localhost:5210/?renderer=canvas** in the same browser profile and refresh. The visible development-only Chapter 2 button is removed from both the local and production menu. The ordinary campaign menu has five choices. Earn Chapter 2 through the Chapter 1 portal, choose an already unlocked chapter, or Continue from a legitimate save. The hidden DEV query remains an isolated internal test utility; it has no menu option and is removed from ordinary production.

Work remains local and uncommitted on feature/khadok at unchanged HEAD 1e06c42a69cc6361f82a153748e02f58a958d3a3. Chapter 3 has not started. Technical evidence is provided for review; visual, Bangla editorial, physical-device, listening and public likeness approval are not inferred from automated passes.

## Reproduced interaction defect and correction

Ordinary keyboard navigation in isolated desktop and Pixel 7 browser sessions reached Darwan Mama, opened the cat form, then pressed Escape, P and movement. Both sessions remained at the same x position with **dialog=true**, **paused=false**, and a visible form. There were no page exceptions. Clicking the existing Leave for now button immediately restored walking. This reproduces an application navigation trap, not an unexplained server hang. [Exact before states](chapter-two-production-qa/before/reproduction.json) · [desktop recording](chapter-two-production-qa/before/desktop.webm) · [mobile recording](chapter-two-production-qa/before/mobile.webm).

The cause was the lobby’s input/state contract: Escape called pause(), which returned immediately whenever dialog was true; P did the same. Interact/abilities also intentionally returned during a dialog. Thus the default keyboard escape paths could not dismiss or pause a challenge. Chapter 2 additionally lacked the per-event replay guard already proven in Chapter 1, and closePanel did not explicitly release held keyboard input or cancel a pending dash.

Challenge entry now records a resumable modal action, clears velocity/held controls and cancels Pounce without changing its physics. Every ordinary challenge retains a visible Leave for now action. Escape closes a challenge; P opens Pause and Resume restores the same form/parcel/inspection state. In settings, Escape goes back to Pause; the next Escape resumes the prior challenge or gameplay. Checkpoint R works during an encounter and stays in Chapter 2. Reward/ending escapes follow their actual practice/title destinations. Completed reward side effects are not replayed when a paused card is restored.

The reusable InteractionInput owner consumes each DOM key event once, ignores held-key repeats and removes its scene listeners at shutdown. The shared overlay now lets Escape/P leave focused range inputs while retaining native arrow-key editing; the focused-slider regression verifies this navigation path. Ambient dialogue remains nonmodal; walking away dismisses it through the existing proximity lifecycle. Modal closing restores canvas focus, touch movement, ordinary interaction, jump and earned abilities. Tests cover rapid input, challenge cancel/reopen, pause/settings, checkpoint reload, no stacked E handlers, actual walking/jumping and touch cancellation. Pausing the completed ending no longer recreates a cleared practice checkpoint, and finished-only settings do not expose an active-practice exit.

## Corrected scale, perspective and rendering

The before audit measured a **960×540** canvas displayed at **1666×937 CSS pixels**, and a **112-world-pixel** human frame. The backdrop was screen-fixed and panned independently of the world, so the reception desk moved relative to the standing keeper. This made the scale mismatch and soft presentation observable even though the source artwork itself was already higher resolution.

The new logical reference is a roughly 323px door, 144px counter front, approximately 230px visible full human silhouette and ~35px cat silhouette. Human atlas frames display at 248px including transparent padding; Mimo retains the approved 384×240 atlas, 0.20 scale, animation poses, body, movement and camera field of view. Darwan Mama and Ifti now stand behind reception/sorting furniture rather than appearing as miniature figures in front of it. Warm grading and restrained contact shadows match the existing window light.

The native 2172×724 lobby master is retained byte-for-byte. It is arranged as continuous **world-anchored** 1620×540 architectural bays. Full-height marble jambs and matching floor thresholds separate the wings instead of exposing a checker/ceiling discontinuity. Counter fronts are explicit named-frame foreground layers above the clerks and below Mimo, giving coherent occlusion on the walking plane. Foreground planters use traced silhouette geometry masks, not opaque rectangular wall/floor crops. Offscreen static architecture and masked planters are culled in logical world coordinates. Every use of the full plate explicitly selects __BASE, preventing a cropped atlas frame from becoming the background after slicing. Fictional side-on geometry and decorative materials reuse the approved Bangladesh marble/window/furniture reference direction; no private architectural plan is exposed or claimed exact.

The main bell now hangs from a supported bracket/mount. Optional shelf platforms have wall brackets and unchanged collision tops. Parcel and destination symbols remain redundant to color, while floating oversized names are replaced by compact desk plates and contextual interaction prompts. Scenery covers the full route, including the practice area; optional platforming geometry and all collision tuning are preserved.

Lobby-only raster density is bounded at 1–2× and follows viewport/DPR. The camera zoom changes by the same factor, preserving a **960×540 logical view**, world coordinates, fixed-step integration and input responsiveness. The actual desktop backing canvas is 1920×1080; portrait is 1440×810 in the reviewed device emulation. Software WebGL uses a 1× fallback instead of forcing a costly 4× pixel workload. Linear sampling, image smoothing and semi-realistic antialiasing remain enabled. Returning to the menu or Chapter 1 restores the previous render size and zoom. No source image was sharpened or artificially regenerated/upscaled.

The source assets do not gain invented detail: density removes the unnecessary low-resolution intermediate raster where the existing atlases have enough texels. Hardware GPU rendering and physical-device performance remain separately unverified. [Live composition/render sizes](chapter-two-production-qa/composition.json) · [asset audit](chapter-two-production-qa/asset-audit.json).

| Before | After |
|---|---|
| [Original small keeper/composition](chapter-two-production-qa/before/desktop-composition.png) | [Corrected keeper, counter and Mimo](chapter-two-production-qa/desktop-composition.png) |
| [Challenge ignores Escape/P](chapter-two-production-qa/before/desktop-escape-pause-ignored.png) | [Recoverable challenge with exit](chapter-two-production-qa/desktop-darwan-form.png) |

## Interface, Bangla and coherent chapter play

The lobby reuses Chapter 1’s StreetOverlay, minimalist objective/progression HUD, pause/settings, saved accessibility and touch controls. The HUD now uses bounded grid columns, wrapping and safe-area insets. Echo Meow appears contextually near the main bell or high resonator rather than permanently taking space at the entrance. The user’s exact clipped screenshot framing was not reproduced at the inspected baseline viewport; the before audit recorded in-bounds HUD rectangles. Narrow layouts were still hardened and every visible control was checked against actual viewport bounds.

The chapter follows one sequence: arrival and short introduction → keeper’s two-step pass → Echo Meow on the mounted bell → cloth delivery → upright tea handling → stable book stack → Ifti’s combined parcel/stamp check → persistent Pounce unlock → optional safe three-ring practice → Chapter 2 ending. The optional shelf/chime route uses ordinary jumps and the already earned Echo Meow. Each action saves through the existing compatible checkpoint schema; wrong answers keep inventory and correct progress. Static visual diagrams teach paws, matching symbols, upright cups and stable books without new timer gates. Hard inspection keeps its optional ledger assistance.

Bangla remains default. Chapter-specific opening, keeper, Ifti, feedback and ending text are shorter and character-specific: Darwan Mama’s register humor, Ifti’s mock certification and Mimo’s food-first thoughts. Existing choice labels and symbolic rules remain understandable and compatible with the authored challenges. Ambient lines no longer give both NPCs the same voice. No recorded actor/real-person voice was supplied or synthesized; essential dialogue remains captioned. Native editorial acceptance remains an owner review item.

The existing atomic Chapter 1 completion/handoff, portal cinematic, matching lobby entrance and approved introduction are preserved. Legitimate chapter selection, Continue, save export/import, previous partial saves, Pounce cooldown/collision and checkpoint restoration remain in regression coverage. Replay does not erase the higher campaign reward. The permanent Chapter 1 scene/controller/audio/save/map files are unchanged by hash in this pass.

## Actual QA and audio

Production check passes: identity/secret checks, two maps with zero warnings, TypeScript, **131 unit tests** and the ordinary production build. Complete Canvas regression: **72/72 (4.5m)**. Final AUTO/focused checks: **13/13 (1.3m)**. [Exact scope and earlier attempts](chapter-two-production-qa/verification.json).

Final local evidence includes [desktop motion frames](chapter-two-production-qa/desktop-motion-review.png), [portal transition frames](chapter-two-production-qa/portal-motion-review.png), [portrait frames](chapter-two-production-qa/mobile-motion-review.png), [landscape frames](chapter-two-production-qa/mobile-landscape-motion-review.png), [Bangla inspector](chapter-two-production-qa/ifti-bangla.png), [Bangla reward](chapter-two-production-qa/reward-bangla.png) and [Bangla ending](chapter-two-production-qa/ending-bangla.png). Full recordings remain in the local QA motion folder; no private media was uploaded for this review.

The actual production build was also served locally for desktop chapter completion and mobile portrait/landscape inspection. Desktop recording uses native movement, interactions, all required parcels/stamps and Pounce through completion; only a legitimate Chapter 1 prerequisite summary is seeded in that isolated context. Portal close-up captures use an explicitly identified late-checkpoint fixture; the full native Chapter 1 regression separately proves the normal route. No owner browser profile or saved campaign was cleared.

The 3 composition layouts report zero horizontal overflow, in-bounds HUD controls, consistent logical view, successful challenge pause/resume/escape and restored walking. The broader review has 21 screenshots and no recorded page exceptions. Screenshots and recordings were inspected for scale, foreground alignment, sharpness, contextual props, UI bounds and animation. Earlier review caught an incorrect default cropped frame, a renderer-cleanup ordering bug, a bay/floor join and an opaque planter-crop matte. These were corrected and rechecked before final acceptance evidence. Intermediate QA is preserved externally at F:/Khadok-Recovery/chapter-two-production-qa-before-seam-fix-20261229. Passing these checks does not constitute artistic approval.

Actual original lobby audio was recorded through the existing graph: **36.18s**, peak **-17.45 dBFS**, **0 clipped samples**, 79 observed walking-footstep cues. Music, room/fan bed, paper/parcel/stamp, Pounce and reward feedback retain the three-bus architecture and saved gains. Pause/mute/resume and independent controls are tested. No new soundtrack, protected music, reference-video audio or voice impersonation was added. [Recording](chapter-two-production-qa/actual-lobby-audio.webm) · [measurements](chapter-two-production-qa/audio.json). Measurement is separate from subjective listening.

Key evidence:

- [Chapter 1 ending/transition](chapter-two-production-qa/19-chapter-one-complete.png) · [automatic Chapter 2 arrival](chapter-two-production-qa/20-direct-transition.png)
- [Full lobby composition](chapter-two-production-qa/03-lobby-mimo.png) · [Darwan encounter](chapter-two-production-qa/04-darwan.png)
- [Mounted Echo bell](chapter-two-production-qa/05-echo-practice.png) · [tea puzzle](chapter-two-production-qa/08-tea-handling.png) · [book puzzle](chapter-two-production-qa/09-books-handling.png)
- [Corrected architectural join](chapter-two-production-qa/bay-junction.png) · [planter silhouette occlusion](chapter-two-production-qa/planter-occlusion.png)
- [Ifti challenge](chapter-two-production-qa/10-ifti-inspection.png) · [Pounce](chapter-two-production-qa/12-pounce-active.png) · [completion](chapter-two-production-qa/13-chapter-complete.png)
- [Mobile portrait HUD](chapter-two-production-qa/14-mobile-gameplay.png) · [landscape HUD](chapter-two-production-qa/16-landscape-gameplay.png)
- [Actual chapter play recording](chapter-two-production-qa/motion/desktop.webm) · [browser inspection](chapter-two-production-qa/inspection.json)

## Performance against the approved Chapter 1 baseline

Two separate 90-frame samples per chapter/viewport/renderer, with no concurrent browser suite. Frame and dispatch times are milliseconds; simulation is steps/second. The comparison uses the retained Chapter 1 refinement measurements, not a newly invented baseline. Physical phone, display and speaker latency are not measured by browser emulation.

| Chapter | Viewport | Renderer | Median baseline → now | Current p95 | Simulation | Input to observed motion |
|---|---|---|---|---|---|---|
| 1 (control) | Desktop | canvas | 16.7–16.7 → 16.7–16.7 | 16.7–16.8 | 60.0–60.7 | 32.0–33.5 |
| 1 (control) | Desktop | auto | 66.6–66.6 → 83.3–100.0 | 100.0–116.7 | 58.4–60.8 | 79.9–85.3 |
| 1 (control) | Pixel 7 emulation | canvas | 16.7–16.7 → 16.7–16.7 | 16.7–16.7 | 60.7–60.7 | 32.2–32.3 |
| 1 (control) | Pixel 7 emulation | auto | 49.9–50.0 → 50.0–66.5 | 66.7–66.7 | 60.6–60.6 | 50.6–58.8 |
| 2 | Desktop | canvas | 16.7–16.7 → 16.7–16.7 | 16.7–16.7 | 60.0–60.7 | 33.5–34.3 |
| 2 | Desktop | auto | 83.3–83.3 → 116.6–116.7 | 133.3–133.4 | 52.5–52.6 | 89.5–119.4 |
| 2 | Pixel 7 emulation | canvas | 16.7–16.7 → 16.7–16.7 | 33.3–33.4 | 60.0–60.6 | 26.5–34.0 |
| 2 | Pixel 7 emulation | auto | 66.6–66.7 → 83.3–83.3 | 100.0–100.0 | 60.3–60.7 | 69.4–73.6 |

Canvas remains the recommended renderer on this host. Its median stays near 16.7ms, but the final mobile Canvas p95 is higher than the baseline, and the software-WebGL Chapter 2 measurements are slower than the approved baseline. This is a recorded performance limitation, not a claim of unchanged frame delivery on every renderer. AUTO uses SwiftShader software graphics here; compatible operation is distinct from physical GPU performance. Both the increased Canvas backing sizes and unchanged logical view are recorded in [all 16 samples](chapter-two-production-qa/performance.json). Physical-device and hardware-GPU acceptance remain outstanding.

## Preservation, runtime and publication gate

The full pre-pass snapshot contains **667 files**, with **0 missing** after this work. All **77 existing runtime artwork files** and 25 frozen Chapter 1/controller/physics/audio/save/map files remain unchanged. External archive: F:/Khadok-Recovery/chapter-two-production-before-20261229/working-tree.tar, 318,226,944 bytes. Test-Path remains zero bytes and local. [Preservation](chapter-two-production-qa/preservation.json) · [complete Git/current-pass review](chapter-two-production-qa/git-review.json).

Windows runtime: Node **v26.15.1**, npm **11.21.3**, existing installed dependencies, canonical port 5210. No unnecessary dependency reinstall or persistent PATH/PowerShell policy change. Temporary QA previews use their own ports and isolated saves, then stop. The owner-facing launch command is **npm.cmd run local**. Different ports/domains still have separate browser storage; use the preserved export/import UI if transferring an older origin’s progress.

Ordinary production output: 47 files, 4951098 bytes, 0 raw-reference matches, 0 tracked private-reference files, 35 metadata-audited runtime WebPs. QA evidence/contact sheets/source masters are now excluded from Git/deployment while remaining on disk. The complete recovered source/assets/tests remain uncommitted and are reviewed as one proposed release candidate.

Vercel configuration is prepared for Vite → dist; a real cloud Preview has not been initiated. The starter’s documented naming/redistribution conditions and public human-likeness permissions remain unresolved publication blockers, alongside owner visual/editorial/listening and physical-device acceptance. [Publication review, source links and proposed commit summary](PUBLICATION_REVIEW_2026-12-29.md). Approval is required before commit/push/deploy, preview promotion, main modification or Chapter 3.
