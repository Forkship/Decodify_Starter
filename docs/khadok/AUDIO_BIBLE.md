# Audio bible

## Current continuous Part II contract — 30 December 2026

The supplied 211.44-second folk recording accompanies the memories; the supplied 63.869-second street beat accompanies Part II. Keep the established singleton, independent mix/mute, 120 Hz high-pass, −8 dB low shelf, compressor and 650 ms cross-theme fades. Street loops use .45-second trailing/.35-second leading gain envelopes. A restrained original rotor cue and brief music duck introduce the helicopter. Default effective folk/street gains are .1056/.1344 before filtering/compression. The local trailer edits these same supplied recordings; no imitation music or real-person voice is generated. Playback/mute and encoded trailer audio were verified; subjective listening and publication approval remain separate. [Audio/source details](asset-sources/PART_02_PROVENANCE.md).

Earlier specifications and verification records below are historical where they conflict with this owner-authorized structure.


## Current Chapters 1–2 identity pass — 28 December 2026

Dialogue is caption-led in Bangla with optional English; no speech recording or real-person voice imitation has been added. Normal rhythm now has 3+4+5 authored beats. Cue events layer a deterministic filtered-noise hand-drum transient with the established original pitched percussion. Exploration score, lobby fan/room tone, footfalls, paper/parcel/stamp cues, Pounce and reward sounds retain separate music/ambience/effects gains, pause fading and mute support. This continues the project's original procedural Web Audio composition workflow.

Local review recordings and level measurements belong in `identity-review-qa/`; capture/peak analysis is distinct from subjective listening. Do not claim actor voice work or listening approval from automated checks. Older speech-clip and two-round notes below describe previous iterations.

**Current recovery status (28 December 2026):** the surviving runtime uses three channels (`music`, `ambience`, `effects`) and captioned dialogue. Older voice-registry, synthesized-speech and replay descriptions below are historical; those speech assets are no longer in the production graph. Recovery preserved the score and effects and brought Chapter 2 pause/mix controls into parity. See [the recovery report](RECOVERY_REPORT_2026-12-28.md).

Chapter 1 uses one shared Web Audio context and routes original wind, bird calls, a spaced melodic phrase and soft movement transients through chapter-specific gains. The phrase uses an airy sine lead and plucked lower tones. Existing rhythm, unlock and interface cues remain audible over the ducked exploration layers. Pause and mute fade the chapter output. Leaving the scene disconnects the layer and restores the host's effects volume.

Music, ambience, sound effects and dialogue have independent persisted sliders in the chapter pause panel. The chapter remains captioned in all mix configurations. All current audio is synthesized at runtime. Natural feline vocalizations, a richer street environment and a recorded instrumental score still need audio production.

The `VoiceCue` union and locale-indexed recording registry in `StreetAudio.ts` accept approved local URLs. Organize genuine cast recordings by cue, match subtitles to edits, retain explicit voice permissions, and deliver trimmed mono Opus with a short room tail and no clipping. Check transitions and pronunciation with a Bangladeshi speaker. No voice performances have been supplied, cloned or claimed.

## Voiced market encounter

Saiful’s shutter now opens with a four-turn voiced conversation before the public rhythm challenge and a two-turn exchange afterward. The Bangla-first scene uses as large a portrait for Mimo as for Saiful, with a visible speaking highlight and subtitles. Mimo’s lines are presented as thoughts. E and the native buttons advance. The player can replay a line and return to the street. After solving both bells, talking to Saiful again plays a separate farewell.

The seven lines per language are original local eSpeak NG synthesis, encoded as mono Opus. They play offline and respect mute and the dialogue mix. Actors and verified real-person recordings remain open. The shipped portrait is fictional pending confirmation of who Saiful is in the photo and permission to use his recognizable likeness. Mimo’s close-up is framed from the existing reference-informed market illustration.

On desktop Chromium and emulated Pixel 7 the Bangla Saiful and Mimo clips played, the replay button played Mimo’s line again, and there was zero horizontal overflow. The captures use an isolated fixture checkpoint to open the conversation for visual inspection. [Desktop Mimo](encounter-qa/desktop-mimo.jpg) · [Mobile Saiful](encounter-qa/mobile-saiful.jpg)


## Chapter 1 score and transition pass

The original Web Audio score uses a six-eighths market theme with synthesized flute-like lead, plucked string accompaniment and hand-drum accents. Read `src/khadok/marketScore.ts` for the written motif. The same cue-open event that updates the rhythm panel now triggers the round’s next pitched drum cue. Correct taps answer it, and untimed play continues to produce a reply. The exploration music clears previously scheduled notes when the scene changes, lowers under dialogue, and returns on exit. The brass gate and two courtyard bells use pitches from the same motif, and completion plays a short closing phrase.

Saiful and Mimo have refreshed close-ups from their existing reference-based art. Mimo’s new portrait also appears in the opening. The two gates lift smoothly while the physics opening takes effect immediately. Opening, encounter, rhythm and reward cards use short entrances, with motion disabled when reduced motion is enabled. The final caption now carries the scent story through the courtyard door.

The timed Bangla keyboard playthrough started from the title, completed all seven normal-difficulty rhythm inputs and reached the final door. An instrumented desktop Chromium run saw the UI cue and oscillator scheduling within 15.7 ms for all seven sampled beats. That figure is browser dispatch timing. Speaker output latency depends on the device. The emulated Pixel 7 conversation had zero horizontal overflow. The captured exploration excerpt peaked at -21.1 dBFS in the browser recording. Dialogue voices and instruments are synthesized.

[Opening](score-qa/01-opening-mimo.jpg) · [Saiful and Mimo](score-qa/02-portrait-encounter.jpg) · [Rhythm cue](score-qa/03-rhythm-cue.jpg) · [Courtyard ending](score-qa/04-courtyard-ending.jpg) · [Mobile portrait](score-qa/05-portrait-mobile.jpg) · [Tune excerpt](score-qa/chapter-tune-preview.webm)

## Arena arrival cough

A 3.2-second original nonverbal cough/breath effect was generated with Sound and exported to src/khadok/audio/mimo-arrival-cough.wav. Runtime normalization avoids clipping and playback uses 46% of the effects mix. It is triggered once in the protected arrival, suppressed by mute, paused with gameplay and stopped on scene shutdown. Source/state files stay local in the ignored QA folder. Exact prompt and verification: ARENA_ARRIVAL_COMBAT_2026-12-31.md.
