# Journey of Mimo Tuktuki Khadok

A Bangla-first, local browser adventure about Mimo, a ginger cat in a Bangladeshi neighbourhood. Chapters 1 and 2 are playable; Chapter 3 awaits owner approval.

On Windows, run `npm.cmd run local` and open **http://localhost:5210/?renderer=canvas**. The launcher reuses an existing Khadok development server and refuses to switch ports on a conflict. Installed dependencies are already available; no reinstall is required for routine launch. `npm.cmd run dev` uses the same strict port. Production verification: `npm.cmd run check`. Browser regression: `DECODIFY_E2E_CANVAS=1 npm.cmd run test:e2e` (set the variable using your shell).

The Chapter 1 ending portal saves the reward and enters Chapter 2 automatically. To recover a save from an older localhost port, use the save download/import controls in title settings. [Canonical runtime, portal and save-transfer instructions](docs/khadok/CHAPTER_02_LOCAL_PREVIEW.md).

Saiful’s shutter challenge now uses a guided Sound Trail: match the marked tin can, bell or bowl with touch/click or keys 1–3. There is no timer. Return to street or Escape restores walking; P opens pause. Existing partial challenge saves continue from their saved step. [Step-by-step route and verification](docs/khadok/SAIFUL_SOUND_TRAIL_REPORT.md).

Chapter 2 now has recoverable challenge navigation, consistent cast/counter scale, world-anchored scenery, foreground occlusion and bounded raster density. Escape closes a challenge; P pauses and resumes it. The separate development menu button is removed. [Current production review](docs/khadok/CHAPTER_02_PRODUCTION_REVIEW.md) · [Publication permissions, Vercel configuration and proposed commit](docs/khadok/PUBLICATION_REVIEW_2026-12-29.md). Work remains local until owner approval.

Use arrows or A/D to move, Space to jump, E to interact, Q for Echo Meow after earning it, and Shift for Pounce after Chapter 2. Touch controls, untimed challenges, reduced effects and separate audio controls are available. Bangla is the default; English is optional.

Development status and local review evidence: [progress](docs/khadok/PROGRESS.md). Private reference photographs remain excluded from source publication and production output. Derived artwork uses owner-authorized references; likeness approval for public release is a separate review.

The retired starter campaign survives only as test fixtures exercising shared engine behavior. Production does not register its scenes, maps, guide endpoint or launch route. Historical starter documentation is [archived](docs/archive/starter/README.md).

Built using Phaser, Vite, TypeScript and Noto Sans Bengali. Starter provenance: Forkship/Decodify_Starter and iamomor/Decodify_Starter. See [third-party notices](public/THIRD_PARTY_NOTICES.txt). No separate starter code license was found; standalone redistribution and any conflicting event naming requirements need owner resolution before publication. No publication is authorized by this local development task.
