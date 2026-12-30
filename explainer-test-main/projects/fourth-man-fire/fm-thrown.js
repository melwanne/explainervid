/** Scene 4 — "Bound in ropes, the three men fell into the flames."
 *  High-angle diagonal drop: bound men tumble forward into the blazing furnace mouth below. */
import { shot, bg, prog, flash, drawFurnace, drawActor, pose, FM_LOOKS, flame, glow, sky, vignette, embers, seg, lerp, smooth } from './fm-kit.js';

function drawRopes(c, x, y, s) {
  c.save(); c.translate(x, y); c.scale(s, s);
  c.strokeStyle = '#c89b5a'; c.lineWidth = 10; c.lineCap = 'round';
  for (const dy of [-250, -285, -320]) {
    c.beginPath(); c.moveTo(-64, dy); c.quadraticCurveTo(0, dy + 16, 64, dy - 4); c.stroke();
  }
  c.strokeStyle = '#5c3c1c'; c.lineWidth = 4;
  for (const dy of [-250, -285, -320]) {
    c.beginPath(); c.moveTo(-60, dy + 5); c.quadraticCurveTo(0, dy + 20, 60, dy); c.stroke();
  }
  c.restore();
}

export function draw(c, { t: now, length, W, H }) {
  const { t, u } = prog(now, length);
  const fall = smooth(seg(u, 0.08, 0.85));
  const shake = fall > 0.65 ? 20 * (fall - 0.65) : 0;

  shot(c, { t, W, H }, () => {
    bg(c, (w, h) => {
      sky(c, w, h, { top: '#12080d', mid: '#3a140e', bot: '#9e3814', horizon: 0.68, stars: 0, t });
    });
    // Blazing furnace mouth filling bottom third
    drawFurnace(c, 540, 1980, 2.0, t, { heat: 1.5 });
    glow(c, 540, 1520, 680, '255,155,40', 0.72);

    // Three bound men dropping diagonally into the open flames
    const items = [
      { look: FM_LOOKS.meshach, x0: 260, y0: 980, dx: 90, rot: -0.28, s: 0.92 },
      { look: FM_LOOKS.abednego, x0: 820, y0: 1030, dx: -100, rot: 0.3, s: 0.92 },
      { look: FM_LOOKS.shadrach, x0: 540, y0: 1080, dx: 0, rot: 0.06, s: 1.05 },
    ];
    for (const m of items) {
      const mx = m.x0 + m.dx * fall;
      const my = m.y0 + fall * 520;
      c.save(); c.translate(mx, my); c.rotate(m.rot * (0.4 + fall * 0.8));
      drawActor(c, 0, 0, m.s, pose({ lean: 0.14, handL: [-80, -290], handR: [80, -290], mouth: 'grim', brow: 0.4 }), m.look, { t, light: { dir: 1, amt: 1.25 } });
      drawRopes(c, 0, 0, m.s);
      c.restore();
    }

    // Rushing heat tongues licking upward past them
    for (let i = 0; i < 6; i++) flame(c, 100 + i * 175, 1960, 1.1 + fall * 0.3, t + i * 0.4, i + 7, { glowR: 1.6 });
    embers(c, 1080, 1920, t, { n: 44, col: '#ffdf88' });
    vignette(c, 1080, 1920, 0.42);
    flash(c, u > 0.58 ? (1 - seg(u, 0.58, 0.68)) * 0.55 : 0);
  }, { zoom: lerp(1.0, 1.12, u), x: 540, y: 1150, tilt: 0.03, shake });
}
