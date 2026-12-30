/** Scene 2 — "Violent waves slammed over the wooden boat."
 *  High-angle Dutch tilt: towering curved wall of black-blue water crashing over the hull. */
import { shot, bg, prog, drawStormSky, drawWaveLayer, drawRain, drawBoat, drawActor, pose, JS_LOOKS, lerp, smooth } from './js-kit.js';

export function draw(c, { t: now, length, W, H }) {
  const { t, u } = prog(now, length);
  const surge = smooth(u);

  shot(c, { t, W, H }, () => {
    bg(c, (w, h) => {
      drawStormSky(c, w, h, t, { bolt: Math.sin(t * 9) > 0.85 ? 0.7 : 0 });
    });
    drawWaveLayer(c, 1080, 66, '#0c1828', '#5e88b5', t, 1.4, { seed: 2 });

    // Boat battered low on the left
    const bx = 430, by = 1480 + Math.sin(t * 5) * 28;
    drawBoat(c, bx, by, 1.08, 0.16);
    drawActor(c, bx - 90, by - 45, 0.68, pose({ yaw: 0.5, mouth: 'shout', brow: -1, handR: [130, -340], handL: [-110, -280] }), JS_LOOKS.peter, { t, light: { dir: 1, amt: 1.0 } });

    // Towering curling monster wave from the right crashing down toward the boat
    const wx = lerp(1080, 640, surge);
    c.save();
    c.beginPath();
    c.moveTo(1480, 2200);
    c.lineTo(1480, 560);
    c.quadraticCurveTo(wx + 220, 420, wx - 160, 680);
    c.quadraticCurveTo(wx - 290, 820, wx - 100, 960);
    c.quadraticCurveTo(wx + 40, 1020, wx - 220, 1520);
    c.lineTo(wx - 360, 2200);
    c.closePath();
    const wg = c.createLinearGradient(wx - 200, 500, 1200, 1600);
    wg.addColorStop(0, '#1e4166'); wg.addColorStop(0.55, '#0b1929'); wg.addColorStop(1, '#040910');
    c.fillStyle = wg; c.fill();
    c.strokeStyle = '#d8eeff'; c.lineWidth = 10; c.stroke();
    c.restore();

    drawWaveLayer(c, 1620, 72, '#060c16', '#9bc6ef', t, 1.9, { seed: 6 });
    drawRain(c, t, 60, 1.15);
  }, { zoom: lerp(1.0, 1.1, u), x: 540, y: 1120, tilt: 0.045, shake: 12 });
}
