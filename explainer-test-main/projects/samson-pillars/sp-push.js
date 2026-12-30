/**
 * Scene 5: "Samson gripped both columns and shoved outward."
 * Hybrid Illustrated Keyframe + straining camera shake & rising dust burst.
 */
import { drawHybridFrame } from '../../core/runtime/hybrid-frame.js';
import { clamp } from './sp-art.js';

export function draw(c, { t: now, length, W, H }) {
  const t = Math.floor(now * 24 + 0.001) / 24;
  const u = clamp(t / Math.max(length, 0.1));
  const strain = clamp((u - 0.15) / 0.65);
  drawHybridFrame(c, {
    src: './assets/scene-5.jpg',
    t, u, W, H,
    zoomFrom: 1.02,
    zoomTo: 1.14,
    panX: 16,
    panY: -10,
    shake: 10 * strain,
    pulse: 0.10,
    dustCount: 32,
    dustCol: '#ffda88',
  });
}
