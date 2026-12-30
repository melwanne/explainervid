/** Scene 6 (IMPACT) — "Four figures stood inside, unbound and completely unburned."
 *  Epic reveal inside the blazing furnace: Shadrach, Meshach, Abednego standing calm & unbound alongside the towering radiant Fourth Man. */
import { shot, bg, prog, flash, drawFurnace, drawActor, pose, FM_LOOKS, flame, glow, burstRays, sky, vignette, embers, seg, lerp, smooth } from './fm-kit.js';

export function draw(c, { t: now, length, W, H }) {
  const { t, u } = prog(now, length);
  const rad = smooth(seg(u, 0.05, 0.55));
  shot(c, { t, W, H }, () => {
    bg(c, (w, h) => {
      sky(c, w, h, { top: '#180a08', mid: '#5a1e0e', bot: '#1e0b0a', horizon: 0.6, stars: 0, t });
    });
    drawFurnace(c, 540, 1620, 2.05, t, { heat: 1.25 });
    // Radiant golden aura behind the Fourth Man
    glow(c, 540, 1140, 740, '255,228,140', 0.55 + rad * 0.4);
    burstRays(c, 540, 1100, 80, 1180, 22, u * 0.16, '#fff4c8', 0.35 + rad * 0.4, { seed: 5, wide: 0.05 });

    // Snapped rope pieces falling/resting harmlessly on the ground
    c.strokeStyle = '#c89b5a'; c.lineWidth = 8; c.lineCap = 'round';
    for (const [rx, ry, ang] of [[240, 1590, 0.3], [410, 1620, -0.4], [700, 1610, 0.25], [840, 1585, -0.35]]) {
      c.save(); c.translate(rx, ry); c.rotate(ang);
      c.beginPath(); c.moveTo(-26, 0); c.lineTo(26, 0); c.stroke();
      c.restore();
    }

    // The towering radiant Fourth Man in the center-back
    drawActor(c, 540, 1550, 1.32, pose({
      mouth: 'smile', handL: [-135, -300], handR: [135, -300], wind: 1.5, bob: Math.sin(t * 2) * 3,
    }), FM_LOOKS.fourthMan, { t, light: { dir: 1, amt: 1.4, shade: 0.05 } });

    // The 3 men standing calmly, unburned & unbound
    drawActor(c, 225, 1620, 1.02, pose({ yaw: 0.28, mouth: 'smile', handL: [-110, -260], handR: [110, -280], bob: Math.sin(t * 2 + 1) * 2.5 }), FM_LOOKS.shadrach, { t, light: { dir: 1, amt: 1.15 } });
    drawActor(c, 855, 1620, 1.02, pose({ yaw: -0.28, mouth: 'smile', handL: [-110, -280], handR: [110, -260], bob: Math.sin(t * 2 + 2) * 2.5 }), FM_LOOKS.abednego, { t, light: { dir: -1, amt: 1.15 } });
    drawActor(c, 405, 1660, 0.98, pose({ yaw: 0.16, mouth: 'smile', handL: [-105, -260], handR: [105, -260], bob: Math.sin(t * 2 + 3) * 2.5 }), FM_LOOKS.meshach, { t, light: { dir: 1, amt: 1.1 } });

    // Gentle framing flames around bottom edge (they aren't hurt by them!)
    for (let i = 0; i < 6; i++) flame(c, 90 + i * 185, 1950, 0.72, t + i * 0.4, i + 12, { glowR: 1.4 });
    embers(c, 1080, 1920, t, { n: 42, col: '#ffe8a8' });
    vignette(c, 1080, 1920, 0.36);
    flash(c, u < 0.09 ? (1 - seg(u, 0, 0.09)) * 0.7 : 0);
  }, { zoom: lerp(1.0, 1.09, smooth(u)), x: 540, y: 1120 });
}
