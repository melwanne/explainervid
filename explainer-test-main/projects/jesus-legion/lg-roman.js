/** Scene 3 — "In Rome, one legion meant six thousand soldiers." */
import { shot, bg, prog, drawLegionSky, drawVerseBanner, drawActor, pose, LG_LOOKS, lerp, smooth } from './lg-kit.js';

export function draw(c, { t: now, length, W, H }) {
  const { t, u } = prog(now, length);
  const count = Math.round(lerp(500, 6000, smooth(u)));

  shot(c, { t, W, H }, () => {
    bg(c, (w, h) => {
      drawLegionSky(c, w, h, { dawn: 0.2 });
    });

    // Sweeping silhouettes of spear-tips across background representing a Roman legion
    c.save();
    c.strokeStyle = 'rgba(220,175,110,0.22)'; c.lineWidth = 4;
    for (let i = 0; i < 24; i++) {
      const sx = 60 + i * 42, sy = 760 + (i % 3) * 28;
      c.beginPath(); c.moveTo(sx, 1280); c.lineTo(sx, sy); c.stroke();
      c.fillStyle = 'rgba(255,195,95,0.28)';
      c.beginPath(); c.moveTo(sx, sy - 26); c.lineTo(sx - 8, sy); c.lineTo(sx + 8, sy); c.closePath(); c.fill();
    }
    c.restore();

    // Big crisp counter card
    c.save();
    c.fillStyle = 'rgba(18,12,18,0.88)';
    c.strokeStyle = '#ffd478';
    c.lineWidth = 7;
    c.beginPath(); c.roundRect(140, 640, 800, 290, 28); c.fill(); c.stroke();
    c.textAlign = 'center';
    c.fillStyle = '#ffd478'; c.font = '700 42px Georgia, serif';
    c.fillText('1 ROMAN LEGION ≈', 540, 730);
    c.fillStyle = '#fff9ea'; c.font = '900 132px Georgia, serif';
    c.fillText(count.toLocaleString(), 540, 868);
    c.fillStyle = '#e89d54'; c.font = '700 32px Georgia, serif';
    c.fillText('ARMED SOLDIERS', 540, 910);
    c.restore();

    // Witness explaining solemnly below
    drawActor(c, 540, 1880, 1.44, pose({ yaw: 0.15, mouth: 'grim', brow: -0.5, handL: [-125, -310], handR: [125, -310] }), LG_LOOKS.witness, { t, light: { dir: 1, amt: 0.95 } });
    drawVerseBanner(c, 'ROMAN HISTORY', '', 1, 260);
  }, { zoom: lerp(1.0, 1.07, smooth(u)), x: 540, y: 1080 });
}
