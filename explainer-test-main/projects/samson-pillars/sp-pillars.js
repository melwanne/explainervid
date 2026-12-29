/**
 * Scene 4 — Steep WORM'S-EYE LOW-ANGLE looking straight UP the twin massive fluted stone columns
 * holding the enormous cedar roof beams overhead!
 */
import { tools, closed, drawWarmBackdrop, drawLightBeam, drawFlutedPillar, roughShot, mix, clamp, RB_PAL } from './sp-art.js';

export function draw(c, { t: now, length, W, H }) {
  const t = Math.floor(now * 24 + 0.001) / 24;
  const u = clamp(t / Math.max(length, 0.1));
  const T = tools(c);

  roughShot(c, { t, W, H }, () => {
    drawWarmBackdrop(c, T, 'sp4', { W: 1080, H: 1920, mode: 'night', t });
    drawLightBeam(c, T, 540, 160, 540, 1960, 220, 920, { t, color: '#ffd98a', alpha: 0.34, edge: '#ffb703' });
    // Converging twin pillars shooting upward into massive cedar lintel
    drawFlutedPillar(c, T, 250, 240, 2060, 260, { crack: 0.15 + u * 0.25, tilt: 0.08, seed: 2 });
    drawFlutedPillar(c, T, 830, 240, 2060, 260, { crack: 0.15 + u * 0.25, tilt: -0.08, seed: 7 });
    // Massive horizontal cedar roof beam resting squarely on both capitals
    const beam = closed([[-180, -80], [1260, -80], [1260, 260], [-180, 260]]);
    T.line(beam, 16, RB_PAL.edge);
    T.fill(beam, '#2b1e16');
    T.inside(beam, () => {
      T.stain(-200, -100, 1500, 380, 0.9);
      for (let i = 0; i < 6; i++) {
        T.ink([[-160, -20 + i * 48], [1240, -10 + i * 48]], 9, i % 2 ? '#1a120e' : '#5e422e', { dry: 0.35, k: i });
      }
      T.ink([[-160, 250], [1240, 250]], 16, '#ffb703', { dry: 0.25 });
    });
  }, { zoom: mix(1.0, 1.12, u), x: 540, y: 920, shake: 4 * u });
}
