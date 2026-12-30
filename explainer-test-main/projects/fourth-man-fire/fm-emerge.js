/** Scene 7 — "The three stepped out without even the smell of smoke."
 *  Ground-level calm twilight shot: the three walk peacefully out of the cooling arch as the amazed king bows/steps back. */
import { shot, bg, prog, drawFurnace, drawActor, pose, walkPose, FM_LOOKS, glow, sky, ridge, vignette, embers, lerp, smooth } from './fm-kit.js';

export function draw(c, { t: now, length, W, H }) {
  const { t, u } = prog(now, length);
  shot(c, { t, W, H }, () => {
    bg(c, (w, h) => {
      sky(c, w, h, { top: '#131d32', mid: '#2f384e', bot: '#4a332a', horizon: 0.56, stars: 40, moon: { x: 860, y: 290, r: 78 }, t, seed: 14 });
      ridge(c, w, 1320, 55, '#1b1822', { seed: 7, rim: '#ffb76a' });
      const gg = c.createLinearGradient(0, 1340, 0, h); gg.addColorStop(0, '#2a2224'); gg.addColorStop(1, '#120e12'); c.fillStyle = gg; c.fillRect(0, 1360, w, h);
    });
    // Cooling stone furnace arch in the background
    drawFurnace(c, 540, 1460, 1.35, t, { heat: 0.45 });
    glow(c, 540, 1380, 420, '255,190,100', 0.25);

    // Three men stepping calmly forward, unburned, clean clothes
    const step = walkPose(t, { speed: 1.25, stride: 34, lift: 22, yaw: 0.15, face: 'smile' });
    const yAdv = lerp(1520, 1680, smooth(u));
    drawActor(c, 330, yAdv - 30, 0.96, { ...step, handR: [105, -260], handL: [-105, -260] }, FM_LOOKS.meshach, { t, light: { dir: 1, amt: 0.85 } });
    drawActor(c, 750, yAdv - 30, 0.96, { ...step, handR: [105, -260], handL: [-105, -260] }, FM_LOOKS.abednego, { t, light: { dir: -1, amt: 0.85 } });
    drawActor(c, 540, yAdv + 40, 1.15, { ...step, handR: [110, -280], handL: [-110, -260], mouth: 'smile' }, FM_LOOKS.shadrach, { t, light: { dir: 1, amt: 0.95 } });

    // Amazed king kneeling/stepping back on the right foreground edge
    drawActor(c, 920, 1860, 1.12, pose({ yaw: -0.65, crouch: 0.28, lean: 0.14, mouth: 'open', mouthOpen: 0.55, brow: -0.6, handL: [-120, -320], handR: [95, -250] }), FM_LOOKS.king, { t, light: { dir: -1, amt: 0.9 } });

    embers(c, 1080, 1920, t, { n: 18, col: '#ffe29c' });
    vignette(c, 1080, 1920, 0.44);
  }, { zoom: lerp(1.0, 1.07, u), x: 540, y: 1100 });
}
