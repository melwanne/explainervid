/** Scene 2 — "It's right there in Exodus fifteen, three days after the Red Sea." */
import { shot, bg, prog, drawDesertSky, drawActor, walkPose, drawVerseBanner, holdStaff, ridge, glow, BW_LOOKS, lerp, smooth } from './bw-kit.js';

export function draw(c, { t: now, length, W, H }) {
  const { t, u } = prog(now, length);

  shot(c, { t, W, H }, () => {
    bg(c, (w, h) => {
      drawDesertSky(c, w, h, { mode: 'amber' });
      // Distant shimmering blue band of the Red Sea behind them
      c.fillStyle = '#24668a'; c.fillRect(0, 1020, w, 140);
      glow(c, 900, 960, 480, '255,220,145', 0.42);
      ridge(c, w, 1140, 58, '#8a522a', { seed: 2, rim: '#ffd27a' });
      ridge(c, w, 1340, 62, '#5e341c', { seed: 6, rim: '#e8a256' });
      const gg = c.createLinearGradient(0, 1360, 0, h); gg.addColorStop(0, '#5e341c'); gg.addColorStop(1, '#26140c'); c.fillStyle = gg; c.fillRect(0, 1380, w, h);
    });

    // Walking trio across the dunes — clearly 3 different people!
    const adv = lerp(-60, 90, smooth(u));
    drawActor(c, 220 + adv, 1620, 0.92, walkPose(t, { speed: 1.5, yaw: 0.5, face: 'grim' }), BW_LOOKS.elder, { t, light: { dir: 1, amt: 0.9 } });
    drawActor(c, 770 + adv, 1660, 0.92, walkPose(t + 0.4, { speed: 1.5, yaw: 0.5, face: 'open' }), BW_LOOKS.traveler, { t, light: { dir: 1, amt: 0.9 } });
    drawActor(c, 490 + adv, 1780, 1.12, walkPose(t + 0.2, { speed: 1.5, yaw: 0.45, face: 'grim' }), BW_LOOKS.moses, { t, light: { dir: 1, amt: 1.0 }, holdR: holdStaff({ len: 520 }) });

    drawVerseBanner(c, 'EXODUS 15:22', '“Three days in the wilderness without water.”', 1);
  }, { zoom: lerp(1.0, 1.08, u), x: 540, y: 1120 });
}
