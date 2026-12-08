# Gameplay audio

Bundled gameplay sounds are loaded by `PreloadScene.preload()` and routed
through `src/systems/AudioFeedback.ts`.

| Key                  | File            | When                                |
| -------------------- | --------------- | ----------------------------------- |
| `feedback-success`   | `success.ogg`   | stomps, springs, relays             |
| `feedback-life-lost` | `life-lost.mp3` | damage or a lost life               |
| `feedback-game-over` | `game-over.mp3` | the run ends with no lives          |
| `feedback-victory`   | `victory.mp3`   | level completion                    |
| `feedback-jackpot`   | `jackpot.mp3`   | reserved for a future jackpot event |

Coin pickups use a synthesized chime. Procedural fallbacks keep the game playable if a bundled file is unavailable.
These clips were provided for this project; confirm distribution rights with
their respective sources before publishing. See `docs/ASSETS.md` and
`docs/CHALLENGES.md#challenge-11--give-it-a-voice` for guidance on adding music.
