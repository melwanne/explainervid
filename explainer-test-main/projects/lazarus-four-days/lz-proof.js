/** Scene 5 — "Waiting till day four proved it wasn't sleep—it was resurrection." */
import { shot, bg, prog, drawTombSky, drawActor, pose, drawVerseBanner, glow, burstRays, LZ_LOOKS, lerp, smooth } from './lz-kit.js';

export function draw(c, { t: now, length, W, H }) {
  const { t, u } = prog(now, length);

  shot(c, { t, W, H }, () => {
    bg(c, (w, h) => {
      drawTombSky(c, w, h, { dawn: 0.72 });
    });
    // Radiant golden aura building behind Jesus in tight dramatic close-medium
    glow(c, 540, 1060, 680, '255,222,135', 0.58 + smooth(u) * 0.28);
    burstRays(c, 540, 1020, 70, 1280, 18, u * 0.14, 'rgba(255,244,195,0.22)', 0.9, { seed: 3, wide: 0.05 });

    drawActor(c, 540, 2120, 2.05, pose({
      yaw: 0.14, lean: -0.02, mouth: 'smile', brow: 0.2,
      handL: [-110, -270], handR: [120, -340], wind: 1.2,
    }), LZ_LOOKS.jesus, { t, light: { dir: 1, amt: 1.35, shade: 0.35 } });

    drawVerseBanner(c, 'JOHN 11:25', '“I am the resurrection and the life.”', 1, 260);
  }, { zoom: lerp(1.0, 1.09, smooth(u)), x: 540, y: 1080 });
}
