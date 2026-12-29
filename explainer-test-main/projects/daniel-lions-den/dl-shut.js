/**
 * Scene 6 — EXTREME MACRO DUTCH-TILT JAW SEAL (`drawJawMacro`)!
 * Directly answers "Why the Lions Never Attacked": radiant golden-turquoise light snaps roaring fangs SHUT!
 */
import { tools, drawWarmBackdrop, drawJaggedBurst, roughShot, mix, clamp } from '../../core/runtime/rough-bible.js';
import { drawJawMacro } from '../../core/characters/rough-lion.js';

export function draw(c, { t: now, length, W, H }) {
  const t = Math.floor(now * 24 + 0.001) / 24;
  const u = clamp(t / Math.max(length, 0.1));
  const T = tools(c);
  const shut = clamp((u - 0.18) / 0.44);

  roughShot(c, { t, W, H }, () => {
    drawWarmBackdrop(c, T, 'dl6v2', { W: 1080, H: 1920, mode: 'divine', t });
    drawJaggedBurst(c, T, 560, 960, 680, t, { cols: ['#1d3557', '#48cae4', '#ffb703', '#fff7dc'], spikes: 26, seed: 22 });
    drawJawMacro(c, 540, 980, mix(1.24, 1.38, u), {
      t,
      jawOpen: mix(0.75, 0.0, shut),
      shutGlow: shut,
    });
  }, { zoom: mix(1.0, 1.1, u), x: 540, y: 960, tilt: mix(-0.08, 0.0, shut), shake: shut > 0.7 ? 14 * Math.exp(-(u - 0.62) * 8) : 0 });
}
