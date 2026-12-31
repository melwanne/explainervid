/** Scene 1 HOOK — "A whole nation was dying of thirst—and God pointed at a tree." */
import { shot, bg, prog, drawDesertSky, drawActor, pose, drawWood, drawVerseBanner, glow, ridge, embers, BW_LOOKS, lerp, smooth } from './bw-kit.js';

export function draw(c, { t: now, length, W, H }) {
  const { t, u } = prog(now, length);

  shot(c, { t, W, H }, () => {
    bg(c, (w, h) => {
      drawDesertSky(c, w, h, { mode: 'harsh' });
      const sunY = 440;
      glow(c, 540, sunY, 680, '255,195,90', 0.65);
      c.fillStyle = '#fff0b8'; c.beginPath(); c.arc(540, sunY, 130, 0, Math.PI * 2); c.fill();
      ridge(c, w, 1280, 65, '#3b2116', { seed: 3, rim: '#ffb15a' });
      const gg = c.createLinearGradient(0, 1300, 0, h); gg.addColorStop(0, '#5c331c'); gg.addColorStop(1, '#24130d'); c.fillStyle = gg; c.fillRect(0, 1320, w, h);
    });

    // Glowing tree silhouette on the right ridge that God points to
    const tx = 790, ty = 1320;
    glow(c, tx, ty - 220, 420, '255,215,115', 0.55 + Math.sin(t * 4) * 0.1);
    c.fillStyle = '#4f3018'; c.strokeStyle = '#120e12'; c.lineWidth = 8;
    c.fillRect(tx - 24, ty - 260, 48, 270); c.strokeRect(tx - 24, ty - 260, 48, 270);
    c.fillStyle = '#5c4d24';
    c.beginPath(); c.ellipse(tx, ty - 290, 145, 95, 0, 0, Math.PI * 2); c.fill(); c.stroke();
    drawWood(c, tx - 50, ty - 170, 0.72, -0.35, 0.9);

    // Distressed thirsty traveler foreground-left reaching toward Moses / water
    drawActor(c, 220, 1780, 1.12, pose({ yaw: 0.45, lean: 0.1, mouth: 'open', mouthOpen: 0.7, brow: -1.0, handR: [140, -340], handL: [-110, -250] }), BW_LOOKS.traveler, { t, light: { dir: 1, amt: 1.1 } });
    // Moses looking intently toward the glowing tree
    drawActor(c, 480, 1720, 1.08, pose({ yaw: 0.45, mouth: 'grim', brow: 0.4, handR: [175, -360], handL: [-105, -260], wind: 1.2 }), BW_LOOKS.moses, { t, light: { dir: 1, amt: 1.2 } });

    drawVerseBanner(c, 'EXODUS 15:22–25', '', 1);
    embers(c, 1080, 1920, t, { n: 22, col: '#ffd984' });
  }, { zoom: lerp(1.0, 1.09, smooth(u)), x: 540, y: 1080 });
}
