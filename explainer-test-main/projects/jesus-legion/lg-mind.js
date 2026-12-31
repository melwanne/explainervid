/** Scene 4 — "An entire army was trapping this man's mind." */
import { shot, bg, prog, drawLegionSky, drawActor, pose, drawChains, drawPossessedAura, LG_LOOKS, lerp, smooth } from './lg-kit.js';

export function draw(c, { t: now, length, W, H }) {
  const { t, u } = prog(now, length);

  shot(c, { t, W, H }, () => {
    bg(c, (w, h) => {
      drawLegionSky(c, w, h, { dawn: 0.12 });
    });

    // Tight dramatic close-up of the possessed man & circling evil spirits
    drawPossessedAura(c, 540, 2320, 2.15, t);
    drawActor(c, 540, 2560, 2.45, pose({
      yaw: 0.1, lean: 0.1, mouth: 'shout', mouthOpen: 0.85, brow: 1.0, eyes: 1.28,
      handL: [-110, -300], handR: [110, -300], wind: 1.7,
    }), LG_LOOKS.man, { t, light: { dir: -1, amt: 0.45, shade: 1.2 } });
    drawChains(c, 540, 1620, 1.65, 0);
  }, { zoom: lerp(1.0, 1.1, smooth(u)), x: 540, y: 1080, shake: 6 });
}
