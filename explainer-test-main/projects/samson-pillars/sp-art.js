/**
 * Samson & the Pillars — Shared Detailed Rough-Brush & Locked Character Helpers.
 * Uses smooth organic Bézier anatomy, sculpted cel-shading, bold charcoal ink (#1a1514),
 * and warm amber rim lighting (#e8a848) matching the locked character sheet reference.
 */
import {
  tools, wiped, closed, bough, supple, rnd, mix, noise, redrawn, clamp, inkFlash,
  rays, cracks, shards, ridge, smoke, ash, glow, rush,
  drawWarmBackdrop, drawJaggedBurst, drawLightBeam, roughDust, roughShot, RB_PAL,
  drawCrowdBand, MATERIAL_BURSTS,
} from '../../core/runtime/rough-bible.js';

export {
  tools, wiped, closed, bough, supple, rnd, mix, noise, redrawn, clamp, inkFlash,
  rays, cracks, shards, ridge, smoke, ash, glow, rush,
  drawWarmBackdrop, drawJaggedBurst, drawLightBeam, roughDust, roughShot, RB_PAL,
  drawCrowdBand, MATERIAL_BURSTS,
};

const GOLD = RB_PAL.gold;
const EDGE = RB_PAL.edge;

/** Helper: smooth closed Catmull-Rom / quadratic spline through control points so anatomy is organic, never boxy. */
function splineClosed(pts) {
  const path = new Path2D();
  const n = pts.length;
  if (n < 3) return path;
  const mid = (a, b) => [(a[0] + b[0]) * 0.5, (a[1] + b[1]) * 0.5];
  const start = mid(pts[n - 1], pts[0]);
  path.moveTo(start[0], start[1]);
  for (let i = 0; i < n; i++) {
    const cur = pts[i];
    const next = pts[(i + 1) % n];
    const m = mid(cur, next);
    path.quadraticCurveTo(cur[0], cur[1], m[0], m[1]);
  }
  path.closePath();
  return path;
}

/** Helper: smooth open quadratic spline. */
function splineOpen(pts) {
  const path = new Path2D();
  if (pts.length < 2) return path;
  path.moveTo(pts[0][0], pts[0][1]);
  if (pts.length === 2) {
    path.lineTo(pts[1][0], pts[1][1]);
    return path;
  }
  for (let i = 1; i < pts.length - 1; i++) {
    const mx = (pts[i][0] + pts[i + 1][0]) * 0.5;
    const my = (pts[i][1] + pts[i + 1][1]) * 0.5;
    path.quadraticCurveTo(pts[i][0], pts[i][1], mx, my);
  }
  const last = pts[pts.length - 1];
  path.lineTo(last[0], last[1]);
  return path;
}

function strokePath(c, path, w = 8, col = '#1a1514') {
  c.save();
  c.lineWidth = w;
  c.lineJoin = 'round';
  c.lineCap = 'round';
  c.strokeStyle = col;
  c.stroke(path);
  c.restore();
}

function strokeLine(c, pts, w = 4, col = '#1a1514') {
  strokePath(c, splineOpen(pts), w, col);
}

/** Draw a detailed fluted ancient limestone pillar with carved capital, base plinth & optional strain cracks. */
export function drawFlutedPillar(c, T, x, topY, botY, w, { crack = 0, col = '#5a4d42', dark = '#2f2722', rim = GOLD, tilt = 0, seed = 1 } = {}) {
  const h = botY - topY;
  c.save();
  c.translate(x, botY);
  c.rotate(tilt);

  const shaft = closed(supple([
    [-w * 0.44, -h], [w * 0.44, -h], [w * 0.52, 0], [-w * 0.52, 0],
  ]));
  T.line(shaft, 13, EDGE);
  T.fill(shaft, col);
  T.inside(shaft, () => {
    T.stain(-w * 0.6, -h, w * 1.2, h, 0.88);
    for (let i = -3; i <= 3; i++) {
      const fxTop = i * (w * 0.11);
      const fxBot = i * (w * 0.13);
      T.ink([[fxTop, -h], [fxBot, 0]], i % 2 ? 12 : 6, i < 0 ? dark : '#7a6958', { dry: 0.35, k: i + seed });
    }
    for (let j = 1; j <= 5; j++) {
      const jy = -h * (j / 6);
      T.ink([[-w * 0.55, jy], [0, jy + 8 * noise(j, seed)], [w * 0.55, jy - 4]], 8, EDGE, { dry: 0.3, k: j + seed });
    }
    T.ink([[w * 0.4, -h], [w * 0.46, 0]], 16, rim, { dry: 0.25, k: seed });
  });

  const cap = closed([[-w * 0.68, -h - 68], [w * 0.68, -h - 68], [w * 0.58, -h - 24], [w * 0.48, -h + 8], [-w * 0.48, -h + 8], [-w * 0.58, -h - 24]]);
  T.line(cap, 12, EDGE);
  T.fill(cap, '#69594b');
  T.inside(cap, () => {
    T.ink([[-w * 0.62, -h - 46], [w * 0.62, -h - 46]], 8, EDGE, { dry: 0.2 });
    T.ink([[w * 0.18, -h - 62], [w * 0.62, -h - 62]], 10, rim, { dry: 0.3 });
  });

  const base = closed([[-w * 0.66, -42], [w * 0.66, -42], [w * 0.72, 18], [-w * 0.72, 18]]);
  T.line(base, 12, EDGE);
  T.fill(base, dark);
  T.ink([[-w * 0.62, -38], [w * 0.62, -38]], 9, rim, { dry: 0.35 });

  if (crack > 0.04) {
    const segs = 7;
    const pts = [[0, -10]];
    for (let i = 1; i <= segs; i++) {
      const f = i / segs;
      pts.push([noise(i * 1.9, seed) * w * 0.34, -10 - h * 0.78 * crack * f]);
    }
    T.ink(pts, 14 * crack + 6, EDGE, { dry: 0.1 });
    T.ink(pts, 7 * crack + 3, '#fff6cc', { dry: 0.2 });
    for (let i = 1; i < pts.length - 1; i += 2) {
      const [px, py] = pts[i];
      T.ink([[px, py], [px + (i % 4 === 1 ? 1 : -1) * w * 0.38, py - 68]], 6 * crack, GOLD, { dry: 0.3, k: i });
    }
  }
  c.restore();
}

/** Organic, anatomically sculpted muscular forearm & clenched fist matching the reference sheet. */
export function drawGrippingArm(c, T, x, y, s, { angle = 0, facing = 1, skin = '#c88e64', dark = '#6b4027', rim = '#e8a848', wrap = '#4a3428' } = {}) {
  const INK = '#1a1514';
  const skinMid = '#a86f49';
  const skinDeep = '#845032';

  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.scale(s * facing, s);

  // Curved muscular forearm (swelling brachioradialis tapering to wrist)
  const arm = splineClosed([
    [-330, -68], [-255, -90], [-165, -80], [-88, -58], [-26, -54],
    [-22, 54], [-90, 62], [-185, 86], [-270, 82], [-330, 66],
  ]);
  c.save();
  c.fillStyle = skin;
  c.fill(arm);
  c.clip(arm);
  // Two-tone organic muscle shadow
  c.fillStyle = skinMid;
  c.fill(splineClosed([[-340, 22], [-220, 12], [-95, 22], [-18, 28], [-18, 100], [-340, 100]]));
  c.fillStyle = skinDeep;
  c.fill(splineClosed([[-340, 56], [-180, 52], [-20, 48], [-20, 100], [-340, 100]]));
  // Warm amber top-ridge highlight
  strokeLine(c, [[-318, -62], [-245, -82], [-155, -72], [-88, -52], [-32, -48]], 8, rim);
  // Tendon & muscle striations
  strokeLine(c, [[-295, -22], [-210, -28], [-125, -14], [-42, -16]], 4, dark);
  strokeLine(c, [[-275, 18], [-190, 26], [-115, 18]], 3.6, dark);
  strokeLine(c, [[-245, -48], [-172, -36], [-115, -22]], 2.6, 'rgba(107,64,39,0.55)');
  for (let i = 0; i < 5; i++) strokeLine(c, [[-265 + i * 32, 74], [-246 + i * 32, 48]], 2.2, 'rgba(26,21,20,0.4)');
  c.restore();
  strokePath(c, arm, 8.5, INK);

  // Curved leather wrist cuff wrapping in 3D perspective
  const cuff = splineClosed([
    [-100, -64], [-68, -68], [-34, -60], [-28, 0], [-34, 62], [-68, 70], [-100, 66], [-106, 0],
  ]);
  c.save();
  c.fillStyle = wrap;
  c.fill(cuff);
  c.clip(cuff);
  c.fillStyle = 'rgba(26,21,20,0.34)';
  c.fillRect(-110, 20, 86, 56);
  strokeLine(c, [[-94, -56], [-64, -60], [-38, -54]], 6, rim);
  strokeLine(c, [[-70, -68], [-64, 0], [-70, 68]], 3.5, '#6b4f3d');
  c.restore();
  strokePath(c, cuff, 8.5, INK);

  // Rounded clenched fist palm
  const palm = splineClosed([
    [-34, -56], [4, -84], [52, -92], [86, -70], [98, -28], [98, 36], [80, 76], [36, 88], [-12, 74], [-34, 52],
  ]);
  c.save();
  c.fillStyle = skin;
  c.fill(palm);
  c.clip(palm);
  c.fillStyle = skinMid;
  c.fill(splineClosed([[-38, 32], [28, 28], [104, 42], [104, 96], [-38, 96]]));
  strokeLine(c, [[-18, -56], [10, -78], [52, -84], [80, -64]], 7.5, rim);
  // Subtle metacarpal tendon lines
  strokeLine(c, [[-14, -22], [28, -28], [52, -24]], 3.2, dark);
  strokeLine(c, [[-12, 10], [26, 8], [50, 14]], 3.2, dark);
  strokeLine(c, [[-8, 42], [26, 40], [48, 44]], 3.0, dark);
  c.restore();
  strokePath(c, palm, 8.5, INK);

  // 4 organic rounded curled fingers stacked neatly
  const fingers = [
    [-70, -39, 128],
    [-41, -7, 134],
    [-8, 27, 130],
    [25, 60, 118],
  ];
  for (const [y0, y1, xr] of fingers) {
    const midY = (y0 + y1) * 0.5;
    const f = splineClosed([
      [42, y0 + 2], [xr - 24, y0 - 2], [xr, midY], [xr - 24, y1 + 2], [42, y1 - 2], [32, midY],
    ]);
    c.save();
    c.fillStyle = skin;
    c.fill(f);
    c.clip(f);
    c.fillStyle = skinMid;
    c.fillRect(28, midY + 4, xr, y1 - y0);
    strokeLine(c, [[48, y0 + 4], [xr - 24, y0 + 4]], 4.5, rim);
    c.restore();
    strokePath(c, f, 7.2, INK);
    // Natural curved knuckle fold
    strokeLine(c, [[82, y0 + 6], [88, midY], [82, y1 - 6]], 3.0, dark);
  }

  // Smooth rounded braced thumb tucked across upper knuckles
  const thumb = splineClosed([
    [-12, -62], [20, -86], [62, -84], [82, -66], [76, -42], [46, -34], [10, -40],
  ]);
  c.save();
  c.fillStyle = skin;
  c.fill(thumb);
  c.clip(thumb);
  c.fillStyle = skinMid;
  c.fillRect(-14, -46, 98, 18);
  strokeLine(c, [[0, -64], [24, -80], [60, -76]], 5.5, rim);
  c.restore();
  strokePath(c, thumb, 7.5, INK);

  const nail = splineClosed([[48, -72], [68, -70], [72, -52], [50, -50]]);
  c.fillStyle = '#e6bfa0';
  c.fill(nail);
  strokePath(c, nail, 2.8, dark);

  c.restore();
}

/**
 * Organic, anatomically realistic Samson 3/4 portrait matching the reference sheet:
 *   - Smooth sloping traps, rounded deltoids, curved biceps, defined clavicles, pectorals & abs
 *   - Diagonal weathered slate chest sash exposing bare right chest + interlocked oval iron chains
 *   - Realistic male 3/4 cranium, ear, curved brow bone, scarred closed eyelids, aquiline nose,
 *     organic tapered beard clumps & mustache framing a resolute mouth, wavy swept hair + Nazirite braids
 */
export function drawSamsonPortrait(c, T, x, y, s, { t = 0, facing = 1, rim = '#e8a848', bracer = '#4a3428' } = {}) {
  const INK = '#1a1514';
  const skin = '#c88e64';
  const skinMid = '#a86f49';
  const skinDeep = '#7f4e31';
  const skinDark = '#5c3620';
  const hair = '#2b201b';
  const hairMid = '#4c382f';
  const slate = '#364452';
  const slateDark = '#212b35';
  const iron = '#788086';
  const ironLight = '#c4ccd0';
  const gold = '#c89632';

  const breath = Math.sin(t * 2.0) * 3;

  const drawBraid = (pts, w, bands = []) => {
    const left = [], right = [];
    for (let i = 0; i < pts.length; i++) {
      const f = i / Math.max(1, pts.length - 1);
      const hw = w * (1 - f * 0.36);
      left.push([pts[i][0] - hw, pts[i][1]]);
      right.push([pts[i][0] + hw, pts[i][1]]);
    }
    const path = splineClosed([...left, ...right.reverse()]);
    c.save();
    c.fillStyle = hair;
    c.fill(path);
    c.clip(path);
    for (let i = 0; i < pts.length - 1; i++) {
      const [ax, ay] = pts[i], [bx, by] = pts[i + 1];
      strokeLine(c, [[ax - w, ay + 12], [bx + w, by - 4]], 4.2, hairMid);
    }
    strokeLine(c, pts.map(([px, py]) => [px + w * 0.5, py]), 3.5, 'rgba(232,168,72,0.5)');
    c.restore();
    strokePath(c, path, 6.8, INK);
    for (const idx of bands) {
      if (!pts[idx]) continue;
      const [bx, by] = pts[idx];
      const f = idx / Math.max(1, pts.length - 1);
      const hw = w * (1 - f * 0.36) + 3.5;
      const band = splineClosed([[bx - hw, by - 9], [bx + hw, by - 9], [bx + hw, by + 9], [bx - hw, by + 9]]);
      c.fillStyle = gold;
      c.fill(band);
      strokeLine(c, [[bx - hw + 4, by - 3], [bx + hw - 4, by - 3]], 3, '#f2d37c');
      strokePath(c, band, 4.8, INK);
    }
  };

  const drawChainLink = (cx, cy, ang) => {
    c.save();
    c.translate(cx, cy);
    c.rotate(ang);
    const outer = new Path2D();
    outer.ellipse(0, 0, 26, 14, 0, 0, Math.PI * 2);
    strokePath(c, outer, 12.5, INK);
    strokePath(c, outer, 7, iron);
    c.beginPath();
    c.ellipse(0, -2, 22, 9.5, 0, Math.PI * 1.12, Math.PI * 1.88);
    c.strokeStyle = ironLight;
    c.lineWidth = 2.6;
    c.stroke();
    c.restore();
  };

  c.save();
  c.translate(x, y + breath);
  c.scale(s * facing, s);

  // Flowing dark hair behind neck & upper back
  const backHair = splineClosed([
    [-72, -338], [26, -342], [68, -280], [72, -168], [24, -142], [-96, -138], [-118, -206], [-102, -296],
  ]);
  c.fillStyle = hair;
  c.fill(backHair);
  strokePath(c, backHair, 7.5, INK);

  // Heroic organic adult male torso: sloping traps -> rounded deltoids -> curved biceps -> V-taper waist
  const body = splineClosed([
    [-58, -196], [-118, -172], [-186, -132], [-226, -54], [-234, 46], [-242, 166], [-248, 250],
    [-168, 250], [-156, 142], [-146, 56], [-134, 152], [-128, 250],
    [128, 250], [134, 152], [146, 56], [156, 142], [168, 250],
    [248, 250], [242, 166], [234, 46], [226, -54], [186, -132], [118, -172], [58, -196],
  ]);
  c.save();
  c.fillStyle = skin;
  c.fill(body);
  c.clip(body);

  // Sculpted cel-shadow planes along far left side, under pecs, and inside biceps
  c.fillStyle = skinMid;
  c.fill(splineClosed([[-260, -180], [-102, -170], [-116, 40], [-118, 260], [-260, 260]]));
  c.fill(splineClosed([[-126, -24], [122, -24], [118, 12], [-124, 18]]));
  c.fillStyle = skinDeep;
  c.fill(splineClosed([[-148, 18], [-116, 36], [-124, 240], [-158, 240]]));
  c.fill(splineClosed([[148, 18], [116, 36], [124, 240], [158, 240]]));

  // Crisp amber rim highlight along right trap, deltoid & outer bicep
  strokeLine(c, [[94, -172], [180, -130], [218, -54], [228, 50], [236, 150]], 10, rim);
  // Clavicles & sternal notch
  strokeLine(c, [[-110, -124], [-46, -110], [0, -104]], 4.2, skinDark);
  strokeLine(c, [[110, -124], [46, -110], [0, -104]], 4.2, skinDark);
  // Curved muscular pectorals
  strokeLine(c, [[-128, -28], [-64, -12], [-12, -22]], 5.5, INK);
  strokeLine(c, [[12, -22], [66, -12], [128, -28]], 5.5, INK);
  // Linea alba & sculpted abs
  strokeLine(c, [[0, -102], [2, 22], [0, 148]], 3.6, skinDark);
  strokeLine(c, [[-56, 36], [0, 42], [56, 36]], 3.2, skinDark);
  strokeLine(c, [[-52, 86], [0, 92], [52, 86]], 3.2, skinDark);
  // Curved deltoid-bicep separation
  strokeLine(c, [[-162, -52], [-146, 18], [-148, 118]], 6, INK);
  strokeLine(c, [[162, -52], [146, 18], [148, 118]], 6, INK);
  strokeLine(c, [[192, -32], [184, 54], [174, 128]], 3.2, skinDark);
  strokeLine(c, [[-192, -32], [-184, 54], [-174, 128]], 3.2, skinDark);
  // Subtle natural chest landmark
  c.fillStyle = skinDark;
  c.beginPath();
  c.arc(82, -48, 4.5, 0, Math.PI * 2);
  c.arc(-80, -48, 4.5, 0, Math.PI * 2);
  c.fill();
  c.restore();
  strokePath(c, body, 8.8, INK);

  // Curved waist leather belt + dark slate wrap/kilt
  const belt = splineClosed([[-134, 152], [0, 162], [134, 152], [138, 222], [0, 230], [-138, 222]]);
  c.save();
  c.fillStyle = '#4a3428';
  c.fill(belt);
  c.clip(belt);
  c.fillStyle = 'rgba(26,21,20,0.35)';
  c.fillRect(-142, 194, 286, 40);
  strokeLine(c, [[-134, 178], [0, 186], [134, 178]], 4, '#2c1e16');
  strokeLine(c, [[-134, 202], [0, 210], [134, 202]], 3, '#6b4f3d');
  c.restore();
  strokePath(c, belt, 7.8, INK);

  const kilt = splineClosed([[-138, 222], [0, 230], [138, 222], [140, 250], [-140, 250]]);
  c.fillStyle = slateDark;
  c.fill(kilt);
  strokePath(c, kilt, 7.8, INK);

  // Wrist bracers (leather on front, bronze-gold on turned)
  for (const m of [-1, 1]) {
    const br = splineClosed([
      [m * 158, 156], [m * 240, 154], [m * 248, 250], [m * 166, 250],
    ]);
    c.save();
    c.fillStyle = bracer;
    c.fill(br);
    c.clip(br);
    if (m === 1) strokeLine(c, [[230, 162], [238, 246]], 7, '#f2d37c');
    else strokeLine(c, [[-226, 162], [-234, 246]], 5, 'rgba(255,255,255,0.16)');
    c.restore();
    strokePath(c, br, 7.8, INK);
  }

  // Diagonal weathered slate chest sash wrapping cleanly over left shoulder (exposing sculpted right pec!)
  const sash = splineClosed([
    [-164, -148], [-118, -172], [-72, -158], [62, -4], [138, 128], [134, 160],
    [-14, 160], [-118, 26], [-158, -68],
  ]);
  c.save();
  c.fillStyle = slate;
  c.fill(sash);
  c.clip(sash);
  c.fillStyle = slateDark;
  c.fill(splineClosed([[-166, -18], [146, 98], [146, 168], [-166, 168]]));
  strokeLine(c, [[-154, -142], [-108, -162], [128, 120]], 5.5, '#5c7288');
  c.restore();
  strokePath(c, sash, 8, INK);

  // Interlocked oval iron chains following torso curvature
  const chainPts = [
    [-124, -134, 0.72], [-88, -102, 0.56], [-44, -80, 0.32],
    [4, -72, 0.08], [52, -78, -0.22], [96, -96, -0.45], [134, -124, -0.58],
  ];
  for (const [cx, cy, ang] of chainPts) drawChainLink(cx, cy, ang);

  // Organic thick muscular neck with sternocleidomastoid shadow
  const neck = splineClosed([[-62, -256], [38, -256], [56, -174], [0, -158], [-64, -174]]);
  c.save();
  c.fillStyle = skin;
  c.fill(neck);
  c.clip(neck);
  c.fillStyle = skinMid;
  c.fill(splineClosed([[-68, -260], [-6, -256], [-18, -160], [-68, -164]]));
  strokeLine(c, [[30, -244], [50, -178]], 7.5, rim);
  strokeLine(c, [[6, -240], [26, -180]], 4, skinDark);
  c.restore();
  strokePath(c, neck, 7.2, INK);

  // Organic 3/4 adult male head: rounded cranium, brow bone, aquiline nose, cheekbone, curved jaw
  const head = splineClosed([
    [-68, -296], [-44, -342], [18, -348], [62, -318],
    [70, -280], [82, -252], [90, -234], [76, -222],
    [70, -198], [58, -170], [24, -152], [-22, -158], [-66, -194], [-74, -246],
  ]);
  c.save();
  c.fillStyle = skin;
  c.fill(head);
  c.clip(head);
  // Warm amber rim light along brow, bridge of nose & tip
  strokeLine(c, [[22, -340], [58, -312], [68, -278], [84, -236]], 7, rim);
  // Soft rounded cheekbone cel shadow
  c.fillStyle = skinMid;
  c.fill(splineClosed([[-76, -256], [-22, -258], [4, -218], [-18, -154], [-76, -190]]));
  // Forehead expression creases & cheekbone curve
  strokeLine(c, [[12, -304], [38, -302], [54, -298]], 2.8, skinDark);
  strokeLine(c, [[20, -222], [44, -218], [62, -212]], 3.2, skinDark);
  // Nostril curve & soft underside nose shadow
  strokeLine(c, [[58, -234], [68, -232], [74, -236]], 3.5, INK);
  c.restore();
  strokePath(c, head, 8.2, INK);

  // Sculpted organic ear with inner helix
  const ear = splineClosed([[-78, -280], [-58, -282], [-56, -238], [-74, -230], [-88, -254]]);
  c.fillStyle = skin;
  c.fill(ear);
  strokePath(c, ear, 6.2, INK);
  strokeLine(c, [[-76, -268], [-68, -256], [-72, -242]], 3.2, skinDark);

  // Fierce tapered natural eyebrows
  const browR = splineClosed([[16, -286], [42, -290], [66, -282], [62, -272], [38, -276], [16, -274]]);
  c.fillStyle = hair;
  c.fill(browR);
  const browL = splineClosed([[-18, -286], [-2, -288], [10, -282], [8, -272], [-18, -276]]);
  c.fill(browL);

  // Natural closed scarred eyelids (curved resolute arcs)
  strokeLine(c, [[20, -262], [42, -256], [62, -262]], 6.2, INK);
  strokeLine(c, [[26, -252], [42, -248], [58, -252]], 2.6, skinDark);
  strokeLine(c, [[-14, -263], [-2, -258], [8, -260]], 5.2, INK);
  // Subtle diagonal pale battle scar across right closed eye
  strokeLine(c, [[30, -286], [42, -256], [28, -230]], 4, '#e2bfa2');
  strokeLine(c, [[29, -284], [40, -256], [26, -230]], 2, '#7d4430');

  // Organic full beard wrapping jaw & chin with soft tapered clumps
  const beard = splineClosed([
    [-62, -244], [-48, -208], [6, -204], [58, -210], [72, -186],
    [58, -154], [24, -142], [-28, -152], [-66, -186],
  ]);
  c.save();
  c.fillStyle = hair;
  c.fill(beard);
  c.clip(beard);
  strokeLine(c, [[-38, -198], [-32, -172], [-26, -154]], 4, hairMid);
  strokeLine(c, [[-10, -198], [-4, -168], [-2, -146]], 4.5, hairMid);
  strokeLine(c, [[20, -198], [24, -168], [22, -146]], 4.5, hairMid);
  strokeLine(c, [[46, -196], [48, -170], [42, -154]], 4, hairMid);
  c.restore();
  strokePath(c, beard, 7.2, INK);

  // Full sculpted mustache & resolute lower lip shadow
  const stache = splineClosed([[8, -214], [38, -222], [68, -210], [70, -196], [42, -206], [10, -198]]);
  c.fillStyle = hair;
  c.fill(stache);
  strokePath(c, stache, 4.8, INK);
  strokeLine(c, [[24, -194], [42, -196], [58, -192]], 4.2, '#120d0c');
  strokeLine(c, [[30, -184], [48, -184]], 3.2, '#8b5a42');

  // Swept-back wavy dark hair (clean organic silhouette, no bald-spot blob!)
  const hairTop = splineClosed([
    [-80, -292], [-64, -338], [-12, -354], [42, -346], [70, -318],
    [58, -300], [26, -322], [-18, -322], [-58, -292],
  ]);
  c.save();
  c.fillStyle = hair;
  c.fill(hairTop);
  c.clip(hairTop);
  strokeLine(c, [[-56, -328], [6, -342], [54, -320]], 5, hairMid);
  strokeLine(c, [[-34, -314], [18, -328], [46, -312]], 3.5, rim);
  c.restore();
  strokePath(c, hairTop, 7.2, INK);

  // Distinct Nazirite braids framed cleanly beside neck & shoulders (never blocking the face!)
  drawBraid([[-86, -242], [-104, -148], [-112, -52], [-106, 44]], 14.5, [2]);
  drawBraid([[78, -236], [96, -150], [104, -56], [98, 36]], 12, [2]);

  c.restore();
}

/** Organic athletic adult Samson braced between twin pillars pushing outward with full strength! */
export function drawSamsonPush(c, T, x, y, s, { t = 0, strain = 0.5, rim = '#e8a848' } = {}) {
  const INK = '#1a1514';
  const skin = '#c88e64';
  const skinMid = '#a86f49';
  const slate = '#364452';
  const slateDark = '#212b35';
  const gold = '#c89632';
  const hair = '#2b201b';
  const shake = strain * Math.sin(t * 28) * 2.5;

  c.save();
  c.translate(x + shake, y);
  c.scale(s, s);

  // Soft ground contact shadow
  c.fillStyle = 'rgba(26,21,20,0.28)';
  c.beginPath();
  c.ellipse(0, 8, 178, 18, 0, 0, Math.PI * 2);
  c.fill();

  // Organic wide-braced muscular legs & leather sandals
  for (const m of [-1, 1]) {
    const leg = splineClosed([
      [m * 24, -214], [m * 82, -216], [m * 126, -162], [m * 144, -108],
      [m * 150, -24], [m * 102, -20], [m * 92, -96], [m * 68, -138], [m * 30, -168],
    ]);
    c.save();
    c.fillStyle = skin;
    c.fill(leg);
    c.clip(leg);
    c.fillStyle = skinMid;
    c.fill(splineClosed([[m * 20, -110], [m * 160, -110], [m * 160, -10], [m * 20, -10]]));
    strokeLine(c, [[m * 78, -204], [m * 122, -158], [m * 138, -106], [m * 144, -28]], 6, rim);
    // Knee contour
    strokeLine(c, [[m * 108, -118], [m * 128, -110]], 3.5, '#6b4027');
    c.restore();
    strokePath(c, leg, 7.8, INK);

    // Sandaled human foot with ankle strap & toes
    const foot = splineClosed([[m * 96, -24], [m * 152, -24], [m * 184, -4], [m * 176, 10], [m * 96, 8]]);
    c.fillStyle = '#4a3428';
    c.fill(foot);
    strokePath(c, foot, 7.2, INK);
    strokeLine(c, [[m * 116, -20], [m * 124, 4]], 4, '#6b4f3d');
    strokeLine(c, [[m * 138, -14], [m * 150, 4]], 4, '#6b4f3d');
  }

  // Organic muscular outstretched arms with rounded deltoids, flexed biceps & forearms
  for (const m of [-1, 1]) {
    const arm = splineClosed([
      [m * 74, -412], [m * 134, -420], [m * 204, -402], [m * 268, -376],
      [m * 268, -318], [m * 202, -328], [m * 132, -316], [m * 82, -320],
    ]);
    c.save();
    c.fillStyle = skin;
    c.fill(arm);
    c.clip(arm);
    c.fillStyle = skinMid;
    c.fillRect(m > 0 ? 74 : -278, -340, 206, 34);
    strokeLine(c, [[m * 86, -406], [m * 136, -412], [m * 202, -396], [m * 262, -370]], 6.5, rim);
    // Bicep separation
    strokeLine(c, [[m * 156, -400], [m * 158, -334]], 3.5, '#6b4027');
    c.restore();
    strokePath(c, arm, 8, INK);

    // Bronze-gold warrior bracer
    const bracer = splineClosed([[m * 202, -390], [m * 252, -378], [m * 252, -316], [m * 202, -322]]);
    c.fillStyle = gold;
    c.fill(bracer);
    strokeLine(c, [[m * 212, -384], [m * 244, -372]], 4.5, '#f2d37c');
    strokePath(c, bracer, 6.8, INK);

    // Splayed open palm pressing flat against stone
    const palm = splineClosed([[m * 252, -378], [m * 282, -404], [m * 298, -394], [m * 288, -316], [m * 252, -316]]);
    c.fillStyle = skin;
    c.fill(palm);
    strokePath(c, palm, 7.2, INK);
  }

  // Broad muscular V-taper torso & flowing slate warrior tunic
  const torso = splineClosed([
    [-108, -424], [-40, -438], [40, -438], [108, -424],
    [94, -326], [84, -256], [116, -182], [0, -166], [-116, -182], [-84, -256], [-94, -326],
  ]);
  c.save();
  c.fillStyle = skin;
  c.fill(torso);
  c.clip(torso);
  c.fillStyle = slate;
  c.fill(splineClosed([[-98, -438], [-16, -438], [98, -264], [124, -164], [-124, -164], [-90, -264]]));
  c.fillStyle = slateDark;
  c.fill(splineClosed([[-126, -220], [126, -220], [126, -164], [-126, -164]]));
  strokeLine(c, [[-98, -424], [0, -432], [98, -424]], 7, rim);
  c.restore();
  strokePath(c, torso, 8.5, INK);

  const belt = splineClosed([[-88, -264], [0, -256], [88, -264], [84, -234], [0, -228], [-84, -234]]);
  c.fillStyle = '#4a3428';
  c.fill(belt);
  strokePath(c, belt, 6.8, INK);

  // Curved human bearded head with fierce brows, closed eyes & flowing braids
  const head = splineClosed([[-40, -488], [0, -506], [40, -488], [46, -432], [24, -402], [0, -396], [-24, -402], [-46, -432]]);
  c.fillStyle = skin;
  c.fill(head);
  strokePath(c, head, 7.5, INK);

  const hairTop = splineClosed([[-48, -468], [-38, -508], [0, -514], [38, -508], [48, -468], [28, -488], [-28, -488]]);
  c.fillStyle = hair;
  c.fill(hairTop);
  strokePath(c, hairTop, 6.8, INK);

  const beard = splineClosed([[-42, -440], [0, -450], [42, -440], [34, -398], [0, -388], [-34, -398]]);
  c.fillStyle = hair;
  c.fill(beard);
  strokePath(c, beard, 6.8, INK);
  strokeLine(c, [[-28, -466], [-8, -462]], 5.2, INK);
  strokeLine(c, [[8, -462], [28, -466]], 5.2, INK);
  strokeLine(c, [[-22, -454], [-8, -454]], 3.8, INK);
  strokeLine(c, [[8, -454], [22, -454]], 3.8, INK);

  for (const m of [-1, 1]) {
    strokeLine(c, [[m * 42, -460], [m * 58, -382], [m * 54, -310]], 13.5, hair);
    strokeLine(c, [[m * 52, -338], [m * 60, -338]], 5, gold);
  }
  c.restore();
}
