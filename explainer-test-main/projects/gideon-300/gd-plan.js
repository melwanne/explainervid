/** Scene 4 — "He armed his men with torches, jars, and horns."  FRONT MEDIUM: three items held up in turn, one per beat. */
import { shot, bg, prog, drawActor, pose, lerpPose, LOOKS, holdTorch, drawJar, drawHorn, sky, ridge, vignette, glow, embers, burstRays, seg, lerp, smooth, back, easeOut } from './gd-kit.js';

export function draw(c, { t: now, length, W, H }) {
  const { t, u } = prog(now, length);
  const a = seg(u, 0.05, 0.3), b = seg(u, 0.36, 0.62), cc = seg(u, 0.68, 0.92);
  shot(c, { t, W, H }, () => {
    bg(c, (w, h) => {
      sky(c, w, h, { top: '#0a0e1a', mid: '#2a2236', bot: '#4a2c28', horizon: 0.48, moon: null, t, seed: 11, stars: 30 });
      ridge(c, w, 1240, 60, '#150f18', { seed: 12, rim: '#8a4a2c', tilt: 0 });
    });
    // rows of his men behind, each with a torch (the 300), nearer = bigger
    for (let row = 0; row < 3; row++) {
      for (let i = 0; i < 9 - row; i++) {
        const sc = 0.34 + row * 0.1, x = -30 + i * (1180 / (8 - row)) + row * 40, y = 1330 + row * 70;
        drawActor(c, x, y, sc, pose({ handR: [92, -560], bob: Math.sin(t * 2.5 + i * 2 + row) * 3 }), LOOKS.warrior, { t: t + i, light: { dir: -1, amt: 0.7 }, holdR: holdTorch({ t: t + i, s: 1.3, seed: i + row * 9 }) });
      }
    }
    // ground fog gradient
    const g = c.createLinearGradient(0, 1380, 0, 1960); g.addColorStop(0, 'rgba(18,14,18,0)'); g.addColorStop(1, 'rgba(18,14,18,1)'); c.fillStyle = g; c.fillRect(-300, 1380, 1700, 700);
    // Gideon: shows torch (R), jar (L), horn (both) in turn
    const idle = pose({ mouth: 'smile', brow: 0, handR: [150, -250], handL: [-150, -250], bob: Math.sin(t * 3) * 3 });
    const pT = pose({ mouth: 'smile', handR: [140, -690], handL: [-150, -250], lean: -0.05 });
    const pJ = pose({ mouth: 'smile', handR: [150, -250], handL: [-135, -640], lean: 0.04, brow: 0.3 });
    const pH = pose({ mouth: 'open', mouthOpen: 0.2, handR: [34, -440], handL: [-60, -330], lean: -0.04, brow: 0.5 });
    let P = idle;
    P = lerpPose(P, pT, back(a)); P = lerpPose(P, idle, smooth(seg(u, 0.3, 0.36)));
    P = lerpPose(P, pJ, back(b)); P = lerpPose(P, idle, smooth(seg(u, 0.62, 0.68)));
    P = lerpPose(P, pH, back(cc));
    P.bob = Math.sin(t * 3) * 3;
    const showT = u < 0.34, showJ = u >= 0.34 && u < 0.66, showH = u >= 0.66;
    const j = drawActor(c, 540, 2060, 1.9, P, LOOKS.gideon, { t, light: { dir: 1, amt: 0.8 }, holdR: showT ? holdTorch({ t, s: 1.15 }) : null });
    if (showJ) { glow(c, j.handL[0], j.handL[1] - 120, 380, '255,170,60', 0.5); drawJar(c, j.handL[0], j.handL[1] - 110, 1.25, { fire: 0.6, t }); }
    if (showH) drawHorn(c, j.handR[0] - 30, j.handR[1] - 30, 0.95, -0.5);
    // pop burst when each item appears
    for (const [k, x, y] of [[a, 700, 600], [b, 350, 600], [cc, 640, 1050]]) if (k > 0 && k < 0.5) burstRays(c, x, y, 60, 380, 14, k * 2, '#ffe9a8', 1 - k * 2, { seed: 4 });
    embers(c, 1080, 1920, t, { n: 20 });
    vignette(c, 1080, 1920, 0.5);
  }, { zoom: lerp(1.0, 1.06, u), x: 540, y: 1000 });
}
