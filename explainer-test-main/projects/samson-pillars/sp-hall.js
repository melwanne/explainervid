/**
 * Scene 2: "A massive crowded roof rested overhead."
 * Hybrid Illustrated Keyframe + Canvas 2D animated zoom, drifting golden dust motes & warm torch flicker.
 */
import { drawHybridFrame } from '../../core/runtime/hybrid-frame.js';
import { clamp } from './sp-art.js';

export function draw(c, { t: now, length, W, H }) {
  const t = Math.floor(now * 24 + 0.001) / 24;
  const u = clamp(t / Math.max(length, 0.1));
  drawHybridFrame(c, {
    src: './assets/scene-2.jpg',
    t, u, W, H,
    zoomFrom: 1.02,
    zoomTo: 1.13,
    panX: 0,
    panY: 36,
    pulse: 0.09,
    dustCount: 28,
  });
}
