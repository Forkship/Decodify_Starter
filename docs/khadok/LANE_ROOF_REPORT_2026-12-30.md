# Shared-lane running and rooftop follow-up

The owner's screenshot exposed two presentation problems that the earlier camera revision had not resolved: the cats' rear atlases still pointed diagonally right, and Tuktuki's offset placed her outside the selected lane. The new revision uses straight rear running/jump/crouch artwork and a shared-lane projection. Both complete sprite bounds fit between that lane's dividers through steering and in either outer lane. The cats are smaller, separated within the lane and grounded by individual shadows. The collision model, lane timing, earned abilities and route remain unchanged.

The new cat atlases are versioned siblings; prior graphics remain intact. [Built-in editor provenance and prompts](asset-sources/LANE_ROOF_PROVENANCE.md). Roadside boards now have larger main lettering, fewer text layers, high contrast and full opacity. Their projected size increases on portrait displays. Distant scenery naturally remains smaller; nearby sign readability is reviewed in the actual game.

## Chapter 5 and the rooftop

Vanish is still earned when Tuktuki rescues Mimo, then used to escape to the roof, as the approved story requires. An already-earned permanent ability remains available on chapter replay. A fresh campaign must not have it before the rescue; focused tests verify both conditions. The misleading part of the screenshot was the kitchen's post-rescue practice sharing rooftop celebration controls and dialogue. Dance is now rooftop-only, and escape banter tells the cats to leave quietly before celebrating. Kitchen instructions point to Vanish and the stair door.

The approved rooftop background now has a resting mat, a localized adda sign, paw-print wayfinding and a clear onward marker for Part II. Mimo's optional dance has a delayed matching Tuktuki response; movement cancels celebration. The rooftop supports normal pause/visibility interruption and safe rotation pause. Existing three hearts, fish, save schema and guarded Part II handoff remain intact. No automatic replay clears the owner's progress.

## Verification

- Project check: **199 unit tests / 30 files**, five maps, TypeScript and production build pass. Three new geometric cases sweep both cats' complete bounds through all lane positions at desktop, portrait and wide-phone aspects. Existing full-route model assertions remain. An initial three-route simulation hit its generic five-second timeout during host load; that stress case retains every assertion with a specific 20-second budget.
- Focused Canvas browser coverage: **34/34 pass**, including shared-lane keyboard/touch steering, fresh Vanish gating, post-rescue kitchen escape, rooftop-only dance and direct Part II entry.
- Full Canvas suite: **140/141 initially pass**. The failed portal test dereferenced a scene before initialization completed. A follow-up exposed the same unsafe wait in another portal test; all three initial-scene waits are now guarded. **All five portal cases pass** after correction. The other nine cases in the final Canvas follow-up pass, including the two new lane/rooftop cases and all cinema/steering/rotation cases. Together the runs cover **all 141 distinct Canvas cases**. Failure logs remain in `lane-roof-qa/` with corrected results; no product progression assertions were removed.
- Automatic renderer: **34/34 affected checks pass**.
- Explicit WebGL: **18/18 affected checks pass**, including full bounds on desktop/touch, rooftop handoff, native actions, retry/reload, orientation and the saved ending. The kitchen test driver now honors an explicit WebGL selection so the rooftop check exercises that renderer too.
- Installed Firefox **162.0.2**: native pointer/keyboard helicopter inputs, pause, reload, all nine cooperative targets and ending restoration pass in an isolated QA profile. This is targeted fixture coverage, not a full Firefox campaign claim.
- Actual Bangla visual review: **21 kitchen/rooftop scenes across desktop, portrait and landscape**, plus settings screens and runner-route staging. All visible controls fit the viewport with at least 44 px height, no horizontal overflow and no browser errors. The rooftop rest spot, correct phase backdrop, escape-specific dialogue and rooftop celebration were inspected. Portrait kitchen play retains its existing landscape suggestion rather than changing the approved platforming camera.

Isolated fixtures, full native browser journeys and physical-device testing are distinguished. Earlier reports remain historical rather than being relabeled as evidence for the new work.

## Production performance and visual review

Measured sequentially on the final normal production preview, without recording or another browser suite. The runner uses **32 × 90-frame samples** across residential, helicopter, night and ending points on Canvas/AUTO desktop/mobile emulation. The rooftop adds **8 × 90-frame samples** with the rest area actively explored. Total: **40 samples / 3,600 frames**.

All runner and rooftop sample medians were **16.7 ms (about 60 FPS)**. Worst runner sample p95 was **33.3 ms** on desktop and **16.8 ms** on mobile emulation; all rooftop p95 values were at most **16.8 ms**. Runner native key-event-to-rendered-frame p95 was 17.1 ms (Canvas desktop), 17.0 ms (Canvas mobile emulation), 15.3 ms (AUTO desktop) and 13.7 ms (AUTO mobile emulation). These are browser event measurements, not physical touchscreen latency. Runner coarse JS heap samples were about 14.5–18.4 MiB, with at most nine pooled encounter objects; this is not total process/GPU memory or a proof of no leaks. Results: `performance.json`, `performance-summary.json`, `roof-performance.json`.

The final runner presentation is also reviewed at **36 staged desktop/portrait/wide-phone scene points**, in addition to the 21 kitchen/rooftop scenes. Both complete cat sprites fit one lane, face forward and retain separate grounded shadows. Boards have readable nearby headings. Distant street text naturally becomes smaller with perspective; it is not represented as readable at every depth. No physical Android/iPhone device was available; mobile claims refer to browser emulation. The older installed software-GPU fallback remains intact, and forced WebGL compatibility is verified separately from the 60 FPS Canvas/AUTO measurements.

## Complete native journeys

Keyboard finished in 564.952 seconds and emulated portrait touch in 565.365 seconds. Each started from an isolated earned rooftop save, with no model writes after entry. Both completed the 510-second chase, used all abilities and helicopter actions, cleared nine targets and saved the shared ending without browser errors. The 29 recorded frames show the pair facing forward across all lanes. Distant poster subtitles remain small on phones. Desktop recording reduced frame rate below the separate benchmark. Physical phones were not tested.

## Local preservation

Baseline backup: `F:/Khadok-Recovery/lane-roof-20261230/before.tar`. Preserve all prior tracked/untracked files and source masters. The work stays on `feature/khadok`, with no reset, clean, commit, push or deployment. Owner launch remains `npm.cmd run local` at **http://localhost:5210/?renderer=canvas**.

The final audit verifies **663/663 baseline files still present**, all **136 earlier art/font files** and **four supplied recordings byte-identical**, earlier Chapter 1–4 scenes unchanged, and the runner model/base player/physics unchanged. All edits to existing files are within the declared source, test and documentation scope. HEAD remains `06c86f68ee3c5f3527797efbeb4950c4e799cdc7` with an empty index. The original empty `Test-Path` terminal artifact remains preserved.

The normal production build has **96 files / 33,724,213 bytes**, no raw reference-photo binary matches, no private/test-preview entry points and no runtime WebP EXIF/XMP. All 33 private reference files remain untracked. New generated-source PNGs and QA recordings stay outside the production graph. Detailed records: `preservation.json`, `production-audit.json`, `webp-metadata.json` and `art-exports.json` in `lane-roof-qa/`.

Local review archives and SHA-256 hashes are listed in F:/Khadok-Recovery/lane-roof-20261230/after-manifest.json.
