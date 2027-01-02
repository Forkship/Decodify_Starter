# Chapter 4 - Tanisha and the Lift Quiz

## Shorter chase and transition-reliability revision ? 31 December 2026

The owner requested a direct push to main after verification. Chapter handoffs now display a persistent scene snapshot/approved background and loading progress while assets load, with retry if loading stalls. The lift completion card is compact, the parcel/bonus shelf scene has refined ledges and crisp labels, and the 16-second montage uses twelve edited story beats with improved actor staging. The runner is shorter, with a brief optional automatic plane boost, a safe return to street obstacles, a larger following Lady Don, readable moving tom-toms, a stronger helicopter entrance and a short midnight approach to the arena. Existing save timelines, fish and skills are retained.

Verification: 214 units and final production checks pass; 163 distinct browser scenarios are covered across the full run and documented corrections. See [the cinematic rework report](CINEMATIC_REWORK_2026-12-31.md) for exact run counts, original failures, corrected assertions, visual evidence and limits.

## Current revision: Lady Don, Tuktuki and the rooftop (30 December)

Chapter 5 now follows the lift into Lady Don’s kitchen: fridge approach, harder jharu arena, scripted setback, Tuktuki rescue, permanently saved Vanish, safe practice and rooftop escape with Tuktuki following. Lady Don remains undefeated. Settings use readable responsive cards. Chapter 6 gameplay remains deferred. [Implementation, verification and limits](CHAPTER_05_REPORT.md).

Verified: 172 unit tests (including 1,000 pure encounter trials), five valid maps, TypeScript and normal production build. All 121 distinct Canvas cases pass across the broad/corrected final runs; final Chapter 5 Canvas 14/14 and AUTO 14/14 (tracing off on software WebGL). Native Chromium and installed Firefox complete Chapter 5. Bangla desktop/portrait/landscape screens are reviewed. All 94 earlier art files, both supplied tracks and base player/physics are unchanged. New work remains local/uncommitted. Earlier sections below are historical.


## Current revision: Skeleton Tanisha and the adda questionnaire (30 December)

Verified locally: 164 unit tests, four valid maps, final production build, all 107 distinct Canvas cases passing across the full/final focused runs, and all 12 automatic-renderer cases across the full/corrected runs. Every saved/new question, reply and hint was checked in both languages at small portrait and landscape sizes. Desktop/mobile visual routes and native Firefox completed; all 94 earlier art files and base movement physics remain unchanged. See the current report for the full run history and platform limits.

The character name is Skeleton Tanisha / স্কেলেটন তানিশা. New rides use Bangladeshi everyday humour and meta/chat prompts, a speech bubble and three reply buttons. Earlier general-knowledge IDs remain only for old-save restoration. Language and route instructions through Chapter 4 are reviewed; Chapter 5 remains unstarted. [Actual work and checks](ADDA_FINAL_REPORT_2026-12-30.md).


## Current revision: Chapter 4 likeness and lift polish (30 December)

Tanisha uses the latest face references and a four-pose kurta sprite. Opaque eased doors lead into an interior lift view; the speaker is a recessed brass panel. Fresh rides mix cultural and meta/chat questions, with saved optional wobble, signal, cat-cam and tea events. Existing fish, hearts, saves, backgrounds and physics are preserved. Chapter 5 is not started. [Implementation, provenance and verification](LIFT_POLISH_REPORT_2026-12-30.md).

Verified: 163 unit tests, four valid maps, production build, all 106 distinct Canvas cases passing across full/corrected focused runs, 11/11 automatic-renderer cases, desktop/mobile visual review and native Firefox completion. Earlier art, physics, hearts and fish are preserved. Details and limitations are recorded in the linked report.

## Current revision: Tanisha's randomized lift ride and animated K.O.

Verified locally: 162 unit tests, four valid maps, final production build, all 105 distinct Canvas cases passing across the full/corrected focused runs, and 10/10 automatic-renderer cases. Desktop/portrait/landscape visual review and a native Firefox 162.0.2 Bangla ride completed without runtime errors. All 92 earlier art files and base movement physics are unchanged. Full run history, remaining platform limits and final backup paths are in the linked report.

Chapter 3 now has a compact animated K.O. impact/radial payoff and refined recoil/projectile motion. Chapter 4 follows Mimo and owner-referenced Tanisha inside the lift: boarding, closing doors, upward travel, three randomized Bangladeshi-themed questions hosted by Tanjo, then fifth-floor arrival. Questions and answers shuffle per new ride, while reload preserves the current deck/progress. Wrong answers are safe; Tanisha offers hints. The quiz uses a compact desktop/mobile card, keyboard/touch input and the existing saved campaign architecture. [Actual implementation, art provenance and verification](TANISHA_QUIZ_REPORT_2026-12-29.md). Older fixed-riddle/trolley reports below describe earlier builds. Chapter 5 remains unimplemented; new work stays local/uncommitted.

## Earlier implementation (historical)

# Chapter 4 - Lift of Confusion

Implemented locally under the owner's latest instruction to continue from Shaon's K.O. into the lift. [Full shared arena/lift implementation, provenance and verification](ARENA_LIFT_REPORT_2026-12-29.md).

The playable route is: direct boss-victory handoff or earned chapter selection/Continue; native walk to Tanim's intercom; short riddle; untimed diamond/circle/star symbols; board the animated cab; use Slide Punch against three parcel trolleys, with jump/Echo alternatives for avoidance; fifth-floor Iftee payoff and earned Scent Sense. Optional moving platform/brass token remains separate from progression. Chapter 5 is not implemented.

New scene: src/khadok/LiftScene.ts; checkpoint/model: liftState.ts; authored map: src/levels/khadok/04.json; versioned art: lift-foyer-v1.webp. The previous generated background and approved cat/human artwork remain intact.

Checkpoints persist correct symbols, ready-to-board intent, trolley progress, three hearts, ability cooldowns, optional keepsake and valid safe position. Durable Shaon victory preserves access across Chapter 3 replay. The same three-record portable save format carries the new nested chapter checkpoint and completion. Asset failure retries into the earned lift.

Evidence is local under arena-lift-qa/. Installed Firefox 162.0.2 completes the Bangla boss-to-lift route with all three trolleys, three remaining hearts, unchanged fish and zero logged runtime errors. Focused browser checks also exercise wrong symbols, reload before boarding, mobile pause/cooldown, death/retry and failed artwork. Final suite/build totals are in the linked report.
