import { ask, askJson, askLines } from '@/ai/client';
import { validateLevel } from '@/utils/validateLevel';
import type { LevelDef, Phase, SpawnSpec, ThemeName } from '@/types';

/**
 * Runtime AI features for Decodify (Track E) with guaranteed offline fallbacks.
 *
 * 1. Adaptive Signal Guide: rewrites NPC dialogue and generates contextual
 *    death hints asynchronously (never blocking the game loop).
 * 2. Chunk-Constrained Cipher Stage Generator: asks the LLM to select and
 *    parameterize pre-validated platforming chunks so every generated stage
 *    is structurally valid and guaranteed beatable.
 */

export type ChunkId = 'phase-bridge' | 'dash-gap' | 'drone-run' | 'spring-climb' | 'dual-switch';

export interface CipherBlueprint {
  title: string;
  theme: ThemeName;
  chunks: [ChunkId, ChunkId, ChunkId];
  invertPhase: boolean;
  hint: string;
  npcLines: string[];
}

const VALID_CHUNKS: readonly ChunkId[] = [
  'phase-bridge',
  'dash-gap',
  'drone-run',
  'spring-climb',
  'dual-switch',
];

const VALID_THEMES: readonly ThemeName[] = ['cipher', 'dusk', 'cave', 'meadow', 'crystal', 'eclipse'];

interface ChunkTemplate {
  rows: string[]; // 13 rows, 10 chars each
  objects: SpawnSpec[];
}

// Every chunk enters and exits cleanly on row 10 (floor at row 11-12).
const CHUNK_LIBRARY: Record<ChunkId, ChunkTemplate> = {
  'phase-bridge': {
    rows: [
      '..........',
      '..........',
      '..........',
      '..........',
      '..........',
      '..........',
      '..........',
      '..........',
      '..........',
      '..........',
      '..........',
      '##......##',
      '##########',
    ],
    objects: [
      { type: 'phase.block', x: 3, y: 10, phase: 'alpha' },
      { type: 'phase.block', x: 4, y: 10, phase: 'alpha' },
      { type: 'phase.block', x: 6, y: 9, phase: 'beta' },
      { type: 'phase.block', x: 7, y: 9, phase: 'beta' },
      { type: 'coin', x: 4, y: 8 },
      { type: 'coin', x: 7, y: 7 },
      { type: 'collectible.datashard', x: 6, y: 6 },
    ],
  },
  'dash-gap': {
    rows: [
      '..........',
      '..........',
      '..........',
      '..........',
      '..........',
      '..........',
      '..........',
      '..........',
      '..........',
      '..........',
      '..........',
      '##..^^..##',
      '##########',
    ],
    objects: [
      { type: 'coin', x: 3, y: 8 },
      { type: 'coin', x: 5, y: 7 },
      { type: 'coin', x: 7, y: 8 },
      { type: 'collectible.datashard', x: 5, y: 5 },
    ],
  },
  'drone-run': {
    rows: [
      '..........',
      '..........',
      '..........',
      '..........',
      '..........',
      '..........',
      '..........',
      '..........',
      '...====...',
      '..........',
      '..........',
      '##########',
      '##########',
    ],
    objects: [
      { type: 'enemy.drone', x: 5, y: 6, range: 3, speed: 90 },
      { type: 'coin', x: 4, y: 7 },
      { type: 'coin', x: 6, y: 7 },
      { type: 'collectible.datashard', x: 5, y: 3 },
    ],
  },
  'spring-climb': {
    rows: [
      '..........',
      '..........',
      '..........',
      '..........',
      '..........',
      '....===...',
      '..........',
      '..........',
      '..........',
      '..........',
      '..S.......',
      '##########',
      '##########',
    ],
    objects: [
      { type: 'coin', x: 4, y: 4 },
      { type: 'coin', x: 6, y: 4 },
      { type: 'enemy.walker', x: 7, y: 10 },
      { type: 'collectible.datashard', x: 5, y: 2 },
    ],
  },
  'dual-switch': {
    rows: [
      '..........',
      '..........',
      '..........',
      '..........',
      '..........',
      '..........',
      '..........',
      '..........',
      '..........',
      '..........',
      '..........',
      '##.^^^^.##',
      '##########',
    ],
    objects: [
      { type: 'phase.block', x: 2, y: 9, phase: 'alpha' },
      { type: 'phase.block', x: 4, y: 8, phase: 'beta' },
      { type: 'phase.block', x: 5, y: 8, phase: 'beta' },
      { type: 'phase.block', x: 7, y: 9, phase: 'alpha' },
      { type: 'coin', x: 5, y: 6 },
      { type: 'collectible.datashard', x: 5, y: 5 },
    ],
  },
};

const START_ROWS = [
  '......',
  '......',
  '......',
  '......',
  '......',
  '......',
  '......',
  '......',
  '......',
  '......',
  '......',
  '######',
  '######',
];

const END_ROWS = [
  '......',
  '......',
  '......',
  '......',
  '......',
  '......',
  '......',
  '......',
  '......',
  '......',
  '......',
  '######',
  '######',
];

const FALLBACK_BLUEPRINT: CipherBlueprint = {
  title: 'Cipher Sector 0x7F',
  theme: 'cipher',
  chunks: ['phase-bridge', 'drone-run', 'dual-switch'],
  invertPhase: false,
  hint: 'Press X/E to Phase Shift and Shift/C to Signal Dash across the relay.',
  npcLines: [
    'Signal link offline — running local cipher sequence.',
    'Toggle Alpha and Beta blocks with X or E.',
    'Stomp drones to refresh your Signal Dash mid-air.',
  ],
};

const FALLBACK_HINTS: Record<string, string> = {
  '1-1': 'Hold jump longer for taller arcs, and stomp purple Walkers from above.',
  '1-2': 'Ride moving platforms to the end, and press Shift/C to Signal Dash across gaps.',
  '1-3': 'Touch the glowing Relay Checkpoint midway, then chain Shift/C dashes across spikes.',
  '2-1': 'Press X or E to toggle Alpha (cyan) and Beta (magenta) Phase Blocks mid-jump.',
  '2-2': 'Stomping a Signal Drone refreshes your dash—combine it with X/E Phase Shifts.',
  'ai-cipher': 'Watch the Alpha/Beta HUD badge and Shift/C dash between solid phase ledges.',
};

function isCipherBlueprint(value: unknown): value is CipherBlueprint {
  if (!value || typeof value !== 'object') return false;
  const v = value as Partial<CipherBlueprint>;
  if (typeof v.title !== 'string' || v.title.trim().length < 2) return false;
  if (typeof v.theme !== 'string' || !VALID_THEMES.includes(v.theme as ThemeName)) return false;
  if (!Array.isArray(v.chunks) || v.chunks.length !== 3) return false;
  if (!v.chunks.every((c) => typeof c === 'string' && VALID_CHUNKS.includes(c as ChunkId))) {
    return false;
  }
  if (typeof v.invertPhase !== 'boolean') return false;
  if (typeof v.hint !== 'string' || v.hint.trim() === '') return false;
  if (!Array.isArray(v.npcLines) || v.npcLines.length === 0) return false;
  return v.npcLines.every((line) => typeof line === 'string' && line.trim() !== '');
}

/** Pure deterministic assembler turning a CipherBlueprint into a validated LevelDef. */
export function assembleCipherLevel(blueprint: CipherBlueprint, id = 'ai-cipher'): LevelDef {
  const rows = START_ROWS.map((startRow, r) => {
    const mid = blueprint.chunks.map((cid) => CHUNK_LIBRARY[cid].rows[r]).join('');
    return `${startRow}${mid}${END_ROWS[r]}`;
  });

  const objects: SpawnSpec[] = [
    {
      type: 'npc.keeper',
      x: 4,
      y: 10,
      name: 'Cipher Relay',
      lines: blueprint.npcLines.slice(0, 3),
    },
  ];

  let offsetX = START_ROWS[0].length;
  blueprint.chunks.forEach((cid, idx) => {
    if (idx === 1) {
      objects.push({ type: 'checkpoint', x: offsetX, y: 10 });
    }
    for (const obj of CHUNK_LIBRARY[cid].objects) {
      const cloned: SpawnSpec = { ...obj, x: obj.x + offsetX };
      if (cloned.type === 'phase.block' && blueprint.invertPhase) {
        const cur: Phase = cloned.phase === 'beta' ? 'beta' : 'alpha';
        cloned.phase = cur === 'alpha' ? 'beta' : 'alpha';
      }
      objects.push(cloned);
    }
    offsetX += 10;
  });

  objects.push({ type: 'goal', x: offsetX + 3, y: 10 });

  return {
    id,
    world: 2,
    name: blueprint.title.slice(0, 28),
    theme: blueprint.theme,
    playerStart: { x: 2, y: 9 },
    legend: {
      '#': 'solid',
      '=': 'oneway',
      '^': 'spike',
      S: 'spring',
    },
    map: rows,
    objects,
    hint: blueprint.hint.slice(0, 110),
  };
}

/** Non-blocking NPC dialogue rewrite. Returns null on offline/error so authored lines remain. */
export async function fetchAdaptiveNpcLines(params: {
  npcName: string;
  levelName: string;
  theme: string;
  deaths: number;
  shards: number;
}): Promise<string[] | null> {
  const prompt = `You are ${params.npcName}, a witty signal-guide NPC in a 2D platformer called Decodify.
Stage: "${params.levelName}" (theme: ${params.theme}).
Player stats: ${params.deaths} deaths on this stage, ${params.shards} data shards found.
Write 3 short dialogue lines (max 11 words each) reacting to their run and hinting at Phase Shift (X/E) or Signal Dash (Shift/C).
Plain text only, one line per sentence, no numbering or quotes.`;

  const lines = await askLines(prompt, { temperature: 0.75 });
  return lines ? lines.slice(0, 3) : null;
}

/** Context-aware tip after repeated deaths; always returns a usable string (AI or offline fallback). */
export async function fetchAdaptiveHint(params: {
  levelId: string;
  levelName: string;
  deaths: number;
}): Promise<{ text: string; fromAi: boolean }> {
  const fallback =
    FALLBACK_HINTS[params.levelId] ??
    'Tip: Use X/E to Phase Shift and Shift/C to Signal Dash across hazards.';

  const reply = await ask(
    `Give ONE short encouraging gameplay tip (max 16 words) for a player who died ${params.deaths} times on Decodify stage "${params.levelName}". Mention Phase Shift (X/E) or Signal Dash (Shift/C) if helpful. Plain text only.`,
    { temperature: 0.6 },
  );

  if (reply) {
    return { text: `AI Tip: ${reply.slice(0, 120)}`, fromAi: true };
  }
  return { text: `Tip: ${fallback}`, fromAi: false };
}

/**
 * Generates a validated runtime Cipher Stage via LLM blueprint + 1 retry,
 * falling back cleanly to a deterministic local Cipher Stage when offline.
 */
export async function generateCipherStage(): Promise<{ level: LevelDef; fromAi: boolean }> {
  const system = `You design a compact blueprint for a Decodify platformer bonus stage.
Return ONLY valid JSON matching:
{
  "title": "short stage name (2-24 chars)",
  "theme": "cipher" | "dusk" | "cave" | "meadow",
  "chunks": [chunk1, chunk2, chunk3],
  "invertPhase": boolean,
  "hint": "one short tip (max 80 chars)",
  "npcLines": ["line 1", "line 2", "line 3"]
}
Allowed chunk IDs: "phase-bridge", "dash-gap", "drone-run", "spring-climb", "dual-switch".
Pick 3 distinct chunks that escalate in excitement. No markdown fences.`;

  const prompt = 'Create an exciting cyber-signal bonus stage for Decodify.';

  let blueprint = await askJson<CipherBlueprint>(prompt, isCipherBlueprint, {
    system,
    temperature: 0.8,
  });

  if (blueprint) {
    const candidate = assembleCipherLevel(blueprint);
    const check = validateLevel(candidate, 'ai-cipher');
    if (check.errors.length === 0) {
      return { level: candidate, fromAi: true };
    }
    // Retry once with validator feedback.
    blueprint = await askJson<CipherBlueprint>(
      `${prompt}\nPrevious output failed validation: ${check.errors.join('; ')}. Fix and return JSON only.`,
      isCipherBlueprint,
      { system, temperature: 0.5 },
    );
    if (blueprint) {
      const retried = assembleCipherLevel(blueprint);
      if (validateLevel(retried, 'ai-cipher').errors.length === 0) {
        return { level: retried, fromAi: true };
      }
    }
  }

  return { level: assembleCipherLevel(FALLBACK_BLUEPRINT), fromAi: false };
}
