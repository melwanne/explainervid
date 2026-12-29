/**
 * Pro Taisho Anime Shorts Template (`/core/runtime/anime-short-template.js`)
 *
 * Reusable studio-grade 9:16 & 16:9 anime cinematography toolkit built directly on top of
 * the core Taisho engine modules:
 *   - taisho-rig.js      (drawSculptedBust, drawHumanoidRig, drawTaishoArm, drawAnatomicalFist,
 *                         drawMangaLayout, drawPerspectiveStage, drawMangaBackdrop,
 *                         drawAtmosphereLayer, drawChiaroscuroLight, drawForegroundParallax,
 *                         applyImpactJuice, drawImpactOverlay, drawMangaSliceTransition,
 *                         drawMangaSpeedLines, drawGPenStroke, sampleQuad, fillWoodblock,
 *                         drawContourHatch, createTaishoStock, RIG_POSES, TAISHO_PAL)
 *   - painting-modes.js  (applyTenebrism, applySfumatoVeil, createCangianteGradient, fillCangiante)
 *   - taisho-cinema.js   (drawLightShaft)
 *   - taisho-motion.js   (sway, solveLimb)
 *   - cinema-fx.js       (drawSpotlightBackdrop, drawBokehDust)
 *   - motion.js          (Easing, spring, clamp, lerp, remap, smoothstep)
 *   - rough-brush.js     (wiped, patchy, inkFlash, rnd, mix)
 *   - rough-moves.js     (cuts, crash)
 *   - rough-duel.js      (trail)
 *   - ink-moves.js       (drawDust, drawBurstLines, footAt)
 *
 * Golden Guardrails:
 *   - 100% deterministic from `t` (ZERO Math.random(), ZERO Date.now(), ZERO ctx.filter).
 *   - Dual-aspect safe (1080x1920 portrait & 1920x1080 landscape).
 *   - Reuses real sculpted Taisho rigs/busts/arms/fists (ZERO geometric circle/trapezoid figures).
 */

import {
  TAISHO_PAL,
  RIG_POSES,
  createTaishoStock,
  drawSculptedBust,
  drawHumanoidRig,
  drawTaishoArm,
  drawAnatomicalFist,
  drawMangaLayout,
  drawPerspectiveStage,
  drawMangaBackdrop,
  drawAtmosphereLayer,
  drawChiaroscuroLight,
  drawForegroundParallax,
  applyImpactJuice,
  drawImpactOverlay,
  drawMangaSliceTransition,
  drawMangaSpeedLines,
  drawGPenStroke,
  sampleQuad,
  fillWoodblock,
  drawContourHatch,
} from './taisho-rig.js';
import { applyTenebrism, applySfumatoVeil, fillCangiante } from './painting-modes.js';
import { drawLightShaft } from './taisho-cinema.js';
import { sway, solveLimb } from './taisho-motion.js';
import { drawSpotlightBackdrop, drawBokehDust } from './cinema-fx.js';
import { Easing, spring, clamp, lerp, remap, smoothstep } from './motion.js';
import { wiped, patchy, inkFlash, rnd, mix } from './rough-brush.js';
import { cuts, crash } from './rough-moves.js';
import { drawDust, drawBurstLines, footAt } from './ink-moves.js';

export {
  TAISHO_PAL,
  RIG_POSES,
  drawSculptedBust,
  drawHumanoidRig,
  drawTaishoArm,
  drawAnatomicalFist,
  drawMangaLayout,
  drawPerspectiveStage,
  drawMangaBackdrop,
  drawAtmosphereLayer,
  drawChiaroscuroLight,
  drawForegroundParallax,
  applyImpactJuice,
  drawImpactOverlay,
  drawMangaSliceTransition,
  drawMangaSpeedLines,
  drawGPenStroke,
  sampleQuad,
  fillWoodblock,
  drawContourHatch,
  applyTenebrism,
  applySfumatoVeil,
  fillCangiante,
  drawLightShaft,
  sway,
  solveLimb,
  drawSpotlightBackdrop,
  drawBokehDust,
  Easing,
  spring,
  clamp,
  lerp,
  remap,
  smoothstep,
  wiped,
  patchy,
  inkFlash,
  rnd,
  mix,
  cuts,
  crash,
  drawDust,
  drawBurstLines,
  footAt,
};

/** Brand & cinematic palettes ready for any channel/project. */
export const BRAND_PALETTES = {
  relivingBible: {
    slate: '#1D3557',
    deep: '#0B1526',
    navy: '#122640',
    gold: '#FFB703',
    amber: '#D97706',
    turq: '#48CAE4',
    coral: '#FF8FA3',
    cream: '#FFFDF7',
    ivory: '#F5EAD6',
    bronze: '#8F6434',
    bronzeLight: '#D8A657',
    crimson: '#B81D24',
    ink: '#101218',
    skinWarm: '#D7A078',
    skinDeep: '#A66F4C',
    rimGold: 'rgba(255, 183, 3, 0.85)',
    rimTurq: 'rgba(72, 202, 228, 0.85)',
    rimCoral: 'rgba(255, 143, 163, 0.78)',
  },
  taishoClassic: {
    slate: TAISHO_PAL.fadedIndigo,
    deep: TAISHO_PAL.sumi,
    navy: TAISHO_PAL.sumiSoft,
    gold: TAISHO_PAL.gold,
    amber: TAISHO_PAL.tarnishedBrass,
    turq: '#5FB7A5',
    coral: TAISHO_PAL.vermilion,
    cream: TAISHO_PAL.washi,
    ivory: TAISHO_PAL.ivory,
    bronze: TAISHO_PAL.tarnishedBrass,
    bronzeLight: TAISHO_PAL.goldBright,
    crimson: TAISHO_PAL.crimson,
    ink: TAISHO_PAL.sumi,
    skinWarm: '#E6C29F',
    skinDeep: '#B38662',
    rimGold: 'rgba(218, 179, 98, 0.85)',
    rimTurq: 'rgba(95, 183, 165, 0.80)',
    rimCoral: 'rgba(184, 29, 36, 0.80)',
  },
};

const _stockCache = new WeakMap();

/** Retrieve or create cached Taisho halftone/wash/grain stock for a 2D context. */
export function getTaishoStock(ctx, seed = 4821) {
  let s = _stockCache.get(ctx);
  if (!s) {
    s = createTaishoStock(ctx, seed);
    _stockCache.set(ctx, s);
  }
  return s;
}

/**
 * Interpolate cleanly between any two `RIG_POSES` presets or custom pose objects.
 * Enables true 30fps physical acting (wind-up -> whip -> follow-through) with zero frozen puppets.
 */
export function mixPose(poseA, poseB, u) {
  const a = typeof poseA === 'string' ? (RIG_POSES[poseA] || RIG_POSES.power_stance) : poseA;
  const b = typeof poseB === 'string' ? (RIG_POSES[poseB] || RIG_POSES.power_stance) : poseB;
  const k = clamp(u, 0, 1);
  const lerpLimb = (la, lb) => ({
    upper: lerp(la.upper, lb.upper, k),
    lower: lerp(la.lower, lb.lower, k),
    hand: k < 0.5 ? (la.hand ?? 'open') : (lb.hand ?? la.hand ?? 'open'),
  });
  return {
    torsoLean: lerp(a.torsoLean ?? 0, b.torsoLean ?? 0, k),
    headTilt: lerp(a.headTilt ?? 0, b.headTilt ?? 0, k),
    leftArm: lerpLimb(a.leftArm, b.leftArm),
    rightArm: lerpLimb(a.rightArm, b.rightArm),
    leftLeg: lerpLimb(a.leftLeg, b.leftLeg),
    rightLeg: lerpLimb(a.rightLeg, b.rightLeg),
  };
}

/**
 * Hold -> Snap -> Settle anime timing curve (no sluggish linear easing).
 * Holds near 0 until `holdEnd`, snaps rapidly to 1 by `snapEnd`, then micro-settles.
 */
export function snapEase(u, holdEnd = 0.22, snapEnd = 0.55) {
  if (u <= holdEnd) return (u / Math.max(0.001, holdEnd)) * 0.06;
  if (u >= snapEnd) return 1;
  const k = (u - holdEnd) / Math.max(0.001, snapEnd - holdEnd);
  return 0.06 + 0.94 * Easing.easeOutExpo(k);
}

/**
 * Cinematic camera transform wrapper: zoom, pan, Dutch tilt, and beat impact shake.
 * Anchors around `(cx, cy)` (default canvas center) with overscan so tilted edges never leak.
 */
export function withAnimeCamera(ctx, W, H, opts, drawFn) {
  const {
    zoom = 1.0,
    panX = 0,
    panY = 0,
    tiltDeg = 0,
    cx = W * 0.5,
    cy = H * 0.5,
    lt = 0,
    hitT = -1,
    shake = 0,
    shakeDur = 0.24,
  } = opts || {};

  ctx.save();
  if (hitT >= 0 && shake > 0) {
    applyImpactJuice(ctx, W, H, lt, { hitT, duration: shakeDur, shake, tiltDeg: 0 });
  }
  const extraScale = tiltDeg !== 0 ? 1.06 : 1.0;
  ctx.translate(cx + panX, cy + panY);
  if (tiltDeg !== 0) ctx.rotate((tiltDeg * Math.PI) / 180);
  ctx.scale(zoom * extraScale, zoom * extraScale);
  ctx.translate(-cx, -cy);
  drawFn();
  ctx.restore();
}

/**
 * Paint a full Taisho anime sky + perspective world + low-contrast manga backdrop + volumetric light shafts.
 * Uses `blurPx: 0` everywhere so it strictly obeys the ZERO `ctx.filter` guardrail.
 */
export function drawAnimeEnvironment(ctx, box, opts = {}) {
  const { x = 0, y = 0, w, h } = box;
  const {
    id = 'env',
    t = 0,
    mode = 'day', // 'day' | 'tension' | 'dawn' | 'clash'
    palette = BRAND_PALETTES.relivingBible,
    stageTheme = 'ruined_battlefield', // null to skip perspective stage
    backdropTheme = 'alien_cliffs',    // null to skip manga backdrop
    horizonRatio = 0.62,
    vpXRatio = 0.5,
    sunRatio = [0.5, 0.42],
    lightShafts = true,
    screentone = true,
  } = opts;

  const stock = getTaishoStock(ctx);
  const stops =
    mode === 'dawn'
      ? [
          [0, palette.deep],
          [0.28, palette.slate],
          [0.56, palette.turq],
          [0.82, palette.gold],
          [1, palette.cream],
        ]
      : mode === 'tension'
        ? [
            [0, palette.deep],
            [0.36, palette.navy],
            [0.68, '#2C3454'],
            [0.88, '#7A3E3E'],
            [1, palette.amber],
          ]
        : mode === 'clash'
          ? [
              [0, '#070D19'],
              [0.38, palette.slate],
              [0.72, '#993D4D'],
              [0.9, palette.gold],
              [1, palette.cream],
            ]
          : [
              [0, palette.deep],
              [0.34, palette.slate],
              [0.66, '#486588'],
              [0.86, palette.coral],
              [1, palette.gold],
            ];

  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();

  // 1. Hand-wiped painterly sky wash
  wiped(ctx, `anime_${id}_${mode}`, stops, { x, y, W: w, H: h }, (_px, py) => clamp((py - y) / Math.max(1, h)), 0.92);

  // 2. Spotlight atmosphere & sun/moon disc glow
  ctx.save();
  ctx.globalAlpha = mode === 'dawn' ? 0.55 : 0.34;
  drawSpotlightBackdrop(ctx, w, h, t, {
    color: mode === 'dawn' ? palette.cream : palette.gold,
    accent: mode === 'dawn' ? palette.turq : palette.coral,
    intensity: mode === 'dawn' ? 0.72 : 0.45,
  });
  ctx.restore();

  // 3. Optional crisp Taisho woodblock sun/sky focal glow
  const sx = x + w * sunRatio[0];
  const sy = y + h * sunRatio[1];
  const sr = Math.min(w, h) * (mode === 'dawn' ? 0.24 : 0.16);
  const sg = ctx.createRadialGradient(sx, sy, sr * 0.1, sx, sy, sr * 2.2);
  sg.addColorStop(0, mode === 'dawn' ? 'rgba(255,253,247,0.88)' : 'rgba(255,183,3,0.48)');
  sg.addColorStop(0.45, mode === 'dawn' ? 'rgba(255,183,3,0.32)' : 'rgba(255,143,163,0.18)');
  sg.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = sg;
  ctx.fillRect(x, y, w, h);

  // 4. Low-contrast graphic-novel backdrop (cliffs / ruins / storm) — ZERO ctx.filter
  if (backdropTheme) {
    drawMangaBackdrop(ctx, x, y, w, h, backdropTheme, {
      t,
      inkCol: mode === 'dawn' ? 'rgba(29, 53, 87, 0.34)' : 'rgba(11, 21, 38, 0.52)',
      lineCol: mode === 'dawn' ? 'rgba(255, 253, 247, 0.28)' : 'rgba(255, 183, 3, 0.22)',
      accentCol: mode === 'dawn' ? palette.turq : palette.gold,
      blurPx: 0,
      alpha: 0.78,
    });
  }

  // 5. 1-point perspective Taisho ground/world stage — ZERO ctx.filter
  if (stageTheme) {
    ctx.save();
    ctx.translate(x, y);
    ctx.globalAlpha = 0.74;
    drawPerspectiveStage(ctx, w, h, {
      theme: stageTheme,
      horizonY: h * horizonRatio,
      vpX: w * vpXRatio,
      skyTop: 'rgba(11, 21, 38, 0)',
      skyBot: 'rgba(29, 53, 87, 0.12)',
      floorCol: mode === 'dawn' ? '#1A304D' : palette.deep,
      wallCol: palette.slate,
      accentCol: mode === 'dawn' ? palette.gold : palette.coral,
      lineCol: mode === 'dawn' ? 'rgba(255, 253, 247, 0.26)' : 'rgba(255, 183, 3, 0.24)',
      blurPx: 0,
      stock: screentone ? stock : null,
      foregroundFrame: false,
    });
    ctx.restore();
  }

  // 6. Volumetric anime god-rays (`taisho-cinema.js`)
  if (lightShafts) {
    const shaftCol = mode === 'dawn' ? palette.cream : palette.gold;
    drawLightShaft(ctx, {
      x: sx - w * 0.18,
      y: y - 40,
      angle: 0.32 + Math.sin(t * 0.4) * 0.03,
      length: h * 1.15,
      width: w * 0.22,
      color: shaftCol,
      strength: mode === 'dawn' ? 0.34 : 0.18,
    });
    drawLightShaft(ctx, {
      x: sx + w * 0.16,
      y: y - 40,
      angle: 0.18 - Math.sin(t * 0.35) * 0.02,
      length: h * 1.05,
      width: w * 0.16,
      color: mode === 'dawn' ? palette.turq : palette.coral,
      strength: mode === 'dawn' ? 0.26 : 0.14,
    });
  }

  // 7. Sfumato aerial depth veil
  applySfumatoVeil(ctx, x, y + h * (horizonRatio - 0.12), w, h * 0.32, {
    color: mode === 'dawn' ? palette.cream : palette.gold,
    alpha: mode === 'dawn' ? 0.18 : 0.11,
  });

  ctx.restore();
}

/**
 * Post-character cinematic atmosphere & finishing pass:
 * 3-layer parallax embers/ash, foreground depth silhouettes, bokeh motes, chiaroscuro lighting,
 * tenebrism edge sculpting, caption-zone readability vignette, and subtle paper grain.
 */
export function drawAnimeFinish(ctx, W, H, t, opts = {}) {
  const {
    mode = 'day',
    palette = BRAND_PALETTES.relivingBible,
    particles = 'embers', // 'embers' | 'ash' | 'petals' | 'rain' | null
    foreground = 'rubble', // 'rubble' | 'smoke_wisps' | 'cape_edge' | null
    lightSide = 'left',
    driftX = 0,
    captionSafe = true,
    sliceIn = 0, // 0..1 progress for 140ms opening diagonal manga slice wipe
    sliceOut = 0, // 0..1 progress for closing diagonal manga slice wipe
  } = opts;

  // 1. 3-plane foreground parallax silhouette (`blurPx: 0` -> crisp ink depth!)
  if (foreground) {
    drawForegroundParallax(ctx, W, H, t, {
      theme: foreground,
      driftX,
      blurPx: 0,
      alpha: 0.72,
      tint: palette.deep,
    });
  }

  // 2. 3-layer parallax atmospheric particles
  if (particles) {
    drawAtmosphereLayer(ctx, W, H, t, {
      type: particles,
      color: mode === 'dawn' ? palette.cream : palette.gold,
      count: 26,
      speed: mode === 'clash' ? 1.65 : 1.05,
      alpha: 0.74,
    });
  }

  // 3. Soft floating bokeh dust motes (`cinema-fx.js`)
  drawBokehDust(ctx, W, H, t, {
    count: 18,
    color: mode === 'dawn' ? palette.turq : palette.gold,
    alpha: mode === 'dawn' ? 0.36 : 0.24,
  });

  // 4. Chiaroscuro directional shadow & rim glow (`taisho-rig.js`)
  drawChiaroscuroLight(ctx, W, H, {
    side: lightSide,
    darkness: mode === 'dawn' ? 0.22 : 0.42,
    rimCol: mode === 'dawn' ? 'rgba(72, 202, 228, 0.26)' : 'rgba(255, 183, 3, 0.26)',
  });

  // 5. Tenebrism subtle edge vignette (`painting-modes.js`)
  applyTenebrism(ctx, 0, 0, W, H, {
    intensity: mode === 'dawn' ? 0.18 : 0.34,
    centerX: W * 0.5,
    centerY: H * 0.42,
  });

  // 6. Clean dark sumi wash behind Caption Zone (y = 74%..100%) so captions always pop
  if (captionSafe) {
    const cg = ctx.createLinearGradient(0, H * 0.72, 0, H);
    cg.addColorStop(0, 'rgba(11, 21, 38, 0)');
    cg.addColorStop(0.45, 'rgba(11, 21, 38, 0.56)');
    cg.addColorStop(1, 'rgba(11, 21, 38, 0.84)');
    ctx.fillStyle = cg;
    ctx.fillRect(0, H * 0.72, W, H * 0.28);
  }

  // 7. Subtle Taisho ink/washi paper texture (`rough-brush.js` patchy)
  ctx.save();
  ctx.globalAlpha = 0.06;
  const pat = ctx.createPattern(patchy(), 'repeat');
  if (pat) {
    ctx.fillStyle = pat;
    ctx.fillRect(0, 0, W, H);
  }
  ctx.restore();

  // 8. Motivated diagonal manga ink-slice transition wipes (entry / exit)
  if (sliceIn > 0 && sliceIn < 1) {
    drawMangaSliceTransition(ctx, W, H, sliceIn, {
      angle: -0.24,
      accentCol: palette.gold,
      inkCol: palette.deep,
    });
  }
  if (sliceOut > 0 && sliceOut < 1) {
    drawMangaSliceTransition(ctx, W, H, sliceOut, {
      angle: 0.22,
      accentCol: palette.turq,
      inkCol: palette.deep,
    });
  }
}

/**
 * Compute the exact bust `y` coordinate that centers `drawSculptedBust` eyes dead-center in a razor eye-strip.
 */
export function eyeStripY(strip, scale) {
  return strip.cy + 30 * scale;
}

/**
 * Header-safe wrapper around `drawMangaLayout`: reserves a crisp top band (`topReserve`) for a
 * brand pill header so top manga panels and character faces are NEVER overlapped by the pill.
 */
export function drawMangaPage(ctx, W, H, layoutId, panelFns = [], opts = {}) {
  const isP = H > W;
  const topReserve = opts.topReserve ?? (isP ? 104 : 84);
  const availH = Math.max(200, H - topReserve);
  const bot = opts.bottom ?? Math.round(availH * (isP ? 0.87 : 0.86));
  ctx.save();
  ctx.translate(0, topReserve);
  drawMangaLayout(ctx, W, availH, layoutId, panelFns, {
    ...opts,
    bottom: bot,
  });
  ctx.restore();
}

/**
 * Draw a crisp, subtle brand pill header positioned safely in the top band (above `drawMangaPage`).
 */
export function drawBrandPill(ctx, W, text, { y = 34, palette = BRAND_PALETTES.relivingBible } = {}) {
  ctx.save();
  ctx.font = '800 28px system-ui, -apple-system, sans-serif';
  const tw = ctx.measureText(text).width;
  const pw = tw + 52;
  const ph = 52;
  const px = (W - pw) / 2;

  // Crisp drop shadow
  ctx.fillStyle = 'rgba(11, 21, 38, 0.48)';
  ctx.beginPath();
  ctx.roundRect(px + 3, y + 4, pw, ph, 26);
  ctx.fill();

  // Warm cream pill with thin ink border
  ctx.fillStyle = 'rgba(255, 253, 247, 0.97)';
  ctx.beginPath();
  ctx.roundRect(px, y, pw, ph, 26);
  ctx.fill();
  ctx.strokeStyle = palette.ink;
  ctx.lineWidth = 2.5;
  ctx.stroke();

  ctx.fillStyle = palette.ink;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, W / 2, y + ph / 2 + 1);
  ctx.restore();
}

/**
 * Draw an anime crescent motion smear (weapon swing, sling whip, or impact arc) using G-pen ink + gradient.
 */
export function drawMotionCrescent(ctx, cx, cy, rx, ry, startA, endA, {
  tilt = 0,
  thickness = 28,
  color = '#FFFDF7',
  accent = '#FFB703',
  ink = '#101218',
  alpha = 0.85,
} = {}) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(tilt);
  ctx.globalAlpha = alpha;

  const steps = 22;
  const outer = [];
  const inner = [];
  for (let i = 0; i <= steps; i++) {
    const u = i / steps;
    const a = lerp(startA, endA, u);
    const taper = Math.sin(Math.PI * Math.pow(u, 0.72));
    const w = thickness * taper;
    const ox = Math.cos(a) * rx;
    const oy = Math.sin(a) * ry;
    const nx = Math.cos(a);
    const ny = Math.sin(a);
    outer.push([ox + nx * w * 0.35, oy + ny * w * 0.35]);
    inner.unshift([ox - nx * w * 0.85, oy - ny * w * 0.85]);
  }

  const p = new Path2D();
  const pts = [...outer, ...inner];
  pts.forEach(([px, py], i) => (i === 0 ? p.moveTo(px, py) : p.lineTo(px, py)));
  p.closePath();

  const g = ctx.createLinearGradient(outer[0][0], outer[0][1], outer[steps][0], outer[steps][1]);
  g.addColorStop(0, 'rgba(255, 183, 3, 0)');
  g.addColorStop(0.55, accent);
  g.addColorStop(1, color);
  ctx.fillStyle = g;
  ctx.fill(p);

  // Sharp G-pen leading edge line
  drawGPenStroke(ctx, outer.slice(Math.floor(steps * 0.3)), 3.2, ink, true);
  ctx.restore();
}
