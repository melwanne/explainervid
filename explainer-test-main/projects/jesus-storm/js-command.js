/** Scene 6 (IMPACT) — "Peace. Be still."
 *  Explosive golden shockwave rings outward from Jesus' outstretched hand, flattening the roaring waves in an instant. */
import { shot, bg, prog, flash, drawStormSky, drawWaveLayer, drawActor, pose, glow, burstRays, drawTitleOverlay, JS_LOOKS, seg, lerp, smooth } from './js-kit.js';

export function draw(c, { t: now, length, W, H }) {
  const { t, u } = prog(now, length);
  const calm = smooth(seg(u, 0.12, 0.85));
  const waveR = lerp(80, 1650, smooth(u));

  shot(c, { t, W, H }, () => {
    bg(c, (w, h) => {
      drawStormSky(c, w, h, t, { bolt: 0.1, calm: calm * 0.72 });
    });
    // Expanding golden ring of peace flattening the sea
    glow(c, 540, 1080, 760 + calm * 420, '255,232,160', 0.72);
    burstRays(c, 540, 1080, 90, 1500, 24, u * 0.15, '#fff6d6', 0.45 * (1 - calm * 0.35), { seed: 9, wide: 0.05 });

    c.save(); c.strokeStyle = `rgba(255,244,195,${0.9 * (1 - u * 0.6)})`; c.lineWidth = lerp(28, 6, u);
    c.beginPath(); c.arc(540, 1080, waveR, 0, Math.PI * 2); c.stroke();
    c.restore();

    // Sea rapidly going from violent peaks to glassy calm
    drawWaveLayer(c, 1340, 78, '#132840', '#ffd88a', t, 0.6, { calm, seed: 2 });
    drawWaveLayer(c, 1540, 66, '#0c1c2e', '#fff0be', t, 0.5, { calm, seed: 5 });

    // Jesus extending His hand in calm command
    drawActor(c, 540, 1780, 1.56, pose({
      yaw: 0.1, lean: -0.02, mouth: 'open', mouthOpen: 0.35, brow: 0.3,
      handL: [-110, -270], handR: [195, -420], wind: 1.4 * (1 - calm * 0.7),
    }), JS_LOOKS.jesus, { t, light: { dir: 1, amt: 1.4, shade: 0.12 } });

    drawTitleOverlay(c, 'BE STILL.', '', 1 - seg(u, 0.8, 1.0));
    flash(c, u < 0.09 ? (1 - seg(u, 0, 0.09)) * 0.68 : 0, '255,246,214');
  }, { zoom: lerp(1.0, 1.08, smooth(u)), x: 540, y: 1080 });
}
