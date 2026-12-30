/** Scene 2 — "A massive enemy army covered the entire valley."  HIGH-ANGLE WIDE: rows of tents + campfires fill the frame. */
import { shot, bg, prog, drawActor, pose, LOOKS, holdSpear, drawTent, drawCampfire, sky, ridge, vignette, embers, glow, seg, lerp } from './gd-kit.js';

export function draw(c, { t: now, length, W, H }) {
  const { t, u } = prog(now, length);
  shot(c, { t, W, H }, () => {
    bg(c, (w, h) => {
      sky(c, w, h, { top: '#080c18', mid: '#1c2640', bot: '#241a22', horizon: 0.2, moon: { x: 1380, y: 360, r: 110 }, t, seed: 7, stars: 50 });
      ridge(c, w, 560, 70, '#1a2236', { seed: 5, rim: '#3a4f7a' });
      const g = c.createLinearGradient(0, 600, 0, h); g.addColorStop(0, '#2a2526'); g.addColorStop(1, '#14100f'); c.fillStyle = g; c.fillRect(0, 620, w, h);
    });
    // 6 rows of tents receding up the valley; nearer rows bigger, lower. alternating offset = dense, endless.
    const rows = 9;
    for (let r = 0; r < rows; r++) {
      const k = r / (rows - 1), y = lerp(690, 1760, k ** 1.15), sc = lerp(0.2, 0.92, k ** 1.2), step = 250 * sc * 1.25 + 40;
      const off = (r % 2) * step * 0.5;
      for (let x = -60 + off; x < 1200; x += step) {
        const seed = r * 31 + x;
        drawTent(c, x, y, sc, { glowOn: 0.35 + 0.5 * Math.abs(Math.sin(seed)), flag: ['#a52a24', '#6a2a7a', '#245a8a'][r % 3], t });
        if (r % 2 === 1) drawCampfire(c, x + step * 0.5, y + 28 * sc, sc * 0.9, t + seed, seed);
      }
      // guards beside fires
      if (r > 1) for (let x = 120 + off; x < 1100; x += step * 3) {
        drawActor(c, x + step * 0.3, y + 22 * sc, sc * 0.55, pose({ bob: Math.sin(t * 2 + x) * 2 }), LOOKS.enemy, { t, light: { dir: 1, amt: 0.8 }, holdR: holdSpear({ rot: -1.45, len: 520 }), o: 9 });
      }
    }
    // foreground sentry (huge, readable) + dark foreground rim
    drawActor(c, 150, 2030, 1.55, pose({ bob: Math.sin(t * 2) * 3, yaw: 0.4, mouth: 'grim', brow: 0.6, handR: [96, -240] }), LOOKS.enemy, { t, light: { dir: 1, amt: 0.9 }, holdR: holdSpear({ rot: -1.52, len: 640 }) });
    glow(c, 540, 1500, 900, '255,140,40', 0.13);
    embers(c, 1080, 1920, t, { n: 30 });
    vignette(c, 1080, 1920, 0.55);
  }, { zoom: lerp(1.0, 1.1, u), x: lerp(480, 540, u), y: lerp(1100, 1180, u), tilt: lerp(0.02, -0.01, u) });
}
