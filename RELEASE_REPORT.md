# Decodify release report

## Implemented

- R1: Decodify identity and package identifier retained.
- R2–R3: Four registered stages, including two new crossing levels. Boot, selection, U unlock and each goal were exercised in a browser; uninterrupted end-to-end play through all levels remains to be verified manually.
- R4: Jowar Ferry pauses at both docks, warns, crosses and returns. A keyboard-driven browser test boards and rides it.
- R5: River palette, procedural ferry and mangrove art, Banglish NPC dialogue, completion message and synthesized sound effects (M toggles sound).
- R6: README documents controls, setup, levels, credits and offline behavior. Presentation and demo content are in SUBMISSION.md.
- R7: `npm run check` passes; see below. Demo video has not been recorded.

## Verification

- `npm run check`: exit 0. It ran level validation (four valid, zero warnings), typecheck, 27 unit tests and production build.
- Playwright using system Chromium with a temporary configuration: exit 0, three tests passed. The standard browser download returned HTTP 403 because the environment blocked the download domain. An initial smoke run also encountered a stale Vite process lock; the successful run used the documented Vite `--bypass-lock` option in the temporary configuration.
- Browser tests cover title, movement, starting stage 1, completion/unlock of stage 2, and boarding, riding and return of the ferry. A separate browser script opened each stage and triggered goals with a shortcut, so it does not prove physical reachability of all stages. The player also rode the ferry using ordinary keyboard input.
- Vite reports a large JavaScript chunk warning. No runtime AI is integrated; live AI and malformed provider responses were not tested. Gameplay uses local hints and remains offline.
- A continuous manual playthrough, full pause/restart checks, all-stage reachability, and final human review remain outstanding. No deployment, submission, slide export or recording has been performed.

## Launch and deliver

Use Node 22.12 or newer. From the repository, run `npm ci` then `npm run dev`; open the Vite address. Run `npm run check` before submission. Press U on level select to unlock every stage for judges. Review the game, record the demo using SUBMISSION.md, and submit the participant fork according to the event instructions.

## Changes and history

Core changes are in `src/levels/world1/1-1.json` through `1-4.json`, `src/levels/worlds.ts`, `src/content/index.ts`, `src/entities/JowarFerry.ts`, scene files, `src/config/theme.ts`, and `tests/unit/progression.test.ts`. Follow-up polish adds procedural ferry/background art, sound cues, a keyboard-driven ferry test, and documentation. See `git log` for the exact commit IDs and `git diff 0e229a9..HEAD --stat` for the complete changed-file list. The participant fork's upstream history was preserved; nothing was pushed.
