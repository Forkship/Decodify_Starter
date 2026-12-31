# Chapter locks and rooftop handoff ? final local pass

31 December 2026. Branch: feature/khadok. No commit, push or deployment.

## Changes

- Later chapters keep their existing progression guards and now show a decorative lock and dashed disabled styling. Fresh campaigns can play only Chapter 1. Earned older saves retain their valid unlocked chapters and fish; this pass does not erase progress.
- The normal kitchen escape now pauses briefly on the rooftop, then enters an authored 24-second animated memories montage and the chase introduction automatically. Choosing rooftop exploration cancels that automatic departure. The paw-print route on the right also departs directly, and its interaction prompt supports keyboard and touch.
- Explicit departure from the roof starts the montage even when a prior Part II run exists. Menu Continue still resumes the latest Part II checkpoint. Departure saves before loading, rejects a failed transaction, guards repeated activation, releases held input, and provides retry/explore recovery if loading fails.
- Lady Don uses four new smoke-reaction poses: surprise, shielding her face, coughing and looking for the cats. The bottle arcs toward her upper body; expanding smoke drifts and fades. Reduced-effects mode uses a quieter static cloud and no coughing shake. The smiling surrender pose is reserved for the later victory context.
- The montage now uses the current Lady Don appearance. Running-pose aspect ratio is corrected. Existing scenery, music, independent actors and original authored shots remain in place; montage frames are not screenshots of gameplay.
- The approved high-resolution rooftop is preserved. Rest mat, grounded shadows, subtle lights and paw-print wayfinding remain; rooftop signs use larger source glyphs at a fixed world scale. Screenshot review caught an oversized Canvas label caused by setResolution(3); the corrected implementation keeps Phaser text resolution at 1 and scales 48px glyphs down to the intended 16px logical size. A frame-size regression guard covers both signs.

## Verification

Production submission check: PASS, including five level validations, TypeScript, 212 unit tests and production build. Log: boli-qa/latest-release-check.log.

Browser regression: 155/155 passed in 14.2 minutes. Log: boli-qa/latest-full-browser.log. Final targeted changes: 9/9 passed, including the additional automatic-rooftop-arrival scenario, every sequential chapter-unlock step, smoke reactions, montage pause/resume, rear pursuit, rotated mobile controls, and keyboard/touch final duels. Log: boli-qa/latest-handoff-followup.log (explicit native exit code 0).

Desktop and rotated-phone Bangla captures show no page errors or horizontal overflow; the full backdrop frame is retained. Evidence: boli-qa/handoff-layout-review.json, handoff-desktop-roof.png, handoff-phone-roof.png, handoff-desktop-rescue.png and handoff-phone-rescue.png. The roof label correction was visually inspected after recapture. The final label regression passed (1/1; explicit exit code 0): boli-qa/latest-roof-label-check.log. The corrected source passed the complete production submission check again (212/212 units, five maps, TypeScript and build; explicit exit code 0). The recaptured visual script also exited 0. Across the full run and targeted follow-ups, 156 distinct browser scenarios passed.

## Practical limits

Desktop Chromium and emulated mobile sizes are the current review targets. No new physical Android/iPhone or hardware-WebGL benchmark is claimed. Character work remains detailed 2D pose animation rather than a fully rigged 3D simulation. Vite reports its existing chunk-size warning. Absolute absence of bugs cannot be guaranteed by automated testing.

## Local launch

Use PowerShell in the repository:

~~~powershell
npm.cmd run dev -- --host localhost --port 5210 --strictPort
~~~

Open http://localhost:5210/?renderer=canvas . Keep this address consistent because browser saves belong to their origin. No execution-policy change or dependency reinstall is required.

## Git preparation

Whitespace validation exits 0, with no whitespace errors and no tracked deletions. HEAD remains 06c86f68ee3c5f3527797efbeb4950c4e799cdc7 on feature/khadok. Local snapshot: boli-qa/latest-pre-push.json. Source changes, derived artwork, tests and reports remain uncommitted for the owner's review. No push or deployment was performed. The local address responds HTTP 200.
