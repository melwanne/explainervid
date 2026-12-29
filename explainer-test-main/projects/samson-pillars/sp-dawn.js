/**
 * Scene 8 — Serene low-horizon rule-of-thirds aftermath:
 * Foreground broken fluted pillar drum, coiled iron chain resting silent in dust,
 * drifting stone ash & radiant dawn beams!
 */
import { tools, closed, drawWarmBackdrop, drawLightBeam, ridge, glow, ash, roughShot, mix, clamp, RB_PAL } from './sp-art.js';

export function draw(c, { t: now, length, W, H }) {
  const t = Math.floor(now * 24 + 0.001) / 24;
  const u = clamp(t / Math.max(length, 0.1));
  const T = tools(c);

  roughShot(c, { t, W, H }, () => {
    drawWarmBackdrop(c, T, 'sp8v2', { W: 1080, H: 1920, mode: 'dawn', t });
    glow(c, 360, 900, 920, '#fff7dc', 0.56);
    drawLightBeam(c, T, 280, -80, 620, 1680, 420, 1020, { t, color: '#fff7dc', alpha: 0.42, edge: '#48cae4' });
    ridge(T, { x0: -400, x1: 1500, y0: -200, y1: 1800 }, { y: 1240, k: 9, amp: 150, col: '#2c4a63', freq: 0.0038, lit: '#ffb703' });

    // Grounded rubble horizon
    const mound = closed([[-240, 1460], [180, 1340], [480, 1290], [720, 1360], [1040, 1310], [1320, 1460], [1320, 2200], [-240, 2200]]);
    T.line(mound, 12, RB_PAL.edge);
    T.fill(mound, '#1a2432');
    T.inside(mound, () => T.stain(-240, 1260, 1560, 960, 0.9));

    // Foreground fallen broken fluted pillar drum resting left
    c.save();
    c.translate(310, 1480);
    c.rotate(-0.14);
    const drum = closed([[-220, -105], [220, -105], [238, 105], [-238, 105]]);
    T.line(drum, 14, RB_PAL.edge);
    T.fill(drum, '#5a5047');
    T.inside(drum, () => {
      T.stain(-250, -120, 500, 240, 0.85);
      for (let i = -3; i <= 3; i++) {
        T.ink([[-210, i * 26], [210, i * 26]], 7, i % 2 ? '#2b2420' : '#85776a', { dry: 0.35, k: i + 6 });
      }
    });
    T.ink([[-210, -98], [210, -98]], 13, '#ffb703', { dry: 0.25 });
    c.restore();

    // Coiled iron chain resting quietly in the dust foreground right
    for (let i = 0; i < 6; i++) {
      const lx = 670 + i * 54;
      const ly = 1580 + Math.sin(i * 1.1) * 28;
      const link = new Path2D();
      link.ellipse(lx, ly, 36, 18, 0.4 - i * 0.14, 0, Math.PI * 2);
      c.strokeStyle = RB_PAL.edge;
      c.lineWidth = 22;
      c.stroke(link);
      c.strokeStyle = '#747b85';
      c.lineWidth = 10;
      c.stroke(link);
    }
    ash(T, { x0: -100, x1: 1200, y0: 400, y1: 1700 }, t, { n: 32, col: '#e6dfd0', v: 26, k: 4, s: 1.3 });
  }, { zoom: mix(1.06, 0.96, u), x: 540, y: 980 });
}
