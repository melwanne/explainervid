/**
 * Scene 3 — Full-bleed over-the-back David whipping the leather sling straight into a roaring jagged amber burst
 * framed by dark stone canyon walls!
 */
import {
  tools, drawWarmBackdrop, drawStoneFrame, drawJaggedBurst, drawDavidBack,
  roughShot, mix, clamp,
} from './dg-art.js';

export function draw(c, { t: now, length, W, H }) {
  const t = Math.floor(now * 24 + 0.001) / 24;
  const u = clamp(t / Math.max(length, 0.1));
  const T = tools(c);

  roughShot(c, { t, W, H }, () => {
    drawWarmBackdrop(c, T, 's3', { W: 1080, H: 1920, mode: 'amber', t });
    drawJaggedBurst(c, T, 580, 740, mix(500, 680, u), t, { spikes: 24, seed: 8 });
    drawStoneFrame(c, T, { W: 1080, H: 1920, gap: 110, floorY: 1480 });
    drawDavidBack(c, T, 520, 1530, 1.15, { t, spin: t * (13 + u * 10), raise: 1.0 });
  }, { zoom: mix(1.0, 1.14, u), x: 540, y: 980, tilt: mix(0, -0.04, u), shake: 5 * u });
}
