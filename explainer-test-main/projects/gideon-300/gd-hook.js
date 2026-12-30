/** Scene 1 HOOK — "Three hundred jars shattered at midnight."  CLOSE-UP, low angle: Gideon hurls a jar at the camera-side ground. */
import { shot, bg, prog, flash, drawActor, pose, lerpPose, LOOKS, holdTorch, drawJar, shards, burstRays, glow, sky, ridge, vignette, embers, seg, clamp, lerp, easeIn, back } from './gd-kit.js';

export function draw(c, { t: now, length, W, H }) {
  const { t, u } = prog(now, length);
  const wind = seg(u, 0, 0.3), slam = seg(u, 0.3, 0.42), hit = seg(u, 0.42, 1);
  const shake = u > 0.42 ? 46 * Math.exp(-(u - 0.42) * 9) : 0;

  shot(c, { t, W, H }, () => {
    bg(c, (w, h) => {
      sky(c, w, h, { top: '#070b18', mid: '#16223c', bot: '#2a1c28', horizon: 0.55, moon: { x: 1300, y: 520, r: 120 }, t, seed: 4 });
      ridge(c, w, 1560, 90, '#0e1320', { seed: 2, rim: '#37507a' });
    });
    // the 300: tiny men with torches along the ridge behind him (reads as "many")
    for (let i = 0; i < 13; i++) {
      const x = 20 + i * 84, y = 1290 + Math.sin(i * 1.7) * 26;
      if (Math.abs(x - 540) < 150) continue;
      drawActor(c, x, y, 0.27, pose({ handR: [90, -560], bob: Math.sin(t * 3 + i) * 3 }), LOOKS.warrior, { t: t + i, light: { dir: 1, amt: 0.6 }, holdR: holdTorch({ t: t + i, s: 1.2, seed: i }) });
    }
    // ground
    const gg = c.createLinearGradient(0, 1600, 0, 2000); gg.addColorStop(0, '#1b1418'); gg.addColorStop(1, '#0b080c');
    c.fillStyle = gg; c.fillRect(-300, 1640, 1700, 600);

    const P = lerpPose(
      pose({ lean: -0.04, handR: [150, -420], handL: [-215, -300], mouth: 'grim', brow: 0.8 }),
      pose({ lean: -0.14, handR: [70, -740], handL: [-215, -300], mouth: 'shout', brow: 1, crouch: 0 }), back(wind));
    const PS = lerpPose(P, pose({ lean: 0.3, crouch: 0.32, handR: [210, -120], handL: [-150, -290], mouth: 'shout', brow: 1, eyes: 1.2 }), easeIn(slam));
    const lit = 1 + hit * 0.7;
    const S = 2.1, X = 520, Y = 2060;
    const j = drawActor(c, X, Y, S, PS, LOOKS.gideon, { t, light: { dir: -1, amt: 0.95 * lit, shade: 1 }, holdL: holdTorch({ t, s: 0.85, tilt: -0.38 }), o: 7 });
    // jar: in hand until the throw, then flies to the ground and bursts there
    const G = [760, 1640];
    if (u < 0.42) {
      const rel = seg(u, 0.36, 0.42);
      const hx = lerp(j.handR[0], G[0], rel), hy = lerp(j.handR[1] - 150 * (1 - rel), G[1], rel);
      drawJar(c, hx, hy, 1.15, { rot: rel * 2.5, fire: 0.0 });
    } else {
      glow(c, G[0], G[1] - 40, 760 * Math.min(1, hit * 3), '255,170,60', 0.9 * (1 - hit * 0.5));
      burstRays(c, G[0], G[1] - 30, 80, 1200 * easeOutK(hit), 22, 0.1, '#ffb703', (1 - seg(hit, 0.1, 0.6)) * 0.95, { seed: 3 });
      burstRays(c, G[0], G[1] - 30, 50, 820 * easeOutK(hit), 16, 0.3, '#fff1b8', (1 - seg(hit, 0.05, 0.4)), { seed: 9, wide: 0.07 });
      shards(c, G[0], G[1] - 30, hit, { n: 16, size: 1.5, seed: 5, spread: 900, gravity: 1300 });
      drawJar(c, G[0] - 140 * hit - 40, G[1] + 10, 0.6 * (1 - hit * 0.2), { rot: -1.1, fire: 1, t, a: 1 - seg(hit, 0.5, 1) });
    }
    embers(c, 1080, 1920, t, { n: 22 });
    vignette(c, 1080, 1920, 0.5);
    flash(c, (1 - seg(u, 0.42, 0.47)) * (u > 0.42 ? 0.8 : 0));
  }, { zoom: 1 + 0.07 * u + (u > 0.42 ? 0.05 * Math.exp(-(u - 0.42) * 8) : 0), x: 540, y: 1000, tilt: -0.025, shake });
}
const easeOutK = k => 1 - (1 - clamp(k)) ** 3;
