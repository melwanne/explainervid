/** Scene 6 (IMPACT) — "He spoke one command—and every chain shattered." */
import { shot, bg, prog, flash, drawLegionSky, drawActor, pose, drawChains, drawPossessedAura, glow, burstRays, embers, LG_LOOKS, seg, lerp, smooth } from './lg-kit.js';

export function draw(c, { t: now, length, W, H }) {
  const { t, u } = prog(now, length);
  const snap = smooth(seg(u, 0.1, 0.85));
  const waveR = lerp(70, 1520, smooth(u));

  shot(c, { t, W, H }, () => {
    bg(c, (w, h) => {
      drawLegionSky(c, w, h, { dawn: 0.55 + snap * 0.35 });
    });

    // Expanding golden command shockwave shattering chains & driving spirits away
    glow(c, 540, 1140, 780, '255,232,155', 0.78);
    burstRays(c, 540, 1140, 70, 1420, 22, u * 0.24, '#fff5d0', 0.55, { seed: 7, wide: 0.05 });

    c.save(); c.strokeStyle = `rgba(255,244,195,${0.92 * (1 - u * 0.55)})`; c.lineWidth = lerp(28, 6, u);
    c.beginPath(); c.arc(700, 1220, waveR, 0, Math.PI * 2); c.stroke();
    c.restore();

    // Fading dark aura as the spirits flee
    if (snap < 0.85) {
      c.save(); c.globalAlpha = 1 - snap;
      drawPossessedAura(c, 260 - snap * 120, 1780, 1.0, t);
      c.restore();
    }

    // Shattering iron chains exploding outward!
    drawChains(c, 330, 1360, 1.25, snap);

    // Radiant Jesus commanding from the right
    drawActor(c, 775, 1900, 1.48, pose({
      yaw: -0.42, lean: 0.05, mouth: 'shout', mouthOpen: 0.6, brow: 0.45,
      handL: [-200, -405], handR: [110, -260], wind: 1.6,
    }), LG_LOOKS.jesus, { t, light: { dir: 1, amt: 1.45, shade: 0.18 } });

    embers(c, 1080, 1920, t, { n: 40, col: '#ffe8a8' });
    flash(c, u < 0.09 ? (1 - seg(u, 0, 0.09)) * 0.7 : 0, '255,246,214');
  }, { zoom: lerp(1.0, 1.09, smooth(u)), x: 540, y: 1120, shake: u < 0.3 ? 16 * (1 - u / 0.3) : 0 });
}
