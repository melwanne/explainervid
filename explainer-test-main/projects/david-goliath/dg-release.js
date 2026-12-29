/**
 * Scene 6 — Full-bleed sakuga blow: stark BLACK/WHITE/RED impact frame with `inked()`, `rays()`,
 * `cracks()`, `shards()`, `inkFlash()`, and massive blazing stone streak — zero white pill!
 */
import {
  tools, duelist, poseAt, inked, rays, cracks, shards, roughStoneShot, roughShot, closed, inkFlash,
  DAVID_LOOK, GOLIATH_LOOK, STRIKES, HURT, mix, clamp,
} from './dg-art.js';

const BLACK = '#0b090b';
const RED = '#d3140c';
const WHITE = '#ffffff';

export function draw(c, { t: now, length, W, H }) {
  const t = Math.floor(now * 24 + 0.001) / 24;
  const u = clamp(t / Math.max(length, 0.1));
  const T = tools(c);
  const Y = 1480;
  const SPOT = 860;
  const HX = SPOT - 40;
  const HY = Y - 800;
  const dPose = STRIKES.thrust.poses[STRIKES.thrust.hit];

  if (u < 0.46) {
    const v = u / 0.46;
    roughShot(c, { t, W, H }, () => {
      T.fill('M-4000 -4000H7000V6000H-4000Z', BLACK);
      rays(T, HX, HY, 480, 28, WHITE, 3);
      c.save();
      c.translate(SPOT, Y);
      c.scale(-1.26, 1.26);
      duelist(c, HURT.person.chop, t, inked(GOLIATH_LOOK, 'dark'), { nib: 0.95 });
      c.restore();
      c.save();
      c.translate(210, Y);
      c.scale(0.98, 0.98);
      duelist(c, dPose, t, inked(DAVID_LOOK, 'dark'), { armed: false, nib: 0.95 });
      c.restore();
      roughStoneShot(T, 340, Y - 540, HX, HY, v, { flat: true, accent: RED });
    }, { x: 560, y: Y - 620, zoom: mix(1.06, 1.24, v), tilt: 0.08 });
  } else {
    const v = (u - 0.46) / 0.54;
    const gPose = poseAt(HURT.person, [[0, 'chop'], [0.15, 'hit'], [0.7, 'hit']], v);
    roughShot(c, { t, W, H }, () => {
      T.fill('M-4000 -4000H7000V6000H-4000Z', WHITE);
      rays(T, HX, HY, 960 - 120 * v, 32, BLACK, Math.floor(t * 12) % 3);
      T.fill(closed([[-4000, Y + 4], [SPOT - 320, Y], [SPOT - 60, Y + 46], [SPOT + 140, Y + 40], [SPOT + 400, Y - 4], [7000, Y - 6], [7000, 6000], [-4000, 6000]]), BLACK);
      cracks(T, SPOT - 40, Y + 44, v, WHITE);
      c.save();
      c.translate(SPOT, Y);
      c.scale(-1.28, 1.28);
      duelist(c, gPose, t, inked(GOLIATH_LOOK, 'hit'), { snapped: true });
      c.restore();
      c.save();
      c.translate(200, Y);
      c.scale(0.98, 0.98);
      duelist(c, dPose, t, inked(DAVID_LOOK, 'hit'), { armed: false });
      c.restore();
      roughStoneShot(T, 340, Y - 540, HX, HY, 1.0, { flat: true, accent: RED });
      shards(T, HX, HY, Y, v, [BLACK, RED], { n: 68, stones: 26 });
    }, { x: 560, y: Y - 600, zoom: mix(1.02, 0.80, 1 - (1 - v) ** 4), tilt: mix(0.05, -0.02, v), shake: 56 * Math.exp(-v * 6.5) });
    if (v < 0.14) inkFlash(c, v * 1.6, { cols: ['#14100f', '#a32a1f', '#efe3c6'], cuts: [0.22, 0.48] });
  }
}
