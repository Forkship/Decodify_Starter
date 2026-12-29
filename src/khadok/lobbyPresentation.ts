import Phaser from 'phaser';
import { GAME, DEPTH } from '@/config/game';

/** Logical world scale: door 323px, standing human ~230px, counter ~144px, cat ~35px. */
export const LOBBY_SCALE = { bay: 1620, height: 540, floor: 448, humanFrameHeight: 248 } as const;

export function lobbyRenderDensity(width: number, height: number, dpr: number): number {
  const fit = Math.min(width / GAME.WIDTH, height / GAME.HEIGHT);
  return Math.max(1, Math.min(2, Math.ceil(fit * Math.max(1, dpr) * 2) / 2));
}

/** Increase raster density only. The camera still sees exactly 960x540 world units. */
export function installLobbyResolution(scene: Phaser.Scene): () => void {
  const scale = scene.scale;
  const prior = { width: scale.gameSize.width, height: scale.gameSize.height };
  let density = 0;
  const renderer = scene.game.renderer;
  let softwareWebGL = false;
  if (renderer.type === Phaser.WEBGL) {
    const gl = (renderer as Phaser.Renderer.WebGL.WebGLRenderer).gl;
    const info = gl.getExtension('WEBGL_debug_renderer_info');
    if (info) softwareWebGL = /SwiftShader|llvmpipe|software/i.test(String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)));
  }
  const apply = () => {
    const next = softwareWebGL ? 1 : lobbyRenderDensity(innerWidth, innerHeight, devicePixelRatio);
    if (next === density) return;
    density = next;
    scale.resize(GAME.WIDTH * density, GAME.HEIGHT * density);
    scene.cameras.main.setZoom(density).setDeadzone(150 * density, 90 * density);
  };
  apply();
  window.addEventListener('resize', apply);
  return () => {
    window.removeEventListener('resize', apply);
    // CameraManager's earlier shutdown listener may already have removed main.
    scene.cameras.main?.setZoom(1);
    scale.resize(prior.width, prior.height);
  };
}

/** Existing native master, now world-anchored. Counter fronts occlude their clerks. */
export function buildLobbyArchitecture(
  scene: Phaser.Scene, key: string, width: number,
): Phaser.GameObjects.Image {
  const master = scene.textures.get(key);
  if (!master.has('counter-front')) master.add('counter-front', 0, 170, 422, 490, 187);
  if (!master.has('marble-pier')) master.add('marble-pier', 0, 658, 65, 82, 535);
  if (!master.has('threshold-stone')) master.add('threshold-stone', 0, 658, 495, 82, 105);
  if (!master.has('front-planter')) master.add('front-planter', 0, 0, 546, 85, 112);
  let first!: Phaser.GameObjects.Image;
  const ratio = LOBBY_SCALE.height / 724;
  const cull = (image: Phaser.GameObjects.Image): Phaser.GameObjects.Image => {
    const render = image.willRender.bind(image), left=image.x, right=left+image.displayWidth;
    image.willRender = camera => render(camera) && right>=camera.worldView.x && left<=camera.worldView.right;
    return image;
  };
  for (let x = 0; x < width; x += LOBBY_SCALE.bay) {
    const plate = scene.add.image(x, 0, key, '__BASE').setOrigin(0).setDisplaySize(1620, 540).setDepth(DEPTH.background);
    cull(plate);
    first ??= plate;
    cull(scene.add.image(x + 170 * ratio, 422 * ratio, key, 'counter-front')
      .setOrigin(0).setScale(ratio).setDepth(DEPTH.npcs + 1));
    const planter = cull(scene.add.image(x, 546 * ratio, key, 'front-planter')
      .setOrigin(0).setScale(ratio).setDepth(DEPTH.player + 1));
    // Clip the pot silhouette, not its rectangular background; otherwise the
    // copied wall/floor would paint over the adjacent marble jamb and the cat.
    const silhouette = scene.make.graphics({x:0,y:0}, false);
    silhouette.fillStyle(0xffffff).fillPoints([
      [0,4],[60,0],[73,3],[78,8],[76,14],[74,17],[79,27],[83,42],
      [82,64],[76,83],[66,101],[61,108],[54,111],[0,111],
    ].map(([px,py])=>({x:x+px*ratio,y:(546+py)*ratio})),true);
    const mask = silhouette.createGeometryMask();
    planter.setMask(mask);
    scene.events.once('shutdown',()=>{mask.destroy();silhouette.destroy();});
    if (x > 0) {
      // An intentional marble jamb and floor threshold separate the two wings;
      // no mismatched checker phase or ceiling edge is exposed at the join.
      cull(scene.add.image(x - 40, 0, key, 'marble-pier')
        .setOrigin(0).setDisplaySize(80, LOBBY_SCALE.floor).setDepth(DEPTH.background + 1));
      cull(scene.add.image(x - 40, LOBBY_SCALE.floor, key, 'threshold-stone')
        .setOrigin(0).setDisplaySize(80, LOBBY_SCALE.height - LOBBY_SCALE.floor).setDepth(DEPTH.background + 1));
    }
  }
  return first;
}
