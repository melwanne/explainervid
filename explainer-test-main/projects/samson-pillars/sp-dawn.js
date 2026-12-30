/**
 * Scene 8: "Even at your lowest, one prayer restores your strength."
 * Hybrid Illustrated Keyframe + peaceful slow crane zoom-out & luminous dawn motes.
 */
import { drawHybridFrame } from '../../core/runtime/hybrid-frame.js';
import { clamp } from './sp-art.js';

export function draw(c, { t: now, length, W, H }) {
  const t = Math.floor(now * 24 + 0.001) / 24;
  const u = clamp(t / Math.max(length, 0.1));
  drawHybridFrame(c, {
    src: './assets/scene-8.jpg',
    t, u, W, H,
    zoomFrom: 1.10,
    zoomTo: 1.01,
    panX: 0,
    panY: -18,
    pulse: 0.11,
    dustCount: 26,
    dustCol: '#fff3c4',
  });
}
