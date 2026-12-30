/**
 * Scene 7: "The heavy cedar roof snapped and collapsed."
 * Hybrid Illustrated Keyframe + rumbling camera shake & falling dust clouds.
 */
import { drawHybridFrame } from '../../core/runtime/hybrid-frame.js';
import { clamp } from './sp-art.js';

export function draw(c, { t: now, length, W, H }) {
  const t = Math.floor(now * 24 + 0.001) / 24;
  const u = clamp(t / Math.max(length, 0.1));
  const crash = u > 0.28 ? Math.exp(-(u - 0.28) * 5) : 0;
  drawHybridFrame(c, {
    src: './assets/scene-7.jpg',
    t, u, W, H,
    zoomFrom: 1.04,
    zoomTo: 1.14,
    panX: -14,
    panY: 38,
    tilt: 0.015,
    shake: 18 * crash + 8 * (1 - u * 0.4),
    pulse: 0.09,
    flash: 0.2 * crash,
    dustCount: 38,
    dustCol: '#e8d5b8',
  });
}
