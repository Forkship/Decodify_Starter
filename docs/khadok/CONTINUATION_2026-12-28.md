# Continuation record — Chapters 1–2 identity review

Current branch: `feature/khadok`; HEAD remains `1e06c42a69cc6361f82a153748e02f58a958d3a3`. All implementation remains uncommitted and unstaged. No reset, clean, push, deployment or main modification occurred. Chapter 3 must not begin without owner approval.

The normal production review build is running locally at http://localhost:4318/?renderer=canvas. Read [the final Chapters 1–2 review](CHAPTERS_01_02_FINAL_REVIEW.md), [progress](PROGRESS.md), chapter reports and the production template before further work. The current milestone is owner inspection, not additional chapter development.

Verified: two shipped maps with no warnings, TypeScript, 103 unit tests, normal production build, full Canvas browser suite 50/50 (3.8 minutes), AUTO checks 8/8 (1.1 minutes). The focused timed Bangla test passed three consecutive runs. Production entry assertions cover direct/old-campaign/regression URLs, Bangla default, modal focus wrapping, reduced motion, zoom allowance, zero overflow and no external requests. Sixteen performance samples retain approximately 60 FPS/60Hz simulation in Canvas; AUTO uses SwiftShader and is slower. No runtime source changed after these final regression gates; remaining updates are documentation/evidence.

The latest working-tree backup is `F:/Khadok-Recovery/identity-before-20261228-144146/working-tree.tar`. Its extracted comparison lives at `F:/Khadok-Recovery/identity-preservation-inspection/`. All 357 baseline files are accounted for at original/audited moved paths, all 53 pre-pass runtime art hashes match, and physics tuning matches. `Test-Path` is still zero bytes, consistent with a terminal artifact and deliberately retained. Duplicate intermediate motion captures were moved intact to `F:/Khadok-Recovery/identity-video-iterations-20261228/`; final named clips remain in the review evidence folder.

Private references remain ignored under `.khadok-references/`; no raw reference is tracked or found in dist. The owner explicitly authorized image-editor photo inputs for derived artwork. Public likeness release remains separate. The new cover is a photo-derived composite and characters use 2D pose atlases; no untouched-photo/3D-rig claim is made. Starter redistribution/contest naming permission remains unresolved before publication. Local audio clips contain actual chapter output and were measured for levels/clipping; subjective listening remains an owner check. Physical devices, native Bangla editorial review and likeness acceptance are also open.

Production no longer registers the predecessor campaign. It survives in `tests/harness/`, compiled only in `--mode e2e` and activated only by `?regression=physics`. Always rebuild with ordinary `npm.cmd run build` after browser testing before presenting a review build. `scripts/audit-khadok-entry.mjs` proves that this query cannot launch the harness in normal production. Reusable world/controller/physics/camera/input/save/audio/accessibility infrastructure is retained.

Node/npm are available through a process-local PATH on this host:

```powershell
$env:Path='F:\Khadok-Recovery;'+$env:Path
$env:TEMP='F:\Khadok-Recovery\temp'
$env:TMP=$env:TEMP
npm.cmd run check
$env:DECODIFY_E2E_CANVAS='1'
npm.cmd run test:e2e
```

Stop only the project's currently owned preview process before Playwright starts its preview server; simultaneous Vite previews of this project conflict even on separate ports. Do not terminate unrelated processes. Clear the Canvas environment variable for AUTO checks. To restore the owner review build, run the ordinary production build, then `npm.cmd run preview -- --port 4318 --strictPort`.

Evidence/reports can be regenerated using the named review, motion-inspection, entry-audit, production-audit, preservation-audit, profile and documentation scripts. The one-time migration scripts are archived as `.txt` under `docs/archive/migrations/`; do not execute them again. Re-exporting art requires both `export-identity-art.mjs` and then `export-clean-strips.mjs` so intermediate body strips are not substituted for cleaned exports.
