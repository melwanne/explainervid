/** Scene 6 — "Wait—how could dead wood ever clean a poisoned spring?" */
import { shot, bg, prog, drawDesertSky, drawPool, drawActor, pose, lerpPose, drawWood, ridge, BW_LOOKS, seg, lerp, smooth } from './bw-kit.js';

export function draw(c, { t: now, length, W, H }) {
  const { t, u } = prog(now, length);
  const toss = smooth(seg(u, 0.2, 0.88));

  shot(c, { t, W, H }, () => {
    bg(c, (w, h) => {
      drawDesertSky(c, w, h, { mode: 'harsh' });
      ridge(c, w, 1200, 62, '#3d2215', { seed: 7, rim: '#ffa84a' });
      const gg = c.createLinearGradient(0, 1220, 0, h); gg.addColorStop(0, '#59331c'); gg.addColorStop(1, '#20120c'); c.fillStyle = gg; c.fillRect(0, 1240, w, h);
    });

    // Bitter pool right target
    drawPool(c, 740, 1620, 320, 115, t, 0);

    // Moses winding back and hurling the glowing branch overhead
    const pBack = pose({ yaw: 0.55, lean: -0.14, handR: [-60, -490], handL: [95, -310], mouth: 'grim', brow: 0.6 });
    const pThrow = pose({ yaw: 0.55, lean: 0.24, handR: [195, -380], handL: [-125, -260], mouth: 'open', mouthOpen: 0.5, brow: 0.6 });
    const P = lerpPose(pBack, pThrow, toss);
    drawActor(c, 250, 1740, 1.18, P, BW_LOOKS.moses, { t, light: { dir: 1, amt: 1.15 } });

    // Glowing piece of wood arcing boldly across the sky toward the bitter water
    const wx = lerp(310, 740, toss);
    const wy = lerp(1120, 1580, toss) - Math.sin(toss * Math.PI) * 320;
    drawWood(c, wx, wy, 0.95, -0.4 + toss * 2.2, 1.0);
  }, { zoom: lerp(1.0, 1.1, u), x: 540, y: 1120, tilt: -0.025 });
}
