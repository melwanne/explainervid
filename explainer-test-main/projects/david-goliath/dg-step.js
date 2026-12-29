/**
 * Scene 5 — Full-bleed dual confrontation: David stepping forward large in foreground left
 * vs. colossal bronze Goliath swinging his spear down in right against fiery jagged bursts!
 */
import {
  tools, drawWarmBackdrop, drawJaggedBurst, duelist, poseAt, rush, roughSling, roughDust,
  roughShot, DAVID_LOOK, GOLIATH_LOOK, STRIKES, HURT, mix, clamp,
} from './dg-art.js';

export function draw(c, { t: now, length, W, H }) {
  const t = Math.floor(now * 24 + 0.001) / 24;
  const u = clamp(t / Math.max(length, 0.1));
  const T = tools(c);
  const Y = 1480;
  const dPose = poseAt(STRIKES.leap.poses, [[0, 2], [0.45, 3], [1, 4]], u);
  const gPose = poseAt(HURT.person, [[0, 'stand'], [0.4, 'raise'], [0.95, 'chop']], u);

  roughShot(c, { t, W, H }, () => {
    drawWarmBackdrop(c, T, 's5', { W: 1080, H: 1920, mode: 'clash', t });
    drawJaggedBurst(c, T, 600, 740, 680, t, { spikes: 22, seed: 11 });
    rush(T, { x0: -200, x1: 1300, y0: 260, y1: Y - 80 }, t, ['#120e12', '#ffb703'], { n: 32, a: -0.05, seed: 8 });
    T.fill('M-200 1480H1280V2200H-200Z', '#2b2524');
    T.stain(-200, 1480, 1480, 720, 0.85);

    c.save();
    c.translate(880, Y);
    c.scale(-1.26, 1.26);
    duelist(c, gPose, t, GOLIATH_LOOK, { nib: 0.95 });
    c.restore();

    c.save();
    c.translate(mix(140, 380, u), Y + 12);
    c.scale(1.02, 1.02);
    roughDust(T, -120, 0, clamp(u * 1.6), { s: 1.7, col: '#d97a29', seed: 9, n: 18 });
    duelist(c, dPose, t, DAVID_LOOK, { armed: false, nib: 0.95 });
    roughSling(T, dPose.g[0], dPose.g[1], t * 18, { rx: 230, ry: 98, stoneR: 22, smearSpan: 1.9 });
    c.restore();
  }, { zoom: mix(0.95, 1.08, u), x: 540, y: 980, tilt: mix(0.02, 0.06, u), shake: 6 });
}
