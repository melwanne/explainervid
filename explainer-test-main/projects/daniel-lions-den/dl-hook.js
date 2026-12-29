/**
 * Scene 1 — Off-center right tight 3/4 roaring lion close-up anchored with neck off-edge!
 * Hook: "Locked in with hungry lions." (5 words, ~1.9s)
 */
import { tools, drawWarmBackdrop, drawJaggedBurst, roughShot, mix, clamp } from '../../core/runtime/rough-bible.js';
import { drawLionClose } from '../../core/characters/rough-lion.js';

export function draw(c, { t: now, length, W, H }) {
  const t = Math.floor(now * 24 + 0.001) / 24;
  const u = clamp(t / Math.max(length, 0.1));
  const T = tools(c);

  roughShot(c, { t, W, H }, () => {
    drawWarmBackdrop(c, T, 'dl1v2', { W: 1080, H: 1920, mode: 'clash', t });
    drawJaggedBurst(c, T, 720, 860, 580, t, { cols: ['#5e1812', '#b84218', '#ffb703'], spikes: 20, seed: 3 });
    // Pushed strongly off-center right, neck anchored off right edge!
    drawLionClose(c, 810, 990, mix(1.48, 1.66, u), {
      t,
      facing: -1,
      jawOpen: mix(0.55, 0.96, clamp(u * 1.4)),
      shutGlow: 0,
    });
  }, { zoom: mix(1.02, 1.12, u), x: 540, y: 960, tilt: -0.04, shake: u > 0.5 ? 10 * (u - 0.5) : 0 });
}
