/**
 * Scene 5 — ASYMMETRIC DUTCH-TILTED OVER-THE-SHOULDER 3/4 behind Samson's straining back & forearm
 * driving hard into the LEFT foreground limestone pillar (breaks twin-pillar repeat!).
 */
import { tools, drawWarmBackdrop, drawFlutedPillar, drawGrippingArm, drawJaggedBurst, roughDust, roughShot, mix, clamp, MATERIAL_BURSTS } from './sp-art.js';

export function draw(c, { t: now, length, W, H }) {
  const t = Math.floor(now * 24 + 0.001) / 24;
  const u = clamp(t / Math.max(length, 0.1));
  const T = tools(c);
  const shove = u * 44;

  roughShot(c, { t, W, H }, () => {
    drawWarmBackdrop(c, T, 'sp5v2', { W: 1080, H: 1920, mode: 'amber', t });
    drawJaggedBurst(c, T, 250, 920, 460, t, { cols: MATERIAL_BURSTS.stone, spikes: 18, seed: 11 });
    // Massive left foreground pillar tilting outward under heavy shove
    drawFlutedPillar(c, T, 220 - shove, -80, 2060, 380, { crack: 0.35 + u * 0.65, tilt: -0.04 - u * 0.09, seed: 5 });
    // Giant foreground right-shoulder/back silhouette driving arm into stone
    const body = new Path2D('M680 1980 C640 1320 560 920 740 720 C940 520 1220 760 1260 1980 Z');
    T.line(body, 16, '#120e12');
    T.fill(body, '#28323d');
    T.inside(body, () => {
      T.stain(540, 560, 740, 1460, 0.9);
      T.ink([[730, 730], [660, 1180], [685, 1860]], 26, '#ffb703', { dry: 0.2 });
    });
    // Muscular forearm slamming left into the pillar!
    drawGrippingArm(c, T, 415 - shove, 940, 1.48, { angle: 0.14, facing: -1, rim: '#ffb703' });
    roughDust(T, 360 - shove, 980, clamp(u * 1.4), { s: 2.0, col: '#c9c1b4', seed: 12, n: 20 });
  }, { zoom: mix(1.02, 1.14, u), x: 540, y: 980, tilt: mix(-0.06, -0.1, u), shake: 8 + 12 * u });
}
