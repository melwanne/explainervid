/**
 * core/characters/lotr.js
 * Verified Taishō Canvas 2D character cast, anatomy, wardrobe, props, and
 * T-pose / action renderers for Lord of the Rings Shorts.
 *
 * Golden Guardrails: ZERO Math.random(), ZERO Date.now(), ZERO ctx.filter.
 */

import { clamp, lerp } from "../runtime/motion.js";
import {
  TAISHO_PAL,
  drawGPenStroke,
  drawContourHatch,
  sampleQuad,
  createCast,
  createCangianteGradient,
} from "../runtime/taisho-rig.js";
import { drawClothFolds, drawLayerShadow } from "../runtime/taisho-cloth.js";

const PI = Math.PI;
const TAU = PI * 2;

export const GANDALF_ANATOMY = Object.freeze({
  jawWidth: 0.90,
  chinLength: 1.04,
  noseLength: 1.12,
  noseWidth: 0.90,
  eyeSpacing: 0.96,
  browDepth: 0.88,
  eyeHeight: -1,
});

export const FRODO_ANATOMY = Object.freeze({
  jawWidth: 0.84,
  chinLength: 0.92,
  noseLength: 0.92,
  noseWidth: 0.90,
  eyeSpacing: 1.04,
  browDepth: 0.35,
  eyeHeight: 1,
});

export const SAM_ANATOMY = Object.freeze({
  jawWidth: 1.06,
  chinLength: 0.94,
  noseLength: 0.90,
  noseWidth: 1.06,
  eyeSpacing: 1.02,
  browDepth: 0.42,
  eyeHeight: 0,
});

export const GOLLUM_ANATOMY = Object.freeze({
  jawWidth: 0.72,
  chinLength: 0.86,
  noseLength: 0.88,
  noseWidth: 0.80,
  eyeSpacing: 1.14,
  browDepth: 0.92,
  eyeHeight: -1,
});

export const ARAGORN_ANATOMY = Object.freeze({
  jawWidth: 1.02,
  chinLength: 1.06,
  noseLength: 1.08,
  noseWidth: 0.96,
  eyeSpacing: 0.98,
  browDepth: 0.78,
  customBrows: true, // drawAragornSignature supplies the Ranger and King brows.
  eyeHeight: -1,
});

export const GALADRIEL_ANATOMY = Object.freeze({
  jawWidth: 0.78,
  chinLength: 1.00,
  noseLength: 0.96,
  noseWidth: 0.84,
  eyeSpacing: 1.02,
  browDepth: 0.28,
  customBrows: true,
  eyeHeight: 1,
});

export const BALROG_ANATOMY = Object.freeze({
  jawWidth: 1.24,
  chinLength: 1.12,
  noseLength: 1.05,
  noseWidth: 1.24,
  eyeSpacing: 1.08,
  browDepth: 1.0,
  eyeHeight: -2,
});

/**
 * Build a story-driven frozen cast sheet. Pass per-Short `purpose` strings
 * so every project satisfies `director-playbook.md#shorts-casting-and-captions`.
 */
export function createLotrCast(purposes = {}) {
  return createCast({
    gandalf: {
      role: "Maia wizard of the Grey Order",
      purpose: purposes.gandalf || "Grey wanderer and counselor of Middle-earth",
      build: "lean",
      hair: "#C6C0B4",
      skin: "#DEC1A2",
      tunic: "#47505A",
      outfitCol: "#47505A",
      hairStyle: "parted",
      anatomy: GANDALF_ANATOMY,
    },
    gandalfLord: {
      role: "Ring-Lord Gandalf",
      purpose: purposes.gandalfLord || "Radiant sovereign wielding the One Ring",
      build: "lean",
      hair: "#ECE5D6",
      skin: "#E2C3A3",
      tunic: "#E8DFCB",
      outfitCol: "#E8DFCB",
      hairStyle: "parted",
      anatomy: GANDALF_ANATOMY,
    },
    frodo: {
      role: "Shire Ring-bearer",
      purpose: purposes.frodo || "Hobbit carrying and offering the One Ring",
      build: "lean",
      hair: "#241710",
      skin: "#E4C0A0",
      tunic: "#4A3423",
      outfitCol: "#304434",
      hairStyle: "parted",
      anatomy: FRODO_ANATOMY,
    },
    sam: {
      role: "Loyal Shire Hobbit & gardener",
      purpose: purposes.sam || "Steadfast companion bearing provisions and hope",
      build: "stocky",
      hair: "#6B4423",
      skin: "#E5B992",
      tunic: "#5A4A2E",
      outfitCol: "#3B4B34",
      hairStyle: "parted",
      anatomy: SAM_ANATOMY,
    },
    gollum: {
      role: "Ring-corrupted creature of the Misty Mountains",
      purpose: purposes.gollum || "Obsessed stalker bound to the One Ring",
      build: "lean",
      hair: "#1A1916",
      skin: "#A8AE9C",
      tunic: "#2A2622",
      outfitCol: "#2A2622",
      hairStyle: "parted",
      anatomy: GOLLUM_ANATOMY,
    },
    gollumManga: {
      role: "Ring-corrupted creature of the Misty Mountains",
      purpose: purposes.gollumManga || "Obsessed stalker bound to the One Ring",
      build: "lean",
      hair: "#1D1B17",
      skin: "#9EA499",
      tunic: "#2A2622",
      outfitCol: "#2A2622",
      hairStyle: "parted",
      anatomy: GOLLUM_ANATOMY,
    },
    aragorn: {
      role: "Ranger of the North / Heir of Isildur",
      purpose: purposes.aragorn || "Dunedain ranger and king wielding Anduril",
      build: "lean",
      hair: "#221A15",
      skin: "#D8AE89",
      tunic: "#2E352B",
      outfitCol: "#242B22",
      hairStyle: "parted",
      eyeCol: "#5B748C",
      anatomy: ARAGORN_ANATOMY,
    },
    galadriel: {
      role: "Lady of Lothlorien / Noldor Elf-queen",
      purpose: purposes.galadriel || "Keeper of Nenya and the Phial of Earendil",
      build: "lean",
      hair: "#F4E6A8",
      skin: "#F2DFCE",
      tunic: "#EAEAE6",
      outfitCol: "#EAEAE6",
      hairStyle: "parted",
      eyeCol: "#6B8EB2",
      anatomy: GALADRIEL_ANATOMY,
    },
    balrog: {
      role: "Ancient Maiar demon of shadow and flame",
      purpose: purposes.balrog || "Durin's Bane wielding flame whip and magma blade",
      build: "stocky",
      hair: "#140D10",
      skin: "#1A1014",
      tunic: "#140D10",
      outfitCol: "#140D10",
      hairStyle: "parted",
      anatomy: BALROG_ANATOMY,
    },
  });
}

// ---------- Tapered Anatomical 5-Digit Hand (1 thumb + 4 fingers, middle longest) ----------
function drawTaperedDigit(ctx, bx, by, ang, segLens, segWidths, curl, skin, shade, ink, hasNail = true) {
  let x = bx, y = by, a = ang;
  const pts = [[x, y]];
  for (let s = 0; s < segLens.length; s++) {
    a += curl * (0.42 + s * 0.18);
    x += Math.cos(a) * segLens[s];
    y += Math.sin(a) * segLens[s];
    pts.push([x, y]);
  }
  const left = [], right = [];
  for (let i = 0; i < pts.length; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[Math.min(pts.length - 1, i + 1)];
    const dx = p1[0] - p0[0], dy = p1[1] - p0[1];
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len, ny = dx / len;
    const hw = segWidths[i] * 0.5;
    left.push([pts[i][0] + nx * hw, pts[i][1] + ny * hw]);
    right.push([pts[i][0] - nx * hw, pts[i][1] - ny * hw]);
  }
  const poly = new Path2D();
  poly.moveTo(left[0][0], left[0][1]);
  for (let i = 1; i < left.length; i++) poly.lineTo(left[i][0], left[i][1]);
  const tip = pts[pts.length - 1], prev = pts[pts.length - 2];
  const ta = Math.atan2(tip[1] - prev[1], tip[0] - prev[0]);
  const tipR = segWidths[segWidths.length - 1] * 0.5;
  poly.quadraticCurveTo(
    tip[0] + Math.cos(ta) * tipR * 1.15,
    tip[1] + Math.sin(ta) * tipR * 1.15,
    right[right.length - 1][0],
    right[right.length - 1][1]
  );
  for (let i = right.length - 2; i >= 0; i--) poly.lineTo(right[i][0], right[i][1]);
  poly.closePath();

  const dg = ctx.createLinearGradient(left[1][0], left[1][1], right[1][0], right[1][1]);
  dg.addColorStop(0, skin); dg.addColorStop(0.68, skin); dg.addColorStop(1, shade);
  ctx.fillStyle = dg; ctx.fill(poly);
  ctx.strokeStyle = ink; ctx.lineWidth = Math.max(0.22, segWidths[0] * 0.08); ctx.lineJoin = "round"; ctx.stroke(poly);

  ctx.strokeStyle = "rgba(38, 22, 18, 0.55)"; ctx.lineWidth = Math.max(0.14, segWidths[0] * 0.045);
  for (let j = 1; j <= 2; j++) {
    ctx.beginPath();
    ctx.moveTo(lerp(left[j][0], right[j][0], 0.22), lerp(left[j][1], right[j][1], 0.22));
    ctx.lineTo(lerp(left[j][0], right[j][0], 0.78), lerp(left[j][1], right[j][1], 0.78));
    ctx.stroke();
  }
  if (hasNail) {
    ctx.save();
    ctx.translate(tip[0] - Math.cos(ta) * tipR * 0.55, tip[1] - Math.sin(ta) * tipR * 0.55);
    ctx.rotate(ta);
    ctx.fillStyle = "rgba(255, 240, 226, 0.58)"; ctx.strokeStyle = "rgba(52, 30, 22, 0.35)";
    ctx.lineWidth = Math.max(0.1, tipR * 0.08);
    ctx.beginPath(); ctx.ellipse(0, 0, tipR * 0.65, tipR * 0.48, 0, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.restore();
  }
}

export function drawSculptedHand(ctx, wx, wy, scale, angle, side, curl, skin = "#DFC2A4", ink = TAISHO_PAL.sumi) {
  const shade = "#A57C60";
  const curls = Array.isArray(curl) ? curl : [curl * 0.75, curl, curl * 1.04, curl * 0.96, curl * 0.88];
  ctx.save();
  ctx.translate(wx, wy); ctx.rotate(angle); ctx.scale(scale, scale * side);

  const palm = new Path2D();
  palm.moveTo(-2.5, -5.2);
  palm.bezierCurveTo(2.0, -9.2, 8.8, -9.8, 12.6, -7.8);
  palm.quadraticCurveTo(13.8, -1.0, 12.2, 7.6);
  palm.bezierCurveTo(7.4, 9.8, 1.5, 8.2, -2.5, 4.6);
  palm.closePath();

  const pg = ctx.createLinearGradient(-2, -9, 12, 9);
  pg.addColorStop(0, skin); pg.addColorStop(0.65, skin); pg.addColorStop(1, shade);
  ctx.fillStyle = pg; ctx.fill(palm); ctx.strokeStyle = ink; ctx.lineWidth = 0.42; ctx.stroke(palm);

  ctx.strokeStyle = "rgba(42, 24, 18, 0.36)"; ctx.lineWidth = 0.24;
  ctx.beginPath(); ctx.moveTo(2.2, -3.5); ctx.quadraticCurveTo(6.0, -1.0, 8.2, 4.5); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(1.5, -1.5); ctx.lineTo(10.8, -4.5); ctx.stroke();

  const fingerDefs = [
    { i: 4, bx: 11.0, by:  6.4, ang:  0.19, lens: [4.2, 3.1, 2.3], ws: [3.2, 2.6, 2.1, 1.45] },
    { i: 3, bx: 12.0, by:  2.2, ang:  0.07, lens: [5.6, 4.1, 3.0], ws: [3.7, 3.0, 2.4, 1.65] },
    { i: 2, bx: 12.5, by: -2.2, ang: -0.02, lens: [6.4, 4.6, 3.3], ws: [3.9, 3.2, 2.6, 1.75] },
    { i: 1, bx: 11.6, by: -6.4, ang: -0.14, lens: [5.5, 4.0, 2.9], ws: [3.8, 3.1, 2.4, 1.65] },
  ];
  for (const fd of fingerDefs) drawTaperedDigit(ctx, fd.bx, fd.by, fd.ang, fd.lens, fd.ws, curls[fd.i], skin, shade, ink, true);

  ctx.save();
  const thenar = new Path2D();
  thenar.moveTo(-1.8, -4.6); thenar.bezierCurveTo(1.2, -9.2, 5.4, -9.6, 6.2, -6.2);
  thenar.bezierCurveTo(6.6, -3.2, 4.2, -1.6, 1.2, -2.6); thenar.closePath();
  ctx.fillStyle = skin; ctx.fill(thenar);
  ctx.strokeStyle = "rgba(42, 24, 18, 0.32)"; ctx.lineWidth = 0.28;
  ctx.beginPath(); ctx.moveTo(2.4, -2.9); ctx.quadraticCurveTo(5.6, -4.4, 5.8, -7.2); ctx.stroke();
  ctx.restore();
  drawTaperedDigit(ctx, 2.8, -5.8, -0.92, [4.6, 3.6, 2.6], [4.6, 3.7, 2.9, 1.95], curls[0], skin, shade, ink, true);
  ctx.restore();
}

export function drawSleevedHand(ctx, wristX, wristY, forearmStartX, forearmStartY, sleeveCol, cuffCol, handScale, angle, side, curl, skin, ink = TAISHO_PAL.sumi) {
  const dx = wristX - forearmStartX, dy = wristY - forearmStartY;
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len, ny = dx / len;
  const wStart = handScale * 14.5, wEnd = handScale * 7.6;

  const sleeve = new Path2D();
  sleeve.moveTo(forearmStartX + nx * wStart, forearmStartY + ny * wStart);
  sleeve.quadraticCurveTo(lerp(forearmStartX, wristX, 0.55) + nx * wStart * 0.92, lerp(forearmStartY, wristY, 0.55) + ny * wStart * 0.92 + handScale * 2.5, wristX + nx * wEnd, wristY + ny * wEnd);
  sleeve.lineTo(wristX - nx * wEnd, wristY - ny * wEnd);
  sleeve.quadraticCurveTo(lerp(forearmStartX, wristX, 0.55) - nx * wStart * 0.78, lerp(forearmStartY, wristY, 0.55) - ny * wStart * 0.78, forearmStartX - nx * wStart, forearmStartY - ny * wStart);
  sleeve.closePath();

  const sg = ctx.createLinearGradient(wristX + nx * wStart, wristY + ny * wStart, wristX - nx * wStart, wristY - ny * wStart);
  sg.addColorStop(0, sleeveCol); sg.addColorStop(0.55, cuffCol); sg.addColorStop(1, "#181418");
  ctx.fillStyle = sg; ctx.fill(sleeve);
  ctx.strokeStyle = ink; ctx.lineWidth = Math.max(2.2, handScale * 0.34); ctx.stroke(sleeve);

  drawGPenStroke(ctx, [
    [lerp(forearmStartX, wristX, 0.25) + nx * wStart * 0.35, lerp(forearmStartY, wristY, 0.25) + ny * wStart * 0.35],
    [lerp(forearmStartX, wristX, 0.65) + nx * wEnd * 0.25, lerp(forearmStartY, wristY, 0.65) + ny * wEnd * 0.25],
    [wristX + nx * wEnd * 0.2, wristY + ny * wEnd * 0.2],
  ], Math.max(1.8, handScale * 0.22), "rgba(18,14,16,0.42)", true);

  drawSculptedHand(ctx, wristX, wristY, handScale, angle, side, curl, skin, ink);
}

// ---------- Props & Character Signatures ----------
export function drawOneRing(ctx, x, y, r, t, opts = {}) {
  const { glow = 1.0, runeAlpha = 0.92, tilt = -0.22, aspect = 0.68, ember = true } = opts;
  ctx.save();
  ctx.translate(x, y); ctx.rotate(tilt);

  if (glow > 0.02) {
    ctx.save(); ctx.globalCompositeOperation = "screen";
    const gr = r * (3.2 + 0.25 * Math.sin(t * 5.2));
    const halo = ctx.createRadialGradient(0, 0, r * 0.22, 0, 0, gr);
    halo.addColorStop(0, `rgba(255, 224, 120, ${0.72 * glow})`);
    halo.addColorStop(0.35, `rgba(255, 134, 42, ${0.38 * glow})`);
    halo.addColorStop(1, "rgba(255, 90, 20, 0)");
    ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(0, 0, gr, 0, TAU); ctx.fill();
    ctx.restore();
  }

  const rxOut = r, ryOut = r * aspect, rxIn = r * 0.72, ryIn = r * 0.72 * aspect;
  const band = new Path2D();
  band.ellipse(0, 0, rxOut, ryOut, 0, 0, TAU);
  band.ellipse(0, 0, rxIn, ryIn, 0, 0, TAU);
  const grad = ctx.createLinearGradient(-rxOut, -ryOut, rxOut, ryOut);
  grad.addColorStop(0, "#FFF4C2"); grad.addColorStop(0.28, "#F2BA4E"); grad.addColorStop(0.58, "#B46A1F");
  grad.addColorStop(0.84, "#F8D16B"); grad.addColorStop(1, "#703A12");
  ctx.fillStyle = grad; ctx.fill(band, "evenodd");
  ctx.strokeStyle = "#3A1C0A"; ctx.lineWidth = Math.max(1.5, r * 0.045);
  ctx.beginPath(); ctx.ellipse(0, 0, rxOut, ryOut, 0, 0, TAU); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(0, 0, rxIn, ryIn, 0, 0, TAU); ctx.stroke();

  const glintA = t * 1.4 - 1.1;
  ctx.fillStyle = "rgba(255, 252, 232, 0.90)";
  ctx.beginPath();
  ctx.ellipse(Math.cos(glintA) * r * 0.87, Math.sin(glintA) * r * 0.87 * aspect, r * 0.14, r * 0.055, glintA + PI * 0.5, 0, TAU);
  ctx.fill();

  if (runeAlpha > 0.05 && ember) {
    ctx.save();
    ctx.strokeStyle = `rgba(255, 88, 24, ${runeAlpha * (0.72 + 0.28 * Math.sin(t * 6.4))})`;
    ctx.lineWidth = Math.max(1.2, r * 0.042); ctx.lineCap = "round";
    for (let i = 0; i < 7; i++) {
      const a0 = 0.25 + i * 0.38 + Math.sin(t * 0.9 + i) * 0.02;
      ctx.beginPath(); ctx.ellipse(0, 0, r * 0.86, r * 0.86 * aspect, 0, a0, a0 + 0.18 + (i % 2) * 0.08); ctx.stroke();
    }
    ctx.restore();
  }
  ctx.restore();
}

export function drawPainterlyEyes(ctx, turn, opts = {}) {
  const { lord = false, intense = 0.5, gazeX = 0.0, eyeFire = 0.0, skin = "#DEC1A2" } = opts;
  const irisCol = lord ? "#B6913E" : "#5B748C";
  const rimSkin = lord ? "#E2C3A3" : skin;

  for (const sx of [-1, 1]) {
    const ex = sx * 19 + turn * 10, ey = -24;
    const sg = ctx.createRadialGradient(ex, ey, 8, ex, ey, 21);
    sg.addColorStop(0, rimSkin); sg.addColorStop(0.68, rimSkin); sg.addColorStop(1, "rgba(226, 195, 163, 0)");
    ctx.fillStyle = sg; ctx.beginPath(); ctx.ellipse(ex, ey, 21, 15, 0, 0, TAU); ctx.fill();

    const bg = ctx.createLinearGradient(ex, ey - 14, ex, ey + 2);
    bg.addColorStop(0, "rgba(42, 24, 18, 0.34)"); bg.addColorStop(0.65, "rgba(42, 24, 18, 0.10)"); bg.addColorStop(1, "rgba(42, 24, 18, 0)");
    ctx.fillStyle = bg; ctx.beginPath(); ctx.ellipse(ex, ey - 6, 17, 7, 0, PI, TAU); ctx.fill();

    const eyeW = 12.2, eyeH = 4.6 - intense * 0.9;
    const eyeP = new Path2D();
    eyeP.moveTo(ex - eyeW, ey + 0.8);
    eyeP.quadraticCurveTo(ex, ey - eyeH * 1.45, ex + eyeW, ey - 0.6);
    eyeP.quadraticCurveTo(ex, ey + eyeH * 1.15, ex - eyeW, ey + 0.8);
    eyeP.closePath();
    ctx.fillStyle = "#EDE6D8"; ctx.fill(eyeP);

    ctx.save(); ctx.clip(eyeP);
    ctx.fillStyle = "rgba(28, 16, 16, 0.30)"; ctx.fillRect(ex - eyeW, ey - eyeH * 2, eyeW * 2, eyeH * 1.15);
    const ix = ex + gazeX * 2.5;
    ctx.fillStyle = irisCol; ctx.beginPath(); ctx.arc(ix, ey - 0.2, 4.1, 0, TAU); ctx.fill();
    ctx.strokeStyle = "#18100C"; ctx.lineWidth = 0.7; ctx.stroke();
    ctx.fillStyle = "#0F0A0A"; ctx.beginPath(); ctx.arc(ix, ey - 0.2, 1.9, 0, TAU); ctx.fill();
    ctx.fillStyle = "#FFF8E4"; ctx.beginPath(); ctx.arc(ix + 1.4, ey - 1.5, 1.15, 0, TAU); ctx.fill();
    ctx.restore();

    drawGPenStroke(ctx, [[ex - eyeW - 1, ey + 1.0], [ex, ey - eyeH * 1.52], [ex + eyeW + 1, ey - 0.6]], 3.2, "#120E10", true);
    ctx.strokeStyle = "rgba(38, 22, 18, 0.38)"; ctx.lineWidth = 0.95;
    ctx.beginPath(); ctx.moveTo(ex - eyeW * 0.62, ey + eyeH + 2.0); ctx.quadraticCurveTo(ex, ey + eyeH + 3.2, ex + eyeW * 0.62, ey + eyeH + 1.6); ctx.stroke();

    if (eyeFire > 0.05) {
      ctx.save(); ctx.globalCompositeOperation = "screen";
      const eg = ctx.createRadialGradient(ix, ey, 1, ix, ey, 18 * eyeFire);
      eg.addColorStop(0, `rgba(255, 250, 210, ${0.88 * eyeFire})`);
      eg.addColorStop(0.5, `rgba(255, 198, 86, ${0.46 * eyeFire})`);
      eg.addColorStop(1, "rgba(255, 160, 48, 0)");
      ctx.fillStyle = eg; ctx.beginPath(); ctx.arc(ix, ey, 18 * eyeFire, 0, TAU); ctx.fill();
      ctx.restore();
    }
  }
}

export function drawGandalfRobeOverlay(ctx, anchors, scale, facing, opts = {}) {
  const { lord = false, isBody = false } = opts;
  if (isBody) return;
  const cx = anchors.chest.x, cy = anchors.head.y + 84 * scale;
  const robeCol = lord ? "#E6DEC8" : "#444C56", robeDark = lord ? "#8C7D5C" : "#1F242B";
  const robeHi = lord ? "#FFF9EA" : "#6A737F", trimCol = lord ? "#D8A642" : "#8E8572";

  ctx.save();
  ctx.translate(cx, cy); ctx.scale(scale * facing, scale);

  const mantle = new Path2D();
  mantle.moveTo(-42, -12); mantle.bezierCurveTo(-78, 8, -110, 42, -116, 134);
  mantle.lineTo(-108, 490); mantle.lineTo(108, 490); mantle.lineTo(116, 134);
  mantle.bezierCurveTo(110, 42, 78, 8, 42, -12); mantle.quadraticCurveTo(0, 22, -42, -12); mantle.closePath();

  const mg = ctx.createLinearGradient(-110, 0, 110, 240);
  mg.addColorStop(0, robeDark); mg.addColorStop(0.55, robeCol); mg.addColorStop(1, robeHi);
  ctx.fillStyle = mg; ctx.fill(mantle);
  ctx.strokeStyle = lord ? "#3A2D1A" : TAISHO_PAL.sumi; ctx.lineWidth = 2.4; ctx.stroke(mantle);

  for (const sx of [-1, 1]) {
    const lapel = new Path2D();
    lapel.moveTo(sx * 44, -10); lapel.quadraticCurveTo(sx * 24, 34, sx * 6, 98);
    lapel.lineTo(sx * 36, 490); lapel.lineTo(sx * 76, 490); lapel.quadraticCurveTo(sx * 76, 84, sx * 44, -10); lapel.closePath();
    ctx.fillStyle = sx < 0 ? robeDark : robeCol; ctx.fill(lapel);
    ctx.strokeStyle = lord ? "#4A3A20" : TAISHO_PAL.sumi; ctx.lineWidth = 1.6; ctx.stroke(lapel);
    drawGPenStroke(ctx, [[sx * 64, 24], [sx * 72, 180], [sx * 68, 420]], 2.2, "rgba(18,14,16,0.34)", true);
  }

  ctx.strokeStyle = trimCol; ctx.lineWidth = lord ? 4.5 : 2.8;
  ctx.beginPath(); ctx.moveTo(-42, -6); ctx.lineTo(0, 74); ctx.lineTo(42, -6); ctx.stroke();
  ctx.fillStyle = lord ? "#F5C85C" : "#B0A894";
  ctx.beginPath(); ctx.ellipse(0, 76, 15, 11, 0, 0, TAU); ctx.fill();
  ctx.strokeStyle = TAISHO_PAL.sumi; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = lord ? "#FF5428" : "#6E8EA8";
  ctx.beginPath(); ctx.arc(0, 76, 5.2, 0, TAU); ctx.fill();
  ctx.restore();
}

export function drawGandalfSignature(ctx, anchors, scale, facing, turn, t, opts = {}) {
  const {
    isBody = false, lord = false, hat = !lord, halo = lord,
    beardFlow = 1.0, wind = 0.0, headTilt = 0, eyeFire = 0,
    skipRobe = false, silhouette = false, intense = 0.5, gazeX = 0.0,
    softFace = false,
    hatLift = 0, // raises the brim clear of the rig eyes
    paintedEyes = true, // false keeps the rig eyes, which show moods
  } = opts;

  if (!skipRobe && !isBody) drawGandalfRobeOverlay(ctx, anchors, scale, facing, { lord, isBody });

  const k = scale * (isBody ? 0.58 : 1.0);
  const hx = anchors.head.x, hy = anchors.head.y + (isBody ? 10 * k : 24 * k);
  const ink = silhouette ? "#120E10" : lord ? "#2B2014" : TAISHO_PAL.sumi;
  const hairMain = silhouette ? "#EFE5D0" : lord ? "#F4EFE4" : "#CFCAC0";
  const hairShade = silhouette ? "#B8B0A0" : lord ? "#B2A48A" : "#7A746C";
  const hairHi = "#FFFFFF";
  const swayX = Math.sin(t * 2.2) * 5.0 * wind + wind * 8.0;

  ctx.save();
  ctx.translate(hx, hy); ctx.scale(k * facing, k); ctx.rotate(headTilt);

  if (halo) {
    ctx.save(); ctx.globalCompositeOperation = "screen";
    const hr = 122 + Math.sin(t * 3.1) * 6;
    const hg = ctx.createRadialGradient(0, -18, 22, 0, -18, hr * 1.48);
    hg.addColorStop(0, "rgba(255, 246, 198, 0.90)"); hg.addColorStop(0.5, "rgba(244, 178, 72, 0.48)"); hg.addColorStop(1, "rgba(244, 160, 48, 0)");
    ctx.fillStyle = hg; ctx.beginPath(); ctx.arc(0, -18, hr * 1.48, 0, TAU); ctx.fill();
    ctx.restore();
    ctx.strokeStyle = "#F5CA6A"; ctx.lineWidth = 4.2; ctx.beginPath(); ctx.arc(0, -22, 86, 0, TAU); ctx.stroke();
    ctx.strokeStyle = "#FFF8DC"; ctx.lineWidth = 1.9;
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * TAU + t * 0.12;
      ctx.beginPath(); ctx.moveTo(Math.cos(a) * 90, -22 + Math.sin(a) * 90);
      ctx.lineTo(Math.cos(a) * (i % 2 === 0 ? 128 : 106), -22 + Math.sin(a) * (i % 2 === 0 ? 128 : 106)); ctx.stroke();
    }
  }

  if (!hat) {
    const crown = new Path2D();
    crown.moveTo(-54, -20); crown.bezierCurveTo(-60, -76, -34, -104, 0, -106);
    crown.bezierCurveTo(38, -104, 62, -74, 56, -20);
    crown.quadraticCurveTo(44, -64, 14, -68); crown.quadraticCurveTo(-8, -72, -16, -54); crown.quadraticCurveTo(-36, -66, -54, -20); crown.closePath();
    const cg = ctx.createLinearGradient(-56, -102, 56, -24);
    cg.addColorStop(0, hairShade); cg.addColorStop(0.55, hairMain); cg.addColorStop(1, hairHi);
    ctx.fillStyle = cg; ctx.fill(crown); ctx.strokeStyle = ink; ctx.lineWidth = 1.8; ctx.stroke(crown);
    for (const [x0, y0, cx1, cy1, x1, y1, col] of [
      [-48, -56, -28, -94, 4, -92, hairHi], [-28, -72, 2, -88, 34, -68, hairShade],
      [-14, -62, 16, -78, 46, -42, hairHi], [-46, -38, -32, -62, -12, -52, hairShade],
    ]) drawGPenStroke(ctx, [[x0, y0], [cx1, cy1], [x1, y1]], 2.2, col, true);
  }

  if (!isBody && !silhouette) {
    if (paintedEyes) drawPainterlyEyes(ctx, turn, {
      lord, intense, gazeX, eyeFire,
      skin: lord ? "#E2C3A3" : "#DEC1A2",
      shade: softFace ? "#6C4C3A" : "#9E7A60",
    });
  }

  for (const sx of [-1, 1]) {
    const lock = new Path2D();
    lock.moveTo(sx * 40, -56);
    lock.bezierCurveTo(sx * 64, -16, sx * 68 + swayX * 0.5, 32, sx * 56 + swayX, 92);
    lock.quadraticCurveTo(sx * 38 + swayX * 0.6, 62, sx * 38, 12); lock.closePath();
    ctx.fillStyle = sx < 0 ? hairShade : hairMain; ctx.fill(lock); ctx.strokeStyle = ink; ctx.lineWidth = 1.8; ctx.stroke(lock);
  }

  const mx = turn * 11;
  ctx.fillStyle = hairMain;
  const mus = new Path2D();
  mus.moveTo(mx - 27, 16); mus.quadraticCurveTo(mx - 8, 5.5, mx, 11);
  mus.quadraticCurveTo(mx + 8, 5.5, mx + 27, 16); mus.quadraticCurveTo(mx + 22, 23, mx + 10, 17);
  mus.quadraticCurveTo(mx, 13.5, mx - 10, 17); mus.quadraticCurveTo(mx - 22, 23, mx - 27, 16);
  mus.closePath(); ctx.fill(mus); ctx.strokeStyle = ink; ctx.lineWidth = 1.5; ctx.stroke(mus);

  const bLen = (isBody ? 96 : 122) * beardFlow;
  const beard = new Path2D();
  beard.moveTo(-36 + mx * 0.3, 18);
  beard.quadraticCurveTo(-50 + swayX * 0.4, 62, -28 + swayX * 0.9, bLen * 0.88);
  beard.quadraticCurveTo(-6 + swayX * 1.1, bLen * 1.09, 4 + swayX * 1.1, bLen);
  beard.quadraticCurveTo(22 + swayX * 0.85, bLen * 0.88, 39 + swayX * 0.45, 62);
  beard.quadraticCurveTo(45 + mx * 0.2, 34, 34 + mx * 0.3, 18);
  beard.quadraticCurveTo(mx + 14, 32, mx, 31); beard.quadraticCurveTo(mx - 14, 32, -36 + mx * 0.3, 18);
  beard.closePath();
  const bg = ctx.createLinearGradient(-44, 18, 40, bLen);
  bg.addColorStop(0, hairHi); bg.addColorStop(0.55, hairMain); bg.addColorStop(1, hairShade);
  ctx.fillStyle = bg; ctx.fill(beard); ctx.strokeStyle = ink; ctx.lineWidth = 2.0; ctx.stroke(beard);

  for (let i = -3; i <= 3; i++) {
    const sx = i * 9.5 + mx * 0.25, ex = i * 5.2 + swayX * (0.75 + Math.abs(i) * 0.08), ey = bLen * (0.94 - Math.abs(i) * 0.08);
    drawGPenStroke(ctx, [[sx, 33], [(sx + ex) * 0.5 + swayX * 0.3, (33 + ey) * 0.5], [ex, ey]], 1.8, i < 0 ? hairShade : hairHi, true);
  }

  for (const sx of [-1, 1]) {
    const bx = sx * 19 + turn * 10;
    const brow = new Path2D();
    brow.moveTo(bx - sx * 13, -36); brow.quadraticCurveTo(bx + sx * 4, -50, bx + sx * 19, -36);
    brow.quadraticCurveTo(bx + sx * 4, -40, bx - sx * 13, -36); brow.closePath();
    ctx.fillStyle = hairHi; ctx.fill(brow); ctx.strokeStyle = ink; ctx.lineWidth = 1.4; ctx.stroke(brow);
  }

  if (hat) {
    ctx.save(); ctx.translate(0, -hatLift);
    const brim = new Path2D();
    brim.ellipse(0, -56, 88, 23, -0.05, 0, TAU);
    ctx.fillStyle = silhouette ? "#120E10" : "#3A424E"; ctx.fill(brim);
    ctx.strokeStyle = silhouette ? "#EFE5D0" : ink; ctx.lineWidth = silhouette ? 3.2 : 2.6; ctx.stroke(brim);
    if (!silhouette) {
      ctx.fillStyle = "rgba(14, 12, 18, 0.30)"; ctx.beginPath(); ctx.ellipse(0, -52, 58, 12, 0, 0, PI); ctx.fill();
    }
    const cone = new Path2D();
    cone.moveTo(-46, -59); cone.bezierCurveTo(-40, -112, -24, -160, 18, -196);
    cone.bezierCurveTo(6, -152, 34, -116, 46, -59); cone.quadraticCurveTo(0, -46, -46, -59); cone.closePath();
    if (silhouette) {
      ctx.fillStyle = "#120E10"; ctx.fill(cone); ctx.strokeStyle = "#EFE5D0"; ctx.lineWidth = 3.0; ctx.stroke(cone);
    } else {
      const cg = ctx.createLinearGradient(-44, -62, 36, -172);
      cg.addColorStop(0, "#242A34"); cg.addColorStop(0.55, "#4E5764"); cg.addColorStop(1, "#727C8A");
      ctx.fillStyle = cg; ctx.fill(cone); ctx.strokeStyle = ink; ctx.lineWidth = 2.6; ctx.stroke(cone);
      drawGPenStroke(ctx, [[-44, -65], [0, -54], [44, -65]], 7.5, "#20242B", false);
      drawGPenStroke(ctx, [[-22, -108], [2, -102], [22, -112]], 2.2, "rgba(18,14,16,0.52)", true);
    }
    ctx.restore();
  }
  ctx.restore();
}

export function drawWizardStaff(ctx, hand, scale, angle = -0.18, t = 0, glow = 0.0) {
  ctx.save();
  ctx.translate(hand.x, hand.y); ctx.rotate(angle); ctx.scale(scale, scale);
  const shaft = new Path2D("M-5 -210 L5 -210 L7 250 L-6 250 Z");
  const wg = ctx.createLinearGradient(-6, 0, 7, 0);
  wg.addColorStop(0, "#2E2017"); wg.addColorStop(0.5, "#6E4F37"); wg.addColorStop(1, "#3A271B");
  ctx.fillStyle = wg; ctx.fill(shaft); ctx.strokeStyle = TAISHO_PAL.sumi; ctx.lineWidth = 2.2; ctx.stroke(shaft);
  drawGPenStroke(ctx, [[-4, -205], [-20, -242], [-12, -280], [2, -296]], 9.5, "#5A3F2B", true);
  drawGPenStroke(ctx, [[4, -205], [20, -244], [10, -278]], 8.5, "#4E3624", true);
  drawGPenStroke(ctx, [[-4, -205], [-20, -242], [-12, -280], [2, -296]], 2.2, TAISHO_PAL.sumi, true);
  if (glow > 0.04) {
    ctx.save(); ctx.globalCompositeOperation = "screen";
    const gr = 92 + Math.sin(t * 6.0) * 10;
    const g = ctx.createRadialGradient(0, -252, 4, 0, -252, gr);
    g.addColorStop(0, `rgba(255, 252, 224, ${0.95 * glow})`);
    g.addColorStop(0.4, `rgba(248, 198, 92, ${0.52 * glow})`);
    g.addColorStop(1, "rgba(248, 160, 48, 0)");
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, -252, gr, 0, TAU); ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

export function drawGlamdringSword(ctx, hand, scale, angle = -0.75, t = 0, glow = 0.6) {
  ctx.save();
  ctx.translate(hand.x, hand.y); ctx.rotate(angle); ctx.scale(scale, scale);
  const blade = new Path2D("M-8 -28 L8 -28 L5.5 -292 L0 -330 L-5.5 -292 Z");
  const bg = ctx.createLinearGradient(-8, -160, 8, -160);
  bg.addColorStop(0, "#6E849A"); bg.addColorStop(0.48, "#FAFBFD"); bg.addColorStop(1, "#526478");
  ctx.fillStyle = bg; ctx.fill(blade); ctx.strokeStyle = TAISHO_PAL.sumi; ctx.lineWidth = 2.2; ctx.stroke(blade);
  ctx.strokeStyle = "rgba(40,56,74,0.55)"; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.moveTo(0, -40); ctx.lineTo(0, -240); ctx.stroke();
  if (glow > 0.04) {
    ctx.save(); ctx.globalCompositeOperation = "screen";
    const sg = ctx.createRadialGradient(0, -180, 6, 0, -180, 96);
    sg.addColorStop(0, `rgba(255, 244, 190, ${0.75 * glow})`);
    sg.addColorStop(0.5, `rgba(180, 224, 255, ${0.32 * glow})`);
    sg.addColorStop(1, "rgba(180, 224, 255, 0)");
    ctx.fillStyle = sg; ctx.fillRect(-95, -340, 190, 320);
    ctx.restore();
  }
  ctx.fillStyle = "#C2A15A";
  ctx.beginPath(); ctx.moveTo(-46, -22); ctx.quadraticCurveTo(0, -14, 46, -22); ctx.lineTo(42, -32); ctx.quadraticCurveTo(0, -24, -42, -32); ctx.closePath();
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#2E2522"; ctx.fillRect(-6.5, -18, 13, 48); ctx.strokeRect(-6.5, -18, 13, 48);
  ctx.fillStyle = "#C2A15A"; ctx.beginPath(); ctx.ellipse(0, 34, 10, 8, 0, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.restore();
}

/**
 * Armored Sauron renderer. Pass `tPose: true` for a full-body reference sheet
 * with horizontal extended gauntleted arms and planted greaves.
 */
export function drawSauronArmored(ctx, x, y, scale, t, opts = {}) {
  const { eyePulse = 1.0, maceRaise = 0.0, rimCol = "#FF4B28", showMace = true, sideTilt = 0.0, tPose = false } = opts;
  ctx.save();
  ctx.translate(x, y); ctx.rotate(sideTilt); ctx.scale(scale, scale);

  const sway = Math.sin(t * 2.4) * 24;
  const cloakBottom = tPose ? 450 : 720;
  const cloak = new Path2D();
  cloak.moveTo(-132, -90);
  cloak.bezierCurveTo(-248, 55, -286 + sway, 260, -270 + sway * 1.1, cloakBottom);
  cloak.lineTo(270 + sway * 0.5, cloakBottom);
  cloak.bezierCurveTo(286 + sway * 0.4, 240, 248, 55, 132, -90);
  cloak.closePath();
  const clg = ctx.createLinearGradient(-240, 0, 240, cloakBottom);
  clg.addColorStop(0, "#080509"); clg.addColorStop(0.65, "#110B12"); clg.addColorStop(1, "#060306");
  ctx.fillStyle = clg; ctx.fill(cloak);
  ctx.strokeStyle = "#2A1419"; ctx.lineWidth = 3.0; ctx.stroke(cloak);

  // Horizontal T-pose armored arms + gauntlets + 5-digit iron hands
  if (tPose) {
    for (const sx of [-1, 1]) {
      const arm = new Path2D();
      arm.moveTo(sx * 95, -96);
      arm.lineTo(sx * 318, -88);
      arm.lineTo(sx * 318, -50);
      arm.lineTo(sx * 95, -40);
      arm.closePath();
      ctx.fillStyle = createCangianteGradient(ctx, sx * 95, -96, sx * 318, -50, "obsidian_ember");
      ctx.fill(arm);
      ctx.strokeStyle = "#080508"; ctx.lineWidth = 2.6; ctx.stroke(arm);
      // Spiked vambrace ridge
      drawGPenStroke(ctx, [[sx * 195, -92], [sx * 310, -86]], 2.2, rimCol, true);
      drawSculptedHand(ctx, sx * 318, -69, 3.2, sx > 0 ? 0 : PI, sx, 0.12, "#2B1E24", "#080508");
    }
    // Armored sabaton legs & greaves for full-body T-pose turnaround
    for (const sx of [-1, 1]) {
      const leg = new Path2D();
      leg.moveTo(sx * 24, 240); leg.lineTo(sx * 76, 240);
      leg.lineTo(sx * 82, 456); leg.lineTo(sx * 22, 456); leg.closePath();
      ctx.fillStyle = createCangianteGradient(ctx, sx * 22, 240, sx * 82, 456, "obsidian_ember");
      ctx.fill(leg); ctx.strokeStyle = "#080508"; ctx.lineWidth = 2.4; ctx.stroke(leg);
      // Pointed sabaton foot
      ctx.fillStyle = "#140D12";
      ctx.beginPath(); ctx.moveTo(sx * 22, 454); ctx.lineTo(sx * 88, 454); ctx.lineTo(sx * 102, 476); ctx.lineTo(sx * 18, 476); ctx.closePath();
      ctx.fill(); ctx.stroke();
    }
  }

  const tassetsBottom = tPose ? 360 : 680;
  const tassets = new Path2D();
  tassets.moveTo(-76, 178); tassets.lineTo(76, 178);
  tassets.lineTo(132, tassetsBottom); tassets.lineTo(-132, tassetsBottom); tassets.closePath();
  ctx.fillStyle = createCangianteGradient(ctx, -100, 180, 100, tassetsBottom, "obsidian_ember");
  ctx.fill(tassets); ctx.strokeStyle = "#080508"; ctx.lineWidth = 3.2; ctx.stroke(tassets);
  for (let i = -2; i <= 2; i++) {
    drawGPenStroke(ctx, [[i * 28, 192], [i * 44, tassetsBottom - 20]], 2.8, "#0A060B", false);
    if (i > 0) drawGPenStroke(ctx, [[i * 28 + 4, 200], [i * 44 + 4, tassetsBottom - 40]], 1.4, "rgba(255,112,48,0.45)", true);
  }

  for (const sx of [-1, 1]) {
    for (let layer = 2; layer >= 0; layer--) {
      const ly = -124 + layer * 34, lw = 112 + layer * 28;
      const plate = new Path2D();
      plate.moveTo(sx * (38 + layer * 10), ly - 10);
      plate.bezierCurveTo(sx * (lw * 0.72), ly - 32, sx * lw * 1.05, ly + 8, sx * (lw + 18), ly + 44);
      plate.quadraticCurveTo(sx * (lw * 0.62), ly + 56, sx * (42 + layer * 10), ly + 32);
      plate.closePath();
      ctx.fillStyle = createCangianteGradient(ctx, sx * 40, ly - 24, sx * (lw + 18), ly + 48, "obsidian_ember");
      ctx.fill(plate); ctx.strokeStyle = "#070408"; ctx.lineWidth = 2.8; ctx.stroke(plate);
      drawGPenStroke(ctx, [[sx * (54 + layer * 10), ly - 14], [sx * (lw * 0.85), ly - 4], [sx * (lw + 14), ly + 36]], 2.2, sx > 0 ? rimCol : "rgba(255,140,80,0.38)", true);
    }
    const shHorn = new Path2D();
    shHorn.moveTo(sx * 94, -124); shHorn.bezierCurveTo(sx * 124, -158, sx * 158, -192, sx * 172, -238);
    shHorn.bezierCurveTo(sx * 144, -184, sx * 136, -138, sx * 122, -104); shHorn.closePath();
    ctx.fillStyle = "#161016"; ctx.fill(shHorn); ctx.strokeStyle = rimCol; ctx.lineWidth = 1.8; ctx.stroke(shHorn);
  }

  const chest = new Path2D();
  chest.moveTo(-98, -112); chest.bezierCurveTo(-116, -68, -96, 12, -74, 88);
  chest.bezierCurveTo(-92, 134, -84, 174, -76, 196); chest.lineTo(76, 196);
  chest.bezierCurveTo(84, 174, 92, 134, 74, 88); chest.bezierCurveTo(96, 12, 116, -68, 98, -112);
  chest.quadraticCurveTo(0, -138, -98, -112); chest.closePath();
  ctx.fillStyle = createCangianteGradient(ctx, -104, -120, 102, 220, "obsidian_ember");
  ctx.fill(chest); ctx.strokeStyle = "#060307"; ctx.lineWidth = 3.6; ctx.stroke(chest);

  drawGPenStroke(ctx, [[0, -118], [0, 192]], 4.0, "#0A060B", false);
  drawGPenStroke(ctx, [[5, -108], [5, 182]], 1.8, "rgba(255,120,52,0.52)", true);
  for (let i = 0; i < 5; i++) {
    const ry = -62 + i * 48, rw = 88 - Math.abs(i - 2) * 10;
    drawGPenStroke(ctx, [[-rw, ry], [0, ry + 30], [rw, ry]], 3.4, "#0B070C", true);
    drawGPenStroke(ctx, [[10, ry + 26], [rw * 0.9, ry + 4]], 1.9, "rgba(255, 118, 48, 0.56)", true);
  }

  const girdle = new Path2D();
  girdle.moveTo(-82, 168); girdle.lineTo(0, 192); girdle.lineTo(82, 168);
  girdle.lineTo(80, 192); girdle.lineTo(0, 218); girdle.lineTo(-80, 192); girdle.closePath();
  ctx.fillStyle = "#161015"; ctx.fill(girdle); ctx.strokeStyle = "#090509"; ctx.lineWidth = 2.4; ctx.stroke(girdle);
  ctx.fillStyle = "#2A1B20"; ctx.beginPath(); ctx.moveTo(0, 186); ctx.lineTo(18, 204); ctx.lineTo(0, 224); ctx.lineTo(-18, 204); ctx.closePath();
  ctx.fill(); ctx.strokeStyle = "#090509"; ctx.lineWidth = 1.8; ctx.stroke();

  const gorget = new Path2D();
  gorget.moveTo(-64, -114); gorget.lineTo(0, -82); gorget.lineTo(64, -114);
  gorget.lineTo(56, -142); gorget.lineTo(0, -124); gorget.lineTo(-56, -142); gorget.closePath();
  ctx.fillStyle = "#1E141C"; ctx.fill(gorget); ctx.strokeStyle = rimCol; ctx.lineWidth = 2.0; ctx.stroke(gorget);

  const helm = new Path2D();
  helm.moveTo(-48, -118); helm.bezierCurveTo(-56, -162, -56, -214, -74, -264);
  helm.bezierCurveTo(-84, -304, -104, -338, -114, -372); helm.bezierCurveTo(-84, -326, -62, -282, -46, -252);
  helm.bezierCurveTo(-52, -310, -48, -368, -42, -412); helm.bezierCurveTo(-30, -346, -22, -294, -16, -260);
  helm.lineTo(-4, -356); helm.lineTo(10, -262); helm.bezierCurveTo(22, -308, 34, -366, 46, -424);
  helm.bezierCurveTo(48, -356, 48, -298, 46, -248); helm.bezierCurveTo(68, -288, 92, -332, 118, -366);
  helm.bezierCurveTo(96, -312, 68, -256, 56, -216); helm.bezierCurveTo(56, -168, 56, -142, 48, -118);
  helm.lineTo(0, -68); helm.closePath();

  const hg = ctx.createLinearGradient(-84, -390, 84, -95);
  hg.addColorStop(0, "#09060B"); hg.addColorStop(0.52, "#241922"); hg.addColorStop(1, "#4A2228");
  ctx.fillStyle = hg; ctx.fill(helm); ctx.strokeStyle = "#060408"; ctx.lineWidth = 3.2; ctx.stroke(helm);
  drawGPenStroke(ctx, [[0, -256], [0, -78]], 3.2, "#0B060A", false);
  for (const sx of [-1, 1]) {
    drawGPenStroke(ctx, [[sx * 48, -196], [sx * 28, -146], [0, -82]], 2.2, sx > 0 ? "rgba(255,112,48,0.68)" : "rgba(12,8,12,0.7)", true);
  }
  ctx.strokeStyle = rimCol; ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(46, -424); ctx.bezierCurveTo(48, -356, 48, -298, 46, -248);
  ctx.moveTo(118, -366); ctx.bezierCurveTo(96, -312, 68, -256, 56, -216);
  ctx.stroke();

  ctx.fillStyle = "#040204";
  ctx.beginPath();
  ctx.moveTo(-40, -194); ctx.lineTo(-4, -184); ctx.lineTo(4, -184); ctx.lineTo(40, -194);
  ctx.lineTo(30, -162); ctx.lineTo(4, -156); ctx.lineTo(-4, -156); ctx.lineTo(-30, -162); ctx.closePath(); ctx.fill();

  const eyeGlow = clamp(eyePulse);
  ctx.save(); ctx.globalCompositeOperation = "screen";
  for (const sx of [-1, 1]) {
    const eg = ctx.createRadialGradient(sx * 19, -176, 2, sx * 19, -176, 48 * (0.7 + 0.45 * eyeGlow));
    eg.addColorStop(0, `rgba(255, 240, 148, ${0.95 * eyeGlow})`);
    eg.addColorStop(0.32, `rgba(255, 52, 24, ${0.88 * eyeGlow})`);
    eg.addColorStop(1, "rgba(180, 8, 8, 0)");
    ctx.fillStyle = eg; ctx.beginPath(); ctx.arc(sx * 19, -176, 48 * (0.7 + 0.45 * eyeGlow), 0, TAU); ctx.fill();
  }
  ctx.restore();
  for (const sx of [-1, 1]) {
    ctx.fillStyle = "#FFF4B2";
    ctx.beginPath(); ctx.moveTo(sx * 8, -172); ctx.lineTo(sx * 32, -183); ctx.lineTo(sx * 28, -168); ctx.lineTo(sx * 9, -166); ctx.closePath(); ctx.fill();
  }

  if (showMace) {
    ctx.save();
    ctx.translate(tPose ? 348 : 182, tPose ? -70 : 48 - maceRaise * 65);
    ctx.rotate(tPose ? 0.0 : 0.22 - maceRaise * 0.14);
    const sg = ctx.createLinearGradient(-12, 0, 12, 0);
    sg.addColorStop(0, "#0A070C"); sg.addColorStop(0.55, "#3E3036"); sg.addColorStop(1, "#723626");
    ctx.fillStyle = sg; ctx.fillRect(-12, -245, 24, tPose ? 480 : 620);
    ctx.strokeStyle = "#080508"; ctx.lineWidth = 2.4; ctx.strokeRect(-12, -245, 24, tPose ? 480 : 620);
    drawGPenStroke(ctx, [[8, -240], [8, tPose ? 210 : 340]], 2.2, "rgba(255,148,78,0.68)", true);

    const hgM = ctx.createRadialGradient(-8, -228, 4, 0, -224, 34);
    hgM.addColorStop(0, "#6E3A30"); hgM.addColorStop(0.6, "#22181E"); hgM.addColorStop(1, "#0B070C");
    ctx.fillStyle = hgM; ctx.beginPath(); ctx.arc(0, -224, 28, 0, TAU); ctx.fill();

    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU;
      const fg = ctx.createLinearGradient(0, -224, Math.cos(a) * 76, -224 + Math.sin(a) * 76);
      fg.addColorStop(0, "#1E141C"); fg.addColorStop(0.7, "#3E2626"); fg.addColorStop(1, "#D85428");
      ctx.fillStyle = fg;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a - 0.28) * 16, -224 + Math.sin(a - 0.28) * 16);
      ctx.quadraticCurveTo(Math.cos(a) * 56, -224 + Math.sin(a) * 56, Math.cos(a) * 78, -224 + Math.sin(a) * 78);
      ctx.quadraticCurveTo(Math.cos(a + 0.28) * 42, -224 + Math.sin(a + 0.28) * 42, Math.cos(a + 0.28) * 16, -224 + Math.sin(a + 0.28) * 16);
      ctx.closePath(); ctx.fill(); ctx.strokeStyle = "#080407"; ctx.lineWidth = 2.0; ctx.stroke();
    }
    ctx.restore();
  }
  ctx.restore();
}

/**
 * Samwise Gamgee portrait cloak, linen collar & Shire pack strap overlay
 * (replaces generic shirt suspenders on portrait busts).
 */
// Fold curves in wardrobe units: x0,y0, control, x1,y1, width.
const SAM_FOLDS = Object.freeze({
  coat: [
    [-68, 44, -82, 130, -73, 262, 4.2], // sleeve against the body
    [-52, 0, -74, 26, -90, 62, 2.6], [-58, 14, -72, 42, -78, 84, 2.2],
    [-101, 142, -90, 160, -77, 150, 2.6], [-101, 160, -90, 182, -76, 176, 3], [-101, 184, -92, 200, -79, 200, 2.2],
    [-47, 14, -60, 90, -61, 214, 2.4], [-66, 214, -72, 250, -66, 320, 3],
    [50, 16, 62, 62, 60, 128, 2.6], [60, 132, 69, 180, 64, 262, 3.2], [88, 214, 80, 250, 86, 320, 3],
  ],
  vest: [
    [36, 14, 45, 70, 41, 124, 2.4], [17, 60, 21, 96, 33, 136, 2.2], [49, 142, 41, 178, 48, 240, 2.8],
    [-37, 34, -31, 72, -43, 116, 2.4], [-12, 122, -31, 150, -35, 212, 3], [-46, 140, -36, 190, -43, 262, 2.6],
    [6, 158, -7, 200, 1, 270, 2.8],
  ],
  collar: [[-19, -9, -15, 6, -3, 27, 1.1], [20, -8, 17, 7, 5, 26, 1.1]],
});

/** Pass cloth: {depth, angle} for folds, layer shadows and leather detail. Omit it
 * for the original flat colours. angle points toward the light, from screen right. */
export function drawSamWardrobe(ctx, anchors, scale, facing = 1, { cloth = null } = {}) {
  ctx.save();
  ctx.translate(anchors.chest.x, anchors.head.y + 84 * scale);
  ctx.scale(scale * facing, scale);
  const angle = facing < 0 ? PI - (cloth?.angle ?? -0.7) : cloth?.angle ?? -0.7;
  const folds = (path, x, w, list, side = 1) => {
    if (cloth) drawClothFolds(ctx, path, { x, w }, list, { ...cloth, angle, side });
  };
  const castOn = (below, layer, dx, dy) => {
    if (cloth) drawLayerShadow(ctx, below, layer, { depth: cloth.depth, dx: Math.cos(angle) < 0 ? -dx : dx, dy });
  };

  const collar = new Path2D("M-28 -12 L0 38 L28 -12 L15 -18 L0 10 L-15 -18 Z");
  // With cloth detail the strap runs up over the shoulder instead of stopping short.
  const strap = new Path2D(cloth ? "M-58.2 5.3 L-44 -10 L-39.5 -10 L64 240 L38 250 Z" : "M-54 16 L-32 8 L64 240 L38 250 Z");
  const vest = new Path2D("M-38 -6 L0 64 L38 -6 L58 340 L-58 340 Z");

  // Olive Shire travel cloak
  const coat = new Path2D("M-44 -10 L-98 48 L-102 340 L102 340 L98 48 L44 -10 Q0 26 -44 -10 Z");
  ctx.fillStyle = "#3B4B34"; ctx.fill(coat);
  folds(coat, -102, 204, SAM_FOLDS.coat);
  castOn(coat, collar, -4, 7); castOn(coat, strap, -4, 5);
  ctx.strokeStyle = TAISHO_PAL.sumi; ctx.lineWidth = 2.4; ctx.stroke(coat);

  // Warm gardener's moss-ochre waistcoat
  ctx.fillStyle = "#5A4A2E"; ctx.fill(vest);
  folds(vest, -58, 116, SAM_FOLDS.vest, 0.7);
  castOn(vest, collar, -4, 7); castOn(vest, strap, -5, 5);
  ctx.stroke(vest);

  // Cream linen collar
  ctx.fillStyle = "#EFE5D0"; ctx.fill(collar);
  folds(collar, -28, 56, SAM_FOLDS.collar, 0.6);
  ctx.stroke(collar);

  // Slung leather backpack & brass buckle strap across chest
  ctx.fillStyle = "#4A2E1B"; ctx.fill(strap);
  if (cloth) {
    const k = clamp(cloth.depth ?? 0.6);
    ctx.save(); ctx.clip(strap);
    const round = ctx.createLinearGradient(-8, 132, 17, 121);
    round.addColorStop(0, `rgba(16, 8, 10, ${0.6 * k})`); round.addColorStop(0.5, "rgba(16, 8, 10, 0)");
    round.addColorStop(0.72, `rgba(222, 150, 84, ${0.3 * k})`); round.addColorStop(1, `rgba(16, 8, 10, ${0.3 * k})`);
    ctx.fillStyle = round; ctx.fill(strap);
    ctx.setLineDash([4.2, 3]); ctx.lineWidth = 0.75; ctx.strokeStyle = `rgba(214, 164, 104, ${0.7 * k})`;
    ctx.stroke(new Path2D("M-54.7 2.6 L42 247 M-43 -7.4 L59.6 240"));
    ctx.restore();
  }
  ctx.stroke(strap);
  ctx.fillStyle = "#C79A4B"; ctx.fillRect(-16, 86, 20, 16);
  if (cloth) {
    const shine = ctx.createLinearGradient(-16, 102, 4, 86);
    shine.addColorStop(0, "rgba(74, 36, 16, 0.6)"); shine.addColorStop(0.55, "rgba(74, 36, 16, 0)"); shine.addColorStop(1, "rgba(255, 236, 176, 0.6)");
    ctx.fillStyle = shine; ctx.fillRect(-16, 86, 20, 16);
    ctx.fillStyle = "rgba(24, 14, 12, 0.72)"; ctx.fillRect(-11.5, 90.4, 11, 7.2);
    ctx.fillStyle = "#D8AE62"; ctx.fillRect(-7.2, 89.4, 2.2, 9.2);
  }
  ctx.strokeRect(-16, 86, 20, 16);
  ctx.restore();
}

/** Frodo's travel coat, waistcoat, collar and leaf brooch, built like drawSamWardrobe.
 * Call after a portrait drawActor. `cloth` adds folds and layer shadows. */
export function drawFrodoWardrobe(ctx, anchors, scale, facing = 1, { cloth = null } = {}) {
  ctx.save();
  ctx.translate(anchors.chest.x, anchors.head.y + 84 * scale);
  ctx.scale(scale * facing, scale);
  const angle = facing < 0 ? PI - (cloth?.angle ?? -0.7) : cloth?.angle ?? -0.7;
  const coat = new Path2D("M-42 -10 L-92 46 L-98 340 L98 340 L92 46 L42 -10 Q0 26 -42 -10 Z");
  const vest = new Path2D("M-36 -6 L0 62 L36 -6 L54 340 L-54 340 Z");
  const collar = new Path2D("M-26 -12 L0 36 L26 -12 L14 -18 L0 10 L-14 -18 Z");
  const layer = (path, color, x, w, list, side) => {
    ctx.fillStyle = color; ctx.fill(path);
    if (cloth) drawClothFolds(ctx, path, { x, w }, list, { ...cloth, angle, side });
  };
  const castOn = (below, above) => {
    if (cloth) drawLayerShadow(ctx, below, above, { depth: cloth.depth, dx: Math.cos(angle) < 0 ? 4 : -4, dy: 7 });
  };
  ctx.strokeStyle = TAISHO_PAL.sumi; ctx.lineWidth = 2.3;
  layer(coat, "#304434", -98, 196, SAM_FOLDS.coat, 1); castOn(coat, collar); ctx.stroke(coat);
  layer(vest, "#4A3423", -54, 108, SAM_FOLDS.vest, 0.7); castOn(vest, collar); ctx.stroke(vest);
  layer(collar, "#E8DEC8", -26, 52, SAM_FOLDS.collar, 0.6); ctx.stroke(collar);
  // Leaf brooch at the throat
  ctx.fillStyle = "#5F8350"; ctx.strokeStyle = "#D8B25A"; ctx.lineWidth = 1.5;
  const leaf = new Path2D("M0 64 Q-17 56 -3 36 Q18 52 0 64 Z");
  ctx.fill(leaf); ctx.stroke(leaf); ctx.lineWidth = 0.9; ctx.stroke(new Path2D("M0 64 Q3 52 -2 40"));
  ctx.restore();
}

export function drawShirePan(ctx, hand, scale, angle = 0.0) {
  ctx.save();
  ctx.translate(hand.x, hand.y); ctx.rotate(angle); ctx.scale(scale, scale);
  // Wooden handle + heavy cast-iron Shire skillet
  ctx.fillStyle = "#4E3422"; ctx.fillRect(-5, -10, 10, 74);
  ctx.strokeStyle = TAISHO_PAL.sumi; ctx.lineWidth = 2.0; ctx.strokeRect(-5, -10, 10, 74);
  const pg = ctx.createRadialGradient(-10, -48, 4, 0, -44, 38);
  pg.addColorStop(0, "#4B4E56"); pg.addColorStop(0.7, "#202226"); pg.addColorStop(1, "#0E0E12");
  ctx.fillStyle = pg; ctx.beginPath(); ctx.arc(0, -44, 34, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = "rgba(239,229,208,0.28)"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(0, -44, 26, -2.4, -0.8); ctx.stroke();
  ctx.restore();
}

function drawGauntBody(ctx, tPose, skin, skinMid, skinDark, ink) {
  // Grounded gaunt legs & big splayed cave feet
  for (const sx of [-1, 1]) {
    const lx = sx * 36;
    const leg = new Path2D();
    leg.moveTo(lx - 14, 148); leg.quadraticCurveTo(lx - 18, 260, lx - 11, 368);
    leg.lineTo(lx + 11, 368); leg.quadraticCurveTo(lx + 16, 260, lx + 14, 148); leg.closePath();
    ctx.fillStyle = sx < 0 ? skinMid : skin; ctx.fill(leg);
    ctx.strokeStyle = ink; ctx.lineWidth = 2.4; ctx.stroke(leg);
    // Long flat Hobbit-turned-cave feet
    ctx.fillStyle = skinMid;
    ctx.beginPath();
    ctx.ellipse(lx + sx * 10, 374, 26, 9, sx * 0.12, 0, TAU);
    ctx.fill(); ctx.stroke();
  }

  // Horizontal T-pose sinewy arms + 5-digit gaunt clawed hands
  const armY = -44;
  for (const sx of [-1, 1]) {
    const arm = new Path2D();
    arm.moveTo(sx * 48, armY - 12);
    arm.quadraticCurveTo(sx * 125, armY - 18, sx * 214, armY - 8);
    arm.lineTo(sx * 214, armY + 12);
    arm.quadraticCurveTo(sx * 125, armY + 10, sx * 48, armY + 14);
    arm.closePath();
    ctx.fillStyle = sx < 0 ? skinMid : skin; ctx.fill(arm);
    ctx.strokeStyle = ink; ctx.lineWidth = 2.2; ctx.stroke(arm);
    drawSculptedHand(ctx, sx * 214, armY + 2, 2.5, tPose ? (sx > 0 ? 0 : PI) : (sx > 0 ? 0.25 : PI - 0.25), sx, 0.24, skin, ink);
  }

  // Gaunt sinewy torso with sculpted ribcage hollows & ragged loincloth
  const torso = new Path2D();
  torso.moveTo(-48, -62);
  torso.bezierCurveTo(-56, -10, -40, 62, -36, 118);
  torso.lineTo(-42, 162); torso.lineTo(42, 162);
  torso.lineTo(36, 118);
  torso.bezierCurveTo(40, 62, 56, -10, 48, -62);
  torso.quadraticCurveTo(0, -76, -48, -62);
  torso.closePath();
  const tg = ctx.createLinearGradient(-48, -60, 48, 150);
  tg.addColorStop(0, skinDark); tg.addColorStop(0.55, skinMid); tg.addColorStop(1, skin);
  ctx.fillStyle = tg; ctx.fill(torso); ctx.strokeStyle = ink; ctx.lineWidth = 2.6; ctx.stroke(torso);

  // Sunken ribcage & collarbones
  for (const sx of [-1, 1]) {
    drawGPenStroke(ctx, [[sx * 6, -46], [sx * 26, -54], [sx * 44, -48]], 2.0, ink, true);
    for (let r = 0; r < 3; r++) {
      drawGPenStroke(ctx, [[sx * 10, -14 + r * 22], [sx * 36, -6 + r * 22]], 1.8, "rgba(18,19,16,0.52)", true);
    }
  }

  // Tattered ragged loincloth
  const rag = new Path2D();
  rag.moveTo(-44, 116); rag.lineTo(44, 116);
  rag.lineTo(50, 178); rag.lineTo(24, 164); rag.lineTo(4, 186); rag.lineTo(-18, 162); rag.lineTo(-46, 180);
  rag.closePath();
  ctx.fillStyle = "#2A2622"; ctx.fill(rag); ctx.strokeStyle = ink; ctx.lineWidth = 2.4; ctx.stroke(rag);
}

/** Series portrait. Anchor: eyes at (x, y). Set tPose for the body reference. */
export function drawGollumManga(ctx, x, y, scale, t, opts = {}) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  if (opts.tPose) {
    drawGauntBody(ctx, true, '#9EA499', '#757D6B', '#464B43', '#121310');
    mangaHead(ctx, 0, -87, .81, opts, true);
  } else {
    mangaHead(ctx, 0, 28, 1, opts);
  }
  ctx.restore();
}

function mangaHead(ctx, x, y, sc, { lunge = 0, eyeFocus = false, gaze = 0, soft = 0, blink = 0, breath = 0 } = {}, body = false) {
  ctx.save();
  ctx.translate(x, y - lunge * 16);
  ctx.scale(sc, sc);
  const ink = TAISHO_PAL.sumi;

  if (!eyeFocus && !body) {
    // Scrawny hunched neck & angular collarbones
    ctx.fillStyle = "#464B43";
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-100, 650);ctx.lineTo(-84,150);
    ctx.bezierCurveTo(-76, 56, -42, 34, -22, 22);
    ctx.lineTo(22, 22);
    ctx.bezierCurveTo(42, 34, 76, 56, 84, 150);ctx.lineTo(100,650);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
    drawGPenStroke(ctx, [[-56, 56], [-18, 66]], 2.6, ink, true);
    drawGPenStroke(ctx, [[56, 56], [18, 66]], 2.6, ink, true);
    drawGPenStroke(ctx, [[-12, 26], [-8, 56]], 1.8, "rgba(18,14,16,0.45)", true);
    drawGPenStroke(ctx, [[12, 26], [8, 56]], 1.8, "rgba(18,14,16,0.45)", true);
  }

  // Gaunt sunken skull silhouette (prominent cheekbones + hollow cheeks!)
  const sk = new Path2D();
  sk.moveTo(-46, -44);
  sk.bezierCurveTo(-56, -88, -28, -104, 0, -102);
  sk.bezierCurveTo(28, -104, 56, -88, 46, -44);
  sk.lineTo(52, -18); // Sharp protruding cheekbone
  sk.quadraticCurveTo(38, 0, 32, 16); // Sunken hollow cheek!
  sk.quadraticCurveTo(18, 38, 0, 44);
  sk.quadraticCurveTo(-18, 38, -32, 16);
  sk.quadraticCurveTo(-38, 0, -52, -18);
  sk.closePath();
  ctx.fillStyle = "#9EA499";
  ctx.fill(sk);

  ctx.save();
  ctx.clip(sk);
  // Heavy directional chiaroscuro shadow across left half & eye hollows
  const sg = ctx.createLinearGradient(-56, -60, 48, 30);
  sg.addColorStop(0, "rgba(16, 14, 18, 0.56)");
  sg.addColorStop(0.45, "rgba(16, 14, 18, 0.22)");
  sg.addColorStop(1, "rgba(255, 190, 120, 0.08)");
  ctx.fillStyle = sg; ctx.fillRect(-64, -110, 128, 164);
  // Sunken cheek hollows
  for (const s of [-1, 1]) {
    ctx.fillStyle = "rgba(16, 14, 18, 0.28)";
    ctx.beginPath();
    ctx.ellipse(s * 34, 2, 12, 18, s * 0.25, 0, TAU);
    ctx.fill();
  }
  drawContourHatch(ctx, -46, -34, -28, 24, 7, { len: 14, curve: 3.5, weight: 1.0, color: "rgba(16,14,18,0.34)", side: 1, seed: 23.1 });
  // Fine etched planes anchored to the skull.
  for(const side of [-1,1]){
    drawContourHatch(ctx,side*35,-12,side*23,16,14,{len:8,curve:1,weight:.42,color:'#19121991',side,seed:42});
  }
  drawContourHatch(ctx,-42,-77,-42,-42,18,{len:11,curve:2,weight:.42,color:'#17101666',side:1,seed:61});
  ctx.restore();
  ctx.lineWidth = 1.65; ctx.strokeStyle = ink; ctx.stroke(sk);
  drawGPenStroke(ctx, [[-46, -44], [-52, -18], [-32, 16], [0, 44]], 3.6, ink, true);

  // Sparse tangled hair strands clinging to crown
  for (const [x0, y0, cx, cy, x1, y1] of [
    [-28, -94, -52, -74, -58, -36],
    [-12, -100, -24, -78, -18, -56],
    [14, -98, 38, -78, 48, -44],
    [28, -88, 56, -68, 60, -28],
    [2, -100, 8, -82, 4, -66],
  ]) {
    drawGPenStroke(ctx, sampleQuad(x0, y0, cx, cy, x1, y1, 7), 2.1, "#1D1B17", true);
  }

  // Deep orbital sockets + narrowed heavy-lidded almond feral eyes (ZERO round yellow cartoon ovals!)
  for (const s of [-1, 1]) {
    const ex = s * 22;
    const ey = -28;
    // Deep recessed eye socket shadow
    ctx.fillStyle = "rgba(14, 12, 16, 0.54)";
    ctx.beginPath();
    ctx.ellipse(ex, ey, 18, 13, s * -0.14, 0, TAU);
    ctx.fill();

    ctx.save(); ctx.translate(0,ey);ctx.scale(1,1-.98*blink);ctx.translate(0,-ey);
    const trace = () => {
      ctx.beginPath();
      ctx.moveTo(ex - 15, ey + 1.5);
      ctx.quadraticCurveTo(ex, ey - 10, ex + 15, ey - 1.5);
      ctx.quadraticCurveTo(ex, ey + 9, ex - 15, ey + 1.5);
      ctx.closePath();
    };
    trace();
    ctx.fillStyle = "#C9D4A4";
    ctx.fill();
    ctx.save();
    trace();
    ctx.clip();
    ctx.fillStyle = "rgba(14, 12, 16, 0.26)";
    ctx.fillRect(ex - 16, ey - 12, 32, 9);
    ctx.translate(gaze*3.8,soft*1.3);
    // Intense sharp iris + contracted feral pupil + golden Ring glint
    ctx.fillStyle = "#7D9164";
    ctx.beginPath(); ctx.arc(ex, ey - 0.5, 5.8, 0, TAU); ctx.fill();
    ctx.fillStyle = "#09080A";
    ctx.beginPath(); ctx.arc(ex, ey - 0.5, 2.7, 0, TAU); ctx.fill();
    ctx.strokeStyle = "#F2C450"; ctx.lineWidth = 1.3;
    ctx.beginPath(); ctx.arc(ex + 1.2, ey - 1.8, 1.8, 0, TAU); ctx.stroke();
    ctx.restore();

    trace();
    ctx.lineWidth = 1.6; ctx.strokeStyle = ink; ctx.stroke();
    // Heavy angry upper-lid crease + furrowed brow ridge
    drawGPenStroke(ctx, [[ex - 16, ey + 1], [ex, ey - 10.5], [ex + 16, ey - 1]], 3.6, ink, true);
    ctx.restore();
    drawGPenStroke(ctx, [[ex - s * 16, ey - 12-soft*7], [ex, ey - 16-soft*2], [ex + s * 14, ey - 10]], 3.0, "#24211D", true);
  }

  // Sharp bony nose bridge & flared nostrils
  ctx.fillStyle = "rgba(14, 12, 16, 0.28)";
  ctx.beginPath(); ctx.moveTo(-2, -26); ctx.lineTo(-9, 1); ctx.lineTo(1, 5); ctx.closePath(); ctx.fill();
  drawGPenStroke(ctx, [[0, -24], [-1, 0], [4, 4]], 2.0, ink, true);

  if (!eyeFocus) {
    ctx.save();ctx.translate(0,18);ctx.scale(1,.56+breath*.14-soft*.36);ctx.translate(0,-18);
    // Varied crooked organic teeth (NOT uniform zigzag triangles!)
    ctx.fillStyle = "#160C0E";
    ctx.beginPath();
    ctx.moveTo(-22, 18);
    ctx.quadraticCurveTo(0, 8, 22, 18);
    ctx.quadraticCurveTo(18, 30, 0, 32);
    ctx.quadraticCurveTo(-18, 30, -22, 18);
    ctx.closePath();
    ctx.fill();
    const teeth = [[-14, 4, 7], [-5, 5, 9], [4, 4, 6], [13, 5, 8]];
    ctx.fillStyle = "#DDD4B4";
    for (const [tx, tw, th] of teeth) {
      ctx.beginPath();
      ctx.roundRect(tx - tw * 0.5, 14, tw, th, 1.5);
      ctx.fill();
    }
    drawGPenStroke(ctx, [[-23, 18], [0, 12], [23, 18]], 2.0, ink, true);
    ctx.restore();
  }
  ctx.restore();
}

/**
 * Bespoke Gollum / Sméagol renderer: gaunt cave-ash anatomy, pointed ears,
 * wispy dark strands, luminous sculpted eyes, sunken ribs, tattered loincloth,
 * and long 5-digit clawed hands. Supports `shot: 'portrait'` or `tPose: true`.
 */
export function drawGollum(ctx, x, y, scale, t, opts = {}) {
  const { shot = "body", tPose = false, eyeGlow = 0.85, gazeX = 0.0, turn = 0.0 } = opts;
  const skin = "#A4AA96";
  const skinMid = "#757D6B";
  const skinDark = "#42493D";
  const ink = "#121310";

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  if (shot === "body") {
    drawGauntBody(ctx, tPose, skin, skinMid, skinDark, ink);
  } else {
    // Portrait shoulders (hunched sinewy neck & clavicles)
    const bust = new Path2D();
    bust.moveTo(-34, -42); bust.lineTo(34, -42);
    bust.quadraticCurveTo(86, 22, 108, 180); bust.lineTo(-108, 180);
    bust.quadraticCurveTo(-86, 22, -34, -42); bust.closePath();
    const bg = ctx.createLinearGradient(-90, -20, 90, 160);
    bg.addColorStop(0, skinDark); bg.addColorStop(0.58, skinMid); bg.addColorStop(1, skin);
    ctx.fillStyle = bg; ctx.fill(bust); ctx.strokeStyle = ink; ctx.lineWidth = 2.6; ctx.stroke(bust);
    for (const sx of [-1, 1]) {
      drawGPenStroke(ctx, [[sx * 10, 20], [sx * 48, 8], [sx * 84, 24]], 2.4, "rgba(18,19,16,0.58)", true);
    }
  }

  // Head (shared cranium, pointed ears, hollow cheeks, wispy hair, luminous eyes!)
  const hy = shot === "body" ? -112 : -58;
  const hScale = shot === "body" ? 0.92 : 1.18;
  ctx.save();
  ctx.translate(0, hy);
  ctx.scale(hScale, hScale);

  // Pointed bat-like goblin ears
  for (const sx of [-1, 1]) {
    const ear = new Path2D();
    ear.moveTo(sx * 40, -10);
    ear.bezierCurveTo(sx * 68, -28, sx * 86, -12, sx * 76, 10);
    ear.quadraticCurveTo(sx * 54, 18, sx * 38, 14);
    ear.closePath();
    ctx.fillStyle = sx < 0 ? skinDark : skinMid; ctx.fill(ear);
    ctx.strokeStyle = ink; ctx.lineWidth = 2.2; ctx.stroke(ear);
  }

  // Gaunt domed skull & tapered narrow chin
  const head = new Path2D();
  head.moveTo(-44, -18);
  head.bezierCurveTo(-48, -64, 48, -64, 44, -18);
  head.lineTo(38, 12);
  head.quadraticCurveTo(22, 42, turn * 6, 48);
  head.quadraticCurveTo(-22, 42, -38, 12);
  head.closePath();

  const hg = ctx.createLinearGradient(-46, -50, 44, 34);
  hg.addColorStop(0, skinDark); hg.addColorStop(0.52, skinMid); hg.addColorStop(1, skin);
  ctx.fillStyle = hg; ctx.fill(head);
  ctx.strokeStyle = ink; ctx.lineWidth = 2.6; ctx.stroke(head);

  // Hollow sunken cheekbones & brow wrinkles
  for (const sx of [-1, 1]) {
    drawGPenStroke(ctx, [[sx * 36, 4], [sx * 22, 18], [sx * 16, 30]], 2.0, "rgba(18,19,16,0.52)", true);
  }
  drawGPenStroke(ctx, [[-18, -36], [0, -39], [18, -36]], 1.4, "rgba(18,19,16,0.45)", true);

  // Large luminous pale-jade/amber eyes (sculpted eyelids — never plain flat circles!)
  for (const sx of [-1, 1]) {
    const ex = sx * 19 + turn * 8, ey = -12;
    const ep = new Path2D();
    ep.moveTo(ex - 14, ey + 2);
    ep.quadraticCurveTo(ex, ey - 14, ex + 14, ey + 1);
    ep.quadraticCurveTo(ex, ey + 11, ex - 14, ey + 2);
    ep.closePath();
    ctx.fillStyle = "#DCEAD0"; ctx.fill(ep);
    ctx.save(); ctx.clip(ep);
    const ix = ex + gazeX * 3.0;
    const iris = ctx.createRadialGradient(ix, ey - 1, 1, ix, ey - 1, 7.2);
    iris.addColorStop(0, "#FFFFFF"); iris.addColorStop(0.45, "#8FD2AC"); iris.addColorStop(1, "#2A5442");
    ctx.fillStyle = iris; ctx.beginPath(); ctx.arc(ix, ey - 1, 7.0, 0, TAU); ctx.fill();
    ctx.fillStyle = "#080B08"; ctx.beginPath(); ctx.ellipse(ix, ey - 1, 2.2, 4.6, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = "#FFFFFF"; ctx.beginPath(); ctx.arc(ix + 2.2, ey - 3.2, 1.8, 0, TAU); ctx.fill();
    ctx.restore();
    drawGPenStroke(ctx, [[ex - 15, ey + 2], [ex, ey - 15], [ex + 15, ey + 1]], 3.0, ink, true);
    ctx.strokeStyle = "rgba(18,19,16,0.52)"; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(ex - 11, ey + 10); ctx.quadraticCurveTo(ex, ey + 14, ex + 11, ey + 9); ctx.stroke();

    if (eyeGlow > 0.05) {
      ctx.save(); ctx.globalCompositeOperation = "screen";
      const eg = ctx.createRadialGradient(ex, ey, 2, ex, ey, 20 * eyeGlow);
      eg.addColorStop(0, `rgba(180, 255, 210, ${0.42 * eyeGlow})`);
      eg.addColorStop(1, "rgba(140, 240, 180, 0)");
      ctx.fillStyle = eg; ctx.beginPath(); ctx.arc(ex, ey, 20 * eyeGlow, 0, TAU); ctx.fill();
      ctx.restore();
    }
  }

  // Pinched upturned nose & thin mischievous mouth
  drawGPenStroke(ctx, [[turn * 6, -4], [turn * 6 - 4, 9], [turn * 6 + 4, 10]], 1.8, ink, true);
  drawGPenStroke(ctx, [[turn * 6 - 14, 24], [turn * 6, 21], [turn * 6 + 14, 25]], 2.2, ink, true);

  // Sparse wispy dark cave hair strands clinging to domed skull
  for (const [x0, y0, cx1, cy1, x1, y1] of [
    [-22, -54, -38, -42, -46, -18],
    [-8, -58, -18, -66, -34, -48],
    [6, -57, 22, -68, 38, -42],
    [20, -52, 42, -38, 48, -14],
    [-2, -58, 4, -74, 14, -56],
  ]) {
    drawGPenStroke(ctx, [[x0, y0], [cx1, cy1], [x1, y1]], 2.2, "#1C1B18", true);
  }

  ctx.restore();
  ctx.restore();
}

/**
 * Aragorn (Strider / King Elessar) portrait cloak, leather baldric, Evenstar pendant,
 * tousled Ranger hair, short rugged beard, brows and optional Gondor crown.
 * Keep eyes, blink, gaze and lid shading on the native face rig.
 */
export function drawAragornSignature(ctx, anchors, scale, facing, turn, t, opts = {}) {
  const {
    isBody = false,
    king = false,
    wind = 0.0,
    headTilt = 0,
  } = opts;
  const ink = TAISHO_PAL.sumi;

  // Portrait Ranger cloak, weathered leather jerkin, baldric & Evenstar
  if (!isBody) {
    ctx.save();
    ctx.translate(anchors.chest.x, anchors.head.y + 84 * scale);
    ctx.scale(scale * facing, scale);

    // Dark-olive Dúnedain cloak
    ctx.fillStyle = "#242B22";
    ctx.beginPath();
    ctx.moveTo(-46, -12); ctx.lineTo(-104, 46); ctx.lineTo(-108, 360); ctx.lineTo(108, 360);
    ctx.lineTo(104, 46); ctx.lineTo(46, -12); ctx.quadraticCurveTo(0, 22, -46, -12); ctx.closePath();
    ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = 2.4; ctx.stroke();

    // Dark Ranger tunic/jerkin V-front
    ctx.fillStyle = "#2E352B";
    ctx.beginPath();
    ctx.moveTo(-40, -6); ctx.lineTo(0, 68); ctx.lineTo(40, -6); ctx.lineTo(62, 360); ctx.lineTo(-62, 360);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    // Worn leather collar trim & laced chest
    ctx.strokeStyle = "#5C3D26"; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(-38, -4); ctx.lineTo(0, 64); ctx.lineTo(38, -4); ctx.stroke();

    // Diagonal leather sword baldric & silver Dúnedain star clasp
    ctx.fillStyle = "#3E2616";
    ctx.beginPath(); ctx.moveTo(-58, 12); ctx.lineTo(-34, 4); ctx.lineTo(68, 250); ctx.lineTo(40, 260); ctx.closePath();
    ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = 2.0; ctx.stroke();
    ctx.fillStyle = "#D4DBE2";
    ctx.beginPath(); ctx.arc(-20, 62, 10, 0, TAU); ctx.fill(); ctx.stroke();

    // Evenstar silver pendant at throat
    ctx.strokeStyle = "#D4DBE2"; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(-18, 4); ctx.lineTo(0, 38); ctx.lineTo(18, 4); ctx.stroke();
    ctx.fillStyle = "#EEF6FF";
    ctx.beginPath(); ctx.moveTo(0, 36); ctx.lineTo(6, 48); ctx.lineTo(0, 60); ctx.lineTo(-6, 48); ctx.closePath();
    ctx.fill(); ctx.strokeStyle = "#5A6E82"; ctx.lineWidth = 1.2; ctx.stroke();

    ctx.restore();
  }

  const k = scale * (isBody ? 0.58 : 1.0);
  const hx = anchors.head.x;
  const hy = anchors.head.y + (isBody ? 10 * k : 24 * k);
  const hairMain = "#241B16";
  const hairShade = "#140F0C";
  const hairHi = "#4A3A30";
  const swayX = Math.sin(t * 2.2) * 4.5 * wind + wind * 7.0;

  ctx.save();
  ctx.translate(hx, hy);
  ctx.scale(k * facing, k);
  ctx.rotate(headTilt);

  // Tousled shoulder-length dark Ranger hair locks framing temples
  for (const sx of [-1, 1]) {
    const lock = new Path2D();
    lock.moveTo(sx * 40, -56);
    lock.bezierCurveTo(sx * 60, -18, sx * 62 + swayX * 0.4, 24, sx * 52 + swayX, 72);
    lock.quadraticCurveTo(sx * 36 + swayX * 0.5, 48, sx * 36, 12);
    lock.closePath();
    ctx.fillStyle = sx < 0 ? hairShade : hairMain; ctx.fill(lock);
    ctx.strokeStyle = ink; ctx.lineWidth = 1.8; ctx.stroke(lock);
    drawGPenStroke(ctx, [[sx * 46, -24], [sx * 50 + swayX * 0.4, 22], [sx * 48 + swayX * 0.8, 56]], 1.6, hairHi, true);
  }

  // Rugged short Ranger beard & mustache (keeps mouth cavity clear!)
  const mx = turn * 11;
  ctx.fillStyle = hairMain;
  const mus = new Path2D();
  mus.moveTo(mx - 22, 16); mus.quadraticCurveTo(mx, 8, mx + 22, 16);
  mus.quadraticCurveTo(mx + 18, 20, mx + 8, 16); mus.quadraticCurveTo(mx, 14, mx - 8, 16);
  mus.quadraticCurveTo(mx - 18, 20, mx - 22, 16); mus.closePath();
  ctx.fill(mus);

  const beard = new Path2D();
  beard.moveTo(-40, 2);
  beard.quadraticCurveTo(-40, 34, mx, 48);
  beard.quadraticCurveTo(40, 34, 40, 2);
  beard.lineTo(35, 6);
  beard.quadraticCurveTo(30, 28, mx + 14, 26);
  beard.quadraticCurveTo(mx, 31, mx - 14, 26);
  beard.quadraticCurveTo(-30, 28, -35, 6);
  beard.closePath();
  ctx.fillStyle = "rgba(28, 20, 16, 0.88)";
  ctx.fill(beard);
  ctx.strokeStyle = ink; ctx.lineWidth = 1.4; ctx.stroke(beard);
  // Chin soul-patch & scruff texture strokes
  drawGPenStroke(ctx, [[mx - 10, 32], [mx, 44], [mx + 10, 32]], 1.6, hairShade, true);

  // Sculpted dark Ranger eyebrows
  for (const sx of [-1, 1]) {
    const bx = sx * 19 + turn * 10;
    const brow = new Path2D();
    brow.moveTo(bx - sx * 12, -35); brow.quadraticCurveTo(bx + sx * 3, -44, bx + sx * 15, -36);
    brow.quadraticCurveTo(bx + sx * 3, -39, bx - sx * 12, -35); brow.closePath();
    ctx.fillStyle = hairMain; ctx.fill(brow);
  }

  // Optional Winged Silver Crown of Gondor (King Elessar)
  if (king) {
    ctx.fillStyle = "#E6EDF2"; ctx.strokeStyle = ink; ctx.lineWidth = 2.0;
    const circlet = new Path2D();
    circlet.moveTo(-46, -54); circlet.quadraticCurveTo(0, -44, 46, -54);
    circlet.lineTo(44, -66); circlet.quadraticCurveTo(0, -56, -44, -66); circlet.closePath();
    ctx.fill(circlet); ctx.stroke(circlet);
    for (const sx of [-1, 1]) {
      const wing = new Path2D();
      wing.moveTo(sx * 36, -62); wing.quadraticCurveTo(sx * 64, -92, sx * 72, -118);
      wing.quadraticCurveTo(sx * 48, -94, sx * 24, -64); wing.closePath();
      ctx.fill(wing); ctx.stroke(wing);
    }
    // Star of Elendil gem
    ctx.fillStyle = "#8ED2FF";
    ctx.beginPath(); ctx.arc(0, -64, 5.5, 0, TAU); ctx.fill(); ctx.stroke();
  }

  ctx.restore();
}

export function drawAndurilSword(ctx, hand, scale, angle = 0.0, t = 0, glow = 0.45) {
  ctx.save();
  ctx.translate(hand.x, hand.y); ctx.rotate(angle); ctx.scale(scale, scale);

  const blade = new Path2D("M-7.5 -28 L7.5 -28 L5 -280 L0 -318 L-5 -280 Z");
  const bg = ctx.createLinearGradient(-8, -160, 8, -160);
  bg.addColorStop(0, "#708294"); bg.addColorStop(0.5, "#F6FAFD"); bg.addColorStop(1, "#556474");
  ctx.fillStyle = bg; ctx.fill(blade); ctx.strokeStyle = TAISHO_PAL.sumi; ctx.lineWidth = 2.2; ctx.stroke(blade);
  ctx.strokeStyle = "rgba(38,52,68,0.6)"; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.moveTo(0, -38); ctx.lineTo(0, -230); ctx.stroke();

  if (glow > 0.04) {
    ctx.save(); ctx.globalCompositeOperation = "screen";
    const sg = ctx.createRadialGradient(0, -170, 6, 0, -170, 84);
    sg.addColorStop(0, `rgba(220, 240, 255, ${0.65 * glow})`);
    sg.addColorStop(1, "rgba(180, 224, 255, 0)");
    ctx.fillStyle = sg; ctx.fillRect(-84, -320, 168, 290);
    ctx.restore();
  }

  // Flared steel & bronze crossguard
  ctx.fillStyle = "#B89A58";
  ctx.beginPath();
  ctx.moveTo(-48, -20); ctx.quadraticCurveTo(0, -15, 48, -20);
  ctx.lineTo(44, -30); ctx.quadraticCurveTo(0, -24, -44, -30); ctx.closePath();
  ctx.fill(); ctx.stroke();

  // Dark leather two-handed grip & iconic hollow pommel ring
  ctx.fillStyle = "#2A201B"; ctx.fillRect(-6, -18, 12, 54); ctx.strokeRect(-6, -18, 12, 54);
  ctx.strokeStyle = "#B89A58"; ctx.lineWidth = 4.5;
  ctx.beginPath(); ctx.arc(0, 46, 10, 0, TAU); ctx.stroke();
  ctx.strokeStyle = TAISHO_PAL.sumi; ctx.lineWidth = 1.6; ctx.stroke();
  ctx.restore();
}

/**
 * Galadriel (Lady of Lothlórien): cascading silver-gold starlight hair, pointed Elven ears,
 * mithril star circlet, painterly luminous eyes, and flowing starlight gown (or `darkQueen: true`).
 */
export function drawGaladrielSignature(ctx, anchors, scale, facing, turn, t, opts = {}) {
  const {
    isBody = false,
    darkQueen = false,
    halo = true,
    wind = 0.0,
    headTilt = 0,
    intense = 0.35,
    gazeX = 0.0,
    paintedEyes = true, // false keeps the rig eyes, which show moods
  } = opts;
  const ink = darkQueen ? "#141D28" : "#3A342C";

  // Portrait draped silver-white / starlight Elven gown (eliminates suspenders!)
  if (!isBody) {
    ctx.save();
    ctx.translate(anchors.chest.x, anchors.head.y + 84 * scale);
    ctx.scale(scale * facing, scale);

    const gown = new Path2D();
    gown.moveTo(-42, -12); gown.bezierCurveTo(-78, 12, -108, 48, -114, 140);
    gown.lineTo(-108, 380); gown.lineTo(108, 380); gown.lineTo(114, 140);
    gown.bezierCurveTo(108, 48, 78, 12, 42, -12);
    gown.quadraticCurveTo(0, 26, -42, -12); gown.closePath();

    const gg = ctx.createLinearGradient(-108, 0, 108, 220);
    if (darkQueen) {
      gg.addColorStop(0, "#1A293A"); gg.addColorStop(0.55, "#3E6284"); gg.addColorStop(1, "#9CC2DE");
    } else {
      gg.addColorStop(0, "#B8BAC4"); gg.addColorStop(0.55, "#EFECE4"); gg.addColorStop(1, "#FFFFFF");
    }
    ctx.fillStyle = gg; ctx.fill(gown);
    ctx.strokeStyle = ink; ctx.lineWidth = 2.0; ctx.stroke(gown);

    // Delicate silver filigree V-drape & Nenya starlight brooch
    ctx.strokeStyle = darkQueen ? "#9AD2FF" : "#C8D4E2"; ctx.lineWidth = 3.2;
    ctx.beginPath(); ctx.moveTo(-40, -6); ctx.quadraticCurveTo(0, 58, 40, -6); ctx.stroke();
    ctx.fillStyle = "#E8F6FF";
    ctx.beginPath(); ctx.arc(0, 38, 9, 0, TAU); ctx.fill();
    ctx.strokeStyle = "#5B748C"; ctx.lineWidth = 1.6; ctx.stroke();

    drawGPenStroke(ctx, [[-64, 28], [-74, 180], [-70, 340]], 1.8, darkQueen ? "rgba(18,28,42,0.45)" : "rgba(110,114,128,0.34)", true);
    drawGPenStroke(ctx, [[64, 28], [72, 180], [68, 340]], 1.8, "rgba(255,255,255,0.55)", true);
    ctx.restore();
  }

  const k = scale * (isBody ? 0.58 : 1.0);
  const hx = anchors.head.x;
  const hy = anchors.head.y + (isBody ? 10 * k : 24 * k);
  const hairMain = darkQueen ? "#DDE6EE" : "#F3E4A4";
  const hairShade = darkQueen ? "#8B9EB2" : "#C7B26A";
  const hairHi = "#FFFDF2";
  const swayX = Math.sin(t * 2.1) * 5.0 * wind + wind * 8.0;

  ctx.save();
  ctx.translate(hx, hy);
  ctx.scale(k * facing, k);
  ctx.rotate(headTilt);

  if (halo) {
    ctx.save(); ctx.globalCompositeOperation = "screen";
    const hr = 96 + Math.sin(t * 2.6) * 4;
    const hg = ctx.createRadialGradient(0, -18, 18, 0, -18, hr * 1.45);
    hg.addColorStop(0, darkQueen ? "rgba(160, 218, 255, 0.55)" : "rgba(255, 250, 224, 0.62)");
    hg.addColorStop(1, "rgba(180, 220, 255, 0)");
    ctx.fillStyle = hg; ctx.beginPath(); ctx.arc(0, -18, hr * 1.45, 0, TAU); ctx.fill();
    ctx.restore();
  }

  // Delicate pointed Elven ears
  for (const sx of [-1, 1]) {
    ctx.fillStyle = "#F2DFCE"; ctx.strokeStyle = ink; ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(sx * 36, -12); ctx.lineTo(sx * 54, -26); ctx.lineTo(sx * 42, 2); ctx.closePath();
    ctx.fill(); ctx.stroke();
  }

  // Cascading starlight Elf hair crown & long flowing locks
  const crown = new Path2D();
  crown.moveTo(-50, -18); crown.bezierCurveTo(-56, -74, -28, -98, 0, -100);
  crown.bezierCurveTo(28, -98, 56, -74, 50, -18);
  crown.quadraticCurveTo(36, -62, 6, -68); crown.quadraticCurveTo(-36, -62, -50, -18);
  crown.closePath();
  const cg = ctx.createLinearGradient(-50, -96, 50, -24);
  cg.addColorStop(0, hairShade); cg.addColorStop(0.55, hairMain); cg.addColorStop(1, hairHi);
  ctx.fillStyle = cg; ctx.fill(crown); ctx.strokeStyle = ink; ctx.lineWidth = 1.6; ctx.stroke(crown);

  for (const sx of [-1, 1]) {
    const lock = new Path2D();
    lock.moveTo(sx * 40, -52);
    lock.bezierCurveTo(sx * 64, -10, sx * 68 + swayX * 0.4, 42, sx * 56 + swayX, 118);
    lock.quadraticCurveTo(sx * 36 + swayX * 0.5, 76, sx * 36, 12);
    lock.closePath();
    ctx.fillStyle = sx < 0 ? hairShade : hairMain; ctx.fill(lock);
    ctx.strokeStyle = ink; ctx.lineWidth = 1.6; ctx.stroke(lock);
    drawGPenStroke(ctx, [[sx * 48, -18], [sx * 52 + swayX * 0.4, 38], [sx * 48 + swayX * 0.8, 94]], 1.5, hairHi, true);
  }

  if (!isBody) {
    if (paintedEyes) drawPainterlyEyes(ctx, turn, {
      intense,
      gazeX,
      eyeFire: darkQueen ? 0.55 : 0.18,
      skin: "#F2DFCE",
    });
  }

  for (const sx of [-1, 1]) {
    const bx = sx * 18 + turn * 10;
    drawGPenStroke(ctx, [[bx - sx * 11, -35], [bx + sx * 2, -40], [bx + sx * 12, -36]], 1.8, "#9D8854", true);
  }

  // Delicate Mithril Elven Circlet (Tiara) with star gem
  const tiara = new Path2D();
  tiara.moveTo(-42, -52); tiara.quadraticCurveTo(0, -40, 42, -52);
  tiara.lineTo(38, -58); tiara.quadraticCurveTo(0, -48, -38, -58); tiara.closePath();
  ctx.fillStyle = "#E6EEF6"; ctx.fill(tiara); ctx.strokeStyle = "#5C6E82"; ctx.lineWidth = 1.4; ctx.stroke(tiara);
  ctx.beginPath(); ctx.moveTo(-10, -52); ctx.lineTo(0, -68); ctx.lineTo(10, -52); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#B8EAFF";
  ctx.beginPath(); ctx.arc(0, -54, 4.2, 0, TAU); ctx.fill();

  ctx.restore();
}

export function drawPhialOfGaladriel(ctx, hand, scale, angle = 0.0, t = 0, glow = 1.0) {
  ctx.save();
  ctx.translate(hand.x, hand.y); ctx.rotate(angle); ctx.scale(scale, scale);

  if (glow > 0.04) {
    ctx.save(); ctx.globalCompositeOperation = "screen";
    const gr = 68 + Math.sin(t * 4.5) * 6;
    const g = ctx.createRadialGradient(0, -14, 3, 0, -14, gr);
    g.addColorStop(0, `rgba(255, 255, 255, ${0.95 * glow})`);
    g.addColorStop(0.35, `rgba(176, 228, 255, ${0.65 * glow})`);
    g.addColorStop(1, "rgba(120, 190, 255, 0)");
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, -14, gr, 0, TAU); ctx.fill();
    ctx.restore();
  }

  const phial = new Path2D("M-6 -32 L6 -32 L9 -18 L15 8 Q0 18 -15 8 L-9 -18 Z");
  const pg = ctx.createLinearGradient(-14, -28, 14, 14);
  pg.addColorStop(0, "#FFFFFF"); pg.addColorStop(0.5, "#C8ECFF"); pg.addColorStop(1, "#6C9EC4");
  ctx.fillStyle = pg; ctx.fill(phial);
  ctx.strokeStyle = "#324A5E"; ctx.lineWidth = 1.8; ctx.stroke(phial);
  ctx.fillStyle = "#E8D08C"; ctx.fillRect(-5, -38, 10, 6); ctx.strokeRect(-5, -38, 10, 6);
  ctx.restore();
}

export function drawBalrogSword(ctx, hand, scale, angle = 0.0, t = 0) {
  ctx.save();
  ctx.translate(hand.x, hand.y); ctx.rotate(angle); ctx.scale(scale, scale);

  ctx.save(); ctx.globalCompositeOperation = "screen";
  const fg = ctx.createRadialGradient(0, -145, 8, 0, -145, 110);
  fg.addColorStop(0, "rgba(255, 240, 148, 0.78)");
  fg.addColorStop(0.45, "rgba(255, 82, 24, 0.45)");
  fg.addColorStop(1, "rgba(180, 18, 8, 0)");
  ctx.fillStyle = fg; ctx.fillRect(-110, -295, 220, 290);
  ctx.restore();

  const blade = new Path2D(
    "M-12 -24 L12 -24 L15 -90 L10 -120 L14 -190 L8 -230 L12 -280 L0 -326 L-11 -274 L-7 -220 L-13 -160 L-8 -105 Z"
  );
  const bg = ctx.createLinearGradient(-12, -20, 12, -290);
  bg.addColorStop(0, "#3A0D0A"); bg.addColorStop(0.45, "#E03B18"); bg.addColorStop(0.85, "#FFB838"); bg.addColorStop(1, "#FFF6C8");
  ctx.fillStyle = bg; ctx.fill(blade);
  ctx.strokeStyle = "#180606"; ctx.lineWidth = 2.4; ctx.stroke(blade);

  ctx.fillStyle = "#1E1214"; ctx.fillRect(-42, -28, 84, 14); ctx.strokeRect(-42, -28, 84, 14);
  ctx.fillRect(-7, -16, 14, 48); ctx.strokeRect(-7, -16, 14, 48);
  ctx.restore();
}

export function drawFlameWhip(ctx, hand, scale, t = 0) {
  ctx.save();
  ctx.translate(hand.x, hand.y); ctx.scale(scale, scale);
  const wave = Math.sin(t * 7.5) * 24;
  for (const [col, w] of [["rgba(220, 42, 16, 0.55)", 14], ["#FF7A28", 7], ["#FFF4B0", 3]]) {
    ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(-55, 85, 45 + wave, 175, -35 - wave * 0.6, 280);
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * Bespoke Balrog (Durin's Bane) renderer: obsidian basalt hide, swept curved ram horns,
 * organic multi-layered flame mane, tattered shadow wings, glowing furnace fissures, and
 * 5-digit clawed hands. Supports `shot: 'portrait'` or `shot: 'body'` (`tPose: true`).
 */
export function drawBalrog(ctx, x, y, scale, t, opts = {}) {
  const { shot = "body", tPose = false, flamePulse = 1.0, wingSpan = 1.0 } = opts;
  const rock = "#150D11";
  const rockLight = "#2D191E";
  const ink = "#090406";
  const pulse = 0.82 + 0.18 * Math.sin(t * 6.5) * flamePulse;

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  if (shot === "body" || tPose) {
    for (const sx of [-1, 1]) {
      const span = (tPose ? 340 : 280) * wingSpan;
      const wing = new Path2D();
      wing.moveTo(sx * 48, -96);
      wing.bezierCurveTo(sx * (span * 0.52), -240, sx * (span * 0.92), -190, sx * span, -68);
      wing.quadraticCurveTo(sx * (span * 0.78), 18, sx * (span * 0.66), 62);
      wing.quadraticCurveTo(sx * (span * 0.48), 22, sx * (span * 0.36), 74);
      wing.quadraticCurveTo(sx * (span * 0.22), 24, sx * 76, 60);
      wing.closePath();
      const wg = ctx.createLinearGradient(sx * 50, -180, sx * span, 40);
      wg.addColorStop(0, "#1D0E12"); wg.addColorStop(0.65, "#11090C"); wg.addColorStop(1, "rgba(18, 8, 12, 0.75)");
      ctx.fillStyle = wg; ctx.fill(wing);
      ctx.strokeStyle = "#3C1414"; ctx.lineWidth = 2.6; ctx.stroke(wing);
      for (const [wx, wy] of [[span * 0.96, -64], [span * 0.66, 56], [span * 0.36, 68]]) {
        drawGPenStroke(ctx, [[sx * 64, -84], [sx * wx * 0.55, wy * 0.3 - 40], [sx * wx, wy]], 3.2, "#2A1216", true);
      }
    }
  }

  ctx.save();
  ctx.globalCompositeOperation = "screen";
  const maneG = ctx.createRadialGradient(0, -120, 20, 0, -120, 220);
  maneG.addColorStop(0, `rgba(255, 210, 96, ${0.55 * pulse})`);
  maneG.addColorStop(0.5, `rgba(255, 72, 20, ${0.42 * pulse})`);
  maneG.addColorStop(1, "rgba(180, 14, 8, 0)");
  ctx.fillStyle = maneG; ctx.beginPath(); ctx.arc(0, -120, 220, 0, TAU); ctx.fill();
  ctx.restore();

  for (let i = -3; i <= 3; i++) {
    const fx = i * 32;
    const fh = (115 - Math.abs(i) * 14) * pulse;
    const sway = Math.sin(t * 7.2 + i * 1.4) * 16;
    ctx.fillStyle = i % 2 === 0 ? "#E83F1A" : "#FF9C2E";
    ctx.beginPath();
    ctx.moveTo(fx - 22, -92);
    ctx.bezierCurveTo(fx - 18, -128, fx + sway, -92 - fh * 0.72, fx + sway * 1.3, -92 - fh);
    ctx.bezierCurveTo(fx + 18 + sway * 0.4, -92 - fh * 0.55, fx + 24, -120, fx + 22, -92);
    ctx.closePath(); ctx.fill();
  }

  if (shot === "body") {
    for (const sx of [-1, 1]) {
      const leg = new Path2D();
      leg.moveTo(sx * 24, 152); leg.lineTo(sx * 82, 152);
      leg.quadraticCurveTo(sx * 90, 270, sx * 76, 386);
      leg.lineTo(sx * 20, 386); leg.quadraticCurveTo(sx * 28, 270, sx * 24, 152); leg.closePath();
      ctx.fillStyle = rock; ctx.fill(leg); ctx.strokeStyle = "#3E1512"; ctx.lineWidth = 2.6; ctx.stroke(leg);
      ctx.fillStyle = "#1A0D10";
      ctx.beginPath(); ctx.moveTo(sx * 18, 384); ctx.lineTo(sx * 84, 384); ctx.lineTo(sx * 98, 410); ctx.lineTo(sx * 14, 410); ctx.closePath();
      ctx.fill(); ctx.stroke();
    }

    if (tPose) {
      for (const sx of [-1, 1]) {
        const arm = new Path2D();
        arm.moveTo(sx * 86, -86);
        arm.bezierCurveTo(sx * 155, -104, sx * 225, -94, sx * 296, -78);
        arm.lineTo(sx * 296, -34);
        arm.bezierCurveTo(sx * 225, -36, sx * 155, -24, sx * 86, -24);
        arm.closePath();
        ctx.fillStyle = createCangianteGradient(ctx, sx * 86, -98, sx * 296, -34, "obsidian_ember");
        ctx.fill(arm); ctx.strokeStyle = ink; ctx.lineWidth = 2.8; ctx.stroke(arm);
        drawGPenStroke(ctx, [[sx * 102, -56], [sx * 195, -62], [sx * 276, -56]], 3.2, "#FF6A24", true);
        drawSculptedHand(ctx, sx * 296, -56, 3.6, sx > 0 ? 0 : PI, sx, 0.28, "#281416", ink);
      }
    }

    const torso = new Path2D();
    torso.moveTo(-98, -104);
    torso.bezierCurveTo(-124, -44, -96, 56, -74, 158);
    torso.lineTo(74, 158);
    torso.bezierCurveTo(96, 56, 124, -44, 98, -104);
    torso.quadraticCurveTo(0, -132, -98, -104);
    torso.closePath();
    ctx.fillStyle = createCangianteGradient(ctx, -110, -110, 110, 160, "obsidian_ember");
    ctx.fill(torso); ctx.strokeStyle = ink; ctx.lineWidth = 3.2; ctx.stroke(torso);

    for (const [x0, y0, x1, y1] of [[0, -82, 0, 122], [-56, -44, -14, 14], [56, -44, 14, 14], [-48, 38, -12, 84], [48, 38, 12, 84]]) {
      drawGPenStroke(ctx, [[x0, y0], [(x0 + x1) * 0.5, (y0 + y1) * 0.5], [x1, y1]], 4.4, "#FF4E1E", true);
      drawGPenStroke(ctx, [[x0, y0], [(x0 + x1) * 0.5, (y0 + y1) * 0.5], [x1, y1]], 1.8, "#FFF2A8", true);
    }
  } else {
    const bust = new Path2D();
    bust.moveTo(-104, -40); bust.quadraticCurveTo(0, -78, 104, -40);
    bust.lineTo(132, 180); bust.lineTo(-132, 180); bust.closePath();
    ctx.fillStyle = createCangianteGradient(ctx, -110, -50, 110, 180, "obsidian_ember");
    ctx.fill(bust); ctx.strokeStyle = ink; ctx.lineWidth = 3.0; ctx.stroke(bust);
    drawGPenStroke(ctx, [[-48, 18], [0, 74], [48, 18]], 4.2, "#FF521E", true);
    drawGPenStroke(ctx, [[-42, 22], [0, 72], [42, 22]], 1.6, "#FFF2A8", true);
  }

  const hy = shot === "body" ? -142 : -68;
  const hs = shot === "body" ? 0.94 : 1.08;
  ctx.save();
  ctx.translate(0, hy);
  ctx.scale(hs, hs);

  for (const sx of [-1, 1]) {
    const horn = new Path2D();
    horn.moveTo(sx * 36, -42);
    horn.bezierCurveTo(sx * 104, -108, sx * 158, -64, sx * 144, 14);
    horn.bezierCurveTo(sx * 134, 48, sx * 108, 62, sx * 88, 44);
    horn.bezierCurveTo(sx * 114, 34, sx * 124, -18, sx * 96, -48);
    horn.bezierCurveTo(sx * 78, -64, sx * 52, -46, sx * 38, -22);
    horn.closePath();
    const hg = ctx.createLinearGradient(sx * 36, -78, sx * 144, 44);
    hg.addColorStop(0, rockLight); hg.addColorStop(0.6, "#160D11"); hg.addColorStop(1, "#5C1B14");
    ctx.fillStyle = hg; ctx.fill(horn); ctx.strokeStyle = ink; ctx.lineWidth = 2.6; ctx.stroke(horn);
    for (let r = 0; r < 4; r++) {
      const rx = sx * (66 + r * 18), ry = -56 + r * 14;
      drawGPenStroke(ctx, [[rx - sx * 6, ry - 12], [rx + sx * 6, ry + 10]], 2.0, "#FF6E2C", true);
    }
  }

  const skull = new Path2D();
  skull.moveTo(-48, -56); skull.quadraticCurveTo(0, -82, 48, -56);
  skull.lineTo(56, -8); skull.lineTo(38, 44); skull.lineTo(0, 62);
  skull.lineTo(-38, 44); skull.lineTo(-56, -8); skull.closePath();
  ctx.fillStyle = rock; ctx.fill(skull); ctx.strokeStyle = "#481614"; ctx.lineWidth = 2.8; ctx.stroke(skull);

  ctx.save(); ctx.globalCompositeOperation = "screen";
  for (const sx of [-1, 1]) {
    const eg = ctx.createRadialGradient(sx * 22, -14, 2, sx * 22, -14, 34 * pulse);
    eg.addColorStop(0, "#FFF8C4"); eg.addColorStop(0.4, "#FF4A1E"); eg.addColorStop(1, "rgba(200, 18, 8, 0)");
    ctx.fillStyle = eg; ctx.beginPath(); ctx.arc(sx * 22, -14, 34 * pulse, 0, TAU); ctx.fill();
  }
  ctx.restore();
  for (const sx of [-1, 1]) {
    ctx.fillStyle = "#FFF4B2";
    ctx.beginPath(); ctx.moveTo(sx * 8, -10); ctx.lineTo(sx * 36, -24); ctx.lineTo(sx * 32, -6); ctx.lineTo(sx * 10, -4); ctx.closePath(); ctx.fill();
  }

  ctx.fillStyle = "#FF581E";
  ctx.beginPath();
  ctx.moveTo(-26, 22); ctx.lineTo(-10, 16); ctx.lineTo(0, 22); ctx.lineTo(10, 16); ctx.lineTo(26, 22);
  ctx.lineTo(18, 38); ctx.lineTo(0, 44); ctx.lineTo(-18, 38); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#FFF4B2";
  ctx.fillRect(-14, 24, 28, 6);

  ctx.restore();
  ctx.restore();
}
