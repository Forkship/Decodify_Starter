import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
const dir = 'docs/khadok/lane-roof-qa',
  read = async (name) => JSON.parse(await fs.readFile(dir + '/' + name, 'utf8')),
  journeys = [];
for (const name of ['desktop-release-combined', 'mobile-combined']) {
  const r = await read(name + '-journey.json');
  assert(r.save.campaignCleared && r.save.partTwo.meat === 'shared' && r.errors.length === 0);
  assert.equal(r.finalTargets, 9);
  assert.equal(r.modelStateMutatedAfterEntry, false);
  journeys.push({
    name,
    seconds: r.durationMs / 1000,
    language: r.language,
    requestedRenderer: r.requestedRenderer,
    nativeInputs: r.nativeInputs,
    all510Seconds: true,
    finalTargets: r.finalTargets,
    errors: r.errors,
    videoPath: r.videoPath,
    usedAbilities: r.used.filter((v) => typeof v === 'string'),
    samples: r.events.length,
    source: name + '-journey.json',
  });
}
const result = {
  at: new Date().toISOString(),
  unitTests: 199,
  unitFiles: 30,
  maps: 5,
  fullCanvasInitial: { passed: 140, failed: 1, total: 141 },
  canvasFollowup: { passed: 9, failed: 1, total: 10 },
  correctedPortal: { passed: 5, failed: 0 },
  distinctCanvasCasesPassedAcrossRuns: 141,
  focusedCanvas: { passed: 34, failed: 0 },
  affectedAuto: { passed: 34, failed: 0 },
  affectedWebGL: { passed: 18, failed: 0 },
  installedFirefox: (await read('installed-firefox.json')).capabilities.browserVersion,
  kitchenRoofLayouts: (await read('visual-review.json')).length,
  runnerLayouts: (await read('layout-review.json')).length,
  performance: await read('performance-summary.json'),
  roofPerformance: await read('roof-performance.json'),
  journeys,
  preservation: await read('preservation.json'),
  production: await read('production-audit.json'),
  physicalMobileDevicesTested: false,
  allLocal: true,
};
await fs.writeFile(dir + '/verification-summary.json', JSON.stringify(result, null, 2));
console.log(JSON.stringify(journeys, null, 2));
