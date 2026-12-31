/**
 * Jesus vs. Legion (Mark 5:1–20) — shared kit (Canvas 2D, $0).
 * Keeps our distinct-silhouette toon rig + adds snapping iron chains, rocky cave tombs,
 * safe-zone scripture banners, and baked-in Frame-1 hook text.
 */
export * from '../../core/runtime/toon-actors.js';
export * from '../../core/runtime/toon-world.js';
import { INK, clamp, seg } from '../../core/runtime/toon-actors.js';
import { camera, glow, burstRays } from '../../core/runtime/toon-world.js';

export const LG_LOOKS = {
  jesus: {
    skin: '#e6c196', skinDark: '#bf8e60', robe: '#f7f2e6', robeDark: '#d4c3a3', sash: '#a8362a', cloak: '#7d2620',
    hair: '#3b2316', beard: '#3b2316', headcloth: '#fff8ec', cord: '#d4a34a', sleeve: '#f7f2e6', sandal: '#5c3c24',
    beardLen: 0.9, beardStyle: 'full', headStyle: 'hair', build: 1.04, height: 1.06, faceWidth: 0.96, cloakOn: true, helmet: null,
  },
  man: {
    skin: '#b8835a', skinDark: '#825436', robe: '#59524c', robeDark: '#38332f', sash: '#2d2926', cloak: '#403a35',
    hair: '#1a1412', beard: '#1a1412', headcloth: '#59524c', cord: '#2d2926', sleeve: '#59524c', sandal: '#3d2c20',
    beardLen: 0.45, beardStyle: 'short', headStyle: 'curly', build: 0.86, height: 0.94, faceWidth: 0.98, cloakOn: false, helmet: null,
  },
  manFree: {
    skin: '#c48b60', skinDark: '#8c5a38', robe: '#d9ceb8', robeDark: '#b0a288', sash: '#486b5c', cloak: '#56786a',
    hair: '#1f1714', beard: '#1f1714', headcloth: '#d9ceb8', cord: '#486b5c', sleeve: '#d9ceb8', sandal: '#4a3020',
    beardLen: 0.45, beardStyle: 'short', headStyle: 'curly', build: 0.88, height: 0.94, faceWidth: 0.98, cloakOn: false, helmet: null,
  },
  witness: {
    skin: '#ba7e52', skinDark: '#84502e', robe: '#3d516b', robeDark: '#263447', sash: '#c4863a', cloak: '#2c3a4f',
    hair: '#4f463e', beard: '#5e554d', headcloth: '#e2d3b3', cord: '#7a4424', sleeve: '#3d516b', sandal: '#462b19',
    beardLen: 1.2, beardStyle: 'long', headStyle: 'turban', build: 1.18, height: 0.98, faceWidth: 1.08, cloakOn: true, helmet: null,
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

/** Baked-in Frame-1 curiosity hook text (zoom-safe zone). */
export function drawHookText(c, line1, line2 = '', a = 1, y = 400) {
  if (a <= 0.02) return;
  c.save(); c.globalAlpha = a; c.textAlign = 'center'; c.lineJoin = 'round';
  c.font = '900 112px Georgia, serif';
  c.lineWidth = 22; c.strokeStyle = INK;
  c.strokeText(line1, 540, y);
  const g1 = c.createLinearGradient(0, y - 80, 0, y + 10);
  g1.addColorStop(0, '#fff9ea'); g1.addColorStop(1, '#ffd478');
  c.fillStyle = g1; c.fillText(line1, 540, y);
  if (line2) {
    c.font = '900 120px Georgia, serif';
    c.lineWidth = 22; c.strokeStyle = INK;
    c.strokeText(line2, 540, y + 118);
    const g2 = c.createLinearGradient(0, y + 30, 0, y + 125);
    g2.addColorStop(0, '#fff5b8'); g2.addColorStop(1, '#ff9f2e');
    c.fillStyle = g2; c.fillText(line2, 540, y + 118);
  }
  c.restore();
}

/** Split-contrast sky: brooding crimson-slate storm (tombs) vs warm golden dawn (Jesus). */
export function drawLegionSky(c, w, h, { dawn = 0.5 } = {}) {
  const g = c.createLinearGradient(0, 0, w, h * 0.72);
  if (dawn > 0.75) {
    g.addColorStop(0, '#1e3859'); g.addColorStop(0.45, '#e89b4e'); g.addColorStop(0.8, '#ffd984'); g.addColorStop(1, '#2b1d18');
  } else {
    g.addColorStop(0, '#100c18'); g.addColorStop(0.42, '#3a1c26'); g.addColorStop(0.75, '#7c3f26'); g.addColorStop(1, '#160e12');
  }
  c.fillStyle = g; c.fillRect(0, 0, w, h);
}

/** Jagged rocky cave tomb entrance. */
export function drawCaveTomb(c, cx, baseY, s, glowAmt = 0) {
  c.save(); c.translate(cx, baseY); c.scale(s, s);
  c.fillStyle = '#292120'; c.strokeStyle = INK; c.lineWidth = 10;
  c.beginPath();
  c.moveTo(-420, 0); c.lineTo(-400, -440); c.quadraticCurveTo(-220, -610, 0, -560);
  c.quadraticCurveTo(250, -600, 420, -420); c.lineTo(440, 0); c.closePath();
  c.fill(); c.stroke();
  c.strokeStyle = '#c47244'; c.lineWidth = 5;
  c.beginPath(); c.moveTo(-396, -438); c.quadraticCurveTo(-220, -604, 0, -554); c.quadraticCurveTo(246, -594, 414, -418); c.stroke();
  c.fillStyle = '#08060b'; c.strokeStyle = INK; c.lineWidth = 10;
  c.beginPath(); c.moveTo(-165, 0); c.lineTo(-165, -230); c.arc(0, -230, 165, Math.PI, 0); c.lineTo(165, 0); c.closePath();
  c.fill(); c.stroke();
  if (glowAmt > 0.02) {
    glow(c, 0, -190, 420 * glowAmt, '255,215,120', 0.7 * glowAmt);
    burstRays(c, 0, -190, 40, 560, 14, 0.08, '#fff4cc', 0.35 * glowAmt, { seed: 5, wide: 0.06 });
  }
  c.restore();
}

/** Heavy iron chain links across wrists — snapAmt 0 = bound, 1 = shattered outward. */
export function drawChains(c, cx, cy, s, snapAmt = 0) {
  c.save(); c.translate(cx, cy); c.scale(s, s);
  const spread = snapAmt * 180;
  const links = [-120, -72, -24, 24, 72, 120];
  links.forEach((lx, i) => {
    const side = i < 3 ? -1 : 1;
    const ox = lx + side * spread * (0.4 + Math.abs(lx) / 160);
    const oy = Math.sin(i * 0.9) * 14 + snapAmt * (i === 2 || i === 3 ? -90 : 120);
    c.save(); c.translate(ox, oy); c.rotate(side * snapAmt * 1.4 + (i % 2 ? 0.35 : -0.35));
    c.strokeStyle = INK; c.lineWidth = 16;
    c.beginPath(); c.ellipse(0, 0, 28, 13, 0, 0, Math.PI * 2); c.stroke();
    c.strokeStyle = snapAmt > 0.2 ? '#ffe0a3' : '#7b808c'; c.lineWidth = 8;
    c.beginPath(); c.ellipse(0, 0, 28, 13, 0, 0, Math.PI * 2); c.stroke();
    c.restore();
  });
  c.restore();
}

export const flash = (c, a, col = '255,244,214') => { if (a <= 0.01) return; c.fillStyle = `rgba(${col},${clamp(a)})`; c.fillRect(-400, -400, 1900, 2800); };

/** Dark smoky shadow aura + crimson-violet tendrils + orbiting evil spirit silhouettes with glowing eyes. */
export function drawPossessedAura(c, cx, cy, s, t = 0) {
  c.save(); c.translate(cx, cy); c.scale(s, s);
  // Deep shadow halo behind silhouette
  const g = c.createRadialGradient(0, -240, 20, 0, -240, 340);
  g.addColorStop(0, 'rgba(95,12,28,0.72)');
  g.addColorStop(0.55, 'rgba(20,8,28,0.52)');
  g.addColorStop(1, 'rgba(10,6,14,0)');
  c.fillStyle = g;
  c.beginPath(); c.arc(0, -240, 340, 0, Math.PI * 2); c.fill();
  // Swirling dark shadow tendrils rising like smoke
  c.strokeStyle = 'rgba(14,8,22,0.88)'; c.lineWidth = 22; c.lineCap = 'round';
  for (let i = 0; i < 6; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const sway = Math.sin(t * 2.8 + i * 1.3) * 28;
    const y0 = -120 - (i % 3) * 95;
    c.beginPath();
    c.moveTo(side * 45, y0);
    c.quadraticCurveTo(side * (145 + (i % 2) * 35) + sway, y0 - 70, side * (110 + sway), y0 - 175);
    c.stroke();
  }
  // Orbiting shadowy evil spirit wisps with glowing crimson-amber eyes
  const spirits = [
    [-195, -430, 0.92, 0.0],
    [195, -410, 0.88, 1.4],
    [-225, -240, 0.82, 2.7],
    [225, -210, 0.86, 4.1],
    [0, -525, 0.78, 5.2],
  ];
  for (const [sx, sy, sc, ph] of spirits) {
    const bobX = Math.sin(t * 2.4 + ph) * 14;
    const bobY = Math.cos(t * 2.1 + ph) * 12;
    c.save(); c.translate(sx + bobX, sy + bobY); c.scale(sc, sc);
    // Wispy dark spirit body
    c.fillStyle = 'rgba(14,8,22,0.92)';
    c.strokeStyle = 'rgba(180,28,48,0.55)';
    c.lineWidth = 4;
    c.beginPath();
    c.moveTo(-42, 48);
    c.quadraticCurveTo(-56, -12, -26, -46);
    c.quadraticCurveTo(0, -68, 26, -46);
    c.quadraticCurveTo(56, -12, 42, 48);
    c.quadraticCurveTo(18, 22, 0, 56);
    c.quadraticCurveTo(-18, 22, -42, 48);
    c.closePath();
    c.fill(); c.stroke();
    // Glowing eerie eyes
    c.fillStyle = '#ff4b4b';
    c.shadowColor = '#ff2a2a'; c.shadowBlur = 10;
    c.beginPath(); c.ellipse(-13, -16, 6, 4, -0.22, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.ellipse(13, -16, 6, 4, 0.22, 0, Math.PI * 2); c.fill();
    c.shadowBlur = 0;
    c.restore();
  }
  c.restore();
}

export { seg, clamp, glow, burstRays };
