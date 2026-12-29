/**
 * core/runtime/taisho-rig.js
 * High-Vertex Articulated 2D Humanoid Rig
 * for Suehiro Maruo–inspired Taishō Ink & Woodblock Canvas 2D animation.
 *
 * High-Vertex Craft Upgrades:
 * - Anatomical spline-subdivided limbs (24+ vertices per segment: deltoid/bicep, forearm taper, quad/calf curves)
 * - Variable-width tapered G-pen ink ribbons (`drawGPenStroke`) instead of flat uniform vector lines
 * - Sculpted torso (trapezius, chest, waist taper), multi-fold billowing cloaks, ears & layered hair locks
 * - Guaranteed expressive eyes, eyebrows, nose, and mouth (separate beginPath per eye) + hooded hair fringe
 * - 12 fps stepped cel-animation cloth sway & eye blinks; zero external dependencies
 */

import { clamp, smoothstep } from "./motion.js";
import { solveLimb, sway } from './taisho-motion.js';
import { drawJointedHand } from './taisho-cast.js';
import { drawEngraving } from './taisho-engraving.js';
import { drawFaceShade } from './taisho-face.js';
import { drawHairLocks } from './taisho-hair.js';
import { drawInkMaterial } from './taisho-materials.js';
export { createCast, handoff, handJoints, drawJointedHand } from './taisho-cast.js';
export { drawHarbor } from './taisho-harbor.js';
export { createSpeechTrack, solveLimb, sway } from './taisho-motion.js';
import {
  CANGIANTE_PALETTES,
  createCangianteGradient,
  fillCangiante,
  applyTenebrism,
  drawSfumatoForm,
  applySfumatoVeil,
  applyNotanPass,
  withGrisaillePass,
} from "./painting-modes.js";

export {
  CANGIANTE_PALETTES,
  createCangianteGradient,
  fillCangiante,
  applyTenebrism,
  drawSfumatoForm,
  applySfumatoVeil,
  applyNotanPass,
  withGrisaillePass,
};

const PI = Math.PI;
const TAU = PI * 2;

export const TAISHO_PAL = {
  washi:          "#EFE5D0",
  washiWarm:      "#E3D3B4",
  washiDeep:      "#CEBA95",
  ivory:          "#FAF4E6",
  sumi:           "#120E10",
  sumiSoft:       "#221C1F",
  slate:          "#222938",
  crimson:        "#B81D24",
  crimsonDark:    "#6E1118",
  vermilion:      "#E03B2F",
  gold:           "#C79A4B",
  goldBright:     "#E8BF62",
  // Desaturated 1920s Taishō Woodblock Print Pigments (keep canon costumes vintage, never neon!):
  lacquerRed:     "#8F1D22",
  fadedIndigo:    "#222B3C",
  tarnishedBrass: "#B28A46",
  darkPine:       "#1B3B2E",
  ashGrey:        "#8E8A82",
};

/**
 * Deterministic organic tremor for hand-inked G-pen linework (zero Math.random).
 */
function inkJitter(i, seed = 1.0) {
  return Math.sin(i * 12.9898 + seed * 78.233) * 0.65 + Math.cos(i * 4.13 + seed * 19.7) * 0.35;
}

/**
 * Draw a variable-width tapered G-pen ink ribbon along a polyline of [[x, y], ...].
 * Includes subtle paper-tooth nib roughness and asymmetric hand-pressure swell so every
 * stroke feels hand-inked on textured washi paper rather than plotted by a vector curve!
 */
export function drawGPenStroke(ctx, pts, maxWidth = 3.2, col = TAISHO_PAL.sumi, taperEnds = true) {
  if (!pts || pts.length < 2) return;
  const n = pts.length;
  const left = [];
  const right = [];
  const seed = (pts[0][0] * 0.13 + pts[0][1] * 0.07) || 1.0;
  for (let i = 0; i < n; i++) {
    const u = i / (n - 1);
    const pPrev = pts[Math.max(0, i - 1)];
    const pNext = pts[Math.min(n - 1, i + 1)];
    const dx = pNext[0] - pPrev[0];
    const dy = pNext[1] - pPrev[1];
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len;
    const ny = dx / len;
    // Asymmetric hand-pressure swell + micro paper-tooth nib jitter
    const pressure = 0.84 + 0.30 * Math.sin(u * PI * 2.3 + seed);
    const taper = (taperEnds ? Math.sin(u * PI) : (0.38 + 0.62 * Math.sin(u * PI))) * pressure;
    const halfW = Math.max(0.28, maxWidth * 0.5 * taper);
    const tooth = (i === 0 || i === n - 1) ? 0 : inkJitter(i, seed) * Math.min(0.75, maxWidth * 0.22);
    left.push([pts[i][0] + nx * (halfW + tooth), pts[i][1] + ny * (halfW + tooth)]);
    right.push([pts[i][0] - nx * (halfW - tooth * 0.6), pts[i][1] - ny * (halfW - tooth * 0.6)]);
  }
  ctx.fillStyle = col;
  ctx.beginPath();
  ctx.moveTo(left[0][0], left[0][1]);
  for (let i = 1; i < n; i++) ctx.lineTo(left[i][0], left[i][1]);
  for (let i = n - 1; i >= 0; i--) ctx.lineTo(right[i][0], right[i][1]);
  ctx.closePath();
  ctx.fill();
}

/**
 * Sample a quadratic Bézier curve into `steps` dense vertices for G-pen ribbons & organic fills.
 */
export function sampleQuad(x0, y0, cx, cy, x1, y1, steps = 12, jitterAmp = 0.0, seed = 1) {
  const pts = [];
  for (let i = 0; i <= steps; i++) {
    const u = i / steps;
    const mu = 1 - u;
    const j = (i === 0 || i === steps) ? 0 : inkJitter(i, seed) * jitterAmp;
    pts.push([
      mu * mu * x0 + 2 * mu * u * cx + u * u * x1 + j,
      mu * mu * y0 + 2 * mu * u * cy + u * u * y1 + j * 0.6,
    ]);
  }
  return pts;
}

/**
 * Double-pass hand-inked stroke: faint offset pencil/construction under-line with slight
 * corner overshoot beneath a variable-width tapered G-pen ink over-stroke.
 */
export function sketchStroke(ctx, pts, {
  weight = 3.0,
  color = TAISHO_PAL.sumi,
  taperEnds = true,
  boilFrame = 0,
  seed = 1.0,
} = {}) {
  if (!pts || pts.length < 2) return;
  // Pass 1: Faint graphite/ink construction under-stroke with organic hand wobble & slight overshoot
  ctx.save();
  ctx.strokeStyle = "rgba(18, 14, 16, 0.24)";
  ctx.lineWidth = Math.max(0.7, weight * 0.28);
  ctx.beginPath();
  for (let i = 0; i < pts.length; i++) {
    const jx = inkJitter(i + boilFrame * 0.7, seed + 3.1) * 1.6;
    const jy = inkJitter(i + boilFrame * 0.7, seed + 7.4) * 1.4;
    if (i === 0) {
      const dx = pts[1][0] - pts[0][0], dy = pts[1][1] - pts[0][1];
      const len = Math.hypot(dx, dy) || 1;
      ctx.moveTo(pts[0][0] - (dx / len) * 2.4 + jx, pts[0][1] - (dy / len) * 2.4 + jy);
    } else {
      ctx.lineTo(pts[i][0] + jx, pts[i][1] + jy);
    }
  }
  const last = pts.length - 1;
  const dxE = pts[last][0] - pts[last - 1][0], dyE = pts[last][1] - pts[last - 1][1];
  const lenE = Math.hypot(dxE, dyE) || 1;
  ctx.lineTo(pts[last][0] + (dxE / lenE) * 2.6, pts[last][1] + (dyE / lenE) * 2.6);
  ctx.stroke();
  ctx.restore();

  // Pass 2: Tapered variable-width G-pen ink over-stroke
  drawGPenStroke(ctx, pts, weight, color, taperEnds);
}

/**
 * 1920s Taishō woodblock print (mokuhanga) color fill with subtle 1.5px hand-printed
 * misregistration offset — kills sterile "digital paint-bucket" edges!
 */
export function fillWoodblock(ctx, path, fillCol, dx = 1.6, dy = 1.1) {
  ctx.save();
  ctx.translate(dx, dy);
  ctx.fillStyle = fillCol;
  ctx.fill(path);
  ctx.restore();
}

/**
 * Hand-drawn curved contour-hatching along a spine from (x0,y0) to (x1,y1).
 * Replaces flat uniform repeating wallpaper hatch with irregular curved pen strokes!
 */
export function drawContourHatch(ctx, x0, y0, x1, y1, count = 8, {
  len = 22,
  curve = 5.5,
  weight = 1.35,
  color = "rgba(18, 14, 16, 0.36)",
  side = 1,
  seed = 1.0,
} = {}) {
  const dx = x1 - x0, dy = y1 - y0;
  const d = Math.hypot(dx, dy) || 1;
  const nx = (-dy / d) * side, ny = (dx / d) * side;
  const tx = dx / d, ty = dy / d;
  for (let i = 0; i < count; i++) {
    const u = (i + 0.35 + inkJitter(i, seed) * 0.16) / count;
    if (u < 0.04 || u > 0.96) continue;
    const bx = x0 + dx * u;
    const by = y0 + dy * u;
    const l = len * (0.76 + Math.abs(inkJitter(i, seed + 5.2)) * 0.42);
    const ex = bx + nx * l + tx * (l * 0.24);
    const ey = by + ny * l + ty * (l * 0.24);
    const mx = (bx + ex) * 0.5 + tx * curve;
    const my = (by + ey) * 0.5 + ty * curve;
    drawGPenStroke(ctx, sampleQuad(bx, by, mx, my, ex, ey, 5), weight, color, true);
  }
}

/**
 * Subtle dry-brush sumi-ink flecks & broken bristle ticks along shadow boundaries.
 */
export function drawDryBrushFlecks(ctx, x, y, r = 24, count = 6, color = "rgba(18, 14, 16, 0.45)", seed = 1.0) {
  ctx.save();
  ctx.fillStyle = color;
  for (let i = 0; i < count; i++) {
    const a = (i * 2.39996 + seed) % TAU;
    const dist = r * (0.35 + Math.abs(inkJitter(i, seed + 2.1)) * 0.65);
    const sz = 0.8 + Math.abs(inkJitter(i, seed + 9.3)) * 1.4;
    ctx.beginPath();
    ctx.ellipse(x + Math.cos(a) * dist, y + Math.sin(a) * dist, sz * 1.4, sz * 0.75, a, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}

/**
 * Create procedural aged washi grain, multiply ink pools, and woodblock cross-hatching patterns.
 */
export function createTaishoStock(ctx, seed = 4821) {
  let s = seed >>> 0;
  const rand = () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };

  const grain = document.createElement("canvas");
  grain.width = 1080; grain.height = 1920;
  const gctx = grain.getContext("2d");
  for (let i = 0; i < 5800; i++) {
    const x = rand() * 1080, y = rand() * 1920;
    const len = 3 + rand() * 9, ang = rand() * TAU;
    gctx.strokeStyle = rand() > 0.45 ? "rgba(18, 14, 16, 0.05)" : "rgba(250, 244, 230, 0.06)";
    gctx.lineWidth = 0.7 + rand() * 0.8;
    gctx.beginPath();
    gctx.moveTo(x, y);
    gctx.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
    gctx.stroke();
  }

  const pools = document.createElement("canvas");
  pools.width = 540; pools.height = 960;
  const pctx = pools.getContext("2d");
  pctx.fillStyle = "#FBF7EC";
  pctx.fillRect(0, 0, 540, 960);
  for (let i = 0; i < 16; i++) {
    const x = rand() * 540, y = rand() * 960, r = 110 + rand() * 200;
    const g = pctx.createRadialGradient(x, y, r * 0.1, x, y, r);
    g.addColorStop(0, "rgba(175, 142, 96, 0.14)");
    g.addColorStop(1, "rgba(175, 142, 96, 0)");
    pctx.fillStyle = g;
    pctx.beginPath(); pctx.arc(x, y, r, 0, TAU); pctx.fill();
  }

  const hatchTile = document.createElement("canvas");
  hatchTile.width = 32; hatchTile.height = 32;
  const hctx = hatchTile.getContext("2d");
  hctx.strokeStyle = "rgba(18, 14, 16, 0.24)";
  hctx.lineWidth = 1.0;
  for (let k = -32; k <= 64; k += 6) {
    hctx.beginPath(); hctx.moveTo(k, 0); hctx.lineTo(k - 32, 32); hctx.stroke();
  }

  const hatchLightTile = document.createElement("canvas");
  hatchLightTile.width = 32; hatchLightTile.height = 32;
  const hlctx = hatchLightTile.getContext("2d");
  hlctx.strokeStyle = "rgba(239, 229, 208, 0.14)";
  hlctx.lineWidth = 1.0;
  for (let k = -32; k <= 64; k += 7) {
    hlctx.beginPath(); hlctx.moveTo(k, 0); hlctx.lineTo(k - 32, 32); hlctx.stroke();
  }

  // Authentic 45-degree Deleter-style Manga Halftone Screentone Dot Grids!
  const makeTone = (size, dotR, alpha) => {
    const t = document.createElement("canvas");
    t.width = size; t.height = size;
    const tc = t.getContext("2d");
    tc.fillStyle = `rgba(18, 14, 16, ${alpha})`;
    tc.beginPath();
    tc.arc(size * 0.25, size * 0.25, dotR, 0, TAU);
    tc.arc(size * 0.75, size * 0.75, dotR, 0, TAU);
    tc.fill();
    return ctx.createPattern(t, "repeat");
  };

  // Procedural Watercolor / Sumi Ink-Wash Pigment Pooling Tile (eliminates flat solid vector fills!)
  const washTile = document.createElement("canvas");
  washTile.width = 128; washTile.height = 128;
  const wctx = washTile.getContext("2d");
  for (let i = 0; i < 18; i++) {
    const wx = rand() * 128, wy = rand() * 128, wr = 18 + rand() * 34;
    const wg = wctx.createRadialGradient(wx, wy, wr * 0.15, wx, wy, wr);
    const dark = rand() > 0.4;
    wg.addColorStop(0, dark ? "rgba(18, 14, 16, 0.11)" : "rgba(250, 244, 230, 0.09)");
    wg.addColorStop(0.75, dark ? "rgba(18, 14, 16, 0.05)" : "rgba(250, 244, 230, 0.03)");
    wg.addColorStop(1, "rgba(0, 0, 0, 0)");
    wctx.fillStyle = wg;
    wctx.beginPath(); wctx.arc(wx, wy, wr, 0, TAU); wctx.fill();
  }

  return {
    grain,
    pools,
    hatch: ctx.createPattern(hatchTile, "repeat"),
    hatchLight: ctx.createPattern(hatchLightTile, "repeat"),
    wash: ctx.createPattern(washTile, "repeat"),
    screentoneLight: makeTone(10, 1.35, 0.16),
    screentoneDark:  makeTone(8, 1.65, 0.30),
  };
}

/**
 * Draw parallel manga speed lines (kōkasen) inside a panel or full frame.
 */
export function drawMangaSpeedLines(ctx, x, y, w, h, angle = 0, count = 42, col = "rgba(18, 14, 16, 0.28)") {
  ctx.save();
  ctx.translate(x + w * 0.5, y + h * 0.5);
  ctx.rotate(angle);
  const diag = Math.hypot(w, h);
  for (let i = 0; i < count; i++) {
    const ly = ((i / count) - 0.5) * diag;
    const lw = 0.8 + (i % 3) * 0.7;
    const startX = -diag * 0.55 + ((i * 73) % 90);
    const len = diag * (0.45 + ((i * 37) % 50) / 100);
    ctx.strokeStyle = col;
    ctx.lineWidth = lw;
    ctx.beginPath();
    ctx.moveTo(startX, ly);
    ctx.lineTo(startX + len, ly);
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * Draw a razor-thin Suehiro Maruo horizontal eye-strip / close-up manga panel with double ink border.
 */
export function drawEyeStripPanel(ctx, x, y, w, h, drawFn, borderCol = TAISHO_PAL.sumi) {
  ctx.save();
  const p = new Path2D();
  p.rect(x, y, w, h);
  ctx.save();
  ctx.clip(p);
  drawFn();
  ctx.restore();
  ctx.strokeStyle = borderCol;
  ctx.lineWidth = 5.0;
  ctx.stroke(p);
  ctx.lineWidth = 1.2;
  ctx.strokeRect(x + 7, y + 7, w - 14, h - 14);
  ctx.restore();
}

/**
 * 8 Script-Driven Suehiro Maruo Motion-Manga Page Layouts (both 9:16 & 16:9 safe above Caption Zone).
 * Pick the layout that matches the narrative beat — NEVER repeat the same layout in consecutive beats!
 */
export const MANGA_LAYOUTS = {
  full_bleed:       "Edge-to-edge monumental splash (macro portraits, climaxes, lone looming reveals)",
  eye_strip_top:    "Razor eye-strip on top + tall atmospheric panel below (plotting, watching, realization)",
  eye_strip_mid:    "Top action + razor reaction eye-strip slicing the middle + lower aftermath (betrayal, shock)",
  diagonal_duel:    "Sharp diagonal slash splitting two opposing forces (versus, clash, confrontation)",
  vertical_diptych: "Left/right vertical mirror split (parallel worlds, before/after, dual identity)",
  triptych_cascade: "3 slanted cascading strips (3-step timeline, rapid clues, chain of events)",
  inset_cutaway:    "Full-bleed wide world + sharp ink-bordered close-up inset box (hidden clue, hand/prop detail)",
  shattered_quad:   "4 angular fracture panels radiating from center (multiverse breaking, chaos, team reaction)",
};

/**
 * Render a script-driven Motion-Manga multi-panel layout cleanly above the Caption Zone.
 * @param {CanvasRenderingContext2D} ctx
 * @param {number} W - Stage width
 * @param {number} H - Stage height
 * @param {string} layoutId - Key from MANGA_LAYOUTS
 * @param {Array<Function>} panelFns - Draw callbacks per panel (receives { x, y, w, h, cx, cy, safeX, safeY, safeW, safeH })
 * @param {object} [opts] - { borderCol, borderW, margin, insetRect }
 */
export function drawMangaLayout(ctx, W, H, layoutId, panelFns = [], opts = {}) {
  const isP = H > W;
  const m = opts.margin ?? (isP ? 28 : 30);
  const g = opts.gutter ?? (isP ? 18 : 16);
  const top = m;
  const bot = opts.bottom ?? (isP ? Math.round(H * 0.87) : Math.round(H * 0.86));
  const left = m;
  const right = W - m;
  const uw = right - left;
  const uh = bot - top;
  const borderCol = opts.borderCol || TAISHO_PAL.sumi;
  const borderW = opts.borderW ?? 6;

  const drawPoly = (pts, fn, doubleRule = false) => {
    if (!fn) return;
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    for (const [px, py] of pts) {
      if (px < minX) minX = px; if (py < minY) minY = py;
      if (px > maxX) maxX = px; if (py > maxY) maxY = py;
    }
    const safeLeft = pts.length === 4 ? Math.max(pts[0][0], pts[3][0]) : minX;
    const safeRight = pts.length === 4 ? Math.min(pts[1][0], pts[2][0]) : maxX;
    const safeTop = pts.length === 4 ? Math.max(pts[0][1], pts[1][1]) : minY;
    const safeBot = pts.length === 4 ? Math.min(pts[2][1], pts[3][1]) : maxY;
    const p = new Path2D();
    pts.forEach(([px, py], i) => (i === 0 ? p.moveTo(px, py) : p.lineTo(px, py)));
    p.closePath();
    ctx.save();
    ctx.save();
    ctx.clip(p);
    fn({
      x: minX,
      y: minY,
      w: maxX - minX,
      h: maxY - minY,
      cx: (safeLeft + safeRight) * 0.5,
      cy: (safeTop + safeBot) * 0.5,
      safeX: safeLeft,
      safeY: safeTop,
      safeW: Math.max(40, safeRight - safeLeft),
      safeH: Math.max(40, safeBot - safeTop),
    });
    ctx.restore();
    ctx.strokeStyle = borderCol;
    ctx.lineWidth = borderW;
    ctx.stroke(p);
    if (doubleRule) {
      ctx.lineWidth = 1.2;
      ctx.strokeRect(minX + 7, minY + 7, (maxX - minX) - 14, (maxY - minY) - 14);
    }
    ctx.restore();
  };

  if (layoutId === "full_bleed") {
    if (panelFns[0]) {
      panelFns[0]({
        x: 0, y: 0, w: W, h: H,
        cx: W * 0.5, cy: (top + bot) * 0.5,
        safeX: left, safeY: top, safeW: uw, safeH: uh,
      });
    }
    return;
  }

  if (layoutId === "eye_strip_top") {
    const sh = Math.round(uh * 0.19);
    drawPoly([[left, top], [right, top], [right, top + sh], [left, top + sh]], panelFns[0], true);
    drawPoly([[left, top + sh + g], [right, top + sh + g], [right, bot], [left, bot]], panelFns[1]);
    return;
  }

  if (layoutId === "eye_strip_mid") {
    const y1 = top + Math.round(uh * 0.36);
    const sh = Math.round(uh * 0.19);
    drawPoly([[left, top], [right, top], [right, y1], [left, y1]], panelFns[0]);
    drawPoly([[left, y1 + g], [right, y1 + g], [right, y1 + g + sh], [left, y1 + g + sh]], panelFns[1], true);
    drawPoly([[left, y1 + sh + g * 2], [right, y1 + sh + g * 2], [right, bot], [left, bot]], panelFns[2]);
    return;
  }

  if (layoutId === "diagonal_duel") {
    const dy = Math.round(uh * 0.08);
    const midY = top + Math.round(uh * 0.50);
    drawPoly([[left, top], [right, top], [right, midY - dy], [left, midY + dy]], panelFns[0]);
    drawPoly([[left, midY + dy + g], [right, midY - dy + g], [right, bot], [left, bot]], panelFns[1]);
    return;
  }

  if (layoutId === "vertical_diptych") {
    const midX = left + Math.round(uw * 0.50);
    drawPoly([[left, top], [midX - g * 0.5, top], [midX - g * 0.5, bot], [left, bot]], panelFns[0]);
    drawPoly([[midX + g * 0.5, top], [right, top], [right, bot], [midX + g * 0.5, bot]], panelFns[1]);
    return;
  }

  if (layoutId === "triptych_cascade") {
    const h1 = Math.round(uh * 0.28);
    const h2 = Math.round(uh * 0.28);
    const tilt = Math.round(uh * 0.05);
    drawPoly([[left, top], [right, top], [right, top + h1 - tilt], [left, top + h1 + tilt]], panelFns[0]);
    const y2 = top + h1 + g;
    drawPoly([[left, y2 + tilt], [right, y2 - tilt], [right, y2 + h2 - tilt], [left, y2 + h2 + tilt]], panelFns[1]);
    const y3 = y2 + h2 + g;
    drawPoly([[left, y3 + tilt], [right, y3 - tilt], [right, bot], [left, bot]], panelFns[2]);
    return;
  }

  if (layoutId === "inset_cutaway") {
    if (panelFns[0]) {
      panelFns[0]({
        x: 0, y: 0, w: W, h: H,
        cx: W * 0.5, cy: (top + bot) * 0.5,
        safeX: left, safeY: top, safeW: uw, safeH: uh,
      });
    }
    const ir = opts.insetRect || {
      x: right - Math.round(uw * 0.44),
      y: top + Math.round(uh * 0.04),
      w: Math.round(uw * 0.42),
      h: Math.round(uh * 0.30),
    };
    drawPoly([[ir.x, ir.y], [ir.x + ir.w, ir.y], [ir.x + ir.w, ir.y + ir.h], [ir.x, ir.y + ir.h]], panelFns[1], true);
    return;
  }

  if (layoutId === "shattered_quad") {
    const cx = left + Math.round(uw * 0.50);
    const cy = top + Math.round(uh * 0.50);
    const s = Math.round(g * 0.65);
    drawPoly([[left, top], [cx - s + 18, top], [cx - s - 14, cy - s], [left, cy - s + 12]], panelFns[0]);
    drawPoly([[cx + s + 18, top], [right, top], [right, cy - s - 12], [cx + s - 14, cy - s]], panelFns[1]);
    drawPoly([[left, cy + s + 12], [cx - s - 14, cy + s], [cx - s + 14, bot], [left, bot]], panelFns[2]);
    drawPoly([[cx + s - 14, cy + s], [right, cy + s - 12], [right, bot], [cx + s + 14, bot]], panelFns[3]);
  }
}

/**
 * 6 Lore-Friendly 1-Point Perspective Taishō Manga Environment Themes.
 * Gives 3D-like spatial depth (converging floors, receding architecture, foreground framing)
 * while staying 100% faithful to the topic's lore and Suehiro Maruo ink/halftone craft.
 */
export const STAGE_THEMES = {
  gothic_hall:        "Pointed Gothic cathedral arches & stone flagstones (Latveria, Sanctum, Moria, dark fantasy)",
  scifi_corridor:     "Ribbed Imperial/tech bulkhead arches & deck grating (Death Star, Avengers Compound, Wakanda lab)",
  city_avenue:        "1-point perspective skyscraper canyon & wet street (Earth-616 New York, Gotham, Tokyo)",
  throne_steps:       "Ascending perspective obsidian/stone steps & monoliths (Throne Room, Asgard, Battleworld)",
  cosmic_bridge:      "Perspective energy bridge converging into a cosmic rift (Multiverse, Bifrost, Quantum Realm)",
  ruined_battlefield: "Perspective cracked ground & receding jagged ruins (Endgame ruins, Mustafar, Mordor, Titan)",
};

/**
 * Render a 1-point perspective Taishō ink & halftone background with optional shallow DoF blur.
 */
export function drawPerspectiveStage(ctx, W, H, opts = {}) {
  const {
    theme = "gothic_hall",
    horizonY = H > W ? H * 0.54 : H * 0.58,
    vpX = W * 0.5,
    skyTop = TAISHO_PAL.washiWarm,
    skyBot = TAISHO_PAL.washiDeep,
    floorCol = TAISHO_PAL.sumi,
    wallCol = TAISHO_PAL.sumiSoft,
    accentCol = TAISHO_PAL.crimson,
    lineCol = "rgba(239, 229, 208, 0.24)",
    blurPx = 3,
    stock = null,
    foregroundFrame = true,
  } = opts;

  ctx.save();
  if (blurPx > 0) ctx.filter = `blur(${blurPx}px)`;

  // 1. Sky / Backlit Backdrop + Halftone Screentone
  const gSky = ctx.createLinearGradient(0, 0, 0, horizonY);
  gSky.addColorStop(0, skyTop);
  gSky.addColorStop(1, skyBot);
  ctx.fillStyle = gSky;
  ctx.fillRect(0, 0, W, horizonY + 10);
  if (stock?.screentoneLight) {
    ctx.fillStyle = stock.screentoneLight;
    ctx.fillRect(0, 0, W, horizonY + 10);
  }

  // Backlit focal glow at vanishing point to push foreground characters forward!
  const gVp = ctx.createRadialGradient(vpX, horizonY * 0.88, 20, vpX, horizonY * 0.88, Math.max(W, H) * 0.45);
  gVp.addColorStop(0, accentCol);
  gVp.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.save();
  ctx.globalAlpha = 0.28;
  ctx.fillStyle = gVp;
  ctx.fillRect(0, 0, W, horizonY + 20);
  ctx.restore();

  // 2. 1-Point Perspective Floor Plane (Converging Flagstones / Deck / Road / Steps!)
  ctx.fillStyle = floorCol;
  ctx.fillRect(0, horizonY, W, H - horizonY);
  ctx.strokeStyle = lineCol;
  ctx.lineWidth = 1.6;
  // Perspective radial lines converging to (vpX, horizonY)
  for (let i = -6; i <= 6; i++) {
    ctx.beginPath();
    ctx.moveTo(vpX, horizonY);
    ctx.lineTo(vpX + i * (W * 0.26), H);
    ctx.stroke();
  }
  // Receding horizontal depth intervals (quadratic spacing for authentic 1-point perspective!)
  const rows = theme === "throne_steps" ? 10 : 7;
  for (let r = 1; r <= rows; r++) {
    const u = (r / rows) * (r / rows);
    const ry = horizonY + u * (H - horizonY);
    ctx.lineWidth = theme === "throne_steps" ? (2.2 + u * 3.0) : (1.0 + u * 1.4);
    ctx.beginPath();
    ctx.moveTo(0, ry);
    ctx.lineTo(W, ry);
    ctx.stroke();
  }

  // 3. Lore-Specific Receding Architecture!
  if (theme === "gothic_hall") {
    for (let d = 1; d <= 4; d++) {
      const u = d / 4;
      const halfW = W * (0.12 + u * 0.44);
      const colW = 14 + u * 38;
      const archTop = horizonY - (120 + u * (horizonY * 0.85));
      ctx.fillStyle = wallCol;
      ctx.fillRect(vpX - halfW - colW, archTop, colW, horizonY - archTop + u * 80);
      ctx.fillRect(vpX + halfW, archTop, colW, horizonY - archTop + u * 80);
      // Pointed Gothic rib arch overhead
      ctx.strokeStyle = wallCol; ctx.lineWidth = 6 + u * 12;
      ctx.beginPath();
      ctx.moveTo(vpX - halfW, archTop + 30);
      ctx.quadraticCurveTo(vpX - halfW * 0.3, archTop - 40 * u, vpX, archTop - 75 * u);
      ctx.quadraticCurveTo(vpX + halfW * 0.3, archTop - 40 * u, vpX + halfW, archTop + 30);
      ctx.stroke();
    }
  } else if (theme === "scifi_corridor") {
    for (let d = 1; d <= 4; d++) {
      const u = d / 4;
      const halfW = W * (0.14 + u * 0.42);
      const topY = horizonY - (110 + u * (horizonY * 0.80));
      const ribW = 10 + u * 28;
      ctx.strokeStyle = wallCol; ctx.lineWidth = ribW;
      ctx.beginPath();
      ctx.moveTo(vpX - halfW, horizonY + u * 60);
      ctx.lineTo(vpX - halfW * 0.82, topY);
      ctx.lineTo(vpX + halfW * 0.82, topY);
      ctx.lineTo(vpX + halfW, horizonY + u * 60);
      ctx.stroke();
      // Subtle glowing imperial/tech light strips along corridor ribs
      ctx.strokeStyle = accentCol; ctx.lineWidth = 2.0 + u * 2.0; ctx.globalAlpha = 0.55;
      ctx.beginPath();
      ctx.moveTo(vpX - halfW * 0.88, horizonY - 40 * u);
      ctx.lineTo(vpX - halfW * 0.78, topY + 24 * u);
      ctx.moveTo(vpX + halfW * 0.88, horizonY - 40 * u);
      ctx.lineTo(vpX + halfW * 0.78, topY + 24 * u);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
  } else if (theme === "city_avenue") {
    for (const sx of [-1, 1]) {
      for (let d = 1; d <= 4; d++) {
        const u = d / 4;
        const bx = vpX + sx * W * (0.10 + u * 0.38);
        const bw = 42 + u * 95;
        const bh = 140 + u * (horizonY * 0.85) + ((d * 67) % 90);
        ctx.fillStyle = wallCol;
        ctx.fillRect(sx > 0 ? bx : bx - bw, horizonY - bh, bw, bh + u * 40);
        ctx.strokeStyle = lineCol; ctx.lineWidth = 1.4;
        ctx.strokeRect(sx > 0 ? bx : bx - bw, horizonY - bh, bw, bh + u * 40);
      }
    }
  } else if (theme === "throne_steps") {
    for (const sx of [-1, 1]) {
      for (let d = 1; d <= 3; d++) {
        const u = d / 3;
        const mx = vpX + sx * W * (0.18 + u * 0.32);
        const mw = 26 + u * 42;
        const mh = 180 + u * (horizonY * 0.78);
        ctx.fillStyle = wallCol;
        ctx.fillRect(mx - mw * 0.5, horizonY - mh, mw, mh + u * 50);
        ctx.fillStyle = accentCol; ctx.globalAlpha = 0.45;
        ctx.fillRect(mx - 3, horizonY - mh * 0.8, 6, mh * 0.65);
        ctx.globalAlpha = 1;
      }
    }
  } else if (theme === "cosmic_bridge") {
    ctx.strokeStyle = accentCol; ctx.lineWidth = 4.0; ctx.globalAlpha = 0.75;
    ctx.beginPath();
    ctx.moveTo(vpX - W * 0.04, horizonY); ctx.lineTo(vpX - W * 0.42, H);
    ctx.moveTo(vpX + W * 0.04, horizonY); ctx.lineTo(vpX + W * 0.42, H);
    ctx.stroke();
    ctx.globalAlpha = 1;
  } else if (theme === "ruined_battlefield") {
    ctx.fillStyle = wallCol;
    ctx.beginPath();
    ctx.moveTo(0, horizonY + 12);
    ctx.lineTo(W * 0.14, horizonY - 190); ctx.lineTo(W * 0.24, horizonY - 110);
    ctx.lineTo(W * 0.36, horizonY - 240); ctx.lineTo(W * 0.48, horizonY - 65);
    ctx.lineTo(W * 0.68, horizonY - 210); ctx.lineTo(W * 0.84, horizonY - 135);
    ctx.lineTo(W, horizonY - 260); ctx.lineTo(W, horizonY + 12);
    ctx.closePath(); ctx.fill();
  }

  ctx.filter = "none";
  ctx.restore();

  // 4. Optional Sharp Foreground Edge Framing Pillars (Instant 2.5D Camera Depth!)
  if (foregroundFrame && (theme === "gothic_hall" || theme === "scifi_corridor" || theme === "throne_steps")) {
    const fW = Math.round(W * 0.055);
    ctx.save();
    ctx.fillStyle = TAISHO_PAL.sumi;
    ctx.fillRect(0, 0, fW, H);
    ctx.fillRect(W - fW, 0, fW, H);
    ctx.strokeStyle = lineCol; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(fW, 0); ctx.lineTo(fW, H); ctx.moveTo(W - fW, 0); ctx.lineTo(W - fW, H); ctx.stroke();
    ctx.restore();
  }
}

export const RIG_POSES = {
  power_stance: {
    torsoLean: 0.0, headTilt: 0.0,
    leftArm:  { upper: 1.92, lower: 1.55, hand: "fist" },
    rightArm: { upper: 1.22, lower: 1.58, hand: "fist" },
    leftLeg:  { upper: 1.72, lower: 1.62 },
    rightLeg: { upper: 1.42, lower: 1.52 },
  },
  casting_right: {
    torsoLean: -0.05, headTilt: -0.04,
    leftArm:  { upper: 1.98, lower: 1.62, hand: "fist" },
    rightArm: { upper: 0.55, lower: -0.68, hand: "open" },
    leftLeg:  { upper: 1.74, lower: 1.60 },
    rightLeg: { upper: 1.40, lower: 1.52 },
  },
  battle_ready: {
    torsoLean: 0.14, headTilt: -0.08,
    leftArm:  { upper: 1.15, lower: 0.35, hand: "fist" },
    rightArm: { upper: 0.72, lower: -0.35, hand: "fist" },
    leftLeg:  { upper: 1.98, lower: 1.55 },
    rightLeg: { upper: 1.22, lower: 1.68 },
  },
  kneeling_snap: {
    torsoLean: 0.12, headTilt: -0.10,
    leftArm:  { upper: 2.05, lower: 1.80, hand: "open" },
    rightArm: { upper: 0.40, lower: -1.15, hand: "open" },
    leftLeg:  { upper: 2.35, lower: 1.60 },
    rightLeg: { upper: 1.10, lower: 2.30 },
  },
  walking: {
    torsoLean: 0.08, headTilt: 0.02,
    leftArm:  { upper: 1.88, lower: 1.45, hand: "open" },
    rightArm: { upper: 1.25, lower: 0.95, hand: "open" },
    leftLeg:  { upper: 1.88, lower: 1.72 },
    rightLeg: { upper: 1.26, lower: 1.46 },
  },
  shocked_recoil: {
    torsoLean: -0.14, headTilt: -0.14,
    leftArm:  { upper: 2.10, lower: 1.45, hand: "open" },
    rightArm: { upper: 1.05, lower: 0.45, hand: "open" },
    leftLeg:  { upper: 1.76, lower: 1.66 },
    rightLeg: { upper: 1.40, lower: 1.54 },
  },
  acrobatic_leap: {
    torsoLean: 0.24, headTilt: -0.12,
    leftArm:  { upper: 2.55, lower: 2.10, hand: "open" },
    rightArm: { upper: -0.42, lower: -0.95, hand: "open" },
    leftLeg:  { upper: 2.38, lower: 1.42 },
    rightLeg: { upper: 1.05, lower: 2.15 },
  },
  arms_crossed: {
    torsoLean: -0.04, headTilt: 0.04,
    leftArm:  { upper: 1.52, lower: 0.22, hand: "fist" },
    rightArm: { upper: 1.62, lower: 2.92, hand: "fist" },
    leftLeg:  { upper: 1.68, lower: 1.60 },
    rightLeg: { upper: 1.46, lower: 1.54 },
  },
  visor_tap: {
    torsoLean: 0.06, headTilt: -0.04,
    leftArm:  { upper: 1.98, lower: 1.66, hand: "fist" },
    rightArm: { upper: 0.18, lower: -2.26, hand: "open" },
    leftLeg:  { upper: 1.78, lower: 1.58 },
    rightLeg: { upper: 1.36, lower: 1.56 },
  },
  low_crouch: {
    torsoLean: 0.28, headTilt: -0.16,
    leftArm:  { upper: 1.82, lower: 1.15, hand: "fist" },
    rightArm: { upper: 1.25, lower: 1.92, hand: "fist" },
    leftLeg:  { upper: 2.28, lower: 1.22 },
    rightLeg: { upper: 0.92, lower: 2.02 },
  },
  pointing_accuse: {
    torsoLean: 0.10, headTilt: -0.05,
    leftArm:  { upper: 2.04, lower: 1.72, hand: "fist" },
    rightArm: { upper: -0.16, lower: -0.04, hand: "open" },
    leftLeg:  { upper: 1.78, lower: 1.62 },
    rightLeg: { upper: 1.34, lower: 1.52 },
  },
  wide_claws_down: {
    torsoLean: 0.02, headTilt: 0.14,
    leftArm:  { upper: 2.24, lower: 1.96, hand: "fist" },
    rightArm: { upper: 0.90, lower: 1.18, hand: "fist" },
    leftLeg:  { upper: 1.76, lower: 1.62 },
    rightLeg: { upper: 1.38, lower: 1.52 },
  },
};

// Anatomical muscle-contour width profiles (sampled along u = 0..1 for 24-vertex limbs!)
const LIMB_PROFILES = {
  upperArm: (u) => [1.05 + Math.sin(u * PI) * 0.24, 0.95 + Math.sin(u * PI * 0.85) * 0.18],
  forearm:  (u) => [1.05 * (1 - 0.35 * u) + Math.sin(u * PI * 1.1) * 0.22, 0.92 * (1 - 0.32 * u)],
  thigh:    (u) => [1.08 * (1 - 0.28 * u) + Math.sin(u * PI) * 0.22, 0.95 * (1 - 0.22 * u) + Math.sin(u * PI) * 0.14],
  shin:     (u) => [0.95 * (1 - 0.30 * u) + Math.sin(Math.pow(u, 0.7) * PI) * 0.32, 0.88 * (1 - 0.28 * u)],
};

/**
 * Draw a high-vertex (24+ points) anatomically contoured limb with muscle curves,
 * chiaroscuro shadow half, and tapered G-pen ink contour edges!
 */
function drawAnatomicalLimb(ctx, x0, y0, x1, y1, baseW, profileKey, fillCol, strokeCol, hatch = null, wash = null, boilFrame = 0, rimCol = null) {
  const rdx = x1 - x0, rdy = y1 - y0;
  const rlen = Math.hypot(rdx, rdy) || 1;
  // Extend limb root 8px into shoulder/hip/elbow socket so raised arms NEVER show a detachment notch!
  const ux = rdx / rlen, uy = rdy / rlen;
  const sx0 = x0 - ux * 8, sy0 = y0 - uy * 8;
  const sx1 = x1 + ux * 4, sy1 = y1 + uy * 4;
  const dx = sx1 - sx0, dy = sy1 - sy0;
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len, ny = dx / len;
  const prof = LIMB_PROFILES[profileKey] || LIMB_PROFILES.upperArm;
  const steps = 10;

  const leftPts = [];
  const rightPts = [];
  for (let i = 0; i <= steps; i++) {
    const u = i / steps;
    const px = sx0 + dx * u;
    const py = sy0 + dy * u;
    const [wl, wr] = prof(u);
    // Subtle 7 fps hand-inked "line boil" wobble (±0.85px) while 30 fps motion stays silky smooth!
    const boil = (i === 0 || i === steps) ? 0 : Math.sin(i * 7.3 + boilFrame * 2.4 + baseW) * 0.85;
    const j = (i === 0 || i === steps) ? 0 : inkJitter(i, baseW) * 0.55 + boil;
    leftPts.push([px + nx * (baseW * 0.5 * wl + j), py + ny * (baseW * 0.5 * wl + j)]);
    rightPts.push([px - nx * (baseW * 0.5 * wr - j * 0.9), py - ny * (baseW * 0.5 * wr - j * 0.9)]);
  }

  const limbPath = new Path2D();
  limbPath.moveTo(leftPts[0][0], leftPts[0][1]);
  for (let i = 1; i <= steps; i++) limbPath.lineTo(leftPts[i][0], leftPts[i][1]);
  for (let i = steps; i >= 0; i--) limbPath.lineTo(rightPts[i][0], rightPts[i][1]);
  limbPath.closePath();

  // Seamless borderless socket fill at the joint root (eliminates V-notches on raised arms!)
  ctx.fillStyle = fillCol;
  ctx.beginPath(); ctx.arc(x0, y0, baseW * 0.48, 0, TAU); ctx.fill();

  // 1920s woodblock color misregistration fill (subtle 1.5px offset kills digital paint-bucket edges!)
  fillWoodblock(ctx, limbPath, fillCol, 1.5, 1.0);

  // Watercolor ink-wash pigment pooling + chiaroscuro shadow plane + hand-drawn curved contour-hatching!
  ctx.save();
  ctx.clip(limbPath);
  if (wash) {
    ctx.fillStyle = wash;
    ctx.fill(limbPath);
  }
  ctx.fillStyle = "rgba(18, 14, 16, 0.30)";
  ctx.beginPath();
  ctx.moveTo(sx0, sy0);
  ctx.lineTo(sx1, sy1);
  for (let i = steps; i >= 0; i--) ctx.lineTo(rightPts[i][0], rightPts[i][1]);
  ctx.closePath();
  ctx.fill();
  // Curved organic pen contour-hatching following muscle roundness (replaces flat tiled wallpaper!)
  drawContourHatch(ctx, sx0, sy0, sx1, sy1, 9, { len: baseW * 0.62, curve: 4.5, weight: 1.25, side: -1, seed: baseW });
  ctx.restore();

  // Optional directional colored rim-light highlight along the lit edge!
  if (rimCol) {
    drawGPenStroke(ctx, leftPts, 2.4, rimCol, true);
  }

  // Double-pass sketch + directional variable-weight G-pen ink contours!
  sketchStroke(ctx, leftPts, { weight: 2.2, color: strokeCol, taperEnds: false, boilFrame, seed: baseW });
  sketchStroke(ctx, rightPts, { weight: 3.8, color: strokeCol, taperEnds: false, boilFrame, seed: baseW + 4.1 });
}

function drawHand(ctx, x, y, ang, style, fillCol, strokeCol) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(ang);
  ctx.fillStyle = fillCol;
  ctx.strokeStyle = strokeCol;
  ctx.lineWidth = 1.6;
  const s = style || "open";
  const drawFinger = (fx, fy, fl, fa, fw = 2.4) => {
    ctx.save(); ctx.translate(fx, fy); ctx.rotate(fa);
    ctx.beginPath();
    ctx.moveTo(0, -fw); ctx.lineTo(fl * 0.62, -fw * 0.88); ctx.lineTo(fl, -fw * 0.56);
    ctx.quadraticCurveTo(fl + 3, 0, fl, fw * 0.56);
    ctx.lineTo(fl * 0.62, fw * 0.88); ctx.lineTo(0, fw);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.restore();
  };

  if (s === "fist" || s === "clenched_fist") {
    const fist = new Path2D("M-4 -10 C4 -12 16 -10 19 -4 C21 2 19 9 14 11 C4 12 -4 10 -5 4 Z");
    ctx.fill(fist); ctx.stroke(fist);
    // Wrapped thumb locking across curled knuckles
    ctx.beginPath();
    ctx.moveTo(2, -10); ctx.quadraticCurveTo(13, -11, 15, -3);
    ctx.quadraticCurveTo(10, 0, 2, -2); ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(6, -2); ctx.lineTo(6, 10);
    ctx.moveTo(12, -2); ctx.lineTo(12, 10);
    ctx.stroke();
  } else if (s === "pointing") {
    const palm = new Path2D("M-4 -9 C4 -11 13 -10 15 -4 C16 3 14 9 10 10 C3 11 -3 9 -4 4 Z");
    ctx.fill(palm); ctx.stroke(palm);
    drawFinger(12, -6.5, 20, -0.06, 2.3); // Extended index finger
    // Curled lower 3 fingers
    for (const fy of [-1, 3.5, 7.5]) {
      ctx.beginPath(); ctx.ellipse(12, fy, 4.5, 2.4, 0.1, 0, TAU); ctx.fill(); ctx.stroke();
    }
    drawFinger(4, -9, 12, -0.75, 2.3);
  } else if (s === "web_thwip") {
    const palm = new Path2D("M-4 -9 C4 -11 13 -10 15 -4 C16 3 14 9 10 10 C3 11 -3 9 -4 4 Z");
    ctx.fill(palm); ctx.stroke(palm);
    drawFinger(12, -7.2, 19, -0.22, 2.2); // Extended index
    drawFinger(12,  7.2, 16,  0.24, 2.0); // Extended pinky
    // Middle & ring curled into palm to press web-shooter trigger
    ctx.beginPath(); ctx.ellipse(11, -1.5, 5.2, 2.6, 0, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(11,  2.8, 5.0, 2.5, 0, 0, TAU); ctx.fill(); ctx.stroke();
    drawFinger(4, -9, 14, -0.95, 2.3); // Thumb splayed out
  } else if (s === "temple_tap") {
    const palm = new Path2D("M-4 -9 C4 -11 13 -10 15 -4 C16 3 14 9 10 10 C3 11 -3 9 -4 4 Z");
    ctx.fill(palm); ctx.stroke(palm);
    // Index + middle pressed together (Cyclops visor tap / Prof X telepathy)
    drawFinger(12, -5.8, 20, -0.04, 2.2);
    drawFinger(12, -1.4, 21,  0.00, 2.2);
    for (const fy of [3.8, 7.8]) {
      ctx.beginPath(); ctx.ellipse(11, fy, 4.6, 2.3, 0.12, 0, TAU); ctx.fill(); ctx.stroke();
    }
    drawFinger(4, -8.5, 11, -0.65, 2.2);
  } else {
    const palm = new Path2D("M-4 -9 C4 -11 12 -10 15 -5 C16 2 15 8 11 10 C3 11 -3 9 -4 4 Z");
    ctx.fill(palm); ctx.stroke(palm);
    for (const [fy, fl, fa] of [[-7.5, 16, -0.22], [-2.5, 19, -0.06], [2.5, 18, 0.08], [7.5, 14, 0.24]]) {
      drawFinger(12, fy, fl, fa, 2.4);
    }
    drawFinger(5, -9, 14, -0.85, 2.4);
  }
  ctx.restore();
}

function drawFacialFeatures(ctx, expression, opts) {
  const sumi = opts.ink || TAISHO_PAL.sumi;
  const ivory = TAISHO_PAL.ivory;
  const eyeCol = opts.eyeCol || "#3A2618";
  const blink = opts.blink ?? 1.0;
  const turn = opts.turn ?? 0.15; // Subtle natural 3/4 head turn (breaks rigid bilateral symmetry!)
  const fx = turn * 18; // Feature horizontal shift for 3/4 perspective

  // Tapered G-pen Eyebrows!
  for (const sx of [-1, 1]) {
    const farScale = (sx * turn < 0) ? (1 - Math.abs(turn) * 0.22) : 1.0;
    let pts;
    if (expression === "angry" || expression === "grimace") {
      pts = sampleQuad(fx + sx * 25 * farScale, -16, fx + sx * 15 * farScale, -13, fx + sx * 5 * farScale, -8, 8);
    } else if (expression === "shocked") {
      pts = sampleQuad(fx + sx * 24 * farScale, -17, fx + sx * 15 * farScale, -25, fx + sx * 5 * farScale, -16, 8);
    } else if (expression === "grief") {
      pts = sampleQuad(fx + sx * 25 * farScale, -9, fx + sx * 15 * farScale, -14, fx + sx * 5 * farScale, -17, 8);
    } else {
      pts = sampleQuad(fx + sx * 24 * farScale, -13, fx + sx * 14 * farScale, -17, fx + sx * 5 * farScale, -12, 8);
    }
    drawGPenStroke(ctx, pts, 3.6, opts.hair || sumi, true);
  }

  // Almond Eyes with Sclera Shadow, Tapered Upper Lash Ribbons & Under-Eye Lines (SEPARATE beginPath per eye!)
  for (const sx of [-1, 1]) {
    const farScale = (sx * turn < 0) ? (1 - Math.abs(turn) * 0.22) : 1.0;
    const ex = fx + sx * 14 * farScale, ey = -5;
    const rx = 8.0 * farScale;
    const ry = (expression === "shocked" ? 6.4 : 4.4) * blink;
    ctx.fillStyle = ivory;
    ctx.beginPath();
    ctx.moveTo(ex - rx, ey + 0.5);
    ctx.quadraticCurveTo(ex, ey - ry * 1.45, ex + rx, ey - 0.5);
    ctx.quadraticCurveTo(ex, ey + ry * 1.35, ex - rx, ey + 0.5);
    ctx.closePath();
    ctx.fill();
    // Clip iris + sclera upper-lid shadow cleanly inside the eye!
    ctx.save();
    ctx.clip();
    ctx.fillStyle = "rgba(18, 14, 16, 0.16)";
    ctx.fillRect(ex - rx - 2, ey - ry * 1.5, rx * 2 + 4, ry * 0.72);
    if (blink > 0.35) {
      const ix = ex + (opts.lookX || 0) * 2.2;
      const iy = ey + (opts.lookY || 0) * 1.5;
      ctx.fillStyle = eyeCol;
      ctx.beginPath(); ctx.arc(ix, iy, 3.4, 0, TAU); ctx.fill();
      ctx.strokeStyle = sumi; ctx.lineWidth = 0.9; ctx.stroke();
      ctx.fillStyle = sumi;
      ctx.beginPath(); ctx.arc(ix, iy, 1.7, 0, TAU); ctx.fill();
      ctx.fillStyle = ivory;
      ctx.beginPath(); ctx.arc(ix + 1.4, iy - 1.4, 1.1, 0, TAU); ctx.fill();
    }
    ctx.restore();
    ctx.strokeStyle = sumi; ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(ex - rx, ey + 0.5);
    ctx.quadraticCurveTo(ex, ey - ry * 1.45, ex + rx, ey - 0.5);
    ctx.quadraticCurveTo(ex, ey + ry * 1.35, ex - rx, ey + 0.5);
    ctx.closePath(); ctx.stroke();
    // Heavy Maruo tapered upper eyelash ribbon + subtle under-eye tear trough
    drawGPenStroke(ctx, sampleQuad(ex - rx - 1, ey + 0.5, ex, ey - ry * 1.55, ex + rx + 1, ey - 0.5, 8), 3.0, sumi, true);
    ctx.strokeStyle = "rgba(18, 14, 16, 0.28)"; ctx.lineWidth = 0.85;
    ctx.beginPath(); ctx.moveTo(ex - rx * 0.7, ey + ry + 3.0); ctx.quadraticCurveTo(ex, ey + ry + 4.8, ex + rx * 0.7, ey + ry + 2.8); ctx.stroke();
  }

  // Intense brow-furrow tension lines for angry / grief / grimace expressions!
  if (expression === "angry" || expression === "grief" || expression === "grimace") {
    ctx.strokeStyle = "rgba(18, 14, 16, 0.52)"; ctx.lineWidth = 1.1;
    ctx.beginPath(); ctx.moveTo(-3.5, -16); ctx.lineTo(-2.5, -9); ctx.moveTo(3.5, -16); ctx.lineTo(2.5, -9); ctx.stroke();
  }

  // Chiseled nose bridge + cast shadow + sculpted cheekbone hollow shadow plane
  ctx.fillStyle = "rgba(18, 14, 16, 0.22)";
  ctx.beginPath(); ctx.moveTo(fx - 1, -6); ctx.lineTo(fx - 6, 8.5); ctx.lineTo(fx + 1, 10.5); ctx.closePath(); ctx.fill();
  drawGPenStroke(ctx, [[fx, -7], [fx - 2, 6], [fx + 1, 9.5], [fx + 5, 7.5]], 2.1, sumi, true);
  // Subtle under-cheekbone hollow shadow plane for graphic-novel 3D facial structure
  ctx.fillStyle = "rgba(18, 14, 16, 0.12)";
  ctx.beginPath();
  ctx.moveTo(-29, 2); ctx.quadraticCurveTo(-18, 6, -15, 16); ctx.quadraticCurveTo(-22, 22, -27, 14); ctx.closePath(); ctx.fill();

  // Subtle double-eyelid creases & cheekbone G-pen contour hatch strokes
  ctx.strokeStyle = "rgba(18, 14, 16, 0.34)";
  ctx.lineWidth = 0.9;
  for (const sx of [-1, 1]) {
    ctx.beginPath(); ctx.moveTo(sx * 7, -10.5); ctx.quadraticCurveTo(sx * 14, -13, sx * 21, -10); ctx.stroke();
  }
  for (let i = 0; i < 5; i++) {
    ctx.beginPath(); ctx.moveTo(-30, 1 + i * 3.4); ctx.lineTo(-20, 4 + i * 3.0); ctx.stroke();
  }

  if (opts.scar) {
    drawGPenStroke(ctx, [[13, 0], [20, 5.5], [27, 12]], 2.2, TAISHO_PAL.vermilion, true);
  }

  if (opts.beard === "goatee") {
    // Sculpted Stark/Strange goatee: thin arched mustache ABOVE lips + pointed chin beard BELOW (never covers mouth!)
    ctx.fillStyle = opts.beardCol || opts.hair || sumi;
    // Upper mustache
    ctx.beginPath();
    ctx.moveTo(fx - 13, 16.5);
    ctx.quadraticCurveTo(fx, 11.5, fx + 13, 16.5);
    ctx.lineTo(fx + 10.5, 17.8);
    ctx.quadraticCurveTo(fx, 14.5, fx - 10.5, 17.8);
    ctx.closePath(); ctx.fill();
    // Pointed chin goatee + slim soul patch framing (not blocking) the mouth
    ctx.beginPath();
    ctx.moveTo(fx - 10, 24.5);
    ctx.quadraticCurveTo(fx, 26.5, fx + 10, 24.5);
    ctx.lineTo(fx + 8, 32.5);
    ctx.quadraticCurveTo(fx, 37.5, fx - 8, 32.5);
    ctx.closePath(); ctx.fill();
    ctx.fillRect(fx - 2.2, 22.8, 4.4, 3.6);
  } else if (opts.beard === "sideburns") {
    // Iconic thick Wolverine mutton-chop sideburns leaving chin & mouth cleanly visible!
    ctx.fillStyle = opts.beardCol || opts.hair || sumi;
    for (const sx of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(sx * 32, -12); ctx.lineTo(sx * 22, -4);
      ctx.lineTo(sx * 19, 18); ctx.lineTo(sx * 27, 26);
      ctx.lineTo(sx * 33, 10); ctx.closePath(); ctx.fill();
    }
  } else if (opts.beard === "full") {
    ctx.fillStyle = opts.beardCol || opts.hair || sumi;
    ctx.beginPath();
    ctx.moveTo(-27, 9); ctx.quadraticCurveTo(0, 16, 27, 9);
    ctx.bezierCurveTo(25, 34, 13, 47, 0, 51);
    ctx.bezierCurveTo(-13, 47, -25, 34, -27, 9);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = sumi; ctx.lineWidth = 1.6; ctx.stroke();
    // Fine beard hair ink strokes
    ctx.strokeStyle = "rgba(18, 14, 16, 0.32)"; ctx.lineWidth = 1.0;
    for (let bx = -16; bx <= 16; bx += 8) {
      ctx.beginPath(); ctx.moveTo(bx, 18); ctx.quadraticCurveTo(bx * 0.8, 34, bx * 0.3, 47); ctx.stroke();
    }
  }

  // Expression-driven mouth + subtle lower-lip shadow
  const mouthCol = sumi;
  if (expression === "shocked") {
    ctx.fillStyle = sumi;
    ctx.beginPath(); ctx.ellipse(fx, 20, 6.5, 7.5, 0, 0, TAU); ctx.fill();
  } else if (expression === "shouting") {
    ctx.fillStyle = sumi;
    ctx.beginPath();
    ctx.moveTo(fx - 11, 16); ctx.quadraticCurveTo(fx, 13, fx + 11, 16);
    ctx.quadraticCurveTo(fx + 12, 26, fx, 27); ctx.quadraticCurveTo(fx - 12, 26, fx - 11, 16);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = ivory;
    ctx.fillRect(fx - 8, 16, 16, 3.2);
    ctx.fillRect(fx - 7, 23, 14, 2.6);
  } else if (expression === "smirk") {
    drawGPenStroke(ctx, sampleQuad(fx - 10, 19, fx + 2, 24, fx + 13, 16, 8), 2.4, mouthCol, true);
  } else if (expression === "grimace" || expression === "gritted_teeth") {
    ctx.fillStyle = ivory;
    ctx.fillRect(fx - 10, 16, 20, 6.5);
    ctx.strokeStyle = sumi; ctx.lineWidth = 1.4; ctx.strokeRect(fx - 10, 16, 20, 6.5);
    ctx.beginPath();
    ctx.moveTo(fx - 10, 19.2); ctx.lineTo(fx + 10, 19.2);
    for (const tx of [-5, 0, 5]) { ctx.moveTo(fx + tx, 16); ctx.lineTo(fx + tx, 22.5); }
    ctx.stroke();
  } else if (expression === "angry" || expression === "grief") {
    drawGPenStroke(ctx, sampleQuad(fx - 10, 21, fx, 16.5, fx + 10, 21, 8), 2.2, mouthCol, true);
  } else {
    drawGPenStroke(ctx, [[fx - 9, 19], [fx, 19.5], [fx + 9, 19]], 2.2, mouthCol, true);
  }
  if (!opts.beard && expression !== "shocked" && expression !== "shouting") {
    drawGPenStroke(ctx, [[fx - 5, 24], [fx, 25.2], [fx + 5, 24]], 1.4, "rgba(18, 14, 16, 0.38)", true);
  }
}

/**
 * Draw a high-vertex full-body articulated humanoid character anchored at feet level (x, y = ground).
 * Returns world-space joint coordinates { head, leftHand, rightHand, chest } for attaching weapons/props.
 */
export function drawHumanoidRig(ctx, opts = {}) {
  const {
    x = 0,
    y = 0,
    scale = 1.0,
    facing = 1,
    pose = "power_stance",
    celT = 0,
    expression = "stoic",
    skin = TAISHO_PAL.ivory,
    hair = "#2A1E17",
    hairStyle = "swept", // "swept" | "winged"
    beard = null,
    beardCol = null,
    tunic = "#2A303E",
    tunicSplit = true,
    armor = null,
    cloak = null,
    cloakClasp = TAISHO_PAL.gold,
    belt = TAISHO_PAL.sumi,
    buckle = TAISHO_PAL.gold,
    showBelt = true,
    showShadow = true,
    torsoOverlayFn = null,
    trousers = "#1E1B1E",
    boots = TAISHO_PAL.sumi,
    gloves = null,
    ink = TAISHO_PAL.sumi,
    outline = TAISHO_PAL.washi,
    hatch = null,
    wash = null,
    turn = 0.16, // Subtle natural 3/4 anatomical turn (eliminates stiff bilateral mirror symmetry!)
    build = "athletic", // "lean" | "stocky" | "athletic" | "tall_regal"
    faceShape = "athletic", // "athletic" | "square_rugged" | "sharp_angular" | "lean_youth" | "elder_broad"
    ageLines = false,
    rimCol = null, // Directional colored comic rim-light edge (e.g., "rgba(224,59,47,0.78)")
    inkShadow = 0.32, // Mignola/Maruo directional core-shadow opacity on left half
    scar = false,
    hood = false,
    customHeadFn = null,
    lookX = 0,
    lookY = 0,
  } = opts;

  const BUILD_SPEC = {
    lean:       { shW: 0.86, limbW: 0.84, torsoH: 0.96, torsoW: 0.88 },
    stocky:     { shW: 1.18, limbW: 1.22, torsoH: 0.92, torsoW: 1.16 },
    athletic:   { shW: 1.00, limbW: 1.00, torsoH: 1.00, torsoW: 1.00 },
    tall_regal: { shW: 1.12, limbW: 1.04, torsoH: 1.08, torsoW: 1.08 },
  }[build] || { shW: 1.00, limbW: 1.00, torsoH: 1.00, torsoW: 1.00 };

  const boilFrame = Math.floor(celT * 7); // 7 fps subtle hand-inked line boil over silky 30 fps motion!

  const basePose = typeof pose === "string" ? (RIG_POSES[pose] || RIG_POSES.power_stance) : pose;

  // Silky 30fps Living Idle (smooth breathing, subtle head/forearm follow-through — never frozen!)
  const breath = Math.sin(celT * 2.5);
  const armSway = Math.sin(celT * 2.1 + 0.6) * 0.045;
  const walkBobY = breath * (pose === "walking" ? -5.0 : -3.2);
  let walkOverrides = null;
  if (pose === "walking") {
    walkOverrides = {
      torsoLean: 0.05 + breath * 0.018,
      headTilt: -0.02 + Math.sin(celT * 1.9) * 0.025,
      leftLeg:  { upper: 1.70, lower: 1.60 },
      rightLeg: { upper: 1.44, lower: 1.54 },
      leftArm:  { upper: 1.88, lower: 1.52, hand: "fist" },
      rightArm: { upper: 1.26, lower: 1.48, hand: "open" },
    };
  }

  const baseLeftArm  = { ...basePose.leftArm,  ...(walkOverrides?.leftArm  || {}), ...(opts.leftArm  || {}) };
  const baseRightArm = { ...basePose.rightArm, ...(walkOverrides?.rightArm || {}), ...(opts.rightArm || {}) };
  const p = {
    torsoLean: (opts.torsoLean ?? walkOverrides?.torsoLean ?? basePose.torsoLean ?? 0) + breath * 0.012,
    headTilt:  (opts.headTilt  ?? walkOverrides?.headTilt  ?? basePose.headTilt  ?? 0) + Math.sin(celT * 1.7) * 0.022,
    leftArm:   { ...baseLeftArm,  lower: baseLeftArm.lower  + armSway },
    rightArm:  { ...baseRightArm, lower: baseRightArm.lower - armSway },
    leftLeg:   { ...basePose.leftLeg,  ...(walkOverrides?.leftLeg  || {}), ...(opts.leftLeg  || {}) },
    rightLeg:  { ...basePose.rightLeg, ...(walkOverrides?.rightLeg || {}), ...(opts.rightLeg || {}) },
  };

  const wind = opts.dynamics ? 42*sway(celT, 1, opts.dynamics) : Math.sin(celT * 2.8) * 12 + Math.cos(celT * 1.7) * 4;
  const blink = Math.abs((celT % 4.0) - 2.0) < 0.09 ? 0.14 : 1.0;

  const weight = clamp(opts.weight ?? 0,-1,1);
  const hipX = weight*15;
  const hipY = (opts.targets?.leftFoot || opts.targets?.rightFoot ? -178 : -182) + walkBobY + 7*Math.abs(weight);
  p.torsoLean += weight*0.055;
  p.headTilt -= weight*0.04;
  const thighLen = 84, shinLen = 86;
  const torsoLen = Math.round(136 * BUILD_SPEC.torsoH);
  const upperArmLen = 68, foreArmLen = 64;

  const shCenterX = hipX + Math.sin(p.torsoLean) * torsoLen;
  const shCenterY = hipY - Math.cos(p.torsoLean) * torsoLen;
  // Asymmetric 3/4 shoulder perspective scaled by character body build!
  const lShX = shCenterX - (42 * BUILD_SPEC.shW - turn * 14), lShY = shCenterY + 6;
  const rShX = shCenterX + (42 * BUILD_SPEC.shW + turn * 10), rShY = shCenterY + 6;

  // Targets are in the same world coordinates as the returned anchors.
  const lHipX = hipX-22, rHipX = hipX+22;
  if (opts.targets && scale && facing) {
    const aim = (target, joint, ox, oy, a, b, sign) => {
      if (!target) return;
      const dx = (target.x-x)/(scale*facing)-ox;
      const dy = (target.y-y)/scale-oy;
      Object.assign(joint, solveLimb(dx, dy, a, b, target.bend ?? sign));
    };
    aim(opts.targets.leftHand, p.leftArm, lShX, lShY, upperArmLen, foreArmLen, -1);
    aim(opts.targets.rightHand, p.rightArm, rShX, rShY, upperArmLen, foreArmLen, 1);
    // Target the sole, 14 units below the ankle where the shin ends.
    aim(opts.targets.leftFoot, p.leftLeg, lHipX, hipY+14, thighLen, shinLen, 1);
    aim(opts.targets.rightFoot, p.rightLeg, rHipX, hipY+14, thighLen, shinLen, -1);
  }

  const lElbX = lShX + Math.cos(p.leftArm.upper) * upperArmLen;
  const lElbY = lShY + Math.sin(p.leftArm.upper) * upperArmLen;
  const lHndX = lElbX + Math.cos(p.leftArm.lower) * foreArmLen;
  const lHndY = lElbY + Math.sin(p.leftArm.lower) * foreArmLen;

  const rElbX = rShX + Math.cos(p.rightArm.upper) * upperArmLen;
  const rElbY = rShY + Math.sin(p.rightArm.upper) * upperArmLen;
  const rHndX = rElbX + Math.cos(p.rightArm.lower) * foreArmLen;
  const rHndY = rElbY + Math.sin(p.rightArm.lower) * foreArmLen;

  const lKnX = lHipX + Math.cos(p.leftLeg.upper) * thighLen;
  const lKnY = hipY + Math.sin(p.leftLeg.upper) * thighLen;
  const lFtX = lKnX + Math.cos(p.leftLeg.lower) * shinLen;
  const lFtY = Math.min(0, lKnY + Math.sin(p.leftLeg.lower) * shinLen + (opts.targets?.leftFoot ? 14 : 0));

  const rKnX = rHipX + Math.cos(p.rightLeg.upper) * thighLen;
  const rKnY = hipY + Math.sin(p.rightLeg.upper) * thighLen;
  const rFtX = rKnX + Math.cos(p.rightLeg.lower) * shinLen;
  const rFtY = Math.min(0, rKnY + Math.sin(p.rightLeg.lower) * shinLen + (opts.targets?.rightFoot ? 14 : 0));

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale * facing, scale);

  // 0. SOFT ANCHORED GROUND CONTACT SHADOW UNDER BOOTS
  if (showShadow) {
    ctx.fillStyle = "rgba(18, 14, 16, 0.34)";
    ctx.beginPath();
    ctx.ellipse(0, 2, 78 + breath * -3, 12, 0, 0, TAU);
    ctx.fill();
  }

  // 1. HIGH-VERTEX BILLOWING CLOAK WITH ORGANIC WAVE HEM & TAPERED G-PEN DRAPERY FOLDS!
  if (cloak) {
    const capePath = new Path2D();
    capePath.moveTo(lShX - 18, lShY - 12);
    capePath.bezierCurveTo(lShX - 78 + wind * 0.5, hipY - 40, -138 + wind, -65, -152 + wind, -14);
    // Wavy 12-segment organic cloth hem along the bottom!
    const hemSteps = 12;
    for (let i = 1; i <= hemSteps; i++) {
      const u = i / hemSteps;
      const hx = (-152 + wind) + u * (304 - wind * 0.4);
      const ripple = opts.dynamics ? 8*sway(celT, 1-u*0.35, opts.dynamics, u*9) * Math.sin(PI*u) : 0;
      const hy = -14 + Math.sin(u * PI * 4 + celT * 2.5) * 5.5 - Math.abs(ripple);
      capePath.lineTo(hx, hy);
    }
    capePath.bezierCurveTo(138 + wind * 0.5, -65, rShX + 78 + wind * 0.3, hipY - 40, rShX + 18, rShY - 12);
    capePath.closePath();
    ctx.fillStyle = cloak;
    ctx.fill(capePath);
    if (hatch) {
      ctx.save(); ctx.clip(capePath);
      ctx.fillStyle = hatch; ctx.fillRect(-200, -400, 200, 420);
      ctx.restore();
    }
    ctx.strokeStyle = outline; ctx.lineWidth = 2.0; ctx.stroke(capePath);
    // Tapered G-pen cloak drapery folds
    drawGPenStroke(ctx, sampleQuad(lShX - 12, lShY, -82 + wind * 0.4, hipY, -104 + wind * 0.7, -18, 10), 3.4, ink, true);
    drawGPenStroke(ctx, sampleQuad(lShX + 2, lShY + 20, -48 + wind * 0.3, hipY + 10, -64 + wind * 0.5, -16, 10), 2.4, ink, true);
    drawGPenStroke(ctx, sampleQuad(rShX + 12, rShY, 82 + wind * 0.3, hipY, 104 + wind * 0.5, -18, 10), 3.4, ink, true);
  }

  // 2. ANATOMICAL SPLINE-SUBDIVIDED LEGS, CONTINUOUS CLOTH KNEE CREASES & SCULPTED BOOTS (ZERO JOINT OVALS!)
  for (const [hx, kx, ky, fx, fy, sx] of [
    [lHipX, lKnX, lKnY, lFtX, lFtY, -1],
    [rHipX, rKnX, rKnY, rFtX, rFtY,  1],
  ]) {
    drawAnatomicalLimb(ctx, hx, hipY, kx, ky, 34 * BUILD_SPEC.limbW, "thigh", trousers, ink, hatch, wash, boilFrame, rimCol);
    drawAnatomicalLimb(ctx, kx, ky, fx, fy - 14, 25 * BUILD_SPEC.limbW, "shin", armor || trousers, ink, hatch, wash, boilFrame, rimCol);
    // Hand-inked V-shaped trouser/suit fabric tension creases at the knee (replaces puppet oval!)
    drawGPenStroke(ctx, [[kx - 11, ky - 4], [kx, ky + 3], [kx + 10, ky - 3]], 2.0, "rgba(18, 14, 16, 0.48)", true);
    drawGPenStroke(ctx, [[kx - 8, ky + 6], [kx + 2, ky + 9], [kx + 9, ky + 5]], 1.5, "rgba(18, 14, 16, 0.34)", true);
    // Sculpted anatomical boot with toe curve, heel & overlapping leather cuff collar
    ctx.fillStyle = boots;
    ctx.beginPath();
    ctx.moveTo(fx - 13, fy - 24);
    ctx.lineTo(fx + 14, fy - 24);
    ctx.quadraticCurveTo(fx + (sx > 0 ? 22 : 14), fy - 10, fx + (sx > 0 ? 30 : 16), fy);
    ctx.lineTo(fx - (sx < 0 ? 30 : 16), fy);
    ctx.quadraticCurveTo(fx - (sx < 0 ? 22 : 14), fy - 10, fx - 13, fy - 24);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = outline; ctx.lineWidth = 1.6; ctx.stroke();
    // Flared boot cuff collar overlapping the shin seamlessly
    ctx.fillStyle = boots;
    ctx.beginPath();
    ctx.moveTo(fx - 16, fy - 30); ctx.quadraticCurveTo(fx, fy - 26, fx + 17, fy - 30);
    ctx.lineTo(fx + 14, fy - 21); ctx.quadraticCurveTo(fx, fy - 18, fx - 13, fy - 21);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = ink; ctx.lineWidth = 1.6; ctx.stroke();
  }

  // 3. HIGH-VERTEX SCULPTED TORSO (TRAPEZIUS, CHEST CURVE, TAPERED WAIST & SPLIT TABARDS)
  ctx.save();
  ctx.translate(hipX, hipY);
  ctx.rotate(p.torsoLean);
  ctx.scale(BUILD_SPEC.torsoW, BUILD_SPEC.torsoH);
  const torsoPath = new Path2D(
    "M-20 -144 C-34 -142 -48 -134 -50 -122 C-52 -96 -46 -62 -38 -24 " +
    "L-36 8 Q0 14 36 8 L38 -24 C46 -62 52 -96 50 -122 C48 -134 34 -142 20 -144 Q0 -148 -20 -144 Z"
  );
  // Woodblock color misregistration fill + watercolor wash + organic curved rib/chest contour-hatching!
  fillWoodblock(ctx, torsoPath, armor || tunic, 1.7, 1.1);
  if (opts.materials) drawInkMaterial(ctx,torsoPath,{x:-52,y:-148,w:104,h:162},armor?'steel':'cloth',{
    angle:opts.light?.angle,detail:opts.detail,...opts.materials,
  });
  ctx.save(); ctx.clip(torsoPath);
  if (wash) {
    ctx.fillStyle = wash; ctx.fillRect(-56, -152, 112, 170);
  }
  if (torsoOverlayFn) {
    torsoOverlayFn(ctx);
  }
  ctx.fillStyle = `rgba(18, 14, 16, ${inkShadow})`;
  ctx.fillRect(-56, -152, 54, 170);
  // Hand-inked curved contour-hatching down the shadowed left chest & flank (no flat tiled grid!)
  drawContourHatch(ctx, -46, -132, -34, 4, 13, { len: 38, curve: 6.5, weight: 1.35, side: -1, seed: 11.4 });
  drawDryBrushFlecks(ctx, -22, -74, 34, 7, "rgba(18, 14, 16, 0.28)", 3.2);
  ctx.restore();
  // Crisp colored comic rim-light along the lit right edge of the torso!
  if (rimCol) {
    drawGPenStroke(ctx, [[22, -143], [46, -124], [47, -76], [38, -24], [35, 6]], 3.2, rimCol, true);
  }
  ctx.strokeStyle = ink; ctx.lineWidth = 1.8; ctx.stroke(torsoPath);
  // Double-pass sketch + heavy G-pen ink contour on the shadowed left flank of the torso!
  sketchStroke(ctx, [[-48, -122], [-47, -74], [-38, -24], [-36, 8]], { weight: 4.0, color: ink, taperEnds: false, boilFrame, seed: 7.7 });

  // Tapered G-pen pectoral / tunic lapel / waist tension wrinkles & armor specular sheen!
  drawGPenStroke(ctx, sampleQuad(-22, -138, -4, -76, 14, -14, 10), 2.4, "rgba(239, 229, 208, 0.34)", true);
  drawGPenStroke(ctx, sampleQuad(-36, -86, 0, -76, 36, -86, 10), 2.0, "rgba(18, 14, 16, 0.35)", true);
  // Radiating cloth tension wrinkles above waist belt
  drawGPenStroke(ctx, sampleQuad(-34, -22, -18, -32, -8, -46, 6), 1.6, "rgba(18, 14, 16, 0.38)", true);
  drawGPenStroke(ctx, sampleQuad(34, -22, 18, -32, 8, -46, 6), 1.6, "rgba(18, 14, 16, 0.38)", true);
  // Metallic armor specular highlight & rivets if armored
  if (armor) {
    drawGPenStroke(ctx, sampleQuad(26, -124, 34, -78, 22, -32, 8), 2.8, "rgba(250, 244, 230, 0.36)", true);
    ctx.fillStyle = ink;
    for (const [rx, ry] of [[-38, -118], [38, -118], [-32, -24], [32, -24]]) {
      ctx.beginPath(); ctx.arc(rx, ry, 2.2, 0, TAU); ctx.fill();
    }
  } else {
    // Collarbone G-pen hints on unarmored tunics
    drawGPenStroke(ctx, [[-26, -134], [-10, -128], [-2, -130]], 1.4, "rgba(18, 14, 16, 0.32)", true);
    drawGPenStroke(ctx, [[26, -134], [10, -128], [2, -130]], 1.4, "rgba(18, 14, 16, 0.32)", true);
  }

  if (tunicSplit) {
    ctx.fillStyle = tunic;
    ctx.strokeStyle = ink; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.moveTo(-38, 4); ctx.lineTo(-8, 4); ctx.quadraticCurveTo(-10, 34, -15, 62); ctx.lineTo(-52, 60); ctx.quadraticCurveTo(-46, 32, -38, 4); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(38, 4); ctx.lineTo(8, 4); ctx.quadraticCurveTo(10, 34, 15, 62); ctx.lineTo(52, 60); ctx.quadraticCurveTo(46, 32, 38, 4); ctx.closePath(); ctx.fill(); ctx.stroke();
  }

  if (showBelt) {
    ctx.fillStyle = belt;
    ctx.fillRect(-39, -10, 78, 15);
    ctx.strokeStyle = ink; ctx.lineWidth = 1.6; ctx.strokeRect(-39, -10, 78, 15);
    ctx.fillStyle = buckle;
    ctx.fillRect(-10, -12, 20, 19);
    ctx.strokeRect(-10, -12, 20, 19);
  }

  if (cloak) {
    ctx.fillStyle = cloakClasp;
    ctx.beginPath(); ctx.arc(-34, -124, 11, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(34, -124, 11, 0, TAU); ctx.fill(); ctx.stroke();
  }
  ctx.restore();

  // 4. ANATOMICAL SPLINE-SUBDIVIDED ARMS (CONTINUOUS FLOWING CLOTH CREASES — ZERO JOINT OVALS!)
  const sleeveCol = armor || tunic;
  const handCol = gloves || skin;
  for (const [sx, sy, ex, ey, hx, hy, armSpec, side] of [
    [lShX, lShY, lElbX, lElbY, lHndX, lHndY, p.leftArm, -1],
    [rShX, rShY, rElbX, rElbY, rHndX, rHndY, p.rightArm, 1],
  ]) {
    drawAnatomicalLimb(ctx, sx, sy, ex, ey, 24 * BUILD_SPEC.limbW, "upperArm", sleeveCol, ink, hatch, wash, boilFrame, rimCol);
    drawAnatomicalLimb(ctx, ex, ey, hx, hy, 20 * BUILD_SPEC.limbW, "forearm", gloves || sleeveCol, ink, hatch, wash, boilFrame, rimCol);
    // Hand-inked curved cloth creases at the elbow bend (no pasted-on circle cap!)
    drawGPenStroke(ctx, [[ex - 9, ey - 4], [ex, ey + 2], [ex + 9, ey - 3]], 1.9, "rgba(18, 14, 16, 0.45)", true);
    drawGPenStroke(ctx, [[ex - 6, ey + 5], [ex + 1, ey + 7], [ex + 7, ey + 4]], 1.3, "rgba(18, 14, 16, 0.30)", true);
    // Flared sculpted gauntlet cuff when gloves differ from sleeve color (eliminates abrupt seam!)
    if (gloves && gloves !== sleeveCol) {
      const fAng = Math.atan2(hy - ey, hx - ex);
      ctx.save();
      ctx.translate(ex + Math.cos(fAng) * 6, ey + Math.sin(fAng) * 6);
      ctx.rotate(fAng);
      ctx.fillStyle = gloves;
      ctx.beginPath();
      ctx.moveTo(-6, -13); ctx.quadraticCurveTo(2, -14, 10, -10.5);
      ctx.lineTo(10, 10.5); ctx.quadraticCurveTo(2, 14, -6, 13);
      ctx.quadraticCurveTo(-2, 0, -6, -13);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = ink; ctx.lineWidth = 1.8; ctx.stroke();
      ctx.restore();
    }
    if (armor) {
      // Sculpted angular manga shoulder pauldron wrapping organically into the trapezius (no flat oval!)
      const pdr = new Path2D();
      pdr.moveTo(sx - side * 14, sy - 16);
      pdr.bezierCurveTo(sx + side * 4, sy - 22, sx + side * 24, sy - 14, sx + side * 26, sy + 6);
      pdr.quadraticCurveTo(sx + side * 6, sy + 12, sx - side * 16, sy + 6);
      pdr.closePath();
      ctx.fillStyle = armor; ctx.fill(pdr);
      ctx.save(); ctx.clip(pdr);
      if (wash) { ctx.fillStyle = wash; ctx.fill(pdr); }
      if (hatch && side < 0) { ctx.fillStyle = hatch; ctx.fill(pdr); }
      ctx.restore();
      ctx.strokeStyle = ink; ctx.lineWidth = 2.0; ctx.stroke(pdr);
      drawGPenStroke(ctx, sampleQuad(sx - side * 8, sy - 12, sx + side * 8, sy - 14, sx + side * 18, sy - 2, 6), 2.0, "rgba(250, 244, 230, 0.38)", true);
    }
    const grip = opts.grips?.[side < 0 ? 'left' : 'right'];
    if (grip != null) drawJointedHand(ctx,hx,hy,armSpec.lower,side,grip,handCol,ink);
    else drawHand(ctx, hx, hy, armSpec.lower, armSpec.hand || "open", handCol, ink);
  }

  // 5. NECK, EARS & SCULPTED HIGH-VERTEX HEAD WITH COMPLETE FACIAL FEATURES
  const headX = shCenterX + Math.sin(p.torsoLean) * 28;
  const headY = shCenterY - 46;
  ctx.save();
  ctx.translate(headX, headY);
  ctx.rotate(p.headTilt);

  if (hood && cloak) {
    ctx.fillStyle = cloak;
    ctx.beginPath();
    ctx.moveTo(-48, 42); ctx.bezierCurveTo(-54, -32, -26, -64, 0, -66);
    ctx.bezierCurveTo(26, -64, 54, -32, 48, 42); ctx.closePath();
    ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = 2.0; ctx.stroke();
    ctx.fillStyle = ink;
    ctx.beginPath(); ctx.ellipse(0, 0, 34, 42, 0, 0, TAU); ctx.fill();
  }

  if (customHeadFn) {
    customHeadFn(ctx);
  } else {
    // Sculpted neck tucked cleanly INSIDE a curved tunic/shirt collar (never pasted on top!)
    const neckP = new Path2D("M-11 22 L11 22 L13 46 Q0 52 -13 46 Z");
    ctx.fillStyle = skin;
    ctx.fill(neckP);
    ctx.save(); ctx.clip(neckP);
    ctx.fillStyle = "rgba(18, 14, 16, 0.18)";
    ctx.fillRect(-14, 22, 13, 32);
    ctx.restore();
    // Stroke only the left & right neck sides (no horizontal box line across chest!)
    ctx.strokeStyle = ink; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.moveTo(-11, 22); ctx.lineTo(-13, 44); ctx.moveTo(11, 22); ctx.lineTo(13, 44); ctx.stroke();
    drawGPenStroke(ctx, [[-7, 25], [-4, 36], [-2, 43]], 1.3, "rgba(18, 14, 16, 0.35)", true);
    drawGPenStroke(ctx, [[7, 25], [4, 36], [2, 43]], 1.3, "rgba(18, 14, 16, 0.35)", true);
    // Curved shirt/tunic collar lip overlapping the base of the neck
    const collarP = new Path2D("M-17 40 Q0 50 17 40 L21 48 Q0 57 -21 48 Z");
    ctx.fillStyle = armor || tunic;
    ctx.fill(collarP);
    ctx.strokeStyle = ink; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.moveTo(-17, 40); ctx.quadraticCurveTo(0, 50, 17, 40); ctx.stroke();

    if (opts.sharedFace) {
      drawSculptedBust(ctx,{...opts.sharedFace,headOnly:true,x:0,y:6,scale:0.59,headTilt:0,facing:1});
    } else {
    // Optional long wavy side-hair locks framing jaw & shoulders without covering neck/chest ("long_wavy")
    if (!hood && hairStyle === "long_wavy") {
      ctx.fillStyle = hair;
      for (const sx of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(sx * 30, -16);
        ctx.bezierCurveTo(sx * 48, 8, sx * 46, 42, sx * 52, 74);
        ctx.quadraticCurveTo(sx * 36, 78, sx * 24, 66);
        ctx.bezierCurveTo(sx * 24, 38, sx * 30, 12, sx * 26, -12);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = ink; ctx.lineWidth = 1.6; ctx.stroke();
      }
    }

    // Subtle sculpted ears when unhooded
    if (!hood) {
      ctx.fillStyle = skin;
      ctx.strokeStyle = ink; ctx.lineWidth = 1.6;
      for (const sx of [-1, 1]) {
        ctx.beginPath(); ctx.ellipse(sx * 32, 0, 5.5, 9.5, sx * 0.15, 0, TAU); ctx.fill(); ctx.stroke();
      }
    }

    // Distinct Character Jaw & Face Shape Presets (stops every character from sharing one mannequin oval!)
    const FACE_PATHS = {
      square_rugged: "M-34 -22 C-34 -46 34 -46 34 -22 L34 14 C30 28 18 35 0 36 C-18 35 -30 28 -34 14 Z",
      sharp_angular: "M-31 -24 C-31 -46 31 -46 31 -24 L29 8 C22 24 10 36 0 38 C-10 36 -22 24 -29 8 Z",
      lean_youth:    "M-29 -22 C-29 -44 29 -44 29 -22 C30 -6 25 14 16 26 C8 34 -8 34 -16 26 C-25 14 -30 -6 -29 -22 Z",
      elder_broad:   "M-33 -20 C-34 -48 34 -48 33 -20 C35 -2 31 16 22 28 C12 36 -12 36 -22 28 C-31 16 -35 -2 -33 -20 Z",
      athletic:      "M-32 -22 C-32 -46 32 -46 32 -22 C33 -8 32 2 29 10 C24 24 12 34 0 36 C-12 34 -24 24 -29 10 C-32 2 -33 -8 -32 -22 Z",
    };
    const headPath = new Path2D(FACE_PATHS[faceShape] || FACE_PATHS.athletic);
    fillWoodblock(ctx, headPath, skin, 1.3, 0.9);
    ctx.save(); ctx.clip(headPath);
    if (wash) { ctx.fillStyle = wash; ctx.fillRect(-36, -48, 72, 88); }
    ctx.fillStyle = `rgba(18, 14, 16, ${Math.min(0.40, inkShadow * 0.85)})`;
    ctx.fillRect(-36, -48, 30, 88);
    // Curved G-pen cheekbone & temple contour-hatching (replaces flat diagonal wallpaper!)
    drawContourHatch(ctx, -30, -18, -14, 30, 8, { len: 20, curve: 4.5, weight: 1.15, side: -1, seed: 19.3 });
    if (ageLines) {
      drawGPenStroke(ctx, [[-14, -28], [0, -30], [14, -28]], 1.2, "rgba(18, 14, 16, 0.36)", true);
      drawGPenStroke(ctx, [[-18, 8], [-12, 18], [-14, 24]], 1.2, "rgba(18, 14, 16, 0.36)", true);
      drawGPenStroke(ctx, [[18, 8], [12, 18], [14, 24]], 1.2, "rgba(18, 14, 16, 0.36)", true);
    }
    ctx.restore();
    if (rimCol) {
      drawGPenStroke(ctx, [[30, -22], [31, 4], [22, 24], [8, 34]], 2.6, rimCol, true);
    }
    ctx.strokeStyle = ink; ctx.lineWidth = 1.5; ctx.stroke(headPath);
    // Double-pass sketch + heavy variable-weight G-pen ink along shadowed left jawline & chin!
    sketchStroke(ctx, [[-31, -8], [-29, 10], [-20, 24], [-8, 34], [2, 36]], { weight: 3.6, color: ink, taperEnds: true, boilFrame, seed: 2.5 });
    drawDryBrushFlecks(ctx, -18, -36, 18, 6, "rgba(18, 14, 16, 0.32)", 8.1);

    // Multi-Lock G-Pen Hair Crown ("swept" or "winged" Wolverine tufts — or hooded hair fringe!)
    if (!hood) {
      ctx.fillStyle = hair;
      if (hairStyle === "winged") {
        // Organic swept Wolverine side-horns with jagged central widow's peak (no flat hat top!)
        ctx.beginPath();
        ctx.moveTo(-32, -6);
        ctx.bezierCurveTo(-40, -18, -50, -34, -56, -48);
        ctx.bezierCurveTo(-42, -44, -34, -40, -26, -48);
        ctx.bezierCurveTo(-18, -56, -8, -54, 0, -44);
        ctx.bezierCurveTo(8, -54, 18, -56, 26, -48);
        ctx.bezierCurveTo(34, -40, 42, -44, 56, -48);
        ctx.bezierCurveTo(50, -34, 40, -18, 32, -6);
        ctx.quadraticCurveTo(26, -24, 16, -28);
        ctx.quadraticCurveTo(6, -34, 0, -24);
        ctx.quadraticCurveTo(-6, -34, -16, -28);
        ctx.quadraticCurveTo(-26, -24, -32, -6);
        ctx.closePath(); ctx.fill();
        ctx.strokeStyle = ink; ctx.lineWidth = 1.8; ctx.stroke();
      } else if (hairStyle === "long_wavy") {
        // Flowing parted wavy hair framing cheekbones and cascading over shoulders
        ctx.beginPath();
        ctx.moveTo(-38, -8);
        ctx.bezierCurveTo(-44, -56, 44, -56, 38, -8);
        ctx.bezierCurveTo(46, 22, 36, 54, 44, 78);
        ctx.lineTo(28, 72);
        ctx.bezierCurveTo(26, 42, 32, 12, 27, -14);
        ctx.quadraticCurveTo(4, -36, -27, -14);
        ctx.bezierCurveTo(-32, 12, -26, 42, -28, 72);
        ctx.lineTo(-44, 78);
        ctx.bezierCurveTo(-36, 54, -46, 22, -38, -8);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = ink; ctx.lineWidth = 1.8; ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.moveTo(-36, -10);
        ctx.bezierCurveTo(-42, -52, 34, -58, 37, -14);
        ctx.lineTo(31, -8); ctx.quadraticCurveTo(14, -34, -14, -26);
        ctx.lineTo(-28, -4); ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = ink; ctx.lineWidth = 1.8; ctx.stroke();
        if (hairStyle === "strange_temples") {
          // Iconic Doctor Strange silver-grey swept temple streaks
          ctx.fillStyle = "#C7C3BA";
          for (const sx of [-1, 1]) {
            ctx.beginPath();
            ctx.moveTo(sx * 33, -10); ctx.quadraticCurveTo(sx * 36, -22, sx * 24, -26);
            ctx.quadraticCurveTo(sx * 28, -16, sx * 28, -6); ctx.closePath(); ctx.fill();
          }
        }
      }
      // Individual tapered G-pen bangs & swept hair locks breaking up the hairline!
      for (const [x0, y0, cx, cy, x1, y1, w] of [
        [-28, -28, -24, -14, -18, -10, 4.4],
        [-14, -36, -8, -22, -2, -16, 4.8],
        [4, -38, 12, -26, 20, -16, 4.6],
        [20, -34, 28, -22, 33, -8, 4.2],
        [-34, -24, -39, -12, -33, 2, 3.8],
      ]) {
        drawGPenStroke(ctx, sampleQuad(x0, y0, cx, cy, x1, y1, 6), w, hair, true);
      }
      drawGPenStroke(ctx, sampleQuad(-26, -34, -2, -48, 24, -32, 8), 2.0, "rgba(250, 244, 230, 0.28)", true);
      drawGPenStroke(ctx, sampleQuad(-16, -42, 4, -50, 22, -40, 8), 1.4, "rgba(250, 244, 230, 0.22)", true);
    } else if (hair) {
      ctx.fillStyle = hair;
      ctx.beginPath();
      ctx.moveTo(-33, -18);
      ctx.bezierCurveTo(-34, -46, 34, -46, 33, -18);
      ctx.quadraticCurveTo(10, -30, -14, -24);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = ink; ctx.lineWidth = 1.6; ctx.stroke();
      for (const [x0, y0, cx, cy, x1, y1] of [[-22, -26, -16, -18, -12, -14], [-2, -30, 4, -20, 8, -16], [16, -26, 22, -18, 25, -14]]) {
        drawGPenStroke(ctx, sampleQuad(x0, y0, cx, cy, x1, y1, 5), 3.6, hair, true);
      }
    }

    drawFacialFeatures(ctx, expression, { ink, hair, beard, beardCol, scar, blink, lookX, lookY, turn });
    }
  }
  ctx.restore();
  ctx.restore();

  return {
    head:      { x: x + headX * scale * facing, y: y + headY * scale },
    leftHand:  { x: x + lHndX * scale * facing, y: y + lHndY * scale },
    rightHand: { x: x + rHndX * scale * facing, y: y + rHndY * scale },
    leftFoot:  { x: x + lFtX * scale * facing, y: y + lFtY * scale },
    rightFoot: { x: x + rFtX * scale * facing, y: y + rFtY * scale },
    chest:     { x: x + (hipX+shCenterX) * 0.5 * scale * facing, y: y + (hipY - torsoLen * 0.6) * scale },
  };
}

/**
 * Draw an organic, Suehiro Maruo–style anatomical forearm & clenched fist (back-of-hand view).
 * Zero primitive rectangles/roundRects: uses curved brachioradialis/ulnar muscle contours,
 * wrist taper, tendon ridges, 4 individual sculpted knuckles, wrapped thumb, and G-pen hatching.
 * Anchor (x, y) is the top knuckle crest where claws or held weapons emerge.
 */
export function drawAnatomicalFist(ctx, {
  x = 0,
  y = 0,
  scale = 1.0,
  angle = 0,
  skin = TAISHO_PAL.ivory,
  ink = TAISHO_PAL.sumi,
  hatch = null,
  veins = true,
} = {}) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(scale, scale);

  // 1. Sculpted Muscular Forearm (woodblock color registration + curved muscle contour-hatching!)
  const forearmPath = new Path2D(
    "M-56 106 C-62 154 -78 214 -82 340 L84 340 C78 218 64 156 54 106 " +
    "C34 114 -34 114 -56 106 Z"
  );
  fillWoodblock(ctx, forearmPath, skin, 2.0, 1.2);
  ctx.save(); ctx.clip(forearmPath);
  ctx.fillStyle = "rgba(18, 14, 16, 0.17)";
  ctx.beginPath();
  ctx.moveTo(-88, 100); ctx.lineTo(-10, 100); ctx.quadraticCurveTo(-22, 220, -14, 345); ctx.lineTo(-88, 345);
  ctx.closePath(); ctx.fill();
  drawContourHatch(ctx, -64, 112, -76, 332, 16, { len: 54, curve: 8.0, weight: 1.5, side: -1, seed: 31.2 });
  if (veins) {
    drawGPenStroke(ctx, [[-34, 118], [-28, 186], [-38, 265], [-32, 332]], 2.2, "rgba(18, 14, 16, 0.34)", true);
    drawGPenStroke(ctx, [[12, 115], [18, 178], [8, 248], [22, 326]], 1.8, "rgba(18, 14, 16, 0.28)", true);
    drawGPenStroke(ctx, [[36, 128], [46, 205], [38, 288]], 1.6, "rgba(18, 14, 16, 0.26)", true);
  }
  ctx.restore();
  ctx.strokeStyle = ink; ctx.lineWidth = 2.2; ctx.stroke(forearmPath);
  sketchStroke(ctx, [[-56, 106], [-64, 172], [-76, 250], [-82, 340]], { weight: 4.4, color: ink, taperEnds: false, seed: 12.1 });

  // 2. Sculpted Back-of-Hand Metacarpal Mass (organic trapezoid-free contour with ulnar heel)
  const handPath = new Path2D(
    "M-56 108 C-66 86 -78 62 -82 32 C-84 12 -74 -2 -58 -6 " +
    "C-42 -12 -22 -14 0 -14 C24 -14 48 -10 64 -2 C80 6 86 24 82 48 " +
    "C78 76 66 94 54 108 C28 118 -28 118 -56 108 Z"
  );
  ctx.fillStyle = skin;
  ctx.fill(handPath);
  ctx.save(); ctx.clip(handPath);
  ctx.fillStyle = "rgba(18, 14, 16, 0.14)";
  ctx.fillRect(-90, -20, 80, 140);
  if (hatch) {
    ctx.fillStyle = hatch; ctx.fillRect(-90, -20, 76, 140);
  }
  // Metacarpal tendon ridges radiating from wrist to knuckles
  for (const [kx, wx] of [[-46, -24], [-15, -8], [16, 8], [48, 24]]) {
    drawGPenStroke(ctx, [[wx, 102], [(wx + kx) * 0.5, 58], [kx, 16]], 1.8, "rgba(18, 14, 16, 0.32)", true);
  }
  ctx.restore();
  ctx.strokeStyle = ink; ctx.lineWidth = 2.6; ctx.stroke(handPath);

  // 3. Four Individually Sculpted Knuckle Ridges & Curled Proximal Phalanges
  const knuckles = [
    { x: -56, y: 4, w: 30, h: 28 },
    { x: -19, y: -2, w: 34, h: 30 },
    { x:  20, y: -1, w: 34, h: 30 },
    { x:  56, y: 6, w: 28, h: 26 },
  ];
  for (const k of knuckles) {
    ctx.fillStyle = skin;
    ctx.beginPath();
    ctx.moveTo(k.x - k.w * 0.5, k.y + k.h * 0.55);
    ctx.bezierCurveTo(k.x - k.w * 0.55, k.y - k.h * 0.45, k.x + k.w * 0.55, k.y - k.h * 0.45, k.x + k.w * 0.5, k.y + k.h * 0.55);
    ctx.quadraticCurveTo(k.x, k.y + k.h * 0.85, k.x - k.w * 0.5, k.y + k.h * 0.55);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = ink; ctx.lineWidth = 2.2; ctx.stroke();
    // Knuckle crease & bony specular highlight
    drawGPenStroke(ctx, [[k.x - k.w * 0.28, k.y + 4], [k.x, k.y + 1], [k.x + k.w * 0.28, k.y + 4]], 1.4, "rgba(18, 14, 16, 0.42)", true);
  }

  // 4. Sculpted Thumb Base Bulge (Thenar Eminence) on the Outer Side
  const thumbPath = new Path2D(
    "M-66 96 C-92 84 -102 58 -92 34 C-86 20 -72 18 -64 30 C-58 46 -56 72 -58 94 Z"
  );
  ctx.fillStyle = skin;
  ctx.fill(thumbPath);
  ctx.save(); ctx.clip(thumbPath);
  if (hatch) { ctx.fillStyle = hatch; ctx.fillRect(-105, 16, 48, 84); }
  ctx.restore();
  ctx.strokeStyle = ink; ctx.lineWidth = 2.4; ctx.stroke(thumbPath);

  ctx.restore();
}

/**
 * Draw an organic, Suehiro Maruo–style anatomical skull, clavicles, sternum, curved ribcage,
 * and branching toxin/nerve tendrils. Zero clipart circles, triangles, or straight stick ribs!
 */
export function drawAnatomicalSkullAndRibs(ctx, {
  x = 0,
  y = 0,
  scale = 1.0,
  boneCol = "#D8D2C6",
  boneShadow = "#8E877D",
  ink = TAISHO_PAL.sumi,
  hatch = null,
  toxinCol = TAISHO_PAL.vermilion,
  toxinPulse = 0.8,
} = {}) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  // 1. Cervical & Thoracic Spine Vertebrae (individual sculpted bone segments, not a straight line!)
  for (let v = 0; v < 11; v++) {
    const vy = 112 + v * 28;
    const vw = 18 + (v > 2 ? 4 : 0);
    ctx.fillStyle = v % 2 === 0 ? boneCol : boneShadow;
    ctx.beginPath();
    ctx.moveTo(-vw * 0.5, vy - 9);
    ctx.quadraticCurveTo(0, vy - 13, vw * 0.5, vy - 9);
    ctx.lineTo(vw * 0.62, vy + 7);
    ctx.quadraticCurveTo(0, vy + 12, -vw * 0.62, vy + 7);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = ink; ctx.lineWidth = 1.6; ctx.stroke();
  }

  // 2. Curved 3D Ribcage Arches (posterior shadow ribs + anterior curved ribs + sculpted sternum)
  for (let r = 0; r < 6; r++) {
    const ry = 152 + r * 36;
    const span = 108 + Math.sin((r / 5) * Math.PI) * 32 - r * 4;
    const drop = 18 + r * 4;
    for (const sx of [-1, 1]) {
      // Dark posterior rib arch behind the spine for true 3D ribcage volume
      ctx.strokeStyle = boneShadow; ctx.lineWidth = 7.5; ctx.globalAlpha = 0.55;
      ctx.beginPath();
      ctx.moveTo(sx * 10, ry - 10);
      ctx.bezierCurveTo(sx * span * 0.65, ry - 26, sx * span * 1.04, ry - 2, sx * span * 0.94, ry + drop);
      ctx.stroke();
      ctx.globalAlpha = 1;

      // Sculpted anterior rib arch curving around to sternum
      const ribPath = new Path2D();
      ribPath.moveTo(sx * span * 0.94, ry + drop - 4);
      ribPath.bezierCurveTo(sx * span * 1.02, ry + drop + 18, sx * span * 0.56, ry + drop + 22, sx * (r < 4 ? 14 : 36), ry + drop + 6);
      ribPath.lineTo(sx * (r < 4 ? 14 : 38), ry + drop + 15);
      ribPath.bezierCurveTo(sx * span * 0.58, ry + drop + 32, sx * span * 1.08, ry + drop + 28, sx * span * 0.98, ry + drop + 2);
      ribPath.closePath();
      ctx.fillStyle = boneCol; ctx.fill(ribPath);
      ctx.strokeStyle = ink; ctx.lineWidth = 1.8; ctx.stroke(ribPath);
    }
  }

  // Sculpted Manubrium & Sternum Breastbone
  const sternum = new Path2D(
    "M-22 146 Q0 156 22 146 L16 184 L12 288 Q0 302 -12 288 L-16 184 Z"
  );
  ctx.fillStyle = boneCol; ctx.fill(sternum);
  ctx.save(); ctx.clip(sternum);
  ctx.fillStyle = "rgba(18, 14, 16, 0.22)"; ctx.fillRect(-24, 144, 24, 162);
  ctx.restore();
  ctx.strokeStyle = ink; ctx.lineWidth = 2.0; ctx.stroke(sternum);

  // S-Curved Clavicles (Collarbones)
  for (const sx of [-1, 1]) {
    ctx.strokeStyle = boneCol; ctx.lineWidth = 11; ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(sx * 16, 150);
    ctx.bezierCurveTo(sx * 52, 134, sx * 92, 158, sx * 134, 144);
    ctx.stroke();
    ctx.strokeStyle = ink; ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(sx * 16, 145); ctx.bezierCurveTo(sx * 52, 129, sx * 92, 153, sx * 134, 139);
    ctx.moveTo(sx * 16, 155); ctx.bezierCurveTo(sx * 52, 139, sx * 92, 163, sx * 134, 149);
    ctx.stroke();
  }

  // 3. Sculpted Suehiro Maruo Anatomical Skull (Domed Cranium, Zygomatic Cheekbones, Maxilla & Teeth)
  const cranium = new Path2D(
    "M0 -106 C58 -106 94 -64 90 -8 C88 12 80 26 84 44 C86 58 76 74 56 80 " +
    "L48 112 C28 124 -28 124 -48 112 L-56 80 C-76 74 -86 58 -84 44 " +
    "C-80 26 -88 12 -90 -8 C-94 -64 -58 -106 0 -106 Z"
  );
  ctx.fillStyle = boneCol; ctx.fill(cranium);
  ctx.save(); ctx.clip(cranium);
  // Left temporal & cheekbone chiaroscuro shadow + engraving hatch
  ctx.fillStyle = "rgba(18, 14, 16, 0.24)";
  ctx.beginPath();
  ctx.moveTo(-98, -110); ctx.lineTo(-4, -110); ctx.bezierCurveTo(-18, -30, -14, 52, -4, 128); ctx.lineTo(-98, 128);
  ctx.closePath(); ctx.fill();
  if (hatch) {
    ctx.fillStyle = hatch; ctx.fillRect(-98, -110, 96, 238);
  }
  // Brow ridge & cranial suture cracks
  drawGPenStroke(ctx, [[-58, -18], [-20, -24], [0, -18], [20, -24], [58, -18]], 2.6, "rgba(18, 14, 16, 0.45)", true);
  drawGPenStroke(ctx, [[-12, -98], [-4, -74], [-10, -56], [2, -40]], 1.4, "rgba(18, 14, 16, 0.36)", true);
  ctx.restore();
  ctx.strokeStyle = ink; ctx.lineWidth = 2.6; ctx.stroke(cranium);

  // Sunken Angular Eye Orbits (organic beveled sockets, not plain ovals!)
  for (const sx of [-1, 1]) {
    ctx.fillStyle = ink;
    ctx.beginPath();
    ctx.moveTo(sx * 14, -4);
    ctx.bezierCurveTo(sx * 24, -16, sx * 56, -14, sx * 64, 4);
    ctx.bezierCurveTo(sx * 66, 22, sx * 48, 30, sx * 26, 26);
    ctx.bezierCurveTo(sx * 14, 22, sx * 10, 8, sx * 14, -4);
    ctx.closePath(); ctx.fill();
    // Cheekbone hollow under-orbit line
    drawGPenStroke(ctx, [[sx * 64, 24], [sx * 72, 46], [sx * 54, 64]], 2.0, "rgba(18, 14, 16, 0.46)", true);
  }

  // Piriform (Inverted-Heart) Nasal Cavity with Central Septum
  ctx.fillStyle = ink;
  ctx.beginPath();
  ctx.moveTo(0, 20);
  ctx.bezierCurveTo(10, 32, 16, 52, 12, 60);
  ctx.quadraticCurveTo(4, 62, 0, 54);
  ctx.quadraticCurveTo(-4, 62, -12, 60);
  ctx.bezierCurveTo(-16, 52, -10, 32, 0, 20);
  ctx.closePath(); ctx.fill();

  // Sculpted Upper & Lower Teeth Row (Maxilla & Mandible Clench)
  ctx.strokeStyle = ink; ctx.lineWidth = 2.0;
  ctx.beginPath();
  ctx.moveTo(-40, 88); ctx.quadraticCurveTo(0, 96, 40, 88);
  ctx.moveTo(-36, 102); ctx.quadraticCurveTo(0, 109, 36, 102);
  ctx.stroke();
  for (let tx = -32; tx <= 32; tx += 11) {
    ctx.beginPath(); ctx.moveTo(tx, 78); ctx.lineTo(tx * 0.92, 114); ctx.stroke();
  }

  // 4. Organic Branching Crimson Toxin / Nerve Tendrils Coiling Through the Ribcage & Skull
  ctx.save();
  const pAlpha = Math.max(0.45, Math.min(1.0, toxinPulse));
  const branches = [
    [[0, 184], [-42, 198], [-84, 226], [-126, 274], [-152, 336]],
    [[-84, 226], [-118, 212], [-146, 234]],
    [[0, 224], [46, 242], [96, 268], [134, 316], [156, 372]],
    [[96, 268], [132, 248], [158, 264]],
    [[0, 152], [-18, 112], [-34, 66], [-42, 16]],
    [[0, 158], [22, 122], [38, 72], [34, 22]],
  ];
  // Outer crimson glow pass for strong mobile legibility
  ctx.globalAlpha = pAlpha * 0.48;
  for (const pts of branches) {
    drawGPenStroke(ctx, pts, 9.0, toxinCol, true);
  }
  ctx.globalAlpha = pAlpha;
  for (const pts of branches) {
    drawGPenStroke(ctx, pts, 4.4, "#FF5247", true);
  }
  ctx.restore();

  ctx.restore();
}

/**
 * Always-on 3-layer parallax atmospheric particles ("embers", "ash", "rain", "petals")
 * so no frame ever feels static or sterile on a fast-scrolling mobile feed.
 */
export function drawAtmosphereLayer(ctx, W, H, t, {
  type = "embers",
  color = TAISHO_PAL.vermilion,
  count = 28,
  speed = 1.0,
  alpha = 0.75,
} = {}) {
  ctx.save();
  for (let i = 0; i < count; i++) {
    const layer = i % 3; // 0 = far/slow, 1 = mid, 2 = near/fast (3-layer parallax!)
    const sp = speed * (0.55 + layer * 0.65);
    const seed = i * 137.508;
    const size = (layer === 2 ? 4.8 : layer === 1 ? 3.0 : 1.8);
    ctx.globalAlpha = alpha * (layer === 2 ? 0.92 : layer === 1 ? 0.65 : 0.38);

    if (type === "rain") {
      const rx = ((seed * 19 + t * 240 * sp) % (W + 240)) - 120;
      const ry = ((seed * 31 + t * 920 * sp) % (H + 160)) - 80;
      ctx.strokeStyle = color;
      ctx.lineWidth = layer === 2 ? 2.0 : 1.1;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 18 * (layer + 1) * 0.5, ry + 54 * (layer + 1) * 0.5);
      ctx.stroke();
    } else if (type === "petals") {
      const px = ((seed * 23 + t * 115 * sp) % (W + 120)) - 60;
      const py = ((seed * 17 + t * 140 * sp) % (H + 120)) - 60;
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(t * (1.2 + layer * 0.6) + seed);
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.ellipse(0, 0, size * 2.4, size * 1.1, 0, 0, TAU);
      ctx.fill();
      ctx.restore();
    } else {
      // "embers" (rising sparks) or "ash" (drifting flakes)
      const dir = type === "embers" ? -1 : 1;
      const px = ((seed * 29 + Math.sin(t * 1.6 + i) * 34 * (layer + 1) + t * 38 * sp) % (W + 80) + (W + 80)) % (W + 80) - 40;
      const py = ((seed * 41 + dir * t * 135 * sp) % (H + 80) + (H + 80)) % (H + 80) - 40;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(px, py, size, 0, TAU);
      ctx.fill();
    }
  }
  ctx.restore();
}

/**
 * Dramatic Suehiro Maruo / dark-anime chiaroscuro directional light shaft & shadow veil.
 * Eliminates flat vector look by carving bold light-vs-shadow contrast across the frame.
 */
export function drawChiaroscuroLight(ctx, W, H, {
  side = "left",
  darkness = 0.44,
  rimCol = "rgba(224, 59, 47, 0.22)",
} = {}) {
  ctx.save();
  const x0 = side === "left" ? 0 : W;
  const x1 = side === "left" ? W * 0.72 : W * 0.28;
  const g = ctx.createLinearGradient(x0, 0, x1, H * 0.55);
  g.addColorStop(0, `rgba(12, 9, 11, ${darkness})`);
  g.addColorStop(0.55, `rgba(12, 9, 11, ${darkness * 0.35})`);
  g.addColorStop(1, "rgba(12, 9, 11, 0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  // Opposite-side dramatic rim-light glow
  ctx.globalCompositeOperation = "screen";
  const rx = side === "left" ? W * 0.92 : W * 0.08;
  const rg = ctx.createRadialGradient(rx, H * 0.32, 20, rx, H * 0.32, Math.max(W, H) * 0.58);
  rg.addColorStop(0, rimCol);
  rg.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = rg;
  ctx.fillRect(0, 0, W, H);
  ctx.restore();
}

/**
 * 3-Plane Cinematic Depth: softly blurred dark foreground framing silhouettes moving
 * faster than the midground character ("rubble" | "rafters" | "smoke_wisps" | "cape_edge").
 * Leaves the center 75% completely clear while giving instant 2.5D camera depth!
 */
export function drawForegroundParallax(ctx, W, H, t, {
  theme = "rubble",
  driftX = 0,
  blurPx = 4,
  alpha = 0.86,
  tint = TAISHO_PAL.sumi,
} = {}) {
  ctx.save();
  ctx.globalAlpha = alpha;
  if (blurPx > 0) ctx.filter = `blur(${blurPx}px)`;
  const px = Math.sin(t * 0.9) * 18 + driftX * 1.4;
  ctx.fillStyle = tint;

  if (theme === "rubble") {
    // Jagged foreground stone/debris framing bottom-left and bottom-right corners
    ctx.beginPath();
    ctx.moveTo(-40 + px, H + 20);
    ctx.lineTo(-40 + px, H * 0.72);
    ctx.lineTo(W * 0.13 + px, H * 0.79);
    ctx.lineTo(W * 0.08 + px, H * 0.89);
    ctx.lineTo(W * 0.22 + px, H + 20);
    ctx.closePath(); ctx.fill();

    ctx.beginPath();
    ctx.moveTo(W + 40 + px, H + 20);
    ctx.lineTo(W + 40 + px, H * 0.68);
    ctx.lineTo(W * 0.86 + px, H * 0.76);
    ctx.lineTo(W * 0.92 + px, H * 0.87);
    ctx.lineTo(W * 0.76 + px, H + 20);
    ctx.closePath(); ctx.fill();
  } else if (theme === "rafters") {
    // Overhead diagonal dark iron/cathedral rafters framing the top corners
    ctx.beginPath();
    ctx.moveTo(-40 + px, -20); ctx.lineTo(W * 0.42 + px, -20);
    ctx.lineTo(-40 + px, H * 0.19); ctx.closePath(); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(W + 40 + px, -20); ctx.lineTo(W * 0.62 + px, -20);
    ctx.lineTo(W + 40 + px, H * 0.16); ctx.closePath(); ctx.fill();
  } else if (theme === "smoke_wisps") {
    // Translucent sweeping ink-smoke billows drifting across bottom corners
    for (const [cx, cy, rx, ry] of [
      [W * 0.12 + px, H * 0.90, W * 0.26, H * 0.14],
      [W * 0.88 - px * 0.8, H * 0.88, W * 0.28, H * 0.15],
    ]) {
      const g = ctx.createRadialGradient(cx, cy, 10, cx, cy, Math.max(rx, ry));
      g.addColorStop(0, "rgba(14, 10, 12, 0.72)");
      g.addColorStop(1, "rgba(14, 10, 12, 0)");
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, TAU); ctx.fill();
    }
  } else if (theme === "cape_edge") {
    // Dramatic foreground sweeping cape/shoulder silhouette on the left edge
    ctx.beginPath();
    ctx.moveTo(-40 + px, H * 0.36);
    ctx.quadraticCurveTo(W * 0.14 + px, H * 0.56, W * 0.08 + px, H * 0.92);
    ctx.lineTo(-40 + px, H + 20);
    ctx.closePath(); ctx.fill();
  }
  ctx.filter = "none";
  ctx.restore();
}

/**
 * Apply deterministic Dutch angle + decaying micro-camera shake on impact beats.
 * Call inside a ctx.save() ... ctx.restore() block before drawing the shot!
 */
export function applyImpactJuice(ctx, W, H, lt, {
  hitT = 0.18,
  duration = 0.22,
  shake = 9,
  tiltDeg = 0,
} = {}) {
  const dt = lt - hitT;
  let sx = 0, sy = 0;
  if (dt >= 0 && dt < duration) {
    const decay = 1 - dt / duration;
    sx = Math.sin(dt * 190) * shake * decay;
    sy = Math.cos(dt * 235) * shake * 0.7 * decay;
  }
  if (tiltDeg !== 0 || sx !== 0 || sy !== 0) {
    ctx.translate(W * 0.5 + sx, H * 0.5 + sy);
    if (tiltDeg !== 0) ctx.rotate((tiltDeg * PI) / 180);
    ctx.scale(1.045, 1.045); // Slight overscan so rotated/shaken edges never show gaps
    ctx.translate(-W * 0.5, -H * 0.5);
  }
}

/**
 * Draw a crisp 2-frame comic impact flash + radial manga speed-lines (shuchusen) on big hits.
 */
export function drawImpactOverlay(ctx, W, H, lt, {
  hitT = 0.18,
  flashDur = 0.14,
  flashCol = "rgba(250, 244, 230, 0.52)",
  speedLines = true,
  lineCol = "rgba(250, 244, 230, 0.34)",
  cx = W * 0.5,
  cy = H * 0.44,
} = {}) {
  const dt = lt - hitT;
  if (dt < 0 || dt > flashDur * 1.6) return;
  const k = Math.max(0, 1 - dt / flashDur);
  ctx.save();
  if (k > 0) {
    ctx.globalAlpha = k * 0.72;
    ctx.fillStyle = flashCol;
    ctx.fillRect(0, 0, W, H);
  }
  if (speedLines) {
    const lk = Math.max(0, 1 - dt / (flashDur * 1.6));
    ctx.globalAlpha = lk * 0.85;
    ctx.strokeStyle = lineCol;
    const outerR = Math.hypot(W, H) * 0.75;
    const innerR = Math.min(W, H) * 0.24;
    for (let i = 0; i < 36; i++) {
      const a = (i / 36) * TAU + (i % 2) * 0.03;
      ctx.lineWidth = 1.2 + (i % 3) * 1.4;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * innerR, cy + Math.sin(a) * innerR);
      ctx.lineTo(cx + Math.cos(a) * outerR, cy + Math.sin(a) * outerR);
      ctx.stroke();
    }
  }
  ctx.restore();
}

/**
 * Crisp 100-160ms diagonal manga ink-blade / panel-slice transition for climax cuts.
 * Pass progress in [0..1] (0 = start of cut, 1 = transition finished).
 */
export function drawMangaSliceTransition(ctx, W, H, progress, {
  angle = -0.22,
  accentCol = TAISHO_PAL.crimson,
  inkCol = TAISHO_PAL.sumi,
} = {}) {
  if (progress <= 0 || progress >= 1) return;
  const p = Math.max(0, Math.min(1, progress));
  // Rapid swipe across the diagonal: closes in first 35%, opens cleanly in remaining 65%
  const bandW = p < 0.35
    ? (p / 0.35) * Math.hypot(W, H) * 0.45
    : (1 - (p - 0.35) / 0.65) * Math.hypot(W, H) * 0.45;
  const sweep = (p - 0.5) * Math.hypot(W, H) * 1.25;
  ctx.save();
  ctx.translate(W * 0.5, H * 0.5);
  ctx.rotate(angle);
  const diag = Math.hypot(W, H) * 1.4;
  ctx.fillStyle = inkCol;
  ctx.fillRect(-diag * 0.5, sweep - bandW * 0.5, diag, bandW);
  // Razor vermilion/ivory ink-slice edge
  ctx.fillStyle = accentCol;
  ctx.fillRect(-diag * 0.5, sweep - bandW * 0.5 - 5, diag, 6);
  ctx.fillRect(-diag * 0.5, sweep + bandW * 0.5 - 1, diag, 6);
  ctx.restore();
}

/**
 * 6 Hand-Inked, Low-Contrast Graphic-Novel Backdrops (`drawMangaBackdrop`).
 * Keeps value contrast restrained (with optional soft blur & atmospheric haze) so foreground
 * characters and colored rim-lights pop effortlessly on mobile while grounding every panel
 * in a real comic-book environment instead of a blank gradient void!
 * Themes: "alien_cliffs" | "shattered_ruins" | "storm_lightning" | "tech_vault" | "city_rooftops" | "psychic_abyss"
 */
export function drawMangaBackdrop(ctx, x, y, w, h, theme = "alien_cliffs", opts = {}) {
  const {
    t = 0,
    inkCol = "rgba(18, 14, 16, 0.34)",
    lineCol = "rgba(239, 229, 208, 0.16)",
    accentCol = TAISHO_PAL.crimson,
    blurPx = 2,
    alpha = 0.85,
  } = opts;

  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  ctx.globalAlpha = alpha;
  if (blurPx > 0) ctx.filter = `blur(${blurPx}px)`;

  const drift = Math.sin(t * 0.45) * 14;

  if (theme === "alien_cliffs") {
    // Battleworld / alien world: jagged volcanic mesas, floating monolith shards & ink clouds
    ctx.fillStyle = inkCol;
    ctx.beginPath();
    ctx.moveTo(x - 20, y + h);
    ctx.lineTo(x - 20, y + h * 0.62);
    ctx.lineTo(x + w * 0.14 + drift * 0.3, y + h * 0.34);
    ctx.lineTo(x + w * 0.28 + drift * 0.3, y + h * 0.56);
    ctx.lineTo(x + w * 0.46 + drift * 0.2, y + h * 0.28);
    ctx.lineTo(x + w * 0.62 + drift * 0.2, y + h * 0.54);
    ctx.lineTo(x + w * 0.84 + drift * 0.3, y + h * 0.31);
    ctx.lineTo(x + w + 20, y + h * 0.58);
    ctx.lineTo(x + w + 20, y + h);
    ctx.closePath(); ctx.fill();

    // Distant jagged alien monoliths & floating cracked rocks
    ctx.strokeStyle = lineCol; ctx.lineWidth = 1.6;
    for (const [rx, ry, rw, rh] of [
      [0.18, 0.16, 0.05, 0.08],
      [0.78, 0.14, 0.06, 0.10],
      [0.52, 0.12, 0.04, 0.06],
    ]) {
      const fx = x + w * rx + drift * 0.6;
      const fy = y + h * ry + Math.sin(t * 1.4 + rx * 10) * 6;
      ctx.fillStyle = inkCol;
      ctx.beginPath();
      ctx.moveTo(fx, fy); ctx.lineTo(fx + w * rw, fy + h * rh * 0.4);
      ctx.lineTo(fx + w * rw * 0.5, fy + h * rh); ctx.lineTo(fx - w * rw * 0.4, fy + h * rh * 0.6);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }
  } else if (theme === "shattered_ruins") {
    // Broken classical/fortress columns, cracked masonry arches & fallen stone slabs
    ctx.fillStyle = inkCol;
    for (const [cx, colW, colH] of [[0.12, 0.09, 0.72], [0.82, 0.10, 0.68], [0.34, 0.06, 0.44], [0.66, 0.07, 0.48]]) {
      const px = x + w * cx + drift * 0.35;
      const py = y + h * (1 - colH);
      ctx.beginPath();
      ctx.moveTo(px, y + h);
      ctx.lineTo(px, py + 24);
      ctx.lineTo(px + w * colW * 0.45, py);
      ctx.lineTo(px + w * colW, py + 32);
      ctx.lineTo(px + w * colW, y + h);
      ctx.closePath(); ctx.fill();
    }
    // Cracked ground horizon & flying rubble silhouette
    ctx.strokeStyle = lineCol; ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(x, y + h * 0.78); ctx.lineTo(x + w * 0.32, y + h * 0.74);
    ctx.lineTo(x + w * 0.68, y + h * 0.80); ctx.lineTo(x + w, y + h * 0.75);
    ctx.stroke();
  } else if (theme === "storm_lightning") {
    // Swirling hand-inked ukiyo-e storm cloud banks (zero plain ovals!) + forked lightning
    ctx.fillStyle = inkCol;
    ctx.beginPath();
    ctx.moveTo(x - 20, y - 10);
    ctx.lineTo(x + w + 20, y - 10);
    ctx.lineTo(x + w + 20, y + h * 0.24);
    ctx.bezierCurveTo(x + w * 0.86 + drift, y + h * 0.30, x + w * 0.74 + drift, y + h * 0.19, x + w * 0.62 + drift, y + h * 0.26);
    ctx.bezierCurveTo(x + w * 0.48 + drift, y + h * 0.33, x + w * 0.36 + drift, y + h * 0.21, x + w * 0.22 + drift, y + h * 0.28);
    ctx.bezierCurveTo(x + w * 0.10 + drift, y + h * 0.32, x + w * 0.02 + drift, y + h * 0.22, x - 20, y + h * 0.26);
    ctx.closePath(); ctx.fill();
    // Subtle swirling ukiyo-e cloud rim contour
    ctx.strokeStyle = lineCol; ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(x - 10, y + h * 0.25);
    ctx.bezierCurveTo(x + w * 0.14 + drift, y + h * 0.31, x + w * 0.26 + drift, y + h * 0.20, x + w * 0.42 + drift, y + h * 0.27);
    ctx.bezierCurveTo(x + w * 0.58 + drift, y + h * 0.33, x + w * 0.76 + drift, y + h * 0.20, x + w + 10, y + h * 0.24);
    ctx.stroke();
    // Forked subtle lightning bolt + secondary branch
    ctx.strokeStyle = accentCol; ctx.lineWidth = 2.6; ctx.globalAlpha = alpha * 0.55;
    const lx = x + w * 0.74 + drift * 0.2;
    ctx.beginPath();
    ctx.moveTo(lx, y); ctx.lineTo(lx - 26, y + h * 0.18); ctx.lineTo(lx + 14, y + h * 0.28);
    ctx.lineTo(lx - 34, y + h * 0.52);
    ctx.moveTo(lx - 26, y + h * 0.18); ctx.lineTo(lx - 58, y + h * 0.30);
    ctx.stroke();
  } else if (theme === "tech_vault") {
    // Heavy angular bulkhead trusses, diagonal girders & subtle vertical light slits
    ctx.strokeStyle = inkCol; ctx.lineWidth = Math.max(8, w * 0.025);
    ctx.beginPath();
    ctx.moveTo(x, y + h * 0.18); ctx.lineTo(x + w, y + h * 0.18);
    ctx.moveTo(x, y + h * 0.82); ctx.lineTo(x + w, y + h * 0.82);
    for (let i = 0; i <= 4; i++) {
      const gx = x + (i / 4) * w + drift * 0.3;
      ctx.moveTo(gx, y); ctx.lineTo(gx - w * 0.08, y + h);
    }
    ctx.stroke();
    ctx.strokeStyle = lineCol; ctx.lineWidth = 1.6;
    for (let i = 1; i <= 3; i++) {
      const sx = x + (i / 4) * w;
      ctx.strokeRect(sx - 8, y + h * 0.24, 16, h * 0.50);
    }
  } else if (theme === "city_rooftops") {
    // Layered comic-book skyline & water towers in low-contrast atmospheric silhouette
    ctx.fillStyle = inkCol;
    const bldgs = [
      [0.00, 0.14, 0.42], [0.13, 0.16, 0.58], [0.28, 0.12, 0.36],
      [0.39, 0.18, 0.64], [0.56, 0.14, 0.46], [0.69, 0.17, 0.62], [0.85, 0.17, 0.48],
    ];
    for (const [bx, bw, bh] of bldgs) {
      ctx.fillRect(x + w * bx + drift * 0.25, y + h * (1 - bh), w * bw + 2, h * bh + 10);
    }
    ctx.strokeStyle = lineCol; ctx.lineWidth = 1.2;
    for (let i = 0; i < 12; i++) {
      const wx = x + ((i * 97) % 100) * 0.01 * w;
      const wy = y + h * (0.50 + ((i * 53) % 35) * 0.01);
      ctx.strokeRect(wx, wy, 10, 14);
    }
  } else if (theme === "psychic_abyss") {
    // Swirling ethereal astral rings & fractured memory shards
    ctx.strokeStyle = lineCol; ctx.lineWidth = 1.8;
    const cx = x + w * 0.5, cy = y + h * 0.44;
    for (let i = 1; i <= 5; i++) {
      const r = Math.min(w, h) * (0.14 * i) + Math.sin(t * 1.2 + i) * 8;
      ctx.beginPath(); ctx.ellipse(cx, cy, r, r * 0.72, 0.18 * i + t * 0.08, 0, TAU); ctx.stroke();
    }
  }

  ctx.filter = "none";
  ctx.restore();
}

// ─────────────────────────────────────────────────────────────────────────────
// TESTED CLOSE-UP, WORLD-SPACE ARM/HAND & ALPHA-DISSOLVE PRIMITIVES
// (Prevents inverted U-hook sleeves, Path2D stroke leaks & black clip wedges!)
// ─────────────────────────────────────────────────────────────────────────────

let _dissolveCanvas = null;

function _drawTaishoHandShape(ctx, x, y, sc, rot, skin, hand, flip, inkCol) {
  if (!hand || hand === "none") return;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.scale(sc * flip, sc);

  const hp = new Path2D();
  if (hand === "open_blast" || hand === "palm") {
    hp.moveTo(-10, 12);
    hp.quadraticCurveTo(-16, -2, -13, -12);
    hp.lineTo(-24, -22);
    hp.quadraticCurveTo(-28, -28, -21, -30);
    hp.lineTo(-10, -20);
    hp.lineTo(-11, -38);
    hp.quadraticCurveTo(-8, -44, -4, -38);
    hp.lineTo(-2, -20);
    hp.lineTo(1, -43);
    hp.quadraticCurveTo(5, -48, 8, -42);
    hp.lineTo(7, -19);
    hp.lineTo(12, -39);
    hp.quadraticCurveTo(16, -43, 19, -37);
    hp.lineTo(16, -15);
    hp.lineTo(22, -29);
    hp.quadraticCurveTo(26, -32, 27, -25);
    hp.lineTo(20, -4);
    hp.quadraticCurveTo(18, 12, 6, 16);
    hp.closePath();
  } else if (hand === "shoulder_rest") {
    hp.moveTo(-12, 10);
    hp.quadraticCurveTo(-15, -4, -9, -15);
    hp.lineTo(-5, -28);
    hp.quadraticCurveTo(-2, -32, 1, -27);
    hp.lineTo(4, -29);
    hp.quadraticCurveTo(7, -32, 10, -26);
    hp.lineTo(13, -25);
    hp.quadraticCurveTo(17, -27, 19, -20);
    hp.lineTo(18, -4);
    hp.quadraticCurveTo(16, 11, 5, 15);
    hp.closePath();
  } else {
    // "grip" / "fist" — clean curled knuckles & thumb wrap
    hp.moveTo(-13, 11);
    hp.quadraticCurveTo(-18, -4, -13, -15);
    hp.quadraticCurveTo(-4, -22, 14, -17);
    hp.quadraticCurveTo(21, -12, 19, 3);
    hp.quadraticCurveTo(17, 13, 6, 16);
    hp.closePath();
  }

  ctx.fillStyle = skin;
  ctx.fill(hp);
  ctx.lineWidth = 2.6;
  ctx.strokeStyle = inkCol;
  ctx.stroke(hp);

  if (hand === "grip" || hand === "fist") {
    ctx.strokeStyle = "rgba(18,14,16,0.55)";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-6, -15); ctx.lineTo(-6, 0);
    ctx.moveTo(2, -16);  ctx.lineTo(2, 1);
    ctx.moveTo(10, -14); ctx.lineTo(10, 2);
    ctx.stroke();
    // Wrapped thumb band
    const tp = new Path2D();
    tp.roundRect(-13, -4, 18, 9, 4);
    ctx.fillStyle = skin;
    ctx.fill(tp);
    ctx.strokeStyle = inkCol;
    ctx.lineWidth = 2.1;
    ctx.stroke(tp);
  } else if (hand === "shoulder_rest") {
    ctx.strokeStyle = "rgba(18,14,16,0.38)";
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(1, -24); ctx.lineTo(2, -10);
    ctx.moveTo(9, -22); ctx.lineTo(9, -9);
    ctx.stroke();
  }

  ctx.restore();
}

/**
 * Draw a world-space tapered 2-joint Taishō sleeve/arm + sculpted connected hand.
 * Always call in world coordinates (never inside a facing=-1 mirror transform).
 */
export function drawTaishoArm(ctx, opts = {}) {
  const {
    shoulderX = 0, shoulderY = 0,
    elbowX = 0, elbowY = 40,
    wristX = 40, wristY = 80,
    upperW = 36, lowerW = 24,
    sleeveCol = "#EAE0C8",
    shadeCol = "rgba(18, 14, 16, 0.20)",
    cuffCol = null,
    skinCol = TAISHO_PAL.ivory,
    hand = "grip",
    handRot = null,
    handScale = 1.0,
    handFlip = 1,
    inkCol = TAISHO_PAL.sumi,
    shadingMode = "chiaroscuro",
    cangiantePalette = null,
  } = opts;

  const segNormal = (x0, y0, x1, y1) => {
    const dx = x1 - x0, dy = y1 - y0;
    const len = Math.hypot(dx, dy) || 1;
    return [-dy / len, dx / len, dx / len, dy / len];
  };

  const [n1x, n1y, d1x, d1y] = segNormal(shoulderX, shoulderY, elbowX, elbowY);
  const [n2x, n2y, d2x, d2y] = segNormal(elbowX, elbowY, wristX, wristY);
  const midW = (upperW + lowerW) * 0.53;
  const nxM = n1x + n2x, nyM = n1y + n2y;
  const nLen = Math.hypot(nxM, nyM) || 1;
  const nbx = nxM / nLen, nby = nyM / nLen;

  const p = new Path2D();
  const upBicep = upperW * 0.56;
  const loFore = (upperW * 0.42 + lowerW * 0.58) * 0.56;
  const s1x = shoulderX + n1x * upperW * 0.5, s1y = shoulderY + n1y * upperW * 0.5;
  const e1x = elbowX + nbx * midW * 0.52, e1y = elbowY + nby * midW * 0.52;
  const w1x = wristX + n2x * lowerW * 0.5, w1y = wristY + n2y * lowerW * 0.5;
  const w2x = wristX - n2x * lowerW * 0.5, w2y = wristY - n2y * lowerW * 0.5;
  const e2x = elbowX - nbx * midW * 0.52, e2y = elbowY - nby * midW * 0.52;
  const s2x = shoulderX - n1x * upperW * 0.5, s2y = shoulderY - n1y * upperW * 0.5;
  const uMidX = (shoulderX + elbowX) * 0.5, uMidY = (shoulderY + elbowY) * 0.5;
  const fMidX = elbowX + (wristX - elbowX) * 0.36, fMidY = elbowY + (wristY - elbowY) * 0.36;

  p.moveTo(s1x, s1y);
  p.quadraticCurveTo(uMidX + n1x * upBicep, uMidY + n1y * upBicep, e1x, e1y);
  p.quadraticCurveTo(fMidX + n2x * loFore, fMidY + n2y * loFore, w1x, w1y);
  p.lineTo(w2x, w2y);
  p.quadraticCurveTo(fMidX - n2x * loFore * 0.88, fMidY - n2y * loFore * 0.88, e2x, e2y);
  p.quadraticCurveTo(uMidX - n1x * upBicep * 0.88, uMidY - n1y * upBicep * 0.88, s2x, s2y);
  p.closePath();

  ctx.save();
  ctx.fillStyle = cangiantePalette
    ? createCangianteGradient(ctx, shoulderX, shoulderY, wristX, wristY, cangiantePalette)
    : sleeveCol;
  ctx.fill(p);

  // Subtle core shadow along underside of sleeve
  ctx.save();
  ctx.clip(p);
  ctx.beginPath();
  ctx.moveTo(shoulderX, shoulderY);
  ctx.lineTo(elbowX, elbowY);
  ctx.lineTo(wristX, wristY);
  ctx.lineTo(wristX - n2x * lowerW * 0.78, wristY - n2y * lowerW * 0.78);
  ctx.lineTo(elbowX - nbx * midW * 0.78, elbowY - nby * midW * 0.78);
  ctx.lineTo(shoulderX - n1x * upperW * 0.78, shoulderY - n1y * upperW * 0.78);
  ctx.closePath();
  ctx.fillStyle = shadingMode === "cangiante" ? "rgba(44, 12, 38, 0.30)" : shadeCol;
  ctx.fill();

  if (cuffCol) {
    ctx.strokeStyle = cuffCol;
    ctx.lineWidth = Math.max(7, lowerW * 0.42);
    ctx.beginPath();
    ctx.moveTo(wristX + n2x * lowerW * 0.65 - d2x * 4, wristY + n2y * lowerW * 0.65 - d2y * 4);
    ctx.lineTo(wristX - n2x * lowerW * 0.65 - d2x * 4, wristY - n2y * lowerW * 0.65 - d2y * 4);
    ctx.stroke();
  }
  ctx.restore();

  if (shadingMode === "sfumato") {
    ctx.lineWidth = 1.6;
    ctx.lineJoin = "round";
    ctx.strokeStyle = "rgba(52, 34, 28, 0.28)";
    ctx.stroke(p);
  } else {
    ctx.lineWidth = 2.2;
    ctx.lineJoin = "round";
    ctx.strokeStyle = inkCol;
    ctx.stroke(p);
    // Heavier variable-weight G-pen ink on the shadowed underside edge
    drawGPenStroke(ctx, [
      [s2x, s2y],
      [uMidX - n1x * upBicep * 0.84, uMidY - n1y * upBicep * 0.84],
      [e2x, e2y],
      [fMidX - n2x * loFore * 0.84, fMidY - n2y * loFore * 0.84],
      [w2x, w2y],
    ], 3.2, inkCol, true);
  }

  // Subtle internal elbow cloth crease (never pasted-on oval cap!)
  ctx.strokeStyle = "rgba(18, 14, 16, 0.42)";
  ctx.lineWidth = 2.0;
  ctx.beginPath();
  ctx.moveTo(elbowX - d1x * 4 - nbx * midW * 0.25, elbowY - d1y * 4 - nby * midW * 0.25);
  ctx.quadraticCurveTo(elbowX, elbowY, elbowX + d2x * 4 + nbx * midW * 0.22, elbowY + d2y * 4 + nby * midW * 0.22);
  ctx.stroke();

  const autoRot = Math.atan2(wristY - elbowY, wristX - elbowX) + Math.PI * 0.5;
  _drawTaishoHandShape(ctx, wristX, wristY, handScale, handRot ?? autoRot, skinCol, hand, handFlip, inkCol);

  ctx.restore();
  return {
    elbow: { x: elbowX, y: elbowY },
    wrist: { x: wristX, y: wristY },
  };
}

/**
 * Offscreen destination-out alpha dissolve with warm rim glow and streaming petals/embers.
 * Eliminates harsh black clip wedges when eroding or disintegrating a character silhouette.
 */
export function drawPetalDissolve(ctx, opts = {}, drawSubjectFn) {
  const {
    bounds = { x: 0, y: 0, w: 400, h: 400 },
    progress = 0.45,
    direction = "right",
    t = 0,
    petalCol = TAISHO_PAL.vermilion,
    emberCol = TAISHO_PAL.goldBright,
    seed = 707,
  } = opts;

  if (!drawSubjectFn) return;
  const cw = Math.max(2, Math.ceil(bounds.w));
  const ch = Math.max(2, Math.ceil(bounds.h));
  if (!_dissolveCanvas) {
    _dissolveCanvas = document.createElement("canvas");
  }
  if (_dissolveCanvas.width !== cw || _dissolveCanvas.height !== ch) {
    _dissolveCanvas.width = cw;
    _dissolveCanvas.height = ch;
  }
  const off = _dissolveCanvas.getContext("2d");
  off.clearRect(0, 0, cw, ch);
  off.save();
  off.translate(-bounds.x, -bounds.y);
  drawSubjectFn(off);
  off.restore();

  const p = Math.max(0, Math.min(1, progress));
  const feather = Math.max(76, cw * 0.28);
  const frontX = direction === "left"
    ? lerp_local(-feather * 0.5, cw + feather * 0.5, p)
    : lerp_local(cw + feather * 0.5, -feather * 0.5, p);

  // Soft destination-out gradient band + deterministic cellular flakes
  off.save();
  off.globalCompositeOperation = "destination-out";
  const g = direction === "left"
    ? off.createLinearGradient(frontX - feather * 0.55, 0, frontX + feather * 0.55, 0)
    : off.createLinearGradient(frontX + feather * 0.55, 0, frontX - feather * 0.55, 0);
  g.addColorStop(0, "rgba(0,0,0,1)");
  g.addColorStop(0.55, "rgba(0,0,0,0.68)");
  g.addColorStop(1, "rgba(0,0,0,0)");
  off.fillStyle = g;
  off.fillRect(0, 0, cw, ch);

  const flakeRng = (n) => {
    const s = Math.sin(n * 12.9898 + seed * 78.233) * 43758.5453;
    return s - Math.floor(s);
  };
  for (let i = 0; i < 24; i++) {
    const fy = flakeRng(i * 3.1) * ch;
    const fx = frontX + (flakeRng(i * 7.7) - 0.5) * feather * 1.15;
    const rx = 10 + flakeRng(i * 5.3) * 26 * (0.4 + p * 0.8);
    const ry = rx * (0.55 + flakeRng(i * 2.9) * 0.5);
    off.beginPath();
    off.ellipse(fx, fy, rx, ry, flakeRng(i) * Math.PI, 0, TAU);
    off.fill();
  }
  off.restore();

  // Subtle warm gold/vermilion rim glow along remaining dissolving silhouette edge
  if (p > 0.05) {
    off.save();
    off.globalCompositeOperation = "source-atop";
    const glow = direction === "left"
      ? off.createLinearGradient(frontX - feather * 0.25, 0, frontX + feather * 0.65, 0)
      : off.createLinearGradient(frontX + feather * 0.25, 0, frontX - feather * 0.65, 0);
    glow.addColorStop(0, "rgba(255, 224, 128, 0.52)");
    glow.addColorStop(0.45, "rgba(224, 59, 47, 0.34)");
    glow.addColorStop(1, "rgba(224, 59, 47, 0)");
    off.fillStyle = glow;
    off.fillRect(0, 0, cw, ch);
    off.restore();
  }

  ctx.drawImage(_dissolveCanvas, bounds.x, bounds.y);

  // Swirling tapered camellia petals & embers lifting off the erosion front
  const dirSign = direction === "left" ? -1 : 1;
  const count = Math.floor(22 + p * 34);
  for (let i = 0; i < count; i++) {
    const u = flakeRng(i * 11.3 + 4);
    const v = flakeRng(i * 17.9 + 9);
    const px = bounds.x + frontX + dirSign * (u * 210 * (0.35 + p * 0.9) - 24) + Math.sin(t * 2.4 + i) * 18;
    const py = bounds.y + ch * (0.12 + v * 0.78) - p * 46 - ((t * 22 + i * 19) % 44);
    const sz = 6 + flakeRng(i * 4.7) * 9;
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(t * (1.2 + u * 1.4) + i);
    ctx.globalAlpha = Math.max(0.25, 0.95 - u * 0.55);
    ctx.fillStyle = i % 3 === 0 ? emberCol : petalCol;
    ctx.beginPath();
    ctx.ellipse(0, 0, sz * 1.35, sz * 0.58, 0, 0, TAU);
    ctx.fill();
    ctx.restore();
  }
}

function lerp_local(a, b, t) {
  return a + (b - a) * t;
}

// Blink cues mark full closure in seconds; opening takes longer than closing.
export function eyelidClosure(t, cues = []) {
  let amount = 0;
  for (const cue of cues) {
    const dt = t - cue;
    amount = Math.max(amount, smoothstep(-0.075, 0, dt) * (1 - smoothstep(0.025, 0.155, dt)));
  }
  return amount;
}

// Paint in the caller's silhouette clip. Angle is in stage radians before camera roll.
function lightPlane(ctx, path, radius, centerY, light, dx, dy) {
  const { key = '#ffcf83', shadow = '#182451', rim = '#9beaff', strength = 0.7 } = light;
  ctx.save();
  ctx.globalAlpha *= clamp(strength);
  const ramp = ctx.createLinearGradient(-dx*radius, centerY-dy*radius, dx*radius, centerY+dy*radius);
  ramp.addColorStop(0, shadow);
  ramp.addColorStop(0.33, shadow);
  ramp.addColorStop(0.62, 'transparent');
  ctx.globalCompositeOperation = 'multiply';
  ctx.fillStyle = ramp;
  ctx.fill(path);
  ctx.globalCompositeOperation = 'screen';
  const glow = ctx.createRadialGradient(dx*radius, centerY+dy*radius, 0, dx*radius, centerY+dy*radius, radius*1.25);
  glow.addColorStop(0, key);
  glow.addColorStop(1, 'transparent');
  ctx.fillStyle = glow;
  ctx.fill(path);
  const edge = ctx.createLinearGradient(0, centerY, -dx*radius, centerY-dy*radius);
  edge.addColorStop(0, 'transparent');
  edge.addColorStop(1, rim);
  ctx.strokeStyle = edge;
  ctx.lineWidth = radius * 0.13;
  ctx.stroke(path);
  ctx.restore();
}

/** Portrait with world-space head, shoulder and chest anchors for drawTaishoArm. */
export function drawSculptedBust(ctx, opts = {}) {
  const {
    x = 0, y = 0,
    scale = 1.0,
    facing = 1,
    turn = 0.22,
    headTilt = 0,
    gazeX = 0.22,
    gazeY = 0,
    expression = "tender",
    ageAmt = 0,
    frostAmt = 0,
    skin = "#F2DCC2",
    skinShadow = "rgba(18, 14, 16, 0.20)",
    eyeCol = "#5884A8",
    lipCol = null,
    hair = "#3B2219",
    hairHi = null,
    hairStyle = "parted",
    outfit = "shirt_suspenders",
    outfitCol = "#EAE0C8",
    accentCol = "#593924",
    bodyH = 440,
    fadeBottom = 0,
    t = 0,
    eyeGlow = 1.0,
    acting = null,
    anatomy = {}, dynamics = null, speech = null,
    light = null,
    rimCol = null,
    shadingMode = "chiaroscuro",
    cangiantePalette = null,
  } = opts;

  const bobY = opts.headOnly ? 0 : Math.sin(t * 2.1 + x * 0.01) * 2.8;
  const blink = acting ? clamp(eyelidClosure(t, acting.blinks) + (acting.squint ?? 0)) : 0;
  const angle = light?.angle ?? -0.45;
  const lx = Math.cos(angle) * facing, ly = Math.sin(angle);
  const hx = lx * Math.cos(headTilt) + ly * Math.sin(headTilt);
  const hy = ly * Math.cos(headTilt) - lx * Math.sin(headTilt);
  const lightMix = light ? clamp(light.strength ?? 0.7) : 0;
  const effTurn = Math.max(-0.45, Math.min(0.45, turn));
  const ink = TAISHO_PAL.sumi;

  ctx.save();
  ctx.translate(x, y + bobY);
  ctx.scale(scale * facing, scale);

  const shHalf = outfit === "doom_armor" ? 124 : outfit === "kang_armor" ? 118 : outfit === "vintage_dress" ? 88 : 104;
  if (!opts.headOnly) {
  // 1) Back hair behind shoulders (e.g., 1940s wavy curls — never covers chest!)
  if (hairStyle === "victory_rolls") {
    const bh = new Path2D();
    bh.moveTo(-48, -44);
    bh.quadraticCurveTo(-72, 16, -58, 66);
    bh.quadraticCurveTo(-38, 76, -28, 52);
    bh.lineTo(28, 52);
    bh.quadraticCurveTo(38, 76, 58, 66);
    bh.quadraticCurveTo(72, 16, 48, -44);
    bh.closePath();
    ctx.fillStyle = hair;
    ctx.fill(bh);
    ctx.lineWidth = 3.0;
    ctx.strokeStyle = ink;
    ctx.stroke(bh);
  }

  // 2) Neck drawn strictly BEHIND torso and collar!
  ctx.save();
  ctx.rotate(headTilt);
  const np = new Path2D();
  np.moveTo(-22, 18);
  np.lineTo(-26, 76);
  np.lineTo(26, 76);
  np.lineTo(22, 18);
  np.closePath();
  ctx.fillStyle = frostAmt > 0.25 ? "#AEC1CB" : skin;
  ctx.fill(np);
  ctx.fillStyle = skinShadow;
  ctx.fill(np);
  ctx.strokeStyle = ink;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(-22, 22); ctx.lineTo(-25, 64);
  ctx.moveTo(22, 22);  ctx.lineTo(25, 64);
  ctx.stroke();
  ctx.restore();

  // 3) Torso & curved collar OVER neck base (extended by default so torsos never float mid-frame)
  const tp = new Path2D();
  tp.moveTo(-shHalf * 0.90, bodyH);
  tp.quadraticCurveTo(-shHalf * 1.04, 86, -shHalf * 0.60, 56);
  tp.lineTo(shHalf * 0.60, 56);
  tp.quadraticCurveTo(shHalf * 1.04, 86, shHalf * 0.90, bodyH);
  tp.closePath();

  const applyTorsoShadeAndFade = (pathObj, shadeAlpha = 0.22) => {
    const useCang = shadingMode === "cangiante" || Boolean(cangiantePalette);
    ctx.save();
    ctx.clip(pathObj);
    if (cangiantePalette) {
      ctx.save();
      ctx.globalAlpha = 0.62;
      ctx.fillStyle = createCangianteGradient(ctx, -shHalf, 56, shHalf, Math.min(bodyH, 320), cangiantePalette);
      ctx.fillRect(-shHalf * 1.2, 50, shHalf * 2.4, bodyH);
      ctx.restore();
    }
    const tg = ctx.createLinearGradient(-shHalf, 56, shHalf * 0.6, bodyH);
    if (useCang) {
      tg.addColorStop(0, "rgba(44, 12, 38, 0.34)");
      tg.addColorStop(0.46, "rgba(74, 24, 52, 0.14)");
      tg.addColorStop(1, "rgba(244, 185, 86, 0.08)");
    } else if (shadingMode === "tenebrism") {
      tg.addColorStop(0, "rgba(6, 4, 8, 0.66)");
      tg.addColorStop(0.48, "rgba(10, 6, 12, 0.32)");
      tg.addColorStop(1, "rgba(18, 14, 16, 0)");
    } else {
      tg.addColorStop(0, `rgba(18, 14, 16, ${shadeAlpha})`);
      tg.addColorStop(0.46, `rgba(18, 14, 16, ${shadeAlpha * 0.35})`);
      tg.addColorStop(1, "rgba(18, 14, 16, 0)");
    }
    ctx.fillStyle = tg;
    ctx.fillRect(-shHalf * 1.2, 50, shHalf * 2.4, bodyH);
    if (lightMix) lightPlane(ctx, pathObj, shHalf, 112, light, lx, ly);
    if (opts.materials) drawInkMaterial(ctx,pathObj,{x:-shHalf,y:50,w:2*shHalf,h:bodyH},outfit.endsWith('_armor')?'steel':'cloth',{
      angle:Math.atan2(ly,lx),detail:opts.detail,...opts.materials,
    });
    if (shadingMode !== "sfumato") {
      drawContourHatch(ctx, -shHalf * 0.88, 92, -shHalf * 0.78, Math.min(bodyH - 20, 260), 9, {
        len: 30, curve: 6.0, weight: 1.25,
        color: useCang ? "rgba(44, 12, 38, 0.24)" : "rgba(18, 14, 16, 0.26)",
        side: 1, seed: 8.3,
      });
    }
    if (fadeBottom > 0) {
      const fy0 = Math.max(80, bodyH * (1 - fadeBottom));
      const fg = ctx.createLinearGradient(0, fy0, 0, bodyH);
      fg.addColorStop(0, "rgba(18, 14, 16, 0)");
      fg.addColorStop(1, "rgba(18, 14, 16, 0.82)");
      ctx.fillStyle = fg;
      ctx.fillRect(-shHalf * 1.2, fy0, shHalf * 2.4, bodyH - fy0 + 2);
    }
    ctx.restore();
    if (shadingMode === "sfumato") {
      ctx.save();
      ctx.globalAlpha = 0.28;
      ctx.lineWidth = 1.6;
      ctx.strokeStyle = "#3A241E";
      ctx.stroke(pathObj);
      ctx.restore();
    } else {
      // Thin outer stroke + heavy shadowed-side G-pen ink contour
      ctx.lineWidth = 1.8;
      ctx.strokeStyle = ink;
      ctx.stroke(pathObj);
      drawGPenStroke(ctx, [
        [-shHalf * 0.60, 56],
        [-shHalf * 0.94, 96],
        [-shHalf * 0.94, Math.min(bodyH, 220)],
        [-shHalf * 0.90, bodyH],
      ], 3.4, ink, true);
    }
  };

  if (outfit === "doom_armor") {
    ctx.fillStyle = TAISHO_PAL.darkPine;
    ctx.fill(tp);
    const ap = new Path2D();
    ap.moveTo(-66, bodyH); ap.lineTo(-60, 68); ap.lineTo(60, 68); ap.lineTo(66, bodyH); ap.closePath();
    const ag = ctx.createLinearGradient(-66, 68, 66, bodyH);
    ag.addColorStop(0, "#7E8693"); ag.addColorStop(0.5, "#484F5A"); ag.addColorStop(1, "#22262E");
    ctx.fillStyle = ag; ctx.fill(ap);
    ctx.lineWidth = 1.8; ctx.strokeStyle = ink; ctx.stroke(ap);
    const tb = new Path2D();
    tb.moveTo(-36, bodyH); tb.lineTo(-28, 86); tb.lineTo(28, 86); tb.lineTo(36, bodyH); tb.closePath();
    ctx.fillStyle = "#0F241B"; ctx.fill(tb); ctx.stroke(tb);
    ctx.strokeStyle = TAISHO_PAL.gold; ctx.lineWidth = 4.2;
    ctx.beginPath(); ctx.moveTo(-52, 94); ctx.quadraticCurveTo(0, 122, 52, 94); ctx.stroke();
    for (const dir of [-1, 1]) {
      ctx.beginPath(); ctx.arc(dir * 56, 90, 15, 0, TAU);
      ctx.fillStyle = TAISHO_PAL.gold; ctx.fill();
      ctx.lineWidth = 2.0; ctx.strokeStyle = ink; ctx.stroke();
    }
    drawGPenStroke(ctx, [[-82, 74], [-78, 168], [-86, Math.min(bodyH, 260)]], 2.4, "rgba(18, 14, 16, 0.45)", true);
    drawGPenStroke(ctx, [[82, 74], [78, 168], [86, Math.min(bodyH, 260)]], 2.0, "rgba(18, 14, 16, 0.35)", true);
    applyTorsoShadeAndFade(tp, 0.24);
  } else if (outfit === "strange_cloak") {
    const cl = new Path2D();
    cl.moveTo(-112, bodyH);
    cl.quadraticCurveTo(-116, 68, -74, 22);
    cl.lineTo(-64, -22);
    cl.lineTo(-32, 20);
    cl.lineTo(32, 20);
    cl.lineTo(64, -22);
    cl.lineTo(74, 22);
    cl.quadraticCurveTo(116, 68, 112, bodyH);
    cl.closePath();
    ctx.fillStyle = outfitCol || TAISHO_PAL.lacquerRed;
    ctx.fill(cl);
    const tu = new Path2D();
    tu.moveTo(-58, bodyH); tu.lineTo(-50, 56); tu.lineTo(50, 56); tu.lineTo(58, bodyH); tu.closePath();
    ctx.fillStyle = accentCol || "#1E2942"; ctx.fill(tu);
    ctx.lineWidth = 1.8; ctx.strokeStyle = ink; ctx.stroke(tu);
    const col = new Path2D();
    col.moveTo(-46, 54); col.quadraticCurveTo(0, 86, 46, 54);
    col.lineTo(52, 70); col.quadraticCurveTo(0, 102, -52, 70); col.closePath();
    ctx.fillStyle = "#2E3F62"; ctx.fill(col); ctx.stroke(col);
    ctx.beginPath(); ctx.arc(0, 102, 15, 0, TAU);
    ctx.fillStyle = TAISHO_PAL.gold; ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, 102, 8, 4, 0, 0, TAU);
    ctx.fillStyle = "#4EE88C"; ctx.fill();
    drawGPenStroke(ctx, [[-82, 42], [-90, 156], [-80, Math.min(bodyH, 280)]], 2.8, "rgba(18, 14, 16, 0.42)", true);
    drawGPenStroke(ctx, [[82, 42], [90, 156], [80, Math.min(bodyH, 280)]], 2.2, "rgba(18, 14, 16, 0.32)", true);
    applyTorsoShadeAndFade(cl, 0.22);
  } else if (outfit === "kang_armor") {
    ctx.fillStyle = "#244237"; ctx.fill(tp);
    ctx.fillStyle = "#413054";
    ctx.fillRect(-52, 62, 104, 28);
    ctx.lineWidth = 1.8; ctx.strokeStyle = ink;
    ctx.strokeRect(-52, 62, 104, 28);
    drawGPenStroke(ctx, [[-64, 100], [-30, 142], [0, 150], [30, 142], [64, 100]], 2.2, "rgba(18, 14, 16, 0.42)", true);
    applyTorsoShadeAndFade(tp, 0.24);
  } else if (outfit === "ww2_cap") {
    ctx.fillStyle = "#222B3C"; ctx.fill(tp);
    ctx.fillStyle = "#DDDAD2";
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const rad = i % 2 === 0 ? 22 : 9;
      if (i === 0) ctx.moveTo(Math.cos(a) * rad, 130 + Math.sin(a) * rad);
      else ctx.lineTo(Math.cos(a) * rad, 130 + Math.sin(a) * rad);
    }
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#8F1D22"; ctx.fillRect(-36, 186, 15, bodyH - 186); ctx.fillRect(21, 186, 15, bodyH - 186);
    ctx.fillStyle = "#EFE5CF"; ctx.fillRect(-21, 186, 15, bodyH - 186); ctx.fillRect(6, 186, 15, bodyH - 186);
    ctx.fillStyle = "#4F311E"; ctx.fillRect(-54, 56, 16, bodyH - 56); ctx.fillRect(38, 56, 16, bodyH - 56);
    const col = new Path2D();
    col.moveTo(-44, 56); col.quadraticCurveTo(0, 86, 44, 56);
    col.lineTo(48, 72); col.quadraticCurveTo(0, 102, -48, 72); col.closePath();
    ctx.fillStyle = "#374660"; ctx.fill(col);
    ctx.lineWidth = 1.8; ctx.strokeStyle = ink; ctx.stroke(col);
    drawGPenStroke(ctx, [[-68, 92], [-62, 162], [-56, 204]], 2.2, "rgba(18, 14, 16, 0.38)", true);
    drawGPenStroke(ctx, [[68, 92], [62, 162], [56, 204]], 1.8, "rgba(18, 14, 16, 0.30)", true);
    applyTorsoShadeAndFade(tp, 0.24);
  } else if (outfit === "vintage_dress") {
    ctx.fillStyle = outfitCol || "#8F1D22"; ctx.fill(tp);
    const sw = new Path2D();
    sw.moveTo(-36, 56); sw.quadraticCurveTo(0, 94, 36, 56); sw.quadraticCurveTo(0, 66, -36, 56); sw.closePath();
    ctx.fillStyle = skin; ctx.fill(sw);
    ctx.lineWidth = 1.8; ctx.strokeStyle = ink; ctx.stroke(sw);
    for (let i = -3; i <= 3; i++) {
      ctx.fillStyle = "#FAF5E8";
      ctx.beginPath(); ctx.arc(i * 8.5, 72 - Math.abs(i) * 2.1, 2.8, 0, TAU); ctx.fill();
    }
    drawGPenStroke(ctx, [[-56, 106], [-34, 144], [-18, 188]], 2.2, "rgba(18, 14, 16, 0.36)", true);
    drawGPenStroke(ctx, [[56, 106], [34, 144], [18, 188]], 1.8, "rgba(18, 14, 16, 0.28)", true);
    applyTorsoShadeAndFade(tp, 0.26);
  } else {
    // "shirt_suspenders"
    ctx.fillStyle = outfitCol || "#EAE0C8"; ctx.fill(tp);
    ctx.fillStyle = accentCol || "#593924";
    ctx.fillRect(-54, 62, 17, bodyH - 62);
    ctx.fillRect(37, 62, 17, bodyH - 62);
    ctx.strokeStyle = ink; ctx.lineWidth = 1.8;
    ctx.strokeRect(-54, 62, 17, bodyH - 62);
    ctx.strokeRect(37, 62, 17, bodyH - 62);
    drawGPenStroke(ctx, [[-26, 108], [-12, 152], [-4, 198]], 2.0, "rgba(18, 14, 16, 0.30)", true);
    drawGPenStroke(ctx, [[26, 108], [14, 150], [8, 192]], 1.6, "rgba(18, 14, 16, 0.24)", true);
    drawGPenStroke(ctx, [[-76, 86], [-62, 128], [-58, 168]], 2.2, "rgba(18, 14, 16, 0.34)", true);
    const lc = new Path2D();
    lc.moveTo(-26, 52); lc.quadraticCurveTo(-5, 86, 0, 90); lc.lineTo(-42, 86); lc.lineTo(-54, 58); lc.closePath();
    ctx.fillStyle = outfitCol || "#EAE0C8"; ctx.fill(lc);
    ctx.lineWidth = 1.8; ctx.stroke(lc);
    const rc = new Path2D();
    rc.moveTo(26, 52); rc.quadraticCurveTo(5, 86, 0, 90); rc.lineTo(42, 86); rc.lineTo(54, 58); rc.closePath();
    ctx.fillStyle = outfitCol || "#EAE0C8"; ctx.fill(rc); ctx.stroke(rc);
    applyTorsoShadeAndFade(tp, 0.20);
  }

  }
  // 4) Head (100% Path2D-isolated — ZERO accidental cheek smudges!)
  ctx.save();
  ctx.rotate(headTilt);

  if (hairStyle === "doom_cowl") {
    const hd = new Path2D();
    hd.moveTo(-74, 62);
    hd.quadraticCurveTo(-84, -42, -56, -100);
    hd.quadraticCurveTo(0, -128, 56, -100);
    hd.quadraticCurveTo(84, -42, 74, 62);
    hd.lineTo(44, 56);
    hd.quadraticCurveTo(54, -24, 40, -76);
    hd.quadraticCurveTo(0, -98, -40, -76);
    hd.quadraticCurveTo(-54, -24, -44, 56);
    hd.closePath();
    ctx.fillStyle = TAISHO_PAL.darkPine; ctx.fill(hd);
    ctx.lineWidth = 3.8; ctx.strokeStyle = ink; ctx.stroke(hd);
    ctx.beginPath(); ctx.ellipse(0, -24, 48, 64, 0, 0, TAU);
    ctx.fillStyle = "#090B0E"; ctx.fill();

    const mk = new Path2D();
    mk.moveTo(-38, -66); mk.quadraticCurveTo(0, -84, 38, -66);
    mk.lineTo(42, -8); mk.lineTo(28, 42);
    mk.quadraticCurveTo(0, 54, -28, 42); mk.lineTo(-42, -8); mk.closePath();
    const mg = ctx.createLinearGradient(-42, -66, 42, 46);
    mg.addColorStop(0, "#8E96A2"); mg.addColorStop(0.45, "#4A515C"); mg.addColorStop(1, "#21252C");
    ctx.fillStyle = mg; ctx.fill(mk);
    ctx.lineWidth = 3.2; ctx.strokeStyle = ink; ctx.stroke(mk);
    drawGPenStroke(ctx, [[effTurn * 8, -76], [effTurn * 8, -14]], 2.4, ink, false);

    for (const dir of [-1, 1]) {
      const ex = dir * 19 + effTurn * 10;
      ctx.beginPath();
      ctx.moveTo(ex - dir * 10, -31); ctx.lineTo(ex + dir * 11, -39);
      ctx.lineTo(ex + dir * 9, -22); ctx.lineTo(ex - dir * 8, -20);
      ctx.closePath(); ctx.fillStyle = "#090B0E"; ctx.fill();
      if (eyeGlow > 0.05) {
        ctx.save();
        ctx.globalCompositeOperation = "screen";
        ctx.fillStyle = `rgba(58, 224, 126, ${0.80 * eyeGlow})`;
        ctx.beginPath(); ctx.ellipse(ex, -29, 8.5, 4.0, dir * -0.16, 0, TAU); ctx.fill();
        ctx.fillStyle = `rgba(255, 255, 240, ${0.96 * eyeGlow})`;
        ctx.beginPath(); ctx.ellipse(ex, -29, 4.2, 2.0, dir * -0.16, 0, TAU); ctx.fill();
        ctx.restore();
      }
    }
    for (let i = -3; i <= 3; i++) {
      ctx.fillStyle = "#101216";
      ctx.fillRect(effTurn * 8 + i * 7.0 - 1.7, 12, 3.4, 21 - Math.abs(i) * 2);
    }
  } else if (hairStyle === "kang_helm") {
    const kh = new Path2D();
    kh.moveTo(-54, 44); kh.lineTo(-58, -42);
    kh.quadraticCurveTo(-56, -104, 0, -108);
    kh.quadraticCurveTo(56, -104, 58, -42);
    kh.lineTo(54, 44); kh.closePath();
    ctx.fillStyle = "#413054"; ctx.fill(kh);
    ctx.lineWidth = 3.6; ctx.strokeStyle = ink; ctx.stroke(kh);

    const kf = new Path2D();
    kf.moveTo(-36 + effTurn * 6, -56); kf.lineTo(36 + effTurn * 6, -56);
    kf.lineTo(32 + effTurn * 6, 22);
    kf.quadraticCurveTo(effTurn * 6, 42, -32 + effTurn * 6, 22);
    kf.closePath();
    ctx.fillStyle = skin || "#9D6F4E"; ctx.fill(kf);
    ctx.lineWidth = 2.8; ctx.strokeStyle = ink; ctx.stroke(kf);

    ctx.strokeStyle = "#6DE6F5"; ctx.lineWidth = 4.0;
    for (const dir of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(dir * 21 + effTurn * 8, -52);
      ctx.lineTo(dir * 22 + effTurn * 8, 25);
      ctx.stroke();
    }
    for (const dir of [-1, 1]) {
      ctx.beginPath();
      ctx.ellipse(dir * 15 + effTurn * 8, -24, 9.2, 4.3, 0, 0, TAU);
      ctx.fillStyle = "#6DE6F5"; ctx.fill();
      ctx.lineWidth = 1.9; ctx.strokeStyle = ink; ctx.stroke();
    }
    drawGPenStroke(ctx, [[effTurn * 10, -22], [effTurn * 10, -2], [effTurn * 10 - 3, 4]], 2.0, "rgba(18,14,16,0.68)", true);
    ctx.strokeStyle = ink; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.moveTo(-12 + effTurn * 6, 17); ctx.quadraticCurveTo(effTurn * 6, 12, 12 + effTurn * 6, 17); ctx.stroke();
  } else {
    // Organic human head with 3/4 ear tuck
    for (const dir of [-1, 1]) {
      const visibility = acting ? 1 - smoothstep(0.12, 0.32, dir * effTurn) : Number(dir * effTurn <= 0.22);
      if (!visibility) continue;
      ctx.beginPath();
      ctx.ellipse(dir * (49 - 18*(1-visibility)) - effTurn * 8, -26, 8.5*visibility, 15.5, dir * 0.12, 0, TAU);
      ctx.fillStyle = frostAmt > 0.25 ? "#C2D3DB" : skin;
      ctx.fill();
      ctx.fillStyle = skinShadow; ctx.fill();
      if (opts.faceShade && dir * hx < 0) {
        ctx.fillStyle = `rgba(48, 24, 30, ${0.2 + 0.45 * clamp(opts.faceShade.depth ?? 0.5)})`; ctx.fill();
      }
      ctx.lineWidth = 2.4; ctx.strokeStyle = ink; ctx.stroke();
    }

    const jw = hairStyle === "victory_rolls" ? 43 : 49;
    const jaw = (jw-14)*clamp(anatomy.jawWidth ?? 1, 0.72, 1.24);
    const chin = 42*clamp(anatomy.chinLength ?? 1, 0.85, 1.16);
    const nose = clamp(anatomy.noseLength ?? 1, 0.8, 1.2);
    const jp = new Path2D();
    jp.moveTo(-jw, -52);
    jp.quadraticCurveTo(-jw - 3, -94, 0, -96);
    jp.quadraticCurveTo(jw + 3, -94, jw, -52);
    jp.lineTo(jw - 5 - effTurn * 4, -2);
    jp.quadraticCurveTo(jaw + effTurn * 8, chin-8, effTurn * 10, chin);
    jp.quadraticCurveTo(-jaw + effTurn * 6, chin-8, -(jw - 5) - effTurn * 2, -2);
    jp.closePath();
    ctx.fillStyle = frostAmt > 0.25 ? "#D4E5EC" : skin;
    ctx.fill(jp);

    ctx.save();
    ctx.clip(jp);
    // Mode-aware directional facial modeling (chiaroscuro | cangiante | sfumato | tenebrism)
    const fg = ctx.createLinearGradient(-jw - 2, -26, jw * 0.55, 22);
    if (shadingMode === "cangiante") {
      fg.addColorStop(0, "rgba(88, 34, 62, 0.34)");
      fg.addColorStop(0.45, "rgba(196, 118, 92, 0.12)");
      fg.addColorStop(1, "rgba(255, 241, 220, 0.14)");
    } else if (shadingMode === "tenebrism") {
      fg.addColorStop(0, "rgba(6, 4, 8, 0.68)");
      fg.addColorStop(0.48, "rgba(12, 8, 14, 0.24)");
      fg.addColorStop(1, "rgba(255, 214, 148, 0.10)");
    } else if (shadingMode === "sfumato") {
      fg.addColorStop(0, "rgba(72, 42, 36, 0.28)");
      fg.addColorStop(0.50, "rgba(130, 84, 64, 0.10)");
      fg.addColorStop(1, "rgba(252, 236, 212, 0.12)");
    } else {
      fg.addColorStop(0, "rgba(18, 14, 16, 0.30)");
      fg.addColorStop(0.45, "rgba(18, 14, 16, 0.10)");
      fg.addColorStop(1, "rgba(255, 240, 210, 0)");
    }
    ctx.save();
    ctx.globalAlpha *= opts.faceShade ? 0 : 1 - lightMix;
    ctx.fillStyle = fg; ctx.fillRect(-62, -102, 124, 152);
    ctx.restore();
    if (opts.faceShade) {
      const {strokes = 1, ...shade} = opts.faceShade;
      drawFaceShade(ctx, jp, {jw, chin, turn: effTurn, side: hx < 0 ? 1 : -1}, {...shade, strokes: strokes * (opts.detail ?? 1)});
    } else if (lightMix) lightPlane(ctx, jp, jw, -26, light, hx, hy);
    if (opts.faceShade) {
      // drawFaceShade already models the cheek
    } else if (shadingMode === "sfumato") {
      // Soft smoky radial cheek & brow glazes (da Vinci edge-dissolving modeling)
      const g1 = ctx.createRadialGradient(-24, -12, 4, -24, -12, 38);
      g1.addColorStop(0, "rgba(72, 40, 34, 0.22)");
      g1.addColorStop(1, "rgba(72, 40, 34, 0)");
      ctx.fillStyle = g1; ctx.fillRect(-64, -56, 84, 84);
      const g2 = ctx.createRadialGradient(22, -46, 4, 22, -46, 42);
      g2.addColorStop(0, "rgba(255, 240, 214, 0.24)");
      g2.addColorStop(1, "rgba(255, 240, 214, 0)");
      ctx.fillStyle = g2; ctx.fillRect(-20, -96, 88, 96);
    } else {
      // Sculpted cheekbone hollow shadow plane for 3D graphic-novel facial structure
      ctx.fillStyle = shadingMode === "cangiante" ? "rgba(88, 34, 62, 0.16)" : "rgba(18, 14, 16, 0.14)";
      ctx.beginPath();
      ctx.moveTo(-jw + 3, -10);
      ctx.quadraticCurveTo(-24, -4, -20, 14);
      ctx.quadraticCurveTo(-31, 22, -jw + 4, 12);
      ctx.closePath();
      ctx.fill();
      // Fine curved Maruo cheekbone & jaw contour-hatching (uses exact drawContourHatch keys!)
      drawContourHatch(ctx, -jw + 2, -6, -26, 28, 6, {
        len: 10, curve: 3.0, weight: 0.9,
        color: shadingMode === "cangiante" ? "rgba(74, 26, 52, 0.20)" : "rgba(18, 14, 16, 0.16)",
        side: 1, seed: 19.3,
      });
    }
    ctx.restore();
    if (opts.engraving) {
      drawEngraving(ctx, jp, {x:-jw-3, y:-96, w:2*jw+6, h:96+chin}, {
        angle: opts.light?.angle, detail: opts.detail, ...opts.engraving,
      });
    }
    if (shadingMode === "sfumato") {
      ctx.lineWidth = 1.5; ctx.strokeStyle = "rgba(52, 34, 28, 0.32)"; ctx.stroke(jp);
    } else {
      // Thin outer contour + heavy tapered G-pen ink along shadowed left jawline & chin
      ctx.lineWidth = 1.8; ctx.strokeStyle = ink; ctx.stroke(jp);
      drawGPenStroke(ctx, [
        [-jw, -22],
        [-(jw - 5) - effTurn * 2, -2],
        [-jaw + effTurn * 6, chin-16],
        [effTurn * 10, chin],
      ], 3.8, ink, true);
      if (shadingMode === "tenebrism") {
        drawGPenStroke(ctx, [
          [jw - 2, -32],
          [jw - 5 - effTurn * 4, -2],
          [jaw + effTurn * 8, chin-14],
          [effTurn * 10 + 4, chin-1],
        ], 3.0, "rgba(255, 214, 148, 0.85)", true);
      }
    }

    // Hair / Helmet styles
    if (hairStyle === "ww2_helmet") {
      const hm = new Path2D();
      hm.moveTo(-53, -42); hm.quadraticCurveTo(-56, -106, 0, -108);
      hm.quadraticCurveTo(56, -106, 53, -42); hm.lineTo(45, -24); hm.lineTo(40, -50);
      hm.quadraticCurveTo(0, -62, -40, -50); hm.lineTo(-45, -24); hm.closePath();
      ctx.fillStyle = "#222B3C"; ctx.fill(hm);
      ctx.lineWidth = 2.0; ctx.strokeStyle = ink; ctx.stroke(hm);
      ctx.fillStyle = "#EFE5CF"; ctx.font = "900 24px Georgia, serif";
      ctx.textAlign = "center"; ctx.fillText("A", effTurn * 10, -72);
      for (const dir of [-1, 1]) {
        ctx.fillStyle = "rgba(239, 229, 207, 0.88)";
        ctx.beginPath();
        ctx.moveTo(dir * 30 + effTurn * 6, -64);
        ctx.lineTo(dir * 48 + effTurn * 4, -70);
        ctx.lineTo(dir * 46 + effTurn * 4, -56);
        ctx.closePath(); ctx.fill();
      }
      ctx.strokeStyle = "#4F311E"; ctx.lineWidth = 4.4;
      ctx.beginPath(); ctx.moveTo(-45, -12); ctx.quadraticCurveTo(effTurn * 8, 45, 45, -12); ctx.stroke();
    } else if (hairStyle === "victory_rolls") {
      const vr = new Path2D();
      vr.moveTo(-44, -32); vr.quadraticCurveTo(-58, -76, -34, -104);
      vr.quadraticCurveTo(-8, -116, 18, -104); vr.quadraticCurveTo(54, -98, 48, -50);
      vr.quadraticCurveTo(44, -32, 36, -36); vr.quadraticCurveTo(32, -64, 4, -68);
      vr.quadraticCurveTo(-26, -72, -38, -42); vr.closePath();
      ctx.fillStyle = hair; ctx.fill(vr);
      ctx.lineWidth = 2.0; ctx.strokeStyle = ink; ctx.stroke(vr);
      // Individual tapered hair locks & rim highlight strands
      for (const [x0, y0, x1, y1, w] of [
        [-40, -68, -28, -46, 4.2],
        [-22, -88, -14, -62, 4.4],
        [4, -92, 10, -64, 4.0],
        [28, -86, 36, -54, 4.2],
      ]) {
        drawGPenStroke(ctx, [[x0, y0], [(x0 + x1) * 0.5 - 2, (y0 + y1) * 0.5], [x1, y1]], w, hair, true);
      }
      drawGPenStroke(ctx, [[-34, -92], [-18, -100], [-6, -88]], 2.1, hairHi || "rgba(250, 244, 230, 0.28)", true);
      drawGPenStroke(ctx, [[12, -96], [34, -90], [42, -70]], 1.9, hairHi || "rgba(250, 244, 230, 0.24)", true);
    } else if (hairStyle === "strange_temples") {
      const sh = new Path2D();
      sh.moveTo(-46, -34); sh.quadraticCurveTo(-56, -98, 0, -108);
      sh.quadraticCurveTo(56, -98, 46, -34);
      sh.quadraticCurveTo(38, -64, 0, -68); sh.quadraticCurveTo(-38, -64, -46, -34); sh.closePath();
      ctx.fillStyle = hair; ctx.fill(sh);
      ctx.lineWidth = 2.0; ctx.strokeStyle = ink; ctx.stroke(sh);
      for (const [x0, y0, x1, y1, w] of [
        [-34, -76, -24, -56, 4.6],
        [-12, -86, -4, -62, 4.8],
        [10, -86, 18, -62, 4.6],
        [30, -76, 36, -54, 4.2],
      ]) {
        drawGPenStroke(ctx, [[x0, y0], [(x0 + x1) * 0.5, (y0 + y1) * 0.5], [x1, y1]], w, hair, true);
      }
      for (const dir of [-1, 1]) {
        drawGPenStroke(ctx, [[dir * 38, -56], [dir * 47, -32], [dir * 41, -14]], 5.8, hairHi || "#CFCAC0", true);
      }
      drawGPenStroke(ctx, [[-24, -96], [4, -102], [28, -90]], 1.8, "rgba(250, 244, 230, 0.24)", true);
    } else if (opts.hairLocks) {
      drawHairLocks(ctx, jp, {hair: ageAmt > 0.45 ? "#B5B2A8" : hair, light: hx < 0 ? -1 : 1, t, dynamics, detail: opts.detail},
        opts.hairLocks === true ? {} : opts.hairLocks);
    } else {
      // Swept parted 1940s hair
      const hairBase = ageAmt > 0.45 ? "#B5B2A8" : hair;
      const hairDk = ageAmt > 0.45 ? "#7C7970" : (hairHi || "#8C6B37");
      const pt = new Path2D();
      pt.moveTo(-52, -36); pt.quadraticCurveTo(-62, -92, -16, -110);
      pt.quadraticCurveTo(32, -118, 56, -80); pt.quadraticCurveTo(61, -52, 49, -30);
      pt.quadraticCurveTo(39, -58, 12, -66); pt.quadraticCurveTo(-18, -72, -42, -48); pt.closePath();
      ctx.fillStyle = hairBase; ctx.fill(pt);
      if (opts.materials) drawInkMaterial(ctx,pt,{x:-56,y:-114,w:112,h:78},'hair',{
        angle:Math.atan2(hy,hx),detail:opts.detail,...opts.materials,
      });
      ctx.lineWidth = 2.0; ctx.strokeStyle = ink; ctx.stroke(pt);
      // Individual tapered bangs & swept locks breaking up the hairline
      for (const [x0, y0, x1, y1, w] of [
        [-44, -68, -32, -44, 4.6],
        [-24, -84, -12, -56, 4.8],
        [-2, -90, 12, -60, 4.6],
        [20, -86, 36, -54, 4.4],
        [38, -70, 48, -42, 4.0],
      ]) {
        if (dynamics) {
          const lock = Array.from({length:9}, (_,i) => {
            const u = i/8;
            return [x0+(x1-x0)*u+4*Math.sin(u*PI)+13*sway(t,u,dynamics,x0*0.1), y0+(y1-y0+5)*u];
          });
          drawGPenStroke(ctx, lock, w*2, hairBase, true);
          drawGPenStroke(ctx, lock.slice(1,7), 1.2, hairDk, true);
        } else {
          drawGPenStroke(ctx, [[x0, y0], [(x0 + x1) * 0.5 + 2, (y0 + y1) * 0.5], [x1, y1]], w, hairBase, true);
        }
      }
      drawGPenStroke(ctx, [[-14, -102], [18, -92], [44, -66]], 2.1, hairDk, true);
      drawGPenStroke(ctx, [[-34, -88], [-6, -80], [20, -66]], 1.8, "rgba(250, 244, 230, 0.26)", true);
    }

    // Sculpted Taishō Almond Eyes with upper sclera shadow, lid-clipped iris & heavy tapered lash ribbons!
    const eyeY = -30 + clamp(anatomy.eyeHeight ?? 0,-3,3);
    for (const dir of [-1, 1]) {
      const ex = dir * (hairStyle === "victory_rolls" ? 16 : 19) * clamp(anatomy.eyeSpacing ?? 1, 0.85, 1.15) + effTurn * 10;
      const ew = acting ? 11.8 - 1.6*smoothstep(0.04, 0.3, dir*effTurn) : (dir * effTurn > 0.15 ? 10.2 : 11.8);
      const eh = (expression === "shocked" ? 8.2 : expression === "tender" ? 5.6 : 6.0) * (1-blink);
      const fold = 4 * blink;
      if (anatomy.browDepth) {
        ctx.save(); ctx.clip(jp);
        const shade = ctx.createRadialGradient(ex,eyeY-6,1,ex,eyeY-6,18);
        shade.addColorStop(0,`rgba(62,26,28,${0.44*clamp(anatomy.browDepth)})`);
        shade.addColorStop(1,'rgba(62,26,28,0)');
        ctx.fillStyle=shade; ctx.fillRect(ex-19,eyeY-25,38,38);
        const detail = opts.detail ?? 1;
        if (detail > 0 && dir*hx<0 && !opts.faceShade) {
          for (const pass of [-1,1]) {
            for(let n=0;n<Math.round(10*detail);n++) {
              const u=n/detail, x0=ex+dir*(8+u), y0=eyeY+14+u*0.85;
              drawGPenStroke(ctx,sampleQuad(x0,y0,x0+dir*pass*5,y0+4,x0+dir*pass*8,y0+12,6),0.68,'rgba(55,21,25,0.48)',true);
            }
          }
        }
        ctx.restore();
      }
      const traceAlmond = () => {
        ctx.beginPath();
        ctx.moveTo(ex - ew, eyeY + 0.8);
        ctx.quadraticCurveTo(ex, eyeY + fold - eh * 1.45, ex + ew, eyeY - 0.6);
        ctx.quadraticCurveTo(ex, eyeY + fold + eh * 1.25, ex - ew, eyeY + 0.8);
        ctx.closePath();
      };
      traceAlmond();
      ctx.fillStyle = frostAmt > 0.3 ? "#D7E6EC" : "#FAF7F0";
      ctx.fill();

      ctx.save();
      traceAlmond();
      ctx.clip();
      // Deeply-set upper sclera shadow band (eliminates wide staring marble eyes!)
      ctx.fillStyle = "rgba(18, 14, 16, 0.16)";
      ctx.fillRect(ex - ew - 2, eyeY - eh * 1.6, ew * 2 + 4, eh * 0.68);
      // Larger iris shifted slightly upward (-0.5) so upper lid naturally clips the top
      const ix = ex + gazeX * 3.2;
      const iy = eyeY - 0.5 + gazeY * 2.0;
      const ir = hairStyle === "victory_rolls" ? 5.2 : 5.6;
      ctx.beginPath();
      ctx.arc(ix, iy, ir, 0, TAU);
      ctx.fillStyle = frostAmt > 0.3 ? "#749EB2" : eyeCol;
      ctx.fill();
      ctx.lineWidth = 1.0;
      ctx.strokeStyle = ink;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(ix, iy, 2.6, 0, TAU);
      ctx.fillStyle = ink;
      ctx.fill();
      ctx.beginPath();
      ctx.arc(ix - 1.6 + lightMix*(1.6 + hx*2.4), iy - 1.8 + lightMix*(1.8 + hy*2.4), 1.5, 0, TAU);
      ctx.fillStyle = "#FFFFFF";
      ctx.fill();
      ctx.restore();

      // Delicate almond rim + heavy Maruo tapered upper eyelash ribbon
      traceAlmond();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = ink;
      ctx.stroke();
      drawGPenStroke(
        ctx,
        [[ex - ew - 1.2, eyeY + 0.8], [ex, eyeY + fold - eh * 1.52], [ex + ew + 1.2, eyeY - 0.6]],
        hairStyle === "victory_rolls" ? 3.8 : 3.4,
        ink,
        true
      );
      // Delicate double-eyelid crease & subtle under-eye tear trough
      ctx.strokeStyle = "rgba(18, 14, 16, 0.34)";
      ctx.lineWidth = 0.95;
      ctx.beginPath();
      ctx.moveTo(ex - ew * 0.72, eyeY - eh - 2.6);
      ctx.quadraticCurveTo(ex, eyeY - eh - 5.2, ex + ew * 0.72, eyeY - eh - 2.4);
      ctx.stroke();
      ctx.strokeStyle = "rgba(18, 14, 16, 0.24)";
      ctx.lineWidth = 0.85;
      ctx.beginPath();
      ctx.moveTo(ex - ew * 0.65, eyeY + eh + 2.8);
      ctx.quadraticCurveTo(ex, eyeY + eh + 4.8, ex + ew * 0.65, eyeY + eh + 2.4);
      ctx.stroke();

      if (!anatomy.customBrows) {
        const bt = expression === "serious" ? 5 : expression === "agonized" ? -5 : expression === "shocked" ? -3 : 0;
        const by = eyeY - (expression === "shocked" ? 17 : 13.5) - 4*clamp(acting?.brow ?? 0, -1, 1);
        drawGPenStroke(
          ctx,
          [[ex - dir * 12, by + bt], [ex + dir * 2, by - 2], [ex + dir * 12, by + 2 - bt * 0.4]],
          hairStyle === "victory_rolls" ? 2.5 : 3.6,
          ageAmt > 0.45 ? "#8C8980" : (hairHi || hair),
          true
        );
      }
      if (ageAmt > 0.25) {
        ctx.strokeStyle = `rgba(40, 26, 20, ${0.40 * ageAmt})`;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(ex + dir * 11, eyeY - 2); ctx.lineTo(ex + dir * 18, eyeY - 5);
        ctx.moveTo(ex + dir * 11, eyeY + 2); ctx.lineTo(ex + dir * 18, eyeY + 5);
        ctx.stroke();
      }
    }

    // 3/4 Nose bridge with cast shadow plane matching drawFacialFeatures
    const nx = effTurn * 14;
    ctx.save();
    ctx.translate(0, 24*(nose-1)); ctx.scale(clamp(anatomy.noseWidth ?? 1,0.7,1.3),nose);
    ctx.fillStyle = "rgba(18, 14, 16, 0.22)";
    ctx.beginPath();
    ctx.moveTo(nx * 0.6 - 1, -24);
    ctx.lineTo(nx - 8.5 * (1 + lightMix * (hx - 1)), 2.5);
    ctx.lineTo(nx + 1, 6.5);
    ctx.closePath();
    ctx.fill();
    drawGPenStroke(ctx, [[nx * 0.6, -26], [nx, -1], [nx - 4, 6], [nx + 4, 7]], 2.1, "rgba(18,14,16,0.72)", true);
    ctx.restore();

    // Goatee strictly ABOVE & BELOW lips for Strange
    const mx = effTurn * 11;
    if (hairStyle === "strange_temples") {
      ctx.fillStyle = hair;
      const mu = new Path2D();
      mu.moveTo(mx - 17, 14); mu.quadraticCurveTo(mx, 7, mx + 17, 14);
      mu.lineTo(mx + 14, 17); mu.quadraticCurveTo(mx, 12, mx - 14, 17); mu.closePath();
      ctx.fill(mu);
      const cb = new Path2D();
      cb.moveTo(mx - 9, 27); cb.lineTo(mx + 9, 27); cb.lineTo(mx, 43); cb.closePath();
      ctx.fill(cb);
    }

    // Mouth / Lips (tapered G-pen + lower-lip shadow instead of plain wire curve)
    const mouth = speech?.(t);
    if (mouth && mouth.open > 0.01) {
      const w = 11 - 5*clamp(mouth.round ?? 0), h = 1 + 6*clamp(mouth.open);
      const cavity = new Path2D();
      cavity.moveTo(mx-w,21);
      cavity.quadraticCurveTo(mx,21-h*1.5,mx+w,21);
      cavity.quadraticCurveTo(mx,21+h*2,mx-w,21);
      ctx.save();
      ctx.fillStyle = '#351720'; ctx.fill(cavity);
      ctx.strokeStyle = lipCol || ink; ctx.lineWidth = 1.8; ctx.stroke(cavity);
      ctx.clip(cavity);
      ctx.fillStyle = '#eedcca'; ctx.fillRect(mx-w,21-h,w*2,h*0.57);
      ctx.fillStyle = '#b85459'; ctx.beginPath(); ctx.ellipse(mx,21+h,w*0.72,h*0.46,0,0,TAU); ctx.fill();
      ctx.restore();
    } else if (lipCol) {
      const mp = new Path2D();
      if (expression === "shocked") {
        mp.ellipse(mx, 21, 7.2, 4.6, 0, 0, TAU);
      } else {
        mp.moveTo(mx - 11, 19); mp.quadraticCurveTo(mx, 15, mx + 11, 19);
        mp.quadraticCurveTo(mx, 27, mx - 11, 19); mp.closePath();
      }
      ctx.fillStyle = lipCol; ctx.fill(mp);
      ctx.lineWidth = 1.4; ctx.strokeStyle = ink; ctx.stroke(mp);
    } else {
      if (expression === "tender") {
        drawGPenStroke(ctx, [[mx - 12, 21], [mx, 25], [mx + 12, 20]], 2.6, ink, true);
      } else if (expression === "agonized" || expression === "shocked") {
        drawGPenStroke(ctx, [[mx - 11, 24], [mx, 19], [mx + 11, 25]], 2.6, ink, true);
      } else {
        drawGPenStroke(ctx, [[mx - 11, 22], [mx, 22.8], [mx + 11, 22]], 2.5, ink, true);
      }
      drawGPenStroke(ctx, [[mx - 6, 28], [mx, 29.6], [mx + 6, 28]], 1.6, "rgba(18, 14, 16, 0.34)", true);
    }
  }

  ctx.restore();

  if (rimCol && !opts.headOnly) {
    ctx.strokeStyle = rimCol;
    ctx.lineWidth = 3.0;
    ctx.beginPath();
    ctx.moveTo(shHalf * 0.56, 56);
    ctx.quadraticCurveTo(shHalf * 1.0, 90, shHalf * 0.88, bodyH * 0.85);
    ctx.stroke();
  }

  ctx.restore();

  const sxL = x - shHalf * 0.72 * scale * facing;
  const sxR = x + shHalf * 0.72 * scale * facing;
  const sy = y + bobY + 88 * scale;
  return {
    head: { x, y: y + bobY - 24 * scale },
    leftShoulder: facing >= 0 ? { x: sxL, y: sy } : { x: sxR, y: sy },
    rightShoulder: facing >= 0 ? { x: sxR, y: sy } : { x: sxL, y: sy },
    chest: { x, y: y + bobY + 118 * scale },
  };
}

/** One face definition at both shot scales. Keep motion overrides separate from identity. */
export function drawActor(ctx, identity, {shot='body', t=0, ...pose}={}) {
  if (!identity?.role || !identity.purpose) throw new TypeError('Expected a cast member');
  const face = {...pose,...identity,t,acting:pose.acting ?? {},expression:pose.expression ?? 'serious'};
  const m=ctx.getTransform();
  const pixels = (pose.scale ?? 1)*Math.hypot(m.a,m.b)*(shot==='portrait'?100:59);
  face.detail = pixels<80?0:pixels<240?0.5:1;
  if (shot==='portrait') return drawSculptedBust(ctx,face);
  if (shot!=='body') throw new RangeError('Expected portrait or body');
  if (pose.facing===-1 && face.light) face.light={...face.light,angle:PI-(face.light.angle ?? -0.45)};
  return drawHumanoidRig(ctx,{...face,celT:t,sharedFace:face});
}
