/**
 * Scene 4: "Its entire weight hung on two pillars."
 * Hybrid Illustrated Keyframe + slow worm's-eye tilt-up zoom & sunlit dust motes.
 */
import { drawHybridFrame } from '../../core/runtime/hybrid-frame.js';
import { clamp } from './sp-art.js';

export function draw(c, { t: now, length, W, H }) {
  const t = Math.floor(now * 24 + 0.001) / 24;
  const u = clamp(t / Math.max(length, 0.1));
  drawHybridFrame(c, {
    src: './assets/scene-4.jpg',
    t, u, W, H,
    zoomFrom: 1.02,
    zoomTo: 1.12,
    panX: 0,
    panY: -40,
    pulse: 0.10,
    dustCount: 30,
  });
}
