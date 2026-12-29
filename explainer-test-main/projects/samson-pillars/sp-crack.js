/**
 * Scene 6 — FLOOR-SKIMMING MACRO CLOSE-UP of a single limestone base plinth shearing sideways
 * off its footing using `MATERIAL_BURSTS.stone` (charcoal, chalk-white dust, warm amber fracture — ZERO blood red!).
 */
import { tools, closed, rays, cracks, shards, drawFlutedPillar, inkFlash, roughShot, mix, clamp, MATERIAL_BURSTS } from './sp-art.js';

export function draw(c, { t: now, length, W, H }) {
  const t = Math.floor(now * 24 + 0.001) / 24;
  const u = clamp(t / Math.max(length, 0.1));
  const T = tools(c);
  const shear = Math.max(0, (u - 0.38) / 0.62);

  roughShot(c, { t, W, H }, () => {
    T.fill('M-4000 -4000H7000V6000H-4000Z', '#18161a');
    rays(T, 540, 1260, mix(560, 260, shear), 26, 'rgba(246,242,232,0.22)', Math.floor(t * 10));
    // Floor slab
    T.fill(closed([[-4000, 1340], [7000, 1340], [7000, 6000], [-4000, 6000]]), '#0c0b0e');
    // Cracked fixed lower footing stone
    const foot = closed([[180, 1220], [900, 1220], [960, 1400], [120, 1400]]);
    T.line(foot, 16, '#0b090b');
    T.fill(foot, '#3b3532');
    T.ink([[200, 1230], [880, 1230]], 12, '#ffb703', { dry: 0.25 });

    // Giant limestone column shaft shearing VIOLENTLY off its footing!
    drawFlutedPillar(c, T, 540 + shear * 240, -180, 1220 - shear * 18, 520, {
      crack: 0.5 + shear * 0.5,
      col: '#5c544d',
      dark: '#2b2624',
      rim: '#f6f2e8',
      tilt: shear * 0.18,
      seed: 14,
    });
    cracks(T, 520, 1260, clamp(u * 1.4), '#f6f2e8', { n: 12, s: 1.15 });
    if (shear > 0) {
      shards(T, 540, 1220, 1360, shear, MATERIAL_BURSTS.stone, { n: 56, stones: 24 });
    }
  }, { zoom: mix(1.06, 1.24, u), x: 540, y: 1120, tilt: mix(-0.04, 0.05, shear), shake: shear > 0 ? 42 * Math.exp(-shear * 5.5) : 6 });

  if (shear > 0 && shear < 0.18) {
    inkFlash(c, shear * 1.4, { cols: ['#18161a', '#8c8378', '#f6f2e8'], cuts: [0.24, 0.52] });
  }
}
