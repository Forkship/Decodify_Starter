# Audio

This folder contains the music tracks used by the game:

- `level.mp3` — normal stages / menus
- `boss.mp3` — boss stage (`2-1`)

The game loads these in `src/scenes/BootScene.ts` (`PreloadScene.preload()`).

Sound effects (jump, click, hit, stomp, boss attack, pickup, level clear, defeat) are currently synthesized in-browser in `src/core/audio.ts`, so no SFX asset files are required.

If you add/replace audio files:
- keep them small and license-safe
- record source + license here or in `CREDITS.md`
- guard playback so missing audio never breaks the game
