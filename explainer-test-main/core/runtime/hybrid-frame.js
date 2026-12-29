/**
 * Reusable Hybrid Illustrated-Keyframe + Canvas 2D Motion Layer.
 * Loads a high-res illustrated keyframe image and animates it inside explainervid
 * with smooth camera zoom/pan, Dutch tilt, shake, volumetric light dust motes,
 * impact flashes, and warm vignette.
 */
import { clamp, mix, noise } from './rough-bible.js';

const imageCache = new Map();

export function loadKeyframe(src) {
  if (imageCache.has(src)) return imageCache.get(src);
  const entry = { img: new Image(), ready: false, failed: false, promise: null };
  entry.img.decoding = 'sync';
  entry.promise = new Promise(resolve => {
    entry.img.onload = () => { entry.ready = true; resolve(true); };
    entry.img.onerror = () => { entry.failed = true; resolve(false); };
  });
  if (typeof window !== 'undefined') {
    window.__HYBRID_PENDING = window.__HYBRID_PENDING || [];
    window.__HYBRID_PENDING.push(entry.promise);
  }
  entry.img.src = src;
  imageCache.set(src, entry);
  return entry;
}

/**
 * Draw a full-bleed 9:16 illustrated keyframe with animated camera move,
 * drifting golden dust motes, warm pulsing light glow, and subtle vignette.
 */
export function drawHybridFrame(c, {
  src,
  t = 0,
  u = 0,
  W = 1080,
  H = 1920,
  zoomFrom = 1.0,
  zoomTo = 1.12,
  panX = 0,
  panY = 0,
  tilt = 0,
  shake = 0,
  dustCount = 22,
  dustCol = '#ffda88',
  pulse = 0.08,
  flash = 0,
  fallback = null,
} = {}) {
  const entry = loadKeyframe(src);
  if (!entry.ready || !entry.img.naturalWidth) {
    if (fallback) fallback();
    return false;
  }

  const img = entry.img;
  const cover = Math.max(W / img.naturalWidth, H / img.naturalHeight);
  const z = mix(zoomFrom, zoomTo, clamp(u));
  const dw = img.naturalWidth * cover * z;
  const dh = img.naturalHeight * cover * z;
  const sx = shake * Math.sin(t * 47);
  const sy = shake * Math.cos(t * 53);

  c.save();
  c.translate(W * 0.5 + panX * u + sx, H * 0.5 + panY * u + sy);
  c.rotate(tilt);
  c.drawImage(img, -dw * 0.5, -dh * 0.5, dw, dh);
  c.restore();

  // Warm breathing torch/sunlight glow overlay
  if (pulse > 0) {
    const a = pulse * (0.65 + 0.35 * Math.sin(t * 3.1));
    const g = c.createRadialGradient(W * 0.52, H * 0.32, 40, W * 0.5, H * 0.45, H * 0.65);
    g.addColorStop(0, `rgba(255, 210, 120, ${a.toFixed(3)})`);
    g.addColorStop(1, 'rgba(20, 14, 18, 0)');
    c.fillStyle = g;
    c.fillRect(0, 0, W, H);
  }

  // Drifting golden dust motes for living anime motion
  c.save();
  for (let i = 0; i < dustCount; i++) {
    const px = ((i * 197 + t * (18 + (i % 5) * 7)) % (W + 80)) - 40;
    const py = ((i * 311 - t * (26 + (i % 4) * 9)) % (H + 80) + (H + 80)) % (H + 80) - 40;
    const r = 1.6 + (i % 4) * 1.1;
    const alpha = 0.25 + 0.35 * Math.abs(Math.sin(t * 2.2 + i + noise(i, 3)));
    c.globalAlpha = alpha;
    c.fillStyle = dustCol;
    c.beginPath();
    c.arc(px, py, r, 0, Math.PI * 2);
    c.fill();
  }
  c.restore();

  // Subtle cinematic edge vignette
  const v = c.createRadialGradient(W * 0.5, H * 0.5, W * 0.35, W * 0.5, H * 0.5, H * 0.62);
  v.addColorStop(0, 'rgba(0,0,0,0)');
  v.addColorStop(1, 'rgba(12,9,12,0.42)');
  c.fillStyle = v;
  c.fillRect(0, 0, W, H);

  if (flash > 0.01) {
    c.fillStyle = `rgba(255, 248, 220, ${clamp(flash).toFixed(3)})`;
    c.fillRect(0, 0, W, H);
  }
  return true;
}
