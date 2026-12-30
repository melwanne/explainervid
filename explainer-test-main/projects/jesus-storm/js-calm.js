/** Scene 7 — "The wind obeys Him—and so does your storm."
 *  Mirror-calm golden dawn over the Sea of Galilee; boat floats peacefully in heaven's reflected light. */
import { shot, bg, prog, drawStormSky, drawWaveLayer, drawBoat, drawActor, pose, glow, burstRays, JS_LOOKS, lerp, smooth } from './js-kit.js';

export function draw(c, { t: now, length, W, H }) {
  const { t, u } = prog(now, length);

  shot(c, { t, W, H }, () => {
    bg(c, (w, h) => {
      drawStormSky(c, w, h, t, { calm: 1.0 });
    });
    const sunY = lerp(1080, 920, smooth(u));
    glow(c, 540, sunY, 1080, '255,220,145', 0.85);
    burstRays(c, 540, sunY, 100, 1600, 26, u * 0.12, 'rgba(255,245,205,.24)', 1, { seed: 4, wide: 0.05 });
    c.beginPath(); c.arc(540, sunY, 138, 0, 6.3); c.fillStyle = '#fff8dc'; c.fill(); c.lineWidth = 5; c.strokeStyle = '#120e12'; c.stroke();

    // Mirror-calm golden sea
    drawWaveLayer(c, 1260, 14, '#244564', '#ffe29c', t, 0.25, { calm: 0.96, seed: 1 });
    drawWaveLayer(c, 1480, 10, '#18324c', '#ffd07a', t, 0.2, { calm: 0.98, seed: 3 });

    // Golden sun reflection column across the water
    c.fillStyle = 'rgba(255,232,165,0.28)';
    c.beginPath(); c.moveTo(460, 1260); c.lineTo(620, 1260); c.lineTo(790, 2000); c.lineTo(290, 2000); c.closePath(); c.fill();

    // Calm wooden boat floating gently with Jesus & Peter in peace
    const by = 1480 + Math.sin(t * 1.4) * 6;
    drawBoat(c, 540, by, 1.15, 0);
    drawActor(c, 420, by - 26, 0.8, pose({ yaw: 0.25, mouth: 'smile', handL: [-95, -260], handR: [95, -260], wind: 0.25 }), JS_LOOKS.peter, { t, light: { dir: 1, amt: 0.85, shade: 0.35 } });
    drawActor(c, 650, by - 26, 0.88, pose({ yaw: -0.2, mouth: 'smile', handL: [-110, -290], handR: [110, -290], wind: 0.35 }), JS_LOOKS.jesus, { t, light: { dir: -1, amt: 1.0, shade: 0.2 } });
  }, { zoom: lerp(1.0, 1.07, u), x: 540, y: 1080 });
}
