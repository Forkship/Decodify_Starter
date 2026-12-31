# Chapter 5 — Lady Don’s Kitchen

## Shorter chase and transition-reliability revision ? 31 December 2026

The owner requested a direct push to main after verification. Chapter handoffs now display a persistent scene snapshot/approved background and loading progress while assets load, with retry if loading stalls. The lift completion card is compact, the parcel/bonus shelf scene has refined ledges and crisp labels, and the 16-second montage uses twelve edited story beats with improved actor staging. The runner is shorter, with a brief optional automatic plane boost, a safe return to street obstacles, a larger following Lady Don, readable moving tom-toms, a stronger helicopter entrance and a short midnight approach to the arena. Existing save timelines, fish and skills are retained.

Verification: 214 units and final production checks pass; 163 distinct browser scenarios are covered across the full run and documented corrections. See [the cinematic rework report](CINEMATIC_REWORK_2026-12-31.md) for exact run counts, original failures, corrected assertions, visual evidence and limits.

## Latest chapter locks and rooftop handoff ? 31 December 2026

Later chapters now show explicit disabled locks and unlock in sequence; valid earned saves are preserved. The kitchen escape leads through a short rooftop breathing beat into the animated memories montage and chase automatically. Rooftop exploration can defer departure; the right-hand paw-print route starts it directly. Lady Don has matching smoke surprise, shielding, coughing and searching poses, plus consistent montage/interlude appearance. A Canvas text scaling defect found in the screenshot review was corrected and covered by a regression guard.

Verified: 212 unit tests, five maps, TypeScript and production build; 155/155 full browser cases, 9/9 targeted follow-ups and the final 1/1 rooftop-label regression (156 distinct scenarios overall). Desktop and rotated-phone Bangla captures have no page errors or horizontal overflow. No physical-device or new hardware-WebGL benchmark is claimed. No commit, push or deployment. See [the final handoff review](ROOFTOP_HANDOFF_REVIEW_2026-12-31.md) for evidence, limits and the verified launch command.


## Latest rooftop-context correction

The [lane/rooftop follow-up](LANE_ROOF_REPORT_2026-12-30.md) separates the kitchen escape lesson from rooftop celebration. Dance is now available only on the roof; kitchen banter no longer claims the cats have already reached it. Vanish still unlocks at the rescue and remains a permanent earned reward on replay. The rooftop keeps the approved backdrop with a rest mat, localized signs and onward paw-print markers. Rotation and visibility interruption now pause rooftop exploration safely too. Earlier dance-in-practice descriptions below are superseded.

## Companion movement and scenery follow-up — 30 December

Tuktuki now accelerates/brakes, turns toward actual travel, uses distance-driven strides and makes a small following hop. The rescue hands control back without snapping the cats to new positions. Mimo has an optional B/touch paw-step and hop celebration, plus the correct Slide Punch pose. Eleven varied bilingual banter pairs add everyday Bangladeshi humour. Replayed/paused kitchens retain full scenery scale. [Implementation and limits](COMPANION_POLISH_2026-12-30.md).

Verified: 176 unit tests, five maps, TypeScript and production build; affected Chapter 5 Canvas 16/16, AUTO 15/15 plus the final rescue/native-route checks 2/2. Desktop, portrait and landscape Bangla motion/layout captures pass. All 510 pre-task files remain present; 99 existing art files, both music files and base movement physics are unchanged. No new commit, push or deployment. Earlier verification sections below are historical.


Local implementation, 30 December 2026. This follows the owner's latest kitchen/rescue brief and explicit answer that Mimo permanently gains Vanish. It supersedes the older Queen Mother puzzle/reward outline in `scenes/05.md`. Chapter 6 runner gameplay is deliberately deferred; the playable endpoint is the rooftop with Tuktuki following Mimo.

## Playable sequence

1. Complete Skeleton Tanisha's Chapter 4 lift ride. “Follow the scent · Chapter 5” saves the destination before a single guarded handoff. Earned chapter selection and Continue also enter the kitchen.
2. Walk right toward the chicken in the open fridge. The wooden door opens, the camera eases to the arena and Lady Don enters holding a jharu. The original supplied arena recording crossfades in.
3. Survive three readable attack patterns: low broom waves to jump/counter, a marked overhead swing to sprint away from, then paired waves. Throw reusable fish during recovery; Slide Punch can counter waves or strike at close range. Normal difficulty remains the default; assist/relaxed pacing remains available.
4. At half strength after at least 12 seconds, or after 45 seconds of survival, Lady Don corners Mimo. This is a scripted story setback, not a false game-over. Her strength never drops below 6/12; she is not defeated.
5. Tuktuki runs/jumps in, bats a small cartoon mist bottle toward Lady Don and demonstrates Vanish. No injury, blood or realistic harmful spray is depicted. Mimo recovers three hearts. The permanent reward is saved before the unlimited safe practice.
6. Press V / Vanish, head right, wait safely if the ability needs to recharge, then Vanish past the doorway. Tuktuki follows, and both reach the sunset rooftop. Completion and both cats' destination persist. Explore, replay or return to the menu. The next chapter is teased as “Second Life”; there is no runner mode yet.

## Controls and presentation

PC: arrows/A–D and jump as before; Shift/X = Sprint, F = Slide Punch, J held or E = reusable fish during combat, V = Vanish. Touch has the same movement/jump controls and a bounded ability dock. The existing Chapter 2 Pounce adapter supplies Sprint; the original movement controller/physics tuning is unchanged. Collected Chapter 1 fish remain a collection total, never ammunition currency. No money system is introduced.

Vanish lasts 2.8 seconds, recharges in 6.5 seconds and gives both cats a translucent outline/ring. Its saved active time is bounded and restored; active movement bursts are cancelled on restart. Locked activation and duplicate activation are rejected. Three visible SVG hearts, brief hit protection, reload protection and an explicit zero-heart retry remain available. Retry restores a safe arena position, three hearts, released input and cleared transient abilities.

Lady Don has six photo-derived painted poses: idle, wind-up, low sweep, overhead swing, deflection and healthy mist surprise. Tuktuki has six orange-and-white cat poses based on the supplied angles. Camera movement, mother reaction, fish cast, rescue arc and following animate separately from fixed-step collision. The earlier approved Mimo atlas is reused. These are 2D pose atlases, not rigged models. New kitchen/rooftop backgrounds contain no baked-in playable cats.

The compact top boss bar leaves the arena visible. Dialogue appears in a short speech bubble with conversational Bangla by default and an English alternative. Story-only Skip / Enter advances one beat; it cannot skip the fight or earn Vanish early. Pause/settings and hidden-page/orientation changes release all held inputs and freeze the relevant clocks. Portrait remains playable with an optional landscape suggestion. Reduced motion removes cosmetic wobble, reaction blink and particle effects while retaining gameplay cues.

Shared settings now use readable, centred cards: sound, accessibility, language/difficulty, controls and portable save transfer. Desktop uses two columns, narrow screens one. Sliders have named channels and percentage values; toggles expose pressed state; controls remain touch-sized and the panel scrolls. Existing save import/export and independent audio controls are retained.

## Persistence and architecture

`KitchenScene.ts` reuses GameScene, KhadokPlayer, StreetOverlay, StreetAudio, the chapter resolution adapter and ThreeHearts. `kitchenState.ts` is the pure encounter/checkpoint model; `vanish.ts` owns the ability clock. `05.json` is the fifth registered authored map. No alternate campaign or new physics system was built.

The existing progress record adds validated optional `kitchen`, `vanish` and `chapterFiveCleared` fields. Checkpoints include phase/clock, safe position, hearts, Lady Don strength/cycle/aim, fight time and bounded ability cooldowns. Earlier records remain readable. Portable archives carry the nested checkpoint and union permanent rewards. Unearned pre-rescue Vanish state is rejected; earned replay preserves the ability. Continue prioritises the latest kitchen checkpoint. Destination completion is written before rewards/handoffs, and repeated scene entry is guarded.

The two owner-supplied MP3s remain byte-for-byte unchanged. Existing modest gains, bass filtering, compressor and 650 ms crossfades are preserved. Boss music is selected only for fight/cornered phases; the journey recording returns for rescue and escape. A singleton owns two players across scene changes. Pause, mute, tab visibility and settings remain functional. This pass adds written dialogue and reuses original interaction effects; no new speech recording was produced. [Artwork/audio provenance](asset-sources/CHAPTER_FIVE_PROVENANCE.md).

## Defects found and corrected during this pass

- Adding a cropped door texture frame changed Phaser's default first frame, causing a stretched/blank background. Kitchen/roof rendering now explicitly selects `__BASE`; browser assertions cover it.
- The inherited boss HUD shrank to its text width. Chapter 5 now has an explicit bounded width and mobile placement.
- Initial camera centring could hide Mimo after the high-density resolution adapter. The chapter now centres on authored logical positions and follows the escape within bounds.
- The first Tuktuki strip included neighboring pose fragments. A separate v2 sheet uses inspected transparent gutters and a shared scale/baseline; v1 is preserved outside the runtime graph.
- Retry now resets the body to the saved safe arena spawn and clears ability transients before writing/restarting.
- Earned Vanish on replay is preserved without allowing fabricated pre-rescue unlocks.
- Restored rescue checkpoints now use Tuktuki's own line. Cinematic/ending poses stand on the floor instead of inheriting an uninitialised airborne pose; inactive touch controls hide behind modal cards. The final native/layout routes recheck this presentation polish.
- Pause resets the held fish key, cosmetic impact puffs honour the effects setting, and only the selected difficulty receives the gold highlight.

## Verification

Final checks: **172 unit tests / 26 files**, **five valid maps / zero warnings**, TypeScript and ordinary production build pass. All **121 distinct Canvas cases** pass across the broad run and corrected/final checks; final Chapter 5 **14/14 Canvas** and **14/14 AUTO** pass. AUTO was run without tracing on this software-WebGL host after traced native-input runs lost fights; no gameplay state was changed to force victory. Native Chromium and installed Firefox complete the kitchen, fight, rescue, practice reload and rooftop routes. Fifteen Bangla phase/layout fixtures plus settings were captured and inspected across desktop, portrait and landscape. Exact data and limitations: `chapter-five-qa/verification.json`.


Run history: the broad suite completed with 118/119 passing; the asset-recovery assertion used the wrong English button label (“Retry” versus “Try again”). The corrected recovery route passed. Final Chapter 5 Canvas and AUTO runs each pass 14/14, covering native full fight/rescue/escape, real three-hit retry, touch escape and rotation, settings, five restored story phases, permanent replay unlock, held-fire pause recovery and guarded cinematic skip. A further six focused checkpoint/settings cases pass after the restored-caption/selected-colour correction. Assertions were retained. The final pose/modal-only polish is checked in the native route and all 15 layout fixtures; the ordinary build was rerun after it.

Preservation audit: all 480 pre-task files remain present. All 94 pre-existing art files, both supplied recordings, `src/entities/Player.ts` and `src/config/physics.ts` match the pre-task backup. Both locales have matching 498 keys/interpolation slots and no replacement characters. Branch/HEAD are unchanged and the index remains empty. No commit, push, deployment, save deletion, dependency reinstall or execution-policy change was performed.

Eight sequential production rendering samples (90 frame intervals each, two trials per desktop/mobile renderer profile) measured Canvas median 16.7 ms and p95 16.7–16.8 ms. AUTO used SwiftShader software WebGL: median 33.3–33.4 ms, p95 49.9–50.1 ms. Simulation stayed about 60 steps/second; all samples had zero overflow and runtime errors. This benchmark uses a disclosed invulnerable combat fixture to keep a game-over card from changing rendering load; it is separate from the native playthroughs. The last CSS change only hides inactive modal controls and does not change combat rendering.

Native Chromium observed exactly two music players: boss gain target 0.1536 with playback ready during the arena, then journey 0.1248 with the boss player paused after rescue. These are mix targets, not acoustic loudness measurements. Installed Firefox 162.0.2 completed the Bangla fight, rescue, practice reload and rooftop escape. Its isolated test profile required a navigation retry after an initial `NS_BINDING_ABORTED`; the completed route logged no runtime errors.

Physical Android/iOS hardware and subjective listening on the owner's speakers are not available to this local browser review. Software-WebGL and the existing large Phaser bundle warning must be reported separately from passing functionality. Do not interpret the 1,000 pure encounter stress trials as 1,000 browser playthroughs.

## Local review

From `F:\Memo game\Decodify_Starter`, run `npm.cmd run local` and open **http://localhost:5210/?renderer=canvas**. `npm.cmd` avoids the machine's blocked PowerShell `npm.ps1`; no policy change is necessary. Continue uses the existing same-origin save. Chapter 5 is available after Chapter 4 completion; saves from a different localhost port require the existing export/import because browser storage is origin-specific.

Pre-task backup: `F:/Khadok-Recovery/chapter-five-20261230/before.tar` and `before.patch`. The final archive/patch and verification summary are saved in that same external recovery directory when the local review is complete. Raw references and QA captures remain excluded from production.
