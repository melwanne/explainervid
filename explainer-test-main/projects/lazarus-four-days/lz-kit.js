/**
 * Lazarus — Four Days Late? (John 11:1–44) — shared kit (Canvas 2D, $0).
 * Keeps our distinct-silhouette toon rig + adds tomb cavern, rolling stone, light shafts,
 * safe-zone scripture banners, and baked-in Frame-1 hook text.
 */
export * from '../../core/runtime/toon-actors.js';
export * from '../../core/runtime/toon-world.js';
import { INK, clamp, seg } from '../../core/runtime/toon-actors.js';
import { camera, glow, burstRays } from '../../core/runtime/toon-world.js';

export const LZ_LOOKS = {
  jesus: {
    skin: '#e6c196', skinDark: '#bf8e60', robe: '#f7f2e6', robeDark: '#d4c3a3', sash: '#a8362a', cloak: '#7d2620',
    hair: '#3b2316', beard: '#3b2316', headcloth: '#fff8ec', cord: '#d4a34a', sleeve: '#f7f2e6', sandal: '#5c3c24',
    beardLen: 0.9, beardStyle: 'full', headStyle: 'hair', build: 1.04, height: 1.06, faceWidth: 0.96, cloakOn: true, helmet: null,
  },
  lazarus: {
    skin: '#c48b60', skinDark: '#8c5a38', robe: '#dfd5c2', robeDark: '#b2a48c', sash: '#8f7d65', cloak: '#cfc3ae',
    hair: '#1e1612', beard: '#1e1612', headcloth: '#ebe3d5', cord: '#7a6c58', sleeve: '#dfd5c2', sandal: '#4a3020',
    beardLen: 0.4, beardStyle: 'short', headStyle: 'curly', build: 0.88, height: 0.95, faceWidth: 1.0, cloakOn: false, helmet: null,
  },
  elder: {
    skin: '#b97e52', skinDark: '#84502e', robe: '#3d516b', robeDark: '#263447', sash: '#c4863a', cloak: '#2c3a4f',
    hair: '#4f463e', beard: '#5e554d', headcloth: '#e2d3b3', cord: '#7a4424', sleeve: '#3d516b', sandal: '#462b19',
    beardLen: 1.2, beardStyle: 'long', headStyle: 'turban', build: 1.18, height: 0.98, faceWidth: 1.08, cloakOn: true, helmet: null,
  },
  disciple: {
    skin: '#c98f62', skinDark: '#915c3a', robe: '#6e5038', robeDark: '#473222', sash: '#b56e32', cloak: '#4d3726',
    hair: '#221712', beard: '#221712', headcloth: '#d9c9a6', cord: '#4e2f1e', sleeve: '#6e5038', sandal: '#462b19',
    beardLen: 0, beardStyle: 'none', headStyle: 'headcloth', build: 0.92, height: 0.92, faceWidth: 1.02, cloakOn: false, helmet: null,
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

/** Clean top-center scripture callout banner inside zoom-safe zone. */
export function drawVerseBanner(c, ref, quote = '', a = 1, y = 260) {
  if (a <= 0.02) return;
  c.save(); c.globalAlpha = a; c.textAlign = 'center';
  const boxW = quote ? 780 : 400;
  const boxH = quote ? 112 : 64;
  c.fillStyle = 'rgba(18,14,18,0.78)';
  c.strokeStyle = 'rgba(255,208,118,0.9)';
  c.lineWidth = 4;
  c.beginPath(); c.roundRect(540 - boxW / 2, y - 42, boxW, boxH, 18); c.fill(); c.stroke();
  c.fillStyle = '#ffd478';
  c.font = '700 30px Georgia, serif';
  c.fillText(ref, 540, y);
  if (quote) {
    c.fillStyle = '#fff8ea';
    c.font = 'italic 27px Georgia, serif';
    c.fillText(quote, 540, y + 46);
  }
  c.restore();
}

/** Baked-in Frame-1 curiosity hook text (safe zone, readable at 108px). */
export function drawHookText(c, line1, line2 = '', a = 1, y = 270) {
  if (a <= 0.02) return;
  c.save(); c.globalAlpha = a; c.textAlign = 'center'; c.lineJoin = 'round';
  c.font = '900 108px Georgia, serif';
  c.lineWidth = 20; c.strokeStyle = INK;
  c.strokeText(line1, 540, y);
  const g1 = c.createLinearGradient(0, y - 80, 0, y + 10);
  g1.addColorStop(0, '#fff9ea'); g1.addColorStop(1, '#ffd478');
  c.fillStyle = g1; c.fillText(line1, 540, y);
  if (line2) {
    c.font = '900 124px Georgia, serif';
    c.lineWidth = 22; c.strokeStyle = INK;
    c.strokeText(line2, 540, y + 122);
    const g2 = c.createLinearGradient(0, y + 30, 0, y + 130);
    g2.addColorStop(0, '#fff5b8'); g2.addColorStop(1, '#ff9f2e');
    c.fillStyle = g2; c.fillText(line2, 540, y + 122);
  }
  c.restore();
}

/** Split-contrast sky: dark slate-navy (left/top) vs warm golden dawn (right/horizon). */
export function drawTombSky(c, w, h, { dawn = 0.5 } = {}) {
  const g = c.createLinearGradient(0, 0, w, h * 0.7);
  if (dawn > 0.75) {
    g.addColorStop(0, '#1c3557'); g.addColorStop(0.45, '#e89b4e'); g.addColorStop(0.8, '#ffd984'); g.addColorStop(1, '#332018');
  } else {
    g.addColorStop(0, '#090e1c'); g.addColorStop(0.45, '#1d2740'); g.addColorStop(0.78, '#7a4528'); g.addColorStop(1, '#1a1216');
  }
  c.fillStyle = g; c.fillRect(0, 0, w, h);
}

/** Rock-cut Judean tomb entrance with optional rolling stone (open = 0 sealed, 1 rolled aside). */
export function drawTomb(c, cx, baseY, s, open = 0, glowAmt = 0) {
  c.save(); c.translate(cx, baseY); c.scale(s, s);
  // Cliff rock face
  c.fillStyle = '#332924'; c.strokeStyle = INK; c.lineWidth = 10;
  c.beginPath();
  c.moveTo(-480, 0); c.lineTo(-460, -520); c.quadraticCurveTo(-240, -680, 0, -640);
  c.quadraticCurveTo(280, -690, 480, -500); c.lineTo(500, 0); c.closePath();
  c.fill(); c.stroke();
  // Warm rim along upper ridge
  c.strokeStyle = '#e5a352'; c.lineWidth = 6;
  c.beginPath(); c.moveTo(-455, -518); c.quadraticCurveTo(-240, -674, 0, -634); c.quadraticCurveTo(276, -684, 474, -498); c.stroke();
  // Dark carved doorway arch
  c.fillStyle = '#07060a'; c.strokeStyle = INK; c.lineWidth = 10;
  c.beginPath(); c.moveTo(-180, 0); c.lineTo(-180, -240); c.arc(0, -240, 180, Math.PI, 0); c.lineTo(180, 0); c.closePath();
  c.fill(); c.stroke();
  // Inner golden light if miracle starts
  if (glowAmt > 0.02) {
    glow(c, 0, -190, 460 * glowAmt, '255,228,140', 0.8 * glowAmt);
    burstRays(c, 0, -190, 40, 620, 16, 0.08, '#fff4cc', 0.4 * glowAmt, { seed: 5, wide: 0.06 });
  }
  // Rolling stone wheel
  const sx = open * 255;
  c.save(); c.translate(sx, -165); c.rotate(open * 1.6);
  c.fillStyle = '#5c4e43'; c.strokeStyle = INK; c.lineWidth = 10;
  c.beginPath(); c.arc(0, 0, 178, 0, Math.PI * 2); c.fill(); c.stroke();
  c.strokeStyle = '#8a7665'; c.lineWidth = 6;
  c.beginPath(); c.arc(0, 0, 130, 0.2, 2.5); c.stroke();
  c.beginPath(); c.arc(0, 0, 80, 3.3, 5.4); c.stroke();
  c.restore();
  c.restore();
}

/** Draw burial-linen stripes across Lazarus when emerging from the tomb. */
export function drawLinens(c, x, y, s) {
  c.save(); c.translate(x, y); c.scale(s, s);
  c.strokeStyle = '#f5efe2'; c.lineWidth = 11; c.lineCap = 'round';
  for (const dy of [-320, -270, -220, -170, -120]) {
    c.beginPath(); c.moveTo(-62, dy); c.quadraticCurveTo(0, dy + 14, 62, dy - 4); c.stroke();
  }
  c.strokeStyle = '#9c8d77'; c.lineWidth = 4;
  for (const dy of [-320, -270, -220, -170, -120]) {
    c.beginPath(); c.moveTo(-58, dy + 6); c.quadraticCurveTo(0, dy + 19, 58, dy + 2); c.stroke();
  }
  c.restore();
}

export const flash = (c, a, col = '255,244,214') => { if (a <= 0.01) return; c.fillStyle = `rgba(${col},${clamp(a)})`; c.fillRect(-400, -400, 1900, 2800); };
export { seg, clamp, glow, burstRays };
