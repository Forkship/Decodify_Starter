/**
 * The one palette for the whole game.
 *
 * All art is generated in code (see `src/core/textures.ts`), so a colour change
 * here re-skins the entire build: tiles, hero, enemies, UI and particles.
 */

export const PAL = {
  // darks
  void: 0x03050a,
  ink: 0x060a12,
  night: 0x0a1220,
  panel: 0x0d1725,
  panelRaised: 0x142234,
  steel: 0x1b2c41,
  steelLight: 0x2a4160,

  // neutrals
  white: 0xf5fbff,
  mist: 0xb9cde4,
  dim: 0x7b93ad,
  faint: 0x4d6178,

  // neons
  cyan: 0x3df5d8,
  cyanSoft: 0x9dffef,
  cyanDeep: 0x0bbfa8,
  magenta: 0xff2f7d,
  magentaDeep: 0xb3124e,
  violet: 0x9a6cff,
  violetDeep: 0x5b34b8,
  amber: 0xffc24a,
  amberDeep: 0xc98a12,
  lime: 0xa8ff4a,
  red: 0xff5d6c,
  blue: 0x4aa8ff,
  gold: 0xffd166,

  // gameplay signals
  danger: 0xff4d6d,
  reward: 0xffd166,
  latent: 0x6fe9ff,
  boss: 0xff2f7d,
} as const;

/** Convert a 0xRRGGBB number to a CSS string. */
export function css(color: number, alpha = 1): string {
  const r = (color >> 16) & 0xff;
  const g = (color >> 8) & 0xff;
  const b = color & 0xff;
  return alpha >= 1 ? `rgb(${r}, ${g}, ${b})` : `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

/** A lightened or darkened copy of a colour, useful for gradients. */
export function shade(color: number, amount: number): number {
  const channel = (shift: number) => {
    const value = (color >> shift) & 0xff;
    const next = amount >= 0 ? value + (255 - value) * amount : value * (1 + amount);
    return Math.max(0, Math.min(255, Math.round(next)));
  };
  return (channel(16) << 16) | (channel(8) << 8) | channel(0);
}
