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
  handL: [-104, -236], handR: [104, -236],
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

/* ---------- shape helpers ---------- */
function capPath(c, p, q, r0, r1) {
  const a = Math.atan2(q[1] - p[1], q[0] - p[0]);
  c.beginPath();
  c.arc(p[0], p[1], r0, a + Math.PI / 2, a + Math.PI * 1.5);
  c.arc(q[0], q[1], r1, a - Math.PI / 2, a + Math.PI / 2);
  c.closePath();
}
/** Tapered limb chain: all outlines first (so joints stay clean), then fills. segs = [[p,q,r0,r1,color],...] */
function chain(c, segs, o) {
  for (const [p, q, r0, r1] of segs) { capPath(c, p, q, r0 + o, r1 + o); c.fillStyle = INK; c.fill(); }
  for (const [p, q, r0, r1, col] of segs) { capPath(c, p, q, r0, r1); c.fillStyle = col; c.fill(); }
}
function inked(c, draw, fill, o = 8, stroke = INK) {
  c.beginPath(); draw();
  c.fillStyle = fill; c.fill();
  c.lineWidth = o; c.strokeStyle = stroke; c.lineJoin = 'round'; c.lineCap = 'round'; c.stroke();
}
/** Warm rim light on the lit side + cool shadow on the far side, clipped to the CURRENT path. */
function lightPass(c, bx, by, bw, bh, L) {
  if (!L) return;
  const dir = L.dir ?? 1, amt = L.amt ?? 1;
  const g = c.createLinearGradient(bx + bw * (dir > 0 ? 0 : 1), 0, bx + bw * (dir > 0 ? 1 : 0), 0);
  g.addColorStop(0, `rgba(6,4,20,${0.45 * (L.shade ?? 1)})`);
  g.addColorStop(0.5, 'rgba(6,4,20,0)');
  g.addColorStop(0.78, 'rgba(255,140,50,0)');
  g.addColorStop(1, `rgba(255,170,70,${0.6 * amt})`);
  c.save(); c.clip(); c.fillStyle = g; c.fillRect(bx, by, bw, bh); c.restore();
}
function limbLight(c, segs, L) {
  if (!L) return;
  c.save(); c.lineCap = 'round';
  for (const [p, q, r0, r1] of segs) {
    capPath(c, p, q, r0, r1); c.save(); c.clip();
    const sx = (L.dir ?? 1) > 0 ? 1 : -1;
    c.strokeStyle = `rgba(255,175,80,${0.55 * (L.amt ?? 1)})`; c.lineWidth = r0 * 0.5;
    c.beginPath(); c.moveTo(p[0] + sx * r0 * 0.75, p[1]); c.lineTo(q[0] + sx * r1 * 0.75, q[1]); c.stroke();
    c.strokeStyle = `rgba(8,5,22,${0.3 * (L.shade ?? 1)})`; c.lineWidth = r0 * 0.7;
    c.beginPath(); c.moveTo(p[0] - sx * r0 * 0.8, p[1]); c.lineTo(q[0] - sx * r1 * 0.8, q[1]); c.stroke();
    c.restore();
  }
  c.restore();
}

/** A clenched hand: palm, four finger bars, thumb over them. Wrist is at (x,y), pointing along angle a. */
function hand(c, x, y, a, look, o, L) {
  c.save(); c.translate(x, y); c.rotate(a);
  const rr = (X, Y, w, h, r) => { c.moveTo(X + r, Y); c.arcTo(X + w, Y, X + w, Y + h, r); c.arcTo(X + w, Y + h, X, Y + h, r); c.arcTo(X, Y + h, X, Y, r); c.arcTo(X, Y, X + w, Y, r); c.closePath(); };
  inked(c, () => rr(-6, -19, 38, 38, 12), look.skin, o);
  lightPass(c, -6, -19, 38, 38, L);
  for (let i = 0; i < 4; i++) inked(c, () => rr(14 + (i === 0 || i === 3 ? 0 : 3), -19 + i * 9.6, 20, 10.5, 5), look.skin, o * 0.55);
  inked(c, () => c.ellipse(10, -18, 14, 8, 0.25, 0, TAU), look.skin, o * 0.6);
  c.restore();
}

/* ---------- the actor ---------- */
/**
 * @param c    canvas context
 * @param x,y  world position of the feet; s scale; pose from pose()/lerpPose()/walkPose(); look from LOOKS
 * @param opts { t, facing=1, back=false, light:{dir,amt,shade}, holdL, holdR: fn(c,{x,y,a}) draws a prop in the hand, o: outline width }
 * @returns joint positions in world space for effects (head, handL, handR)
 * Proportions: ~7 heads tall, shoulders ~1.8 heads wide, tapered arms with biceps/forearm, calves, fists with fingers.
 */
export function drawActor(c, x, y, s, P, look = LOOKS.gideon, opts = {}) {
  const { t = 0, facing = 1, back: showBack = false, light = { dir: 1, amt: 1 }, holdL, holdR, o = 5.5 } = opts;
  const yaw = P.yaw, ya = Math.abs(yaw), L = light;
  const build = look.build ?? 1.0, ht = look.height ?? 1.0;
  c.save();
  c.translate(x, y); c.scale(s * facing * ht, s * ht);

  const breath = Math.sin(t * 2.3) * 2.2;
  const hip = [P.sway, -285 + P.crouch * 115 + P.bob];
  const up = (px, py) => { const r = rot(px, py, P.lean); return [hip[0] + r[0], hip[1] + r[1]]; };
  const sw = 74 * build * (1 - 0.3 * ya);
  const shY = -172 + breath * 0.6;
  const shL = up(-sw, shY), shR = up(sw, shY);
  const nb = up(0, shY - 10), nt = up(0, shY - 36);
  const headC = [nt[0] + Math.sin(P.lean * 1.4 + P.tilt) * 10, nt[1] - 46];
  const hw = 27 * (0.85 + 0.15 * build) * (1 - 0.2 * ya);
  const hipL = [hip[0] - hw, hip[1]], hipR = [hip[0] + hw, hip[1]];
  const wob = (k, ph) => Math.sin(t * 2.6 + ph) * 16 * P.wind * k;

  // ---- cloak behind everything
  if (look.cloakOn) {
    const cx0 = shL[0] - 8, cx1 = shR[0] + 8, hemY = hip[1] + 150 + P.crouch * 10;
    const drag = -P.lean * 150 - yaw * 40;
    c.beginPath();
    c.moveTo(cx0 + 6, shL[1] - 12);
    c.quadraticCurveTo(cx0 - 44 + drag * 0.4, hip[1] - 20, cx0 - 40 + drag + wob(1, 0), hemY);
    c.quadraticCurveTo(hip[0] + drag * 1.1 + wob(1.3, 1.5), hemY + 54, cx1 + 40 + drag + wob(1, 3), hemY + 4);
    c.quadraticCurveTo(cx1 + 44 + drag * 0.4, hip[1] - 20, cx1 - 6, shR[1] - 12);
    c.closePath();
    c.fillStyle = look.cloak; c.fill(); c.lineWidth = o; c.strokeStyle = INK; c.lineJoin = 'round'; c.stroke();
    lightPass(c, cx0 - 60, shL[1] - 20, cx1 - cx0 + 120, 400, L);
    c.strokeStyle = 'rgba(0,0,0,.3)'; c.lineWidth = 4.5;
    for (const f of [0.28, 0.55, 0.8]) { c.beginPath(); c.moveTo(lerp(cx0, cx1, f), shL[1] + 10); c.quadraticCurveTo(lerp(cx0, cx1, f) + drag * 0.5, hip[1], lerp(cx0 - 30, cx1 + 30, f) + drag + wob(1, f * 4), hemY + 20); c.stroke(); }
  }

  // ---- legs: thigh (under tunic) + calf with real taper, sandals
  for (const [h, f, b] of [[hipL, P.footL, -1], [hipR, P.footR, 1]]) {
    const r = ik2(h[0], h[1], f[0], f[1], 142, 140, b * (yaw >= 0 ? 1 : -1));
    const segs = [[[h[0], h[1]], [r.ex, r.ey], 24, 18.5, look.robeDark], [[r.ex, r.ey], [r.hx, r.hy - 8], 17.5, 11.5, look.skin]];
    chain(c, segs, o); limbLight(c, [segs[1]], L);
    c.save(); c.translate(r.hx, r.hy);
    const dir = b > 0 ? 1 : -1;
    inked(c, () => { c.moveTo(-14, -16); c.quadraticCurveTo(-18, 6, -10, 12); c.lineTo(dir * 34 + yaw * 14, 12); c.quadraticCurveTo(dir * 44 + yaw * 14, 4, dir * 30 + yaw * 14, -2); c.quadraticCurveTo(10, -6, 14, -16); c.closePath(); }, look.sandal, o * 0.85);
    c.strokeStyle = INK; c.lineWidth = 3.5; c.beginPath(); c.moveTo(-12, -6); c.lineTo(12, -8); c.stroke();
    c.restore();
  }

  // ---- outfit: 'tunic' (default), 'robe' (ankle-length flowing), or 'armor' (breastplate + pleated skirt)
  const outfit = look.outfit ?? 'tunic';
  const hemY = outfit === 'robe'
    ? hip[1] + 248 + (P.footL[1] + P.footR[1]) * 0.06
    : hip[1] + 138 + (P.footL[1] + P.footR[1]) * 0.1;
  const flare = (outfit === 'robe' ? 76 : 62) + P.crouch * 14 + Math.abs(P.lean) * 26 + ya * 8;
  const aL = up(-56, shY + 92), aR = up(56, shY + 92), wL = up(-46, -10), wR = up(46, -10);
  c.beginPath();
  c.moveTo(nb[0] - 24, nb[1]);
  c.quadraticCurveTo(shL[0] + 10, shL[1] - 12, shL[0] - 14, shL[1] + 16);
  c.quadraticCurveTo(aL[0] - 6, aL[1] - 30, wL[0] - 2, wL[1]);
  c.quadraticCurveTo(hip[0] - flare * 0.85 + wob(0.4, 2), hip[1] + 60, hip[0] - flare + wob(0.6, 3), hemY);
  c.quadraticCurveTo(hip[0] + wob(0.6, 4), hemY + 20, hip[0] + flare + wob(0.6, 5), hemY);
  c.quadraticCurveTo(hip[0] + flare * 0.85 + wob(0.4, 2), hip[1] + 60, wR[0] + 2, wR[1]);
  c.quadraticCurveTo(aR[0] + 6, aR[1] - 30, shR[0] + 14, shR[1] + 16);
  c.quadraticCurveTo(shR[0] - 10, shR[1] - 12, nb[0] + 24, nb[1]);
  c.quadraticCurveTo(nb[0], nb[1] + 12, nb[0] - 24, nb[1]);
  c.closePath();
  c.fillStyle = outfit === 'armor' ? look.robeDark : look.robe;
  c.fill(); c.lineWidth = o; c.strokeStyle = INK; c.lineJoin = 'round'; c.stroke();
  lightPass(c, hip[0] - flare - 20, shL[1] - 30, flare * 2 + 40, outfit === 'robe' ? 460 : 360, L);

  if (outfit === 'armor') {
    // Sculpted breastplate over upper torso
    c.beginPath();
    c.moveTo(nb[0] - 28, nb[1] + 4);
    c.lineTo(shL[0] + 2, shL[1] + 12);
    c.lineTo(wL[0] + 4, wL[1] - 6);
    c.quadraticCurveTo(hip[0], hip[1] + 4, wR[0] - 4, wR[1] - 6);
    c.lineTo(shR[0] - 2, shR[1] + 12);
    c.lineTo(nb[0] + 28, nb[1] + 4);
    c.quadraticCurveTo(nb[0], nb[1] + 26, nb[0] - 28, nb[1] + 4);
    c.closePath();
    c.fillStyle = look.armor ?? '#8c8f96';
    c.fill(); c.lineWidth = o * 0.85; c.strokeStyle = INK; c.stroke();
    // Chest plate highlight & ridge lines
    c.strokeStyle = 'rgba(255,255,255,0.28)'; c.lineWidth = 4;
    c.beginPath(); c.moveTo(nb[0] - 16, shY + 52); c.quadraticCurveTo(nb[0], shY + 64, nb[0] + 16, shY + 52); c.stroke();
    c.beginPath(); c.moveTo(nb[0], shY + 60); c.lineTo(nb[0], hip[1] - 18); c.stroke();
    // Pleated skirt strips
    c.strokeStyle = INK; c.lineWidth = 4;
    for (const f of [-0.6, -0.3, 0, 0.3, 0.6]) {
      c.beginPath(); c.moveTo(hip[0] + f * 44, hip[1] + 14); c.lineTo(hip[0] + f * flare * 0.95, hemY - 2); c.stroke();
    }
  } else {
    // chest V (skin) + collar
    c.beginPath(); c.moveTo(nb[0] - 22, nb[1] + 2); c.lineTo(nb[0] + 22, nb[1] + 2); c.lineTo(nb[0] + yaw * 6, nb[1] + 54); c.closePath();
    c.fillStyle = look.skinDark; c.fill(); c.lineWidth = o * 0.6; c.strokeStyle = INK; c.stroke();
    c.strokeStyle = look.robeDark; c.lineWidth = 6; c.lineCap = 'round';
    c.beginPath(); c.moveTo(nb[0] - 24, nb[1]); c.lineTo(nb[0] + yaw * 6, nb[1] + 56); c.lineTo(nb[0] + 24, nb[1]); c.stroke();
    if (outfit === 'robe') {
      // diagonal mantle sash across chest for prophet/king robe
      c.strokeStyle = look.sash; c.lineWidth = 22; c.lineCap = 'round';
      c.beginPath(); c.moveTo(shL[0] + 14, shL[1] + 14); c.quadraticCurveTo(hip[0], hip[1] - 60, wR[0] - 4, wR[1] - 4); c.stroke();
    }
    // cloth folds (follow the body, a little secondary sway)
    c.strokeStyle = look.robeDark; c.lineWidth = 4.5;
    for (const f of [-0.6, -0.25, 0.2, 0.58]) { c.beginPath(); c.moveTo(hip[0] + f * 38, hip[1] + 24); c.quadraticCurveTo(hip[0] + f * 60 + wob(0.3, f * 9), hip[1] + 80, hip[0] + f * flare * 1.05 + wob(0.7, f * 6), hemY - 6); c.stroke(); }
  }
  // sash across the waist (angled) + hanging tail
  const bl = up(-50, -8), br = up(50, -8);
  c.beginPath(); c.moveTo(bl[0] - 4, bl[1] - 14); c.lineTo(br[0] + 4, br[1] - 14); c.lineTo(br[0] + 6, br[1] + 16); c.lineTo(bl[0] - 6, bl[1] + 16); c.closePath();
  c.fillStyle = look.sash; c.fill(); c.lineWidth = o * 0.8; c.strokeStyle = INK; c.stroke();
  c.beginPath(); c.moveTo(br[0] - 12, br[1] + 12);
  c.quadraticCurveTo(br[0] + 14 + wob(0.7, 1), br[1] + 56, br[0] + 6 + wob(1, 2.2), br[1] + 96);
  c.lineTo(br[0] - 24 + wob(1, 2), br[1] + 90); c.quadraticCurveTo(br[0] - 16, br[1] + 54, br[0] - 26, br[1] + 14); c.closePath();
  c.fillStyle = look.sash; c.fill(); c.stroke();

  // ---- neck
  chain(c, [[[nt[0], nt[1] - 6], [nb[0], nb[1] + 4], 15, 17, look.skinDark]], o * 0.8);

  // ---- head
  drawHead(c, headC, P, look, { t, yaw, L, o, back: showBack, tilt: P.tilt + P.lean * 0.8 });

  // ---- arms: one continuous tapered outline (no ball-joint cut at elbow or shoulder), short sleeve over upper arm
  const out = {};
  for (const [sh, hnd, b, hold] of [[shL, P.handL, -1, holdL], [shR, P.handR, 1, holdR]]) {
    const cand = [1, -1].map(bd => ik2(sh[0], sh[1], hnd[0], hnd[1], 128, 120, bd));
    const score = q => b * (q.ex - sh[0]) + (q.ey - sh[1]) * 0.55;
    const r = score(cand[0]) >= score(cand[1]) ? cand[0] : cand[1];
    const S = [sh[0] - b * 4, sh[1] + 8], E = [r.ex, r.ey], H = [r.hx, r.hy];
    const slvEnd = [lerp(S[0], E[0], 0.72), lerp(S[1], E[1], 0.72)];
    const armSegs = [
      [S, E, 23, 17.5, look.skin],
      [E, H, 17.5, 12, look.skin],
    ];
    chain(c, armSegs, o);
    limbLight(c, armSegs, L);
    // short sleeve over the upper arm, blended seamlessly at the shoulder
    const ua = Math.atan2(slvEnd[1] - S[1], slvEnd[0] - S[0]);
    const slv = [[S, slvEnd, 26, 23, look.sleeve]];
    chain(c, slv, o);
    limbLight(c, slv, L);
    // sleeve hem stripe
    c.save(); c.translate(slvEnd[0], slvEnd[1]); c.rotate(ua);
    c.strokeStyle = look.robeDark; c.lineWidth = 5; c.lineCap = 'round';
    c.beginPath(); c.moveTo(-2, -20); c.lineTo(-2, 20); c.stroke();
    c.restore();
    // small shoulder patch matching tunic fill so sleeve merges naturally into torso
    c.beginPath(); c.arc(sh[0] - b * 4, sh[1] + 8, 25, 0, TAU);
    c.fillStyle = look.sleeve; c.fill();
    // wrist wrap
    const fa = Math.atan2(H[1] - E[1], H[0] - E[0]);
    c.save(); c.translate(lerp(E[0], H[0], 0.82), lerp(E[1], H[1], 0.82)); c.rotate(fa);
    inked(c, () => c.rect(-4, -13, 9, 26), look.robeDark, o * 0.55); c.restore();
    const ang = fa;
    if (hold) hold(c, { x: H[0], y: H[1], a: ang, ex: E[0], ey: E[1] });
    hand(c, H[0] - Math.cos(ang) * 12, H[1] - Math.sin(ang) * 12, ang, look, o * 0.8, L);
    out[b < 0 ? 'handL' : 'handR'] = [x + facing * s * H[0], y + s * H[1]];
  }
  c.restore();
  out.head = [x + facing * s * headC[0], y + s * headC[1]];
  return out;
}

function drawHead(c, h, P, look, { t, yaw, L, o, back: showBack, tilt }) {
  c.save();
  c.translate(h[0], h[1]); c.rotate(tilt);
  const fx = yaw * 18, rx = 38 * (look.faceWidth ?? 1.0) * (1 - 0.1 * Math.abs(yaw)), top = -46, chin = 46;
  const hasHelm = !!look.helmet;
  const headStyle = look.headStyle ?? 'headcloth';
  const beardStyle = look.beardStyle ?? (look.beardLen > 0 ? 'full' : 'none');
  const faceShape = look.faceShape ?? 'oval';
  const eyeStyle = look.eyeStyle ?? 'almond';
  const tl = Math.sin(t * 3.1) * 10 * P.wind;
  // headcloth tails or flowing back hair behind head
  if (!hasHelm && headStyle === 'headcloth') {
    for (const m of [-1, 1]) {
      c.beginPath(); c.moveTo(m * (rx - 4), -22);
      c.quadraticCurveTo(m * (rx + 34) + tl * m, 20, m * (rx + 30) + tl * 1.4, 86);
      c.lineTo(m * (rx - 10) + tl, 80); c.quadraticCurveTo(m * (rx - 4), 30, m * (rx - 14), 4); c.closePath();
      c.fillStyle = look.headcloth; c.fill(); c.lineWidth = o * 0.8; c.strokeStyle = INK; c.lineJoin = 'round'; c.stroke();
    }
  } else if (!hasHelm && headStyle === 'hair') {
    for (const m of [-1, 1]) {
      c.beginPath(); c.moveTo(m * (rx - 2), -24);
      c.quadraticCurveTo(m * (rx + 26) + tl * m, 18, m * (rx + 18) + tl * 1.2, 68);
      c.quadraticCurveTo(m * (rx + 2), 62, m * (rx - 8), 44);
      c.closePath();
      c.fillStyle = look.hair; c.fill(); c.lineWidth = o * 0.8; c.strokeStyle = INK; c.lineJoin = 'round'; c.stroke();
    }
  }
  // ears
  for (const m of [-1, 1]) inked(c, () => c.ellipse(m * (rx - 1) + fx * 0.3, 2, 8, 13, 0, 0, TAU), look.skin, o * 0.6);
  // face shape: oval / square / round / narrow
  const face = () => {
    if (faceShape === 'square') {
      c.moveTo(fx * 0.3, top);
      c.bezierCurveTo(rx * 1.05 + fx * 0.3, top, rx * 1.04 + fx * 0.3, -4, rx * 0.98 + fx * 0.3, 28);
      c.quadraticCurveTo(rx * 0.86 + fx * 0.3, chin, fx * 0.3, chin + 2);
      c.quadraticCurveTo(-rx * 0.86 + fx * 0.3, chin, -rx * 0.98 + fx * 0.3, 28);
      c.bezierCurveTo(-rx * 1.04 + fx * 0.3, -4, -rx * 1.05 + fx * 0.3, top, fx * 0.3, top);
    } else if (faceShape === 'round') {
      c.ellipse(fx * 0.3, 2, rx * 1.06, 44, 0, 0, TAU);
    } else if (faceShape === 'narrow') {
      c.moveTo(fx * 0.3, top - 2);
      c.bezierCurveTo(rx * 0.9 + fx * 0.3, top, rx * 0.88 + fx * 0.3, -6, rx * 0.72 + fx * 0.3, 20);
      c.quadraticCurveTo(rx * 0.48 + fx * 0.3, chin + 2, fx * 0.3, chin + 6);
      c.quadraticCurveTo(-rx * 0.48 + fx * 0.3, chin + 2, -rx * 0.72 + fx * 0.3, 20);
      c.bezierCurveTo(-rx * 0.88 + fx * 0.3, -6, -rx * 0.9 + fx * 0.3, top, fx * 0.3, top - 2);
    } else {
      c.moveTo(fx * 0.3, top);
      c.bezierCurveTo(rx * 1.05 + fx * 0.3, top, rx + fx * 0.3, -8, rx * 0.86 + fx * 0.3, 14);
      c.bezierCurveTo(rx * 0.7, chin - 6, rx * 0.3, chin, fx * 0.3, chin);
      c.bezierCurveTo(-rx * 0.3, chin, -rx * 0.7, chin - 6, -rx * 0.86 + fx * 0.3, 14);
      c.bezierCurveTo(-rx + fx * 0.3, -8, -rx * 1.05 + fx * 0.3, top, fx * 0.3, top);
    }
  };
  inked(c, face, look.skin, o);
  c.beginPath(); face(); lightPass(c, -rx, top, rx * 2, 100, L);
  if (!showBack) {
    const blink = (t % 3.3) > 3.18;
    const eo = clamp(P.eyes, 0.1, 1.3);
    // subtle forehead / cheek age lines for elders & prophets
    if (look.ageLines) {
      c.strokeStyle = 'rgba(60,34,20,0.34)'; c.lineWidth = 2.6; c.lineCap = 'round';
      for (const fy of [-30, -24]) { c.beginPath(); c.moveTo(-16 + fx * 0.4, fy); c.quadraticCurveTo(fx * 0.4, fy - 3, 16 + fx * 0.4, fy); c.stroke(); }
      for (const m of [-1, 1]) { c.beginPath(); c.moveTo(m * 24 + fx * 0.5, 4); c.lineTo(m * 30 + fx * 0.5, 14); c.stroke(); }
    }
    // beard styles: none / short / full / long
    if (beardStyle !== 'none') {
      const bl = beardStyle === 'long' ? 1.4 : beardStyle === 'short' ? 0.35 : (look.beardLen || 0.8);
      c.beginPath();
      if (beardStyle === 'short') {
        c.moveTo(-rx * 0.82 + fx * 0.3, 10);
        c.bezierCurveTo(-rx * 0.86, 38, -rx * 0.48, chin + 4, fx * 0.3, chin + 6);
        c.bezierCurveTo(rx * 0.48, chin + 4, rx * 0.86, 38, rx * 0.82 + fx * 0.3, 10);
        c.quadraticCurveTo(rx * 0.65, 22, rx * 0.38, 22);
        c.quadraticCurveTo(fx * 0.5, 16, -rx * 0.38, 22);
        c.quadraticCurveTo(-rx * 0.65, 22, -rx * 0.82 + fx * 0.3, 10);
      } else {
        c.moveTo(-rx * 0.9 + fx * 0.3, -2);
        c.bezierCurveTo(-rx * 0.96, 34, -rx * 0.5, 50 + 14 * bl, fx * 0.3, 60 + 20 * bl);
        c.bezierCurveTo(rx * 0.5, 50 + 14 * bl, rx * 0.96, 34, rx * 0.9 + fx * 0.3, -2);
        c.quadraticCurveTo(rx * 0.74, 14, rx * 0.4, 17);
        c.quadraticCurveTo(fx * 0.5, 12, -rx * 0.4, 17);
        c.quadraticCurveTo(-rx * 0.74, 14, -rx * 0.9 + fx * 0.3, -2);
      }
      c.closePath();
      c.fillStyle = look.beard; c.fill(); c.lineWidth = o * 0.9; c.strokeStyle = INK; c.stroke();
      c.strokeStyle = 'rgba(255,255,255,.14)'; c.lineWidth = 3; c.lineCap = 'round';
      for (const k of [-0.55, -0.2, 0.2, 0.55]) { c.beginPath(); c.moveTo(k * rx + fx * 0.3, 30); c.quadraticCurveTo(k * rx * 1.05, 42, k * rx * 0.8 + fx * 0.3, 46 + 14 * bl); c.stroke(); }
    }
    for (const m of [-1, 1]) {
      const ex = m * 15 + fx, ey = -6;
      c.save(); c.translate(ex, ey);
      if (blink) { c.strokeStyle = INK; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.moveTo(-10, 1); c.quadraticCurveTo(0, 5, 10, 1); c.stroke(); }
      else {
        const eyH = eyeStyle === 'gentle' ? 11.5 : eyeStyle === 'sharp' ? 6.5 : eyeStyle === 'old' ? 7.5 : 9;
        const eyDrop = eyeStyle === 'sharp' ? m * 1.8 : 0;
        const eyePath = () => {
          c.moveTo(-11, 1 - eyDrop);
          c.quadraticCurveTo(0, -eyH * eo, 11, 1 + eyDrop);
          c.quadraticCurveTo(0, (eyH - 2) * eo, -11, 1 - eyDrop);
          c.closePath();
        };
        c.beginPath(); eyePath(); c.fillStyle = '#f4ecdc'; c.fill();
        c.save(); c.clip();
        c.fillStyle = '#2a170e'; c.beginPath(); c.arc(P.look[0] * 3.4 + yaw * 2.5, P.look[1] * 2.2, 5.6, 0, TAU); c.fill();
        c.fillStyle = '#000'; c.beginPath(); c.arc(P.look[0] * 3.4 + yaw * 2.5, P.look[1] * 2.2, 2.6, 0, TAU); c.fill();
        c.fillStyle = '#fff'; c.beginPath(); c.arc(P.look[0] * 3.4 + yaw * 2.5 + 1.8, P.look[1] * 2.2 - 1.8, 1.5, 0, TAU); c.fill();
        c.restore();
        c.beginPath(); eyePath(); c.lineWidth = o * 0.55; c.strokeStyle = INK; c.stroke();
        c.strokeStyle = INK; c.lineWidth = eyeStyle === 'old' ? 5.2 : 4.5; c.lineCap = 'round';
        c.beginPath(); c.moveTo(-12, 1 - eyDrop); c.quadraticCurveTo(0, -(eyH + 1) * eo, 12, 1 + eyDrop); c.stroke();
      }
      c.restore();
      // brows
      const inner = P.brow * 7, outer = -P.brow * 4;
      c.fillStyle = look.hair; c.beginPath();
      const bx0 = ex - m * 16, bx1 = ex + m * 11, by0 = ey - 19 + outer, by1 = ey - 19 + inner;
      c.moveTo(bx0, by0 + 3); c.quadraticCurveTo((bx0 + bx1) / 2, Math.min(by0, by1) - 5, bx1, by1 - 1); c.lineTo(bx1, by1 + 5); c.quadraticCurveTo((bx0 + bx1) / 2, Math.min(by0, by1) + 1, bx0, by0 + 7); c.closePath(); c.fill();
    }
    // nose
    c.strokeStyle = look.skinDark; c.lineWidth = 5; c.lineCap = 'round'; c.lineJoin = 'round';
    c.beginPath(); c.moveTo(fx - 3, -8); c.quadraticCurveTo(fx + 7, 6, fx + 6, 13); c.quadraticCurveTo(fx, 17, fx - 8, 13); c.stroke();
    c.strokeStyle = INK; c.lineWidth = 2.5; c.beginPath(); c.moveTo(fx - 9, 14); c.quadraticCurveTo(fx - 3, 17, fx + 3, 15); c.stroke();
    // mouth
    const my = 28;
    if (P.mouth === 'open' || P.mouth === 'shout') {
      const w = P.mouth === 'shout' ? 15 : 11, hg = 5 + 14 * P.mouthOpen * (P.mouth === 'shout' ? 1.05 : 0.8);
      c.beginPath(); c.ellipse(fx, my + hg * 0.45, w, hg, 0, 0, TAU); c.fillStyle = '#3a0f14'; c.fill(); c.lineWidth = o * 0.5; c.strokeStyle = INK; c.stroke();
      c.save(); c.clip(); c.fillStyle = '#f2e8d0'; c.fillRect(fx - w, my - 1, w * 2, 5); c.fillStyle = '#b3414a'; c.beginPath(); c.ellipse(fx, my + hg * 1.15, w * 0.6, hg * 0.45, 0, 0, TAU); c.fill(); c.restore();
    } else if (P.mouth === 'smile') {
      c.strokeStyle = '#9a5a48'; c.lineWidth = 4.5; c.beginPath(); c.moveTo(fx - 13, my - 1); c.quadraticCurveTo(fx, my + 10, fx + 13, my - 1); c.stroke();
      c.strokeStyle = '#fff'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(fx - 7, my + 3); c.quadraticCurveTo(fx, my + 7, fx + 7, my + 3); c.stroke();
    } else {
      c.strokeStyle = '#9a5a48'; c.lineWidth = 4.5; c.beginPath(); c.moveTo(fx - 11, my + 2); c.quadraticCurveTo(fx, my + (P.mouth === 'grim' ? -2 : 3), fx + 11, my + 2); c.stroke();
    }
    // moustache over mouth (only when bearded)
    if (beardStyle !== 'none') {
      c.fillStyle = look.beard; c.beginPath();
      c.moveTo(fx, 17); c.quadraticCurveTo(fx - 22, 12, fx - 30, 26); c.quadraticCurveTo(fx - 14, 26, fx, 22);
      c.quadraticCurveTo(fx + 14, 26, fx + 30, 26); c.quadraticCurveTo(fx + 22, 12, fx, 17); c.fill(); c.lineWidth = 2.5; c.strokeStyle = INK; c.stroke();
    }
  } else {
    c.fillStyle = look.hair; c.beginPath(); c.ellipse(0, -4, rx - 2, 44, 0, 0, TAU); c.fill();
  }
  // headgear / hair styles
  if (hasHelm) {
    const hm = look.helmet;
    c.beginPath(); c.moveTo(-rx - 4, -2); c.bezierCurveTo(-rx - 8, top - 28, rx + 8, top - 28, rx + 4, -2);
    c.lineTo(rx - 6, -18); c.quadraticCurveTo(0, -30, -rx + 6, -18); c.closePath();
    c.fillStyle = hm.col; c.fill(); c.lineWidth = o; c.strokeStyle = INK; c.stroke();
    lightPass(c, -rx, top - 30, rx * 2, 70, L);
    c.beginPath(); c.rect(-5 + fx, -26, 10, 36); c.fillStyle = hm.col; c.fill(); c.lineWidth = o * 0.6; c.stroke();
    c.beginPath(); c.moveTo(-14, top - 16); c.quadraticCurveTo(Math.sin(t * 5) * 6, top - 64, 18 + Math.sin(t * 5) * 7, top - 16); c.closePath();
    c.fillStyle = hm.crest; c.fill(); c.lineWidth = o * 0.8; c.stroke();
  } else if (headStyle === 'hair') {
    c.beginPath();
    c.moveTo(-rx - 6, 4);
    c.bezierCurveTo(-rx - 14, top - 22, rx + 14, top - 22, rx + 6, 4);
    c.quadraticCurveTo(rx - 4, -26, fx * 0.4 + 14, -30);
    c.quadraticCurveTo(fx * 0.4, -20, fx * 0.4 - 16, -32);
    c.quadraticCurveTo(-rx + 4, -24, -rx - 6, 4);
    c.closePath();
    c.fillStyle = look.hair; c.fill(); c.lineWidth = o; c.strokeStyle = INK; c.lineJoin = 'round'; c.stroke();
    c.strokeStyle = 'rgba(255,255,255,0.16)'; c.lineWidth = 3;
    c.beginPath(); c.moveTo(-rx * 0.4, top - 6); c.quadraticCurveTo(0, top - 14, rx * 0.4, top - 4); c.stroke();
  } else if (headStyle === 'curly') {
    c.fillStyle = look.hair; c.strokeStyle = INK; c.lineWidth = o * 0.85;
    c.beginPath();
    for (let i = 0; i <= 6; i++) {
      const a = Math.PI * (0.98 + (i / 6) * 1.04);
      const px = Math.cos(a) * (rx + 4), py = -12 + Math.sin(a) * 38;
      c.moveTo(px + 14, py); c.arc(px, py, 14, 0, TAU);
    }
    c.fill();
    c.beginPath();
    c.moveTo(-rx - 4, -8);
    c.bezierCurveTo(-rx - 10, top - 22, rx + 10, top - 22, rx + 4, -8);
    c.quadraticCurveTo(0, -34, -rx - 4, -8);
    c.closePath(); c.fill(); c.stroke();
  } else if (headStyle === 'turban') {
    const turb = () => {
      c.moveTo(-rx - 10, -10);
      c.bezierCurveTo(-rx - 20, top - 34, rx + 20, top - 34, rx + 10, -10);
      c.quadraticCurveTo(0, -32, -rx - 10, -10);
      c.closePath();
    };
    c.beginPath(); turb(); c.fillStyle = look.headcloth; c.fill();
    c.save(); c.beginPath(); turb(); c.clip();
    lightPass(c, -rx - 18, top - 36, rx * 2 + 36, 70, L);
    c.strokeStyle = look.cord; c.lineWidth = 6;
    c.beginPath(); c.moveTo(-rx - 16, -24); c.quadraticCurveTo(0, -48, rx + 16, -20); c.stroke();
    c.beginPath(); c.moveTo(-rx - 14, -38); c.quadraticCurveTo(0, -56, rx + 14, -34); c.stroke();
    c.restore();
    c.beginPath(); turb(); c.lineWidth = o; c.strokeStyle = INK; c.lineJoin = 'round'; c.stroke();
  } else if (headStyle === 'crown') {
    // Royal golden crown with jagged points and gems
    c.beginPath();
    c.moveTo(-rx - 2, -18);
    c.lineTo(-rx - 6, top - 28);
    c.lineTo(-rx * 0.45, -34);
    c.lineTo(0, top - 38);
    c.lineTo(rx * 0.45, -34);
    c.lineTo(rx + 6, top - 28);
    c.lineTo(rx + 2, -18);
    c.quadraticCurveTo(0, -28, -rx - 2, -18);
    c.closePath();
    c.fillStyle = look.crown ?? '#e8b948'; c.fill();
    c.lineWidth = o * 0.85; c.strokeStyle = INK; c.lineJoin = 'round'; c.stroke();
    // Ruby/emerald gems along band
    for (const [gx, col] of [[-rx * 0.55, '#c82a2a'], [0, '#2a8f5e'], [rx * 0.55, '#c82a2a']]) {
      c.fillStyle = col; c.beginPath(); c.arc(gx, -28, 5, 0, TAU); c.fill();
    }
  } else if (headStyle === 'bald') {
    // Clean bald crown with subtle side tufts and sheen
    c.fillStyle = 'rgba(255,255,255,0.28)';
    c.beginPath(); c.ellipse(-10, top + 12, 14, 6, -0.35, 0, TAU); c.fill();
    c.fillStyle = look.hair; c.strokeStyle = INK; c.lineWidth = o * 0.7;
    for (const m of [-1, 1]) {
      c.beginPath(); c.ellipse(m * (rx - 2), -8, 9, 14, m * 0.25, 0, TAU); c.fill(); c.stroke();
    }
  } else if (headStyle === 'short') {
    // Short cropped hair cap
    c.beginPath();
    c.moveTo(-rx - 2, -10);
    c.bezierCurveTo(-rx - 6, top - 16, rx + 6, top - 16, rx + 2, -10);
    c.quadraticCurveTo(rx * 0.5, -28, 0, -24);
    c.quadraticCurveTo(-rx * 0.5, -28, -rx - 2, -10);
    c.closePath();
    c.fillStyle = look.hair; c.fill(); c.lineWidth = o * 0.85; c.strokeStyle = INK; c.stroke();
  } else {
    const cloth = () => {
      c.moveTo(-rx - 5, 2);
      c.bezierCurveTo(-rx - 10, top - 20, rx + 10, top - 20, rx + 5, 2);
      c.quadraticCurveTo(rx - 6, -24 + yaw * 3, fx * 0.4 + 22, -31);
      c.quadraticCurveTo(fx * 0.4, -36, fx * 0.4 - 22, -31);
      c.quadraticCurveTo(-rx + 6, -24 - yaw * 3, -rx - 5, 2);
      c.closePath();
    };
    c.beginPath(); cloth();
    c.fillStyle = look.headcloth; c.fill();
    c.save(); c.beginPath(); cloth(); c.clip();
    lightPass(c, -rx - 10, top - 24, rx * 2 + 20, 74, L);
    c.strokeStyle = 'rgba(80,60,30,.28)'; c.lineWidth = 3;
    for (const k of [-0.5, 0, 0.5]) {
      c.beginPath(); c.moveTo(k * 28, top - 16); c.quadraticCurveTo(k * 38 + fx * 0.4, -44, k * 36, -28); c.stroke();
    }
    c.restore();
    c.beginPath(); cloth(); c.lineWidth = o; c.strokeStyle = INK; c.lineJoin = 'round'; c.stroke();
    c.strokeStyle = look.cord; c.lineWidth = 8.5; c.lineCap = 'round';
    c.beginPath(); c.moveTo(-rx - 2, -26); c.quadraticCurveTo(fx * 0.4, -46, rx + 2, -26); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.22)'; c.lineWidth = 2.2; c.setLineDash([6, 8]);
    c.beginPath(); c.moveTo(-rx, -28); c.quadraticCurveTo(fx * 0.4, -48, rx, -28); c.stroke(); c.setLineDash([]);
  }
  c.restore();
}
