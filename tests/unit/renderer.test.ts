import { test, expect } from 'vitest';
import { rendererChoice, selectRenderer } from '@/config/renderer';

test('renderer overrides stay explicit; known software paths fall back while hardware and private names retain AUTO', () => {
  const measured =
    'ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero) (0x0000C0DE)), SwiftShader driver)';
  expect(rendererChoice(null, measured)).toBe('canvas');
  expect(rendererChoice('auto', 'llvmpipe (LLVM 17.0.6)')).toBe('canvas');
  expect(rendererChoice(null, 'ANGLE (Intel, Intel Iris Xe, D3D11)')).toBe('auto');
  expect(rendererChoice(null, '')).toBe('auto');
  expect(rendererChoice('webgl', measured)).toBe('webgl');
  expect(rendererChoice('canvas', 'NVIDIA GeForce')).toBe('canvas');
});

test('software detection releases its probe and an unavailable or privacy-blocked probe cannot prevent boot', () => {
  let released = 0,
    probed = 0;
  const gl = {
    RENDERER: 1,
    getParameter: () => 'ANGLE SwiftShader',
    getExtension: (name: string) =>
      name === 'WEBGL_debug_renderer_info'
        ? { UNMASKED_RENDERER_WEBGL: 2 }
        : { loseContext: () => released++ },
  };
  const canvas = () =>
    ({
      getContext: () => {
        probed++;
        return gl;
      },
    }) as unknown as HTMLCanvasElement;
  expect(selectRenderer(null, canvas)).toBe('canvas');
  expect(released).toBe(1);
  expect(selectRenderer('canvas', canvas)).toBe('canvas');
  expect(selectRenderer('webgl', canvas)).toBe('webgl');
  expect(probed).toBe(1);
  expect(
    selectRenderer(null, () => ({ getContext: () => null }) as unknown as HTMLCanvasElement),
  ).toBe('auto');
  expect(
    selectRenderer(null, () => {
      throw Error('private');
    }),
  ).toBe('auto');
});
