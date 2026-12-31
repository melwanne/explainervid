/** Scene 7 (IMPACT) — "The moment it hit, the bitter water turned crystal sweet." */
import { shot, bg, prog, flash, drawDesertSky, drawPool, drawWood, glow, burstRays, ridge, embers, seg, lerp, smooth } from './bw-kit.js';

export function draw(c, { t: now, length, W, H }) {
  const { t, u } = prog(now, length);
  const sweet = smooth(seg(u, 0.08, 0.72));
  const ringR = lerp(60, 920, smooth(u));

  shot(c, { t, W, H }, () => {
    bg(c, (w, h) => {
      drawDesertSky(c, w, h, { mode: 'amber' });
      ridge(c, w, 1080, 56, '#4d3020', { seed: 3, rim: '#ffd984' });
      const gg = c.createLinearGradient(0, 1120, 0, h); gg.addColorStop(0, '#5e3c24'); gg.addColorStop(1, '#241810'); c.fillStyle = gg; c.fillRect(0, 1140, w, h);
    });

    // Pool transforming right before our eyes from murky green to sparkling turquoise-gold
    drawPool(c, 540, 1460, 460, 195, t, sweet);
    drawWood(c, 540, 1455, 0.78, 0.12, 0.75 * (1 - sweet * 0.3));

    // Exploding shockwave of pure light & sparkling droplets
    glow(c, 540, 1420, 740, '165,242,255', 0.45 + sweet * 0.35);
    burstRays(c, 540, 1420, 70, 1120, 20, u * 0.25, '#e8fbff', 0.55 * (1 - sweet * 0.4), { seed: 4, wide: 0.05 });

    c.save(); c.strokeStyle = `rgba(210,250,255,${0.92 * (1 - u * 0.5)})`; c.lineWidth = lerp(26, 6, u);
    c.beginPath(); c.ellipse(540, 1460, ringR, ringR * 0.42, 0, 0, Math.PI * 2); c.stroke();
    c.restore();

    embers(c, 1080, 1920, t, { n: 34, col: '#b8f4ff' });
    flash(c, u < 0.09 ? (1 - seg(u, 0, 0.09)) * 0.65 : 0, '230,252,255');
  }, { zoom: lerp(1.0, 1.09, smooth(u)), x: 540, y: 1220 });
}
