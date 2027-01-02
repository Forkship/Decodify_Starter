# Saiful’s Sound Trail — 29 December 2026

## Play locally

Run **npm.cmd run local** inside F:/Memo game/Decodify_Starter. Open **http://localhost:5210/?renderer=canvas** and refresh the existing tab to load the replacement. Continue retains campaign progression. No owner browser storage was cleared. Saved partial rhythm checkpoints resume as partial sound trails; existing completed challenges remain complete.

## Reported blockage and replacement

The owner reported being unable to move or proceed at the old one-beat practice screen. The previous challenge was a modal: world movement deliberately stopped, while demonstration/preparation/input/retry/success depended on scene update clocks and temporarily disabled the main button. Earlier automated timed playthroughs had passed; a universal engine freeze or an exact browser-specific exception was not established. The reported interaction has been replaced, rather than claiming that a particular unobserved exception was reproduced.

The replacement regression run exposed an additional input defect: the same queued keyboard event could be handled twice across a UI change, advancing a dialogue twice or exiting and immediately pausing. Khadok now records handled DOM keyboard events in a WeakSet; repeats of the same event are ignored. The focused keyboard regression deliberately re-dispatches the same Escape event and verifies the street remains playable.

**সাইফুলের শব্দের পথ / Saiful’s Sound Trail** is a persistent, visible object sequence. Mimo matches a tin can, bell and bowl to open the shutter’s sound latches. Each object has its own small original vector icon, written name and sound syllable; understanding audio or color is unnecessary. The existing approved portrait, world graphics, original sound feedback and Bangla-first presentation remain.

- A one-object guided practice teaches the interaction before the latches.
- Normal/hard progression has trails of 3, 4 and 5 objects, varied order and repeated symbols. Relaxed mode retains one 3-object latch, matching its existing saved difficulty structure.
- The next step is outlined and marked semantically; matched steps have a check mark. The sequence remains visible.
- Choose with touch/click or keyboard 1/2/3 (including numpad). Native Enter/Space works on focused buttons. Repeated keydown events are ignored by the existing input binding.
- Practice and latch breaks advance only through an explicit Start/Next action. There is no countdown, timing window, disabled demonstration wait, or dependency on music, animation completion or elapsed frames.
- Wrong choices keep prior correct choices and display a precise retry message. Optional help names and focuses the next matching object; the existing assisted/mastery flag is preserved.
- Return to street is always available, including a sticky exit bar when the card scrolls on a short landscape screen. Escape exits directly; P opens the existing pause/settings flow. Opening clears held input/velocity, and exit releases input before restoring walking.

Implementation: [SoundTrail.ts](../../src/khadok/SoundTrail.ts), [soundTrailView.ts](../../src/khadok/soundTrailView.ts), existing KhadokScene and StreetOverlay. The old RhythmLesson module is retained for recovery/legacy tests but is no longer the playable challenge. No Chapter 2 puzzle or movement system was rebuilt.

## Save compatibility and rewards

The established street checkpoint schema and keys are retained. Existing round/hits/misses/assisted values map to the corresponding trail and next object, including an older partially solved latch. Every meaningful choice saves through the existing checkpoint transaction; returning/reloading does not erase earned fish, the local cat story flag or completed latches. Practice is unscored toward a latch. Completing the puzzle removes the shutter and enters the approved success dialogue, grants the in-chapter Echo Meow, and leaves the existing gate, yard, portal and Chapter 2 reward flow in place.

The existing campaign and portable save archive remain compatible. This change does not reset the owner’s campaign or edit their browser profile. Recovery snapshot before this pass: **F:/Khadok-Recovery/saiful-minigame-before-20261228/working-tree.tar** (309,926,912 bytes). The earlier preservation baseline still has all **601 files**, all **77 runtime art files unchanged** and 15 frozen physics/player/audio/map files unchanged. The zero-byte Test-Path artifact is retained.

## Step-by-step progression through the current game

1. Continue or start Chapter 1. Follow the street, jump the gaps and speak with Saiful. Fish are optional.
2. Choose the sound trail. Start practice, choose the tin can, then choose Next trail. Match the marked objects in each latch; use help if needed. Finish the brief success dialogue and return to the street.
3. Use Echo Meow (Q or the ability button) at the brass Scent Gate. Follow its existing diagram/instructions to open the courtyard route.
4. Reach the two courtyard bells and answer with Echo Meow, using the existing platforms. Follow the updated objective to the ending portal.
5. Enter the portal. The existing automatic Bangla transition saves Chapter 1, retains collectibles/Echo Meow and starts Chapter 2 at its portal-side entrance.
6. Follow Darwan Mama’s introduction, submit the cat paperwork, sort/handle the parcels and match Ifti’s ledger stamps. The existing checkpoint, Continue, chapter selection, accessibility and mobile controls remain available.
7. Complete Chapter 2, unlock the persisted Pounce reward and optionally practice on the safe runner. Stop at the Chapter 2 ending. Chapter 3 is not started.

## Actual verification

Production check passed: both maps valid with zero warnings, TypeScript, **128 unit tests**, identity/secret checks and the normal production build. Full Canvas browser run: **66/67**; the remaining optional shelf-route case passed after correcting native input pacing in its test. Final selected run: **12/12**, including eight AUTO compatibility cases, that shelf-route recheck and three explicit-Canvas Sound Trail checks. All 67 regression cases are verified across these runs. [Exact verification scope and corrections](sound-trail-qa/verification.json).

Focused coverage proves guided/incorrect choices, explicit latch breaks, keyboard-only objects, all difficulty lengths, legacy partial save completion, pause/settings retention, native mobile touch completion and walking after exit. The existing full native Chapter 1 route now solves this replacement, then verifies Echo Meow, the courtyard and automatic Chapter 2 arrival. Existing Chapter 2 Pounce, challenges, persistence and portal recovery regressions remain included.

Actual browser review at the canonical development origin covered desktop, Pixel 7 portrait and landscape. All 3 layouts have zero horizontal overflow, controls at least 44px high, restored walking, no page exceptions and no HTTP asset failures. Visual inspection led to shorter copy, clearer object icons and a pinned exit on short screens. [Browser findings](sound-trail-qa/inspection.json).

- [Desktop puzzle](sound-trail-qa/desktop-objects.png)
- [Bangla mobile puzzle](sound-trail-qa/mobile-objects.png)
- [Landscape with persistent exit](sound-trail-qa/mobile-landscape-objects.png)
- [Street unlocked after success](sound-trail-qa/desktop-street-unlocked.png)

The actual game audio graph was captured locally while moving and playing the new puzzle: 7.62 seconds, peak -11.49 dBFS, 0 clipped samples. Existing music/ambience/effect gains remain unchanged. [Captured audio](sound-trail-qa/actual-game-audio.webm) · [Measurements](sound-trail-qa/audio.json). Measurement is not a claim of subjective listening or native speaker acceptance. Physical mobile devices and hardware GPU remain unverified; AUTO uses this host’s software graphics when necessary.

## Local status

All work remains local and uncommitted on feature/khadok. No reset, clean, commit, push or deploy was performed. No Chapter 3 implementation was started. The consistent launch URL remains **http://localhost:5210/?renderer=canvas**.
