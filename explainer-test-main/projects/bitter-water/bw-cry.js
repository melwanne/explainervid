/** Scene 5 — "Moses cried out, and the Lord showed him a piece of wood." */
import { shot, bg, prog, drawDesertSky, drawActor, pose, drawWood, glow, burstRays, ridge, BW_LOOKS, lerp, smooth } from './bw-kit.js';

export function draw(c, { t: now, length, W, H }) {
  const { t, u } = prog(now, length);
  const shine = smooth(u);

  shot(c, { t, W, H }, () => {
    bg(c, (w, h) => {
      drawDesertSky(c, w, h, { mode: 'night' });
      ridge(c, w, 1340, 60, '#1e161a', { seed: 4, rim: '#ffb76a' });
    });

    // Heavenly beam illuminating Moses & the glowing piece of wood at his side
    const bgd = c.createLinearGradient(540, 0, 540, 1780);
    bgd.addColorStop(0, `rgba(255,235,165,${0.32 + shine * 0.25})`);
    bgd.addColorStop(0.7, 'rgba(255,190,85,0.12)');
    bgd.addColorStop(1, 'rgba(255,170,60,0)');
    c.fillStyle = bgd;
    c.beginPath(); c.moveTo(410, -100); c.lineTo(670, -100); c.lineTo(960, 1980); c.lineTo(120, 1980); c.closePath(); c.fill();
    burstRays(c, 540, 180, 60, 1280, 16, u * 0.1, 'rgba(255,235,180,0.18)', 0.8, { seed: 5, wide: 0.06 });

    // Moses kneeling/standing with arms lifted in prayer
    drawActor(c, 420, 1860, 1.44, pose({ yaw: 0.22, tilt: -0.1, mouth: 'open', mouthOpen: 0.4, brow: 0.3, handL: [-110, -450], handR: [120, -460], wind: 1.1 }), BW_LOOKS.moses, { t, light: { dir: 1, amt: 1.25 } });

    // Glowing piece of wood revealed right beside him
    glow(c, 770, 1460, 290, '255,220,120', 0.65);
    drawWood(c, 770, 1460, 1.05, -0.25, 0.8 + shine * 0.4);
  }, { zoom: lerp(1.0, 1.09, smooth(u)), x: 540, y: 1120 });
}
