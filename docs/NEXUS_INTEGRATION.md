# Nexus integration handoff

This note is for Person 1 (game/event integration) and Person 3 (hint UI).
Nexus is a framework-free hint seam in `src/ai/nexus.ts`; this document does
not imply it has already been wired into a scene.

## Current exports

Use these imports:

```ts
import { getOfflineHint, requestHint, resetHintState } from '@/ai/nexus';
import type { HintResult, LevelFacts, PlayerSnapshot } from '@/ai/nexus';
```

The current signatures are:

```ts
export function getOfflineHint(snapshot: PlayerSnapshot, facts: LevelFacts): string
export function resetHintState(): void
export async function requestHint(
  snapshot: PlayerSnapshot,
  facts: LevelFacts,
): Promise<HintResult>
```

Types:

```ts
export interface PlayerSnapshot {
  levelId: string;
  phase: 'normal' | 'corrupted';
  lives: number;
  coins: number;
  score: number;
  deaths: number;
  elapsedMs: number;
  dashReady: boolean;
  xTile: number;
  yTile: number;
  zoneId?: string;
}

export interface LevelFacts {
  levelId: string;
  zones: { zoneId: string; hint: string; xMin?: number; xMax?: number }[];
  defaultHint: string;
  lasers?: LaserFact[];
}

export interface LaserFact {
  x: number;
  y: number;
  periodMs: number;
  activeMs: number;
  warningMs: number;
  warningIsSafe: true;
  onlyActiveDamages: true;
}

export type HintSource = 'live' | 'offline';

export interface HintResult {
  text: string;
  source: HintSource;
}
```

## Build a snapshot

The existing singleton in `src/systems/GameState.ts` supplies `currentLevelId`,
`lives`, `coins`, and `score`. It does not currently track deaths, elapsed
time, phase, dash readiness, player position, or zones. Person 1 should own
those additional values in the integration layer; keep the death counter
outside a restarting scene if it should survive a player restart.

The current `Player` has world-space `x` and `y`, but no dash state. The
current level type allows an optional `tileSize`; otherwise the game uses
`GAME.TILE_SIZE`. The following is an integration sketch: replace the
placeholder values with the state providers Person 1/Person 2 establish.

```ts
import { GAME } from '@/config/game';
import { gameState } from '@/systems/GameState';
import type { PlayerSnapshot } from '@/ai/nexus';

const tileSize = levelDef.tileSize ?? GAME.TILE_SIZE;
const snapshot: PlayerSnapshot = {
  levelId: gameState.currentLevelId,
  phase: currentPhase ?? 'normal',
  lives: gameState.lives,
  coins: gameState.coins,
  score: gameState.score,
  deaths: deathsThisRun,
  elapsedMs: Math.max(0, performance.now() - runStartedAt),
  dashReady: dashState ? dashState.ready : false,
  xTile: player.x / tileSize,
  yTile: player.y / tileSize,
  zoneId: zoneIdAtPlayer,
};
```

`currentPhase`, `deathsThisRun`, `runStartedAt`, `dashState`, and
`zoneIdAtPlayer` are placeholders, not existing exports. The base `Player`
does not implement dash; do not describe dash as an available mechanic until
one is implemented. Use `phase: 'normal'` until the game has a real phase
source. `zoneIdAtPlayer` must match one of the `LevelFacts.zones` IDs.

## Events to hook

The existing typed bus events in `src/types.ts` are:

| Event | Existing payload | Integration use |
| --- | --- | --- |
| `coins:changed` | `{ coins: number }` | Refresh the snapshot's run coin count. |
| `lives:changed` | `{ lives: number }` | Refresh remaining lives; useful for low-life hints. |
| `score:changed` | `{ score: number }` | Refresh score for the snapshot/result UI. |
| `level:started` | `{ levelId: string; name: string; hint?: string; lives: number; coins: number; score: number }` | Set level context and elapsed-time origin; reset hint state on restart or transition, without requesting a hint. |
| `level:complete` | `{ levelId: string; coins: number; score: number; lives: number }` | Stop hint prompts and optionally show final analytics. |
| `game:over` | `{ levelId: string; coins: number; score: number }` | The event is declared in `GameEvents`, but the current game-over flow sends its result directly to `ResultScene` and does not emit this EventBus event. Do not rely on a `game:over` listener until an emitter is added. |
| `toast` | `{ text: string }` | Existing short-message channel; do not use it as a substitute for the typed AI hint payload. |

Person 1 must add these event contracts to the shared event type and emit
them at the appropriate gameplay sites:

```ts
'ai:hint': { text: string; source: 'live' | 'offline' };
'player:died': { levelId: string; deaths: number; lives: number; zoneId?: string };
```

Emit `player:died` once for each life-losing death/hit that should count toward
the run's death total, not once per animation frame. Keep `deaths` consistent
with the counter used to build `PlayerSnapshot`.

The game-over flow and result screen are implemented; the `game:over`
EventBus contract is declared, but its emission is not currently implemented.

## When to request and reset

Call `requestHint(snapshot, facts)` only when the player presses **H**.
Do not request automatically on level entry or after a death.

Do not call it from the per-frame update loop. The module allows one live
request at a time, rate-limits new live requests to one per 25 seconds, and
returns offline text while busy or rate-limited.

Call `resetHintState()` on restart, level transition, player death, and scene
shutdown. This clears cached hints and invalidates pending replies. It
intentionally preserves the 25-second rate-limit timestamp and an outstanding
network request; this prevents restarts or transitions from bypassing the
limit or starting an overlapping request. A request still pending after the
7-second UX timeout returns offline, and its late reply is ignored. Unsubscribe
event handlers when their scene shuts down, following the existing EventBus
pattern.

Cached live hints are specific to the level, selected zone facts, phase,
deaths, lives, and dash readiness sent in the prompt. A changed context must
not reuse a previous live result.

## UI handoff for Person 3

After an explicit request, emit the result as-is:

```ts
const result = await requestHint(snapshot, facts);
bus.emit('ai:hint', { text: result.text, source: result.source });
```

The `ai:hint` payload is exactly `{ text, source }`. Display a small source
label such as **AI hint** for `live` and **Offline hint** for `offline`.
`text` is already validated and limited to at most 160 characters, but render
it as plain text (for example Phaser's normal text object or a DOM
`textContent` assignment), never as HTML.

## LevelFacts from Person 2

Person 2 should provide one `LevelFacts` record per level. `levelId` must
match the snapshot's level ID, and every `zoneId` should be the stable ID
returned for that area by Person 1's zone detection. Keep coordinates and
object types aligned with the level JSON.

```ts
import type { LevelFacts } from '@/ai/nexus';

const facts: LevelFacts = {
  levelId: '1-1',
  zones: [
    { zoneId: 'bridge', xMin: 16, xMax: 22, hint: 'Normal platform x16,y13; corrupted x20,y12.' },
    { zoneId: 'upper-path', hint: 'The upper path overlooks the lower route.' },
  ],
  defaultHint: 'Q swaps NORMAL (cyan) and CORRUPTED (violet); phase platforms match phase; 250ms cooldown.',
};
```

Keep hints spoiler-light and factual. The default facts provide the Q swap,
NORMAL/cyan and CORRUPTED/violet mapping, matching-phase platform rule, and
250ms cooldown. Zone facts should reflect verified coordinates, hazards, and
NPCs. Nexus sends only the level ID, zone ID, phase, deaths, lives, dash
readiness, matching level facts, and verified zone facts to the model; it does
not send the player's coordinates, score, coin count, API key, or personal
data.

Levels 1-3 and 1-4 also include `lasers` facts with each laser's `x`, `y`,
`periodMs`, `activeMs`, `warningMs` (350), `warningIsSafe`, and
`onlyActiveDamages`. The warning phase is safe, but hints must advise players
not to cross during the warning or active phase; cross only while inactive.
The live prompt receives the verified laser facts. Levels 1-1 and 1-2 have no
laser facts.
