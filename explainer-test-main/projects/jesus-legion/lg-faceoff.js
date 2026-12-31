/** Scene 5 — "Jesus walked straight toward the tombs—completely calm." */
import { shot, bg, prog, drawLegionSky, drawCaveTomb, drawActor, walkPose, pose, drawPossessedAura, glow, burstRays, LG_LOOKS, lerp, smooth } from './lg-kit.js';

export function draw(c, { t: now, length, W, H }) {
  const { t, u } = prog(now, length);

  shot(c, { t, W, H }, () => {
    bg(c, (w, h) => {
      drawLegionSky(c, w, h, { dawn: 0.55 });
      const gg = c.createLinearGradient(0, 1360, 0, h); gg.addColorStop(0, '#3a2622'); gg.addColorStop(1, '#120a0d'); c.fillStyle = gg; c.fillRect(0, 1380, w, h);
    });

    // Dark side (left): cave tomb + dark possessed man with swirling spirits
    drawCaveTomb(c, 210, 1520, 0.92, 0);
    drawPossessedAura(c, 235, 1780, 0.85, t);
    drawActor(c, 235, 1780, 0.96, pose({ yaw: 0.55, lean: 0.14, crouch: 0.12, mouth: 'shout', brow: 1.0 }), LG_LOOKS.man, { t, light: { dir: 1, amt: 0.45, shade: 1.1 } });

    // Light side (right): radiant calm Jesus walking straight toward him
    const jx = lerp(890, 720, smooth(u));
    glow(c, jx, 1380, 520, '255,222,135', 0.62);
    burstRays(c, jx, 1280, 50, 880, 16, u * 0.12, 'rgba(255,244,195,0.2)', 0.9, { seed: 2, wide: 0.05 });
    const step = walkPose(t, { speed: 1.25, stride: 30, lift: 18, yaw: -0.45, face: 'grim' });
    drawActor(c, jx, 1820, 1.28, { ...step, handL: [-120, -280], handR: [105, -260], wind: 1.2 }, LG_LOOKS.jesus, { t, light: { dir: -1, amt: 1.35, shade: 0.25 } });
  }, { zoom: lerp(1.0, 1.08, u), x: 540, y: 1120 });
}
