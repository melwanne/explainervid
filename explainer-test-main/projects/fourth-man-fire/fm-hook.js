/** Scene 1 HOOK — "Three went in. Four walked out."
 *  Dramatic furnace mouth: 3 dark silhouettes appear in roaring amber flames, then a radiant 4th figure ignites between them. */
import { shot, bg, prog, flash, drawFurnace, drawActor, pose, FM_LOOKS, flame, glow, burstRays, sky, vignette, embers, seg, lerp, smooth } from './fm-kit.js';

export function draw(c, { t: now, length, W, H }) {
  const { t, u } = prog(now, length);
  const four = smooth(seg(u, 0.45, 0.72));
  const shake = u > 0.46 ? 18 * Math.exp(-(u - 0.46) * 8) : 0;

  shot(c, { t, W, H }, () => {
    bg(c, (w, h) => {
      sky(c, w, h, { top: '#0c0810', mid: '#2a1210', bot: '#12080a', horizon: 0.55, stars: 0, t });
    });
    drawFurnace(c, 540, 1520, 1.85, t, { heat: 1.15 + four * 0.35 });
    burstRays(c, 540, 1120, 90, 980, 18, u * 0.25, '#ffe8a8', 0.22 + four * 0.45, { seed: 4, wide: 0.06 });

    // The 3 men framed inside the roaring arch
    const threeX = [320, 540, 760];
    const spread = lerp(0, 75, four);
    const L = { dir: 1, amt: 1.0, shade: 0.9 };
    drawActor(c, threeX[0] - spread, 1520, 0.92, pose({ handR: [108, -260], handL: [-108, -260], mouth: 'grim', bob: Math.sin(t * 2) * 3 }), FM_LOOKS.shadrach, { t, light: L });
    drawActor(c, threeX[2] + spread, 1520, 0.92, pose({ handR: [108, -260], handL: [-108, -260], mouth: 'grim', bob: Math.sin(t * 2 + 1) * 3 }), FM_LOOKS.abednego, { t, light: { dir: -1, amt: 1.0 } });

    // The 4th radiant figure materializes in bright gold light at center
    if (four > 0.02) {
      c.save(); c.globalAlpha = four;
      glow(c, 540, 1140, 520 * four, '255,225,130', 0.78);
      drawActor(c, 540, 1510, 1.04, pose({ handR: [120, -290], handL: [-120, -290], mouth: 'smile', wind: 1.4 }), FM_LOOKS.fourthMan, { t, light: { dir: 1, amt: 1.4, shade: 0.05 } });
      c.restore();
    }
    // Meshach shifts slightly forward-side so all 4 silhouettes stay distinct
    drawActor(c, lerp(540, 405, four), 1560, 0.96, pose({ handR: [108, -260], handL: [-108, -260], mouth: 'smile', bob: Math.sin(t * 2 + 2) * 3 }), FM_LOOKS.meshach, { t, light: L });

    // Foreground fire tongues licking frame bottom
    for (let i = 0; i < 6; i++) flame(c, 80 + i * 190, 1940, 0.85, t + i * 0.5, i + 10, { glowR: 1.6 });
    embers(c, 1080, 1920, t, { n: 36, col: '#ffcf6a' });
    vignette(c, 1080, 1920, 0.45);
    flash(c, u > 0.45 ? (1 - seg(u, 0.45, 0.51)) * 0.65 : 0);
  }, { zoom: lerp(1.0, 1.12, smooth(u)), x: 540, y: 1080, shake });
}
