/** Scene 2 — "When Jesus asked his name, the hillside trembled." */
import { shot, bg, prog, drawLegionSky, drawCaveTomb, drawActor, pose, drawChains, drawPossessedAura, drawVerseBanner, LG_LOOKS, lerp, smooth } from './lg-kit.js';

export function draw(c, { t: now, length, W, H }) {
  const { t, u } = prog(now, length);

  shot(c, { t, W, H }, () => {
    bg(c, (w, h) => {
      drawLegionSky(c, w, h, { dawn: 0.25 });
      const gg = c.createLinearGradient(0, 1340, 0, h); gg.addColorStop(0, '#332022'); gg.addColorStop(1, '#100a0e'); c.fillStyle = gg; c.fillRect(0, 1360, w, h);
    });

    drawCaveTomb(c, 540, 1520, 1.32, 0);
    drawPossessedAura(c, 540, 1860, 1.38, t);
    drawActor(c, 540, 1860, 1.38, pose({
      yaw: 0.12, lean: 0.16, crouch: 0.15, mouth: 'shout', mouthOpen: 0.9, brow: 1.0, eyes: 1.28,
      handL: [-130, -320], handR: [130, -320], wind: 1.8,
    }), LG_LOOKS.man, { t, light: { dir: -1, amt: 0.4, shade: 1.2 } });
    drawChains(c, 540, 1500, 1.05, 0);

    drawVerseBanner(c, 'MARK 5:9', '“My name is Legion, for we are many.”', 1, 260);
  }, { zoom: lerp(1.0, 1.1, smooth(u)), x: 540, y: 1120, tilt: -0.02, shake: 5 });
}
