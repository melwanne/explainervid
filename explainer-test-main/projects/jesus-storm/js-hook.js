/** Scene 1 HOOK — "Master, we are going to drown!"
 *  Dramatic full-bleed storm opening: blinding lightning, pitching wooden boat, panicked disciples, crisp serif hook overlay. */
import { shot, bg, prog, flash, drawStormSky, drawLightning, drawWaveLayer, drawRain, drawBoat, drawActor, pose, drawTitleOverlay, JS_LOOKS, seg, lerp, smooth } from './js-kit.js';

export function draw(c, { t: now, length, W, H }) {
  const { t, u } = prog(now, length);
  const bolt = u > 0.36 && u < 0.52 ? 1 - seg(u, 0.4, 0.52) : (u < 0.14 ? 0.85 : 0);
  const rock = Math.sin(t * 4.5) * 0.12;
  const shake = bolt > 0.3 ? 16 * bolt : 6;

  shot(c, { t, W, H }, () => {
    bg(c, (w, h) => {
      drawStormSky(c, w, h, t, { bolt });
    });
    drawLightning(c, 520, -40, 1280, bolt, 3);
    drawLightning(c, 810, -40, 1180, bolt * 0.65, 7);

    // Back waves
    drawWaveLayer(c, 1180, 62, '#0f1c2e', '#7aa9d6', t, 1.3, { seed: 1 });

    // Pitching boat with disciples clinging to mast
    c.save(); c.translate(540, 1340); c.rotate(rock - 0.08);
    drawBoat(c, 0, 0, 1.15, 0);
    drawActor(c, -165, -18, 0.72, pose({ yaw: 0.4, lean: 0.12, mouth: 'shout', brow: -1, eyes: 1.25, handL: [-110, -340], handR: [110, -320] }), JS_LOOKS.peter, { t, light: { dir: 1, amt: 1.2 } });
    drawActor(c, 165, -18, 0.68, pose({ yaw: -0.4, lean: -0.1, mouth: 'shout', brow: -1, eyes: 1.2, handL: [-100, -310], handR: [100, -330] }), JS_LOOKS.disciple, { t, light: { dir: -1, amt: 1.1 } });
    c.restore();

    // Foreground dark crashing wave
    drawWaveLayer(c, 1460, 78, '#08101c', '#cde6ff', t, 1.7, { seed: 4 });
    drawRain(c, t, 54, 1.0);
    drawTitleOverlay(c, 'PEACE. BE STILL.', 'MARK 4:39', 1 - seg(u, 0.75, 1.0));
    flash(c, bolt > 0.7 ? 0.35 : 0);
  }, { zoom: lerp(1.0, 1.12, smooth(u)), x: 540, y: 1060, tilt: -0.025, shake });
}
