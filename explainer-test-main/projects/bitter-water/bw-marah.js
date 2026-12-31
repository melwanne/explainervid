/** Scene 3 — "They found desert water so bitter nobody could drink a drop." */
import { shot, bg, prog, drawDesertSky, drawPool, drawActor, pose, ridge, BW_LOOKS, lerp, smooth } from './bw-kit.js';

export function draw(c, { t: now, length, W, H }) {
  const { t, u } = prog(now, length);

  shot(c, { t, W, H }, () => {
    bg(c, (w, h) => {
      drawDesertSky(c, w, h, { mode: 'harsh' });
      ridge(c, w, 1080, 60, '#47281a', { seed: 5, rim: '#d98a42' });
      const gg = c.createLinearGradient(0, 1120, 0, h); gg.addColorStop(0, '#59341d'); gg.addColorStop(1, '#20120c'); c.fillStyle = gg; c.fillRect(0, 1140, w, h);
    });

    // Murky bitter green-brown spring in the center-bottom
    drawPool(c, 540, 1580, 390, 130, t, 0);

    // Traveler recoiling from the bitter taste; elder shaking head in dismay
    drawActor(c, 260, 1560, 1.02, pose({ yaw: 0.4, lean: -0.1, mouth: 'shout', brow: -1.0, handR: [120, -340], handL: [-130, -310] }), BW_LOOKS.traveler, { t, light: { dir: 1, amt: 0.9 } });
    drawActor(c, 810, 1580, 1.02, pose({ yaw: -0.4, lean: 0.06, mouth: 'grim', brow: -0.8, handL: [-120, -320], handR: [100, -260] }), BW_LOOKS.elder, { t, light: { dir: -1, amt: 0.9 } });
  }, { zoom: lerp(1.0, 1.08, smooth(u)), x: 540, y: 1200 });
}
