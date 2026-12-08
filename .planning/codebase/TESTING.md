# Testing Patterns

**Analysis Date:** 2026-12-08

## Test Framework

**Runner:**
- Unit tests: Vitest `^5.1.2` configured in `vitest.config.ts`:
  - `environment: 'node'`
  - `include: ['tests/unit/**/*.test.ts']`
  - `reporters: ['default']`
  - `@` alias resolved to `./src`
- End-to-end tests: Playwright (`@playwright/test` `^1.65.2`) configured in `playwright.config.ts`:
  - `testDir: 'tests/e2e'`
  - `timeout: 45_000`
  - `fullyParallel: false`
  - `projects: [{ name: 'chromium', use: { browserName: 'chromium' } }]`
  - `use`: `baseURL: 'http://localhost:4317'`, `trace: 'retain-on-failure'`
  - `webServer`: runs `npm run build && npm run preview -- --port 4317 --strictPort` (`timeout: 180_000`, `reuseExistingServer: false`)
- Level data check: `tsx` `^4.23.15` executing `scripts/validate-levels.ts` (and `scripts/verify-submission.ts` for the full pre-submission pipeline).

**Assertion Library:**
- Vitest built-in `expect` (explicitly imported from `'vitest'`; `globals` is not enabled in `vitest.config.ts`).
- Playwright built-in `expect` (including `expect.poll(...)` for asynchronous scene checks in `tests/e2e/smoke.spec.ts`).

**Run Commands:**
```bash
npm test               # Run all Vitest unit tests once (vitest run)
npm run test:watch     # Run Vitest in watch mode (vitest)
npm run test:e2e       # Build production dist/ and run Playwright Chromium smoke tests
npm run validate       # Validate all level JSON files under src/levels/ (skipping _*.json)
npm run check          # Run identity check, secret scan, validate, typecheck, test, and build
```

## Test File Organization

**Location:**
- Tests live in a dedicated `tests/` tree at the repository root, separated from `src/`:
  - Unit tests: `tests/unit/`
  - Browser E2E tests: `tests/e2e/`

**Naming:**
- Unit tests: `<module>.test.ts` (`math.test.ts`, `registry.test.ts`, `saveManager.test.ts`, `validateLevel.test.ts`).
- E2E tests: `<suite>.spec.ts` (`smoke.spec.ts`).

**Structure:**
```text
tests/
├── unit/
│   ├── math.test.ts
│   ├── registry.test.ts
│   ├── saveManager.test.ts
│   └── validateLevel.test.ts
└── e2e/
    └── smoke.spec.ts
```

## Test Structure

**Suite Organization:**
```typescript
// tests/unit/registry.test.ts
import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  clearRegistry,
  createEntity,
  hasEntity,
  registerEntity,
  registeredTypes,
} from '@/core/Registry';
import type { GameScene } from '@/scenes/GameScene';
import type Phaser from 'phaser';
import type { SpawnSpec } from '@/types';

const scene = {} as GameScene;
const spec: SpawnSpec = { type: 'thing', x: 10, y: 20 };

function fakeObject(): Phaser.GameObjects.GameObject {
  return {} as Phaser.GameObjects.GameObject;
}

describe('entity registry', () => {
  beforeEach(() => clearRegistry());

  it('creates a registered type', () => {
    registerEntity('thing', () => fakeObject());
    expect(hasEntity('thing')).toBe(true);
    expect(createEntity(scene, spec)).not.toBeNull();
  });
});
```

**Patterns:**
- **Setup pattern:** Unit suites reset shared module state in `beforeEach` (`beforeEach(() => clearRegistry())` in `tests/unit/registry.test.ts`) or instantiate fresh objects per `it` block (`new SaveManager(memoryStorage())` in `tests/unit/saveManager.test.ts`). E2E suites use shared async helpers (`collectErrors(page)`, `bootToTitle(page)`, `bootToLevel(page)` in `tests/e2e/smoke.spec.ts`).
- **Teardown pattern:** Restore `vi.spyOn` spies immediately after verifying call counts (`warn.mockRestore()` in `tests/unit/registry.test.ts`). Playwright manages preview server startup/shutdown automatically via `webServer` in `playwright.config.ts`.
- **Assertion pattern:** Assert behavioral invariants (clamping, error messages, persistence across instances, zero browser errors) rather than exact pixel coordinates or tuning constants. `docs/TUNING.md` notes that jump heights and physics feel numbers are intentionally left untested so tuning stays flexible.

## Mocking

**Framework:** Vitest (`vi.fn`, `vi.spyOn`) alongside lightweight manual interface stubs and dependency injection.

**Patterns:**
```typescript
// Stubbing StorageLike via constructor injection (tests/unit/saveManager.test.ts)
function memoryStorage(): StorageLike & { dump: () => Map<string, string> } {
  const data = new Map<string, string>();
  return {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => void data.set(key, value),
    removeItem: (key) => void data.delete(key),
    dump: () => data,
  };
}

// Spying on console and factory callbacks with Vitest (tests/unit/registry.test.ts)
const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
expect(createEntity(scene, { type: 'nope', x: 0, y: 0 })).toBeNull();
expect(warn).toHaveBeenCalledOnce();
warn.mockRestore();

const factory = vi.fn(() => fakeObject());
registerEntity('thing', factory);
createEntity(scene, spec);
expect(factory).toHaveBeenCalledWith(scene, spec);
```

**What to Mock:**
- Browser storage (`StorageLike` injected into `new SaveManager(...)`, or `null` to verify Node/SSR safety in `tests/unit/saveManager.test.ts`).
- Phaser `GameScene` and `GameObject` references when testing Phaser-adjacent registry wiring in Node (`{} as GameScene` and `{} as Phaser.GameObjects.GameObject` in `tests/unit/registry.test.ts`).
- `console.warn` via `vi.spyOn` to verify warning emission without printing noise to test output (`tests/unit/registry.test.ts`).
- Entity factory callbacks via `vi.fn` to verify argument forwarding (`tests/unit/registry.test.ts`).

**What NOT to Mock:**
- Pure math, data, and validation modules (`src/utils/math.ts` in `tests/unit/math.test.ts`, `src/utils/validateLevel.ts` and `src/data/legend.ts` in `tests/unit/validateLevel.test.ts`).
- Phaser runtime, browser canvas, `localStorage`, or scene lifecycle in E2E tests (`tests/e2e/smoke.spec.ts` runs the real built bundle in headless Chromium). Note that `tests/e2e/smoke.spec.ts` positions the player body directly next to `scene.level.goal` via `page.evaluate()` instead of simulating a full multi-second level playthrough.

## Fixtures and Factories

**Test Data:**
```typescript
// tests/unit/validateLevel.test.ts
function level(overrides: Record<string, unknown> = {}): Record<string, unknown> {
  return {
    id: '1-1',
    world: 1,
    name: 'Test Level',
    playerStart: { x: 1, y: 1 },
    legend: { '#': 'solid', '^': 'spike' },
    map: ['#####', '#...#', '#...#', '#####'],
    objects: [{ type: 'goal', x: 3, y: 2 }],
    ...overrides,
  };
}
```

**Location:**
- Test factory helpers (`level()`, `memoryStorage()`, `fakeObject()`) are defined inline inside each unit test file; no shared `tests/fixtures/` or `tests/helpers/` directory exists.
- Production level JSON files (`src/levels/world1/1-1.json`, `src/levels/world1/1-2.json`) act as real-world data fixtures validated by `scripts/validate-levels.ts` (`npm run validate`); `src/levels/world1/_template.json` is excluded by its leading `_` filename convention.

## Coverage

**Requirements:** None enforced. Neither `package.json` nor `vitest.config.ts` configures coverage thresholds, reporters, or an installed coverage provider (although `coverage/` is ignored in `.gitignore`).

**View Coverage:**
Not configured in `package.json` or `vitest.config.ts`. Running coverage via Vitest requires installing a coverage provider package (such as `@vitest/coverage-v8`) first.

## Test Types

**Unit Tests:**
- Run in Vitest `node` environment (`vitest.config.ts`), testing Phaser-free modules and dependency-injected systems:
  - `tests/unit/math.test.ts` -> `src/utils/math.ts` (`approach`, `clamp`, `tileCenter`)
  - `tests/unit/registry.test.ts` -> `src/core/Registry.ts` (`registerEntity`, `hasEntity`, `registeredTypes`, `createEntity`, `clearRegistry`)
  - `tests/unit/saveManager.test.ts` -> `src/systems/SaveManager.ts` (`SaveManager` default unlocks, persistence, best score tracking, reset, corrupt JSON/version migration, `null` storage, `unlockAll`)
  - `tests/unit/validateLevel.test.ts` -> `src/utils/validateLevel.ts` (`validateLevel` schema errors, map dimensions, legend validation, solid spawn check, goal requirement, out-of-bounds object warnings)

**Integration Tests:**
- No dedicated integration test suite exists under `tests/`.
- Level-loading integration across all JSON files in `src/levels/` is verified by `scripts/validate-levels.ts` (`npm run validate`), which parses every non-template JSON file, runs `validateLevel`, and checks for duplicate level IDs.
- Full pre-submission validation (`scripts/verify-submission.ts`, run via `npm run check`) verifies `Decodify` naming invariants across `package.json`, `index.html`, `README.md`, and `src/scenes/BootScene.ts`, scans `src/` for hardcoded API key patterns, and sequentially runs `validate`, `typecheck`, `test`, and `build`.

**E2E Tests:**
- Playwright Chromium smoke suite (`tests/e2e/smoke.spec.ts`, configured in `playwright.config.ts`) testing the built `dist/` bundle served via `vite preview`:
  - Boots to `Title`, navigates via keyboard (`Enter`) through `LevelSelect` into `Game` + `Hud`, sends movement/jump inputs (`ArrowRight`, `Space`), and verifies zero `pageerror` or `console.error` events.
  - Moves `scene.player.body` onto `scene.level.goal` via `window.__DECODIFY__`, waits for `Result` scene (`outcome === 'complete'`), checks `localStorage` (`decodify.save.v1`) for unlocked `'1-2'` and saved `best['1-1']`, presses `Enter` to start level `'1-2'`, and asserts `Hud` is active with zero console/page errors.

## Common Patterns

**Async Testing:**
```typescript
// tests/e2e/smoke.spec.ts
await page.waitForFunction(() => {
  const game = (window as { __DECODIFY__?: { isBooted?: boolean } }).__DECODIFY__;
  return Boolean(game?.isBooted);
});
await expect.poll(() => activeScenes(page)).toContain('Title');
```
- All unit tests in `tests/unit/` are synchronous (`src/ai/client.ts` async helpers are not yet unit tested).

**Error Testing:**
```typescript
// Validation errors & warnings without throwing (tests/unit/validateLevel.test.ts)
const { errors } = validateLevel(level({ map: ['#####', '#...'] }));
expect(errors.join('\n')).toContain('all rows must match');

const { errors: nullErrors } = validateLevel(null);
expect(nullErrors.length).toBeGreaterThan(0);

// Corrupt persistence recovery without throwing (tests/unit/saveManager.test.ts)
const storage = memoryStorage();
storage.setItem('decodify.save.v1', '{not json');
const save = new SaveManager(storage);
expect(save.isUnlocked('1-1')).toBe(true);

// E2E runtime error collection (tests/e2e/smoke.spec.ts)
function collectErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(`pageerror: ${error.message}`));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(`console: ${message.text()}`);
  });
  return errors;
}
```

---

*Testing analysis: 2026-12-08*
