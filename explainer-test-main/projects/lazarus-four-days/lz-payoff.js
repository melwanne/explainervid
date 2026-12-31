/** Scene 8 — "When your prayer feels late, Jesus still brings dead things alive." */
import { shot, bg, prog, drawTombSky, drawActor, pose, drawLinens, glow, burstRays, ridge, embers, LZ_LOOKS, lerp, smooth } from './lz-kit.js';

export function draw(c, { t: now, length, W, H }) {
  const { t, u } = prog(now, length);

  shot(c, { t, W, H }, () => {
    bg(c, (w, h) => {
      drawTombSky(c, w, h, { dawn: 1.0 });
    });
    const sunY = lerp(1100, 920, smooth(u));
    glow(c, 540, sunY, 1120, '255,222,145', 0.85);
    burstRays(c, 540, sunY, 100, 1650, 26, u * 0.14, 'rgba(255,245,205,0.24)', 1, { seed: 4, wide: 0.05 });
    c.beginPath(); c.arc(540, sunY, 145, 0, Math.PI * 2); c.fillStyle = '#fff8dc'; c.fill(); c.lineWidth = 5; c.strokeStyle = '#120e12'; c.stroke();
    ridge(c, 1080, 1360, 48, '#3b261c', { seed: 8, rim: '#ffd984' });

    const gg = c.createLinearGradient(0, 1360, 0, 2020);
    gg.addColorStop(0, '#5a3c28'); gg.addColorStop(1, '#24160e');
    c.fillStyle = gg; c.fillRect(-200, 1360, 1480, 740);

    // Jesus triumphant in center; Lazarus alive & smiling beside Him
    drawActor(c, 420, 1880, 1.42, pose({ yaw: 0.12, mouth: 'smile', handL: [-125, -360], handR: [125, -360], wind: 1.0 }), LZ_LOOKS.jesus, { t, light: { dir: 1, amt: 1.2, shade: 0.2 } });
    drawActor(c, 740, 1860, 1.18, pose({ yaw: -0.2, mouth: 'smile', handL: [-110, -290], handR: [110, -290] }), LZ_LOOKS.lazarus, { t, light: { dir: -1, amt: 1.05, shade: 0.3 } });
    drawLinens(c, 740, 1860, 1.12);

    embers(c, 1080, 1920, t, { n: 28, col: '#fff2be' });
  }, { zoom: lerp(1.0, 1.07, u), x: 540, y: 1080 });
}
