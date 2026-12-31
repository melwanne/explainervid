/** Scene 9 — "Centuries later, another piece of wood stood on a hill—the cross." */
import { shot, bg, prog, drawDesertSky, drawCross, drawVerseBanner, glow, ridge, embers, lerp, smooth } from './bw-kit.js';

export function draw(c, { t: now, length, W, H }) {
  const { t, u } = prog(now, length);

  shot(c, { t, W, H }, () => {
    bg(c, (w, h) => {
      drawDesertSky(c, w, h, { mode: 'amber' });
    });
    const sunY = lerp(1140, 960, smooth(u));
    glow(c, 540, sunY, 1080, '255,220,145', 0.8);
    ridge(c, 1080, 1340, 62, '#2a1a16', { seed: 2, rim: '#ffd478' });
    // Central hill rising under the Cross
    c.fillStyle = '#1f1312'; c.strokeStyle = '#120e12'; c.lineWidth = 8;
    c.beginPath(); c.moveTo(-100, 2000); c.quadraticCurveTo(540, 1220, 1180, 2000); c.closePath();
    c.fill(); c.stroke();

    drawCross(c, 540, 1490, 1.65, 0.8 + smooth(u) * 0.35);
    drawVerseBanner(c, 'GALATIANS 3:13', 'The curse turned to blessing.', 1);
    embers(c, 1080, 1920, t, { n: 26, col: '#fff2be' });
  }, { zoom: lerp(1.0, 1.1, smooth(u)), x: 540, y: 1080 });
}
