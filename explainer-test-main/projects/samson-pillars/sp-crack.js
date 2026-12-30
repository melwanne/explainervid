/**
 * Scene 6: "Twin stone bases sheared off their footings."
 * Hybrid Illustrated Keyframe + heavy shear shockwave shake & impact flash.
 */
import { drawHybridFrame } from '../../core/runtime/hybrid-frame.js';
import { clamp } from './sp-art.js';

export function draw(c, { t: now, length, W, H }) {
  const t = Math.floor(now * 24 + 0.001) / 24;
  const u = clamp(t / Math.max(length, 0.1));
  const snap = u > 0.62 ? Math.exp(-(u - 0.62) * 7) : 0;
  drawHybridFrame(c, {
    src: './assets/scene-6.jpg',
    t, u, W, H,
    zoomFrom: 1.03,
    zoomTo: 1.16,
    panX: 0,
    panY: 32,
    shake: 24 * snap + 6 * u,
    pulse: 0.12,
    flash: 0.45 * snap,
    dustCount: 36,
    dustCol: '#ffe6aa',
  });
}
