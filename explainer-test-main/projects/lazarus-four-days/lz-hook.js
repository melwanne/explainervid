/** Scene 1 HOOK — "Jesus loved Lazarus—so why wait four days?"
 *  Mandatory Frame-1 Scroll-Stop: baked-in "4 DAYS LATE?" + "JOHN 11:39", instant zoom punch (1.0 -> 1.12 in 0.3s),
 *  high-contrast split lighting (sealed dark tomb left vs. blazing golden dawn right). */
import { shot, bg, prog, drawTombSky, drawTomb, drawActor, pose, drawHookText, drawVerseBanner, glow, burstRays, embers, LZ_LOOKS, seg, lerp, smooth } from './lz-kit.js';

export function draw(c, { t: now, length, W, H }) {
  const { t, u } = prog(now, length);
  const punch = smooth(seg(t, 0, 0.3));

  shot(c, { t, W, H }, () => {
    bg(c, (w, h) => {
      drawTombSky(c, w, h, { dawn: 0.55 });
    });
    // Blazing golden dawn rays sweeping from top-right across the dark sealed tomb
    glow(c, 840, 620, 740, '255,218,125', 0.72);
    burstRays(c, 840, 620, 60, 1180, 18, u * 0.14, 'rgba(255,240,185,0.22)', 1, { seed: 4, wide: 0.05 });

    // Ground
    const gg = c.createLinearGradient(0, 1380, 0, 2020);
    gg.addColorStop(0, '#4a3526'); gg.addColorStop(1, '#140d0a');
    c.fillStyle = gg; c.fillRect(-360, 1380, 1800, 720);

    // Sealed dark tomb on the left
    drawTomb(c, 350, 1520, 1.05, 0, 0.12);

    // Radiant silhouette of Jesus stepping into the golden light on the right
    glow(c, 740, 1360, 420, '255,222,135', 0.45);
    drawActor(c, 745, 1840, 1.38, pose({
      yaw: -0.35, lean: 0.04, mouth: 'grim', brow: 0.4,
      handL: [-145, -330], handR: [110, -270], wind: 1.4,
    }), LZ_LOOKS.jesus, { t, light: { dir: 1, amt: 1.35, shade: 0.55 } });

    embers(c, 1080, 1920, t, { n: 28, col: '#ffe5a3' });
    drawHookText(c, '4 DAYS', 'LATE?', 1, 400);
    drawVerseBanner(c, 'JOHN 11:39', '', 1, 600);
  }, { zoom: lerp(1.0, 1.12, punch) + u * 0.04, x: 540, y: 1080 });
}
