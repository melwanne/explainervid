/**
 * Scene 3: "Blind and chained, they mocked his weakness."
 * Hybrid Illustrated Keyframe + Canvas 2D slow dramatic push-in, drifting torchlight embers & subtle breathing glow.
 */
import { drawHybridFrame } from '../../core/runtime/hybrid-frame.js';
import { clamp } from './sp-art.js';

export function draw(c, { t: now, length, W, H }) {
  const t = Math.floor(now * 24 + 0.001) / 24;
  const u = clamp(t / Math.max(length, 0.1));
  drawHybridFrame(c, {
    src: './assets/scene-3.jpg',
    t, u, W, H,
    zoomFrom: 1.0,
    zoomTo: 1.10,
    panX: 12,
    panY: -22,
    pulse: 0.11,
    dustCount: 24,
    dustCol: '#ffb703',
  });
}
