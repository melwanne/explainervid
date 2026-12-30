/**
 * Gideon scene kit — thin glue over the readable toon rig (core/runtime/toon-actors.js + toon-world.js).
 * Canvas 2D only ($0). Every scene draws in a 1080x1920 world and is scaled to the frame by shot().
 */
export * from '../../core/runtime/toon-actors.js';
export * from '../../core/runtime/toon-world.js';
import { INK, clamp, seg } from '../../core/runtime/toon-actors.js';
import { camera } from '../../core/runtime/toon-world.js';

export const q = t => Math.floor(t * 24 + 0.001) / 24;
export function prog(now, length) { const t = q(now); return { t, u: clamp(t / Math.max(length, 0.1)) }; }

/** Frame wrapper: scales the 1080x1920 world to W x H, then applies the stepped camera. */
export function shot(c, { t, W, H }, fn, cam = {}) {
  const k = W < H ? W / 1080 : H / 1920;
  c.save(); c.fillStyle = INK; c.fillRect(0, 0, W, H);
  c.translate((W - 1080 * k) / 2, (H - 1920 * k) / 2); c.scale(k, k);
  camera(c, { t, W: 1080, H: 1920 }, fn, cam);
  c.restore();
}
/** Overscanned background so zoom/tilt/shake never show the edge. */
export function bg(c, fn) { c.save(); c.translate(-360, -420); fn(1800, 2760); c.restore(); }
export const flash = (c, a, col = '255,244,214') => { if (a <= 0.01) return; c.fillStyle = `rgba(${col},${clamp(a)})`; c.fillRect(-400, -400, 1900, 2800); };
export { seg, clamp };
