/**
 * Scene 7 — Full-bleed heavy collapse over warm amber painted valley: spearhead falls & plants,
 * colossal Goliath crashes into jagged ground cracks, shards & huge billowing dust burst!
 */
import {
  tools, drawWarmBackdrop, drawJaggedBurst, duelist, poseAt, weaponHead, cracks, shards, burst, roughDust,
  roughShot, GOLIATH_LOOK, HURT, mix, clamp,
} from './dg-art.js';

export function draw(c, { t: now, length, W, H }) {
  const t = Math.floor(now * 24 + 0.001) / 24;
  const u = clamp(t / Math.max(length, 0.1));
  const T = tools(c);
  const Y = 1480;
  const SPOT = 680;
  const gPose = poseAt(HURT.person, [[0, 'hit'], [0.18, 'thrown'], [0.36, 'reel'], [0.46, 'sag'], [0.56, 'down'], [1, 'down']], u);
  const f = clamp(u / 0.52);

  roughShot(c, { t, W, H }, () => {
    drawWarmBackdrop(c, T, 's7', { W: 1080, H: 1920, mode: 'amber', t });
    drawJaggedBurst(c, T, SPOT, 1280, mix(260, 620, clamp((u - 0.3) / 0.7)), t, { spikes: 20, seed: 19 });
    T.fill('M-200 1480H1280V2200H-200Z', '#2b2524');
    T.stain(-200, 1480, 1480, 720, 0.9);

    const landX = SPOT - 340;
    if (f < 1 && -1050 + 1000 * f * f < -60) {
      weaponHead(T, mix(SPOT - 120, landX, f), Y - 1050 + 1000 * f * f, -0.4 + 10 * f, 'spear', GOLIATH_LOOK, { s: 1.4 });
    } else {
      const wobble = 0.14 * Math.exp(-(u - 0.52) * 8) * Math.sin((u - 0.52) * 42);
      weaponHead(T, landX, Y - 64, 1.75 + wobble, 'spear', GOLIATH_LOOK, { s: 1.4 });
      roughDust(T, landX, Y, clamp((u - 0.48) / 0.45), { s: 1.4, col: '#d97a29', seed: 8, n: 14 });
    }

    if (u > 0.46) {
      const after = clamp((u - 0.46) / 0.54);
      cracks(T, SPOT, Y + 12, after, '#fff4c2', { n: 10, s: 1.0 });
      shards(T, SPOT, Y - 30, Y, after, ['#120e12', '#ffb703'], { n: 32, stones: 16 });
      burst(T, SPOT, Y, after, { s: 2.5, col: '#ffb703', seed: 17, n: 26 });
      roughDust(T, SPOT, Y, after, { s: 2.6, col: '#c8501c', seed: 31, n: 28 });
    }

    c.save();
    c.translate(SPOT, Y);
    c.scale(-1.26, 1.26);
    duelist(c, gPose, t, GOLIATH_LOOK, { snapped: true, armed: false });
    c.restore();
  }, { x: 540, y: Y - 480, zoom: mix(0.96, 0.86, u), tilt: mix(-0.04, 0.01, u), shake: u > 0.48 ? 38 * Math.exp(-(u - 0.48) * 7.5) : 4 });
}
