/** Scene 2 — "John eleven says He stayed two extra days after hearing." */
import { shot, bg, prog, drawTombSky, drawActor, pose, drawVerseBanner, glow, ridge, LZ_LOOKS, lerp, smooth } from './lz-kit.js';

export function draw(c, { t: now, length, W, H }) {
  const { t, u } = prog(now, length);

  shot(c, { t, W, H }, () => {
    bg(c, (w, h) => {
      drawTombSky(c, w, h, { dawn: 0.85 });
      ridge(c, w, 1280, 56, '#4f3524', { seed: 2, rim: '#ffd478' });
      const gg = c.createLinearGradient(0, 1320, 0, h); gg.addColorStop(0, '#5a3c28'); gg.addColorStop(1, '#241710'); c.fillStyle = gg; c.fillRect(0, 1340, w, h);
    });

    // Sun shifting across sky to show "two extra days" passing
    const sx = lerp(260, 820, smooth(u));
    glow(c, sx, 680, 540, '255,222,140', 0.72);
    c.fillStyle = '#fff5cc'; c.beginPath(); c.arc(sx, 680, 110, 0, Math.PI * 2); c.fill();

    // Young disciple gesturing anxiously toward the horizon; Jesus calm & unhurried
    drawActor(c, 280, 1740, 1.02, pose({ yaw: 0.45, lean: 0.08, mouth: 'open', mouthOpen: 0.5, brow: -0.8, handR: [155, -340], handL: [-110, -250] }), LZ_LOOKS.disciple, { t, light: { dir: 1, amt: 1.0 } });
    drawActor(c, 690, 1780, 1.24, pose({ yaw: -0.25, mouth: 'smile', brow: 0, handL: [-105, -270], handR: [105, -270], wind: 0.8 }), LZ_LOOKS.jesus, { t, light: { dir: -1, amt: 1.15, shade: 0.35 } });

    drawVerseBanner(c, 'JOHN 11:6', '“He stayed where he was two more days.”', 1, 260);
  }, { zoom: lerp(1.0, 1.08, u), x: 540, y: 1120 });
}
