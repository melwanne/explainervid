/** Scene 6 (IMPACT) — "Jesus cried out: Lazarus, come out!" */
import { shot, bg, prog, flash, drawTombSky, drawTomb, drawActor, pose, glow, burstRays, embers, LZ_LOOKS, seg, lerp, smooth } from './lz-kit.js';

export function draw(c, { t: now, length, W, H }) {
  const { t, u } = prog(now, length);
  const open = smooth(seg(u, 0.12, 0.85));
  const waveR = lerp(80, 1520, smooth(u));

  shot(c, { t, W, H }, () => {
    bg(c, (w, h) => {
      drawTombSky(c, w, h, { dawn: 0.65 });
    });
    const gg = c.createLinearGradient(0, 1440, 0, 2020);
    gg.addColorStop(0, '#5a3e2b'); gg.addColorStop(1, '#1a110d');
    c.fillStyle = gg; c.fillRect(-360, 1440, 1800, 680);

    // Tomb stone rolls aside as golden light explodes outward!
    drawTomb(c, 580, 1560, 1.32, open, 0.4 + open * 0.9);
    glow(c, 580, 1280, 740, '255,232,155', 0.72);
    burstRays(c, 580, 1280, 70, 1380, 22, u * 0.22, '#fff5d0', 0.5, { seed: 6, wide: 0.05 });

    // Expanding golden command ring
    c.save(); c.strokeStyle = `rgba(255,244,195,${0.9 * (1 - u * 0.55)})`; c.lineWidth = lerp(26, 6, u);
    c.beginPath(); c.arc(340, 1280, waveR, 0, Math.PI * 2); c.stroke();
    c.restore();

    // Jesus standing tall foreground-left calling straight into the tomb
    drawActor(c, 225, 1920, 1.52, pose({
      yaw: 0.45, lean: 0.06, mouth: 'shout', mouthOpen: 0.75, brow: 0.5,
      handR: [200, -405], handL: [-110, -260], wind: 1.6,
    }), LZ_LOOKS.jesus, { t, light: { dir: 1, amt: 1.4, shade: 0.25 } });

    embers(c, 1080, 1920, t, { n: 38, col: '#ffe8a8' });
    flash(c, u < 0.09 ? (1 - seg(u, 0, 0.09)) * 0.68 : 0, '255,246,214');
  }, { zoom: lerp(1.0, 1.09, smooth(u)), x: 540, y: 1120, shake: u < 0.3 ? 14 * (1 - u / 0.3) : 0 });
}
