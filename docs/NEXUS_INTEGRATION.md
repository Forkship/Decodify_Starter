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
  zones: { zoneId: string; hint: string }[];
  defaultHint: string;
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
| `level:started` | `{ levelId: string; name: string; hint?: string; lives: number; coins: number; score: number }` | Set the level context and elapsed-time origin; reset hint state on restart or level entry. |
| `level:complete` | `{ levelId: string; coins: number; score: number; lives: number }` | Stop hint prompts and optionally show final analytics. |
| `game:over` | `{ levelId: string; coins: number; score: number }` | Declared in `GameEvents`, but the current game does not emit it yet. Person 1 should wire it at game over if consumers need this notification. |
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

## When to request and reset

Call `requestHint(snapshot, facts)` only from deliberate, bounded triggers:

- an explicit hint key/button press;
- once on level entry, if the team wants an automatic first hint; or
- after roughly 2-3 deaths in the same zone.

Do not call it from the per-frame update loop. The module allows one live
request at a time, rate-limits new live requests to one per 25 seconds, and
returns offline text while busy or rate-limited.

Call `resetHintState()` on a restart and on every level change, before making
the next hint request. This clears the cache and invalidates outstanding
replies, so a response from the previous run/level is not shown. Unsubscribe
event handlers when their scene shuts down, following the existing EventBus
pattern.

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
returned for that area by Person 1's zone detection.

```ts
import type { LevelFacts } from '@/ai/nexus';

const facts: LevelFacts = {
  levelId: '1-1',
  zones: [
    { zoneId: 'bridge', hint: 'The bridge is ahead.' },
    { zoneId: 'upper-path', hint: 'The upper path overlooks the lower route.' },
  ],
  defaultHint: 'Look around before moving on.',
};
```

Keep hints spoiler-light and factual. Nexus sends only the level ID, zone ID,
phase, deaths, lives, dash readiness, and the matching verified zone fact to
the model; it does not send the player's coordinates, score, coin count, API
key, or personal data.

Levels 1-3 and 1-4 also include `lasers` facts with each laser's `x`, `y`,
`periodMs`, `activeMs`, `warningMs` (350), `warningIsSafe`, and
`onlyActiveDamages`. Offline hints remind players that the warning is safe and
only active lasers damage; the live prompt receives the same verified laser
facts. Levels 1-1 and 1-2 have no laser facts.
