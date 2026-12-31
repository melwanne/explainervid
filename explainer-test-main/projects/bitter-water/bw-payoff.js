/** Scene 10 — "Bring God your bitter place—He turns every desert spring sweet." */
import { shot, bg, prog, drawDesertSky, drawPool, drawActor, pose, drawCross, glow, ridge, embers, BW_LOOKS, lerp, smooth } from './bw-kit.js';

export function draw(c, { t: now, length, W, H }) {
  const { t, u } = prog(now, length);

  shot(c, { t, W, H }, () => {
    bg(c, (w, h) => {
      drawDesertSky(c, w, h, { mode: 'amber' });
    });
    glow(c, 540, 960, 980, '255,228,155', 0.72);
    ridge(c, 1080, 1260, 52, '#4a2e1e', { seed: 9, rim: '#ffd984' });
    // Subtle radiant cross on distant horizon echoing Scene 9
    drawCross(c, 540, 1260, 0.65, 0.65);

    const gg = c.createLinearGradient(0, 1260, 0, 2020); gg.addColorStop(0, '#5a3a24'); gg.addColorStop(1, '#24160e'); c.fillStyle = gg; c.fillRect(-200, 1280, 1480, 740);
    // Sparkling sweet oasis in foreground
    drawPool(c, 540, 1680, 440, 145, t, 1);

    // Distinct trio standing in peace & triumph
    drawActor(c, 220, 1600, 0.98, pose({ yaw: 0.25, mouth: 'smile', handR: [110, -290], handL: [-105, -260] }), BW_LOOKS.elder, { t, light: { dir: 1, amt: 1.0, shade: 0.35 } });
    drawActor(c, 860, 1610, 0.98, pose({ yaw: -0.25, mouth: 'smile', handR: [105, -260], handL: [-110, -290] }), BW_LOOKS.traveler, { t, light: { dir: -1, amt: 1.0, shade: 0.35 } });
    drawActor(c, 540, 1540, 1.15, pose({ mouth: 'smile', handL: [-125, -390], handR: [125, -390], wind: 1.0 }), BW_LOOKS.moses, { t, light: { dir: 1, amt: 1.15, shade: 0.2 } });

    embers(c, 1080, 1920, t, { n: 28, col: '#fff2be' });
  }, { zoom: lerp(1.0, 1.07, smooth(u)), x: 540, y: 1080 });
}
