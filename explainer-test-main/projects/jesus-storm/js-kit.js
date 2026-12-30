/**
 * Jesus Silences the Storm — shared dramatic kit (Canvas 2D, $0).
 * Inspired by high-contrast dark-fantasy anime staging: deep slate/indigo storm,
 * crimson-amber horizon rim, blinding electric lightning, radiant white-gold Jesus silhouette.
 */
export * from '../../core/runtime/toon-actors.js';
export * from '../../core/runtime/toon-world.js';
import { INK, clamp, seg } from '../../core/runtime/toon-actors.js';
import { camera, glow, burstRays } from '../../core/runtime/toon-world.js';

export const JS_LOOKS = {
  jesus: {
    skin: '#e8c49a', skinDark: '#c29264', robe: '#f5efe2', robeDark: '#d4c3a3', sash: '#b83c2c', cloak: '#8f2c22',
    hair: '#3a2216', beard: '#3a2216', headcloth: '#fff8ec', cord: '#d4a34a', sleeve: '#f5efe2', sandal: '#5c3c24',
    beardLen: 0.9, cloakOn: true, helmet: null,
  },
  peter: {
    skin: '#c4895c', skinDark: '#8c5736', robe: '#334d68', robeDark: '#1e3045', sash: '#9c5a2c', cloak: '#25394f',
    hair: '#221712', beard: '#2b1d17', headcloth: '#d9ccb2', cord: '#5a3822', sleeve: '#334d68', sandal: '#4a2e1c',
    beardLen: 0.8, cloakOn: true, helmet: null,
  },
  disciple: {
    skin: '#ba7e50', skinDark: '#834e2c', robe: '#5c4b3c', robeDark: '#3b2e24', sash: '#7c3224', cloak: '#3f3229',
    hair: '#1c1310', beard: '#1c1310', headcloth: '#cbbba0', cord: '#4e2f1e', sleeve: '#5c4b3c', sandal: '#462b19',
    beardLen: 0.55, cloakOn: false, helmet: null,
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

/** Moody anime storm sky with layered clouds & optional lightning flash. */
export function drawStormSky(c, w, h, t, { bolt = 0, calm = 0 } = {}) {
  const g = c.createLinearGradient(0, 0, 0, h);
  if (calm > 0.5) {
    g.addColorStop(0, '#1e3554'); g.addColorStop(0.45, '#e89d58'); g.addColorStop(0.75, '#ffd480'); g.addColorStop(1, '#1a2738');
  } else {
    g.addColorStop(0, '#070b14'); g.addColorStop(0.45, '#182438'); g.addColorStop(0.78, '#38222a'); g.addColorStop(1, '#0b0e18');
  }
  c.fillStyle = g; c.fillRect(0, 0, w, h);
  // Sweeping storm cloud banks
  if (calm < 0.9) {
    c.save(); c.globalAlpha = 1 - calm;
    for (let i = 0; i < 6; i++) {
      const cy = 220 + i * 170, drift = Math.sin(t * 0.5 + i) * 60;
      c.fillStyle = i % 2 === 0 ? 'rgba(10,14,24,0.68)' : 'rgba(28,36,56,0.52)';
      c.beginPath(); c.ellipse(900 + drift + (i % 3 - 1) * 380, cy, 620, 120, -0.05, 0, Math.PI * 2); c.fill();
    }
    c.restore();
  }
  if (bolt > 0.05) {
    c.fillStyle = `rgba(210,232,255,${bolt * 0.32})`; c.fillRect(0, 0, w, h);
  }
}

/** Jagged electric lightning bolt from top to sea. */
export function drawLightning(c, x, y0, y1, a = 1, seed = 1) {
  if (a <= 0.02) return;
  const pts = [];
  const steps = 9;
  for (let i = 0; i <= steps; i++) {
    const k = i / steps;
    const jitter = i === 0 || i === steps ? 0 : Math.sin(i * 4.7 + seed * 3.1) * 90;
    pts.push([x + jitter, y0 + (y1 - y0) * k]);
  }
  c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
  // Outer blue glow
  c.strokeStyle = `rgba(130,195,255,${a * 0.55})`; c.lineWidth = 34;
  c.beginPath(); pts.forEach(([px, py], i) => i ? c.lineTo(px, py) : c.moveTo(px, py)); c.stroke();
  // Crisp white core
  c.strokeStyle = `rgba(248,252,255,${a})`; c.lineWidth = 10;
  c.beginPath(); pts.forEach(([px, py], i) => i ? c.lineTo(px, py) : c.moveTo(px, py)); c.stroke();
  c.restore();
}

/** Layered foaming storm waves (or glass-calm horizon when calm -> 1). */
export function drawWaveLayer(c, yBase, amp, col, rim, t, speed = 1, { calm = 0, seed = 0 } = {}) {
  const effAmp = amp * (1 - calm * 0.92);
  c.beginPath(); c.moveTo(-420, 2400);
  for (let x = -420; x <= 1520; x += 36) {
    const wave = Math.sin(x * 0.008 + t * 2.4 * speed + seed) * effAmp
      + Math.sin(x * 0.021 - t * 3.6 * speed + seed * 2) * effAmp * 0.35;
    c.lineTo(x, yBase + wave);
  }
  c.lineTo(1520, 2400); c.closePath();
  c.fillStyle = col; c.fill();
  c.strokeStyle = rim; c.lineWidth = calm > 0.7 ? 4 : 7;
  c.beginPath();
  for (let x = -420; x <= 1520; x += 36) {
    const wave = Math.sin(x * 0.008 + t * 2.4 * speed + seed) * effAmp
      + Math.sin(x * 0.021 - t * 3.6 * speed + seed * 2) * effAmp * 0.35;
    x === -420 ? c.moveTo(x, yBase + wave) : c.lineTo(x, yBase + wave);
  }
  c.stroke();
}

/** Diagonal wind-whipped rain streaks. */
export function drawRain(c, t, n = 48, intensity = 1) {
  if (intensity <= 0.02) return;
  c.save(); c.strokeStyle = `rgba(210,228,255,${0.28 * intensity})`; c.lineWidth = 3; c.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const rx = ((i * 173 + t * 1350) % 1600) - 260;
    const ry = ((i * 251 + t * 2200) % 2400) - 240;
    c.beginPath(); c.moveTo(rx, ry); c.lineTo(rx - 42, ry + 115); c.stroke();
  }
  c.restore();
}

/** Wooden Galilean fishing boat hull centered at (x, y). */
export function drawBoat(c, x, y, s, rot = 0) {
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
  // Mast
  c.fillStyle = '#4a2e1a'; c.strokeStyle = INK; c.lineWidth = 8;
  c.fillRect(-14, -460, 28, 390); c.strokeRect(-14, -460, 28, 390);
  // Crossbeam / torn sail silhouette
  c.fillRect(-190, -400, 380, 18); c.strokeRect(-190, -400, 380, 18);
  // Hull
  c.beginPath();
  c.moveTo(-360, -70); c.quadraticCurveTo(-280, -100, -190, -85);
  c.lineTo(190, -85); c.quadraticCurveTo(280, -100, 360, -70);
  c.quadraticCurveTo(320, 105, 190, 130); c.lineTo(-190, 130);
  c.quadraticCurveTo(-320, 105, -360, -70); c.closePath();
  const hg = c.createLinearGradient(0, -100, 0, 130);
  hg.addColorStop(0, '#6e4526'); hg.addColorStop(1, '#301c10');
  c.fillStyle = hg; c.fill(); c.lineWidth = 10; c.strokeStyle = INK; c.stroke();
  // Planks
  c.strokeStyle = 'rgba(0,0,0,0.4)'; c.lineWidth = 4;
  for (const py of [-35, 15, 65]) {
    c.beginPath(); c.moveTo(-310, py); c.quadraticCurveTo(0, py + 22, 310, py); c.stroke();
  }
  c.restore();
}

/** Upper-frame serif hook overlay (inspired by @Amenimate's crisp vertical thumbnail style). */
export function drawTitleOverlay(c, topText, subText, a = 1) {
  if (a <= 0.02) return;
  c.save(); c.globalAlpha = a; c.textAlign = 'center';
  c.shadowColor = 'rgba(0,0,0,0.85)'; c.shadowBlur = 18;
  c.fillStyle = '#fff9ee'; c.font = '700 84px Georgia, serif';
  c.fillText(topText, 540, 270);
  if (subText) {
    c.fillStyle = '#ffd27a'; c.font = '600 32px Georgia, serif';
    c.fillText(subText, 540, 326);
  }
  c.restore();
}

export const flash = (c, a, col = '235,246,255') => { if (a <= 0.01) return; c.fillStyle = `rgba(${col},${clamp(a)})`; c.fillRect(-400, -400, 1900, 2800); };
export { seg, clamp, glow, burstRays };
