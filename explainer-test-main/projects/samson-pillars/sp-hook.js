/**
 * Scene 1 (6-word hook: "Two bare hands braced three thousand.")
 * EXTREME MACRO DUTCH-TILT CLOSE-UP: bare scarred hand slamming onto cracked fluted limestone!
 */
import { tools, drawWarmBackdrop, drawJaggedBurst, drawFlutedPillar, drawGrippingArm, roughDust, roughShot, mix, clamp } from './sp-art.js';

export function draw(c, { t: now, length, W, H }) {
  const t = Math.floor(now * 24 + 0.001) / 24;
  const u = clamp(t / Math.max(length, 0.1));
  const T = tools(c);
  const hit = clamp((u - 0.12) / 0.45);

  roughShot(c, { t, W, H }, () => {
    drawWarmBackdrop(c, T, 'sp1', { W: 1080, H: 1920, mode: 'clash', t });
    drawJaggedBurst(c, T, 740, 980, mix(360, 680, hit), t, { spikes: 22, seed: 3 });
    // Massive limestone edge filling right side of frame
    drawFlutedPillar(c, T, 930, -100, 2100, 520, { crack: 0.25 + hit * 0.7, seed: 4 });
    // Huge muscular forearm slamming straight left-to-right into stone!
    drawGrippingArm(c, T, mix(560, 648, hit), 980, 1.85, { angle: -0.06, facing: 1 });
    if (hit > 0) roughDust(T, 670, 980, hit, { s: 2.2, col: '#ffb703', seed: 9, n: 20 });
  }, { zoom: mix(1.04, 1.15, u), x: 540, y: 960, tilt: -0.08, shake: u > 0.12 ? 22 * Math.exp(-(u - 0.12) * 7) : 0 });
}
