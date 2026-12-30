/** Scene 8 — "Courage and obedience outshine impossible odds."  HEROIC LOW-ANGLE DAWN: Gideon & the 300 stand in golden light. */
import { shot, bg, prog, drawActor, pose, lerpPose, LOOKS, holdTorch, drawHorn, glow, burstRays, ridge, vignette, embers, seg, lerp, smooth, back } from './gd-kit.js';

export function draw(c, { t: now, length, W, H }) {
  const { t, u } = prog(now, length);
  shot(c, { t, W, H }, () => {
    bg(c, (w, h) => {
      const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#355a7e'); g.addColorStop(0.35, '#e9a35a'); g.addColorStop(0.55, '#ffd27a'); g.addColorStop(1, '#3a2a2c');
      c.fillStyle = g; c.fillRect(0, 0, w, h);
    });
    const sunY = lerp(1230, 1000, smooth(u));
    glow(c, 540, sunY, 1100, '255,214,140', 0.75);
    burstRays(c, 540, sunY, 120, 1700, 26, u * 0.3, 'rgba(255,236,170,.22)', 1, { seed: 3, wide: 0.05 });
    c.beginPath(); c.arc(540, sunY, 150, 0, 6.3); c.fillStyle = '#fff4c8'; c.fill(); c.lineWidth = 7; c.strokeStyle = '#120e12'; c.stroke();
    ridge(c, 1080, 1360, 50, '#3a2a2c', { seed: 9, rim: '#ffd27a' });
    // the valley behind: empty tents
    // the 300 in a V formation, arms raised
    const row = [[-2, 0.78], [2, 0.78], [-1, 0.9], [1, 0.9]];
    for (const [k, s] of [[-3, 0.62], [3, 0.62], [-2, 0.74], [2, 0.74], [-1, 0.86], [1, 0.86]]) {
      const lift = seg(u, 0.1 + Math.abs(k) * 0.06, 0.4 + Math.abs(k) * 0.06);
      const P = lerpPose(pose({ handR: [150, -260], mouth: 'smile', handL: [-150, -260] }), pose({ handR: [120, -700], handL: [-120, -690], mouth: 'shout', brow: 0.6 }), back(lift));
      P.bob = Math.sin(t * 3 + k) * 3; P.yaw = -k * 0.12;
      drawActor(c, 540 + k * 235, 1760 - Math.abs(k) * 20, s * 1.25, P, LOOKS.warrior, { t: t + k, light: { dir: 1, amt: 0.8, shade: 0.6 }, holdR: holdTorch({ t: t + k, s: 1.0, seed: k + 4 }), holdL: (cx, j) => { /* jar-less cheer */ } });
    }
    // Gideon front and center, torch high, horn at hip, proud
    const rise = seg(u, 0.05, 0.4);
    const P = lerpPose(pose({ mouth: 'grim', handR: [150, -280], handL: [-150, -250], brow: 0.3 }), pose({ mouth: 'smile', handR: [135, -720], handL: [-110, -300], lean: -0.03, brow: -0.2, yaw: 0.0 }), back(rise));
    P.bob = Math.sin(t * 2.4) * 4; P.wind = 1.2;
    drawActor(c, 540, 2110, 2.05, P, LOOKS.gideon, { t, light: { dir: 1, amt: 0.9, shade: 0.5 }, holdR: holdTorch({ t, s: 1.1 }) });
    embers(c, 1080, 1920, t, { n: 26, col: '#fff0b0' });
    vignette(c, 1080, 1920, 0.35);
  }, { zoom: lerp(1.0, 1.08, u), x: 540, y: 1050 });
}
