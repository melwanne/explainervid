/**
 * toon-world.js — readable props, sets and effects that pair with toon-actors.js (Canvas 2D, $0).
 * Rule: every prop is a BIG, simple, ink-outlined silhouette with ONE obvious identifying feature
 * (torch = fat flame, jar = round belly + two handles + dark mouth, horn = curled taper, tent = pointed cone + glowing door).
 */
import { INK, AMBER, clamp, lerp, smooth, easeOut } from './toon-actors.js';

const TAU = Math.PI * 2;
const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const lineStyle = (c, w) => { c.lineWidth = w; c.strokeStyle = INK; c.lineJoin = 'round'; c.lineCap = 'round'; };

export function glow(c, x, y, r, col = '255,170,60', a = 0.6) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(${col},${a})`);
  g.addColorStop(0.4, `rgba(${col},${a * 0.38})`);
  g.addColorStop(1, `rgba(${col},0)`);
  c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); c.restore();
}

/** Layered flame, base at (x,y), grows up. Big & fat so it reads as FIRE on a phone. */
export function flame(c, x, y, s, t, seed = 0, { glowR = 3.2 } = {}) {
  const fl = k => Math.sin(t * 11 + seed * 3.1 + k) * 0.5 + Math.sin(t * 17.3 + seed + k * 2) * 0.5;
  glow(c, x, y - 60 * s, 150 * s * glowR, '255,150,40', 0.55);
  c.save(); c.translate(x, y); c.scale(s, s);
  const layers = [['#c8321a', 1, 1], ['#f07a1a', 0.82, 0.86], ['#ffc23a', 0.6, 0.7], ['#fff1b8', 0.34, 0.52]];
  layers.forEach(([col, k, hgt], i) => {
    const sway = fl(i) * 10 * (1 + i * 0.2), h = 150 * hgt + fl(i + 4) * 14;
    c.beginPath();
    c.moveTo(-38 * k, 0);
    c.bezierCurveTo(-52 * k, -h * 0.35, -22 * k + sway * 0.6, -h * 0.7, sway, -h);
    c.bezierCurveTo(26 * k + sway * 0.6, -h * 0.66, 54 * k, -h * 0.32, 38 * k, 0);
    c.quadraticCurveTo(0, 22 * k, -38 * k, 0);
    c.closePath();
    c.fillStyle = col; c.fill();
    if (i === 0) { lineStyle(c, 7); c.stroke(); }
  });
  c.restore();
}

export function sparks(c, x, y, t, { n = 12, r = 150, s = 1, seed = 0, col = '#ffcf6a' } = {}) {
  c.save(); c.fillStyle = col; c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++) {
    const p = (t * 0.7 + hash(i + seed) * 3) % 1;
    const px = x + (hash(i * 3 + seed) - 0.5) * r * 0.6 + Math.sin(p * 9 + i) * 14 * s;
    const py = y - p * r * (0.6 + hash(i + 7) * 0.8) * s;
    c.globalAlpha = (1 - p) * 0.9; c.beginPath(); c.arc(px, py, (1 - p) * 5 * s + 1.4, 0, TAU); c.fill();
  }
  c.restore();
}

/** Torch prop: draws a hand-held torch. Use as holdR: holdTorch({t}) */
export const holdTorch = ({ t = 0, lit = 1, s = 1, seed = 0, tilt = 0 } = {}) => (c, j) => {
  c.save(); c.translate(j.x, j.y); c.rotate(-Math.PI / 2 + tilt + (j.a + Math.PI / 2) * 0.12);
  c.scale(s, s);
  // handle (drawn along -x after rotation => points up)
  c.beginPath(); c.rect(-30, -11, 170, 22); c.fillStyle = '#6a4326'; c.fill(); lineStyle(c, 7); c.stroke();
  // wrapped cloth head
  c.beginPath(); c.ellipse(150, 0, 42, 30, 0, 0, TAU); c.fillStyle = '#2b1b14'; c.fill(); lineStyle(c, 7); c.stroke();
  c.strokeStyle = '#8a5a34'; c.lineWidth = 5; for (const k of [128, 150, 172]) { c.beginPath(); c.moveTo(k, -26); c.lineTo(k + 8, 26); c.stroke(); }
  c.restore();
  if (lit) {
    const tip = [j.x + Math.cos(-Math.PI / 2 + tilt) * 175 * s, j.y + Math.sin(-Math.PI / 2 + tilt) * 175 * s];
    flame(c, tip[0], tip[1] + 14 * s, 0.95 * s * lit, t, seed);
    sparks(c, tip[0], tip[1] - 60 * s, t, { s, seed, n: 10 });
  }
};

export function drawJar(c, x, y, s, { rot = 0, fire = 0, t = 0, mouth = true, a = 1 } = {}) {
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); c.globalAlpha = a;
  if (fire > 0) glow(c, 0, -60, 260, '255,160,50', 0.55 * fire);
  const body = () => {
    c.moveTo(-40, -104); c.lineTo(-44, -84); // lip left
    c.bezierCurveTo(-36, -64, -92, -48, -96, 4);
    c.bezierCurveTo(-98, 62, -58, 92, -30, 96);
    c.lineTo(30, 96);
    c.bezierCurveTo(58, 92, 98, 62, 96, 4);
    c.bezierCurveTo(92, -48, 36, -64, 44, -84);
    c.lineTo(40, -104); c.closePath();
  };
  // handles
  for (const m of [-1, 1]) {
    c.beginPath(); c.moveTo(m * 42, -76); c.bezierCurveTo(m * 98, -92, m * 104, -34, m * 80, -24);
    lineStyle(c, 24); c.stroke(); c.strokeStyle = '#b86a3a'; c.lineWidth = 12; c.stroke();
  }
  c.beginPath(); body(); c.fillStyle = '#c0713f'; c.fill(); lineStyle(c, 9); c.stroke();
  c.save(); c.clip();
  const g = c.createLinearGradient(-96, 0, 96, 0);
  g.addColorStop(0, 'rgba(20,8,12,.45)'); g.addColorStop(0.5, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(255,190,90,.55)');
  c.fillStyle = g; c.fillRect(-100, -110, 200, 210);
  // painted bands
  c.strokeStyle = '#5a2c1a'; c.lineWidth = 8;
  for (const yy of [-40, -4]) { c.beginPath(); c.moveTo(-100, yy); c.quadraticCurveTo(0, yy + 16, 100, yy); c.stroke(); }
  c.fillStyle = '#5a2c1a'; for (let i = -3; i <= 3; i++) { c.beginPath(); c.moveTo(i * 24, -20); c.lineTo(i * 24 + 10, -40); c.lineTo(i * 24 - 10, -40); c.closePath(); c.fill(); }
  c.restore();
  if (mouth) { c.beginPath(); c.ellipse(0, -104, 40, 11, 0, 0, TAU); c.fillStyle = fire > 0 ? '#ffd27a' : '#1d0f0a'; c.fill(); lineStyle(c, 8); c.stroke(); }
  c.restore();
}
export const holdJar = (o = {}) => (c, j) => drawJar(c, j.x + (o.dx ?? 0), j.y + (o.dy ?? -66) * (o.s ?? 0.6), o.s ?? 0.6, o);

/** Ram's-horn shofar. Mouthpiece at origin pointing along +x, bell opening at end. */
export function drawHorn(c, x, y, s, rot = 0) {
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
  c.beginPath();
  c.moveTo(0, -14); c.bezierCurveTo(90, -26, 180, -34, 240, 20);
  c.bezierCurveTo(262, 56, 250, 110, 214, 140);
  c.lineTo(168, 108); c.bezierCurveTo(196, 86, 202, 56, 188, 40);
  c.bezierCurveTo(140, 8, 70, 14, 0, 16); c.closePath();
  c.fillStyle = '#d9b87a'; c.fill(); lineStyle(c, 9); c.stroke();
  c.save(); c.clip();
  c.fillStyle = 'rgba(80,40,10,.35)'; c.fillRect(0, 20, 300, 160);
  c.strokeStyle = '#8a6636'; c.lineWidth = 6; for (const k of [60, 110, 160]) { c.beginPath(); c.moveTo(k, -40); c.lineTo(k + 10, 40); c.stroke(); }
  c.restore();
  c.beginPath(); c.ellipse(191, 124, 30, 18, -0.9, 0, TAU); c.fillStyle = '#2a140c'; c.fill(); lineStyle(c, 8); c.stroke();
  c.restore();
}
export const holdHorn = ({ s = 0.62 } = {}) => (c, j) => drawHorn(c, j.x - 10, j.y - 6, s, -0.25);

export function drawSpear(c, x, y, rot, len = 560) {
  c.save(); c.translate(x, y); c.rotate(rot);
  c.beginPath(); c.rect(-len * 0.35, -7, len, 14); c.fillStyle = '#6a4a2c'; c.fill(); lineStyle(c, 7); c.stroke();
  c.beginPath(); c.moveTo(len * 0.65, -22); c.lineTo(len * 0.65 + 78, 0); c.lineTo(len * 0.65, 22); c.closePath(); c.fillStyle = '#c9ccd1'; c.fill(); c.stroke();
  c.restore();
}
export const holdSpear = ({ rot = -1.35, len = 560 } = {}) => (c, j) => drawSpear(c, j.x, j.y, rot, len);

export function drawShield(c, x, y, r, { col = '#7a2a2c', rim = '#c9a24c' } = {}) {
  c.save(); c.translate(x, y);
  c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fillStyle = col; c.fill(); lineStyle(c, 9); c.stroke();
  c.beginPath(); c.arc(0, 0, r * 0.82, 0, TAU); c.strokeStyle = rim; c.lineWidth = 8; c.stroke();
  c.beginPath(); c.arc(0, 0, r * 0.22, 0, TAU); c.fillStyle = rim; c.fill(); lineStyle(c, 6); c.stroke();
  c.restore();
}

export function drawTent(c, x, y, s, { col = '#6e5a46', dark = '#3b2f28', glowOn = 0.6, flag = '#a52a24', t = 0, door = true } = {}) {
  c.save(); c.translate(x, y); c.scale(s, s);
  c.beginPath(); c.moveTo(-170, 0); c.lineTo(-24, -230); c.lineTo(24, -230); c.lineTo(170, 0); c.closePath();
  c.fillStyle = col; c.fill(); lineStyle(c, 9); c.stroke();
  c.save(); c.clip();
  const g = c.createLinearGradient(-170, 0, 170, 0); g.addColorStop(0, 'rgba(0,0,10,.5)'); g.addColorStop(0.5, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(255,160,60,${0.5 * glowOn})`);
  c.fillStyle = g; c.fillRect(-180, -240, 360, 250);
  c.strokeStyle = dark; c.lineWidth = 7; for (const k of [-0.5, 0, 0.5]) { c.beginPath(); c.moveTo(k * 40, -228); c.lineTo(k * 330, 0); c.stroke(); }
  c.restore();
  if (door) {
    c.beginPath(); c.moveTo(-42, 0); c.lineTo(0, -120); c.lineTo(42, 0); c.closePath();
    c.fillStyle = `rgba(255,${150 + glowOn * 60},60,${0.35 + glowOn * 0.6})`; c.fill(); lineStyle(c, 7); c.stroke();
  }
  // pole + pennant
  c.beginPath(); c.moveTo(0, -226); c.lineTo(0, -300); lineStyle(c, 8); c.stroke();
  const w = Math.sin(t * 4 + x) * 10;
  c.beginPath(); c.moveTo(0, -300); c.quadraticCurveTo(34, -296 + w, 66, -284 + w * 1.4); c.lineTo(0, -262); c.closePath(); c.fillStyle = flag; c.fill(); lineStyle(c, 6); c.stroke();
  c.restore();
}

export function drawCampfire(c, x, y, s, t, seed = 0) {
  c.save(); c.translate(x, y); c.scale(s, s);
  for (const m of [-1, 1]) { c.save(); c.rotate(m * 0.5); c.beginPath(); c.rect(-70, -12, 140, 24); c.fillStyle = '#5a3a22'; c.fill(); lineStyle(c, 7); c.stroke(); c.restore(); }
  c.restore();
  flame(c, x, y - 6 * s, 0.7 * s, t, seed, { glowR: 4 });
}

export function sky(c, W, H, { top = '#0b1020', mid = '#1b2a44', bot = '#3a2a30', horizon = 0.62, stars = 60, moon = null, t = 0, seed = 1 } = {}) {
  const g = c.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, top); g.addColorStop(horizon, mid); g.addColorStop(1, bot);
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.fillStyle = '#fff';
  for (let i = 0; i < stars; i++) {
    const x = hash(i + seed) * W, y = hash(i * 2 + seed + 9) * H * horizon * 0.8;
    c.globalAlpha = 0.35 + 0.55 * Math.abs(Math.sin(t * 2 + i)); c.beginPath(); c.arc(x, y, 1.5 + hash(i + 5) * 2.4, 0, TAU); c.fill();
  }
  c.globalAlpha = 1;
  if (moon) {
    glow(c, moon.x, moon.y, moon.r * 3.4, '190,210,255', 0.38);
    c.beginPath(); c.arc(moon.x, moon.y, moon.r, 0, TAU); c.fillStyle = '#f1f2e4'; c.fill(); lineStyle(c, 7); c.stroke();
    c.fillStyle = 'rgba(160,165,150,.35)'; for (const [dx, dy, r] of [[-0.3, -0.2, 0.22], [0.25, 0.15, 0.3], [-0.1, 0.4, 0.14]]) { c.beginPath(); c.arc(moon.x + dx * moon.r, moon.y + dy * moon.r, r * moon.r, 0, TAU); c.fill(); }
  }
}

/** A layered, ink-edged hill / ridge silhouette with warm rim along its top edge. */
export function ridge(c, W, y, amp, col, { seed = 1, rim = null, bottom = 1920, step = 60, tilt = 0 } = {}) {
  c.beginPath(); c.moveTo(-20, bottom);
  for (let x = -20; x <= W + 20; x += step) {
    const yy = y + tilt * (x - W / 2) + Math.sin(x * 0.006 + seed * 3) * amp + Math.sin(x * 0.0173 + seed) * amp * 0.45 + hash(x * 0.1 + seed) * amp * 0.18;
    c.lineTo(x, yy);
  }
  c.lineTo(W + 20, bottom); c.closePath();
  c.fillStyle = col; c.fill();
  lineStyle(c, 8); c.stroke();
  if (rim) {
    c.save(); c.beginPath();
    for (let x = -20; x <= W + 20; x += step) {
      const yy = y + tilt * (x - W / 2) + Math.sin(x * 0.006 + seed * 3) * amp + Math.sin(x * 0.0173 + seed) * amp * 0.45 + hash(x * 0.1 + seed) * amp * 0.18;
      x === -20 ? c.moveTo(x, yy + 5) : c.lineTo(x, yy + 5);
    }
    c.strokeStyle = rim; c.lineWidth = 5; c.globalAlpha = 0.8; c.stroke(); c.restore();
  }
}

/** Pottery shards flying out from (x,y). u 0..1 = time since the smash. */
export function shards(c, x, y, u, { n = 14, size = 1, seed = 1, spread = 520, col = '#c0713f', gravity = 700 } = {}) {
  if (u <= 0) return;
  for (let i = 0; i < n; i++) {
    const a = -Math.PI * (0.05 + 0.9 * hash(i + seed)) ;
    const v = spread * (0.4 + hash(i * 3 + seed));
    const tt = u * 0.9;
    const px = x + Math.cos(a) * v * tt * 1.3, py = y + Math.sin(a) * v * tt + gravity * tt * tt;
    const r = (22 + hash(i + 11) * 34) * size, rotn = hash(i + 5) * TAU + u * 9 * (hash(i) - 0.5);
    c.save(); c.translate(px, py); c.rotate(rotn); c.globalAlpha = clamp(1.25 - u * 0.9);
    c.beginPath(); c.moveTo(-r, -r * 0.4); c.lineTo(r * 0.2, -r); c.lineTo(r, r * 0.3); c.lineTo(-r * 0.3, r * 0.8); c.closePath();
    c.fillStyle = i % 3 ? col : '#8f4a28'; c.fill(); lineStyle(c, 7); c.stroke();
    c.strokeStyle = '#ffd27a'; c.lineWidth = 3; c.beginPath(); c.moveTo(r * 0.2, -r); c.lineTo(r, r * 0.3); c.stroke();
    c.restore();
  }
}

/** Radiating comic-style speed / light rays from a point. */
export function burstRays(c, x, y, r0, r1, n, rot, col, a = 1, { seed = 1, wide = 0.12 } = {}) {
  c.save(); c.translate(x, y); c.rotate(rot); c.globalAlpha = a; c.fillStyle = col;
  for (let i = 0; i < n; i++) {
    const ang = (i / n) * TAU, w = wide * (0.6 + hash(i + seed) * 0.8), rr = lerp(r0 * 1.2, r1, 0.5 + hash(i * 2 + seed) * 0.5);
    c.beginPath(); c.moveTo(Math.cos(ang - w) * r0, Math.sin(ang - w) * r0); c.lineTo(Math.cos(ang) * rr, Math.sin(ang) * rr); c.lineTo(Math.cos(ang + w) * r0, Math.sin(ang + w) * r0); c.closePath(); c.fill();
  }
  c.restore();
}

export function soundRings(c, x, y, u, { n = 4, col = '#ffe9a8', maxR = 520 } = {}) {
  c.save(); c.strokeStyle = col; c.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const k = (u * 1.3 - i * 0.17); if (k <= 0 || k >= 1) continue;
    c.globalAlpha = (1 - k) * 0.95; c.lineWidth = 14 * (1 - k) + 3;
    c.beginPath(); c.arc(x, y, 60 + k * maxR, -0.9, 0.9); c.stroke();
  }
  c.restore();
}

export function vignette(c, W, H, a = 0.55) {
  const g = c.createRadialGradient(W / 2, H * 0.48, H * 0.3, W / 2, H * 0.5, H * 0.72);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(8,4,12,${a})`);
  c.fillStyle = g; c.fillRect(0, 0, W, H);
}

/** Dust motes / drifting embers in front of everything. */
export function embers(c, W, H, t, { n = 26, col = '#ffb15a', seed = 1, up = 1 } = {}) {
  c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = col;
  for (let i = 0; i < n; i++) {
    const p = (t * (0.08 + hash(i + seed) * 0.12) + hash(i * 5 + seed)) % 1;
    const x = (hash(i * 3 + seed) * W + Math.sin(t * 1.4 + i) * 40), y = up > 0 ? H * (1 - p) : H * p;
    c.globalAlpha = Math.sin(p * Math.PI) * 0.8; c.beginPath(); c.arc(x, y, 2 + hash(i + 8) * 4, 0, TAU); c.fill();
  }
  c.restore();
}

/** Stepped 24fps camera: zoom/pan/dutch/shake around (cx,cy). Draw the world inside fn. */
export function camera(c, { t, W, H }, fn, { zoom = 1, x = W / 2, y = H / 2, tilt = 0, shake = 0 } = {}) {
  const f = Math.floor(t * 24 + 0.001), sx = (hash(f) - 0.5) * 2 * shake, sy = (hash(f + 99) - 0.5) * 2 * shake;
  c.save();
  c.translate(W / 2 + sx, H / 2 + sy); c.rotate(tilt + sx * 0.0004); c.scale(zoom, zoom); c.translate(-x, -y);
  fn();
  c.restore();
}

export { AMBER };
