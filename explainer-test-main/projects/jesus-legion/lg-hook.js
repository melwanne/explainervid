/** Scene 1 HOOK — "A man called Legion broke every chain."
 *  Mandatory Frame-1 Scroll-Stop: baked-in "6,000 VS 1?" + "MARK 5:9" in zoom-safe zone,
 *  instant punch-zoom (1.0 -> 1.12 in 0.3s), split dark-tomb/evil-spirits vs. golden Jesus light. */
import { shot, bg, prog, drawLegionSky, drawCaveTomb, drawActor, pose, drawChains, drawPossessedAura, drawHookText, drawVerseBanner, glow, burstRays, embers, LG_LOOKS, seg, lerp, smooth } from './lg-kit.js';

export function draw(c, { t: now, length, W, H }) {
  const { t, u } = prog(now, length);
  const punch = smooth(seg(t, 0, 0.3));

  shot(c, { t, W, H }, () => {
    bg(c, (w, h) => {
      drawLegionSky(c, w, h, { dawn: 0.45 });
    });
    glow(c, 850, 620, 720, '255,216,120', 0.68);
    burstRays(c, 850, 620, 60, 1180, 18, u * 0.14, 'rgba(255,240,185,0.22)', 1, { seed: 4, wide: 0.05 });

    const gg = c.createLinearGradient(0, 1380, 0, 2020);
    gg.addColorStop(0, '#3a2420'); gg.addColorStop(1, '#120a0d');
    c.fillStyle = gg; c.fillRect(-360, 1380, 1800, 720);

    // Dark rocky cave tomb on the left
    drawCaveTomb(c, 320, 1520, 1.0, 0);

    // Possessed man surrounded by evil spirits & straining chains (left)
    drawPossessedAura(c, 320, 1820, 1.05, t);
    drawActor(c, 320, 1820, 1.16, pose({
      yaw: 0.25, lean: 0.14, crouch: 0.12, mouth: 'shout', mouthOpen: 0.85, brow: 1.0, eyes: 1.25,
      handL: [-115, -310], handR: [115, -310], wind: 1.6,
    }), LG_LOOKS.man, { t, light: { dir: -1, amt: 0.35, shade: 1.2 } });
    drawChains(c, 320, 1520, 0.9, 0.08 * Math.sin(t * 14));

    // Radiant Jesus stepping in from the golden right
    glow(c, 775, 1360, 420, '255,222,135', 0.48);
    drawActor(c, 775, 1840, 1.32, pose({
      yaw: -0.35, lean: 0.04, mouth: 'grim', brow: 0.4,
      handL: [-155, -350], handR: [110, -270], wind: 1.4,
    }), LG_LOOKS.jesus, { t, light: { dir: 1, amt: 1.35, shade: 0.4 } });

    embers(c, 1080, 1920, t, { n: 26, col: '#ffcf7a' });
    drawHookText(c, '6,000', 'VS 1?', 1, 400);
    drawVerseBanner(c, 'MARK 5:9', '', 1, 598);
  }, { zoom: lerp(1.0, 1.12, punch) + u * 0.03, x: 540, y: 1080 });
}
