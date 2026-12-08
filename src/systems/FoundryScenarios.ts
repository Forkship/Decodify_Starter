import Phaser from 'phaser';
import { DEPTH } from '@/config/game';
import { bus } from '@/core/EventBus';
import type { RelaySwitch } from '@/entities/RelaySwitch';
import type { GameScene } from '@/scenes/GameScene';

type Tile = [x: number, y: number];
type RelayHandler = (relay: RelaySwitch) => void;

const TEAL = 0x59f0ce;
const AMBER = 0xf9af54;
const SKY = 0x81bbff;
const BACKDROP = DEPTH.tiles - 1;

function at(scene: GameScene, [x, y]: Tile): Phaser.Math.Vector2 {
  const point = scene.level.tileToWorld(x, y);
  return new Phaser.Math.Vector2(point.x, point.y);
}

/** A conduit behind the platforms. Power leaves a lit cable and a moving pulse. */
function conduit(scene: GameScene, tiles: Tile[], color: number): (onArrival?: () => void) => void {
  const points = tiles.map((tile) => at(scene, tile));
  const route = new Phaser.Curves.Path(points[0].x, points[0].y);
  for (const point of points.slice(1)) route.lineTo(point.x, point.y);

  const casing = scene.add.graphics().setDepth(BACKDROP);
  casing.lineStyle(9, 0x0c141e).strokePoints(points);
  casing.lineStyle(3, 0x51677a, 0.75).strokePoints(points);

  const charge = scene.add.graphics().setName('Powered conduit').setDepth(BACKDROP).setAlpha(0);
  charge.lineStyle(12, color, 0.13).strokePoints(points);
  charge.lineStyle(3, color, 0.88).strokePoints(points);
  for (const point of points.slice(1)) {
    charge.fillStyle(color, 0.28).fillCircle(point.x, point.y, 8);
    charge.fillStyle(color, 1).fillCircle(point.x, point.y, 3);
  }

  return (onArrival) => {
    const head = scene.add.circle(points[0].x, points[0].y, 5, 0xeeffff).setDepth(DEPTH.effects);
    const halo = scene.add.circle(head.x, head.y, 13, color, 0.32).setDepth(DEPTH.effects);
    const pulse = { progress: 0 };
    const position = new Phaser.Math.Vector2();
    scene.tweens.add({
      targets: pulse,
      progress: 1,
      duration: Phaser.Math.Clamp(route.getLength() * 1.2, 280, 840),
      onUpdate: () => {
        route.getPoint(pulse.progress, position);
        head.setPosition(position.x, position.y);
        halo.setPosition(position.x, position.y);
        charge.setAlpha(pulse.progress * 0.38);
      },
      onComplete: () => {
        head.destroy();
        halo.destroy();
        scene.tweens.add({ targets: charge, alpha: 1, duration: 180 });
        onArrival?.();
      },
    });
  };
}

function routeLights(scene: GameScene, tiles: Tile[], color: number): () => void {
  const lamps = tiles.map((tile) => {
    const { x, y } = at(scene, tile);
    const lamp = scene.add.graphics({ x, y }).setDepth(BACKDROP).setAlpha(0.13);
    lamp.fillStyle(color, 0.16).fillCircle(0, 0, 17);
    lamp.lineStyle(2, color, 0.95);
    lamp.beginPath();
    lamp.moveTo(-4, -5);
    lamp.lineTo(2, 0);
    lamp.lineTo(-4, 5);
    lamp.strokePath();
    return lamp;
  });

  return () => {
    lamps.forEach((lamp, index) => {
      scene.tweens.add({ targets: lamp, alpha: 1, duration: 210, delay: index * 85 });
    });
  };
}

function relayYard(scene: GameScene): RelayHandler {
  const powerIntake = conduit(
    scene,
    [
      [10, 14],
      [10, 10],
      [13, 10],
      [13, 12],
      [15, 12],
    ],
    TEAL,
  );
  const powerLookout = conduit(
    scene,
    [
      [35, 11],
      [35, 8],
      [38, 8],
      [38, 12],
      [40, 12],
    ],
    AMBER,
  );
  const lightDetour = routeLights(
    scene,
    [
      [17, 12],
      [21, 10],
      [26, 10],
      [30, 9],
      [34, 10],
    ],
    TEAL,
  );
  const lightExit = routeLights(
    scene,
    [
      [43, 12],
      [47, 12],
      [52, 11],
      [56, 10],
    ],
    AMBER,
  );

  return (relay) => {
    if (relay.channel === 'A') {
      powerIntake(lightDetour);
      bus.emit('toast', { text: 'Yard circuit online. Follow the lit route towards relay B.' });
    } else if (relay.channel === 'B') {
      powerLookout(lightExit);
      bus.emit('toast', { text: 'Lookout circuit online. Climb to the raised exit.' });
    }
  };
}

function beacon(scene: GameScene, tile: Tile, color: number): () => void {
  const { x, y } = at(scene, tile);
  const beam = scene.add.graphics({ x, y }).setName('Tower beacon').setDepth(BACKDROP).setAlpha(0);
  beam.fillStyle(color, 0.13).fillTriangle(0, 0, -75, 265, 75, 265);
  beam.fillStyle(color, 0.18).fillTriangle(0, 0, -22, 265, 22, 265);
  scene.add
    .rectangle(x, y - 7, 28, 18, 0x192838)
    .setDepth(BACKDROP)
    .setStrokeStyle(2, 0x607990);
  const lamp = scene.add.circle(x, y, 5, 0x64788b).setDepth(BACKDROP);

  return () => {
    lamp.setFillStyle(color);
    scene.tweens.add({ targets: beam, alpha: 1, duration: 280 });
    scene.tweens.add({
      targets: beam,
      rotation: { from: -0.65, to: 0.65 },
      duration: 2400,
      ease: 'Sine.easeInOut',
      yoyo: true,
      repeat: -1,
    });
  };
}

function signalTower(scene: GameScene): RelayHandler {
  const lightWest = beacon(scene, [4, 4], SKY);
  const lightEast = beacon(scene, [24, 6], TEAL);
  const lightCrossing = routeLights(
    scene,
    [
      [30, 13],
      [34, 13],
      [38, 13],
      [44, 13],
      [48, 12],
    ],
    SKY,
  );
  const towerCenter = at(scene, [14, 0]).x;

  return (relay) => {
    if (relay.channel !== 'T') return;

    const lightBeacon = relay.x < towerCenter ? lightWest : lightEast;
    lightBeacon();
    if (scene.relayState.getCount('T') === 2) {
      lightCrossing();
      bus.emit('toast', {
        text: 'Both tower beacons online. Take the shuttle or the lit service ledges.',
      });
    } else {
      bus.emit('toast', {
        text: 'One beacon online. Power the other T relay to open the tower gate.',
      });
    }
  };
}

function slagRun(scene: GameScene): RelayHandler {
  const { x, y } = at(scene, [23.5, 16.5]);
  const tile = scene.level.tileSize;
  const slag = scene.add.graphics({ x, y }).setDepth(BACKDROP).setAlpha(0.9);
  slag.fillStyle(0xe95a29, 0.4).fillRoundedRect(-3 * tile, -11, 6 * tile, 46, 7);
  slag.fillStyle(0xff792b, 0.85).fillRect(-3 * tile, 0, 6 * tile, 15);
  slag.lineStyle(3, 0xffcb67, 0.9).lineBetween(-3 * tile, 0, 3 * tile, 0);
  for (let i = -2; i <= 2; i += 1) {
    slag.fillStyle(0xffc15b, 0.72).fillEllipse(i * tile, 8 + (i % 2) * 4, 17, 4);
  }
  scene.tweens.add({ targets: slag, alpha: 0.56, duration: 760, yoyo: true, repeat: -1 });

  const bridge = [21.5, 23.5, 25.5].map((column) => {
    const platform = at(scene, [column, 14.62]);
    const deck = scene.add
      .rectangle(platform.x, y - 4, 2 * tile - 2, 10, 0x396578)
      .setStrokeStyle(2, TEAL)
      .setDepth(DEPTH.oneway)
      .setVisible(false);
    return { deck, surfaceY: platform.y };
  });

  return (relay) => {
    if (relay.channel !== 'S' || scene.relayState.getCount('S') !== 1) return;

    scene.tweens.killTweensOf(slag);
    scene.tweens.add({ targets: slag, alpha: 0.22, duration: 650 });
    bridge.forEach(({ deck, surfaceY }, index) => {
      deck.setName('Coolant bridge').setVisible(true);
      const steam = scene.add.ellipse(deck.x, deck.y, 23, 14, 0xd6f5ec, 0.65).setDepth(BACKDROP);
      scene.tweens.add({
        targets: steam,
        y: steam.y - 62,
        scale: 2.1,
        alpha: 0,
        delay: index * 75,
        duration: 420,
        onComplete: () => steam.destroy(),
      });
      scene.tweens.add({
        targets: deck,
        y: surfaceY,
        delay: index * 75,
        duration: 335,
        ease: 'Cubic.easeOut',
        onComplete: () => {
          scene.level.oneways.add(deck);
          const body = deck.body as Phaser.Physics.Arcade.StaticBody;
          body.checkCollision.down = false;
          body.checkCollision.left = false;
          body.checkCollision.right = false;
        },
      });
    });
    bus.emit('toast', { text: 'Coolant released. A bridge is rising over the first slag basin.' });
  };
}

function coreVault(scene: GameScene): RelayHandler {
  const coreTile: Tile = [42, 5];
  const { x, y } = at(scene, coreTile);
  const powerIntake = conduit(
    scene,
    [
      [10, 10],
      [10, 7],
      [14, 7],
      [14, 12],
      [16, 12],
    ],
    AMBER,
  );
  const powerUpper = conduit(scene, [[37, 7], [37, 5], coreTile], SKY);
  const powerLower = conduit(scene, [[39, 14], [41, 14], [41, 7], coreTile], TEAL);
  const lightExtraction = routeLights(
    scene,
    [
      [47, 12],
      [51, 11],
      [54, 10],
      [58, 9],
      [62, 8],
    ],
    TEAL,
  );
  const coreRing = scene.add
    .circle(x, y, 40, 0x162836, 0.95)
    .setDepth(BACKDROP)
    .setStrokeStyle(3, 0x60788b);
  const core = scene.add
    .circle(x, y, 23, AMBER, 0.24)
    .setName('Reactor core')
    .setDepth(BACKDROP)
    .setStrokeStyle(3, AMBER, 0.75);
  const halo = scene.add.circle(x, y, 47).setDepth(BACKDROP).setStrokeStyle(2, TEAL).setAlpha(0);
  let feeds = 0;

  const chargeCore = () => {
    feeds += 1;
    if (feeds === 1) {
      core.setFillStyle(SKY, 0.55).setStrokeStyle(3, SKY, 0.9);
      return;
    }

    core.setFillStyle(0xd9fff7).setStrokeStyle(5, TEAL);
    coreRing.setStrokeStyle(4, TEAL);
    scene.tweens.add({
      targets: halo,
      scale: { from: 0.72, to: 1.75 },
      alpha: { from: 0.8, to: 0 },
      duration: 990,
      repeat: 1,
      ease: 'Cubic.easeOut',
    });
    lightExtraction();
  };

  return (relay) => {
    if (relay.channel === 'I') {
      powerIntake();
    } else if (relay.channel === 'C') {
      const powerFeed = relay.y < y + 5 * scene.level.tileSize ? powerUpper : powerLower;
      powerFeed(chargeCore);
      const online = scene.relayState.getCount('C') === 2;
      bus.emit('toast', {
        text: online
          ? 'Core online. Follow the extraction lights.'
          : 'One core feed online. Find the C relay on the other deck.',
      });
    }
  };
}

export function createFoundryScenario(scene: GameScene): RelayHandler | undefined {
  switch (scene.levelDef.id) {
    case '1-3':
      return relayYard(scene);
    case '1-4':
      return signalTower(scene);
    case '1-5':
      return slagRun(scene);
    case '1-6':
      return coreVault(scene);
  }
}
