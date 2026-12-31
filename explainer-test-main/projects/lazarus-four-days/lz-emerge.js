/** Scene 7 — "The dead man walked right out, wrapped in burial cloth." */
import { shot, bg, prog, drawTombSky, drawTomb, drawActor, walkPose, pose, drawLinens, glow, embers, LZ_LOOKS, lerp, smooth } from './lz-kit.js';

export function draw(c, { t: now, length, W, H }) {
  const { t, u } = prog(now, length);

  shot(c, { t, W, H }, () => {
    bg(c, (w, h) => {
      drawTombSky(c, w, h, { dawn: 0.85 });
    });
    const gg = c.createLinearGradient(0, 1440, 0, 2020);
    gg.addColorStop(0, '#5a3c28'); gg.addColorStop(1, '#1d120c');
    c.fillStyle = gg; c.fillRect(-360, 1440, 1800, 680);

    drawTomb(c, 540, 1520, 1.28, 1, 0.9);
    glow(c, 540, 1280, 560, '255,228,150', 0.55);

    // Lazarus stepping forward into daylight, wrapped in burial linens
    const step = walkPose(t, { speed: 1.3, stride: 34, lift: 22, yaw: 0.1, face: 'smile' });
    const ly = lerp(1520, 1740, smooth(u));
    const ls = lerp(0.96, 1.22, smooth(u));
    drawActor(c, 540, ly, ls, { ...step, handL: [-105, -280], handR: [105, -280] }, LZ_LOOKS.lazarus, { t, light: { dir: 1, amt: 1.15 } });
    drawLinens(c, 540, ly, ls * 0.95);

    // Amazed elder & disciple flanking on both edges
    drawActor(c, 165, 1800, 1.05, pose({ yaw: 0.35, mouth: 'open', mouthOpen: 0.6, brow: -0.5, handR: [115, -350], handL: [-110, -280] }), LZ_LOOKS.elder, { t, light: { dir: 1, amt: 0.95 } });
    drawActor(c, 915, 1810, 1.02, pose({ yaw: -0.35, mouth: 'open', mouthOpen: 0.65, brow: -0.4, handL: [-115, -360], handR: [110, -290] }), LZ_LOOKS.disciple, { t, light: { dir: -1, amt: 0.95 } });

    embers(c, 1080, 1920, t, { n: 26, col: '#fff2be' });
  }, { zoom: lerp(1.0, 1.08, u), x: 540, y: 1120 });
}
