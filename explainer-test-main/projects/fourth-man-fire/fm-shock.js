/** Scene 5 — "The king froze—staring deep into the roaring fire."
 *  Tight dramatic close-up of Nebuchadnezzar bathed in blazing orange firelight, jaw dropped in stunned disbelief. */
import { shot, bg, prog, drawActor, pose, FM_LOOKS, glow, flame, sky, vignette, embers, lerp, smooth } from './fm-kit.js';

export function draw(c, { t: now, length, W, H }) {
  const { t, u } = prog(now, length);
  shot(c, { t, W, H }, () => {
    bg(c, (w, h) => {
      sky(c, w, h, { top: '#0c0810', mid: '#321410', bot: '#7a2912', horizon: 0.72, stars: 0, t });
    });
    // Flickering orange light bouncing up from off-screen furnace below
    const fl = 0.9 + Math.sin(t * 14) * 0.1;
    glow(c, 540, 1680, 820 * fl, '255,145,35', 0.62);
    glow(c, 540, 1020, 520 * fl, '255,175,65', 0.34);

    // Huge close-up of the king frozen in shock
    drawActor(c, 540, 2720, 3.0, pose({
      yaw: 0.12, lean: -0.04, mouth: 'open', mouthOpen: 0.95, brow: -1.0, eyes: 1.28,
      look: [0.1, 0.35], handL: [-100, -230], handR: [100, -230],
    }), FM_LOOKS.king, { t, light: { dir: 1, amt: 1.35, shade: 1.0 } });

    // Subtle flames dancing across bottom corners
    flame(c, 120, 1980, 1.0, t, 2, { glowR: 1.5 });
    flame(c, 960, 1980, 1.0, t + 0.5, 5, { glowR: 1.5 });
    embers(c, 1080, 1920, t, { n: 36, col: '#ffd27a' });
    vignette(c, 1080, 1920, 0.52);
  }, { zoom: lerp(1.0, 1.1, smooth(u)), x: 540, y: 1020 });
}
