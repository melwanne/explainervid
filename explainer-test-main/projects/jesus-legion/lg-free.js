/** Scene 7 — "The man sat clothed, peaceful, and completely free." */
import { shot, bg, prog, drawLegionSky, drawCaveTomb, drawActor, pose, drawChains, glow, embers, LG_LOOKS, lerp, smooth } from './lg-kit.js';

export function draw(c, { t: now, length, W, H }) {
  const { t, u } = prog(now, length);

  shot(c, { t, W, H }, () => {
    bg(c, (w, h) => {
      drawLegionSky(c, w, h, { dawn: 0.85 });
      const gg = c.createLinearGradient(0, 1360, 0, h); gg.addColorStop(0, '#5a3e2b'); gg.addColorStop(1, '#1d120c'); c.fillStyle = gg; c.fillRect(0, 1380, w, h);
    });

    // Empty cave tomb now sunlit in the background
    drawCaveTomb(c, 540, 1480, 1.08, 0.7);
    glow(c, 540, 1280, 560, '255,228,150', 0.42);

    // Broken chains resting harmlessly on the ground
    drawChains(c, 540, 1820, 0.85, 0.85);

    // Restored man smiling peacefully beside amazed witness
    drawActor(c, 420, 1780, 1.16, pose({ yaw: 0.15, mouth: 'smile', handL: [-105, -260], handR: [105, -260] }), LG_LOOKS.manFree, { t, light: { dir: 1, amt: 1.05, shade: 0.3 } });
    drawActor(c, 780, 1800, 1.06, pose({ yaw: -0.35, mouth: 'open', mouthOpen: 0.5, brow: -0.4, handL: [-115, -310], handR: [105, -260] }), LG_LOOKS.witness, { t, light: { dir: -1, amt: 0.95, shade: 0.3 } });

    embers(c, 1080, 1920, t, { n: 24, col: '#fff2be' });
  }, { zoom: lerp(1.0, 1.07, u), x: 540, y: 1120 });
}
