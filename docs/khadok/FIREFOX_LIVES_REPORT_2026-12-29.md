# Firefox death/retry failure and visible hearts — 29 December 2026

## Confirmed PC failure

The owner's screenshot identifies **Firefox at localhost:5210 with Canvas**. Previous regression runs used Chromium and did not establish that Firefox shutdown worked. The prior held-input/camera fix was real but did not fix this Firefox exception. Earlier completion claims were too broad.

Reproduced the blank screen in the installed **Firefox 162.0.2 on Windows**, using an isolated profile and a new user context. The preserved pre-pass production build was served read-only from the external backup. Started New Game and used native keyboard input to cross the low block, earn the first checkpoint and fall into the first drain. No seeded checkpoint or artificial kill was used.

On death, Firefox raised **TypeError: n.gain.cancelAndHoldAtTime is not a function** in StreetAudio.fadeScore(), called by StreetAudio.destroy() during scene shutdown. Shutdown aborted after the old interface had been removed. The scene stayed inactive in respawning mode, pending=true, with Mimo below the level; the game frame stopped at 171 while the document remained focused and visible. This directly accounts for the empty, unresponsive scene. [Captured exception and state](firefox-lives-qa/root-cause.json) · [before failure](firefox-lives-qa/before-failure.png).

## Implementation

The new holdAudioParam helper uses cancelAndHoldAtTime only where supported. Otherwise it snapshots the current parameter value, cancels scheduled automation and anchors that value with setValueAtTime before the existing short fade. The authored soundtrack, room sound, notes, buses and gain settings remain intact. Firefox shutdown, pause and dialogue transitions can now complete without this missing-method exception. Unit coverage checks the native and fallback operations, including reading the value before cancellation changes it. Browser coverage also removes the method in Chromium and exercises actual death/retry transitions.

Hearts were absent from the previous Khadok HUD and there was no three-life flow. Chapter 1 now starts with **three SVG hearts plus a localized numeric status**. The first two falls save the reduced count and respawn at the checkpoint. The third fall shows a focused, keyboard-accessible Out of hearts card with Retry checkpoint and Main menu. Retry restores three hearts while keeping checkpoint location, fish, Saiful, gate and bell progress. E or R also retries; Enter activates the focused Retry button, and Escape returns to the menu. The background camera and Mimo are placed at the safe checkpoint rather than left below the drain.

The existing v1 street-checkpoint schema has one optional lives field. Older saves default to three; zero is retained across reload so Continue returns to the recovery card, and invalid counts safely default to three. The initial spawn is also accepted as a valid unfinished checkpoint. No owner storage was cleared, no campaign reward was erased and no new save key/provider was introduced.

## Actual Firefox acceptance

The installed Firefox 162.0.2 was automated directly through its WebDriver BiDi endpoint, using a separate headless profile and a newly created user context. The owner's running Firefox profile/tabs were not accessed. [Mozilla's documented BiDi connection method](https://developer.mozilla.org/en-US/docs/Web/WebDriver/How_to/Create_BiDi_connection).

At the canonical local URL, the Bangla New Game route passed: visible three hearts, first fall → two hearts and live Mimo, second → one heart and live Mimo, third → zero hearts and recovery dialog. Reload/Continue retained the dialog; Retry restored three hearts and native walking/jumping. No browser error was recorded. [Actual Firefox capability/state results](firefox-lives-qa/after-firefox-bn.json) · [three hearts](firefox-lives-qa/after-fresh-game.png) · [third-death screen](firefox-lives-qa/after-death-3.png) · [working retry](firefox-lives-qa/after-retry-working.png).

Complete Chromium Canvas suite: **79/79 passed in 6.7 minutes**, including the deliberately missing audio-method case, both keyboard/touch five-fall/retry cases, normal Chapter 1 completion, Chapter 2/Pounce and all existing regressions. Production check passed: **136 unit tests**, TypeScript, two valid maps with zero warnings, identity/secret checks and the normal production build. The final small initial-spawn validation extension is covered by the unit check and final native Firefox run. Node experimental-storage and the existing large Phaser chunk warnings remain nonblocking.

Final installed-Firefox acceptance was repeated with native mouse clicks and keyboard input, including pause/resume before the three deaths. Firefox reports that cancelAndHoldAtTime is unavailable; the fallback therefore ran. Hearts/state sequence was 2/playing, 1/playing, 0/gameover, followed by reload/Continue and a successful three-heart retry with fresh movement and jumping. Zero browser errors were captured. Desktop, portrait and landscape gate captures were also refreshed with the hearts visible; controls remained in bounds and captions did not cover Mimo. [Verification summary](firefox-lives-qa/verification.json).

The previous unlimited-fall tests now assert the actual three-heart/retry contract instead of expecting an automatic fourth life. One initial mobile test drove back toward the drain while checking fresh movement; its movement proof now uses the safe direction before jumping, retaining the required actual-fall, visible-player and save assertions. Early Firefox QA attempts included a module-loading failure during local edits and a failed optional pause-route attempt; the retained final stable run completed both pause and death/retry checks. The bundled Playwright Firefox download reported a missing host runtime DLL, so it was not used for acceptance and no system runtime was installed; acceptance uses the owner's installed Firefox executable with isolated test profiles.

## Preservation and local review

Pre-edit scene, overlay, checkpoint model, locales, styling, focused test and documentation are copied to `F:/Khadok-Recovery/firefox-lives-20261229`; the exact pre-fix production output is retained there as dist-before. Original artwork, character atlas, physics tuning, Chapter 2 environment and movement controller remain unchanged. All work stays local/uncommitted on feature/khadok. No push, deployment or Chapter 3 work.

Open **http://localhost:5210/?renderer=canvas**, reload the game and use Continue. Three heart outlines/numeric count remain visible even at zero; zero hearts always provides a recovery action.

All **667** baseline files remain present and all **77** runtime artwork files are unchanged by hash. Shared physics/controller, maps, character pose/Pounce and both original score files remain unchanged. [Preservation evidence](firefox-lives-qa/preservation.json).

Local QA cleanup: the read-only before-build HTTP server was stopped and managed verification browsers closed normally. An initial isolated Firefox probe at port 9227 retains a disconnected automation session. Automatic approval review blocked force-stopping that test process (reported only as “blocked by policy”), so it was left running. Owner Firefox tabs/profile were not closed or accessed. The game remains at the canonical 5210 address.
