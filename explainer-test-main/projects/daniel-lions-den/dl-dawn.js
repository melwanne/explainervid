/**
 * Scene 7 — WIDE SIDE-PROFILE RIM SILHOUETTE: heavy circular boulder rolls sideways along its carved stone
 * track as blazing honey-gold morning rays flood diagonally across the den floor!
 */
import { tools, drawWarmBackdrop, drawPerspectiveEnv, drawRollingStone, drawLightBeam, roughDust, roughShot, mix, clamp } from '../../core/runtime/rough-bible.js';

export function draw(c, { t: now, length, W, H }) {
  const t = Math.floor(now * 24 + 0.001) / 24;
  const u = clamp(t / Math.max(length, 0.1));
  const T = tools(c);
  const open = clamp(u / 0.85);

  roughShot(c, { t, W, H }, () => {
    drawWarmBackdrop(c, T, 'dl7v2', { W: 1080, H: 1920, mode: 'dawn', t });
    // Intense diagonal morning shafts sweeping left-to-right across the pit
    drawLightBeam(c, T, -40, 220, 1140, 1460, 260 + 520 * open, 620 + 680 * open, { t, color: '#fff7dc', alpha: 0.48 * (0.35 + 0.65 * open), edge: '#ffb703' });
    // Massive boulder rolling sideways RIGHT along the carved floor track!
    drawRollingStone(c, T, 220 + open * 320, 1020, 340, open * 0.55, { col: '#3e3a38', rim: '#ffb703' });
    drawPerspectiveEnv(c, T, 'rim-silhouette', { W: 1080, H: 1920, t, rim: '#ffb703', col: '#1f2b3a', dark: '#141a24' });
    roughDust(T, 340 + open * 360, 1360, clamp(u * 1.15), { s: 2.0, col: '#ffb703', seed: 19, n: 18 });
  }, { zoom: mix(1.06, 0.96, u), x: mix(480, 560, u), y: 980 });
}
