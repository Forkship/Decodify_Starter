import { test, expect } from 'vitest';
import assert from 'node:assert/strict';
import { KhadokProgress } from '@/khadok/progress';
import { exportSaveArchive, importSaveArchive } from '@/khadok/saveArchive';
import {
  RunnerModel,
  runnerRow,
  planeRows,
  validateRunner,
  freshRunner,
  CHASE_MS,
  HELICOPTER,
} from '@/khadok/runnerState';
const unlocked = { echo: true, pounce: true, punch: true, vanish: true };

test('consecutive fish collections produce independent feedback and checkpoint retry cannot farm them', () => {
  const m = new RunnerModel({ ...freshRunner(17), stage: 'chase' }, unlocked);
  const reach = (id: number) => {
    const row = runnerRow(17, id);
    m.state.elapsed = row.at - 20;
    m.state.lastRow = id - 1;
    m.state.lane = m.x = row.safe;
    m.step(20);
  };
  reach(0);
  const first = m.outcomeId;
  reach(1);
  expect(m.state.fish).toBe(6);
  expect(m.lastOutcome).toBe('fish');
  expect(m.outcomeId).toBeGreaterThan(first);
  m.retry();
  reach(0);
  reach(1);
  expect(m.state.fish).toBe(6);
  expect(m.lastOutcome).toBe('clear');
  const restored = new RunnerModel(validateRunner(m.snapshot())!, unlocked);
  expect(restored.state.collected).toEqual([0, 1]);
});

test('the closing stretch never advertises phantom hazards beyond the rescue transition', () => {
  const m = new RunnerModel(
    { ...freshRunner(1), stage: 'chase', elapsed: CHASE_MS - 1500 },
    unlocked,
  );
  expect(m.upcoming().every((r) => r.at <= CHASE_MS)).toBe(true);
});

test('adapted abilities resolve only their marked hazards and jump/duck avoid real collision decisions', () => {
  const rows = Array.from({ length: 176 }, (_, id) => runnerRow(19, id));
  for (const [kind, ability] of [
    ['echo', 'echo'],
    ['magic', 'punch'],
    ['babushka', 'pounce'],
    ['foam', 'vanish'],
  ] as const) {
    const row = rows.find((r) => r.lanes.some((h) => h.kind === kind))!;
    const lane = row.lanes.find((h) => h.kind === kind)!.lane;
    const m = new RunnerModel(
      { ...freshRunner(19), stage: 'chase', elapsed: row.at - 1000, lastRow: row.id - 1, lane },
      unlocked,
    );
    expect(m.ability(ability)).toBe(true);
    expect(m.resolved.has(row.id)).toBe(true);
  }
  for (const kind of ['box', 'arch'] as const) {
    const row = rows.find((r) => r.lanes.some((h) => h.kind === kind))!;
    const lane = row.lanes.find((h) => h.kind === kind)!.lane;
    const wrong = new RunnerModel(
      {
        ...freshRunner(19),
        stage: 'chase',
        elapsed: row.at - 1000,
        lastRow: row.id - 1,
        lane,
        pressure: 20,
      },
      unlocked,
    );
    expect(wrong.ability('echo')).toBe(true);
    expect(wrong.resolved.has(row.id)).toBe(false);
    for (const defend of [false, true]) {
      const m = new RunnerModel(
        {
          ...freshRunner(19),
          stage: 'chase',
          elapsed: row.at - 3000,
          lastRow: row.id - 1,
          lane,
          pressure: 20,
        },
        unlocked,
      );
      m.graceMs = 0;
      while (m.state.elapsed < row.at) {
        if (defend && row.at - m.state.elapsed <= 400) kind === 'box' ? m.jump() : m.duck();
        m.step(20);
      }
      if (defend) expect(m.state.pressure).toBeLessThan(23);
      else expect(m.state.pressure).toBeGreaterThan(35);
    }
  }
});
test('1000 complete route schedules reserve an empty reachable lane, including the entire helicopter encounter', () => {
  for (let seed = 0; seed < 1000; seed++) {
    let previous = 0;
    let air = 0;
    for (let id = 0; id < 176; id++) {
      const r = runnerRow(seed, id);
      assert(r.at - previous >= 2700);
      assert(!r.lanes.some((h) => h.lane === r.safe));
      assert(r.safe >= -1 && r.safe <= 1);
      assert.equal(new Set(r.lanes.map((h) => h.lane)).size, r.lanes.length);
      if (r.helicopter) air++;
      previous = r.at;
    }
    assert(air > 15);
  }
  expect(HELICOPTER.end - HELICOPTER.start).toBe(55000);
});
test('three full deterministic chases succeed using lane choices without requiring an ability, with bounded companion and portable checkpoints', () => {
  for (const seed of [1, 79, 310]) {
    const cp = { ...freshRunner(seed), stage: 'chase' as const };
    const m = new RunnerModel(cp, unlocked);
    for (let ms = 0; ms < CHASE_MS + 1000 && cp.stage === 'chase'; ms += 20) {
      const next = m.upcoming().find((r) => r.at > cp.elapsed);
      if (next && next.at - cp.elapsed < 1800) cp.lane = next.safe;
      m.step(20);
      expect(m.failed).toBe(false);
      expect(Math.abs(m.companionX)).toBeLessThan(1.2);
      if (ms % 45000 === 0) expect(validateRunner(m.snapshot())).toBeDefined();
    }
    expect(cp.stage).toBe('rescue');
    expect(cp.fish).toBeGreaterThan(100);
    expect(cp.pressure).toBeLessThan(30);
  }
}, 20000);
test('ability locks/cooldowns, fish and collision consequences are safe and retry preserves collection', () => {
  const m = new RunnerModel(
    { ...freshRunner(7), stage: 'chase' },
    { echo: false, pounce: false, punch: false, vanish: false },
  );
  for (const a of ['echo', 'pounce', 'punch', 'vanish'] as const) expect(m.ability(a)).toBe(false);
  const a = new RunnerModel({ ...freshRunner(2), stage: 'chase' }, unlocked);
  expect(a.ability('pounce')).toBe(true);
  expect(a.ability('pounce')).toBe(false);
  expect(a.jump()).toBe(true);
  expect(a.jump()).toBe(false);
  a.step(100);
  expect(a.jumpHeight).toBeGreaterThan(0);
  expect(a.duck()).toBe(true);
  expect(a.jumpMs).toBe(0);
  a.state.pressure = 100;
  a.step(20);
  expect(a.failed).toBe(true);
  a.state.fish = 19;
  a.retry();
  expect(a.state.fish).toBe(19);
  expect(a.failed).toBe(false);
  expect(a.state.pressure).toBe(15);
});
test('midnight fight rewards timing and preserves all three phases through victory', () => {
  const cp = { ...freshRunner(11), stage: 'finale' as const, elapsed: CHASE_MS };
  const m = new RunnerModel(cp, unlocked),
    f = m.fight,
    phases = new Set<number>();
  expect(f.act('jab')).toBe(true);
  for (let i = 0; i < 17; i++) m.step(20);
  expect(f.hp).toBe(120);
  for (let i = 0; i < 2000 && m.state.stage === 'finale'; i++) {
    phases.add(cp.bossPhase);
    if (!f.move && !f.hurt) {
      if (f.next < 180) f.act('guard');
      else if (f.next > 560) f.act(f.gap > 0.19 ? 'slide' : f.combo % 2 ? 'kick' : 'jab');
    }
    m.step(20);
    expect(m.failed).toBe(false);
  }
  expect([...phases]).toEqual([0, 1, 2]);
  expect(cp.stage).toBe('ending');
  expect(cp.meat).toBe('shared');
  expect(validateRunner(m.snapshot())).toBeDefined();
});
test('guard, vanish, automatic follower, skill cooldown and retry', () => {
  const m = new RunnerModel(
    { ...freshRunner(1), stage: 'finale', elapsed: CHASE_MS, bossPhase: 1, bossTargets: 2 },
    unlocked,
  );
  const f = m.fight;
  expect(f.hp).toBe(54);
  f.act('dash');
  for (let i = 0; i < 12; i++) m.step(20);
  expect(f.follower).toBeGreaterThan(0.14);
  expect(f.act('dash')).toBe(false);
  f.next = 80;
  f.act('guard');
  for (let i = 0; i < 32; i++) m.step(20);
  expect(f.life).toBe(100);
  expect(f.counter).toBeGreaterThan(0);
  f.next = 80;
  f.act('vanish');
  for (let i = 0; i < 45; i++) m.step(20);
  expect(f.life).toBe(100);
  for (let i = 0; i < 1000 && !m.failed; i++) m.step(20);
  expect(m.failed).toBe(true);
  expect(m.checkpoint()).toMatchObject({ bossHp: 80, pressure: 0 });
  m.retry();
  expect(m.fight.life).toBe(100);
});
test('strict save validation rejects future, corrupt and premature finale records', () => {
  const cp = freshRunner(1);
  expect(validateRunner(cp)).toEqual(cp);
  for (const patch of [
    { version: 2 },
    { lane: 2 },
    { pressure: NaN },
    { seed: -1 },
    { stage: 'ending' },
    { stage: 'rescue' },
    { meat: 'shared' },
    { cooldowns: null },
    { cooldowns: { echo: 1, pounce: -1, punch: 0, vanish: 0 } },
  ])
    expect(validateRunner({ ...cp, ...patch })).toBeUndefined();
});
test('Part II is earned after the rooftop and archives preserve its exact checkpoint plus all earlier rewards', () => {
  const map = new Map<string, string>(),
    storage = {
      getItem: (k: string) => map.get(k) ?? null,
      setItem: (k: string, v: string) => {
        map.set(k, v);
      },
      removeItem: (k: string) => {
        map.delete(k);
      },
    };
  const p = new KhadokProgress(storage);
  expect(p.beginPartTwo()).toBe(false);
  storage.setItem(
    'khadok.progress.v1',
    JSON.stringify({
      version: 1,
      chapterOneCleared: true,
      chapterTwoCleared: true,
      shaonDefeated: true,
      slidePunch: true,
      chapterFourCleared: true,
      chapterFiveCleared: true,
      vanish: true,
      bestFish: 11,
      story: { helpedLocalCat: true },
    }),
  );
  p.refresh();
  expect(p.beginPartTwo()).toBe(true);
  const cp = {
    ...freshRunner(91),
    stage: 'chase' as const,
    elapsed: 173220,
    lastRow: 57,
    fish: 31,
    pressure: 27,
    lane: -1,
  };
  expect(p.savePartTwo(cp)).toBe(true);
  const archive = exportSaveArchive(storage);
  const other = new Map<string, string>(),
    destination = {
      getItem: (k: string) => other.get(k) ?? null,
      setItem: (k: string, v: string) => {
        other.set(k, v);
      },
      removeItem: (k: string) => {
        other.delete(k);
      },
    };
  importSaveArchive(destination, archive);
  const q = new KhadokProgress(destination);
  expect(q.partTwo).toEqual(cp);
  expect(q.echoMeow && q.pounce && q.slidePunch && q.vanish).toBe(true);
  expect(q.snapshot.bestFish).toBe(11);
  expect(q.campaignCleared).toBe(false);
});

test('legacy pursuit saves scale once and keep earnings through the ending', () => {
  const old = {
    ...freshRunner(23),
    routeMs: undefined,
    stage: 'chase',
    elapsed: 255000,
    fish: 159,
    collected: [0, 1, 88],
  };
  const migrated = validateRunner(old)!;
  expect(migrated.elapsed).toBe(135000);
  expect(migrated.fish).toBe(159);
  expect(validateRunner(migrated)).toEqual(migrated);
  expect(
    validateRunner({ ...old, stage: 'ending', meat: 'shared', bossPhase: 3, elapsed: 510000 })
      ?.elapsed,
  ).toBe(CHASE_MS);
});
test('gold fish are on a safe weaving path and cannot be farmed', () => {
  for (const first of [20, 70, 83]) {
    const lanes = new Set<number>();
    const model = new RunnerModel({ ...freshRunner(38), stage: 'chase' }, unlocked);
    for (let pass = 0; pass < 2; pass++)
      for (let id = first; id < first + 5; id++) {
        const row = runnerRow(38, id);
        lanes.add(row.safe);
        model.state.elapsed = row.at - 20;
        model.state.lastRow = id - 1;
        model.state.lane = model.x = row.safe;
        model.step(20);
      }
    expect(lanes.size).toBe(3);
    expect(model.state.fish).toBe(30);
  }
});

test('paper planes are seeded, optional and resume airborne until landing', () => {
  const ids = new Set<number>();
  for (let seed = 0; seed < 50; seed++) {
    const [id, second] = planeRows(seed);
    ids.add(id);
    const row = runnerRow(seed, id);
    expect(row.plane).toBe(true);
    expect(row.lanes).toHaveLength(0);
    expect(second).toBeGreaterThan(id);
    const m = new RunnerModel(
      {
        ...freshRunner(seed),
        stage: 'chase',
        elapsed: row.at - 20,
        lastRow: id - 1,
        lane: row.safe,
      },
      unlocked,
    );
    m.step(20);
    expect(validateRunner(m.snapshot())?.takeoff).toBe(row.at);
    expect(validateRunner({ ...m.snapshot(), takeoff: 123 })).toBeUndefined();
    m.state.elapsed = HELICOPTER.end - 20;
    m.state.lastRow = 66;
    m.step(20);
    expect(m.state.takeoff).toBeUndefined();
  }
  expect(ids.size).toBeGreaterThan(3);
});
test('helicopter is the only threat, shots hit marked lanes and never generate fish', () => {
  for (let id = 48; id <= 66; id++) {
    const row = runnerRow(45, id);
    expect(row.helicopter).toBe(true);
    expect(row.lanes.every((h) => h.kind === 'foam')).toBe(true);
    for (const lane of [row.safe, row.lanes[0].lane]) {
      const m = new RunnerModel(
        {
          ...freshRunner(45),
          stage: 'chase',
          elapsed: row.at - 2700,
          lastRow: id - 1,
          lane,
        },
        unlocked,
      );
      m.graceMs = 0;
      while (m.state.elapsed < row.at) m.step(20);
      expect(m.state.pressure > 20).toBe(lane !== row.safe);
      expect(m.state.fish).toBe(0);
    }
  }
});

test('a defeat saves a playable harbour checkpoint and keeps fish and lane while retiring an old long-flight save', () => {
  const model = new RunnerModel(
    {
      ...freshRunner(43),
      stage: 'chase',
      elapsed: 151000,
      takeoff: 135900,
      pressure: 100,
      fish: 50,
      lane: -1,
      lastRow: 49,
    },
    unlocked,
  );
  model.step(20);
  expect(model.failed).toBe(true);
  const cp = validateRunner(model.checkpoint())!;
  expect(cp).toMatchObject({ elapsed: 150000, pressure: 15, fish: 50, lane: -1 });
  expect(cp.takeoff).toBeUndefined();
  expect(model.state.pressure).toBe(100);
  const restored = new RunnerModel(cp, unlocked);
  restored.lane(1);
  restored.step(20);
  expect(restored.failed).toBe(false);
  expect(restored.state.lane).toBe(0);
});

test('guard can interrupt kick recovery but cannot erase windup', () => {
  const m = new RunnerModel({ ...freshRunner(7), stage: 'finale', elapsed: CHASE_MS }, unlocked);
  const f = m.fight;
  f.cat = 0.5;
  f.lady = 0.65;
  f.next = 300;
  expect(f.act('kick')).toBe(true);
  expect(f.act('guard')).toBe(false);
  for (let i = 0; i < 11; i++) m.step(20);
  expect(f.hp).toBe(111);
  expect(f.act('guard')).toBe(true);
  for (let i = 0; i < 4; i++) m.step(20);
  expect(f.hit).toBe('guard');
  expect(f.life).toBe(100);
});

test('running into the midnight ring restores full fight health and auto-starts', () => {
  const m = new RunnerModel(
    {
      ...freshRunner(3),
      stage: 'chase',
      elapsed: CHASE_MS - 20,
      lastRow: 91,
      fish: 36,
      pressure: 65,
    },
    unlocked,
  );
  m.step(20);
  expect(m.state.stage).toBe('rescue');
  for (let i = 0; i < 600; i++) m.step(20);
  expect(m.state).toMatchObject({ stage: 'finale', fish: 36, bossHp: 120, pressure: 0 });
  expect(validateRunner(m.snapshot())).toBeDefined();
});

test('buffered jab to rising kick, guard counter and sideline help survive saved progression', () => {
  const m = new RunnerModel({ ...freshRunner(13), stage: 'finale', elapsed: CHASE_MS }, unlocked);
  const f = m.fight;
  f.cat = 0.51;
  f.lady = 0.65;
  const tick = (n: number) => {
    for (let i = 0; i < n; i++) m.step(20);
  };
  f.act('jab');
  tick(10);
  expect(f.act('kick')).toBe(true);
  tick(18);
  expect(f.style).toBe('rising');
  expect(f.hp).toBe(101);
  f.next = 80;
  f.act('guard');
  tick(4);
  expect(f.act('jab')).toBe(true);
  expect(f.style).toBe('cross');
  tick(20);
  f.life = 60;
  f.next = 40;
  f.cooldown.vanish = 500;
  tick(2);
  expect(f.life).toBe(62);
  expect(f.assist).toBeGreaterThan(0);
  expect(f.cooldown.vanish).toBe(0);
  const saved = validateRunner(m.snapshot())!;
  expect(new RunnerModel(saved, unlocked).fight.helped).toBe(true);
  f.life = 60;
  f.next = 40;
  f.cat = f.lady - 0.15;
  tick(2);
  expect(f.life).toBe(30); // Third swing is the overhead, with no second assist.
});
test('credits finish at one minute and preserve the shared meal on skip', () => {
  const m = new RunnerModel(
    { ...freshRunner(3), stage: 'ending', elapsed: CHASE_MS, meat: 'shared', bossPhase: 3 },
    unlocked,
  );
  for (let i = 0; i < 3010; i++) m.step(20);
  expect(m.state.clock).toBe(60000);
  m.state.clock = 8650;
  m.skip();
  expect(validateRunner(m.snapshot())).toMatchObject({
    stage: 'ending',
    clock: 60000,
    meat: 'shared',
  });
});

test('holding back turns the dash into an evasive step with the same cooldown', () => {
  const m = new RunnerModel({ ...freshRunner(31), stage: 'finale', elapsed: CHASE_MS }, unlocked);
  const f = m.fight;
  f.stepToward(-1);
  expect(f.act('dash')).toBe(true);
  m.step(20);
  expect(f.cat).toBeLessThan(0.29);
  expect(f.cooldown.dash).toBeGreaterThan(0);
});

test('plane boost is brief, lands before the helicopter and returns to obstacle play without losing rewards', () => {
  const row = runnerRow(73, planeRows(73)[0]);
  const m = new RunnerModel(
    {
      ...freshRunner(73),
      stage: 'chase',
      elapsed: row.at - 20,
      lastRow: row.id - 1,
      lane: row.safe,
      fish: 19,
    },
    unlocked,
  );
  m.step(20);
  expect(m.state.takeoff).toBe(row.at);
  const start = m.state.elapsed;
  let flightTime = 0;
  while (m.state.takeoff && flightTime < 10000) {
    m.step(20);
    flightTime += 20;
  }
  expect(m.state.takeoff).toBeUndefined();
  expect(flightTime).toBeLessThan(6000);
  expect(m.state.elapsed - start).toBeGreaterThan(17000);
  expect(m.state.elapsed).toBeLessThan(HELICOPTER.start - 10000);
  expect(m.state.fish).toBe(19);
  expect(m.upcoming().some((r) => !r.helicopter && !r.gap && r.lanes.length > 0)).toBe(true);
  expect(validateRunner(m.snapshot())).toBeDefined();
});

test('missing every plane still reaches the helicopter quickly and the midnight arena without another long road', () => {
  const m = new RunnerModel({ ...freshRunner(24), stage: 'chase' }, unlocked);
  let realMs = 0,
    heliAt = 0;
  while (m.state.stage === 'chase' && realMs < 180000) {
    const row = m.upcoming().find((r) => r.at > m.state.elapsed);
    const target = row?.plane ? (row.safe === 1 ? 0 : 1) : (row?.safe ?? 0);
    if (m.state.lane !== target) m.lane(target - m.state.lane);
    m.step(20);
    realMs += 20;
    if (!heliAt && m.state.elapsed >= HELICOPTER.start) heliAt = realMs;
  }
  expect(m.failed).toBe(false);
  expect(heliAt).toBeLessThan(90000);
  expect(realMs).toBeLessThan(125000);
  expect(m.state.stage).toBe('rescue');
  expect(m.state.takeoff).toBeUndefined();
});
