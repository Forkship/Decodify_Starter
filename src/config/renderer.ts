export type RendererChoice = 'canvas' | 'webgl' | 'auto';

/** Keep hardware AUTO; avoid the measured software-WebGL bottleneck locally. */
export function rendererChoice(requested: string | null, gpu = ''): RendererChoice {
  if (requested === 'canvas' || requested === 'webgl') return requested;
  return /swiftshader|llvmpipe|softpipe|software renderer|microsoft basic render/i.test(gpu)
    ? 'canvas'
    : 'auto';
}

export function selectRenderer(
  requested: string | null,
  createCanvas = () => document.createElement('canvas'),
): RendererChoice {
  if (requested === 'canvas' || requested === 'webgl') return requested;
  let gl: WebGLRenderingContext | WebGL2RenderingContext | null = null;
  try {
    const canvas = createCanvas();
    gl = canvas.getContext('webgl2') ?? canvas.getContext('webgl');
    if (!gl) return 'auto';
    const info = gl.getExtension('WEBGL_debug_renderer_info');
    return rendererChoice(
      requested,
      String(gl.getParameter(info?.UNMASKED_RENDERER_WEBGL ?? gl.RENDERER)),
    );
  } catch {
    // Privacy restrictions or an unavailable probe retain Phaser's own fallback.
    return 'auto';
  } finally {
    try {
      gl?.getExtension('WEBGL_lose_context')?.loseContext();
    } catch {
      /* Optional cleanup. */
    }
  }
}
