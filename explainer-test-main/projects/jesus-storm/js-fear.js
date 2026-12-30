/** Scene 3 — "Every soul aboard gripped the rail in terror."
 *  Tight lightning-lit close-up of Peter holding on for dear life against rain & howling wind. */
import { shot, bg, prog, drawStormSky, drawLightning, drawRain, drawActor, pose, JS_LOOKS, lerp, smooth } from './js-kit.js';

export function draw(c, { t: now, length, W, H }) {
  const { t, u } = prog(now, length);
  const fl = 0.55 + Math.max(0, Math.sin(t * 11)) * 0.45;

  shot(c, { t, W, H }, () => {
    bg(c, (w, h) => {
      drawStormSky(c, w, h, t, { bolt: fl * 0.65 });
    });
    drawLightning(c, 840, -60, 1180, fl * 0.8, 5);

    // Huge dramatic close-up of Peter drenched & terrified
    drawActor(c, 490, 2660, 2.95, pose({
      yaw: 0.35, lean: 0.08, mouth: 'shout', mouthOpen: 0.85, brow: -1.0, eyes: 1.28,
      look: [0.5, -0.3], handL: [-110, -240], handR: [120, -290], wind: 1.8,
    }), JS_LOOKS.peter, { t, light: { dir: 1, amt: 1.35, shade: 1.0 } });

    // Wooden boat rail cutting diagonally across bottom foreground
    c.save(); c.translate(540, 1660); c.rotate(-0.08);
    c.fillStyle = '#4f301a'; c.strokeStyle = '#120e12'; c.lineWidth = 10;
    c.fillRect(-700, -45, 1400, 95); c.strokeRect(-700, -45, 1400, 95);
    c.restore();

    drawRain(c, t, 64, 1.2);
  }, { zoom: lerp(1.0, 1.1, smooth(u)), x: 540, y: 1020, tilt: -0.02, shake: 9 });
}
