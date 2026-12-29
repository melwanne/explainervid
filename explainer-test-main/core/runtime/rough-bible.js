/**
 * Reliving Bible 3D — Core Full-Bleed Rough-Brush Anime Engine (`/core/runtime/rough-bible.js`)
 *
 * Upgraded per `engine-critic` audit:
 *   - Multi-perspective `drawPerspectiveEnv` (`'corridor' | 'worm-eye' | 'bird-eye' | 'rim-silhouette' | 'diagonal-split'`)
 *   - Automated `checkCompositionVariety(shots)` to prevent repeated shots across any video
 *   - Layered dry-brush `drawLightBeam` with illuminated dust motes
 *   - Asymmetric posed `drawHeroBack` (`'braced' | 'kneel-pray' | 'look-up' | 'step-forward'`) + grounded contact shadow
 *   - Foreground hero-scale `drawHeroCloseShoulder` (fills 75–95% of frame cleanly)
 *   - Re-exports all core flagship modules (`rough-brush`, `rough-duel`, `rough-duelists`, `rough-lord`, `rough-scene`, `rough-depth`)
 */
import { tools, wiped, closed, bough, supple, rnd, mix, noise, INK, redrawn, clamp, branch, inkFlash } from './rough-brush.js';
import { SKIES, duelSky, trail, rays, cracks, shards, eyeShot } from './rough-duel.js';
import { diorama, flight } from './rough-depth.js';
import { ridge, ground, smoke, burst, rush, smear, ash, glow, rock } from './rough-scene.js';
import { LOOKS, STRIKES, HURT, duelist, weaponHead, inked, blend, poseAt } from '../characters/rough-duelists.js';
import { loomingLord } from '../characters/rough-lord.js';

export {
  tools, wiped, closed, bough, supple, rnd, mix, noise, INK, redrawn, clamp, branch, inkFlash,
  SKIES, duelSky, trail, rays, cracks, shards, eyeShot,
  diorama, flight,
  ridge, ground, smoke, burst, rush, smear, ash, glow, rock,
  LOOKS, STRIKES, HURT, duelist, weaponHead, inked, blend, poseAt,
  loomingLord,
};

export const RB_PAL = {
  edge: '#120e12',
  slate: '#1d3557',
  deep: '#0f1624',
  amber: '#d97a29',
  rim: '#ff9a48',
  gold: '#ffb703',
  turq: '#48cae4',
  coral: '#ff8fa3',
  cream: '#fff5d6',
  crimson: '#8c2419',
  stone: '#4a4340',
  stoneDark: '#242022',
};

/**
 * Lightweight composition & motif repeat checker.
 * Flags duplicate `(layout, subjectSide, zoomBand)`, back-to-back layouts,
 * and repeated architectural motifs (`>=2` consecutive or `>=3` total, e.g. `'twin-pillars'`).
 */
export function checkCompositionVariety(shots = []) {
  const issues = [];
  const seen = new Map();
  const motifCounts = new Map();
  shots.forEach((s, i) => {
    const key = `${s.layout}|${s.subjectSide ?? 'center'}|${s.zoomBand ?? 'mid'}`;
    if (i > 0 && shots[i - 1].layout === s.layout) {
      issues.push(`Scenes ${i} & ${i + 1} repeat layout "${s.layout}" back-to-back.`);
    }
    if (seen.has(key)) {
      issues.push(`Scene ${i + 1} repeats Scene ${seen.get(key) + 1} composition (${key}).`);
    } else {
      seen.set(key, i);
    }
    if (s.motif) {
      const count = (motifCounts.get(s.motif) ?? 0) + 1;
      motifCounts.set(s.motif, count);
      if (i > 0 && shots[i - 1].motif === s.motif) {
        issues.push(`Scenes ${i} & ${i + 1} repeat motif "${s.motif}" back-to-back.`);
      } else if (count >= 3) {
        issues.push(`Motif "${s.motif}" appears ${count} times (max 2 recommended).`);
      }
    }
  });
  return issues;
}

/** Material color palettes for structural collapses, dust bursts & impact flashes (avoids generic red/blood look). */
export const MATERIAL_BURSTS = {
  stone: ['#262326', '#615954', '#c9c1b4', '#f6f2e8'],
  wood: ['#261a12', '#5c3c24', '#a87444', '#e8c48a'],
  ember: ['#8c2419', '#d9581a', '#ffb703', '#fff4c2'],
  crimson: ['#3d0d0c', '#8c1a18', '#d3140c', '#fff4c2'],
};

/**
 * Reusable rough-brush crowd silhouette band (standing, seated, or pointing/mocking) with subtle sway.
 * Replaces abstract dots for temple crowds, armies, and city witnesses.
 */
export function drawCrowdBand(c, T, { x0 = -80, x1 = 1160, y = 1180, count = 14, scale = 1, t = 0, mode = 'standing', col = '#191418', rim = RB_PAL.gold } = {}) {
  for (let i = 0; i < count; i++) {
    const u = count > 1 ? i / (count - 1) : 0.5;
    const bx = mix(x0, x1, u) + (rnd(i * 5.7) - 0.5) * 44;
    const by = y + (rnd(i * 3.3) - 0.5) * 26;
    const h = (145 + 65 * rnd(i * 7.1)) * scale;
    const sway = Math.sin(t * 2.2 + i * 1.1) * 5 * scale;
    const torso = closed(supple([
      [bx - 34 * scale, by], [bx - 42 * scale, by - h * 0.58],
      [bx - 18 * scale + sway, by - h * 0.82], [bx + 18 * scale + sway, by - h * 0.82],
      [bx + 42 * scale, by - h * 0.58], [bx + 34 * scale, by],
    ]));
    T.fill(torso, col);
    // Head silhouette
    const head = new Path2D();
    head.ellipse(bx + sway, by - h * 0.94, 21 * scale, 25 * scale, 0, 0, Math.PI * 2);
    T.fill(head, col);
    // Optional mocking/pointing raised arms
    if (mode === 'mocking' && i % 2 === 0) {
      const dir = bx < 540 ? 1 : -1;
      T.ink([[bx + dir * 24 * scale, by - h * 0.72], [bx + dir * 74 * scale + sway, by - h * 0.96]], 12 * scale, col, { dry: 0.2 });
      T.ink([[bx + dir * 28 * scale, by - h * 0.74], [bx + dir * 72 * scale + sway, by - h * 0.98]], 3.5 * scale, rim, { dry: 0.35 });
    }
    T.ink([[bx - 22 * scale + sway, by - h * 0.86], [bx + 20 * scale + sway, by - h * 0.98]], 4 * scale, rim, { dry: 0.45 });
  }
}

/** Warm mottled painted backdrop (`amber` | `night` | `clash` | `dawn` | `divine`). */
export function drawWarmBackdrop(c, T, name, { W = 1080, H = 1920, mode = 'amber', t = 0, embers = true } = {}) {
  const stops =
    mode === 'dawn'
      ? [[0, '#1d3557'], [0.3, '#38708f'], [0.62, '#d9a45c'], [0.88, '#f6d28b'], [1, '#fff6dc']]
      : mode === 'night'
        ? [[0, '#0a0f1c'], [0.38, '#16243d'], [0.72, '#24344d'], [0.92, '#4a3f4a'], [1, '#8c6244']]
        : mode === 'divine'
          ? [[0, '#12243b'], [0.32, '#255473'], [0.64, '#d99a38'], [0.88, '#ffd666'], [1, '#fff7dc']]
          : mode === 'clash'
            ? [[0, '#2a1210'], [0.35, '#8c2d18'], [0.68, '#d96b20'], [0.9, '#ffb703'], [1, '#fff0b8']]
            : [[0, '#6b2f12'], [0.34, '#a64d1e'], [0.68, '#d97a29'], [0.92, '#f2a541'], [1, '#ffd98a']];

  wiped(
    c,
    `rb_${name}_${mode}`,
    stops,
    { x: -400, y: -300, W: W + 800, H: H + 600 },
    (x, y) => clamp(((y + 100) / (H + 200)) * 0.85 + (Math.abs(x - W / 2) / (W * 1.4)) * 0.25),
    0.95
  );
  T.stain(-400, -300, W + 800, H + 600, mode === 'night' ? 0.62 : 0.44);
  if (embers) {
    ash(T, { x0: -100, x1: W + 100, y0: -100, y1: H + 100 }, t, {
      n: mode === 'night' ? 22 : 32,
      col: mode === 'night' ? '#9fdcf0' : '#fff2cf',
      v: mode === 'night' ? 26 : 46,
      k: name.length + 3,
      s: 1.45,
    });
  }
}

/**
 * Multi-perspective rough-brush environment system (eliminates repetitive corridor shots!).
 * Layouts: `'worm-eye' | 'bird-eye' | 'rim-silhouette' | 'diagonal-split' | 'corridor'`
 */
export function drawPerspectiveEnv(c, T, layout, { W = 1080, H = 1920, t = 0, rim = RB_PAL.gold, col = '#2a2e38', dark = '#161922', floorY = 1480 } = {}) {
  if (layout === 'worm-eye') {
    // Steep pit walls converging sharply UPWARD toward a narrow overhead opening
    for (const side of [-1, 1]) {
      const xEdge = side < 0 ? -120 : W + 120;
      const xBot = side < 0 ? 110 : W - 110;
      const xTop = side < 0 ? 350 : W - 350;
      const wall = closed([[xEdge, -200], [xTop, -200], [xBot, H + 200], [xEdge, H + 200]]);
      T.line(wall, 12, RB_PAL.edge);
      T.fill(wall, col);
      T.inside(wall, () => {
        T.stain(side < 0 ? -120 : W - 350, -200, 480, H + 400, 0.85);
        for (let i = 0; i < 16; i++) {
          const u = i / 15;
          const y0 = mix(-60, H + 80, u ** 1.35);
          const xIn = mix(xTop, xBot, u ** 1.35);
          T.ink([[xEdge, y0 + 28 * side], [xIn, y0]], 9, RB_PAL.edge, { dry: 0.3, k: i });
        }
      });
      T.ink([[xTop, -180], [mix(xTop, xBot, 0.5), H * 0.5], [xBot, H + 120]], 16, rim, { dry: 0.35, k: side + 2 });
    }
    return;
  }

  if (layout === 'bird-eye') {
    // Overhead camera looking straight DOWN into a textured circular stone pit floor
    const cx = W * 0.5;
    const cy = H * 0.5;
    T.fill(`M-300 -300H${W + 300}V${H + 300}H-300Z`, '#10141f');
    const pitR = 490;
    const pit = new Path2D();
    pit.ellipse(cx, cy, pitR, pitR * 1.18, 0, 0, Math.PI * 2);
    T.line(pit, 18, RB_PAL.edge);
    T.fill(pit, col);
    T.inside(pit, () => {
      T.stain(cx - pitR, cy - pitR * 1.2, pitR * 2, pitR * 2.4, 0.92);
      // Concentric cracked stone floor rings for strong overhead depth
      for (const frac of [0.85, 0.62, 0.38]) {
        const ring = new Path2D();
        ring.ellipse(cx, cy, pitR * frac, pitR * frac * 1.18, 0, 0, Math.PI * 2);
        c.strokeStyle = 'rgba(18, 14, 18, 0.45)';
        c.lineWidth = 6;
        c.stroke(ring);
      }
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        T.ink([[cx + Math.cos(a) * 140, cy + Math.sin(a) * 165], [cx + Math.cos(a) * pitR, cy + Math.sin(a) * pitR * 1.18]], 6, RB_PAL.edge, { dry: 0.45, k: i });
      }
    });
    // Crisp moonlight/amber rim hugging inner pit ledge
    T.ink([[cx - pitR * 0.88, cy - pitR * 0.5], [cx, cy - pitR * 1.16], [cx + pitR * 0.86, cy - pitR * 0.52]], 14, rim, { dry: 0.35, k: 3 });
    return;
  }

  if (layout === 'rim-silhouette') {
    // Low side-profile interior/exterior ridge with carved stone channel track for rolling boulder
    const ridgeLine = closed([[-200, 1340], [180, 1290], [540, 1325], [880, 1280], [1280, 1320], [1280, 2100], [-200, 2100]]);
    T.line(ridgeLine, 12, RB_PAL.edge);
    T.fill(ridgeLine, dark);
    T.inside(ridgeLine, () => {
      T.stain(-200, 1260, 1480, 840, 0.9);
      // Carved rolling-stone track grooves
      T.ink([[-180, 1410], [540, 1425], [1260, 1405]], 12, RB_PAL.edge, { dry: 0.2 });
      T.ink([[-180, 1428], [540, 1442], [1260, 1422]], 8, rim, { dry: 0.45 });
    });
    T.ink([[-180, 1336], [540, 1324], [1260, 1318]], 14, rim, { dry: 0.25 });
    // Framing ceiling overhang upper-left
    const roof = closed([[-200, -200], [920, -200], [420, 260], [-200, 480]]);
    T.line(roof, 12, RB_PAL.edge);
    T.fill(roof, col);
    T.inside(roof, () => T.stain(-200, -200, 1120, 680, 0.85));
    T.ink([[900, -180], [410, 264], [-180, 476]], 14, rim, { dry: 0.35 });
    return;
  }

  if (layout === 'diagonal-split') {
    // Sweeping dramatic diagonal rock ridge dividing shadow vs radiant light
    const mass = closed([[-200, 620], [460, 1020], [1280, 1380], [1280, 2100], [-200, 2100]]);
    T.line(mass, 12, RB_PAL.edge);
    T.fill(mass, dark);
    T.inside(mass, () => {
      T.stain(-200, 620, 1480, 1480, 0.88);
      for (let i = 0; i < 12; i++) {
        const x = -120 + i * 120;
        T.ink([[x, 820 + i * 52], [x + 160, 960 + i * 52]], 7, col, { dry: 0.5, k: i });
      }
    });
    T.ink([[-180, 626], [460, 1022], [1260, 1382]], 18, rim, { dry: 0.22 });
    return;
  }

  // Fallback / single-use corridor wall framing
  drawStoneFrame(c, T, { W, H, gap: 112, floorY, col, dark, rim });
}

/** Framed dark stone canyon/gate walls on left & right edges with glowing inner rim (use sparingly: max 1x/short). */
export function drawStoneFrame(c, T, { W = 1080, H = 1920, gap = 140, floorY = 1460, col = RB_PAL.stone, dark = RB_PAL.stoneDark, rim = RB_PAL.gold, streaks = true } = {}) {
  for (const side of [0, 1]) {
    const x0 = side === 0 ? -120 : W - gap;
    const x1 = side === 0 ? gap : W + 120;
    const wall = closed([[x0, -200], [x1, -200], [x1 + (side ? -18 : 18), floorY], [x0, floorY]]);
    T.line(wall, 12, RB_PAL.edge);
    T.fill(wall, col);
    T.inside(wall, () => {
      T.stain(x0, -200, x1 - x0 + 20, floorY + 250, 0.78);
      for (let r = 0; r < 14; r++) {
        const y = -100 + r * 124;
        T.ink([[x0, y], [(x0 + x1) / 2, y + 8 * noise(r, side)], [x1, y + 4]], 8, RB_PAL.edge, { dry: 0.25, k: r });
        const vx = side === 0 ? x0 + 70 + (r % 2) * 90 : x1 - 70 - (r % 2) * 90;
        T.ink([[vx, y], [vx + 3, y + 120]], 6, RB_PAL.edge, { dry: 0.35, k: r + 9 });
      }
    });
    const ex = side === 0 ? x1 : x0;
    T.ink([[ex, -100], [ex + (side ? -9 : 9), floorY * 0.5], [ex + (side ? -18 : 18), floorY]], 16, rim, { dry: 0.35, k: side });
  }

  const floor = closed([[-200, floorY], [W + 200, floorY], [W + 200, H + 200], [-200, H + 200]]);
  T.line(floor, 10, RB_PAL.edge);
  T.fill(floor, dark);
  T.inside(floor, () => {
    T.stain(-200, floorY, W + 400, H - floorY + 200, 0.9);
    if (streaks) {
      for (let i = 0; i < 14; i++) {
        const sx = -40 + i * 95;
        const sy = floorY + 40 + (i % 3) * 95;
        T.ink([[sx, sy], [sx + (i < 7 ? -90 : 90), sy + 95]], 18 + (i % 3) * 8, i % 2 ? '#8f5f38' : '#b87d44', { dry: 0.65, k: i });
      }
    }
  });
}

/** Massive circular rolling stone closing or opening the den entrance (`open` 0 = sealed, 1 = rolled aside). */
export function drawRollingStone(c, T, cx, cy, r, open = 0, { col = '#3b3736', rim = RB_PAL.gold } = {}) {
  const shiftX = open * r * 1.48;
  const shiftY = -open * r * 0.14;
  const rot = open * 1.65;
  c.save();
  c.translate(cx + shiftX, cy + shiftY);
  c.rotate(rot);

  const pts = [];
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2;
    const rad = r * (0.94 + 0.08 * noise(i * 1.4, 7));
    pts.push([Math.cos(a) * rad, Math.sin(a) * rad]);
  }
  const stone = closed(supple(pts));
  T.line(stone, 14, RB_PAL.edge);
  T.fill(stone, col);
  T.inside(stone, () => {
    T.stain(-r, -r, r * 2, r * 2, 0.92);
    for (let i = 0; i < 9; i++) {
      const y = -r * 0.72 + i * (r * 0.18);
      T.ink([[-r * 0.8, y], [0, y + 18 * noise(i, 3)], [r * 0.8, y - 6]], 9, i % 3 ? RB_PAL.edge : '#5c5450', { dry: 0.55, k: i });
    }
  });
  T.ink([[-r * 0.88, -r * 0.25], [-r * 0.7, r * 0.58], [0, r * 0.92]], 15, rim, { dry: 0.3, k: 2 });
  c.restore();
}

/** Upgraded painterly volumetric light shaft with layered dry-brush rays & floating dust motes. */
export function drawLightBeam(c, T, topX, topY, botX, botY, topW, botW, { t = 0, color = '#fff4c2', alpha = 0.28, edge = '#ffb703' } = {}) {
  c.save();
  const beam = closed([
    [topX - topW * 0.5, topY],
    [topX + topW * 0.5, topY],
    [botX + botW * 0.5, botY],
    [botX - botW * 0.5, botY],
  ]);
  const g = c.createLinearGradient(topX, topY, botX, botY);
  g.addColorStop(0, `${color}${Math.round(clamp(alpha * 1.5) * 255).toString(16).padStart(2, '0')}`);
  g.addColorStop(0.5, `${color}${Math.round(clamp(alpha * 0.9) * 255).toString(16).padStart(2, '0')}`);
  g.addColorStop(1, `${color}00`);
  c.fillStyle = g;
  c.fill(new Path2D(beam));

  // Inner dry-brush light striations
  c.globalAlpha = clamp(alpha * 0.75);
  for (let i = -2; i <= 2; i++) {
    const f = i * 0.22;
    T.ink(
      [[topX + topW * f, topY], [botX + botW * f * 1.05, mix(topY, botY, 0.86)]],
      i === 0 ? 12 : 6,
      i === 0 ? color : edge,
      { dry: 0.72, k: i + 6 }
    );
  }
  // Floating illuminated motes inside the shaft
  c.globalAlpha = clamp(alpha * 1.6);
  for (let i = 0; i < 16; i++) {
    const u = ((i * 0.173 + t * 0.08 * (0.6 + rnd(i))) % 1);
    const s = (rnd(i * 3.1) - 0.5) * 0.82;
    const mx = mix(topX + topW * s, botX + botW * s, u);
    const my = mix(topY, botY, u);
    const m = new Path2D();
    m.arc(mx, my, 3 + 4 * rnd(i + 5), 0, Math.PI * 2);
    c.fillStyle = color;
    c.fill(m);
  }
  c.restore();
}

/** Layered jagged energy/fire/radiance burst (`0:08` signature). */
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
    if (layer === 0) T.line(d, 8, RB_PAL.edge);
    T.fill(d, col);
  });
}

/**
 * Upgraded asymmetric hero silhouette with detailed cloth folds, woven belt sash, nape hair locks,
 * hem trim, dry-brush shadow hatching & grounded contact shadow.
 * Poses: `'braced' | 'kneel-pray' | 'look-up' | 'step-forward'`
 */
export function drawHeroBack(c, T, x, y, s, { t = 0, pose = 'braced', kneel = 0, arms = 'calm', robe = '#223b57', trim = RB_PAL.turq, rim = RB_PAL.gold } = {}) {
  const w = (i, k = 11) => k * Math.sin(t * 2.1 + i * 1.4);
  const isKneel = kneel > 0.5 || pose === 'kneel-pray';
  const tilt = pose === 'look-up' ? -0.08 : pose === 'step-forward' ? 0.09 : 0;
  const drop = isKneel ? 85 : 0;

  c.save();
  c.translate(x, y + drop);
  c.scale(s, s);

  // Grounded contact shadow + subtle knee/hem occlusion
  const sh = new Path2D();
  sh.ellipse(0, isKneel ? -4 : 26, isKneel ? 195 : 172, 30, 0, 0, Math.PI * 2);
  c.fillStyle = 'rgba(10, 10, 16, 0.56)';
  c.fill(sh);

  c.rotate(tilt);
  const hemY = isKneel ? -14 : 24;
  const shY = isKneel ? -258 : -318;
  const leanX = pose === 'step-forward' ? 28 : 0;
  const cloak = closed(supple([
    [-94 + leanX, shY], [-156, shY + 150], [-196 + w(1), hemY], [-134, hemY + 18], [-64, hemY + 4],
    [0, hemY + 12], [68, hemY + 3], [134, hemY + 18], [198 + w(2), hemY - 6], [156, shY + 150], [94 + leanX, shY],
  ]));
  T.line(cloak, 12, RB_PAL.edge);
  T.fill(cloak, robe);
  T.inside(cloak, () => {
    T.stain(-260, -360, 520, 440, 0.9);
    // Deep layered vertical drapery folds + inner crease lines
    for (let i = -3; i <= 3; i++) {
      const fx = i * 44;
      T.ink([[fx * 0.5 + leanX, shY + 26], [fx * 0.85 + w(i, 5), (shY + hemY) * 0.5], [fx * 1.05 + w(i, 8), hemY]], 22, i % 2 ? '#101b29' : '#3d6385', { dry: 0.22, k: i + 5 });
      T.ink([[fx * 0.5 + leanX + 8, shY + 40], [fx * 0.85 + w(i, 5) + 10, (shY + hemY) * 0.52], [fx * 1.05 + w(i, 8) + 8, hemY - 8]], 4, RB_PAL.edge, { dry: 0.45, k: i + 15 });
    }
    // Fine diagonal cross-hatching along shadowed left lower flank
    for (let i = 0; i < 8; i++) {
      const hx = -150 + i * 24;
      const hy = hemY - 12 - (i % 3) * 14;
      T.ink([[hx, hy], [hx + 34, hy - 68]], 3.2, 'rgba(14,12,18,0.55)', { dry: 0.55, k: i + 30 });
    }
    // Woven gold hem embroidery border
    T.ink([[-182 + w(1), hemY - 22], [0, hemY - 12], [184 + w(2), hemY - 24]], 8, rim, { dry: 0.35, k: 19 });
    // Bold amber rim-light edges
    T.ink([[-90 + leanX, shY + 6], [-142, shY + 152], [-180 + w(1), hemY - 12]], 22, rim, { dry: 0.15, k: 1 });
    T.ink([[90 + leanX, shY + 6], [142, shY + 152], [180 + w(2), hemY - 12]], 22, rim, { dry: 0.15, k: 2 });
  });

  // Woven waist sash with hanging tie ends
  const sashY = isKneel ? -110 : -140;
  const sash = closed([[-102 + leanX * 0.5, sashY], [102 + leanX * 0.5, sashY], [108 + leanX * 0.5, sashY + 28], [-108 + leanX * 0.5, sashY + 28]]);
  T.line(sash, 8, RB_PAL.edge);
  T.fill(sash, '#8f5f32');
  T.ink([[-96 + leanX * 0.5, sashY + 14], [96 + leanX * 0.5, sashY + 14]], 5, rim, { dry: 0.3 });
  T.ink([[leanX * 0.5 - 12, sashY + 26], [leanX * 0.5 - 26 + w(3, 6), sashY + 98]], 14, '#704824', { dry: 0.2 });
  T.ink([[leanX * 0.5 + 14, sashY + 26], [leanX * 0.5 + 24 + w(4, 6), sashY + 86]], 12, '#704824', { dry: 0.2 });

  // Arms with cuff folds
  if (arms === 'open' || pose === 'look-up') {
    for (const m of [-1, 1]) {
      const arm = closed(supple([[m * 84 + leanX, shY + 20], [m * 195 + leanX, shY - 30], [m * 222 + leanX, shY - 78], [m * 106 + leanX, shY - 26]]));
      T.line(arm, 10, RB_PAL.edge);
      T.fill(arm, '#dfd4be');
      T.inside(arm, () => {
        T.ink([[m * 124 + leanX, shY + 2], [m * 144 + leanX, shY - 26]], 4, RB_PAL.edge, { dry: 0.4 });
        T.ink([[m * 172 + leanX, shY - 20], [m * 192 + leanX, shY - 52]], 6, trim, { dry: 0.25 });
      });
      T.ink([[m * 104 + leanX, shY - 22], [m * 204 + leanX, shY - 68]], 9, rim, { dry: 0.2 });
      // Sculpted open hand silhouette
      const h = new Path2D();
      h.ellipse(m * 226 + leanX, shY - 82, 16, 22, m * 0.4, 0, Math.PI * 2);
      T.line(h, 6, RB_PAL.edge);
      T.fill(h, '#d8aa86');
    }
  } else {
    for (const m of [-1, 1]) {
      const arm = closed(supple([[m * 86 + leanX, shY + 22], [m * 146 + leanX, shY + 112], [m * 116 + leanX, shY + 150], [m * 70 + leanX, shY + 68]]));
      T.line(arm, 10, RB_PAL.edge);
      T.fill(arm, robe);
      T.ink([[m * 86 + leanX, shY + 22], [m * 140 + leanX, shY + 108]], 10, rim, { dry: 0.2 });
    }
  }

  // Draped shoulder mantle/shawl with woven stripe & crease hatching
  const shawl = closed(supple([[-94 + leanX, shY - 4], [-134 + leanX, shY + 60], [-48 + leanX, shY + 90], [48 + leanX, shY + 90], [134 + leanX, shY + 60], [94 + leanX, shY - 4]]));
  T.line(shawl, 9, RB_PAL.edge);
  T.fill(shawl, trim);
  T.inside(shawl, () => {
    T.stain(-150, shY - 10, 300, 120, 0.45);
    T.ink([[-116 + leanX, shY + 46], [leanX, shY + 78], [116 + leanX, shY + 46]], 5, RB_PAL.slate, { dry: 0.35 });
    T.ink([[-84 + leanX, shY + 2], [leanX, shY + 72], [84 + leanX, shY + 2]], 7, RB_PAL.cream, { dry: 0.3 });
  });

  // Head silhouette with layered individual hair locks curling at the nape
  const hy = shY - 12 + (pose === 'look-up' ? -14 : 0);
  const head = closed(supple([[-60 + leanX, hy - 10], [-70 + leanX, hy - 90], [-30 + leanX, hy - 150], [28 + leanX, hy - 144], [70 + leanX, hy - 86], [58 + leanX, hy - 8], [leanX, hy + 16]]));
  T.line(head, 11, RB_PAL.edge);
  T.fill(head, '#191418');
  T.inside(head, () => {
    for (let i = -2; i <= 2; i++) {
      T.ink([[leanX + i * 20, hy - 128], [leanX + i * 24 + w(i, 4), hy - 58], [leanX + i * 18, hy + 6]], 6, i % 2 ? '#2e2426' : '#0f0c10', { dry: 0.35, k: i + 8 });
    }
  });
  T.ink([[-54 + leanX, hy - 88], [-24 + leanX, hy - 138], [26 + leanX, hy - 134], [56 + leanX, hy - 82]], 11, rim, { dry: 0.25 });
  c.restore();
}

/**
 * High-detail foreground 3/4 over-the-shoulder hero portrait (fills 75–95% of frame cleanly!).
 * Sculpted brow ridge, nose bridge, cheekbone hatching, full beard/stubble, detailed iris & catchlight,
 * ear, overlapping windblown hair locks, layered collar folds & woven mantle trim.
 */
export function drawHeroCloseShoulder(c, T, x, y, s, { t = 0, facing = 1, robe = '#1d3557', trim = RB_PAL.turq, rim = RB_PAL.gold } = {}) {
  const breath = Math.sin(t * 2.2) * 7;
  const hairSway = Math.sin(t * 2.8) * 9;
  c.save();
  c.translate(x, y + breath);
  c.scale(s * facing, s);

  // Broad sweeping shoulder & draped cloak exiting bottom/side edge cleanly
  const shoulder = closed(supple([
    [-460, 720], [-420, 116], [-210, -44], [-42, -72], [134, 16], [244, 224], [312, 720],
  ]));
  T.line(shoulder, 15, RB_PAL.edge);
  T.fill(shoulder, robe);
  T.inside(shoulder, () => {
    T.stain(-480, -100, 820, 860, 0.92);
    // Deep cloth drapery folds + crease ink lines
    for (let i = 0; i < 7; i++) {
      T.ink([[-360 + i * 92, 108], [-275 + i * 78, 420], [-230 + i * 84, 700]], 26, i % 2 ? '#101a28' : '#355c80', { dry: 0.25, k: i });
      T.ink([[-350 + i * 92, 128], [-266 + i * 78, 430], [-222 + i * 84, 680]], 4.5, RB_PAL.edge, { dry: 0.45, k: i + 12 });
    }
    // Cross-hatching in deep left shoulder shadow
    for (let i = 0; i < 11; i++) {
      T.ink([[-390 + i * 24, 180 + i * 28], [-260 + i * 20, 90 + i * 24]], 3.6, 'rgba(12,10,16,0.5)', { dry: 0.5, k: i + 25 });
    }
    T.ink([[-40, -64], [126, 22], [234, 220], [298, 700]], 28, rim, { dry: 0.18, k: 2 });
  });

  // Draped turquoise mantle with woven geometric border stripe
  const mantle = closed(supple([[-248, 28], [-62, -76], [130, -18], [164, 92], [-18, 136], [-216, 152]]));
  T.line(mantle, 12, RB_PAL.edge);
  T.fill(mantle, trim);
  T.inside(mantle, () => {
    T.stain(-250, -80, 420, 240, 0.42);
    // Woven dark indigo & gold decorative stripe
    T.ink([[-206, 114], [-18, 98], [154, 62]], 14, RB_PAL.slate, { dry: 0.25 });
    T.ink([[-204, 102], [-18, 86], [152, 50]], 5, rim, { dry: 0.35 });
    for (let i = 0; i < 6; i++) {
      T.ink([[-170 + i * 54, 48 - i * 8], [-150 + i * 54, 96 - i * 6]], 4, 'rgba(18,14,18,0.45)', { dry: 0.45, k: i });
    }
  });
  T.ink([[-58, -66], [120, -12]], 14, RB_PAL.cream, { dry: 0.2 });

  // Strong sculpted neck tucked cleanly inside mantle collar with tendon shadow
  const neck = closed(supple([[-62, -96], [42, -96], [56, 22], [-72, 22]]));
  T.fill(neck, '#c99874');
  T.inside(neck, () => {
    fillClosed(T, [[-72, -100], [4, -100], [-14, 30], [-72, 30]], 'rgba(20, 24, 36, 0.56)');
    T.ink([[14, -76], [28, 10]], 6, 'rgba(60,32,20,0.45)', { dry: 0.4 });
  });
  T.ink([[42, -94], [52, 16]], 9, rim, { dry: 0.25 });

  // Back ear silhouette peeking cleanly from hair
  const ear = closed(supple([[-76, -206], [-104, -190], [-96, -138], [-64, -132]]));
  T.line(ear, 9, RB_PAL.edge);
  T.fill(ear, '#be8d6a');
  T.ink([[-88, -184], [-84, -152]], 5, 'rgba(40,22,18,0.5)', { dry: 0.35 });

  // Sculpted 3/4 anime head with strong jawline, brow, nasal bridge & chin
  const head = closed(supple([
    [-88, -76], [-108, -214], [-56, -326], [68, -314], [108, -238],
    [118, -204], [142, -162], [116, -148], [118, -126], [108, -110], [104, -72], [28, -42],
  ]));
  T.line(head, 13, RB_PAL.edge);
  T.fill(head, '#d8aa86');
  T.inside(head, () => {
    T.stain(-120, -340, 280, 320, 0.48);
    // Heavy chiaroscuro core-shadow across back cheek & temple
    fillClosed(T, [[-120, -340], [12, -340], [-14, -220], [-28, -140], [-10, -28], [-120, -28]], 'rgba(20, 24, 38, 0.6)');
    // Maruo-style cheekbone contour hatching
    for (let i = 0; i < 6; i++) {
      T.ink([[-34 + i * 8, -162 + i * 11], [2 + i * 7, -142 + i * 10]], 3.0, 'rgba(45,26,20,0.45)', { dry: 0.55, k: i + 40 });
    }
    // Refined trimmed dark beard & jawline stubble!
    const beard = closed(supple([[-64, -108], [-16, -112], [28, -104], [74, -108], [112, -116], [108, -66], [30, -36], [-62, -62]]));
    T.fill(beard, '#20191a');
    for (let i = 0; i < 7; i++) {
      T.ink([[-44 + i * 22, -98], [-38 + i * 22, -58]], 3.8, '#3b2c2a', { dry: 0.45, k: i });
    }
    // Nose bridge shadow & nostril detail
    T.ink([[98, -214], [116, -164], [134, -158]], 5, 'rgba(70,38,24,0.65)', { dry: 0.3 });
    T.ink([[112, -150], [126, -152]], 5, RB_PAL.edge, { dry: 0 });
    // Calm resolute mouth line tucked cleanly above beard
    T.ink([[76, -118], [104, -114], [116, -118]], 5.5, RB_PAL.edge, { dry: 0.15 });
    // Glowing golden rim along forehead, nose bridge & chin
    T.ink([[68, -308], [106, -236], [116, -204], [138, -162], [104, -74]], 13, rim, { dry: 0.22 });
  });

  // Sculpted expressive anime eye (sclera shadow, deep iris, catchlight, double eyelid, angled brow)
  const eye = closed([[38, -198], [76, -212], [102, -198], [76, -184]]);
  T.fill(eye, '#fffdf7');
  T.inside(eye, () => {
    fillClosed(T, [[34, -216], [108, -216], [108, -198], [34, -198]], 'rgba(29,53,87,0.22)');
    const iris = new Path2D();
    iris.ellipse(82, -198, 12, 13, 0, 0, Math.PI * 2);
    T.fill(iris, '#2a5d7c');
    const pupil = new Path2D();
    pupil.arc(84, -198, 6.5, 0, Math.PI * 2);
    T.fill(pupil, '#0e0c10');
    const catchL = new Path2D();
    catchL.arc(79, -203, 3.2, 0, Math.PI * 2);
    T.fill(catchL, '#fffdf7');
  });
  T.ink([[34, -197], [76, -215], [105, -198]], 8.5, RB_PAL.edge, { dry: 0 });
  T.ink([[48, -220], [78, -225], [96, -215]], 3.5, 'rgba(30,20,18,0.65)', { dry: 0.2 }); // upper lid crease
  T.ink([[34, -232], [74, -238], [108, -224]], 11, '#181418', { dry: 0.15 }); // strong resolute brow!

  // Multi-layered overlapping windblown dark hair locks with rim shine
  const hair = closed(supple([
    [-112, -138], [-146 + hairSway, -242], [-86, -346], [28, -366], [116, -322], [122, -252],
    [76, -278], [26, -236], [-18, -256], [-48, -192], [-72, -124],
  ]));
  T.line(hair, 12, RB_PAL.edge);
  T.fill(hair, '#181418');
  T.inside(hair, () => {
    for (let i = 0; i < 6; i++) {
      T.ink([[-116 + i * 38, -242 - i * 16], [-32 + i * 28, -328 + i * 6]], 10, i % 2 ? '#362826' : '#0f0c10', { dry: 0.35, k: i });
    }
    T.ink([[-32, -352], [96, -318]], 13, rim, { dry: 0.22 });
    T.ink([[16, -330], [82, -298]], 6, 'rgba(255,245,214,0.45)', { dry: 0.3 });
  });

  // Loose windswept foreground hair strand crossing temple
  T.ink([[64, -304], [48 + hairSway * 0.4, -244], [26 + hairSway * 0.7, -188]], 10, '#181418', { dry: 0.2 });

  c.restore();
}

function fillClosed(T, pts, col) {
  T.fill(closed(pts), col);
}

/** Grounded dry-brush dust burst. */
export function roughDust(T, x, y, u, { s = 1, col = '#d97a29', seed = 1, n = 18 } = {}) {
  if (u <= 0 || u >= 1) return;
  for (let i = 0; i < n; i++) {
    const e = -Math.PI * (0.04 + 0.92 * rnd(i + seed));
    const r = s * (55 + 310 * rnd(i + seed + 3)) * (1 - (1 - u) ** 3);
    const X = x + Math.cos(e) * r * 1.25;
    const Y = y + Math.sin(e) * r * 0.68 + 120 * s * u * u;
    const l = s * (26 + 70 * rnd(i + 5)) * (1 - u);
    T.ink([[X, Y], [X + Math.cos(e) * l * 0.5, Y + Math.sin(e) * l * 0.4], [X + Math.cos(e) * l, Y + Math.sin(e) * l * 0.6]], s * (6 + 14 * rnd(i + 8)) * (1 - u * 0.65), i % 3 ? col : RB_PAL.edge, { dry: 0.45, k: i });
  }
}

/** Stepped 24 fps camera frame wrapper with 6 fps line boil, shake & Dutch tilt. */
export function roughShot(c, { t, W, H }, fn, { zoom = 1, x = 540, y = 960, tilt = 0, shake = 0 } = {}) {
  const tall = W < H;
  const k = tall ? W / 1080 : H / 1240;
  const flip = Math.floor(t * 24) % 2 ? 1 : -1;
  c.save();
  c.fillStyle = RB_PAL.edge;
  c.fillRect(0, 0, W, H);
  c.imageSmoothingQuality = 'high';
  c.translate(W / 2, H / 2);
  c.scale(k * zoom, k * zoom);
  c.rotate(tilt + shake * 0.0006 * flip);
  c.translate(-x + shake * flip, -(tall ? y : y + 130) + shake * 0.7 * (Math.floor(t * 12) % 2 ? 1 : -1));
  redrawn(Math.floor(t * 6) % 3, fn);
  c.restore();
}
