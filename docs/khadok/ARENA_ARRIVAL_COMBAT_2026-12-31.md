# Jabbarer Boli Khela arrival and combat revision

## Road to arena

The chase now enters an 11.5-second protected arrival. Mimo slows to a walk while the night road dissolves into the Laldighi arena. He lowers himself, catches his breath and coughs; Tuktuki stays close and checks on him. Lady Don arrives from the right after the breathing beat. The cats and Lady Don ease into their exact fight positions before the controls return. There are no enemy attacks or health losses during this sequence. Skip remains available. Pause freezes the clock, and Continue restores the saved arrival beat.

Original short Bangla/Banglish exchanges establish the location, Mimo's exhaustion, Tuktuki's support and Lady Don's challenge. Arrival captions use light text on a dark background. Desktop, portrait and landscape layouts keep scenery and actors visible.

## Combat

A connected jab or kick can cancel its later follow-through into another attack, producing a faster chain. Missed strikes retain their recovery. Jab-to-kick rising attacks, hooks, counter crosses and the existing Slide Punch remain available. Precise guards receive a gold cue and a clear counter window. A dash can slip a broom strike only during its short timing window; an early dash grants no lasting immunity. Collision separation is wider to reduce body overlap at close range.

Kick animation now uses a controlled lean and return rather than spinning the whole cat through a full revolution. Brief attack arcs show reach. Normal guard and perfect guard have distinct green/gold feedback. Existing three boss phases, feints, rushes, cooldowns, Tuktuki's limited assistance, victory reward and beach ending are preserved.

The desktop combat dock and mobile touch controls use bounded layouts, clear primary attacks, distinct guard styling and at least 44px targets. Portrait retains two rows. Reduced effects suppresses cough bobbing, dust and attack arcs.

## Sound provenance

Runtime: src/khadok/audio/mimo-arrival-cough.wav. Generated once with the built-in Sound tool, 3.2 seconds, stereo PCM16 at 48kHz. No existing recording or person's voice was imitated. Prompt: A small tired cat's soft dry coughs followed by gentle panting after running: two quiet coughs, a short breath, then one softer cough. Close clean game sound effect, light comic character performance, no words, no music, no background noise, no distress or choking, no harsh loudness. A brief exhausted but safe arrival moment.

The source peak was 0.116; runtime PCM receives a 4.3x normalization for audibility without clipping. Playback is scaled to 46% of the effects setting, muted with the game, stopped on pause and destroyed on scene shutdown. It is triggered once per arrival. Original WAV and matching continuation state remain in the ignored local QA folder, excluded from Git.

## Verification

Production submission check passed: five maps, TypeScript, all 218 unit tests and build. Four new units cover protected arrival, connected/missed attack recovery, precise guard lifetime and timed-dash immunity. The final 24-case browser run passed all cases with exit code 0 (boli-qa/arena-revision-final-browser.log). It covers the new arrival in desktop, landscape-phone and portrait-phone layouts; cough volume/one-shot behavior; pause; protected health; smooth actor-position handoff; touch-target bounds; Bangla muted/reduced-motion reload; native keyboard and touch duels; phase/checkpoint retries; final reward and credits. The existing Part II music, flight, pursuit, saved progression and full-run replay tests also pass.

An initial 23-case browser run passed 22. The remaining assertion expected lowercase 'out of breath'; the new dialogue was adjusted naturally to retain that phrase. Screenshot review also caught dark arrival-caption text against its new dark panel; the caption foreground was corrected.

No new physical-phone or hardware-WebGL benchmark is claimed. Graphics remain detailed 2D pose animation. The existing Vite chunk-size warning remains.

## Evidence and delivery

Visuals were reviewed from arena-desktop-tired.png, arena-landscape-lady-arrival.png, arena-portrait-fight.png and arena-landscape-bangla-reduced.png, with additional arrival/fight captures for every layout in the ignored boli-qa directory. New tests verify eight visible fight controls, at least 44px targets, no horizontal overflow, no page errors, no duplicate cough, and less than 40px actor displacement at the handoff. The intro clock is frozen while paused, saved beats resume, and mute prevents cough playback.

The owner authorized a direct push to main after checks. Runtime WAV, code, localized copy, test files and reports are included; private continuation files, source audio and local screenshots/logs are excluded.
