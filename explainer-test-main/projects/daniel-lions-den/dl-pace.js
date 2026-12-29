/**
 * Scene 3 — High-angle BIRD'S-EYE OVERHEAD camera looking straight DOWN into the circular pit
 * as 3 distinct lion silhouettes circle slowly around the small calm shadow of Daniel!
 */
import { tools, drawPerspectiveEnv, glow, roughShot, mix, clamp } from '../../core/runtime/rough-bible.js';
import { drawLionOverhead } from '../../core/characters/rough-lion.js';

export function draw(c, { t: now, length, W, H }) {
  const t = Math.floor(now * 24 + 0.001) / 24;
  const u = clamp(t / Math.max(length, 0.1));
  const T = tools(c);
  const cx = 540;
  const cy = 960;

  roughShot(c, { t, W, H }, () => {
    drawPerspectiveEnv(c, T, 'bird-eye', { W: 1080, H: 1920, t, rim: '#48cae4', col: '#1f2838' });
    // Soft pool of moonlight directly over Daniel in center
    glow(c, cx, cy, 320, '#7bd3e6', 0.32);

    // 3 lions prowling at distinct angles & radii around the pit perimeter
    for (let i = 0; i < 3; i++) {
      const a = u * 1.15 + (i * Math.PI * 2) / 3 + 0.4;
      const rx = 310 + (i % 2) * 42;
      const ry = 370 + (i % 2) * 44;
      const lx = cx + Math.cos(a) * rx;
      const ly = cy + Math.sin(a) * ry;
      const tang = Math.atan2(Math.cos(a) * ry, -Math.sin(a) * rx);
      drawLionOverhead(c, lx, ly, 0.92 + (i % 2) * 0.12, tang, { t: t + i });
    }

    // Small calm kneeling Daniel seen from directly above (head + turquoise shoulders)
    const sh = new Path2D();
    sh.ellipse(cx, cy, 78, 52, 0.15, 0, Math.PI * 2);
    T.line(sh, 10, '#120e12');
    T.fill(sh, '#48cae4');
    const hd = new Path2D();
    hd.ellipse(cx + 6, cy - 4, 34, 36, 0, 0, Math.PI * 2);
    T.line(hd, 9, '#120e12');
    T.fill(hd, '#181418');
  }, { zoom: mix(1.0, 1.1, u), x: cx, y: cy, tilt: mix(-0.04, 0.04, u) });
}
