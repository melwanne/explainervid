/**
 * Scene 4 — Huge kinetic sling vortex filling the frame with jagged shock bursts, rays, rush streaks & double arcs!
 */
import {
  tools, drawWarmBackdrop, drawJaggedBurst, rays, rush, smear, roughSling,
  roughShot, mix, clamp,
} from './dg-art.js';

export function draw(c, { t: now, length, W, H }) {
  const t = Math.floor(now * 24 + 0.001) / 24;
  const u = clamp(t / Math.max(length, 0.1));
  const T = tools(c);
  const cx = 540;
  const cy = 920;
  const spin = 6 * u + 30 * u * u;

  roughShot(c, { t, W, H }, () => {
    drawWarmBackdrop(c, T, 's4', { W: 1080, H: 1920, mode: 'clash', t });
    drawJaggedBurst(c, T, cx, cy, mix(640, 820, u), t, { spikes: 28, seed: 13 });
    rays(T, cx, cy, mix(620, 360, u), 24, 'rgba(255,244,194,0.28)', Math.floor(t * 12));
    rush(T, { x0: -200, x1: 1300, y0: 200, y1: 1650 }, t, ['#120e12', '#ffb703', '#fff4c2'], { n: 42, a: -0.05, seed: 4 });
    smear(c, cx, cy, 420, spin - 2.6, spin, 86, { col: '#fff4c2cc', edge: '#ffb703', flat: 0.45 });
    roughSling(T, cx, cy, spin, { rx: 410, ry: 190, stoneR: 38, smearSpan: 2.9, col: '#fff5d6', line: '#ffb703' });
    roughSling(T, cx, cy, spin + 0.48, { rx: 320, ry: 145, stoneR: 20, smearSpan: 2.1, col: '#48cae4', line: '#ffffff' });
  }, { zoom: mix(1.0, 1.24, u), x: cx, y: cy, tilt: mix(-0.08, 0.07, u), shake: 10 + 12 * u });
}
