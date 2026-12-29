# Chapter 2 definitive edition provenance

## Homely cast revision — 29 December 2026

New sibling assets `keeper-homely-v2.webp` and `ifti-homely-v2.webp` plus six `*-homely-portrait-N.webp` files are derived through the authorized built-in image editor. The owner's latest supplied Iftee reference governs face/glasses/hair/outfit; private lanyard/badge/event text is omitted. Keeper derives from the existing approved keeper atlas, with facial/edge refinement and the same ledger/poses. Three equal cells are normalized to the established 320×640 frame contract; portraits use matching derived faces. Native PNG masters remain ignored/local. Alpha validation found 1,021,750 transparent pixels in the Iftee master and 878,243 in the keeper master before runtime conversion. All 77 previous runtime art assets remain unchanged. [Review and actual captures](../CHAPTER_02_HOMELY_REVIEW.md). Local derived-art authorization does not grant public likeness/publication acceptance.

## Current composition pass — 29 December 2026

The later production review changes runtime placement and raster density, not source artwork. All existing WebP files remain unchanged. The native lobby plate is now placed in world-anchored 1620×540 bays; its source rectangle (170,422,490,187) supplies the counter front and (658,65,82,535) a marble seam pier. Full-plate instances explicitly select `__BASE`. Counter fronts occlude clerks while Mimo walks in front. Human frames now display at 248 world pixels including padding, with warm grading; Mimo stays at the approved 0.20 scale. The former 112px human size and independently panning plate described below are historical.

Source detail is used through a bounded 1–2× lobby backing raster with matching camera zoom and unchanged 960×540 logical view. A 1× software-WebGL fallback avoids an excessive pixel workload. Scene shutdown restores the earlier render dimensions. Static SVG challenge diagrams and bracket/mount geometry are original code-authored interface/scene primitives, not edited private photographs. No new generative service, image upload, music or voice was used for this pass. Reference colors/materials were checked locally against the supplied marble-elevator and corridor panels; gameplay geometry remains fictionalized.

Final visual review added a full-height marble jamb and matching floor threshold at each bay join instead of leaving an exposed checker/ceiling discontinuity. The source threshold rectangle is (658,495,82,105). A (0,546,85,112) planter crop uses a traced pot-silhouette geometry mask, so its rectangular wall/floor background cannot paint over the join or Mimo. This is runtime scene compositing from the unchanged original master. Static architecture and foreground props are horizontally culled outside the logical camera view, including offscreen stencil masks. The reverse portal is positioned beside the planter rather than over its pot. Earlier rectangular crop iterations are preserved in the external QA iteration archive.

[Actual scale/rendering review and evidence](../CHAPTER_02_PRODUCTION_REVIEW.md). Existing likeness/publication caveats below remain applicable.

The owner's continuing authorization permits the built-in image editor to use supplied cat and human photographs for derived artwork. Raw photographs remain ignored and excluded from production. Public identifiable-likeness approval remains separate.

## Lobby

Built-in imagegen output `exec-8bfab182-1c63-4d5f-a335-b518bc217087` used the supplied `marble_elevator.jpg` and `corridor.jpg` as material/color references. The direction requested a 3:1 cinematic semi-realistic painted Bangladesh apartment lobby: brown veined marble columns/lower panels, pistachio plaster, diamond-checker floor, reflective doors, green metal windows, plants, wood reception/sorting furniture and warm left light. It explicitly requested fictional side-on geometry, no actual access layout, people, animals, text, logos, address details or controls. The generated 2172×724 master is archived as `chapter-two-edition-lobby.png`.

`scripts/export-chapter-two-edition.mjs` exports `lobby-edition-hd.webp` at native resolution and WebP quality 0.95. Its display size remains 1620×540; camera panning uses **displayWidth**, keeping the entire viewport covered. Original environment and art remain as sibling files. Independent gameplay props, contact shadows, particles and optional shelf surfaces are layered in the scene. The full floor plate replaces the old repeated visual tiles while retaining their separate collision bodies.

## Cast

Mimo reuses the approved Chapter 1 ten-pose **384×240** atlas and `catPose`, with scale 0.20 and the same fixed-step `KhadokPlayer`. No new Mimo generation or resampling was needed. The original controller, Pounce state/timing and Chapter 1 scene remain unchanged.

Darwan Mama and Ifti reuse the already archived **2172×724** `identity-lobby-clean.png` master, inspected alongside the approved portraits and genuine Ifti close-up/outfit references. The first three full-body poses are Ifti's checked shirt/glasses/curly hair; the last three are the fictional grey-moustached olive-shirt keeper. Their existing three portraits remain matched. No photograph exists or is claimed for the fictional keeper.

The export selects the largest opaque connected silhouette per cell, discards exterior residue, packs at one common scale (~0.907 source-to-output, not upscaled) with transparent padding and a stable foot anchor, and encodes WebP quality 0.98. Each new body sheet is **960×640**, containing three **320×640** cells. Runtime body height remains approximately 112 world pixels. This is a higher-detail export from genuine larger existing masters, not restoration of detail through enlargement. It retains discrete greeting/explanation/approval poses rather than claiming a skeletal rig or continuous face animation.

No recovered source or art file was overwritten. All production WebPs are checked for EXIF/XMP, and raw reference hashes are checked against the normal build. Asset dimensions, exact bytes and live frame metadata belong in `../chapter-two-edition-qa/asset-audit.json` and the final report.

## Audio

The existing original procedural Web Audio lobby score, room/fan bed, footsteps, paper/parcel/stamp feedback, Echo Meow, Pounce rush and reward/practice chimes are retained through the approved three-bus mix. This task does not claim new recorded speech or a new composed soundtrack. Captioned dialogue avoids real-person voice imitation. Actual captured output is measured separately from subjective listening.
