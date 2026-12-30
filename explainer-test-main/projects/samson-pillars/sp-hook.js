/**
 * Scene 1: "One blind man braced three thousand."
 * Hybrid Illustrated Keyframe + dynamic punch-in zoom, impact shake & golden fracture flash.
 */
import { drawHybridFrame } from '../../core/runtime/hybrid-frame.js';
import { clamp } from './sp-art.js';

export function draw(c, { t: now, length, W, H }) {
  const t = Math.floor(now * 24 + 0.001) / 24;
  const u = clamp(t / Math.max(length, 0.1));
  const hit = u > 0.12 ? Math.exp(-(u - 0.12) * 8) : 0;
  drawHybridFrame(c, {
    src: './assets/scene-1.jpg',
    t, u, W, H,
    zoomFrom: 1.03,
    zoomTo: 1.15,
    panX: -18,
    panY: 12,
    tilt: -0.02,
    shake: 18 * hit,
    pulse: 0.12,
    flash: 0.28 * hit,
    dustCount: 28,
    dustCol: '#ffb703',
  });
}
