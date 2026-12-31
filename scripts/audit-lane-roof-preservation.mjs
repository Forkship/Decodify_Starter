import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
const root = 'F:/Khadok-Recovery/lane-roof-20261230',
  compare = root + '/compare',
  dir = 'docs/khadok/lane-roof-qa',
  archive = root + '/before.tar';
const files = execFileSync('tar', ['-tf', archive], { encoding: 'utf8' })
  .split(/\r?\n/)
  .filter((p) => p && !p.endsWith('/'));
assert(files.every((p) => !path.isAbsolute(p) && !p.split(/[\\/]/).includes('..')));
await fs.mkdir(compare, { recursive: true });
execFileSync('tar', ['-xf', archive, '-C', compare]);
const hash = async (p) =>
  crypto
    .createHash('sha256')
    .update(await fs.readFile(p))
    .digest('hex');
const allowed = new Set([
  'src/khadok/RunnerScene.ts',
  'src/khadok/RunnerStreet.ts',
  'src/khadok/runnerCamera.ts',
  'src/khadok/KitchenScene.ts',
  'src/khadok/kitchenBanter.ts',
  'src/khadok/locales/bn.json',
  'src/khadok/locales/en.json',
  'tests/unit/runnerCamera.test.ts',
  'tests/unit/runner.test.ts',
  'tests/unit/companionMotion.test.ts',
  'tests/e2e/chapter-five.spec.ts',
  'tests/e2e/kitchen-driver.ts',
  'docs/khadok/PROGRESS.md',
  'docs/khadok/PART_02_REPORT.md',
  'docs/khadok/CHAPTER_05_REPORT.md',
  'docs/khadok/ART_BIBLE.md',
  'docs/khadok/ASSET_MANIFEST.md',
  'docs/khadok/CHAPTER_PRODUCTION_TEMPLATE.md',
]);
allowed.add('tests/e2e/portal-runtime.spec.ts');
const changed = [],
  unchanged = [];
for (const file of files) {
  await fs.access(file);
  ((await hash(file)) === (await hash(path.join(compare, file))) ? unchanged : changed).push(file);
}
assert.deepEqual(
  changed.filter((p) => !allowed.has(p)),
  [],
  'Unexpected recovered-file changes',
);
const git = (...args) => execFileSync('git', args, { encoding: 'utf8' }).trim();
assert.equal(git('branch', '--show-current'), 'feature/khadok');
assert.equal(git('rev-parse', 'HEAD'), '06c86f68ee3c5f3527797efbeb4950c4e799cdc7');
assert.equal(git('diff', '--cached', '--name-only'), '');
const result = {
  at: new Date().toISOString(),
  baselineFiles: files.length,
  allPresent: true,
  unchanged: unchanged.length,
  changed,
  unexpectedChanges: [],
  earlierArtUnchanged: unchanged.filter((p) => p.startsWith('src/khadok/art/')).length,
  audioUnchanged: unchanged.filter((p) => p.startsWith('src/khadok/audio/')).length,
  runnerModelUnchanged: unchanged.includes('src/khadok/runnerState.ts'),
  basePlayerAndPhysicsUnchanged:
    unchanged.includes('src/entities/Player.ts') && unchanged.includes('src/config/physics.ts'),
  earlierScenesUnchanged: ['KhadokScene', 'LobbyScene', 'StairScene', 'LiftScene'].every((name) =>
    unchanged.includes(`src/khadok/${name}.ts`),
  ),
  branch: git('branch', '--show-current'),
  head: git('rev-parse', 'HEAD'),
  indexEmpty: true,
};
assert(
  result.runnerModelUnchanged &&
    result.basePlayerAndPhysicsUnchanged &&
    result.earlierScenesUnchanged,
);
await fs.writeFile(dir + '/preservation.json', JSON.stringify(result, null, 2));
console.log(JSON.stringify(result, null, 2));
