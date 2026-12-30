/** Scene 8 — "God may not stop your fire—He walks through it with you."
 *  Inspiring golden dawn finale: the three stand strong with the radiant Fourth Man glowing protectively behind them. */
import { shot, bg, prog, drawActor, pose, FM_LOOKS, glow, burstRays, ridge, vignette, embers, lerp, smooth } from './fm-kit.js';

export function draw(c, { t: now, length, W, H }) {
  const { t, u } = prog(now, length);
  shot(c, { t, W, H }, () => {
    bg(c, (w, h) => {
      const g = c.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, '#27446a'); g.addColorStop(0.36, '#e59d52'); g.addColorStop(0.58, '#ffd47e'); g.addColorStop(1, '#2b1e20');
      c.fillStyle = g; c.fillRect(0, 0, w, h);
    });
    const sunY = lerp(1180, 960, smooth(u));
    glow(c, 540, sunY, 1080, '255,216,140', 0.8);
    burstRays(c, 540, sunY, 100, 1650, 26, u * 0.2, 'rgba(255,240,185,.25)', 1, { seed: 3, wide: 0.05 });
    c.beginPath(); c.arc(540, sunY, 145, 0, 6.3); c.fillStyle = '#fff5cf'; c.fill(); c.lineWidth = 6; c.strokeStyle = '#120e12'; c.stroke();
    ridge(c, 1080, 1360, 48, '#2b1e20', { seed: 9, rim: '#ffd27a' });

    // Radiant Fourth Man standing protectively behind them (subtle heavenly presence)
    c.save(); c.globalAlpha = 0.82;
    glow(c, 540, 1180, 620, '255,230,145', 0.55);
    drawActor(c, 540, 1680, 1.56, pose({ mouth: 'smile', handL: [-140, -310], handR: [140, -310], wind: 1.3 }), FM_LOOKS.fourthMan, { t, light: { dir: 1, amt: 1.3, shade: 0.05 } });
    c.restore();

    // The three men standing peacefully together in golden light
    drawActor(c, 220, 1840, 1.18, pose({ yaw: 0.2, mouth: 'smile', handR: [105, -270], handL: [-105, -260], bob: Math.sin(t * 2) * 2.5 }), FM_LOOKS.meshach, { t, light: { dir: 1, amt: 1.0, shade: 0.45 } });
    drawActor(c, 860, 1840, 1.18, pose({ yaw: -0.2, mouth: 'smile', handR: [105, -260], handL: [-105, -270], bob: Math.sin(t * 2 + 1) * 2.5 }), FM_LOOKS.abednego, { t, light: { dir: -1, amt: 1.0, shade: 0.45 } });
    drawActor(c, 540, 1960, 1.38, pose({ mouth: 'smile', handR: [115, -290], handL: [-115, -290], bob: Math.sin(t * 2 + 2) * 2.5, wind: 1.0 }), FM_LOOKS.shadrach, { t, light: { dir: 1, amt: 1.0, shade: 0.4 } });

    embers(c, 1080, 1920, t, { n: 28, col: '#fff2be' });
    vignette(c, 1080, 1920, 0.34);
  }, { zoom: lerp(1.0, 1.07, u), x: 540, y: 1080 });
}
