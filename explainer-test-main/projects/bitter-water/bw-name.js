/** Scene 4 — "They called that place Marah—which literally means bitter." */
import { shot, bg, prog, drawDesertSky, drawPool, drawVerseBanner, BW_LOOKS, drawActor, pose, lerp, smooth } from './bw-kit.js';

export function draw(c, { t: now, length, W, H }) {
  const { t, u } = prog(now, length);

  shot(c, { t, W, H }, () => {
    bg(c, (w, h) => {
      drawDesertSky(c, w, h, { mode: 'night' });
      const gg = c.createLinearGradient(0, 760, 0, h); gg.addColorStop(0, '#36271d'); gg.addColorStop(1, '#120d0a'); c.fillStyle = gg; c.fillRect(0, 780, w, h);
    });

    // High-angle close shot of the murky bitter spring
    drawPool(c, 540, 1280, 440, 210, t, 0);

    // Subtle worried Moses silhouette peering down from upper edge
    drawActor(c, 220, 1180, 0.72, pose({ yaw: 0.45, lean: 0.14, brow: -0.7, mouth: 'grim' }), BW_LOOKS.moses, { t, light: { dir: 1, amt: 0.7 } });

    // Big crisp meaning callout card in center-upper frame
    c.save(); c.textAlign = 'center';
    c.fillStyle = '#fff5df'; c.font = '700 96px Georgia, serif';
    c.shadowColor = 'rgba(0,0,0,0.9)'; c.shadowBlur = 22;
    c.fillText('MARAH', 540, 660);
    c.fillStyle = '#d4c36a'; c.font = 'italic 46px Georgia, serif';
    c.fillText('Hebrew: “bitter”', 540, 730);
    c.restore();

    drawVerseBanner(c, 'EXODUS 15:23', '', 1);
  }, { zoom: lerp(1.0, 1.07, smooth(u)), x: 540, y: 1080 });
}
