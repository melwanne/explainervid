/**
 * toon-actors.js — a READABLE 2D puppet rig for Canvas 2D shorts ($0, no image generation).
 *
 * Why this exists: hand-coded faceless blobs / cloaked silhouettes were not readable on a phone.
 * Research-backed rules baked in here (12 principles + silhouette practice):
 *   - Every person has a real head with eyes, brows, nose, mouth and beard, so emotion reads in 0.3s.
 *   - Limbs are 2-bone IK chains (law of cosines) so hands can GRAB a target: torch, jar, horn, spear.
 *   - Thick ink outline + one flat fill + one warm rim-light gradient = a silhouette that holds in the dark.
 *   - Secondary motion: cloak, headcloth tails and hem lag behind the body (follow-through / overlap).
 *   - Poses are plain data (hand/foot targets, lean, crouch, mouth, brow) so scenes can lerp between KEY POSES
 *     with anticipation -> action -> overshoot, instead of sliding blobs around.
 *
 * Local units: feet at y = 0, up is negative, about 580 units tall. Draw with drawActor(c, x, y, s, pose, look, opts).
 */
export const INK = '#120e12';
export const AMBER = '#ffb15a';
const TAU = Math.PI * 2;

export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, k) => a + (b - a) * k;
export const smooth = k => { k = clamp(k); return k * k * (3 - 2 * k); };
export const easeOut = k => 1 - (1 - clamp(k)) ** 3;
export const easeIn = k => clamp(k) ** 3;
/** Overshoot ease (anticipation / settle): goes slightly past 1 then returns. */
export const back = k => { k = clamp(k); const s = 1.70158; return 1 + (s + 1) * (k - 1) ** 3 + s * (k - 1) ** 2; };
/** Local progress of u within [a,b], 0..1. */
export const seg = (u, a, b) => clamp((u - a) / (b - a));
const rot = (x, y, a) => { const c = Math.cos(a), s = Math.sin(a); return [x * c - y * s, x * s + y * c]; };
const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

/** Two-bone IK. Returns the elbow/knee; bend = +1 or -1 picks the side. */
export function ik2(ax, ay, tx, ty, l1, l2, bend = 1) {
  let dx = tx - ax, dy = ty - ay, d = Math.hypot(dx, dy) || 0.001;
  const maxD = l1 + l2 - 0.5;
  if (d > maxD) { dx *= maxD / d; dy *= maxD / d; d = maxD; }
  const a = Math.atan2(dy, dx);
  const cosA = clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1);
  const A = Math.acos(cosA) * bend;
  return { ex: ax + Math.cos(a + A) * l1, ey: ay + Math.sin(a + A) * l1, hx: ax + dx, hy: ay + dy };
}

/** Neutral pose. Everything a scene may animate. */
export const BASE = {
  lean: 0, crouch: 0, bob: 0, tilt: 0, yaw: 0, sway: 0,
  handL: [-100, -236], handR: [100, -236],
  footL: [-40, 0], footR: [40, 0],
  mouth: 'closed', mouthOpen: 0.6, brow: 0, eyes: 1, look: [0, 0],
  wind: 0.25, hold: 0.0,
};
const lerpV = (a, b, k) => Array.isArray(a) ? a.map((v, i) => lerp(v, b[i], k)) : typeof a === 'number' ? lerp(a, b, k) : (k < 0.5 ? a : b);
/** Blend two poses (missing keys fall back to BASE). Strings switch at the midpoint. */
export function lerpPose(a, b, k) {
  const out = {};
  for (const key of Object.keys(BASE)) out[key] = lerpV(a[key] ?? BASE[key], b[key] ?? BASE[key], k);
  return out;
}
export const pose = p => ({ ...BASE, ...p });

/** Walking / running cycle pose (works front-on or 3/4 with yaw). */
export function walkPose(t, { speed = 1.8, stride = 52, lift = 34, yaw = 0.55, lean = 0.04, arms = 1, run = 0, face = 'closed' } = {}) {
  const p = t * speed * TAU, s = Math.sin(p), c = Math.cos(p);
  const k = 1 + run * 0.9;
  const sx = Math.abs(yaw) > 0.2 ? 1 : 0.35;
  return pose({
    lean: lean + run * 0.14, bob: -Math.abs(c) * 12 * k, yaw, tilt: s * 0.03, mouth: face,
    footL: [-36 + s * stride * k * sx, -Math.max(0, -c) * lift * k],
    footR: [36 - s * stride * k * sx, -Math.max(0, c) * lift * k],
    handL: [-96 - s * 34 * arms * k * sx, -226 + Math.max(0, c) * 24 * arms * k - run * 40],
    handR: [96 + s * 34 * arms * k * sx, -226 + Math.max(0, -c) * 24 * arms * k - run * 40],
  });
}

/** Looks (palettes + gear). */
export const LOOKS = {
  gideon: {
    skin: '#c58a5b', skinDark: '#8f5a3a', robe: '#e2d3ad', robeDark: '#a9946a', sash: '#8a3b25', cloak: '#3f5a4c',
    hair: '#2a1c15', beard: '#2a1c15', headcloth: '#efe4c8', cord: '#4a2a1c', sleeve: '#e2d3ad', sandal: '#5b3a24',
    beardLen: 1, cloakOn: true, helmet: null,
  },
  warrior: {
    skin: '#b9794c', skinDark: '#85502f', robe: '#c8b58a', robeDark: '#8f7c52', sash: '#6a2f22', cloak: '#524033',
    hair: '#1d1410', beard: '#1d1410', headcloth: '#d9c9a0', cord: '#3b2216', sleeve: '#c8b58a', sandal: '#4a2f1c',
    beardLen: 0.7, cloakOn: false, helmet: null,
  },
  enemy: {
    skin: '#a76a45', skinDark: '#764527', robe: '#7a2a2c', robeDark: '#4d1a1e', sash: '#241519', cloak: '#3a1d27',
    hair: '#150e0d', beard: '#150e0d', headcloth: '#3a2a22', cord: '#150e0d', sleeve: '#7a2a2c', sandal: '#2d1d16',
    beardLen: 0.5, cloakOn: false, helmet: { col: '#9c7a3c', crest: '#a52a24' },
  },
};

/* ---------- little shape helpers ---------- */
function blob(c, pts) { // smooth closed path through points (Catmull-Rom -> bezier)
  const n = pts.length;
  c.moveTo((pts[0][0] + pts[n - 1][0]) / 2, (pts[0][1] + pts[n - 1][1]) / 2);
  for (let i = 0; i < n; i++) {
    const p = pts[i], q = pts[(i + 1) % n];
    c.quadraticCurveTo(p[0], p[1], (p[0] + q[0]) / 2, (p[1] + q[1]) / 2);
  }
  c.closePath();
}
function inked(c, draw, fill, o = 8, stroke = INK) {
  c.beginPath(); draw();
  c.fillStyle = fill; c.fill();
  c.lineWidth = o; c.strokeStyle = stroke; c.lineJoin = 'round'; c.lineCap = 'round'; c.stroke();
}
/** Warm rim light from one side + cool shadow on the other, clipped to the current path. */
function lightPass(c, bx, by, bw, bh, L) {
  if (!L) return;
  const dir = L.dir ?? 1, amt = L.amt ?? 1;
  const g = c.createLinearGradient(bx + bw * (dir > 0 ? 0 : 1), 0, bx + bw * (dir > 0 ? 1 : 0), 0);
  g.addColorStop(0, `rgba(6,4,20,${0.42 * (L.shade ?? 1)})`);
  g.addColorStop(0.45, 'rgba(6,4,20,0)');
  g.addColorStop(0.72, 'rgba(255,140,50,0)');
  g.addColorStop(1, `rgba(255,170,70,${0.62 * amt})`);
  c.save(); c.clip(); c.fillStyle = g; c.fillRect(bx, by, bw, bh); c.restore();
}
function limb(c, pts, widths, fill, o, hi) {
  c.lineCap = 'round'; c.lineJoin = 'round';
  c.strokeStyle = INK;
  for (let i = 0; i < pts.length - 1; i++) {
    c.lineWidth = widths[i] + o * 2; c.beginPath(); c.moveTo(...pts[i]); c.lineTo(...pts[i + 1]); c.stroke();
  }
  for (let i = 0; i < pts.length - 1; i++) {
    c.lineWidth = widths[i]; c.strokeStyle = Array.isArray(fill) ? fill[i] : fill;
    c.beginPath(); c.moveTo(...pts[i]); c.lineTo(...pts[i + 1]); c.stroke();
  }
  if (hi) {
    c.strokeStyle = hi.col; c.globalAlpha = hi.a;
    for (let i = 0; i < pts.length - 1; i++) {
      c.lineWidth = widths[i] * 0.26; c.beginPath();
      c.moveTo(pts[i][0] + hi.dx * widths[i] * 0.3, pts[i][1]); c.lineTo(pts[i + 1][0] + hi.dx * widths[i] * 0.3, pts[i + 1][1]); c.stroke();
    }
    c.globalAlpha = 1;
  }
}

function hand(c, x, y, a, look, o, L, grip = true) {
  c.save(); c.translate(x, y); c.rotate(a);
  inked(c, () => c.ellipse(0, 0, 25, grip ? 23 : 27, 0, 0, TAU), look.skin, o);
  c.beginPath(); c.ellipse(0, 0, 25, 23, 0, 0, TAU);
  lightPass(c, -25, -25, 50, 50, L);
  // thumb + finger knuckle lines so it reads as a gripping hand
  c.strokeStyle = INK; c.lineWidth = 3.5; c.lineCap = 'round';
  if (grip) { for (const dy of [-8, 2, 12]) { c.beginPath(); c.moveTo(4, dy); c.lineTo(17, dy + 1); c.stroke(); } }
  inked(c, () => c.ellipse(-8, -14, 8, 11, 0.5, 0, TAU), look.skin, 4);
  c.restore();
}

/* ---------- the actor ---------- */
/**
 * @param c    canvas context
 * @param x,y  world position of the feet; s scale; pose from pose()/lerpPose()/walkPose(); look from LOOKS
 * @param opts { t, facing=1, back=false, light:{dir,amt,shade}, holdL, holdR: fn(c,{x,y,a}) draws a prop in the hand,
 *               o: outline width, cutBelow: only draw above this local y (for waist-up shots) }
 * @returns joint positions in world space for effects (head, handL, handR, shoulderC)
 */
export function drawActor(c, x, y, s, P, look = LOOKS.gideon, opts = {}) {
  const { t = 0, facing = 1, back: showBack = false, light = { dir: 1, amt: 1 }, holdL, holdR, o = 8, torso = true } = opts;
  const yaw = P.yaw, ya = Math.abs(yaw);
  c.save();
  c.translate(x, y); c.scale(s * facing, s);
  const L = light;

  // ---- skeleton
  const hip = [P.sway, -252 + P.crouch * 104 + P.bob];
  const lean = P.lean;
  const up = (px, py) => { const r = rot(px, py, lean); return [hip[0] + r[0], hip[1] + r[1]]; };
  const sc = up(0, -176);
  const sw = 64 * (1 - 0.32 * ya);
  const shL = up(-sw, -168), shR = up(sw, -168);
  const neck = up(0, -190);
  const headC = [neck[0] + Math.sin(lean * 1.4 + P.tilt) * 20, neck[1] - 76 * Math.cos(P.tilt * 0.6)];
  const hw = 36 * (1 - 0.18 * ya);
  const hipL = [hip[0] - hw, hip[1]], hipR = [hip[0] + hw, hip[1]];

  // ---- cloak (behind everything), secondary motion lags the lean
  const wob = (k, ph) => Math.sin(t * 2.6 + ph) * 16 * P.wind * k;
  if (look.cloakOn) {
    const cl = look.cloak;
    c.beginPath();
    const cx0 = shL[0] - 6, cx1 = shR[0] + 6, hemY = -84 + P.crouch * 40;
    const drag = -lean * 150 - yaw * 40;
    c.moveTo(cx0 + 4, shL[1] - 12);
    c.quadraticCurveTo(cx0 - 52 + drag * 0.4, hip[1] - 40, cx0 - 40 + drag + wob(1, 0), hemY);
    c.quadraticCurveTo(hip[0] + drag * 1.1 + wob(1.3, 1.5), hemY + 58, cx1 + 40 + drag + wob(1, 3), hemY + 6);
    c.quadraticCurveTo(cx1 + 52 + drag * 0.4, hip[1] - 40, cx1 - 4, shR[1] - 12);
    c.closePath();
    c.fillStyle = cl; c.fill(); c.lineWidth = o; c.strokeStyle = INK; c.lineJoin = 'round'; c.stroke();
    lightPass(c, cx0 - 60, shL[1] - 20, cx1 - cx0 + 120, 330, L);
    c.strokeStyle = 'rgba(0,0,0,.3)'; c.lineWidth = 5;
    for (const f of [0.25, 0.5, 0.75]) { c.beginPath(); c.moveTo(lerp(cx0, cx1, f), shL[1]); c.quadraticCurveTo(lerp(cx0, cx1, f) + drag * 0.5, hip[1], lerp(cx0 - 30, cx1 + 30, f) + drag + wob(1, f * 4), hemY + 20); c.stroke(); }
  }

  // ---- legs (IK). knees point outward/forward.
  const bendL = -1, bendR = 1;
  const legs = [[hipL, P.footL, bendL], [hipR, P.footR, bendR]];
  for (const [h, f, b] of legs) {
    const r = ik2(h[0], h[1], f[0], f[1], 128, 126, b * (yaw >= 0 ? 1 : -1) * 1);
    limb(c, [[h[0], h[1]], [r.ex, r.ey], [r.hx, r.hy]], [46, 38], [look.robeDark, look.skin], o, null);
    // sandal
    c.save(); c.translate(r.hx + (yaw * 10), r.hy + 6);
    inked(c, () => c.ellipse(yaw * 8 + (b > 0 ? 8 : -8), 0, 38, 17, 0, 0, TAU), look.sandal, o * 0.85);
    c.restore();
  }

  // ---- torso / tunic
  if (torso) {
    const flare = 28 + P.crouch * 18 + Math.abs(P.lean) * 30;
    const hemY = -96 + P.crouch * 52 + (P.footL[1] + P.footR[1]) * 0.12;
    const wL = shL, wR = shR;
    const hl = hipL[0] - flare - 14 * ya, hr = hipR[0] + flare + 14 * ya;
    c.beginPath();
    c.moveTo(wL[0] - 12, wL[1] - 8);
    c.quadraticCurveTo(wL[0] - 20, hip[1] - 60, hl + wob(0.5, 2), hemY);
    c.quadraticCurveTo(hip[0] + wob(0.6, 4), hemY + 22, hr + wob(0.5, 5), hemY);
    c.quadraticCurveTo(wR[0] + 20, hip[1] - 60, wR[0] + 12, wR[1] - 8);
    c.quadraticCurveTo(sc[0], sc[1] - 34, wL[0] - 12, wL[1] - 8);
    c.closePath();
    c.fillStyle = look.robe; c.fill(); c.lineWidth = o; c.strokeStyle = INK; c.lineJoin = 'round'; c.stroke();
    lightPass(c, hl - 20, shL[1] - 30, hr - hl + 40, 330, L);
    // folds
    c.strokeStyle = look.robeDark; c.lineWidth = 6; c.lineCap = 'round';
    for (const f of [-0.55, -0.2, 0.3, 0.62]) {
      c.beginPath(); c.moveTo(lerp(hl, hr, 0.5 + f * 0.4) * 0.5 + hip[0] * 0.5 + f * 20, hip[1] + 10);
      c.quadraticCurveTo(hip[0] + f * 60 + wob(0.4, f * 9), hip[1] + 60, hip[0] + f * 118 + wob(0.8, f * 6), hemY - 6); c.stroke();
    }
    // chest edge / collar
    c.strokeStyle = look.robeDark; c.lineWidth = 7;
    c.beginPath(); c.moveTo(neck[0] - 26, neck[1] + 6); c.quadraticCurveTo(sc[0] + yaw * 8, sc[1] + 18, neck[0] + 26, neck[1] + 6); c.stroke();
    // sash / belt
    const by = hip[1] - 26, bl = up(-52, -38), br = up(52, -38);
    c.beginPath(); c.moveTo(bl[0] - 8, bl[1]); c.lineTo(br[0] + 8, br[1]); c.lineTo(br[0] + 10, br[1] + 34); c.lineTo(bl[0] - 10, bl[1] + 34); c.closePath();
    c.fillStyle = look.sash; c.fill(); c.lineWidth = o * 0.8; c.strokeStyle = INK; c.stroke();
    // sash tail
    c.beginPath(); c.moveTo(br[0] - 8, br[1] + 26);
    c.quadraticCurveTo(br[0] + 18 + wob(0.7, 1), br[1] + 70, br[0] + 8 + wob(1, 2.2), br[1] + 112);
    c.lineTo(br[0] - 22 + wob(1, 2), br[1] + 106); c.quadraticCurveTo(br[0] - 14, br[1] + 70, br[0] - 24, br[1] + 28); c.closePath();
    c.fillStyle = look.sash; c.fill(); c.stroke();
    void by;
  }

  // ---- head (before arms so raised arms overlap it naturally)
  drawHead(c, headC, P, look, { t, yaw, L, o, back: showBack, tilt: P.tilt + lean * 0.8 });

  // ---- arms (IK to hand targets), front arm last
  const arms = [[shL, P.handL, -1, holdL], [shR, P.handR, 1, holdR]];
  const out = { head: headC, shoulderC: sc };
  for (const [sh, hnd, b, hold] of arms) {
    // pick the elbow that sits OUTWARD and LOWER (natural human bend), not the one that folds through the body
    const cand = [1, -1].map(bd => ik2(sh[0], sh[1], hnd[0], hnd[1], 112, 108, bd));
    const score = q => b * (q.ex - sh[0]) * 1.0 + (q.ey - sh[1]) * 0.55;
    const r = score(cand[0]) >= score(cand[1]) ? cand[0] : cand[1];
    limb(c, [[sh[0], sh[1]], [r.ex, r.ey], [r.hx, r.hy]], [52, 42], [look.sleeve, look.skin], o,
      { col: AMBER, a: 0.55 * (L?.amt ?? 1), dx: (L?.dir ?? 1) });
    const fa = Math.atan2(r.hy - r.ey, r.hx - r.ex);
    // cuff
    const cx = lerp(r.ex, r.hx, 0.18), cy = lerp(r.ey, r.hy, 0.18);
    c.save(); c.translate(cx, cy); c.rotate(fa); inked(c, () => c.rect(-5, -22, 10, 44), look.robeDark, o * 0.6); c.restore();
    if (hold) hold(c, { x: r.hx, y: r.hy, a: fa, ex: r.ex, ey: r.ey });
    hand(c, r.hx, r.hy, fa, look, o * 0.8, L, !!hold || true);
    out[b < 0 ? 'handL' : 'handR'] = [x + facing * s * r.hx, y + s * r.hy];
  }
  c.restore();
  out.head = [x + facing * s * headC[0], y + s * headC[1]];
  return out;
}

function drawHead(c, h, P, look, { t, yaw, L, o, back: showBack, tilt }) {
  c.save();
  c.translate(h[0], h[1]); c.rotate(tilt);
  const fx = yaw * 24;
  const rx = 56 * (1 - 0.08 * Math.abs(yaw)), ry = 63;
  const hasHelm = !!look.helmet;
  // headcloth tails behind head (secondary motion)
  const tl = Math.sin(t * 3.1) * 12 * P.wind;
  if (!showBack || true) {
    c.beginPath();
    c.moveTo(-rx + 4, -ry * 0.2);
    c.quadraticCurveTo(-rx - 34 + tl * 0.5, 40, -rx - 22 + tl, 104);
    c.lineTo(-rx + 22 + tl * 0.8, 98); c.quadraticCurveTo(-rx + 18, 40, -rx + 22, 20); c.closePath();
    if (!hasHelm) { c.fillStyle = look.headcloth; c.fill(); c.lineWidth = o * 0.8; c.strokeStyle = INK; c.stroke(); }
  }
  // neck
  inked(c, () => c.rect(-24, 40, 48, 50), look.skinDark, o * 0.8);
  // ears
  for (const m of [-1, 1]) inked(c, () => c.ellipse(m * (rx - 2) + fx * 0.3, 6, 11, 17, 0, 0, TAU), look.skin, o * 0.7);
  // face
  c.beginPath(); c.ellipse(fx * 0.3, 2, rx, ry, 0, 0, TAU);
  c.fillStyle = look.skin; c.fill(); c.lineWidth = o; c.strokeStyle = INK; c.stroke();
  lightPass(c, -rx, -ry, rx * 2, ry * 2, L);
  if (!showBack) {
    // beard
    if (look.beardLen > 0) {
      const bl = look.beardLen;
      c.beginPath();
      c.moveTo(-rx + 4 + fx * 0.3, -6);
      c.quadraticCurveTo(-rx - 2, 46, -22 + fx * 0.3, 52 + 40 * bl);
      c.quadraticCurveTo(fx * 0.3, 62 + 52 * bl, 22 + fx * 0.3, 52 + 40 * bl);
      c.quadraticCurveTo(rx + 2 + fx * 0.3, 46, rx - 4 + fx * 0.3, -6);
      c.quadraticCurveTo(rx - 18 + fx * 0.3, 22, 30 + fx, 30);
      c.quadraticCurveTo(fx, 22, -30 + fx, 30);
      c.quadraticCurveTo(-rx + 18 + fx * 0.3, 22, -rx + 4 + fx * 0.3, -6);
      c.closePath();
      c.fillStyle = look.beard; c.fill(); c.lineWidth = o * 0.9; c.strokeStyle = INK; c.stroke();
      c.strokeStyle = 'rgba(255,255,255,.12)'; c.lineWidth = 3;
      for (const k of [-0.5, 0, 0.5]) { c.beginPath(); c.moveTo(k * 36 + fx * 0.3, 44); c.lineTo(k * 30 + fx * 0.3, 50 + 34 * bl); c.stroke(); }
    }
    // eyes
    const eo = clamp(P.eyes, 0.08, 1.25);
    for (const m of [-1, 1]) {
      const ex = m * 24 + fx, ey = -8;
      c.save(); c.translate(ex, ey);
      inked(c, () => c.ellipse(0, 0, 14, 12 * eo, 0, 0, TAU), '#fbf6e8', o * 0.5);
      c.fillStyle = '#1a100c';
      c.beginPath(); c.arc(P.look[0] * 5 + yaw * 3, P.look[1] * 4, 6.2, 0, TAU); c.fill();
      c.fillStyle = '#fff'; c.beginPath(); c.arc(P.look[0] * 5 + yaw * 3 + 2, P.look[1] * 4 - 2, 2, 0, TAU); c.fill();
      c.restore();
      // brow: positive brow = angry (inner end down), negative = worried
      c.strokeStyle = look.hair; c.lineWidth = 11; c.lineCap = 'round';
      const inner = P.brow * 10, outer = -P.brow * 6;
      c.beginPath(); c.moveTo(ex - m * 20, ey - 26 + outer); c.lineTo(ex + m * 14, ey - 27 + inner); c.stroke();
    }
    // nose
    c.fillStyle = look.skinDark; c.strokeStyle = INK; c.lineWidth = o * 0.5;
    c.beginPath(); c.moveTo(fx - 4, -2); c.quadraticCurveTo(fx + 14, 20, fx + 8, 26); c.quadraticCurveTo(fx - 2, 30, fx - 12, 24); c.quadraticCurveTo(fx - 6, 14, fx - 4, -2); c.fill(); c.stroke();
    // mouth
    const my = 40;
    c.lineCap = 'round';
    if (P.mouth === 'open' || P.mouth === 'shout') {
      const w = P.mouth === 'shout' ? 22 : 15, hgt = 8 + 30 * P.mouthOpen * (P.mouth === 'shout' ? 1.2 : 0.8);
      c.beginPath(); c.ellipse(fx, my + hgt * 0.4, w, hgt, 0, 0, TAU); c.fillStyle = '#3a0f14'; c.fill(); c.lineWidth = o * 0.55; c.strokeStyle = INK; c.stroke();
      c.fillStyle = '#f2e8d0'; c.beginPath(); c.rect(fx - w * 0.6, my - 2, w * 1.2, 7); c.fill();
      c.fillStyle = '#b3414a'; c.beginPath(); c.ellipse(fx, my + hgt * 0.8, w * 0.55, hgt * 0.35, 0, 0, TAU); c.fill();
    } else if (P.mouth === 'smile') {
      c.strokeStyle = '#2a0f10'; c.lineWidth = 7; c.beginPath(); c.moveTo(fx - 17, my - 3); c.quadraticCurveTo(fx, my + 16, fx + 17, my - 3); c.stroke();
    } else {
      c.strokeStyle = '#2a0f10'; c.lineWidth = 7; c.beginPath(); c.moveTo(fx - 14, my + 2); c.quadraticCurveTo(fx, my + (P.mouth === 'grim' ? -3 : 5), fx + 14, my + 2); c.stroke();
    }
    // moustache over mouth
    if (look.beardLen > 0) {
      c.fillStyle = look.beard; c.beginPath();
      c.moveTo(fx, 27); c.quadraticCurveTo(fx - 22, 22, fx - 32, 34); c.quadraticCurveTo(fx - 16, 38, fx, 33);
      c.quadraticCurveTo(fx + 16, 38, fx + 32, 34); c.quadraticCurveTo(fx + 22, 22, fx, 27); c.fill();
      c.lineWidth = 3; c.strokeStyle = INK; c.stroke();
    }
  } else {
    c.fillStyle = look.hair; c.beginPath(); c.ellipse(0, 0, rx - 2, ry - 2, 0, 0, TAU); c.fill();
  }
  // headgear
  if (hasHelm) {
    const hm = look.helmet;
    c.beginPath(); c.moveTo(-rx - 6, -6); c.quadraticCurveTo(-rx - 8, -ry - 30, 0, -ry - 36); c.quadraticCurveTo(rx + 8, -ry - 30, rx + 6, -6);
    c.lineTo(rx - 8, -22); c.quadraticCurveTo(0, -34, -rx + 8, -22); c.closePath();
    c.fillStyle = hm.col; c.fill(); c.lineWidth = o; c.strokeStyle = INK; c.stroke();
    lightPass(c, -rx, -ry - 40, rx * 2, 80, L);
    // nose guard + crest
    c.fillStyle = hm.col; c.beginPath(); c.rect(-6 + fx, -30, 12, 44); c.fill(); c.lineWidth = o * 0.6; c.stroke();
    c.beginPath(); c.moveTo(-14, -ry - 30); c.quadraticCurveTo(0 + Math.sin(t * 5) * 6, -ry - 98, 20 + Math.sin(t * 5) * 8, -ry - 40); c.closePath();
    c.fillStyle = hm.crest; c.fill(); c.lineWidth = o * 0.8; c.stroke();
  } else {
    // headcloth wrapped over the head
    c.beginPath();
    c.moveTo(-rx - 6, 8);
    c.quadraticCurveTo(-rx - 12, -ry - 26, 0, -ry - 30);
    c.quadraticCurveTo(rx + 12, -ry - 26, rx + 6, 8);
    c.quadraticCurveTo(rx - 4, -30 + yaw * 4, fx * 0.5 + 24, -34);
    c.quadraticCurveTo(fx * 0.5, -44, fx * 0.5 - 24, -34);
    c.quadraticCurveTo(-rx + 4, -30 - yaw * 4, -rx - 6, 8);
    c.closePath();
    c.fillStyle = look.headcloth; c.fill(); c.lineWidth = o; c.strokeStyle = INK; c.stroke();
    lightPass(c, -rx - 10, -ry - 30, rx * 2 + 20, 90, L);
    // cord band (two twisted ropes)
    c.strokeStyle = look.cord; c.lineWidth = 11; c.lineCap = 'round';
    c.beginPath(); c.moveTo(-rx + 2, -22); c.quadraticCurveTo(fx * 0.5, -48, rx - 2, -22); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.18)'; c.lineWidth = 3;
    c.beginPath(); c.moveTo(-rx + 6, -26); c.quadraticCurveTo(fx * 0.5, -52, rx - 6, -26); c.stroke();
    // cloth folds
    c.strokeStyle = 'rgba(80,60,30,.35)'; c.lineWidth = 4;
    for (const k of [-0.5, 0, 0.5]) { c.beginPath(); c.moveTo(k * 40, -ry - 22); c.quadraticCurveTo(k * 56 + fx * 0.4, -ry * 0.7, k * 52, -52); c.stroke(); }
  }
  c.restore();
}
