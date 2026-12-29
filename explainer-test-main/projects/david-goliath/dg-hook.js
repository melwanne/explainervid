/**
 * Scene 1 — Matches reference `0:02` directly!
 * Full-bleed warm amber backdrop, colossal `loomingLord()` Goliath filling 88% of the frame
 * with raised armored hand & glowing open brow gap — then snaps straight into David's fierce `eyeShot()`!
 */
import {
  tools, drawWarmBackdrop, loomingLord, goliathHelm, drawJaggedBurst, eyeShot, duelist, blend,
  roughShot, GOLIATH_LORD_COL, GOLIATH_LOOK, DAVID_LOOK, HURT, mix, clamp,
} from './dg-art.js';

export function draw(c, { t: now, length, W, H }) {
  const t = Math.floor(now * 24 + 0.001) / 24;
  const u = clamp(t / Math.max(length, 0.1));
  const T = tools(c);

  if (u < 0.62) {
    const v = u / 0.62;
    roughShot(c, { t, W, H }, () => {
      drawWarmBackdrop(c, T, 's1', { W: 1080, H: 1920, mode: 'amber', t });
      drawJaggedBurst(c, T, 540, 740, 560, t, { cols: ['#8c2419', '#c8501c', '#f29f30'], spikes: 18, seed: 2 });
      // Colossal boss framing filling 90% of the screen (exact `0:02` composition!)
      c.save();
      c.translate(540, 1980);
      c.scale(1.18, 1.18);
      loomingLord(c, {
        t,
        raise: clamp(0.65 + v * 0.35),
        nib: 0.9,
        col: GOLIATH_LORD_COL,
        helm: goliathHelm,
        burn: 1.0,
        hand: true,
      });
      c.restore();
    }, { zoom: mix(1.0, 1.1, v), x: 540, y: 1020 });
  } else {
    const v = (u - 0.62) / 0.38;
    roughShot(c, { t, W, H }, () => {
      eyeShot(T, t, v, DAVID_LOOK, (g, light) => {
        g.save();
        g.scale(-1.12, 1.12);
        duelist(g, blend(HURT.person.wake, HURT.person.raise, clamp(v * 1.4)), t, {
          ...GOLIATH_LOOK,
          body: light, behind: '#120e12', lit: '#120e12', skin: light, shade: light,
          hairs: light, steel: light, boot: light, red: light, edge: light,
        }, { nib: 2 });
        g.restore();
      }, { light: '#ffd98a' });
    }, { zoom: mix(1.0, 1.08, v), x: 540, y: 960 });
  }
}
