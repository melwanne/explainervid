import { clamp } from './motion.js';

/** Shade a filled silhouette in its own coordinates, before drawing facial features.
 * Light moves across stationary cuts. Angle zero lights the right edge, in radians.
 */
export function drawEngraving(ctx, path, { x, y, w, h }, {
  angle = -0.35, strength = 0.6, rim = '#ffc369', seed = 0, detail = 1,
} = {}) {
  if (!(strength > 0 && w > 0 && h > 0)) return;
  const dx = Math.cos(angle), dy = Math.sin(angle);
  const cx = x + w / 2, cy = y + h / 2;
  const r = Math.hypot(dx * w, dy * h) / 2;
  const ramp = () => ctx.createLinearGradient(cx - r*dx, cy - r*dy, cx + r*dx, cy + r*dy);
  ctx.save();
  try {
    ctx.clip(path);
    ctx.globalAlpha *= clamp(strength, 0, 1);
    const wash = ramp();
    wash.addColorStop(0, '#0d0813ea');
    wash.addColorStop(0.42, '#170e1e65');
    wash.addColorStop(0.68, '#371c1800');
    wash.addColorStop(1, '#ffa94655');
    ctx.fillStyle = wash;
    ctx.fillRect(x, y, w, h);

    // Two pressure-tapered cuts. The short crossing strokes die out first.
    const cuts = new Path2D();
    for (let pass = 0; pass < 2; pass++) {
      const count = Math.round((pass ? 14 : 27) * clamp(detail, 0, 1));
      for (let i = 0; i < count; i++) {
        const u = (i + 0.5) / count;
        const jitter = Math.sin(i * 73.37 + seed + pass * 8);
        const px = x + w * (u + jitter * 0.005);
        const py = y + h * (pass ? 0.68 : 0.56) + h * (0.13 * Math.sin(Math.PI*u) + jitter*0.024);
        const len = h * (0.17 + 0.045 * jitter);
        const end = px + (pass ? -0.56 : 0.43) * len;
        const mid = (px + end) / 2 + w * 0.022;
        cuts.moveTo(px, py);
        cuts.quadraticCurveTo(mid, py + len/2, end, py + len);
        cuts.quadraticCurveTo(mid - w * 0.014, py + len/2, px, py);
      }
    }
    const ink = ramp();
    ink.addColorStop(0, '#100913');
    ink.addColorStop(0.55, '#10091300');
    ctx.fillStyle = ink;
    ctx.fill(cuts);
    const edge = ramp();
    edge.addColorStop(0.72, 'transparent');
    edge.addColorStop(0.96, rim);
    ctx.strokeStyle = edge;
    ctx.lineWidth = Math.min(w, h) * 0.052;
    ctx.stroke(path);
  } finally {
    ctx.restore();
  }
}