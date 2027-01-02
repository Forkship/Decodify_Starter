# Khadok development progress - 30 December 2026

## Arena arrival and combat refinement ? 31 December 2026

Mimo now slows from the road into an 11.5-second protected arrival, catches his breath and coughs beside Tuktuki, then faces Lady Don entering the Jabbarer Boli Khela arena. Character positions ease into the live fight. Connected strike chains, timed-dash avoidance, perfect-guard feedback, wider collision separation and grounded kick motion refine combat. Mobile controls retain eight clear actions and at least 44px targets. Original cough audio honors effects volume, mute and pause.

Verified: 218 unit tests and 24 browser checks covering desktop, landscape/portrait mobile emulation, muted/reduced-motion Continue, keyboard/touch wins and the ending. See [the arena arrival report](ARENA_ARRIVAL_COMBAT_2026-12-31.md). Physical-device and new hardware-WebGL testing are not claimed.

## Shorter chase and transition-reliability revision ? 31 December 2026

The owner requested a direct push to main after verification. Chapter handoffs now display a persistent scene snapshot/approved background and loading progress while assets load, with retry if loading stalls. The lift completion card is compact, the parcel/bonus shelf scene has refined ledges and crisp labels, and the 16-second montage uses twelve edited story beats with improved actor staging. The runner is shorter, with a brief optional automatic plane boost, a safe return to street obstacles, a larger following Lady Don, readable moving tom-toms, a stronger helicopter entrance and a short midnight approach to the arena. Existing save timelines, fish and skills are retained.

Verification: 214 units and final production checks pass; 163 distinct browser scenarios are covered across the full run and documented corrections. See [the cinematic rework report](CINEMATIC_REWORK_2026-12-31.md) for exact run counts, original failures, corrected assertions, visual evidence and limits.

## Latest chapter locks and rooftop handoff ? 31 December 2026

Later chapters now show explicit disabled locks and unlock in sequence; valid earned saves are preserved. The kitchen escape leads through a short rooftop breathing beat into the animated memories montage and chase automatically. Rooftop exploration can defer departure; the right-hand paw-print route starts it directly. Lady Don has matching smoke surprise, shielding, coughing and searching poses, plus consistent montage/interlude appearance. A Canvas text scaling defect found in the screenshot review was corrected and covered by a regression guard.

Verified: 212 unit tests, five maps, TypeScript and production build; 155/155 full browser cases, 9/9 targeted follow-ups and the final 1/1 rooftop-label regression (156 distinct scenarios overall). Desktop and rotated-phone Bangla captures have no page errors or horizontal overflow. No physical-device or new hardware-WebGL benchmark is claimed. No commit, push or deployment. See [the final handoff review](ROOFTOP_HANDOFF_REVIEW_2026-12-31.md) for evidence, limits and the verified launch command.


## Landing, pause, quiz and replay polish

The shared fixed-step world now detects landed drops exceeding 360 logical pixels. Ordinary jumps, initial placement and abrupt teleports do not damage the player. A live stair test verifies one heart lost on landing, no repeat loss while standing and no loss after a normal jump. Stair, street, lift and kitchen damage hooks use existing recovery logic. The jump is still Chapter 2 Pounce, required for the climb. Slide Punch is Shaon's victory reward and Vanish remains Tuktuki's rescue skill.

Pause cards include a short randomly chosen Mimo fact, avoiding the previous choice. Runner pause adds retry checkpoint and full replay. The completed ending also offers full run replay. Fish collected in the run resets on full replay while earned campaign rewards stay intact. Checkpoint retry retains run fish.

Stair wall plates now explicitly use the full __BASE frame. This prevents the marble platform subframe from becoming a stretched background after replay. Shaon's first encounter includes a one-second roof drop, soft impact sound, dust and floor cracks. The camera shakes only when reduced effects are off. Saved encounters resume without repeating the drop.

New rides select three of nine original current-humor questions, excluding the immediately preceding ride. IDs from previous decks remain supported for saved rides. The topics include district travel maps, traffic games, food reels, AI paws, sponsored fish reviews and nostalgic memes. Correct answers are shuffled. Bangla text remains the default. Portrait answers stack vertically. Desktop, portrait and landscape quiz and pause screenshots have no page errors.

Lady Don's replacement assets derive from the newly supplied face/outfit reference. The kitchen, arena and running sequence use matching generated art. Her reward pose also uses the updated likeness. The beach uses a subtle sand-contact patch below the cats, grounded shadows and a softer reflection.

Sources used for tone research were the supplied Parade sarcastic-quotes collection (https://parade.com/1079501/stephanieosmanski/sarcastic-quotes/), The Daily Star's 2026 internet-trends roundup (https://www.thedailystar.net/life-living/news/7-internet-trends-took-over-bangladesh-2026-4373656), and TBS's meme-marketing coverage (https://www.tbsnews.net/features/panorama/i-have-meme-can-low-cost-promotional-tool-replace-traditional-ads-1257531). Questions and dialogue are original writing. No third-party quote list or memes were copied.

The production check passed with 212 unit tests. Forty targeted chapter, runner, quiz and Shaon browser tests passed. The first run had 39 passes and one test locator using an outdated restart label, which was corrected. The repeat run passed all 40. Review images and logs are under boli-qa/polish-final-*. Mobile checks use emulation. Artwork remains generated 2D sprites, not a complete 3D reconstruction. No commit, push or deployment.


## Fall voice and final beach review

The requested generated fall reaction says “ও বাবাগো! Oh my God!” and uses the effects mix with an 1800 ms debounce. Keyboard and pointer pause actions stop the clip. Repeated keyboard and touch fall tests also assert that fall audio plays at a valid volume without duplicate calls on every frame.

Both credit locations use Ahnaf Chowdhury. The beach sequence now has a slower four-pose walk, shared pauses, a glance, a playful head touch and a seated sunset finish. Three brief captioned exchanges honor the captions preference. Pauses stop forward travel. Alpha bounds align each pose to the sand. Short pose transitions, contact shadows and reflections support the motion. Detailed cat atlases preload with the scene to avoid showing the old procedural fallback while images load. Duplicate fallback drawing was removed from normal frames.

Final verification passed the production check and 210 unit tests. The broad Canvas run covered 149 browser cases and passed 146 initially. Three failures were two outdated credit expectations and a duplicate ledger caption. All three were corrected and passed the nine-case follow-up, which also checked fall audio, respawn, pause, reload and credits. The final preload adjustment passed another three ending cases. An uninterrupted ending had no page errors and finished at audio time 173.011 seconds against a 173-second target.

The review used desktop Chromium and emulated mobile sizes. The ending uses detailed 2D sprite animation. No new physical-phone or hardware-WebGL benchmark was performed. The Vite chunk-size warning remains. Git whitespace checks pass with CRLF handling, no tracked files were deleted, and no commit or push was performed.

Logs are in boli-qa/release-final-check.log, release-browser.log, release-corrections.log, ending-final.log and continuous.json. The local Git snapshot is boli-qa/pre-push-local.json. The local launch remains npm.cmd run dev -- --host localhost --port 5210 --strictPort.


## Death, KO and chapter route correction

The defeat card now enters from the bottom with a vector cat ghost and balloon, adapting the supplied visual reference to the existing Bangla controls. KO uses orange outlined lettering with a brief impact animation and radial streaks. Both support reduced motion. These are original interface adaptations, rather than imported book-cover or game screenshots.

Earlier chapter replays now hide and reject later abilities. Chapter 1 does not expose Pounce or Slide Punch. The lobby cannot use Slide Punch. The stair course retains its existing Chapter 2 Pounce prerequisite. Slide Punch is hidden and rejected before the local Shaon defeat. Earned save flags remain intact. Echo Meow is hidden on the stair climb and available during the boss encounter. Vanish remains tied to the Tuktuki rescue.

On the fifth floor, the right-hand interaction now opens Chapter 5 and initializes its checkpoint. G still provides scent guidance. The objective explicitly directs the player to walk past Iftee and press E. Both the completion button and the walking doorway passed browser tests.

The ending retains the detailed four-pose sprite animation. Contact shadows, footprints and a softer reflection improve grounding. It remains a 2D cinematic rather than a fully rigged 3D sequence. Six death/KO layout fixtures were visually reviewed in desktop, portrait and landscape sizes. The screenshots use seeded layout fixtures, while separate browser tests verify actual combat death and retry behavior.

Production check passed with 210 unit tests. Eighteen chapter, lift and Shaon browser cases passed. Both Chapter 5 handoff cases passed. Logs are in boli-qa/impact-final.log, impact-browser.log and doorway.log. All work remains local and uncommitted.


## Visual and progression review

The ending now uses four detailed cat poses with a transparent background, carrying the chicken and holding paws. The software rig remains as a loading fallback. These are generated 2D sprites. Desktop, portrait and landscape screenshots are in boli-qa/.

Ability controls now respect hidden attributes above all later layout rules. The activation code still checks earned progress. Chapter selection already gates Chapters 2 through Part II by campaign rewards. Existing earned abilities remain available on replay. No saved rewards were removed.

Chapter 2 has a marked interactive exit at the far end of Pounce practice. It opens the completion screen and direct Chapter 3 transition. Native movement and interaction passed the new browser test. Street signs now use 3x text raster resolution and slightly larger type. Lobby labels use the same density. Sound trail choices have compact cards, current-step highlighting and a mobile landscape layout. Ifti's inspection shows the current parcel symbol on a table beside a paw cue.

Verification includes the production check and 210 unit tests, 17 initial progression and ability browser tests, desktop and mobile sound-trail screenshots, and the new walking-exit test. Phone checks use emulation. Local changes remain uncommitted.


## Lady Don rematch and Cox’s Bazar closing sequence

- The fight now buffers late follow-up inputs for up to 160 ms. Chaining jab into kick raises the kick damage. A tight block gives a longer counter window and lets Mimo immediately break guard. Hold left with dash to retreat. Lady Don adds a rush in phase two and a feint in phase three.
- Tuktuki watches from the side. Once per attempt, surviving a hit at 48 health or below restores 18 life and refreshes Vanish. Continue preserves use of this assist.
- A five-second generated crowd cheer plays on victory. The shared meal is saved before the gift scene. The original user MP3 (roni8090--342226.mp3, copied to cox-ending-user.mp3) cues at 1:53 for the final chorus. A one-minute skippable scene includes the handoff and a sunset walk from second eight. Replay and Continue preserve the victory. The song is used once in the scene. No permission for public distribution is implied.
- The beach uses a generated still and animated depth-sorted 3D joints projected to a 2D canvas. The rear-view cats are stylized, with a shared paw joint, stride, tails, footprints and reflections. The arena uses the existing art and a new generated kneeling Lady Don pose.
- Production check and 210 unit tests passed. The Canvas regression run passed all 24 Part II, rooftop and cinema tests. Touch and orientation were emulated. See boli-qa/closing-check.log and boli-qa/closing-browser.log. No new hardware WebGL benchmark was run. After playback synchronization and menu background fixes, all three affected browser cases passed again. An uninterrupted Canvas run finished at 173.019 seconds of audio against a target of 173 seconds with no page errors. See boli-qa/continuous.json and boli-qa/sync.log.

## 31 December 2026 · Midnight at Laldighi

The run now ends on a floodlit sand ring inspired by Jabbarer Boli Khela. The tired arrival plays for 12 seconds or skips with Enter. Lady Don faces Mimo in three phases. Tuktuki follows on her own. This replaces the earlier seal puzzle described below.

- Step with arrows or A/D. J jabs, K kicks and L or Space guards. Chain a jab into a kick for extra damage. Guard a sweep in the last 600 ms, an overhead in the last 320 ms. A successful defence opens an 840 ms counter window. Shift dashes, F slides into a punch and V vanishes. The touch dock mirrors these actions.
- The boss accelerates at 80 and 40 HP. Retry restores Mimo and restarts the current phase. Legacy saves convert seal progress into damage. Victory persists the shared meal. No separate Tuktuki command is needed.
- New generated ring and six Mimo poses use boli-night.png and boli-mimo.png. The supplied Alex Morgan MP3 matched boss-battle-user.mp3 byte for byte. The fight restarts this track. Reduced effects suppress impact droplets and scratches.
- The renderer reuses chase sprites and sets up the arena on entry and resize. The fixed simulation advances in 20 ms steps. QA screenshots and test logs are in boli-qa/. Phone tests use Chromium emulation.
- Production check passed with 207 unit tests. The initial Canvas run passed 21 of 22 tests. After fixing defence during attack recovery, the three focused tests passed including keyboard victory, touch retry and legacy saves. Six desktop and phone layouts passed. WebGL passed touch and legacy checks. Larger WebGL runs missed input or intro timing under load. The 800×450 rerun with frame-synchronized DOM keys and tracing off passed through victory and reload. Canvas is recommended on this PC.


## 31 December 2026 · Harbour recovery

After missed plane pickups, Mimo and Tuktuki cross a lit pier over the same credited harbour photograph. The helicopter launches arcing foam shots from fixed release points. Impact rings, trails and short landing bursts replace the full-length aiming lines. Reduced effects suppress extra particles. Mimo and Tuktuki keep the existing rear-view textures with offset stride motion.

Defeat now stores a playable checkpoint and preserves fish. Harbour retries start at the helicopter entrance or the latest 15-second marker, with earned flight retained. The new retry card includes Mimo’s portrait, the saved catch and context-specific Bangla or English jokes. The menu and keyboard focus controls remain available.

A ten-second Canvas test crossing the helicopter entrance without a plane advanced on desktop and both emulated phone orientations. A permanent hang did not reproduce. On the cached-background build the desktop sample had 502 animation frames with a 16.7 ms median, 33.4 ms p95 and 66.7 ms maximum, compared with 426 frames and 83.3 ms maximum before the changes. Emulated portrait and landscape p95 values were 33.4 and 49.9 ms. These are short host-specific samples taken before the final pier edge adjustment. Results and screenshots are under harbour-qa. Physical phone performance remains unverified.

The production build, 204 unit tests and 21 focused Chromium Canvas cases passed. Installed Firefox passed a separate keyboard and pointer run covering the ground helicopter entrance, pause, reload, retry, nine cooperative finale targets and the saved ending. Both browser suites used isolated saves. The latest screenshots are harbour-qa/firefox-volley.png and harbour-qa/firefox-retry.png.


## 31 December 2026 · Paper plane and harbour pursuit

Steer through the paper plane between 1:56 and 2:10 on the route clock. Its row and lane depend on the saved seed. A second chance appears at 2:15.9. Both cats ride together, bank across the three lanes and collect airborne fish. Missing both pickups keeps the cats on the road. Either path meets Kuni Hasina at 2:21, with a four-second lead-in and the supplied boss music. All other actors, pickups and road hazards clear until 3:20. Orange rings mark incoming foam shots. A lane change, jump, Vanish or a timed Dash works. Normal running resumes in the rain. The total route duration stays at 270 seconds.

The cockpit is a caricature derived from the user-provided photo. The flight uses Ashfaque Faruquee’s [Chittagong Port](https://commons.wikimedia.org/wiki/File:Chittagong_Port.jpg), CC BY-SA 4.0, in the 1920px Commons rendition. See public/THIRD_PARTY_NOTICES.txt. The game uses local assets without a runtime network dependency.

Verification passed 203 unit tests, the production build and 20 focused Canvas browser tests. The browser suite used the original JPEG. Twelve layout checks with the final 1920px rendition covered desktop, emulated portrait and landscape. Physical phone testing remains outstanding. See flight-qa/final.log, browser.log and layout-review.json.


## 31 December 2026 · Shorter Part II chase

The chase now lasts 270 seconds at base speed. The earlier 510-second measurements describe the archived route. All seven locations remain, with a helicopter pursuit from 145 to 200 seconds. Three five-row gold trails award six fish per pickup. Previously earned fish and cooldowns carry over when an old checkpoint is mapped to the new route.

The chase draws at display density up to 2048 pixels on the long edge. It uses the existing rear-view Mimo, Tuktuki and Lady Don textures. Lady Don follows the selected lane with a short delay. Road signs use prefiltered Bengali headlines and a harbour motif. On keyboard desktops the ability strip is hidden during the chase. Touch buttons and the finale controls remain available.

Verification passed the production build, 201 unit tests including three complete simulated chases, and 18 focused Canvas browser cases. Reviewed desktop and emulated portrait and landscape screenshots after the caption and sign changes. See runner-hd-qa/release.log, canvas.log and layout-review-66700.json. Previous full recordings cover the longer route. No physical handset run was made.


## Current revision: shared-lane cats and rooftop context

31 December verification passed the build, 199 unit tests, 141 distinct Canvas cases across runs including portal retests, 34 AUTO and 18 WebGL cases. Desktop keyboard and emulated portrait touch both completed Part II from the rooftop through the saved ending.

The latest owner review identified diagonal cat artwork, oversized/off-lane companion placement and hard-to-read street boards. The runner now uses straight rear pose atlases and a shared-lane geometry function that bounds both full sprites inside one lane. Boards have larger high-contrast lettering. Kitchen escape dialogue is separate from rooftop banter, dancing is rooftop-only, and the rooftop has a rest spot and onward wayfinding. A fresh run still earns Vanish at the rescue; an already-earned reward remains on replay. [Current implementation and verification](LANE_ROOF_REPORT_2026-12-30.md). Older camera/cinema records below are historical.

## Current revision: chase camera and authored cinematic opening

**Final native journeys passed:** Bangla desktop keyboard **564.799 s** and portrait touch **565.397 s**, each covering the opening, complete 510-second route, aerial encounter, rescue, all nine existing cooperative targets and durable ending, without model writes after entry or browser errors. A new 24-second animated-film preview and complete local recordings are retained. Final production benchmark medians are 16.7 ms on Canvas/AUTO, with measured frame spikes and platform limits recorded in the report.

The owner requested a substantial presentation revision after the first Part II review. A fifteen-shot animated opening replaces runtime screenshot memories; an elevated rear chase camera, moving three-lane stone street, seven new Chattogram-inspired plates, running Lady Don poses, new cat gait poses, local posters and a compact bilingual HUD are implemented. The canvas fills rotated phone/desktop aspects and Tuktuki stays close beside Mimo. Verified: 196 unit tests/30 files, five maps, TypeScript and production build; the complete 139-case Canvas suite plus corrected follow-ups; final Canvas/AUTO and forced-WebGL coverage; installed Firefox; 36 layouts and 30 authored-film frames. The 24-second cinematic preview has verified video/audio. Earlier artwork, recordings, chapter scenes and gameplay physics are preserved. Complete native journey results and exact run history are recorded in [the camera/cinema report](RUNNER_CINEMA_REPORT_2026-12-30.md); the earlier Part II results below are baseline history. Everything remains local.

## Current continuous Part II contract — 30 December 2026

**Part II is complete for local owner review.** The five Part I chapters are preserved, and the rooftop now connects to the chronological montage, continuous chase, helicopter, Skeleton Tanisha rescue and cooperative finale. Verified: **187 unit tests / 29 files, five maps, TypeScript and production build; 134-case broad Canvas regression plus final focused checks covering 136 distinct Canvas cases; 29 AUTO checks; 13 forced-WebGL checks; installed Firefox; four complete normal-time native-input journeys; 36 layout screens plus three finale follow-ups.** Production samples measured about 60 FPS on Canvas and the targeted software-renderer AUTO fallback. A verified 25-second local trailer is ready. All 519 pre-task files, 99 earlier art files and earlier audio/physics remain preserved. No commit, push or deployment. [Actual results and limits](PART_02_REPORT.md), [save contract](PART_02_PROGRESSION.md).

Earlier specifications and verification records below are historical where they conflict with this owner-authorized structure.


## Companion movement and scenery follow-up — 30 December

Tuktuki now accelerates/brakes, turns toward actual travel, uses distance-driven strides and makes a small following hop. The rescue hands control back without snapping the cats to new positions. Mimo has an optional B/touch paw-step and hop celebration, plus the correct Slide Punch pose. Eleven varied bilingual banter pairs add everyday Bangladeshi humour. Replayed/paused kitchens retain full scenery scale. [Implementation and limits](COMPANION_POLISH_2026-12-30.md).

Verified: 176 unit tests, five maps, TypeScript and production build; affected Chapter 5 Canvas 16/16, AUTO 15/15 plus the final rescue/native-route checks 2/2. Desktop, portrait and landscape Bangla motion/layout captures pass. All 510 pre-task files remain present; 99 existing art files, both music files and base movement physics are unchanged. No new commit, push or deployment. Earlier verification sections below are historical.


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

## Chapter 3 local review build - 29 December 2026

Chapter 3 is implemented locally with a direct Chapter 2 handoff, earned chapter selection/Continue, vertical course, safe Pounce teaching, Echo toys, Shaon encounter, untimed flags/ordered bells, optional keepsakes/moving toy benches and a persisted athlete ribbon. Approved Mimo/physics/HUD are reused; new Shaon art follows the owner-labeled hoodie/scarf reference. Chapter 4 remains upcoming only.

Verification: full Canvas 87/87, final Chapter 3 6/6, actual AUTO Chapter 3 6/6 plus five shared compatibility checks; 141 unit tests, three valid maps and normal build. Native Firefox completes the Bangla course. Desktop/portrait/landscape native controls and corrected character foot alignment were reviewed. Canvas frame medians remain 16.7ms across Chapters 1-3; software WebGL limits are recorded. [Full implementation, evidence and limitations](CHAPTER_03_REPORT.md).

## Chapters 1?2 milestone preserved; Chapter 3 authorized locally

Verified Chapters 1?2 were committed and pushed to origin/feature/khadok as **06c86f68ee3c5f3527797efbeb4950c4e799cdc7** after the owner supplied the repository-local Git identity and explicitly instructed the push. The remote hash matches. Chapter 3 is excluded from that commit and all subsequent Chapter 3 work remains local/uncommitted. Main is unchanged; no deployment was performed. Earlier no-push/no-Chapter-3 statements below describe historical stages. [Chapter 3 implementation and current verification](CHAPTER_03_REPORT.md).

## Current milestone authorization ? 29 December 2026

The owner explicitly approves Chapter 2 and authorizes a verified Chapters 1?2 milestone followed by local Chapter 3 development. Public push remains withheld because starter redistribution and human-likeness publication permissions are unresolved; the owner explicitly permits a local milestone fallback. Parcel pickup/placement now animate without blocking movement and preserve inventory through interruption. [Current scope, preservation and verification](MILESTONE_2026-12-29.md). Older statements below about absent commit/Chapter 3 authorization are historical.

## Chapter 2 homely-play review — 29 December 2026

Final verification: all **81** browser regression cases verified across the 79/81 broad run and corrected **14/14** final focused run; **5/5 AUTO** checks, **137** unit tests including **1,000** state trials, ordinary build and private-reference/fixture audit passed. Installed Firefox completed the native Bangla chapter route; final desktop/portrait/landscape board captures are inspected. See the report for exact scope and earlier test corrections.

Arrival portal now has physical one-way boundary colliders and a sealed return face. Darwan Mama's form quiz is replaced by an untimed, marked-square এক্কাদোক্কা board, preserving the two-step checkpoint. The bell accepts E/touch/Q; carried parcels show their actual shelf symbol; final delivery points to Iftee. New versioned keeper/Iftee atlases and portraits preserve old assets and use the owner's new likeness reference. [Actual changes, local screenshots and verification](CHAPTER_02_HOMELY_REVIEW.md). The 1,000-trial state stress test passed; browser results are recorded separately. Chapter 3 remains unstarted.

## Firefox PC root cause and visible lives — 29 December 2026

Verified: **79/79** Chromium browser regressions, **136** unit tests and production build; installed **Firefox 162.0.2** passed the fresh New Game/native mouse/keyboard, pause, three deaths, zero-heart reload and checkpoint retry route with no browser errors.

Reproduced the owner's actual blank scene in installed Firefox 162.0.2 from New Game: missing AudioParam.cancelAndHoldAtTime throws in StreetAudio.destroy(), aborting scene shutdown. Added a compatible automation fallback and verified the native Firefox route now respawns. Chapter 1 now has three visible SVG hearts, saved remaining lives, two automatic respawns and an explicit third-death retry screen that retains the checkpoint. [Confirmed error, actual Firefox evidence and verification](FIREFOX_LIVES_REPORT_2026-12-29.md). This supersedes the earlier Chromium-only respawn completion claim. All work remains local and uncommitted; no Chapter 3 work.

## Repeated-death respawn follow-up — 29 December 2026

Verified: **78/78** full Canvas browser tests, **2/2** AUTO repeated-fall checks, **131** unit tests and production build. Keyboard and native touch each pass five consecutive falls, with fresh movement/jump and saved checkpoint restoration.

Checkpoint recovery now releases held keyboard/touch input, queues one restart, cancels transient movement, centers the new camera on the checkpoint and avoids a black entry fade. Native-control tests exercise five consecutive falls, fresh movement/jumping after every recovery, a visible cat/camera and retained saved progress. [Reproduction, scope and final results](RESPAWN_FIX_2026-12-29.md). Existing art, physics tuning and save schema remain preserved; all work is local/uncommitted.

## Scent Gate progression follow-up — 29 December 2026

Verified: **76/76** full Canvas regressions, **10/10** focused checks, **4/4** post-caption checks, **131** unit tests and production build. Final desktop/portrait/landscape inspection confirms the opening caption leaves Mimo visible and controls in bounds.

The gate now offers E/touch as well as Q, visibly lifts its closed leaf, shows an open-path marker, and retains the open state across checkpoints/reload. The courtyard bells use the same contextual interaction at their original reach; the upper bell still requires jumping. [Reproduction, implementation and verification](SCENT_GATE_FIX_2026-12-29.md). No save deletion, art replacement, physics change or Chapter 3 work.

## Saiful interaction follow-up — 29 December 2026

Reproduced Pause being ignored during Saiful's conversation. Chapter 1 now pauses/resumes the same conversation line, follows Settings > Pause > conversation on Escape, and clears stale held input on conversation entry/exit and pause/resume. Focused greeting, reward, walking/jumping, saved mastery, partial-save and mobile Bangla checks passed (4/4); the complete Canvas browser suite passed 73/73 in 5.3 minutes, and production check passed with 131 unit tests. [Exact reproduction, scope and verification](SAIFUL_INTERACTION_FIX_2026-12-29.md). This follow-up intentionally changes the previously frozen Chapter 1 scene; graphics, player/physics tuning and save schema remain preserved.

<!-- lobby-production:start -->
## Current Chapter 2 production review — 29 December 2026

The reproduced NPC challenge trap is corrected: Escape exits, P pauses/resumes the same challenge, held/replayed input is guarded, and movement/jumping/touch recover after close or checkpoint reload. The visible development shortcut is removed. World-anchored architectural bays, correctly scaled clerks, foreground counter occlusion, mounted props, bounded raster density, safe HUD columns, shorter Bangla and visual puzzle examples preserve the approved Chapter 1 architecture and art.

Production check passes: identity/secret checks, two maps with zero warnings, TypeScript, **131 unit tests** and the ordinary production build. Complete Canvas regression: **72/72 (4.5m)**. Final AUTO/focused checks: **13/13 (1.3m)**. [Exact scope and earlier attempts](chapter-two-production-qa/verification.json).

[Actual Chapter 2 production review, visuals and performance](CHAPTER_02_PRODUCTION_REVIEW.md) · [Publication blockers and proposed commit](PUBLICATION_REVIEW_2026-12-29.md). Run **npm.cmd run local** and use **http://localhost:5210/?renderer=canvas**. All work remains local/uncommitted. No Chapter 3 work. Earlier sections are historical.
<!-- lobby-production:end -->

<!-- sound-trail:start -->
## Current Saiful challenge replacement

The reported blocked rhythm practice is replaced by **Saiful’s Sound Trail / সাইফুলের শব্দের পথ**: guided practice, visible object sequences, progressive latches, touch/keyboard choices, clear retries, optional help and an always-available street exit. There is no timing gate. Existing partial saves, fish, Echo Meow and Chapter 1 → Chapter 2 progression are retained.

Production check passed: both maps valid with zero warnings, TypeScript, **128 unit tests**, identity/secret checks and the normal production build. Full Canvas browser run: **66/67**; the remaining optional shelf-route case passed after correcting native input pacing in its test. Final selected run: **12/12**, including eight AUTO compatibility cases, that shelf-route recheck and three explicit-Canvas Sound Trail checks. All 67 regression cases are verified across these runs. [Exact verification scope and corrections](sound-trail-qa/verification.json).

Actual desktop, portrait and landscape browser review verifies completion and restored walking. [Implementation, step-by-step route and evidence](SAIFUL_SOUND_TRAIL_REPORT.md). Play at **http://localhost:5210/?renderer=canvas**, using **npm.cmd run local**. All work is local/uncommitted; Chapter 3 remains untouched. Earlier sections are historical.
<!-- sound-trail:end -->

<!-- portal-runtime:start -->
## Current portal and Windows runtime fix

The Chapter 1 portal now saves completion/rewards and automatically enters Chapter 2 through a short Bangla transition, matching entrance and approved introduction. Repeat activation, held input, loading failures and interrupted handoffs are guarded. Chapter 2 stores validated grounded positions and restores them on Continue/checkpoint restart.

The canonical address is **http://localhost:5210/?renderer=canvas**; run **npm.cmd run local**. Node/npm and dependencies are verified on Windows without reinstall or PATH changes. Save export/import in title settings repairs the practical cross-port workflow while preserving earned rewards and pre-import backups.

Both maps validate with zero warnings; TypeScript, **123 unit tests**, identity/secret checks and the normal production build pass. The complete Canvas regression suite passed **64/64 in 4.8m**. The final selected compatibility/recovery run passed **13/13 in 1.1m** (eight AUTO compatibility cases and five explicit-Canvas portal/save cases). Exact timing and source scope are retained in [verification.json](portal-runtime-qa/verification.json).

[Actual portal/runtime report, measurements and evidence](PORTAL_RUNTIME_REPORT.md) · [launch and save-transfer instructions](CHAPTER_02_LOCAL_PREVIEW.md). All approved runtime art and physics tuning are preserved. Work remains local/uncommitted; Chapter 3 is untouched. Earlier sections are historical.
<!-- portal-runtime:end -->


<!-- chapter-two-edition:start -->
## Current Chapter 2 definitive edition

Chapter 2 is accessible by earned transition, chapter selection and Continue. Validated older lobby saves repair a missing prerequisite summary; origin/port guidance and a development-only in-memory preview make access understandable without modifying owner saves. The lobby uses a native-resolution marble/green/checker environment, approved HD Mimo, larger matched NPC bodies, shared minimal HUD/four-choice pause/settings, optional jump/Echo shelves, symbol-marked parcels, hard-mode ledger assistance and preserved functional Pounce/practice. Chapter 3 remains upcoming.

Production check passes both map validations with zero warnings, TypeScript, **111 unit tests**, identity/secret checks and the ordinary production build. Full Canvas browser run: **59/59 (4.4m)**. Final focused checks: **5/5 (19.3s)**. AUTO compatibility: **8/8 (56.7s)**. See [exact verification notes](chapter-two-edition-qa/verification.json) for scope and earlier failed attempts.

[Full report, launch root causes and evidence](CHAPTER_02_DEFINITIVE_EDITION_REPORT.md) · [Exact opening/preview instructions](CHAPTER_02_LOCAL_PREVIEW.md). Production: http://localhost:4318/?renderer=canvas. Development preview: http://localhost:5210/?renderer=canvas&khadok-preview=chapter-two. All work is local and uncommitted; owner visual/listening/device/editorial/likeness review remains open. Older sections below are historical.
<!-- chapter-two-edition:end -->


<!-- chapter-one-refinement:start -->
## Current Chapter 1 refinement — 28 December 2026

Reference-led larger sprites, corrected linear sampling, native environment exports, varied lower masonry, the new exact credits hierarchy, taught rhythm, minimal HUD, four-action pause and sectioned functional settings are implemented. Chapter 2 is preserved and its direct/reload transition verified. Validation (two shipped maps, no warnings), TypeScript, **105 unit tests**, production build and identity/secret checks pass. All **54 Canvas browser cases** passed across verification: 4.0m full run (53 passed), plus 36.2s focused recheck (1 passed). The sole final-full-run failure was a transient Chapter 2 caption observation, corrected through native input pacing and rechecked with all assertions retained. An earlier complete run passed 54/54 before the final settings scroller correction. AUTO compatibility: **8/8 in 1.4m**.

[Current report, before/after evidence and option audit](CHAPTER_01_FINAL_REFINEMENT_REPORT.md). Local build: http://localhost:4318/?renderer=canvas. Subjective listening, physical devices, native editorial/likeness acceptance and publication permissions remain owner review items. No commit/push/deploy or Chapter 3 work is authorized or performed. Older sections below are historical.
<!-- chapter-one-refinement:end -->


<!-- identity-review:start -->
## Current milestone: Chapters 1–2 identity review

The standalone entry, supplied credits, photo-derived Mimo cover, matched character atlases, three-round resumable rhythm, proximity dialogue and environmental polish are implemented. Chapter 2 retains its complete puzzles, fixed-step Pounce, persisted reward, safe practice and ending. Two shipped chapter maps validate without warnings; TypeScript, **103 unit tests**, production build and identity/secret checks pass. The complete Canvas suite passes **50/50 (3.8 minutes)**. AUTO spot checks pass **8/8 (1.1 minutes)**. The strengthened timed Bangla test also passed three consecutive focused runs. See [final review](CHAPTERS_01_02_FINAL_REVIEW.md) for measurements, visual evidence and limits.

All 357 pre-pass files are accounted for; all 53 recovered art hashes and physics tuning are unchanged. Normal production excludes the predecessor harness/private references. The local review build is http://localhost:4318/?renderer=canvas. Subjective listening, physical devices, native editorial/likeness acceptance and publication rights remain owner review items. Nothing is staged, committed, pushed or deployed. **Do not begin Chapter 3 without approval.**

The earlier milestone sections below are historical.
<!-- identity-review:end -->


## Current milestone: Chapter 2 definitive playable

The owner authorized completion of Chapter 2 after the recovered baseline. The chapter now includes progressive paperwork/parcel/inspection puzzles, functional fixed-step Pounce, an untimed safe practice sequence and the Chapter 2 ending. A new reference-informed lobby panorama and six fictional expression portraits are integrated without overwriting the recovered art. The original controller tuning, mobile controls, offline Bangla default, save namespaces and Chapter 1 route remain intact.

Pounce is earned and saved at Ifti’s final stamp, activates through Shift/X or a one-tap button, lasts 180 ms at 500 px/s, and has 950 ms recovery. Wall contact/opposite input cancel it. Cooldown freezes on pause and restores without recreating an active dash. Partial form answers, prepared parcels, inspector stamps and practice rings persist additively in the existing lobby checkpoint.

Six maps, TypeScript, 100 unit tests and production build pass. The complete Canvas suite passes **48/48 in 4.9 minutes**; automatic-renderer checks pass **8/8 in 1.6 minutes**, including Pounce and complete mobile practice. Performance/visual evidence is maintained in [the Chapter 2 report](CHAPTER_02_REPORT.md). All 319 pre-task files remain present, all 46 original runtime art files are unchanged, and recovered files were archived at `F:/Khadok-Recovery/chapter-two-before-20261228-135116/working-tree.tar`.

The 24-sample production profile retains approximately 60 FPS and 60 Hz physics in Canvas on both chapter viewports. AUTO remains software WebGL and slower on this host. Final Bangla portrait/landscape review corrected a caption covering Mimo; both orientations now have zero horizontal overflow and no caption/actor intersection. The verified local review build is [localhost:4318](http://localhost:4318/?renderer=canvas).

**Stop gate:** present Chapter 2 for owner review. Chapter 3 remains untouched and requires explicit approval. No commit, push or deployment has been made. Physical devices, real hardware graphics, listening, assistive technology, native Bangla editorial review and final art/likeness acceptance remain open human checks.

## Recovery milestone (historical baseline)

Current checkout: `F:/Memo game/Decodify_Starter`, branch `feature/khadok`. All implementation remains uncommitted. The complete working files, including untracked source, tests, assets, ignored private references and `Test-Path`, were archived before edits at `F:/Khadok-Recovery/2026-12-28/working-tree-before-recovery.tar`; a binary tracked diff sits beside it. Dependencies, Git metadata and generated test/build output were excluded from that archive. No reset, clean, commit, push or deployment occurred.

- **Chapter 1:** implemented playable street, Saiful conversation and two-round rhythm, physical shutter, Echo Meow gate, brass yard, two bells, checkpoints and Chapter 2 transition. Existing artwork, captioned Bangla/English dialogue and synthesized music/effects remain intact. Speech clips were intentionally removed in the surviving implementation; older voiced-encounter notes below are historical.
- **Chapter 2:** implemented lobby, Darwan Mama paperwork, Echo Meow grille, three labeled parcel/shelf matches, Ifti inspection, stamp and persisted Pounce reward flag. Recovery adds validated lobby checkpoints (including carried parcels), safe resume anchors, proper pause audio, P/Esc resume, R restart and the shared mix/mute/reduced-motion controls. Pounce movement and richer branching lobby challenges are not implemented.
- **Preservation:** all 46 runtime art files plus `Player.ts` and physics tuning match the pre-recovery archive by SHA-256. The independent campaign registry and original save format remain intact.
- **Unexpected file:** `Test-Path` is zero bytes, created/modified 28 December at 12:43:35 local time. Its name matches a PowerShell command. It is consistent with an accidental terminal redirection artifact, with no evidence of source or asset content. Left untouched and included in the backup.
- **Verification:** recovered baseline passed six-map validation, TypeScript, 82 unit tests and production build. Initial browser run passed 42/42. Expanded checks pass 95 unit tests; the final complete Canvas suite passes 44/44 in 3.3 minutes. Automatic-renderer and profiling results are recorded in [the recovery report](RECOVERY_REPORT_2026-12-28.md).
- **Next gate:** owner review of the recovered Chapters 1 and 2. Chapter 3 has not started; chapters 3–10 remain metadata/design briefs only. Physical devices, hardware-backed graphics, listening/accessibility review, Bangla editorial review, art approval and release rights remain open.

For the exact fixes, reproducible local commands, fresh evidence and limitations, read [the recovery report](RECOVERY_REPORT_2026-12-28.md). Historical notes below describe earlier iterations and are superseded by this recovery summary wherever they disagree.

## Historical Chapter 1 release progress

The authorized checkout is `F:/Memo game/Decodify_Starter` on `feature/khadok`. The adjacent extracted folder is scratch space. Gate 0 was cleared for the earlier presentation pass. Its 39 browser passes and 80 unit passes are historical until this iteration is verified.

## Implemented

- Four drawn Mimo poses, separate market host body and portrait, seated local tabby, and optimized alpha WebPs in `src/khadok/art/`.
- Centralized Bangla and English resources, Bangla default, offline Noto font, native language switch and branded, asset-driven loading.
- Scoped changes to `entry.ts`, `KhadokScene.ts`, `StreetOverlay.ts`, `StreetAudio.ts`, `streetState.ts`, `difficulty.ts` and shared audio context access.
- Three difficulty settings, two default rhythm rounds, untimed accessibility, a brass-plate Echo Meow gate and additive checkpoint fields.
- Four-channel mix, original synthesized score and environmental layers, and prepared voice-cue registry.

## Pending

- Run `npm.cmd run check` and `npm.cmd run test:e2e` with `DECODIFY_E2E_CANVAS=1`, then focused automatic rendering. Route only through localhost. Put TMP, TEMP, and npm cache on F:.
- Capture menu, loader, opening, encounter, final gate, mobile and Chapter 1 clear screens in the running build. Sample 90 animation frame intervals at a settled checkpoint, including physics tick rate.
- Verify no private name or hash matches in `dist`, no tracked reference files, and HTTP 403 for the reference contact sheet and video. Keep browser requests on localhost.
- Update the audit, chapter report, visual QA and release checklist with observed results and links.
- Obtain approved Saiful likeness consent and review. Blender or equivalent, genuine Bangla voice recordings, a fuller score, real device and listening review, a native-language editorial pass, standalone redistribution rights and user acceptance are open.

## Saiful’s shutter and the brass yard

Chapter 1 grows from 109 to 170 tile columns while the opening tutorial and the first drains retain their geometry and movement tuning. Saiful keeps a physical rolling shutter closed until the rhythm challenge is completed. He warns the player when they approach it, explains the route, and raises it on success. The brass gate then reveals a second area. The player crosses wider drains, times a crossing around a rolling handcart, wakes a high and low bell with Echo Meow, and opens the courtyard door. Three more optional fish and two checkpoints extend the route. Progress from older checkpoints remains usable. The bell state survives reload.

The new 1920-pixel WebP panorama adds painted tin, weathered brick, brass-lit shops and an old courtyard door. It crossfades at the first gate. The runtime environment art is an artistic reconstruction based on the supplied neighborhood cues. `asset-sources/brass-yard.png` is its original generated master. Saiful still uses the existing fictional body and portrait. Identifiable photo-derived art is pending confirmation of the subject and his permission. The 56% increase describes map width. First-time play duration remains unmeasured.


## Voiced market encounter

Saiful’s shutter now opens with a four-turn voiced conversation before the public rhythm challenge and a two-turn exchange afterward. The Bangla-first scene uses as large a portrait for Mimo as for Saiful, with a visible speaking highlight and subtitles. Mimo’s lines are presented as thoughts. E and the native buttons advance. The player can replay a line and return to the street. After solving both bells, talking to Saiful again plays a separate farewell.

The seven lines per language are original local eSpeak NG synthesis, encoded as mono Opus. They play offline and respect mute and the dialogue mix. Actors and verified real-person recordings remain open. The shipped portrait is fictional pending confirmation of who Saiful is in the photo and permission to use his recognizable likeness. Mimo’s close-up is framed from the existing reference-informed market illustration.

On desktop Chromium and emulated Pixel 7 the Bangla Saiful and Mimo clips played, the replay button played Mimo’s line again, and there was zero horizontal overflow. The captures use an isolated fixture checkpoint to open the conversation for visual inspection. [Desktop Mimo](encounter-qa/desktop-mimo.jpg) · [Mobile Saiful](encounter-qa/mobile-saiful.jpg)


## Photo-based cast and compact onboarding

The latest directly supplied Saiful and Mimo photos were used as visual references to generate new alpha illustrations. The local build uses Saiful’s checked shirt, hair and beard on his standing sprite and matching portrait. Mimo’s new four-pose gameplay strip and separate close-up preserve the pale nose blaze, pale muzzle and olive eyes. The existing tile collision and player controller remain the source of gameplay movement. User review of the resemblance remains open.

The compact conversation card keeps the street visible. Its portraits mark the active speaker, and the controls support advancing, listening again, or leaving. Smaller viewports show the current speaker’s portrait. A short opening HUD tutorial covers movement, jumping and talk, even when the cinematic is skipped. Near Saiful, the world sign shows E and the contextual button is clickable. On touch screens, the button gives the equivalent action. The shutter now explicitly directs players back to Saiful when closed.

Both generated source masters are archived outside the runtime import graph. FFmpeg isolates the figures, packs the 128 × 80 cat frames into a WebP atlas, and exports two dialogue thumbnails and the street sprite. The attached source photos are not distributed in the build. The audio remains the existing offline synthetic Bangla and English clips.

[Opening tutorial](final-look-qa/desktop-tutorial.jpg) · [Saiful and talk prompt](final-look-qa/desktop-talk-prompt.jpg) · [Desktop dialogue](final-look-qa/desktop-saiful.jpg) · [Portrait mobile dialogue](final-look-qa/mobile-mimo.jpg)


## Chapter 1 score and transition pass

The original Web Audio score uses a six-eighths market theme with synthesized flute-like lead, plucked string accompaniment and hand-drum accents. Read `src/khadok/marketScore.ts` for the written motif. The same cue-open event that updates the rhythm panel now triggers the round’s next pitched drum cue. Correct taps answer it, and untimed play continues to produce a reply. The exploration music clears previously scheduled notes when the scene changes, lowers under dialogue, and returns on exit. The brass gate and two courtyard bells use pitches from the same motif, and completion plays a short closing phrase.

Saiful and Mimo have refreshed close-ups from their existing reference-based art. Mimo’s new portrait also appears in the opening. The two gates lift smoothly while the physics opening takes effect immediately. Opening, encounter, rhythm and reward cards use short entrances, with motion disabled when reduced motion is enabled. The final caption now carries the scent story through the courtyard door.

The timed Bangla keyboard playthrough started from the title, completed all seven normal-difficulty rhythm inputs and reached the final door. An instrumented desktop Chromium run saw the UI cue and oscillator scheduling within 15.7 ms for all seven sampled beats. That figure is browser dispatch timing. Speaker output latency depends on the device. The emulated Pixel 7 conversation had zero horizontal overflow. The captured exploration excerpt peaked at -21.1 dBFS in the browser recording. Dialogue voices and instruments are synthesized.

[Opening](score-qa/01-opening-mimo.jpg) · [Saiful and Mimo](score-qa/02-portrait-encounter.jpg) · [Rhythm cue](score-qa/03-rhythm-cue.jpg) · [Courtyard ending](score-qa/04-courtyard-ending.jpg) · [Mobile portrait](score-qa/05-portrait-mobile.jpg) · [Tune excerpt](score-qa/chapter-tune-preview.webm)


## Caption spacing and street materials

The interaction prompt and live caption now share one stacked layout instead of independent bottom offsets. The game uses a single contextual interaction button near Saiful rather than duplicating the text above him. The existing E shortcut, touch action, and screen-reader status remain accessible. The Chapter 1 playthrough verifies that the local cat’s prompt sits above the caption.

The dialogue scenes are captioned. The old synthesized speech and replay button were removed from runtime and the production asset graph. Music, ambience, and rhythm effects remain available with independent controls.

Mimo’s opening close-up and dialogue now use a cutout of the supplied cat photograph. The Local Cat caption uses a small crop of the corresponding cat photo. Mimo’s moving frames and Saiful’s sprite and portrait still use photo-based illustrations. The supplied Saiful attachment was available to the earlier image-generation tool. A standalone photo file was not available in the accessible attachment directory for a new direct crop. Gameplay uses the existing reference-based animation so pose changes are consistent.

Concrete, timber, and shutter metal use small crops from the reference package with the raw photos excluded. The street adds a generated planter, dhol, handcart and bell plaque. Shelf brackets and supports better match the new timber and leave collision geometry alone. Canvas uses pre-scaled panorama textures and the existing outer scaling mode. Generated source assets and their provenance stay outside the runtime graph.

[Real Mimo in the opening](street-material-qa/01-real-mimo-opening.jpg) · [Market materials](street-material-qa/02-street-materials.jpg) · [Desktop prompt and caption](street-material-qa/03-desktop-prompt-clear.jpg) · [Mobile prompt and caption](street-material-qa/03-mobile-prompt-clear.jpg)


## Chapter 2 first playable

Chapter 1’s rhythm coaching now has a rougher market-street voice in the text. Chapter 2 is connected to Chapter 1 completion, with the verified slice and remaining review items recorded in the [Chapter 2 report](CHAPTER_02_REPORT.md).

Final correction run passed all three cases, including actual missing-art recovery and mobile Shaon combat. Final production check passed with 212 unit tests. Across the two browser groups, all 63 distinct cases passed after the outdated asset route was corrected. No remaining failed case in the scoped verification.
