# Shaon arena production and Chapter 4 lift

This revision follows the owner's supplied audio and latest instruction to polish the first boss encounter and continue into the lift chapter. It supersedes the earlier Chapter 4 review-boundary limitation. All work remains local on feature/khadok, with no new commit, push or deployment.

## Player-visible implementation

Five intermediate stair steps cycle through solid, visibly cracked warning and briefly missing states. Selection is seeded rather than unpredictable every frame. Landings remain permanent; occupied steps remain solid, assistance slows the cycle, pause freezes it, and unstable steps never replace a safe checkpoint. The existing course, original controller and all previous artwork remain.

Shaon now has a generated identity-matched anticipation/overhand-release/kneeling K.O. strip. Stone attacks originate at his throwing hand and follow aimed ballistic arcs, with a landing marker, a bouncing variant and a paired later attack. Fish fly in a light arc from Mimo's short throwing pose. Swept segment collision prevents fast diagonal projectiles from tunnelling or falsely hitting through their bounding rectangle. Brief stylized red particles mark successful hits; reduced effects suppress particles and extra pose movement. No graphic injury is depicted. Bangla comic callouts remain short. The compact health bar sits at the top center; hearts and retained fish sit at the left, Pause at the right, and phone Fire stays clear of jump controls/captions. Decorative toys and the old nameplate disappear during the fight. Victory presents a large K.O., earned Slide Punch and the direct lift entry.

Chapter 4 is a registered, separately lazy-loaded playable scene. Mimo enters the original fictional marble/steel lift foyer, speaks to Tanim through an intercom, answers a short riddle and follows an untimed diamond/circle/star sequence. Wrong answers retain correct work. Correct symbols survive reload, including the ready-to-board state. Animated metal doors reveal the cab. A three-trolley ride teaches the victory-earned Slide Punch; jumping avoids trolleys and Echo Meow pauses them. An optional moving bench leads to a brass keepsake. Iftee appears at the fifth-floor payoff. Scent Sense unlocks after the ride and G/touch displays an authored scent trail. Chapter 5 remains unimplemented.

The trolley spawn was moved farther away after testing exposed repeated Slide Punches leaving Mimo too close to the next spawn. Three-heart depletion has an explicit saved retry, restoring movement and health without removing solved symbols/trolleys. Pause/settings freeze ride and ability clocks. Chapter selection, Continue and asset-failure retry retain the lift destination. Lift checkpoints are nested in the existing campaign record; the portable archive still contains three records. A durable Shaon-victory flag preserves lift access when Chapter 3 is replayed. Fish totals and earlier powers survive chapter changes, imports and cross-tab saves.

## Supplied music

Only the owner's two supplied local MP3 files are used: alex-morgan-battle-boss-fight-game-music-583276.mp3 for active boss combat; maksymmalko-pets-sweet-cat-dog-animals-music-249668.mp3 for menu, exploration and the lift. Runtime copies are src/khadok/audio/boss-battle-user.mp3 and journey-pets-user.mp3. The originals remain unchanged in F:/DOWNLOADS. No music was fetched or reconstructed. Source filenames identify the supplied files, not an independently verified license grant. This revision keeps the integration local.

One campaign music manager owns two media players; scene changes cannot stack independent recordings. Tracks crossfade over 650ms. Pause/mute/hidden-document stop playback, dialogue/rhythm duck it, and existing independent music/ambience/effects controls remain functional. The original procedural music is retained in source but no longer scheduled over the supplied recordings. Original sound effects and ambience remain.

Both tracks pass through a 120Hz high-pass, a -8dB 180Hz low shelf and a gentle compressor. At the saved default 48% music setting the final gains are 0.1248 for exploration and 0.1536 for combat. Four-second decoded sample measurements gave exploration peak 0.08235/RMS 0.01504 and combat peak 0.14534/RMS 0.03196; these sampled segments are not whole-track loudness certification. The filter response is approximately -22.35dB at 50Hz. Subjective loudness still depends on device/headphones and user volume. The full analysis is in local arena-lift-qa/supplied-audio-analysis.json.

## Artwork and provenance

Built-in imagegen was used under the owner's existing likeness/reference permission. Earlier art was preserved; two sibling runtime assets were added: src/khadok/art/shaon-arena-v2.webp and lift-foyer-v1.webp. Ignored masters are under docs/khadok/asset-sources/. The Shaon prompt requests the approved face, glasses, olive hoodie/red-cream scarf, three isolated transparent anticipation/release/kneeling poses and no text or added people. The foyer prompt requests a wide side-view fictional open steel cab with brown marble, green grill/plants and the established warm art direction; the private lift photo supplies material inspiration only. Full prompts are recorded in asset-sources/ARENA_LIFT_PROVENANCE.md. Exports resize/crop/encode the outputs without repainting identity.

## Verification and limits

Initial focused checks passed six boss cases, then five new lift/audio/step cases. The complete Canvas run passed 101/102; its one failure expected the obsolete “Chapter 4 upcoming” copy. That expectation was updated while retaining the legacy ribbon/no-early-power assertion. Final focused results and production checks are recorded in the verification addendum below.

Native desktop, portrait and landscape review reached boss victory and lift completion with zero browser errors and no horizontal overflow. Mobile combat used simultaneous native touch firing/jumping. Early serial Playwright taps and later simultaneous recorded browser runs distorted input timing; failed evidence remains local and is not counted as a pass. A fresh isolated run is used for final acceptance. These are emulated devices, not physical-phone certification.

Installed Firefox 162.0.2 independently completed the Bangla boss fight, direct lift handoff, intercom/symbol sequence and three trolley encounters. The saved lift reached stage 3 with three hearts, all earlier powers and unchanged fish, and zero logged runtime errors. Its focused summit checkpoint seeded prior objectives only. Local screenshots/video and JSON are under docs/khadok/arena-lift-qa/.

## Preservation and review

Before this revision, source/tests/scripts/docs and the tracked diff were backed up at F:/Khadok-Recovery/arena-lift-20261229/before.tar and before.patch. All previous uncommitted implementation files, raw references, source masters and recovery archives remain. HEAD stays at the earlier approved Chapters 1-2 milestone 06c86f68ee3c5f3527797efbeb4950c4e799cdc7; no reset, clean, dependency reinstall or execution-policy change occurred.

Run npm.cmd run local from F:/Memo game/Decodify_Starter and open http://localhost:5210/?renderer=canvas. Normal progression is climb → automatic Shaon fight → K.O./Slide Punch → Enter the lift → intercom/symbols → trolley ride → fifth-floor/Scent Sense. Space/Up jumps, J/E fires fish, Shift Pounces, F Slide Punches, Q uses Echo and G uses earned Scent Sense. Touch equivalents use the existing controls and focused ability buttons.

## Verification addendum

All **102 distinct Canvas browser cases** were verified across the full 101/102 run and the corrected/final focused runs. The one full-run failure was obsolete upcoming-chapter text. The final 19-case focused run passed 18; its native trolley driver was rerun alone and passed 1/1 in 32.6 seconds. Multiple simultaneous recorded reviews had overloaded the host during that earlier failed attempt.

AUTO/WebGL checks passed **12/13 in 3.0 minutes**: automatic boss victory, death/retry, mobile controls, music switching, step cycling and lift asset/save checks passed. The full timed trolley driver lost its attempt on software SwiftShader. This is a recorded renderer/input-timing limitation, not an all-renderer completion claim. Canvas remains the canonical local renderer; installed Firefox independently completes both encounters.

Preservation audit confirms all **90** earlier artwork files and src/config/physics.ts/src/entities/Player.ts are byte-identical, both MP3 copies match the owner's originals, **436** localization keys/placeholders match, HEAD stays at the earlier milestone and the Git index is empty.

Final ordinary production check passed: **155 unit tests in 24 files**, four valid maps with zero warnings, TypeScript/identity/secret checks and build. The exact-case input audit checked 157 TS/CSS files and 164 imported inputs. The ordinary artifact is **63 files / 14,123,677 bytes**, including the supplied MP3s; 42 WebP metadata files and all 33 private originals were audited with no raw-reference matches, private metadata or development fixture markers.

The final isolated landscape review (native touch, 915x412 CSS pixels at review DPR 1 to avoid recording/screenshot load) reaches Shaon K.O. and lift stage 3 with zero runtime errors/overflow. Desktop and portrait captures show the final generated foyer; the threshold was aligned 18 logical pixels upward after visual review to keep Mimo's paws on its authored floor. A screenshot timeout in the earlier high-DPR recorded landscape run is retained as failed media evidence; it does not replace the successful isolated route.

Full new-course recorded review was attempted but did not complete under concurrent recording load; it is not claimed as a fresh end-to-end climb pass for this revision. The unchanged climb was previously completed, the new step safety/disappearance/return behaviors have native and unit coverage, and the revised summit/lift routes complete independently in Chromium and installed Firefox. Optional random-step pacing remains owner playtest feedback.

Final review artifacts are backed up under F:/Khadok-Recovery/arena-lift-20261229/after-local-review.tar and after-local.patch. Canonical server stays at port 5210. No new commit, push, deployment, reset or clean occurred.
