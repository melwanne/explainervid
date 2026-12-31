/**
 * Bitter Water at Marah (Exodus 15:22–25) — Trial #3 kit (Canvas 2D, $0).
 * Keeps our fourth-man-fire Canvas 2D rig + adds @holystories_tv top-center scripture banners.
 */
export * from '../../core/runtime/toon-actors.js';
export * from '../../core/runtime/toon-world.js';
import { INK, clamp, seg } from '../../core/runtime/toon-actors.js';
import { camera, glow, burstRays } from '../../core/runtime/toon-world.js';

export const BW_LOOKS = {
  moses: {
    skin: '#c4895c', skinDark: '#8c5736', robe: '#e8dcc2', robeDark: '#b8a582', sash: '#8a4326', cloak: '#6b4a33',
    hair: '#696059', beard: '#857a71', headcloth: '#efe4cc', cord: '#4a3222', sleeve: '#e8dcc2', sandal: '#4a2e1c',
    beardLen: 1.3, beardStyle: 'long', headStyle: 'hair', build: 1.08, height: 1.06, faceWidth: 0.96, cloakOn: true, helmet: null,
  },
  traveler: {
    skin: '#b87c4e', skinDark: '#824f2d', robe: '#486075', robeDark: '#2c3d4d', sash: '#c47b3a', cloak: '#354859',
    hair: '#1e140e', beard: '#1e140e', headcloth: '#d9caa6', cord: '#5a3822', sleeve: '#486075', sandal: '#462b19',
    beardLen: 0, beardStyle: 'none', headStyle: 'curly', build: 0.88, height: 0.9, faceWidth: 1.04, cloakOn: false, helmet: null,
  },
  elder: {
    skin: '#c2885b', skinDark: '#8a5635', robe: '#7a4b38', robeDark: '#523022', sash: '#d1a34b', cloak: '#4f3126',
    hair: '#3e3630', beard: '#4a403a', headcloth: '#dfd0ad', cord: '#8a4a24', sleeve: '#7a4b38', sandal: '#4a2d1b',
    beardLen: 0.5, beardStyle: 'short', headStyle: 'turban', build: 1.18, height: 0.96, faceWidth: 1.1, cloakOn: true, helmet: null,
  },
};

export const q = t => Math.floor(t * 24 + 0.001) / 24;
export function prog(now, length) { const t = q(now); return { t, u: clamp(t / Math.max(length, 0.1)) }; }

export function shot(c, { t, W, H }, fn, cam = {}) {
  const k = W < H ? W / 1080 : H / 1920;
  c.save(); c.fillStyle = INK; c.fillRect(0, 0, W, H);
  c.translate((W - 1080 * k) / 2, (H - 1920 * k) / 2); c.scale(k, k);
  camera(c, { t, W: 1080, H: 1920 }, fn, cam);
  c.restore();
}

export function bg(c, fn) { c.save(); c.translate(-360, -420); fn(1800, 2760); c.restore(); }

/** Clean top-center scripture callout banner (@holystories_tv trial format). */
export function drawVerseBanner(c, ref, quote = '', a = 1) {
  if (a <= 0.02) return;
  c.save(); c.globalAlpha = a; c.textAlign = 'center';
  const y = 260;
  const boxW = quote ? 760 : 420;
  const boxH = quote ? 116 : 64;
  c.fillStyle = 'rgba(18,14,18,0.72)';
  c.strokeStyle = 'rgba(255,204,112,0.85)';
  c.lineWidth = 4;
  c.beginPath(); c.roundRect(540 - boxW / 2, y - 42, boxW, boxH, 16); c.fill(); c.stroke();
  c.fillStyle = '#ffd478';
  c.font = '700 30px Georgia, serif';
  c.fillText(ref, 540, y);
  if (quote) {
    c.fillStyle = '#fff8ea';
    c.font = 'italic 27px Georgia, serif';
    c.fillText(quote, 540, y + 48);
  }
  c.restore();
}

/** Shepherd's wooden staff held in hand. */
export const holdStaff = ({ len = 560, rot = 0.05 } = {}) => (c, j) => {
  c.save(); c.translate(j.x, j.y); c.rotate(rot);
  c.fillStyle = '#6c4728'; c.strokeStyle = INK; c.lineWidth = 7;
  c.beginPath(); c.roundRect(-10, -len * 0.55, 20, len, 10); c.fill(); c.stroke();
  c.restore();
};

/** Desert oasis water pool: sweetness 0 = murky bitter green-brown, 1 = sparkling turquoise-gold. */
export function drawPool(c, cx, cy, rx, ry, t, sweetness = 0) {
  c.save();
  // Shoreline rock rim
  c.fillStyle = '#3b2c20'; c.strokeStyle = INK; c.lineWidth = 9;
  c.beginPath(); c.ellipse(cx, cy + 8, rx + 42, ry + 26, 0, 0, Math.PI * 2); c.fill(); c.stroke();
  // Water fill blending bitter -> pure
  const wg = c.createRadialGradient(cx, cy - 20, 20, cx, cy, rx);
  if (sweetness < 0.5) {
    wg.addColorStop(0, '#6e7234'); wg.addColorStop(0.65, '#3b421f'); wg.addColorStop(1, '#1f2314');
  } else {
    wg.addColorStop(0, '#a8f0ff'); wg.addColorStop(0.55, '#2b9ec2'); wg.addColorStop(1, '#134e6f');
  }
  c.fillStyle = wg;
  c.beginPath(); c.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); c.fill();
  c.strokeStyle = sweetness > 0.5 ? '#ffe7a6' : '#52572b'; c.lineWidth = 6; c.stroke();

  // Concentric ripples
  c.strokeStyle = sweetness > 0.5 ? 'rgba(255,248,215,0.65)' : 'rgba(170,180,95,0.4)';
  c.lineWidth = 5;
  for (let i = 0; i < 3; i++) {
    const k = (t * 0.65 + i * 0.33) % 1;
    c.globalAlpha = 1 - k;
    c.beginPath(); c.ellipse(cx, cy, rx * (0.2 + k * 0.72), ry * (0.2 + k * 0.72), 0, 0, Math.PI * 2); c.stroke();
  }
  c.restore();
}

/** Desert tree branch / piece of wood (with optional warm amber outline glow). */
export function drawWood(c, x, y, s, rot = 0, glowing = 0) {
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
  if (glowing > 0.05) glow(c, 0, 0, 180 * glowing, '255,220,125', 0.7 * glowing);
  c.fillStyle = '#734b2b'; c.strokeStyle = INK; c.lineWidth = 8; c.lineJoin = 'round';
  c.beginPath();
  c.moveTo(-140, -16); c.lineTo(140, -10); c.lineTo(146, 14); c.lineTo(40, 18);
  c.lineTo(95, 58); c.lineTo(76, 72); c.lineTo(-4, 18); c.lineTo(-140, 18);
  c.closePath(); c.fill(); c.stroke();
  c.restore();
}

/** Radiant wooden cross silhouette on a hilltop. */
export function drawCross(c, cx, baseY, s, glowing = 1) {
  c.save(); c.translate(cx, baseY); c.scale(s, s);
  if (glowing > 0) {
    glow(c, 0, -290, 420 * glowing, '255,228,145', 0.65 * glowing);
    burstRays(c, 0, -290, 50, 720, 18, 0.1, 'rgba(255,244,205,0.28)', glowing, { seed: 7, wide: 0.05 });
  }
  c.fillStyle = '#3b2416'; c.strokeStyle = '#ffd478'; c.lineWidth = 7;
  c.beginPath(); c.roundRect(-24, -440, 48, 445, 6); c.fill(); c.stroke();
  c.beginPath(); c.roundRect(-145, -340, 290, 44, 6); c.fill(); c.stroke();
  c.restore();
}

/** Desert sky gradient from harsh sunset heat to luminous golden dawn. */
export function drawDesertSky(c, w, h, { mode = 'amber' } = {}) {
  const g = c.createLinearGradient(0, 0, 0, h);
  if (mode === 'harsh') {
    g.addColorStop(0, '#2a1612'); g.addColorStop(0.45, '#8c3b1c'); g.addColorStop(0.8, '#e3963c'); g.addColorStop(1, '#3b2318');
  } else if (mode === 'night') {
    g.addColorStop(0, '#0f1628'); g.addColorStop(0.55, '#2b2432'); g.addColorStop(1, '#1a1216');
  } else {
    g.addColorStop(0, '#24456a'); g.addColorStop(0.38, '#e89d54'); g.addColorStop(0.68, '#ffd984'); g.addColorStop(1, '#3a271c');
  }
  c.fillStyle = g; c.fillRect(0, 0, w, h);
}

export const flash = (c, a, col = '255,244,214') => { if (a <= 0.01) return; c.fillStyle = `rgba(${col},${clamp(a)})`; c.fillRect(-400, -400, 1900, 2800); };
export { seg, clamp, glow, burstRays };
