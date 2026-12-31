/**
 * High-hook vertical thumbnail (1080x1920) for Lazarus — Four Days Late? (John 11).
 * Matches Frame-1 scroll-stop spec: "4 DAYS LATE?" + "JOHN 11:39" + split dark-tomb / golden-dawn contrast.
 */
import { drawTombSky, drawTomb, drawActor, pose, drawHookText, drawVerseBanner, glow, burstRays, embers, LZ_LOOKS } from './lz-kit.js';

export function draw(c, { t = 0.4, W = 1080, H = 1920 } = {}) {
  drawTombSky(c, W, H, { dawn: 0.55 });

  // Radiant golden dawn rays sweeping from top-right
  glow(c, 840, 620, 740, '255,218,125', 0.78);
  burstRays(c, 840, 620, 60, 1180, 18, 0.1, 'rgba(255,244,195,0.24)', 1, { seed: 4, wide: 0.05 });

  // Ground
  const gg = c.createLinearGradient(0, 1380, 0, H);
  gg.addColorStop(0, '#4f3524'); gg.addColorStop(1, '#140b08');
  c.fillStyle = gg; c.fillRect(0, 1380, W, H - 1380);

  // Dark sealed tomb left
  drawTomb(c, 340, 1520, 1.08, 0.12, 0.35);

  // Huge Jesus on right commanding the tomb
  glow(c, 740, 1340, 460, '255,222,135', 0.52);
  drawActor(c, 745, 1920, 1.56, pose({
    yaw: -0.35, lean: 0.05, mouth: 'open', mouthOpen: 0.45, brow: 0.35,
    handL: [-185, -395], handR: [110, -260], wind: 1.4,
  }), LZ_LOOKS.jesus, { t, light: { dir: 1, amt: 1.4, shade: 0.45 } });

  embers(c, W, H, t, { n: 32, col: '#ffe8a8' });

  // Subtle top scrim so hook text pops at tiny phone-feed size
  const vg = c.createLinearGradient(0, 0, 0, 560);
  vg.addColorStop(0, 'rgba(10,6,12,0.82)'); vg.addColorStop(1, 'rgba(10,6,12,0)');
  c.fillStyle = vg; c.fillRect(0, 0, W, 560);

  drawHookText(c, '4 DAYS', 'LATE?', 1, 250);
  drawVerseBanner(c, 'JOHN 11:39', '', 1, 456);
}
