/**
 * Scene 2 — Steep WORM'S-EYE LOW-ANGLE looking straight UP the converging pit walls
 * as the heavy circular boulder slams shut across the sky with falling grit & impact shake!
 */
import { tools, drawWarmBackdrop, drawPerspectiveEnv, drawRollingStone, drawLightBeam, roughDust, roughShot, mix, clamp } from '../../core/runtime/rough-bible.js';

export function draw(c, { t: now, length, W, H }) {
  const t = Math.floor(now * 24 + 0.001) / 24;
  const u = clamp(t / Math.max(length, 0.1));
  const T = tools(c);
  const seal = clamp(u / 0.68);
  const open = 1 - seal * seal;

  roughShot(c, { t, W, H }, () => {
    drawWarmBackdrop(c, T, 'dl2v2', { W: 1080, H: 1920, mode: 'night', t });
    if (open > 0.05) {
      drawLightBeam(c, T, 540, 140, 540, 1800, 340 * open, 1080 * open, { t, color: '#fff2cf', alpha: 0.36 * open });
    }
    drawRollingStone(c, T, 540, 380, 420, open, { col: '#3e3a38', rim: '#ffb703' });
    drawPerspectiveEnv(c, T, 'worm-eye', { W: 1080, H: 1920, t, rim: '#48cae4', col: '#222633' });
    if (u > 0.62) {
      roughDust(T, 540, 680, clamp((u - 0.62) / 0.38), { s: 2.5, col: '#9a9088', seed: 11, n: 24 });
    }
  }, { zoom: mix(1.0, 1.12, u), x: 540, y: 880, shake: u > 0.66 ? 28 * Math.exp(-(u - 0.66) * 8) : 0 });
}
