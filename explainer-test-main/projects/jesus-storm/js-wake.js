/** Scene 4 — "Yet Jesus slept calmly through the chaos."
 *  Serene contrast shot: soft golden aura around calm Jesus resting against the stern timber while storm rages outside. */
import { shot, bg, prog, drawStormSky, drawRain, drawActor, pose, glow, JS_LOOKS, lerp, smooth } from './js-kit.js';

export function draw(c, { t: now, length, W, H }) {
  const { t, u } = prog(now, length);

  shot(c, { t, W, H }, () => {
    bg(c, (w, h) => {
      drawStormSky(c, w, h, t, { bolt: 0.1 });
    });
    // Wooden stern arch framing Him from the rain
    c.fillStyle = '#2d1c12'; c.strokeStyle = '#120e12'; c.lineWidth = 10;
    c.beginPath(); c.moveTo(-120, 1980); c.lineTo(-120, 1280); c.quadraticCurveTo(540, 1180, 1200, 1280); c.lineTo(1200, 1980); c.closePath();
    c.fill(); c.stroke();

    // Warm peaceful golden aura cutting through cold dark storm
    glow(c, 540, 1210, 620, '255,212,120', 0.52);

    // Jesus resting calmly with eyes closed (peaceful contrast!)
    drawActor(c, 540, 1780, 1.55, pose({
      yaw: -0.25, lean: -0.14, crouch: 0.25, tilt: 0.12, eyes: 0.08, mouth: 'smile', brow: 0,
      handL: [-80, -240], handR: [80, -240], wind: 0.6,
    }), JS_LOOKS.jesus, { t, light: { dir: 1, amt: 1.1, shade: 0.3 } });

    // Light rain only in the outer storm sky above the boat
    c.save(); c.beginPath(); c.rect(-360, -300, 1800, 1480); c.clip();
    drawRain(c, t, 36, 0.7);
    c.restore();
  }, { zoom: lerp(1.0, 1.09, smooth(u)), x: 540, y: 1120 });
}
