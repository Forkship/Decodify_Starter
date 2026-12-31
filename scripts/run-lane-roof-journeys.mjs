import { spawnSync } from 'node:child_process';
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
const base = process.argv[2] ?? 'http://localhost:4318',
  dir = 'docs/khadok/lane-roof-qa';
assert(['localhost', '127.0.0.1'].includes(new URL(base).hostname));
const steps = [
    ['performance', 'scripts/profile-part-two.mjs', base],
    ['roof-performance', 'scripts/profile-rooftop-rest.mjs', base],
    ['runner-layouts', 'scripts/review-lane-roof-layouts.mjs'],
    ['desktop-journey', 'scripts/play-part-two-journey.mjs', base, 'desktop-release', 'combined'],
    ['mobile-journey', 'scripts/play-part-two-journey.mjs', base, 'mobile', 'combined'],
    ['recording-frames', 'scripts/review-lane-roof-journeys.mjs'],
  ],
  results = [];
for (const [name, ...args] of steps) {
  console.log('START', name, new Date().toISOString());
  const start = Date.now(),
    r = spawnSync(process.execPath, args, {
      stdio: 'inherit',
      env: {
        ...process.env,
        KHADOK_QA_DIR: dir,
        KHADOK_QA_BASE: base,
        KHADOK_QA_LANGUAGE: 'bn',
        KHADOK_QA_RENDERER: 'auto',
      },
    });
  results.push({
    name,
    seconds: (Date.now() - start) / 1000,
    status: r.status,
    error: r.error?.message,
  });
  await fs.writeFile(
    dir + '/journey-pipeline.json',
    JSON.stringify({ at: new Date().toISOString(), base, results }, null, 2),
  );
  if (r.status !== 0) process.exit(r.status ?? 1);
  console.log('PASS', name);
}
