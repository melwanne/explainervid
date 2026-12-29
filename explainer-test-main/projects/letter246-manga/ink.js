import { TAU, clamp, lerp, Easing, createRng, noise2D } from "/core/runtime/motion.js";
const PI = Math.PI;
import {
  TAISHO_PAL,
  createTaishoStock,
  drawGPenStroke,
  sampleQuad,
  drawContourHatch,
  drawSculptedBust,
} from "/core/runtime/taisho-rig.js";
import {createLotrCast,drawSculptedHand,drawSamWardrobe} from '../../core/characters/lotr.js';
let ctx, stock;
export function bind(c){ctx=c;stock=createTaishoStock(c,3019)}
export const cast=createLotrCast({frodo:'The sleeping bearer whose trust stirs compassion',sam:'Mistakes a tender gesture for a threat',gollum:'Turns from possession to sacrifice'});
const ink='#14121d',tau=2*Math.PI;
export function shape(c,d,f,s=ink,w=2){const p=new Path2D(d);if(f){c.fillStyle=f;c.fill(p)}if(s){c.strokeStyle=s;c.lineWidth=w;c.stroke(p)}}
export function oval(c,x,y,a,b,f){c.fillStyle=f;c.beginPath();c.ellipse(x,y,a,b,0,0,tau);c.fill()}
export function halo(c,x,y,r,col){const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');oval(c,x,y,r,r,g)}
export function place(c,x,y,k,a,fn){c.save();c.translate(x,y);c.scale(k,k);c.rotate(a);fn();c.restore()}
export function arm(c,ax,ay,x,y,k,a,curl,ring,t){
 const d=`M${ax} ${ay} Q${(x+ax)/2} ${ay+36} ${x} ${y}`;
 c.save();c.lineCap='round';shape(c,d,null,ink,k*14);shape(c,d,null,'#787e69',k*12.7);
 shape(c,`M${ax} ${ay-4*k}Q${(x+ax)/2} ${ay+36-k*4} ${x} ${y-k*4}`,null,'#b2b99d',k*2);
 drawSculptedHand(c,x,y,k,a,1,curl,'#afb398');
 if(ring)place(c,x,y,k,a,()=>place(c,13,-3,.1,0,()=>drawOneRing(0,0,59,{t,glow:1,runeFlare:.85,tilt:.65})));
 c.restore();
}const LOTR = {
  frodoHair:   "#231610",
  frodoHairHi: "#473022",
  frodoSkin:   "#E6C9AD",
  frodoEye:    "#4A748A",
  cloak:       "#344438",
  cloakMid:    "#26332A",
  cloakDk:     "rgba(10, 14, 12, 0.56)",
  vest:        "#5B3923",
  shirt:       "#DDD0B4",
  ringGold:    "#F2C450",
  ringBright:  "#FFF2BE",
  ringDeep:    "#946118",
  fireRed:     "#E03B2F",
  fireDeep:    "#5C1012",
  magma:       "#FF5E2B",
  iron:        "#252830",
  ironMid:     "#464C58",
  ironLight:   "#868E9E",
  ironDark:    "#0C0D12",
  gollumSkin:  "#9EA499",
  gollumMid:   "#6E746A",
  gollumShade: "#464B43",
  stoneIvory:  "#E4DAC4",
  stoneMid:    "#B8AC96",
  stoneShade:  "#786D5C",
};

// ─────────────────────────────────────────────────────────────────────────────
// SHARED ATMOSPHERIC & LORE HELPERS (ZERO ctx.filter, ZERO HARD SEAMS!)
// ─────────────────────────────────────────────────────────────────────────────

function fillToneRect(x, y, w, h, topCol, botCol, tone = "dark") {
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, topCol);
  g.addColorStop(1, botCol);
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h);
  if (tone === "dark" && stock.screentoneDark) {
    ctx.save();
    ctx.globalAlpha = 0.28;
    ctx.fillStyle = stock.screentoneDark;
    ctx.fillRect(x, y, w, h);
    ctx.restore();
  } else if (tone === "light" && stock.screentoneLight) {
    ctx.save();
    ctx.globalAlpha = 0.16;
    ctx.fillStyle = stock.screentoneLight;
    ctx.fillRect(x, y, w, h);
    ctx.restore();
  }
}
function drawFlameTongue(cx, baseY, w, h, t, seed = 1, alpha = 0.9) {
  // Billowing multi-layered curved fire plume (ZERO sharp triangle cones!)
  ctx.save();
  ctx.globalAlpha = alpha;
  const sway = Math.sin(t * 6.5 + seed * 2.1) * (w * 0.14);
  const layers = [
    [1.00, 1.00, "#7A1214", "#C92A22"],
    [0.72, 0.78, "#C92A22", "#FF7E2B"],
    [0.44, 0.52, "#FF7E2B", "#FFF2BE"],
  ];
  for (let i = 0; i < layers.length; i++) {
    const [ws, hs, cBot, cTop] = layers[i];
    const lw = w * ws;
    const lh = h * hs;
    const g = ctx.createLinearGradient(cx, baseY - lh, cx, baseY);
    g.addColorStop(0, cTop);
    g.addColorStop(0.65, cBot);
    g.addColorStop(1, "rgba(92,16,18,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(cx - lw * 0.55, baseY);
    ctx.bezierCurveTo(cx - lw * 0.72, baseY - lh * 0.35, cx - lw * 0.34 + sway, baseY - lh * 0.58, cx - lw * 0.18 + sway * 1.1, baseY - lh * 0.85);
    ctx.bezierCurveTo(cx - lw * 0.02 + sway * 0.8, baseY - lh * 1.02, cx + lw * 0.28 + sway * 0.7, baseY - lh * 0.82, cx + lw * 0.36 + sway * 0.4, baseY - lh * 0.56);
    ctx.bezierCurveTo(cx + lw * 0.68, baseY - lh * 0.34, cx + lw * 0.62, baseY - lh * 0.12, cx + lw * 0.55, baseY);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}
function drawVolcanicCavern(x, y, w, h, t, { heat = 1.0, showCracks = true } = {}) {
  fillToneRect(x, y, w, h, "#090406", "#330B0D", "dark");

  // Rising molten magma glow from bottom chasm (rich chiaroscuro)
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  const mg = ctx.createRadialGradient(x + w * 0.52, y + h * 0.94, 18, x + w * 0.5, y + h * 0.78, Math.max(w, h) * 0.68);
  mg.addColorStop(0, `rgba(255, 118, 46, ${0.78 * heat})`);
  mg.addColorStop(0.38, `rgba(218, 48, 34, ${0.42 * heat})`);
  mg.addColorStop(0.75, `rgba(92, 16, 18, ${0.18 * heat})`);
  mg.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = mg;
  ctx.fillRect(x, y, w, h);
  ctx.restore();

  // Craggy basalt cave walls framing both sides
  ctx.fillStyle = "#10080B";
  ctx.strokeStyle = "#060405";
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + w * 0.24, y);
  ctx.quadraticCurveTo(x + w * 0.11, y + h * 0.16, x + w * 0.16, y + h * 0.30);
  ctx.quadraticCurveTo(x + w * 0.07, y + h * 0.50, x + w * 0.14, y + h * 0.68);
  ctx.lineTo(x + w * 0.19, y + h);
  ctx.lineTo(x, y + h);
  ctx.closePath();
  ctx.fill(); ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(x + w, y);
  ctx.lineTo(x + w * 0.76, y);
  ctx.quadraticCurveTo(x + w * 0.89, y + h * 0.18, x + w * 0.84, y + h * 0.34);
  ctx.quadraticCurveTo(x + w * 0.94, y + h * 0.54, x + w * 0.86, y + h * 0.74);
  ctx.lineTo(x + w * 0.82, y + h);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
  ctx.fill(); ctx.stroke();

  if (showCracks) {
    for (let v = 0; v < 4; v++) {
      const side = v % 2 === 0 ? 0 : 1;
      const sx = side === 0 ? x + w * (0.04 + v * 0.03) : x + w * (0.96 - (v - 1) * 0.03);
      const pts = [];
      for (let i = 0; i <= 6; i++) {
        pts.push([sx + (noise2D(v * 3.1, i * 1.4, 71) - 0.5) * 40, y + h * (0.28 + i * 0.11)]);
      }
      drawGPenStroke(ctx, pts, 3.0, `rgba(255, 108, 42, ${0.46 * heat})`, true);
    }
  }
}

function drawOneRing(cx, cy, r, { rot = -0.3, t = 0, glow = 1.0, runeFlare = 0, tilt = 0.42 } = {}) {
  ctx.save();
  ctx.translate(cx, cy);

  if (glow > 0.02) {
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const ag = ctx.createRadialGradient(0, 0, r * 0.2, 0, 0, r * (2.6 + runeFlare * 1.5));
    ag.addColorStop(0, `rgba(255, 240, 175, ${0.86 * glow})`);
    ag.addColorStop(0.32, `rgba(242, 196, 80, ${0.44 * glow})`);
    ag.addColorStop(0.68, `rgba(224, 59, 47, ${0.20 * glow + runeFlare * 0.28})`);
    ag.addColorStop(1, "rgba(224, 59, 47, 0)");
    ctx.fillStyle = ag;
    ctx.beginPath();
    ctx.arc(0, 0, r * (2.6 + runeFlare * 1.5), 0, TAU);
    ctx.fill();
    ctx.restore();
  }

  if (runeFlare > 0.02) {
    ctx.save();
    ctx.rotate(t * 0.85);
    const rr = r * (1.42 + runeFlare * 0.92);
    ctx.globalCompositeOperation = "screen";
    ctx.strokeStyle = `rgba(255, 128, 48, ${0.88 * runeFlare})`;
    ctx.lineWidth = 3.0;
    ctx.beginPath();
    ctx.arc(0, 0, rr, 0, TAU);
    ctx.stroke();
    ctx.strokeStyle = `rgba(255, 242, 190, ${0.95 * runeFlare})`;
    ctx.lineWidth = 2.4;
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * TAU;
      ctx.save();
      ctx.rotate(a);
      ctx.beginPath();
      ctx.moveTo(rr - 8, -5);
      ctx.quadraticCurveTo(rr + 6, 0, rr - 2, 11);
      if (i % 2 === 0) {
        ctx.moveTo(rr + 3, -9); ctx.lineTo(rr - 6, 3);
      } else {
        ctx.moveTo(rr - 4, -8); ctx.quadraticCurveTo(rr + 8, -4, rr + 2, 6);
      }
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  }

  ctx.rotate(rot);
  const thick = Math.max(8, r * 0.28);
  const bg = ctx.createLinearGradient(-r, -r, r, r);
  bg.addColorStop(0, "#FFF4C4");
  bg.addColorStop(0.28, LOTR.ringGold);
  bg.addColorStop(0.65, LOTR.ringDeep);
  bg.addColorStop(1, "#F4CE62");

  ctx.beginPath();
  ctx.ellipse(0, 0, r, r * tilt, 0, 0, TAU);
  ctx.ellipse(0, 0, r - thick, (r - thick) * tilt, 0, 0, TAU, true);
  ctx.fillStyle = bg;
  ctx.fill("evenodd");
  ctx.lineWidth = 2.4;
  ctx.strokeStyle = TAISHO_PAL.sumi;
  ctx.beginPath(); ctx.ellipse(0, 0, r, r * tilt, 0, 0, TAU); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(0, 0, r - thick, (r - thick) * tilt, 0, 0, TAU); ctx.stroke();

  if (glow > 0.35) {
    ctx.strokeStyle = `rgba(255, 112, 32, ${0.72 * glow})`;
    ctx.lineWidth = 1.9;
    for (let i = -3; i <= 3; i++) {
      const a = 0.55 + i * 0.28;
      const gx = Math.cos(a) * (r - thick * 0.48);
      const gy = Math.sin(a) * (r - thick * 0.48) * tilt;
      ctx.beginPath();
      ctx.moveTo(gx - 3, gy - 3);
      ctx.quadraticCurveTo(gx + 2, gy + 1, gx - 1, gy + 5);
      ctx.stroke();
    }
  }
  ctx.restore();
}

// Sculpted anatomical tapered finger path (widens at knuckles, narrows to nail tip — zero roundRect sausages!)
function drawFrodoBust(opts = {}) {
  const {
    x = 0, y = 0, scale = 1.8, facing = 1, turn = 0.22,
    headTilt = 0, gazeX = 0.25, gazeY = 0, expression = "serious",
    t = 0, bodyH = 480, ringGlow = 0, rimCol = "rgba(242, 196, 80, 0.85)",
  } = opts;

  const bobY = Math.sin(t * 2.1 + x * 0.01) * 2.8;
  const effTurn = Math.max(-0.4, Math.min(0.4, turn));
  const ink = TAISHO_PAL.sumi;

  // Base sculpted Taishō bust with neck INSIDE clean shirt collar (no choker, no exposed suspenders)
  const res = drawSculptedBust(ctx, {
    x, y, scale, facing, turn, headTilt, gazeX, gazeY,
    expression, acting:opts.acting, light:opts.light, anatomy:cast.frodo.anatomy,
    skin: LOTR.frodoSkin,
    eyeCol: "#72915b",
    hair: LOTR.frodoHair,
    hairHi: LOTR.frodoHairHi,
    hairStyle: "parted",
    outfit: "vintage_dress", // clean low V-base with zero suspenders or choker bars!
    outfitCol: LOTR.vest,
    accentCol: LOTR.vest,
    bodyH,
    t,
    rimCol: null,
  });

  ctx.save();
  ctx.translate(x, y + bobY);
  ctx.scale(scale * facing, scale);

  // 1) Crisp ivory Hobbit linen shirt collar wrapping UP around neck sides (completely buries vintage_dress y=56 edge — ZERO choker!)
  const shirtP = new Path2D();
  shirtP.moveTo(-34, 34);
  shirtP.quadraticCurveTo(-18, 56, 0, 56);
  shirtP.quadraticCurveTo(18, 56, 34, 34);
  shirtP.lineTo(44, 134);
  shirtP.lineTo(0, 148);
  shirtP.lineTo(-44, 134);
  shirtP.closePath();
  ctx.fillStyle = LOTR.shirt;
  ctx.fill(shirtP);
  ctx.save();
  ctx.clip(shirtP);
  ctx.fillStyle = "rgba(18, 14, 16, 0.18)";
  ctx.fillRect(-46, 30, 32, 126);
  // Natural open shirt V-neck notch
  ctx.strokeStyle = "rgba(18, 14, 16, 0.55)";
  ctx.lineWidth = 2.0;
  ctx.beginPath(); ctx.moveTo(-10, 54); ctx.lineTo(0, 98); ctx.lineTo(10, 54); ctx.stroke();
  ctx.restore();
  // Stroke only OUTER left/right lapels + bottom — never a horizontal line across the throat!
  ctx.strokeStyle = ink; ctx.lineWidth = 1.9;
  ctx.beginPath();
  ctx.moveTo(-34, 34); ctx.lineTo(-44, 134);
  ctx.moveTo(34, 34); ctx.lineTo(44, 134);
  ctx.stroke();

  // 2) Warm brown wool waistcoat lapels flanking the ivory shirt V
  for (const s of [-1, 1]) {
    ctx.fillStyle = s < 0 ? "#472C1A" : LOTR.vest;
    ctx.beginPath();
    ctx.moveTo(s * 24, 48);
    ctx.lineTo(s * 78, 50);
    ctx.lineTo(s * 96, bodyH);
    ctx.lineTo(s * 22, bodyH);
    ctx.lineTo(s * 8, 136);
    ctx.closePath();
    ctx.fill();
    ctx.lineWidth = 1.8; ctx.strokeStyle = ink; ctx.stroke();
  }

  // 3) Sculpted sloped-shoulder Elven wool cloak draped cleanly OVER shoulders (starts y=46..48, covers tp!)
  for (const s of [-1, 1]) {
    const cp = new Path2D();
    cp.moveTo(s * 28, 46);
    cp.bezierCurveTo(s * 78, 46, s * 118, 72, s * 126, 144);
    cp.lineTo(s * 138, bodyH);
    cp.lineTo(s * 48, bodyH);
    cp.bezierCurveTo(s * 44, 240, s * 36, 132, s * 22, 92);
    cp.closePath();
    ctx.fillStyle = s < 0 ? LOTR.cloakMid : LOTR.cloak;
    ctx.fill(cp);
    ctx.save();
    ctx.clip(cp);
    if (s < 0) {
      ctx.fillStyle = "rgba(10, 14, 12, 0.36)";
      ctx.fillRect(-144, 40, 144, bodyH);
    }
    drawGPenStroke(ctx, [[s * 54, 68], [s * 74, 178], [s * 68, Math.min(bodyH, 340)]], 3.0, LOTR.cloakDk, true);
    drawGPenStroke(ctx, [[s * 92, 90], [s * 108, 204], [s * 104, Math.min(bodyH, 360)]], 2.2, LOTR.cloakDk, true);
    ctx.restore();
    ctx.strokeStyle = ink; ctx.lineWidth = 2.0; ctx.stroke(cp);
  }

  // Leaf brooch fastened on right cloak lapel (no horizontal throat strap!)
  ctx.fillStyle = "#5F9162";
  ctx.strokeStyle = "#DCD8CE";
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(14, 102);
  ctx.bezierCurveTo(26, 86, 36, 78, 40, 76);
  ctx.bezierCurveTo(36, 92, 26, 104, 14, 106);
  ctx.closePath();
  ctx.fill(); ctx.stroke();

  // Warm rim highlight along lit cloak shoulder edge
  if (rimCol) {
    drawGPenStroke(ctx, [[30, 46], [84, 54], [118, 94], [128, 180]], 3.0, rimCol, true);
  }

  // 4) Asymmetrical wavy parted Hobbit curls (ZERO bowl-cut straight fringe!)
  ctx.save();
  ctx.rotate(headTilt);
  ctx.fillStyle = LOTR.frodoHair;
  const hp = new Path2D(
    "M-54 -40 C-66 -66 -56 -96 -28 -108 C-14 -116 8 -118 28 -106 C52 -102 64 -76 56 -48 " +
    "C62 -32 54 -14 48 -18 C46 -40 42 -58 28 -68 C16 -78 2 -68 -8 -60 C-18 -72 -32 -76 -40 -58 " +
    "C-46 -44 -48 -32 -54 -40 Z"
  );
  ctx.fill(hp);
  ctx.lineWidth = 1.9; ctx.strokeStyle = ink; ctx.stroke(hp);
  // Asymmetrical tapered wavy curl locks falling softly over temples & forehead
  for (const [x0, y0, cx, cy, x1, y1, w] of [
    [-44, -80, -58, -56, -46, -28, 5.4],
    [-28, -94, -38, -72, -22, -48, 5.2],
    [-10, -100, -18, -74, -6, -54, 4.8],
    [12, -98, 22, -74, 14, -52, 5.0],
    [32, -92, 46, -68, 36, -42, 5.2],
    [48, -76, 62, -52, 50, -24, 4.8],
  ]) {
    drawGPenStroke(ctx, sampleQuad(x0, y0, cx, cy, x1, y1, 7), w, LOTR.frodoHair, true);
  }
  drawGPenStroke(ctx, [[-18, -106], [10, -108], [36, -94]], 1.8, LOTR.frodoHairHi, true);
  if (rimCol) {
    drawGPenStroke(ctx, [[16, -108], [48, -92], [56, -56]], 2.4, rimCol, true);
  }
  ctx.restore();

  ctx.restore();
  return res;
}
function drawGollumHead(x, y, sc, { t = 0, lunge = 0, eyeFocus = false,gaze=0,soft=0,blink=0,breath=0 } = {}) {
  ctx.save();
  ctx.translate(x, y - lunge * 16);
  ctx.scale(sc, sc);
  const ink = TAISHO_PAL.sumi;

  if (!eyeFocus) {
    // Scrawny hunched neck & angular collarbones
    ctx.fillStyle = LOTR.gollumShade;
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
  ctx.fillStyle = LOTR.gollumSkin;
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
    ctx.strokeStyle = LOTR.ringGold; ctx.lineWidth = 1.3;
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

export {drawGollumHead,drawFrodoBust,drawFlameTongue,drawVolcanicCavern,drawOneRing};

export function drawWashiSweep(W, H, prog, dir = 1) {
  const p = clamp(prog, 0, 1);
  const edgeX = dir > 0
    ? lerp(-W * 0.3, W * 1.3, Easing.easeInOutCubic(p))
    : lerp(W * 1.3, -W * 0.3, Easing.easeInOutCubic(p));
  ctx.save();
  const bandW = W * 0.30;
  ctx.beginPath();
  ctx.moveTo(edgeX - bandW * 0.5, 0);
  for (let i = 0; i <= 14; i++) {
    ctx.lineTo(edgeX + bandW * 0.5 + Math.sin(i * 2.1 + 1.2) * 24, (i / 14) * H);
  }
  for (let i = 14; i >= 0; i--) {
    ctx.lineTo(edgeX - bandW * 0.5 + Math.cos(i * 1.9 + 0.6) * 20, (i / 14) * H);
  }
  ctx.closePath();
  ctx.fillStyle = TAISHO_PAL.washi;
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = TAISHO_PAL.sumi;
  ctx.stroke();
  ctx.restore();
}
export function paper(w,h){
 ctx.save();ctx.globalCompositeOperation='multiply';ctx.globalAlpha=.24;ctx.drawImage(stock.pools,0,0,w,h);
 ctx.globalCompositeOperation='source-over';ctx.globalAlpha=.36;ctx.drawImage(stock.grain,0,0,w,h);ctx.restore();
}
