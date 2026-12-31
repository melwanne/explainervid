/** Scene 3 — "By day four, the stone was sealed and hope was gone." */
import { shot, bg, prog, drawTombSky, drawTomb, drawActor, pose, ridge, LZ_LOOKS, lerp, smooth } from './lz-kit.js';

export function draw(c, { t: now, length, W, H }) {
  const { t, u } = prog(now, length);

  shot(c, { t, W, H }, () => {
    bg(c, (w, h) => {
      drawTombSky(c, w, h, { dawn: 0.3 });
      ridge(c, w, 1180, 52, '#221c22', { seed: 6, rim: '#c4864c' });
      const gg = c.createLinearGradient(0, 1340, 0, h); gg.addColorStop(0, '#362922'); gg.addColorStop(1, '#120d0c'); c.fillStyle = gg; c.fillRect(0, 1360, w, h);
    });

    // Huge sealed stone tomb centered-low
    drawTomb(c, 540, 1520, 1.38, 0, 0);

    // Elder mourning on the left, Disciple bowed on the right
    drawActor(c, 195, 1780, 1.08, pose({ yaw: 0.38, lean: 0.08, mouth: 'grim', brow: -1.0, handL: [-110, -250], handR: [110, -280] }), LZ_LOOKS.elder, { t, light: { dir: 1, amt: 0.85 } });
    drawActor(c, 885, 1790, 1.02, pose({ yaw: -0.38, lean: 0.12, mouth: 'grim', brow: -0.9, handL: [-110, -280], handR: [105, -250] }), LZ_LOOKS.disciple, { t, light: { dir: -1, amt: 0.85 } });
  }, { zoom: lerp(1.0, 1.09, smooth(u)), x: 540, y: 1120, tilt: -0.02 });
}
