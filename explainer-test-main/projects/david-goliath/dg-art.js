/**
 * David & Goliath — Matched directly to the user's reference screenshots (`0:02` & `0:08`):
 *   - Full-bleed edge-to-edge 9:16 framing (NO white top pill header)
 *   - Huge hero/boss scale filling 75–95% of frame
 *   - Thick black brush ink (`#120e12`) + fiery amber/orange rim highlights (`#ff9a48` / `#ffb703`)
 *   - Painted mottled ink texture (`T.stain()`) over warm ochre/amber/slate washes (`wiped()`)
 *   - Layered jagged shock/fire bursts (`#8c2419` -> `#e0651f` -> `#ffb703` -> `#fff3c4`)
 *   - Dark stone cliff/arch framing walls left & right (like `0:08`)
 *   - Original David & Goliath characters built on `loomingLord()`, `duelist()`, `rough-brush.js`, `rough-duel.js`
 */
import { tools, wiped, closed, bough, supple, rnd, mix, noise, INK, redrawn, clamp, branch, inkFlash } from '../../core/runtime/rough-brush.js';
import { SKIES, duelSky, trail, rays, cracks, shards, eyeShot } from '../../core/runtime/rough-duel.js';
import { diorama, flight } from '../../core/runtime/rough-depth.js';
import { ridge, ground, smoke, burst, rush, smear, ash, glow, rock } from '../../core/runtime/rough-scene.js';
import { LOOKS, STRIKES, HURT, duelist, weaponHead, inked, blend, poseAt } from '../../core/characters/rough-duelists.js';
import { loomingLord } from '../../core/characters/rough-lord.js';

export {
  tools, wiped, closed, bough, supple, rnd, mix, noise, INK, redrawn, clamp, branch, inkFlash,
  SKIES, duelSky, trail, rays, cracks, shards, eyeShot,
  diorama, flight,
  ridge, ground, smoke, burst, rush, smear, ash, glow, rock,
  LOOKS, STRIKES, HURT, duelist, weaponHead, inked, blend, poseAt,
  loomingLord,
};

export const EDGE = '#120e12';
export const RIM = '#ff9a48';
export const GOLD = '#ffb703';
export const TURQ = '#48cae4';
export const CREAM = '#fff5d6';

/** Rich warm ochre-amber-burnt-sienna painted backdrop matching the exact tone of the reference frames. */
export function drawWarmBackdrop(c, T, name, { W = 1080, H = 1920, mode = 'amber', t = 0 } = {}) {
  const stops =
    mode === 'dawn'
      ? [[0, '#1d3557'], [0.32, '#3a6f8f'], [0.64, '#d9a45c'], [0.88, '#f6d28b'], [1, '#fff6dc']]
      : mode === 'clash'
        ? [[0, '#2a1210'], [0.35, '#8c2d18'], [0.68, '#d96b20'], [0.9, '#ffb703'], [1, '#fff0b8']]
        : [[0, '#6b2f12'], [0.34, '#a64d1e'], [0.68, '#d97a29'], [0.92, '#f2a541'], [1, '#ffd98a']];

  wiped(c, `refbg_${name}_${mode}`, stops, { x: -400, y: -300, W: W + 800, H: H + 600 }, (x, y) => clamp((y + 100) / (H + 200) * 0.85 + Math.abs(x - W / 2) / (W * 1.4) * 0.25), 0.95);
  T.stain(-400, -300, W + 800, H + 600, 0.45);
  // Warm floating dust/ember flecks
  ash(T, { x0: -100, x1: W + 100, y0: -100, y1: H + 100 }, t, { n: 28, col: '#fff2cf', v: 46, k: name.length + 2, s: 1.5 });
}

/** Framed dark stone canyon/gate walls on left & right edges with glowing amber inner rim (like reference 0:08). */
export function drawStoneFrame(c, T, { W = 1080, H = 1920, gap = 140, floorY = 1460, col = '#4a4340', dark = '#2b2524', rim = '#ffb703' } = {}) {
  // Left & right massive masonry walls
  for (const side of [0, 1]) {
    const x0 = side === 0 ? -120 : W - gap;
    const x1 = side === 0 ? gap : W + 120;
    const wall = closed([[x0, -200], [x1, -200], [x1 + (side ? -16 : 16), floorY], [x0, floorY]]);
    T.line(wall, 12, EDGE);
    T.fill(wall, col);
    T.inside(wall, () => {
      T.stain(x0, -200, x1 - x0 + 20, floorY + 250, 0.75);
      // Hand-inked stone block courses
      for (let r = 0; r < 14; r++) {
        const y = -100 + r * 124;
        T.ink([[x0, y], [(x0 + x1) / 2, y + 8 * noise(r, side)], [x1, y + 4]], 8, EDGE, { dry: 0.25, k: r });
        const vx = side === 0 ? x0 + 70 + (r % 2) * 90 : x1 - 70 - (r % 2) * 90;
        T.ink([[vx, y], [vx + 3, y + 120]], 6, EDGE, { dry: 0.35, k: r + 9 });
      }
    });
    // Glowing amber inner rim along wall edge!
    const ex = side === 0 ? x1 : x0;
    T.ink([[ex, -100], [ex + (side ? -8 : 8), floorY * 0.5], [ex + (side ? -16 : 16), floorY]], 16, rim, { dry: 0.35, k: side });
  }

  // Ground slab extending edge-to-edge below floorY
  const floor = closed([[-200, floorY], [W + 200, floorY], [W + 200, H + 200], [-200, H + 200]]);
  T.line(floor, 10, EDGE);
  T.fill(floor, dark);
  T.inside(floor, () => {
    T.stain(-200, floorY, W + 400, H - floorY + 200, 0.9);
    // Warm sunlit streaks splashed diagonally across ground (just like 0:08!)
    for (let i = 0; i < 14; i++) {
      const sx = -40 + i * 95;
      const sy = floorY + 40 + (i % 3) * 95;
      T.ink([[sx, sy], [sx + (i < 7 ? -90 : 90), sy + 95]], 18 + (i % 3) * 8, i % 2 ? '#8f5f38' : '#b87d44', { dry: 0.65, k: i });
    }
  });
}

/** Layered jagged anime energy/fire/shock burst matching reference screenshot `0:08`. */
export function drawJaggedBurst(c, T, cx, cy, r, t, { cols = ['#8c2419', '#d9581a', '#ffb703', '#fff4c2'], spikes = 22, seed = 1 } = {}) {
  cols.forEach((col, layer) => {
    const k = 1 - layer * 0.2;
    const pts = [];
    const n = spikes * 2;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + layer * 0.14 + Math.sin(t * 4 + layer) * 0.04;
      const long = i % 2 === 0;
      const rad = r * k * (long ? 0.88 + 0.36 * rnd(i + seed + layer * 7) : 0.38 + 0.16 * rnd(i * 2 + seed + layer));
      pts.push([cx + Math.cos(a) * rad, cy + Math.sin(a) * rad * 0.85]);
    }
    const d = closed(pts);
    if (layer === 0) T.line(d, 8, EDGE);
    T.fill(d, col);
  });
}

/** Over-the-back hero David silhouette (inspired by reference `0:08` framing, 100% original David!). */
export function drawDavidBack(c, T, x, y, s, { t = 0, spin = null, raise = 1 } = {}) {
  const w = (i, k = 14) => k * Math.sin(t * 2.8 + i * 1.4);
  c.save();
  c.translate(x, y);
  c.scale(s, s);

  // Flowing cloak with dark slate folds + bold fiery amber rim-lighting on BOTH sides!
  const cloak = closed([
    [-92, -310], [-148, -140], [-192 + w(1), 16], [-132, 34], [-40, 18], [50, 36], [142, 18], [196 + w(2), -6], [150, -140], [92, -310],
  ]);
  T.line(cloak, 12, EDGE);
  T.fill(cloak, '#283c52');
  T.inside(cloak, () => {
    T.stain(-260, -340, 520, 420, 0.85);
    // Painted vertical cloak folds (like 0:08!)
    for (let i = -3; i <= 3; i++) {
      const fx = i * 44;
      T.ink([[fx * 0.5, -280], [fx * 0.85 + w(i, 6), -120], [fx * 1.05 + w(i, 10), 20]], 20, i % 2 ? '#16212e' : '#3e5e78', { dry: 0.2, k: i + 5 });
    }
    // Bold glowing amber rim-light edges hugging left & right shoulders!
    T.ink([[-88, -304], [-138, -148], [-178 + w(1), -10]], 24, GOLD, { dry: 0.15, k: 1 });
    T.ink([[88, -304], [138, -148], [178 + w(2), -10]], 24, GOLD, { dry: 0.15, k: 2 });
  });

  // Left arm raised outward bracing for the whip
  const la = closed([[-88, -288], [-196, -248 - 40 * raise], [-222, -296 - 40 * raise], [-108, -338]]);
  T.line(la, 10, EDGE);
  T.fill(la, '#d6ccb8');
  T.ink([[-110, -330], [-200, -292 - 40 * raise]], 8, GOLD, { dry: 0.2 });

  // Right arm raised high gripping the leather sling!
  const rx = 205;
  const ry = -370 - 80 * raise;
  const ra = closed([[82, -288], [164, -306], [rx + 18, ry + 18], [rx - 18, ry - 12], [116, -342]]);
  T.line(ra, 10, EDGE);
  T.fill(ra, '#d6ccb8');
  T.ink([[112, -338], [rx - 8, ry]], 9, GOLD, { dry: 0.2 });

  // Raised hand
  const hand = new Path2D();
  hand.arc(rx, ry, 28, 0, Math.PI * 2);
  T.line(hand, 9, EDGE);
  T.fill(hand, '#e5c19c');

  // Sweat-darkened hair head silhouette with warm rim edge
  const head = closed(supple([[-62, -330], [-74, -408], [-32, -468], [26, -462], [72, -404], [60, -328], [0, -306]]));
  T.line(head, 11, EDGE);
  T.fill(head, '#1a1518');
  T.ink([[-56, -406], [-28, -456], [24, -452], [58, -400]], 11, RIM, { dry: 0.25 });

  // Braided turquoise/cream scarf trailing boldly in the wind
  const scarf = closed([[-56, -308], [-160 + w(3, 22), -260], [-265 + w(4, 30), -204], [-180 + w(3, 18), -180], [-36, -278]]);
  T.line(scarf, 9, EDGE);
  T.fill(scarf, TURQ);
  T.ink([[-56, -304], [-160 + w(3, 22), -256], [-255 + w(4, 28), -208]], 7, CREAM, { dry: 0.3 });

  // Spinning braided leather sling + stone trail anchored to his raised hand!
  if (spin !== null) {
    roughSling(T, rx, ry, spin, { rx: 240, ry: 96, stoneR: 22, col: '#fff4c2', line: GOLD, smearSpan: 2.2 });
  }
  c.restore();
}

/** Palette tuned to match reference `0:02` armor (matte dark charcoal/slate bronze + fiery orange rim bands). */
export const GOLIATH_LORD_COL = {
  cape: '#1d181f',
  lining: '#100c12',
  plate: '#363038',
  dark: '#201b22',
  edge: EDGE,
  trim: '#d9581a',
  rim: '#ff9a48',
  eye: '#ffd666',
  hot: '#fff6cc',
  glow: '#ff6a20',
};

/** Goliath's custom bronze crested helmet (open forehead gap gleaming!) */
export function goliathHelm(c, { x, y, s = 1, a = 0, t = 0, nib = 1, col = GOLIATH_LORD_COL, burn = 1 } = {}) {
  const T = tools(c, nib);
  const { fill, line, ink, inside } = T;
  const K = col.edge;
  c.save();
  c.translate(x, y);
  c.rotate(a);
  c.scale(s, s);

  // Tall war-helm crown spikes + crimson plume
  for (const [q, w] of [
    [[[-58, -80], [-92, -172], [-126, -242]], 15],
    [[[-28, -104], [-42, -210], [-48, -296]], 17],
    [[[28, -104], [42, -210], [48, -296]], 17],
    [[[58, -80], [92, -172], [126, -242]], 15],
  ]) {
    const p = supple(supple(q));
    const b = bough(p.map(([u, v], i) => [u, v, Math.max(0.8, w * (1 - i / (p.length - 1)) ** 0.85)]));
    line(b, 8, K);
    fill(b, col.plate);
    ink(q.map(([u, v]) => [u + 4, v + 2]), 4, col.rim, { dry: 0.3 });
  }

  // Sculpted matte iron-bronze helm leaving open forehead gap!
  const dome = closed([[-78, -28], [-74, -88], [-38, -118], [0, -124], [40, -118], [76, -86], [80, -26], [68, 42], [44, 122], [32, 46], [0, 24], [-32, 46], [-46, 122], [-70, 42]]);
  line(dome, 13, K);
  fill(dome, col.plate);
  inside(dome, () => {
    T.stain(-260, -260, 520, 520, 0.9);
    fill(closed([[-86, -24], [-34, -14], [0, -4], [34, -14], [86, -24], [74, 96], [0, 146], [-74, 96]]), '#141016');
    ink([[-72, -74], [-74, -12], [-66, 38]], 10, col.rim, { dry: 0.25 });
    ink([[70, -72], [74, -10], [64, 38]], 8, col.rim, { dry: 0.4 });
  });

  // Gleaming open brow gap target!
  const glint = 0.82 + 0.18 * Math.sin(t * 7);
  glow(c, 0, -46, 110 * burn * glint, GOLD, 0.65);
  ink([[-36, -46], [0, -52], [36, -46]], 7, CREAM, { dry: 0.15 });

  // Glowing slits under brow
  for (const m of [-1, 1]) {
    const e = closed([[m * 14, 14], [m * 36, 4], [m * 58, 0], [m * 48, 16], [m * 28, 22]]);
    c.save();
    c.shadowColor = col.glow;
    c.shadowBlur = 28 * burn;
    fill(e, col.eye);
    c.restore();
    fill(e, col.hot);
  }
  c.restore();
}

/** David & Goliath rough-duel looks. */
export const DAVID_LOOK = {
  ...LOOKS.wanderer,
  hair: 'short',
  back: 'scarf',
  weapon: 'sword',
  wide: 0.92,
  body: '#f1e8d6',
  behind: '#1d3557',
  lit: GOLD,
  skin: '#e0b892',
  shade: '#9d6b4d',
  hairs: '#161116',
  red: '#2da9c4',
  steel: CREAM,
  edge: EDGE,
  boot: '#3c2a21',
  eyes: TURQ,
  glow: GOLD,
  iris: ['#2c7394', '#16384d', '#7fe2f5'],
};

export const GOLIATH_LOOK = {
  ...LOOKS.soldier,
  hair: 'helm',
  back: 'cape',
  weapon: 'spear',
  wide: 1.44,
  body: '#363038',
  behind: '#1b161d',
  lit: RIM,
  skin: '#b88563',
  shade: '#6e4730',
  hairs: '#120e14',
  red: '#d9581a',
  steel: '#ece2cc',
  edge: EDGE,
  boot: '#2b2019',
  eyes: GOLD,
  glow: '#ff6a20',
  iris: ['#c98620', '#5e3610', '#ffd666'],
};

export function roughDust(T, x, y, u, { s = 1, col = '#d97a29', seed = 1, n = 18 } = {}) {
  if (u <= 0 || u >= 1) return;
  for (let i = 0; i < n; i++) {
    const e = -Math.PI * (0.04 + 0.92 * rnd(i + seed));
    const r = s * (55 + 310 * rnd(i + seed + 3)) * (1 - (1 - u) ** 3);
    const X = x + Math.cos(e) * r * 1.25;
    const Y = y + Math.sin(e) * r * 0.68 + 120 * s * u * u;
    const l = s * (26 + 70 * rnd(i + 5)) * (1 - u);
    T.ink([[X, Y], [X + Math.cos(e) * l * 0.5, Y + Math.sin(e) * l * 0.4], [X + Math.cos(e) * l, Y + Math.sin(e) * l * 0.6]], s * (6 + 14 * rnd(i + 8)) * (1 - u * 0.65), i % 3 ? col : EDGE, { dry: 0.45, k: i });
  }
}

export function roughSling(T, hx, hy, angle, { rx = 250, ry = 105, stoneR = 24, col = CREAM, line = GOLD, smearSpan = 1.9, flat = false } = {}) {
  const sx = hx + Math.cos(angle) * rx;
  const sy = hy + Math.sin(angle) * ry;
  trail(T, [hx, hy], [angle - smearSpan, rx], [angle, rx * 0.96], 62, flat ? '#d3140c' : col, flat ? '#ffffff' : line);
  const mx = (hx + sx) * 0.5;
  const my = (hy + sy) * 0.5 + 18;
  T.ink([[hx, hy], [mx, my], [sx, sy]], 10, flat ? EDGE : '#4a2f1d', { dry: 0.25, k: 3 });
  T.ink([[hx, hy], [mx + 8, my - 10], [sx, sy]], 6, flat ? '#d3140c' : GOLD, { dry: 0.35, k: 7 });
  const o = new Path2D();
  o.arc(sx, sy, stoneR + 7, 0, Math.PI * 2);
  T.fill(o, EDGE);
  const s = new Path2D();
  s.arc(sx, sy, stoneR, 0, Math.PI * 2);
  T.fill(s, flat ? '#ffffff' : CREAM);
  return [sx, sy];
}

export function roughStoneShot(T, x0, y0, x1, y1, u, { col = CREAM, accent = '#d3140c', flat = false } = {}) {
  const k = clamp(u);
  const x = mix(x0, x1, k);
  const y = mix(y0, y1, k);
  const tx = mix(x0, x1, clamp(k - 0.45));
  const ty = mix(y0, y1, clamp(k - 0.45));
  const pts = [];
  for (let i = 0; i <= 8; i++) {
    const f = i / 8;
    pts.push([mix(tx, x, f), mix(ty, y, f), Math.max(2, 56 * f * Math.sin(Math.PI * Math.min(1, 0.1 + f * 0.85)))]);
  }
  T.fill(bough(pts), flat ? accent : col);
  T.ink([[tx, ty - 14], [mix(tx, x, 0.5), mix(ty, y, 0.5) - 6], [x, y]], 9, flat ? '#ffffff' : GOLD, { dry: 0.65, k: 2 });
  T.ink([[tx, ty + 18], [mix(tx, x, 0.6), mix(ty, y, 0.6) + 8], [x, y]], 7, EDGE, { dry: 0.75, k: 5 });
  const o = new Path2D();
  o.arc(x, y, 28, 0, Math.PI * 2);
  T.fill(o, EDGE);
  const s = new Path2D();
  s.arc(x, y, 22, 0, Math.PI * 2);
  T.fill(s, flat ? '#ffffff' : CREAM);
}

export function roughShot(c, { t, W, H }, fn, { zoom = 1, x = 540, y = 960, tilt = 0, shake = 0 } = {}) {
  const tall = W < H;
  const k = tall ? W / 1080 : H / 1240;
  const flip = Math.floor(t * 24) % 2 ? 1 : -1;
  c.save();
  c.fillStyle = EDGE;
  c.fillRect(0, 0, W, H);
  c.imageSmoothingQuality = 'high';
  c.translate(W / 2, H / 2);
  c.scale(k * zoom, k * zoom);
  c.rotate(tilt + shake * 0.0006 * flip);
  c.translate(-x + shake * flip, -(tall ? y : y + 130) + shake * 0.7 * (Math.floor(t * 12) % 2 ? 1 : -1));
  redrawn(Math.floor(t * 6) % 3, fn);
  c.restore();
}
