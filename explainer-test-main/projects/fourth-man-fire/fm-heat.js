/** Scene 3 — "They refused, so he stoked the furnace seven times hotter."
 *  Dutch-tilt close-medium: roaring brick furnace surges with blinding flames & heat waves. */
import { shot, bg, prog, drawFurnace, drawActor, pose, FM_LOOKS, flame, glow, burstRays, sky, vignette, embers, seg, lerp, smooth } from './fm-kit.js';

export function draw(c, { t: now, length, W, H }) {
  const { t, u } = prog(now, length);
  const heat = 1 + smooth(seg(u, 0.1, 0.85)) * 0.9;
  const shake = 8 + heat * 6;

  shot(c, { t, W, H }, () => {
    bg(c, (w, h) => {
      sky(c, w, h, { top: '#14060a', mid: '#4a140d', bot: '#1a0808', horizon: 0.55, stars: 0, t });
    });
    drawFurnace(c, 580, 1580, 1.95, t, { heat });
    burstRays(c, 580, 1140, 80, 1020 * heat * 0.7, 20, t * 0.4, '#ffae30', 0.35, { seed: 6, wide: 0.08 });
    glow(c, 580, 1200, 680, '255,140,30', 0.55);

    // Massive flames exploding outward across the front
    for (let i = 0; i < 7; i++) {
      flame(c, 120 + i * 145, 1680 + (i % 2) * 80, 0.95 + heat * 0.32, t + i * 0.3, i, { glowR: 1.8 });
    }
    // Angry king silhouette foreground-left backlit by blazing heat
    drawActor(c, 220, 1960, 1.48, pose({ yaw: 0.6, lean: 0.12, mouth: 'shout', brow: 1.0, handR: [175, -360], handL: [-110, -250] }), FM_LOOKS.king, { t, light: { dir: 1, amt: 1.35, shade: 0.95 } });

    embers(c, 1080, 1920, t, { n: 48, col: '#ffdf88' });
    vignette(c, 1080, 1920, 0.4);
  }, { zoom: lerp(1.0, 1.12, u), x: 540, y: 1120, tilt: -0.035, shake });
}
