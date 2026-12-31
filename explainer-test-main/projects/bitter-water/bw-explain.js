/** Scene 8 — "It wasn't magic—it was God showing how He heals the curse." */
import { shot, bg, prog, drawDesertSky, drawPool, drawActor, pose, drawVerseBanner, holdStaff, glow, ridge, BW_LOOKS, lerp, smooth } from './bw-kit.js';

export function draw(c, { t: now, length, W, H }) {
  const { t, u } = prog(now, length);

  shot(c, { t, W, H }, () => {
    bg(c, (w, h) => {
      drawDesertSky(c, w, h, { mode: 'amber' });
      ridge(c, w, 1220, 52, '#5a3a24', { seed: 6, rim: '#ffd984' });
      const gg = c.createLinearGradient(0, 1260, 0, h); gg.addColorStop(0, '#5a3a24'); gg.addColorStop(1, '#26170e'); c.fillStyle = gg; c.fillRect(0, 1280, w, h);
    });

    glow(c, 540, 1520, 620, '160,240,255', 0.35);
    drawPool(c, 540, 1660, 420, 140, t, 1);

    // Elder & Traveler rejoicing cleanly — completely distinct silhouettes!
    drawActor(c, 220, 1640, 0.98, pose({ yaw: 0.25, mouth: 'smile', handL: [-115, -430], handR: [115, -430] }), BW_LOOKS.elder, { t, light: { dir: 1, amt: 1.0 } });
    drawActor(c, 850, 1650, 0.98, pose({ yaw: -0.25, mouth: 'smile', handL: [-110, -440], handR: [110, -440] }), BW_LOOKS.traveler, { t, light: { dir: -1, amt: 1.0 } });
    drawActor(c, 540, 1580, 1.08, pose({ mouth: 'smile', handR: [118, -290], handL: [-105, -260] }), BW_LOOKS.moses, { t, light: { dir: 1, amt: 1.05 }, holdR: holdStaff({ len: 500 }) });

    drawVerseBanner(c, 'EXODUS 15:25', '“The water became sweet.”', 1);
  }, { zoom: lerp(1.0, 1.07, smooth(u)), x: 540, y: 1120 });
}
