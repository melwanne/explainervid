/**
 * Scene 2 — Matches reference `0:08` framing!
 * Stone canyon framing walls left & right with amber inner rim, layered jagged fire/shock burst,
 * and huge over-the-back David standing calm in front of the towering Goliath silhouette!
 */
import {
  tools, drawWarmBackdrop, drawStoneFrame, drawJaggedBurst, drawDavidBack, loomingLord, goliathHelm,
  roughShot, GOLIATH_LORD_COL, mix, clamp,
} from './dg-art.js';

export function draw(c, { t: now, length, W, H }) {
  const t = Math.floor(now * 24 + 0.001) / 24;
  const u = clamp(t / Math.max(length, 0.1));
  const T = tools(c);

  roughShot(c, { t, W, H }, () => {
    drawWarmBackdrop(c, T, 's2', { W: 1080, H: 1920, mode: 'amber', t });
    drawJaggedBurst(c, T, 540, 680, 620, t, { spikes: 22, seed: 5 });
    // Towering Goliath looming right through the glowing valley opening
    c.save();
    c.translate(540, 1280);
    c.scale(0.84, 0.84);
    loomingLord(c, {
      t,
      raise: 0.8 + 0.2 * u,
      nib: 1.0,
      col: GOLIATH_LORD_COL,
      helm: goliathHelm,
      burn: 1.1,
      hand: true,
    });
    c.restore();
    // Dark stone framing walls left & right + diagonal sunlit ground streaks!
    drawStoneFrame(c, T, { W: 1080, H: 1920, gap: 118, floorY: 1470 });
    // Over-the-back heroic David standing firm facing the giant (exact `0:08` scale!)
    drawDavidBack(c, T, 540, 1520, 1.02, { t, spin: null, raise: 0.65 + 0.25 * u });
  }, { zoom: mix(1.0, 1.08, u), x: 540, y: 980 });
}
