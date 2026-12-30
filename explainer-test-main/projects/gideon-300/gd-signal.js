/** Scene 5 — "At his signal, every warrior smashed together."  GROUND-LEVEL STACK: Gideon blows the horn above, three warriors smash jars in unison below. */
import { shot, bg, prog, flash, drawActor, pose, lerpPose, LOOKS, holdTorch, drawJar, drawHorn, shards, burstRays, soundRings, glow, sky, ridge, vignette, embers, seg, lerp, back, easeIn, clamp } from './gd-kit.js';

export function draw(c, { t: now, length, W, H }) {
  const { t, u } = prog(now, length);
  const wind = seg(u, 0.05, 0.38), slam = seg(u, 0.38, 0.48), hit = seg(u, 0.48, 1);
  const shake = u > 0.48 ? 36 * Math.exp(-(u - 0.48) * 9) : 0;
  shot(c, { t, W, H }, () => {
    bg(c, (w, h) => {
      sky(c, w, h, { top: '#070b18', mid: '#16223c', bot: '#2a1c28', horizon: 0.4, moon: { x: 220, y: 380, r: 90 }, t, seed: 21, stars: 40 });
      ridge(c, w, 1060, 60, '#0e1320', { seed: 6, rim: '#37507a' });
    });
    // rock for Gideon
    c.beginPath(); c.moveTo(300, 1040); c.lineTo(380, 900); c.lineTo(700, 890); c.lineTo(790, 1040); c.closePath();
    c.fillStyle = '#1d1820'; c.fill(); c.lineWidth = 9; c.strokeStyle = '#0b080c'; c.stroke();
    // Gideon: horn blast
    const blast = seg(u, 0.1, 0.9);
    const hornPose = pose({ mouth: 'open', mouthOpen: 0.15, handR: [30, -430], handL: [-70, -350], lean: -0.05 - 0.03 * Math.sin(t * 14), brow: 0.8 });
    const jg = drawActor(c, 540, 1010, 1.15, hornPose, LOOKS.gideon, { t, light: { dir: 1, amt: 0.9 }, holdR: (cx, jt) => drawHorn(cx, jt.x - 8, jt.y - 8, 0.62, -0.35) });
    soundRings(c, jg.handR[0] + 150, jg.handR[1] + 10, (t * 0.9) % 1, { maxR: 480 });
    // warriors in a line, front row near camera: wind-up then slam in unison
    const xs = [190, 540, 890], ys = [1920, 1960, 1920], ss = [0.98, 1.08, 0.98];
    xs.forEach((x, i) => {
      const up = pose({ handR: [60, -700], handL: [-130, -330], mouth: 'shout', brow: 1, lean: -0.12, yaw: (i - 1) * -0.25 });
      const rest = pose({ handR: [150, -300], handL: [-150, -300], mouth: 'grim', brow: 0.5, yaw: (i - 1) * -0.25 });
      const dn = pose({ handR: [190, -90], handL: [-130, -330], mouth: 'shout', brow: 1, lean: 0.28, crouch: 0.3, yaw: (i - 1) * -0.25 });
      let P = lerpPose(rest, up, back(wind)); P = lerpPose(P, dn, easeIn(slam));
      const S = ss[i];
      const j = drawActor(c, x, ys[i], S, P, LOOKS.warrior, { t, light: { dir: i === 0 ? 1 : -1, amt: 0.9 + hit * 0.6 }, holdL: holdTorch({ t, s: 0.8, tilt: -0.35 * (i === 0 ? -1 : 1), seed: i }) });
      const G = [x + 90 * S, ys[i] - 60 * S];
      if (u < 0.48) {
        const rel = seg(u, 0.43, 0.48);
        drawJar(c, lerp(j.handR[0], G[0], rel), lerp(j.handR[1] - 110, G[1], rel), 0.9 * S, { rot: rel * 2 });
      } else {
        glow(c, G[0], G[1], 420 * Math.min(1, hit * 3), '255,170,60', 0.85 * (1 - hit * 0.5));
        burstRays(c, G[0], G[1], 50, 640 * (1 - (1 - hit) ** 3), 16, i, '#ffb703', (1 - seg(hit, 0.1, 0.55)), { seed: i + 2 });
        shards(c, G[0], G[1], hit, { n: 10, size: 1.0, seed: i * 7, spread: 700, gravity: 1100 });
      }
    });
    embers(c, 1080, 1920, t, { n: 24 });
    vignette(c, 1080, 1920, 0.5);
    flash(c, (u > 0.48 ? 1 - seg(u, 0.48, 0.52) : 0) * 0.7);
  }, { zoom: lerp(1.0, 1.05, u) + (u > 0.48 ? 0.05 * Math.exp(-(u - 0.48) * 8) : 0), x: 540, y: 1050, shake });
}
