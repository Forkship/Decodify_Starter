# Chapters 1–2 publication review — 29 December 2026

## Chapters 1?2 milestone preserved; Chapter 3 authorized locally

Verified Chapters 1?2 were committed and pushed to origin/feature/khadok as **06c86f68ee3c5f3527797efbeb4950c4e799cdc7** after the owner supplied the repository-local Git identity and explicitly instructed the push. The remote hash matches. Chapter 3 is excluded from that commit and all subsequent Chapter 3 work remains local/uncommitted. Main is unchanged; no deployment was performed. Earlier no-push/no-Chapter-3 statements below describe historical stages. [Chapter 3 implementation and current verification](CHAPTER_03_REPORT.md).

## Current milestone authorization ? 29 December 2026

The owner explicitly approves Chapter 2 and authorizes a verified Chapters 1?2 milestone followed by local Chapter 3 development. Public push remains withheld because starter redistribution and human-likeness publication permissions are unresolved; the owner explicitly permits a local milestone fallback. Parcel pickup/placement now animate without blocking movement and preserve inventory through interruption. [Current scope, preservation and verification](MILESTONE_2026-12-29.md). Older statements below about absent commit/Chapter 3 authorization are historical.

This is preparation for owner review, not authorization to publish. Work remains local on `feature/khadok`. No commit, push, deployment, production promotion or change to `main` has been performed.

## Build and Vercel configuration

`vercel.json` now explicitly selects Vite, `npm run build` and `dist`. Hashed `/assets/` receive immutable caching; responses receive `X-Content-Type-Options: nosniff`. The campaign uses root-page query parameters, not a history router, so no broad SPA rewrite is necessary. Relative Vite asset paths remain intact. These configuration fields are supported by [Vercel’s static configuration reference](https://vercel.com/docs/project-configuration/vercel-json); see also [Vite on Vercel](https://vercel.com/docs/frameworks/frontend/vite).

`.vercelignore` excludes private references, documentation/source masters, local QA recordings, Git internals, dependency folders, secrets and temporary outputs from an eventual upload. Source, runtime artwork, public notices, lockfile, TypeScript configuration and build-time test fixtures remain available as build inputs. The guarded fixture import is type-checked, then removed from an ordinary production bundle. Tests/scripts are not public runtime endpoints; only `dist` is the configured output.

No environment variables or API credentials are required for Khadok. `.env.example` now says this explicitly and no longer suggests a browser API key. Vite embeds `VITE_*` values into browser clients; [Vercel’s Vite guidance](https://vercel.com/docs/frameworks/frontend/vite) likewise advises keeping private credentials on the server.

The local release-input audit parsed 128 TypeScript/CSS files and verified 137 imported source/assets/fixture inputs for exact filename case and Git inclusion. This catches Windows-to-case-sensitive-filesystem import mistakes without claiming a Linux deployment was executed. [Input/configuration audit](chapter-two-production-qa/release-inputs.json).

Actual production build, local HTTP loading, asset/privacy audit, interaction QA and performance results are recorded in [the Chapter 2 production report](CHAPTER_02_PRODUCTION_REVIEW.md). This does not claim an executed Vercel deployment, Linux build, linked-project settings inspection or hardware-device certification. Before an authorized preview, verify the intended Vercel project/root directory, its supported Node version and any inherited environment variables.

## Git review and preservation

The repository contains a substantial uncommitted recovery and identity migration, not just the latest lobby changes. The predecessor’s runtime scenes, maps and AI endpoint were already relocated into test fixtures or retired before this pass. Preserve those changes and the untracked Khadok source/assets/tests together; do not commit only the tracked diff.

The external pre-pass archive is `F:/Khadok-Recovery/chapter-two-production-before-20261229/working-tree.tar` (318,226,944 bytes). Current-pass comparisons use its extracted baseline. The report records missing-file checks, unchanged original artwork and frozen Chapter 1/physics/audio/save files. The zero-byte `Test-Path` terminal artifact remains on disk and is now excluded from Git/deployment.

`.gitignore` keeps QA directories, image source masters and contact sheets local. No review evidence is deleted. Markdown reports and provenance remain reviewable; their screenshots/recordings are local acceptance artifacts and will not be available from a fresh public clone unless separately approved for distribution.

## Rights and permission findings

The public [Forkship starter README](https://github.com/Forkship/Decodify_Starter) still specifies its contest naming condition. The [adapted repository’s attribution section](https://github.com/iamomor/Decodify_Starter) states that the starter has no separate license and was used under hackathon rules. These sources were rechecked on 29 December 2026. They do not establish permission for an independently renamed, public standalone redistribution. A rights-holder clarification remains a publication blocker; a dependency’s license does not settle the application-code rights.

Phaser’s MIT notice and Noto Sans Bengali’s OFL remain in the public distribution. Existing approved credits are retained exactly. Check the notices against the final deployment artifact before promotion.

The owner allowed the built-in image editor to use supplied cat/human references for derived artwork. That permission supports the existing local asset workflow. Approval to publicly distribute recognizable human likenesses remains separate. No new image generation or external photo upload was performed in this pass. Darwan Mama remains fictional; raw photos, IDs, lanyards, addresses and source metadata are not intended for distribution. Approved contributor credits are intentionally retained and are not represented as private data removed from the game.

This review records source evidence and unresolved permissions; it is not a grant of rights or a legal clearance.

## Approval sequence

1. Owner reviews the local build, cast/environment composition, Bangla dialogue, audio and documented physical-device/accessibility limits.
2. Resolve starter redistribution/naming permission and public likeness/asset acceptance.
3. Obtain explicit authorization for the proposed commit and feature-branch push. Review the complete source/asset/test inventory, not a blanket inclusion of local evidence.
4. After authorization, create a Vercel **Preview** for the reviewed feature branch. Recheck production asset loading, chapter progression, save import/export, rendering, audio and touch controls at that origin. Browser saves from localhost do not automatically transfer to the new origin; use the existing portable save UI.
5. Obtain approval for production promotion only after preview acceptance. Keep `main` unchanged unless separately authorized. Chapter 3 still requires its own approval.

## Proposed commit summary

**`feat(khadok): finalize Chapters 1–2 release candidate`**

Complete the recovered Bangla-first campaign with a guided Sound Trail, automatic portal handoff, compatible checkpoints, Chapter 2 paperwork/parcel/ledger challenges and persisted Pounce practice. Correct modal navigation and duplicate input handling, align lobby cast with world-anchored architecture and foreground occlusion, and add bounded raster density without changing the fixed-step controller. Remove the visible development shortcut, protect private/local artifacts, document publication blockers, and configure the Vite production output for a later reviewed Vercel Preview.

Validation counts and any earlier failed attempts belong to the current production report. This proposed summary does not create a commit.
