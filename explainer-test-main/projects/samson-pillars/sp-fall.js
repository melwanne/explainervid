/**
 * Scene 7 — Heavy cedar timbers & broken limestone drums crashing downward into billowing
 * chalk/limestone dust plumes (`MATERIAL_BURSTS.stone` & `MATERIAL_BURSTS.wood` — NO firecracker starburst!).
 */
import { tools, closed, drawWarmBackdrop, shards, smoke, roughDust, roughShot, mix, clamp, RB_PAL, MATERIAL_BURSTS } from './sp-art.js';

export function draw(c, { t: now, length, W, H }) {
  const t = Math.floor(now * 24 + 0.001) / 24;
  const u = clamp(t / Math.max(length, 0.1));
  const T = tools(c);
  const drop = u * u;

  roughShot(c, { t, W, H }, () => {
    drawWarmBackdrop(c, T, 'sp7v2', { W: 1080, H: 1920, mode: 'night', t });
    // Billowing limestone chalk dust plumes filling the collapse
    smoke(T, { x0: -200, x1: 1280, y0: 420, y1: 1740 }, t, { n: 12, y0: 560, y1: 1620, cols: ['#8a8278aa', '#d9d2c466'], k: 7, drift: 55 });

    // Heavy broken limestone column drum tumbling right
    c.save();
    c.translate(780, mix(240, 1280, drop));
    c.rotate(mix(0.2, 1.35, drop));
    const drum = closed([[-130, -90], [130, -90], [140, 90], [-140, 90]]);
    T.line(drum, 14, RB_PAL.edge);
    T.fill(drum, '#695f55');
    T.ink([[-110, -76], [110, -76]], 12, '#f6f2e8', { dry: 0.35 });
    c.restore();

    // Giant cedar roof slab crashing diagonally downward!
    c.save();
    c.translate(480, mix(320, 1220, drop));
    c.rotate(mix(-0.22, 0.36, drop));
    const slab = closed([[-780, -240], [780, -240], [780, 160], [-780, 160]]);
    T.line(slab, 16, RB_PAL.edge);
    T.fill(slab, '#2d1f16');
    T.inside(slab, () => {
      T.stain(-780, -260, 1560, 440, 0.9);
      for (let i = 0; i < 6; i++) T.ink([[-720, -180 + i * 56], [720, -160 + i * 56]], 10, '#6e4c30', { dry: 0.35, k: i });
      T.ink([[-720, 148], [720, 148]], 16, '#e8c48a', { dry: 0.3 });
    });
    c.restore();

    shards(T, 540, 1080, 1540, u, MATERIAL_BURSTS.wood, { n: 36, stones: 20 });
    roughDust(T, 540, 1540, clamp(u * 1.15), { s: 2.9, col: '#c9c1b4', seed: 23, n: 32 });
  }, { zoom: mix(1.04, 0.92, u), x: 540, y: 980, tilt: mix(-0.04, 0.05, u), shake: 34 * Math.exp(-Math.abs(u - 0.65) * 8) + 8 });
}
