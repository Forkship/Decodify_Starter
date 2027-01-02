# Transition reliability and shorter runner revision

## Implemented

Persistent DOM handoff covers now survive the old scene shutting down and the new scene preloading, for Chapter 2 to 3, Chapter 3 to 4, Chapter 4 to 5 and rooftop to Part II. A Canvas snapshot or approved cover image remains visible with a progress bar. A stalled load offers reload recovery after 20 seconds. The cover clears after the target scene creates and two animation frames pass; target asset-failure recovery remains available. Existing saves are retained before handoff. Chapter 1 keeps its existing portal loading cover.

The fifth-floor completion card has a 600px maximum border-box width, restrained heading, concise text sizing, a primary onward action and a compact grid of secondary actions. A small-height layout scrolls within the screen. The bonus shelf route uses slim wall-mounted timber ledges, proper brackets, contact shadows and preserved collision dimensions.

The memories montage now runs 16 seconds with twelve edited story beats. Backgrounds remain independent from moving actors; no gameplay screenshots are used. Travel-driven stride frames, jump poses, planted shadows, restrained grading and brief original captions replace oversized continuous walk cycles. The current Lady Don appearance remains consistent.

Runner saves keep their existing route timeline and fish, while the real-time pace is faster. New no-plane runs reach the helicopter in about 81 seconds and finish the chase in roughly 117 seconds; plane boosts shorten this further. The optional seeded pickup offers a roughly five-second automatic flight, no lane tasks or fish targets, rising launch, warm boost trail and a brief ground-landing safety window. Obstacles return before the helicopter. Legacy long-flight saves land safely when resuming in helicopter territory.

Lady Don is larger in the foreground; her screen position keeps her behind the cats instead of appearing to carry them. Low slides compress the cats' silhouettes at ground level. Tom-toms steer into their final collision lane early with a projected cue and hold it for the remaining preview. Pooled props reset angle and origin to avoid inheriting earlier actors' transforms. Every scheduled obstacle row retains a safe lane.

The helicopter entrance adds a short bounded shake and localized fire/dust effects. Reduced effects removes the shake and particles. The helicopter-only encounter still suppresses ordinary street actors. After it ends, the route advances to a short night approach and the tired arrival at the arena, replacing the old long remaining road. Existing boss music and finale are preserved.

## Artwork and limits

The new paper plane uses a textured transparent sprite from the built-in image generator. Source and exact prompt: asset-sources/PAPER_PLANE_PROVENANCE.md. Approved illustrated streets and the real port photograph are preserved; this revision does not claim all scenery is photographic or the characters are rigged 3D models. Desktop and emulated mobile are the test targets; no physical-device guarantee is implied.

## Verification

214 unit tests passed, including optional flight duration, landing before the helicopter, old-save handling and a no-plane short-route simulation. The final production submission check passed with explicit exit code 0, including five maps, TypeScript, all 214 unit tests and production build (boli-qa/rework-final-check.log). The complete 159-case browser run passed 156 cases; the three remaining checks were a duplicate button locator in the new handoff tests and an outdated chapter-menu caption expectation. The corrected 34-case follow-up passed all cases (boli-qa/rework-followup.log). A later 13-case final visual/reliability pass passed 11 cases; its two newly added tests needed to wait for the runner model and use the existing Try again action label. The corrected five-case recovery suite passed all five (boli-qa/rework-recovery-final.log, exit code 0), including actual plane landing, blocked-destination-art recovery, and delayed desktop/mobile handoffs. Together these runs cover 163 distinct browser scenarios.

The earlier targeted pass also caught the inactive completion-style hook and an outdated fixed plane-pickup fixture; both were corrected. No failing application assertion is being hidden or skipped. Browser runs used one worker and Canvas; mobile checks are emulated. The Vite chunk-size warning remains. Local visual captures are ignored by Git and retained in boli-qa.

## Visual review

The shelf screenshot exposed oversized Canvas sign rasters. Labels now render 45px source glyphs at one-third world scale, retaining crisp edges and the intended 15px logical size. Bonus shelves use timber ledges and brackets. The completion card is 560px wide at most, uses a sans-serif heading, shorter original dialogue and four actions; the redundant Leave for now action is removed while keyboard Escape and the explore action remain available.

The enlarged pursuer initially overlapped the cats in a preview; her foreground position was moved behind them before delivery. The montage rescue now shows Lady Don shielding/coughing and a small local smoke cloud. Its captions follow the new 16-second edit rather than the earlier timeline. The plane uses its own high-resolution transparent sprite and a separate contact-shadow layer below the cats. Old long-flight checkpoints are normalized into safe ground play without deleting fish or earned abilities.

## Continuous journey and final recovery checks

An uninterrupted desktop Canvas run used native keyboard steering from the chase start through the optional plane, ground landing, helicopter, midnight approach, tired arrival and live final arena. It reached the fight in 119.852 seconds. Plane boarding was at 49.895 seconds, landing at 54.950 seconds, helicopter entry at 73.117 seconds and arena arrival at 119.389 seconds. No page errors or failed state occurred. Original campaign fish (11), earned Vanish and one runner instance were preserved. Median measured frame rate was 59.66 FPS, with a tenth percentile of 57.78 FPS on this local headless test machine. These figures are not a phone performance claim. Evidence: boli-qa/rework-continuous-journey.json and rework-journey-1.png through rework-journey-7.png.

The outer-lane plane pickup received an additional smooth takeoff/landing alignment fix. Its targeted browser test passed (1/1, boli-qa/rework-outer-lane.log). Plane steering stays inactive during the ride; a seeded lane is selected for landing, with a short safety window.

A failed deployed scene module must not retry the cached failed import in the same page. Chapter handoffs and the Part II menu now offer fresh-document destination retries, using the saved chapter/run. Two blocked-chunk tests passed (2/2, boli-qa/rework-deployed-chunk-recovery.log), covering Chapter 5 and the saved Part II route. The complete six-case handoff/recovery group also passed before the menu case was added (6/6, boli-qa/rework-final-reliability.log). The latest full submission check passed after these changes (214 units, TypeScript, five maps, build, explicit exit code 0).

The desktop and rotated-phone visual scripts exited 0 with no page errors or horizontal overflow; each scene was inspected from saved isolated browser contexts, without overwriting the owner's real campaign. Captures: rework-completion-desktop.png, rework-completion-phone.png, rework-desktop-shelves.png, rework-phone-shelves.png and the twelve chase/plane/helicopter/montage views listed in boli-qa/rework-visuals.json.

## Delivery

The owner explicitly authorized committing and pushing the completed revision directly to main. Private reference photographs, generated source masters outside the runtime graph, QA captures, local logs and build output remain excluded. Runtime paper-plane artwork and its provenance are included. Physical Android/iPhone and a new hardware-WebGL benchmark were not performed.
