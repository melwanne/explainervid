/**
 * High-hook vertical thumbnail (1080x1920) for Jesus vs. Legion (Mark 5:9).
 * Split dark-spirits/chains vs. blazing golden Jesus + "6,000 VS 1?" + "MARK 5:9" badge.
 */
import { drawLegionSky, drawCaveTomb, drawActor, pose, drawChains, drawPossessedAura, drawHookText, drawVerseBanner, glow, burstRays, embers, LG_LOOKS } from './lg-kit.js';

export function draw(c, { t = 0.4, W = 1080, H = 1920 } = {}) {
  drawLegionSky(c, W, H, { dawn: 0.45 });

  glow(c, 840, 620, 740, '255,218,125', 0.78);
  burstRays(c, 840, 620, 60, 1180, 18, 0.1, 'rgba(255,244,195,0.24)', 1, { seed: 4, wide: 0.05 });

  const gg = c.createLinearGradient(0, 1380, 0, H);
  gg.addColorStop(0, '#3a2420'); gg.addColorStop(1, '#120a0d');
  c.fillStyle = gg; c.fillRect(0, 1380, W, H - 1380);

  drawCaveTomb(c, 310, 1520, 1.0, 0);
  drawPossessedAura(c, 305, 1860, 1.2, t);
  drawActor(c, 305, 1860, 1.22, pose({
    yaw: 0.25, lean: 0.14, crouch: 0.12, mouth: 'shout', mouthOpen: 0.9, brow: 1.0, eyes: 1.25,
    handL: [-120, -310], handR: [120, -310], wind: 1.6,
  }), LG_LOOKS.man, { t, light: { dir: -1, amt: 0.35, shade: 1.2 } });
  drawChains(c, 305, 1530, 0.96, 0.1);

  glow(c, 775, 1340, 460, '255,222,135', 0.56);
  drawActor(c, 775, 1920, 1.48, pose({
    yaw: -0.35, lean: 0.05, mouth: 'open', mouthOpen: 0.45, brow: 0.35,
    handL: [-185, -395], handR: [110, -260], wind: 1.4,
  }), LG_LOOKS.jesus, { t, light: { dir: 1, amt: 1.4, shade: 0.4 } });

  embers(c, W, H, t, { n: 32, col: '#ffcf7a' });

  const vg = c.createLinearGradient(0, 0, 0, 560);
  vg.addColorStop(0, 'rgba(10,6,12,0.82)'); vg.addColorStop(1, 'rgba(10,6,12,0)');
  c.fillStyle = vg; c.fillRect(0, 0, W, 560);

  drawHookText(c, '6,000', 'VS 1?', 1, 250);
  drawVerseBanner(c, 'MARK 5:9', '', 1, 456);
}
