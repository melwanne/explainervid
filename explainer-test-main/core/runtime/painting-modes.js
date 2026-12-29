/**
 * explainer-video · core/runtime/painting-modes.js
 * Deterministic Classical Painting & Lighting Primitives for Pure Canvas 2D:
 *   - Cangiante  (hue-shifted shadow→highlight pigment ramps; zero muddy black)
 *   - Tenebrism  (Caravaggio violent spotlight carved out of near-total black)
 *   - Sfumato    (da Vinci smoky, soft-edged glazes with suppressed outlines)
 *   - Notan      (Japanese 2–3 value dark/light graphic shape posterization)
 *   - Grisaille  (monochrome tonal underpainting + selective color glaze)
 *
 * Golden Guardrails: ZERO Math.random(), ZERO Date.now(), ZERO ctx.filter.
 */

const TAU = Math.PI * 2;

export const CANGIANTE_PALETTES = {
  crimson_gold:   ["#320A24", "#8F1D22", "#D8472F", "#F4B956"],
  indigo_jade:    ["#151034", "#223456", "#356F78", "#B7DFC8"],
  emerald_amber:  ["#0B2428", "#1B4636", "#5E7B34", "#E6C762"],
  skin_warm:      ["#6B3544", "#B87C6A", "#EAC8AD", "#FFF1DC"],
  skin_pale:      ["#4A4668", "#9D9199", "#DFD3C5", "#FAF4EA"],
  obsidian_ember: ["#0D0A1A", "#2C182C", "#8C2224", "#FF8638"],
  ochre_sienna:   ["#3B1928", "#7C3B24", "#C9823A", "#F7DC8C"],
};

const GRISAILLE_RAMPS = {
  cool_slate: { low: [14, 18, 28],   mid: [94, 108, 126],  high: [228, 234, 240] },
  warm_sepia: { low: [22, 14, 10],   mid: [122, 96, 72],   high: [240, 226, 200] },
  silver_ink: { low: [12, 12, 14],   mid: [112, 112, 116], high: [242, 240, 236] },
  verdigris:  { low: [10, 20, 22],   mid: [76, 108, 102],  high: [216, 230, 220] },
};

let _notanCanvas = null;
let _grisailleCanvas = null;

function _getOffscreen(slot, w, h) {
  let c = slot === "notan" ? _notanCanvas : _grisailleCanvas;
  if (!c) {
    c = document.createElement("canvas");
    if (slot === "notan") _notanCanvas = c;
    else _grisailleCanvas = c;
  }
  const cw = Math.max(2, Math.ceil(w));
  const ch = Math.max(2, Math.ceil(h));
  if (c.width !== cw || c.height !== ch) {
    c.width = cw;
    c.height = ch;
  }
  return c;
}

function _parseHex(hex, fallback = [18, 14, 16]) {
  if (typeof hex !== "string") return fallback;
  const h = hex.trim().replace(/^#/, "");
  if (h.length === 3) {
    return [
      parseInt(h[0] + h[0], 16),
      parseInt(h[1] + h[1], 16),
      parseInt(h[2] + h[2], 16),
    ];
  }
  if (h.length >= 6) {
    const r = parseInt(h.slice(0, 2), 16);
    const g = parseInt(h.slice(2, 4), 16);
    const b = parseInt(h.slice(4, 6), 16);
    if (Number.isFinite(r) && Number.isFinite(g) && Number.isFinite(b)) return [r, g, b];
  }
  return fallback;
}

function _resolveStops(palette) {
  if (Array.isArray(palette) && palette.length >= 2) return palette;
  if (typeof palette === "string" && CANGIANTE_PALETTES[palette]) {
    return CANGIANTE_PALETTES[palette];
  }
  return CANGIANTE_PALETTES.crimson_gold;
}

function _lerp(a, b, t) {
  return a + (b - a) * t;
}

function _hexToRgba(hex, alpha = 1.0) {
  const [r, g, b] = _parseHex(hex);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

/**
 * Create a hue-shifted Cangiante linear gradient (shadow → mid → highlight).
 */
export function createCangianteGradient(ctx, x0, y0, x1, y1, palette = "crimson_gold") {
  const stops = _resolveStops(palette);
  const grad = ctx.createLinearGradient(x0, y0, x1, y1);
  const last = Math.max(1, stops.length - 1);
  for (let i = 0; i < stops.length; i++) {
    grad.addColorStop(i / last, stops[i]);
  }
  return grad;
}

/**
 * Fill either a Path2D or a { x, y, w, h } rect with a hue-shifted Cangiante gradient.
 */
export function fillCangiante(ctx, target, x0, y0, x1, y1, palette = "crimson_gold") {
  if (!target) return;
  ctx.save();
  ctx.fillStyle = createCangianteGradient(ctx, x0, y0, x1, y1, palette);
  if (typeof Path2D !== "undefined" && target instanceof Path2D) {
    ctx.fill(target);
  } else {
    ctx.fillRect(target.x ?? 0, target.y ?? 0, target.w ?? 0, target.h ?? 0);
  }
  ctx.restore();
}

/**
 * Caravaggio-style Tenebrism: obsidian darkness veil carved by a steep radial
 * or directional cone key-light + warm oil-lamp bloom inside the lit focal pool.
 */
export function applyTenebrism(ctx, x, y, w, h, opts = {}) {
  const {
    lightX = x + w * 0.5,
    lightY = y + h * 0.36,
    radius = Math.min(w, h) * 0.42,
    coneAngle = null,
    coneSpread = 0.48,
    darkness = 0.93,
    darkRgb = "7, 4, 10",
    warmRgb = "255, 198, 128",
    warmAlpha = 0.22,
  } = opts;

  const outerR = Math.max(radius * 2.1, Math.hypot(w, h) * 0.65);

  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();

  if (coneAngle !== null && Number.isFinite(coneAngle)) {
    // Directional shaft/spotlight beam carved from obsidian shadow
    ctx.fillStyle = `rgba(${darkRgb}, ${darkness})`;
    ctx.fillRect(x, y, w, h);

    const beamLen = Math.hypot(w, h) * 1.15;
    const bx1 = lightX + Math.cos(coneAngle - coneSpread) * beamLen;
    const by1 = lightY + Math.sin(coneAngle - coneSpread) * beamLen;
    const bx2 = lightX + Math.cos(coneAngle + coneSpread) * beamLen;
    const by2 = lightY + Math.sin(coneAngle + coneSpread) * beamLen;

    ctx.save();
    ctx.globalCompositeOperation = "destination-out";
    // Cannot destination-out directly on main canvas without erasing scene — use soft additive reveal + dark polygon mask instead!
    ctx.restore();

    // Repaint clean radial aperture centered down the beam axis (safe non-destructive mask)
    const fx = lightX + Math.cos(coneAngle) * (radius * 0.62);
    const fy = lightY + Math.sin(coneAngle) * (radius * 0.62);
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const bg = ctx.createRadialGradient(fx, fy, radius * 0.08, fx, fy, radius * 1.35);
    bg.addColorStop(0, `rgba(${warmRgb}, ${Math.min(0.65, warmAlpha * 2.2)})`);
    bg.addColorStop(0.55, `rgba(${warmRgb}, ${warmAlpha * 0.72})`);
    bg.addColorStop(1, `rgba(${warmRgb}, 0)`);
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.moveTo(lightX, lightY);
    ctx.lineTo(bx1, by1);
    ctx.lineTo(bx2, by2);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  } else {
    // Steep Caravaggio radial spotlight darkness veil
    const dg = ctx.createRadialGradient(lightX, lightY, radius * 0.06, lightX, lightY, outerR);
    dg.addColorStop(0, `rgba(${darkRgb}, 0)`);
    dg.addColorStop(0.24, `rgba(${darkRgb}, 0.16)`);
    dg.addColorStop(0.56, `rgba(${darkRgb}, 0.74)`);
    dg.addColorStop(1, `rgba(${darkRgb}, ${darkness})`);
    ctx.fillStyle = dg;
    ctx.fillRect(x, y, w, h);

    if (warmAlpha > 0.005) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      const wg = ctx.createRadialGradient(lightX, lightY, radius * 0.04, lightX, lightY, radius * 1.18);
      wg.addColorStop(0, `rgba(${warmRgb}, ${warmAlpha})`);
      wg.addColorStop(0.52, `rgba(${warmRgb}, ${warmAlpha * 0.36})`);
      wg.addColorStop(1, `rgba(${warmRgb}, 0)`);
      ctx.fillStyle = wg;
      ctx.beginPath();
      ctx.arc(lightX, lightY, radius * 1.18, 0, TAU);
      ctx.fill();
      ctx.restore();
    }
  }

  ctx.restore();
}

/**
 * da Vinci Sfumato form modeling: multi-stop smoky glazes clipped inside a Path2D
 * with a soft translucent umber edge instead of hard black ink outlines.
 */
export function drawSfumatoForm(ctx, path, opts = {}) {
  const {
    cx = 0,
    cy = 0,
    radius = 120,
    baseCol = "#C8A890",
    highlightCol = "#F8ECD8",
    shadowCol = "#4A2F2A",
    edgeCol = "#3A241E",
    edgeAlpha = 0.18,
    lineWidth = 1.6,
    glazePasses = 4,
    lightOffsetX = 0.34,
    lightOffsetY = -0.34,
  } = opts;

  if (!path) return;
  ctx.save();
  const lx = cx + radius * lightOffsetX;
  const ly = cy + radius * lightOffsetY;
  const sx = cx - radius * lightOffsetX * 1.05;
  const sy = cy - radius * lightOffsetY * 1.05;

  const baseG = ctx.createRadialGradient(lx, ly, radius * 0.06, sx, sy, radius * 1.65);
  baseG.addColorStop(0, highlightCol);
  baseG.addColorStop(0.46, baseCol);
  baseG.addColorStop(1, shadowCol);
  ctx.fillStyle = baseG;
  ctx.fill(path);

  ctx.save();
  ctx.clip(path);
  const passes = Math.max(1, Math.min(8, Math.floor(glazePasses)));
  for (let i = 0; i < passes; i++) {
    const f = i / Math.max(1, passes - 1);
    const gx = _lerp(sx, lx, f * 0.85);
    const gy = _lerp(sy, ly, f * 0.85);
    const gr = radius * (1.28 - f * 0.42);
    const glaze = ctx.createRadialGradient(gx, gy, gr * 0.05, gx, gy, gr);
    const isWarm = i % 2 === 1;
    const rgbCol = isWarm ? highlightCol : shadowCol;
    const alpha = isWarm ? 0.10 + f * 0.06 : 0.16 - f * 0.04;
    glaze.addColorStop(0, _hexToRgba(rgbCol, alpha));
    glaze.addColorStop(0.65, _hexToRgba(rgbCol, alpha * 0.38));
    glaze.addColorStop(1, _hexToRgba(rgbCol, 0));
    ctx.fillStyle = glaze;
    ctx.fillRect(cx - radius * 1.8, cy - radius * 1.8, radius * 3.6, radius * 3.6);
  }
  ctx.restore();

  if (edgeAlpha > 0.005 && lineWidth > 0) {
    ctx.strokeStyle = _hexToRgba(edgeCol, edgeAlpha);
    ctx.lineWidth = lineWidth;
    ctx.lineJoin = "round";
    ctx.stroke(path);
  }
  ctx.restore();
}

/**
 * Three slow-drifting feathered smoky atmospheric glazes (0 → peak → 0, zero hard seams).
 */
export function applySfumatoVeil(ctx, x, y, w, h, opts = {}) {
  const {
    t = 0,
    tint = "232, 206, 178",
    shadowTint = "48, 30, 34",
    intensity = 0.24,
  } = opts;

  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();

  for (let i = 0; i < 3; i++) {
    const driftX = Math.sin(t * (0.28 + i * 0.09) + i * 2.1) * (w * 0.14);
    const driftY = Math.cos(t * (0.22 + i * 0.07) + i * 1.4) * (h * 0.08);
    const cx = x + w * (0.28 + i * 0.22) + driftX;
    const cy = y + h * (0.30 + i * 0.18) + driftY;
    const r = Math.max(w, h) * (0.48 + i * 0.12);
    const rgb = i === 1 ? tint : shadowTint;
    const peak = intensity * (i === 1 ? 0.85 : 1.0);
    const g = ctx.createRadialGradient(cx, cy, r * 0.04, cx, cy, r);
    g.addColorStop(0, `rgba(${rgb}, ${peak})`);
    g.addColorStop(0.55, `rgba(${rgb}, ${peak * 0.42})`);
    g.addColorStop(1, `rgba(${rgb}, 0)`);
    ctx.fillStyle = g;
    ctx.fillRect(x, y, w, h);
  }

  // Soft vertical atmospheric veil (0 -> peak -> 0)
  const vg = ctx.createLinearGradient(x, y, x, y + h);
  vg.addColorStop(0, `rgba(${shadowTint}, 0)`);
  vg.addColorStop(0.52, `rgba(${tint}, ${intensity * 0.42})`);
  vg.addColorStop(1, `rgba(${shadowTint}, 0)`);
  ctx.fillStyle = vg;
  ctx.fillRect(x, y, w, h);
  ctx.restore();
}

/**
 * Japanese Notan 2-value or 3-value graphic dark/light shape balance pass.
 * Optionally preserves vivid accent pixels (e.g., gold Ring, crimson blood).
 */
export function applyNotanPass(ctx, bounds, opts = {}, drawFn) {
  if (!drawFn || !bounds) return;
  const {
    levels = 2,
    darkCol = "#120E10",
    midCol = "#6B6258",
    lightCol = "#EFE5D0",
    threshold = 112,
    midSpan = 42,
    preserveAccent = false,
    accentSatMin = 68,
    maxDim = 720,
  } = opts;

  const bx = bounds.x ?? 0;
  const by = bounds.y ?? 0;
  const bw = Math.max(2, bounds.w ?? 300);
  const bh = Math.max(2, bounds.h ?? 300);
  const downscale = Math.min(1, maxDim / Math.max(bw, bh));
  const cw = Math.max(2, Math.round(bw * downscale));
  const ch = Math.max(2, Math.round(bh * downscale));

  const off = _getOffscreen("notan", cw, ch);
  const octx = off.getContext("2d", { willReadFrequently: true });
  octx.clearRect(0, 0, cw, ch);
  octx.save();
  octx.scale(downscale, downscale);
  octx.translate(-bx, -by);
  drawFn(octx);
  octx.restore();

  const img = octx.getImageData(0, 0, cw, ch);
  const data = img.data;
  const dk = _parseHex(darkCol, [18, 14, 16]);
  const md = _parseHex(midCol, [107, 98, 88]);
  const lt = _parseHex(lightCol, [239, 229, 208]);
  const halfMid = midSpan * 0.5;
  const use3 = levels >= 3;

  for (let i = 0; i < data.length; i += 4) {
    const a = data[i + 3];
    if (a < 8) continue;
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    if (preserveAccent) {
      const mx = Math.max(r, g, b);
      const mn = Math.min(r, g, b);
      if (mx - mn >= accentSatMin) continue;
    }
    const lum = 0.299 * r + 0.587 * g + 0.114 * b;
    let out = dk;
    if (use3) {
      if (lum >= threshold + halfMid) out = lt;
      else if (lum >= threshold - halfMid) out = md;
    } else if (lum >= threshold) {
      out = lt;
    }
    data[i] = out[0];
    data[i + 1] = out[1];
    data[i + 2] = out[2];
  }

  octx.putImageData(img, 0, 0);
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(off, bx, by, bw, bh);
  ctx.restore();
}

/**
 * Classical Grisaille monochrome tonal underpainting with optional selective color glaze.
 */
export function withGrisaillePass(ctx, bounds, opts = {}, drawFn) {
  if (!drawFn || !bounds) return;
  const {
    tone = "cool_slate",
    contrast = 1.18,
    maxDim = 720,
    glazeFn = null,
  } = opts;

  const bx = bounds.x ?? 0;
  const by = bounds.y ?? 0;
  const bw = Math.max(2, bounds.w ?? 300);
  const bh = Math.max(2, bounds.h ?? 300);
  const downscale = Math.min(1, maxDim / Math.max(bw, bh));
  const cw = Math.max(2, Math.round(bw * downscale));
  const ch = Math.max(2, Math.round(bh * downscale));

  const off = _getOffscreen("grisaille", cw, ch);
  const octx = off.getContext("2d", { willReadFrequently: true });
  octx.clearRect(0, 0, cw, ch);
  octx.save();
  octx.scale(downscale, downscale);
  octx.translate(-bx, -by);
  drawFn(octx);
  octx.restore();

  const img = octx.getImageData(0, 0, cw, ch);
  const data = img.data;
  const ramp = GRISAILLE_RAMPS[tone] || GRISAILLE_RAMPS.cool_slate;

  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] < 4) continue;
    const lum = (0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]) / 255.0;
    // Gentle S-curve tonal underpainting contrast
    const curved = Math.max(0, Math.min(1, (lum - 0.5) * contrast + 0.5));
    const s = curved * curved * (3 - 2 * curved);
    if (s < 0.5) {
      const k = s * 2.0;
      data[i]     = _lerp(ramp.low[0], ramp.mid[0], k);
      data[i + 1] = _lerp(ramp.low[1], ramp.mid[1], k);
      data[i + 2] = _lerp(ramp.low[2], ramp.mid[2], k);
    } else {
      const k = (s - 0.5) * 2.0;
      data[i]     = _lerp(ramp.mid[0], ramp.high[0], k);
      data[i + 1] = _lerp(ramp.mid[1], ramp.high[1], k);
      data[i + 2] = _lerp(ramp.mid[2], ramp.high[2], k);
    }
  }

  octx.putImageData(img, 0, 0);
  ctx.save();
  ctx.drawImage(off, bx, by, bw, bh);
  if (typeof glazeFn === "function") {
    glazeFn(ctx);
  }
  ctx.restore();
}
