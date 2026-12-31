/** Scene 4 — "In that culture, people believed hope ended after day three." */
import { shot, bg, prog, drawTombSky, drawVerseBanner, drawActor, pose, LZ_LOOKS, INK, lerp, smooth } from './lz-kit.js';

export function draw(c, { t: now, length, W, H }) {
  const { t, u } = prog(now, length);

  shot(c, { t, W, H }, () => {
    bg(c, (w, h) => {
      drawTombSky(c, w, h, { dawn: 0.2 });
    });

    // Clean visual timeline: DAY 1  DAY 2  DAY 3  |  DAY 4 (highlighted gold!)
    const days = ['DAY 1', 'DAY 2', 'DAY 3', 'DAY 4'];
    days.forEach((label, i) => {
      const bx = 175 + i * 244, by = 820;
      const isFour = i === 3;
      c.save();
      c.fillStyle = isFour ? 'rgba(255,198,85,0.28)' : 'rgba(255,255,255,0.08)';
      c.strokeStyle = isFour ? '#ffd478' : 'rgba(200,200,210,0.45)';
      c.lineWidth = isFour ? 8 : 5;
      c.beginPath(); c.roundRect(bx - 96, by - 96, 192, 192, 24); c.fill(); c.stroke();
      c.textAlign = 'center';
      c.fillStyle = isFour ? '#ffe49e' : '#b8beca';
      c.font = '800 38px Georgia, serif';
      c.fillText(label, bx, by - 6);
      c.font = '600 26px Georgia, serif';
      c.fillStyle = isFour ? '#fff7dc' : '#8a92a2';
      c.fillText(isFour ? 'NO HOPE' : 'WAIT', bx, by + 44);
      c.restore();
    });

    // Elder explaining solemnly below the timeline
    drawActor(c, 540, 1860, 1.48, pose({ yaw: 0.15, mouth: 'grim', brow: -0.6, handL: [-130, -320], handR: [130, -320] }), LZ_LOOKS.elder, { t, light: { dir: 1, amt: 0.95 } });
    drawVerseBanner(c, 'FIRST-CENTURY BELIEF', '“By day four, decay had begun.”', 1, 260);
    void INK;
  }, { zoom: lerp(1.0, 1.07, smooth(u)), x: 540, y: 1080 });
}
