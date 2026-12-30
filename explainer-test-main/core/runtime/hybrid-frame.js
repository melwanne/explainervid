/**
 * Reusable Hybrid Illustrated-Keyframe + Canvas 2D Motion Layer.
 * Loads a high-res illustrated keyframe image and animates it inside explainervid
 * with smooth camera zoom/pan, Dutch tilt, shake, volumetric light dust motes,
 * impact flashes, and warm vignette.
 */
import { clamp, mix, noise } from './rough-bible.js';

const imageCache = new Map();
let painterlyCanvas = null;

function getPainterlyTexture(W, H) {
  if (painterlyCanvas && painterlyCanvas.width === 270 && painterlyCanvas.height === 480) return painterlyCanvas;
  const o = document.createElement('canvas');
  o.width = 270;
  o.height = 480;
  const x = o.getContext('2d');
  // Base warm neutral midtone for soft-light/overlay blending
  x.fillStyle = '#827c72';
  x.fillRect(0, 0, o.width, o.height);
  // Subtle diagonal gouache brush strokes
  for (let i = 0; i < 420; i++) {
    const px = ((i * 73) % 290) - 10;
    const py = ((i * 131) % 500) - 10;
    const len = 14 + (i % 7) * 5;
    const light = i % 2 === 0;
    x.strokeStyle = light ? 'rgba(255, 245, 224, 0.14)' : 'rgba(28, 20, 16, 0.14)';
    x.lineWidth = 1.5 + (i % 4) * 1.1;
    x.lineCap = 'round';
    x.beginPath();
    x.moveTo(px, py);
    x.lineTo(px + len * 0.72, py - len * 0.55 + Math.sin(i) * 4);
    x.stroke();
  }
  // Fine watercolor paper tooth speckles
  for (let i = 0; i < 1600; i++) {
    const px = (i * 97 + (i % 13) * 17) % o.width;
    const py = (i * 193 + (i % 7) * 29) % o.height;
    x.fillStyle = i % 3 === 0 ? 'rgba(255, 248, 232, 0.12)' : 'rgba(24, 18, 14, 0.10)';
    x.fillRect(px, py, 2, 2);
  }
  painterlyCanvas = o;
  return o;
}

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
 * optional hand-painted paper/brush texture, drifting golden dust motes,
 * warm pulsing light glow, and subtle vignette.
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
  painterly = false,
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
  if (painterly) c.filter = 'saturate(1.06) contrast(1.03) sepia(0.08)';
  c.translate(W * 0.5 + panX * u + sx, H * 0.5 + panY * u + sy);
  c.rotate(tilt);
  c.drawImage(img, -dw * 0.5, -dh * 0.5, dw, dh);
  c.restore();

  // Hand-painted gouache brush-stroke & watercolor paper grain pass
  if (painterly) {
    const tex = getPainterlyTexture(W, H);
    c.save();
    c.globalCompositeOperation = 'overlay';
    c.globalAlpha = 0.28;
    c.drawImage(tex, 0, 0, W, H);
    c.globalCompositeOperation = 'multiply';
    c.globalAlpha = 0.10;
    c.fillStyle = '#e8cfa0';
    c.fillRect(0, 0, W, H);
    c.restore();
  }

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
  v.addColorStop(1, 'rgba(12,9,12,0.44)');
  c.fillStyle = v;
  c.fillRect(0, 0, W, H);

  if (flash > 0.01) {
    c.fillStyle = `rgba(255, 248, 220, ${clamp(flash).toFixed(3)})`;
    c.fillRect(0, 0, W, H);
  }
  return true;
}
