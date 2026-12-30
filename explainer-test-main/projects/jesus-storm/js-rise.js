/** Scene 5 — "He rose, facing the fury of the sea."
 *  Heroic low-angle worm's-eye view: Jesus rises tall on the bow, glowing against dark raging waves and crimson/amber lightning. */
import { shot, bg, prog, drawStormSky, drawLightning, drawWaveLayer, drawRain, drawActor, pose, glow, JS_LOOKS, lerp, smooth } from './js-kit.js';

export function draw(c, { t: now, length, W, H }) {
  const { t, u } = prog(now, length);
  const rise = smooth(u);

  shot(c, { t, W, H }, () => {
    bg(c, (w, h) => {
      drawStormSky(c, w, h, t, { bolt: 0.45 });
    });
    drawLightning(c, 250, -40, 1280, 0.72, 2);
    drawWaveLayer(c, 1220, 74, '#0c1626', '#72a3d4', t, 1.5, { seed: 5 });

    // Golden backlighting halo building behind Him
    glow(c, 540, 1080, 560 + rise * 180, '255,216,130', 0.45 + rise * 0.35);

    // Jesus standing resolute on the wooden bow, cloak whipping in wind
    drawActor(c, 540, lerp(1880, 1740, rise), 1.68, pose({
      yaw: 0.25, lean: -0.04, brow: 0.55, mouth: 'grim', look: [0.6, -0.1],
      handL: [-110, -270], handR: [145, -350], wind: 2.0,
    }), JS_LOOKS.jesus, { t, light: { dir: 1, amt: 1.3, shade: 0.5 } });

    // Bow rail framing bottom
    c.fillStyle = '#382214'; c.strokeStyle = '#120e12'; c.lineWidth = 10;
    c.beginPath(); c.moveTo(-100, 1980); c.lineTo(140, 1660); c.lineTo(940, 1660); c.lineTo(1180, 1980); c.closePath();
    c.fill(); c.stroke();

    drawRain(c, t, 52, 0.9);
  }, { zoom: lerp(1.0, 1.12, rise), x: 540, y: 1080, tilt: -0.015 });
}
