/**
 * High-Detail Rough-Brush Lion & Angelic Presence (`/core/characters/rough-lion.js`)
 *   - Multi-pass directional mane & coat fur strokes, cheek tufts, shoulder muscle hatching
 *   - Expressive cat-slit glowing iris with catchlight, brow furrows, wet nose highlight, whisker pads & whiskers
 *   - Curved joint-sculpted limbs with clawed toes & tufted tail hairs
 *   - Layered multi-tier feathered angel wings (coverts + secondaries + primaries) with embroidered glowing robe
 */
import { tools, closed, bough, supple, noise } from '../runtime/rough-brush.js';
import { glow } from '../runtime/rough-sites.js';

const EDGE = '#120e12';

export const LION_PAL = {
  body: '#835429',
  bodyHi: '#b57b42',
  dark: '#3d2412',
  mane: '#2c190d',
  maneMid: '#633719',
  rim: '#ffb703',
  rimHot: '#fff2cf',
  eye: '#ffb703',
  eyeHot: '#fff6cc',
  fang: '#fff5d6',
  nose: '#1a1210',
};

/** Full-body high-detail rough-brush lion with muscle hatching, clawed paws, fur tufts, ears & articulating jaw. */
export function drawLion(c, x, y, s, {
  t = 0, facing = 1, jawOpen = 0.25, rest = 0, pace = 0, eyeGlow = 1, col = LION_PAL, nib = 1,
} = {}) {
  const T = tools(c, nib);
  const { fill, line, ink, inside } = T;
  const stride = (1 - rest) * Math.sin(pace * Math.PI * 2) * 34;
  const breath = Math.sin(t * 2.2) * 6;
  const headDrop = rest * 118;
  const bodyDrop = rest * 126;

  c.save();
  c.translate(x, y);
  c.scale(s * facing, s);

  // Ground contact shadow
  const sh = new Path2D();
  sh.ellipse(10, 4, 248, 28, 0, 0, Math.PI * 2);
  c.fillStyle = 'rgba(10, 10, 16, 0.56)';
  c.fill(sh);

  // Tufted flowing tail
  const tw = Math.sin(t * 3.1 + x * 0.01) * 34;
  const tail = bough(supple([
    [-220, -210 + bodyDrop, 16], [-318, -242 + bodyDrop * 0.6 + tw * 0.4, 12],
    [-368, -162 + bodyDrop * 0.4 + tw, 10], [-386, -134 + bodyDrop * 0.4 + tw, 24],
    [-396, -118 + bodyDrop * 0.4 + tw, 10],
  ]));
  line(tail, 10, EDGE);
  fill(tail, col.dark);
  ink([[-368, -162 + bodyDrop * 0.4 + tw], [-388, -130 + bodyDrop * 0.4 + tw]], 10, col.rim, { dry: 0.35 });
  ink([[-382, -142 + bodyDrop * 0.4 + tw], [-404, -124 + bodyDrop * 0.4 + tw]], 6, col.mane, { dry: 0.35 });

  // Sculpted curved limb + individual clawed toes
  const drawLeg = (ox, shift, fillCol, isFront) => {
    if (rest > 0.5) {
      const p = closed(supple([[ox - 40, -100 + bodyDrop], [ox + 80, -64 + bodyDrop], [ox + (isFront ? 160 : 98), -12], [ox - 44, -6]]));
      line(p, 11, EDGE);
      fill(p, fillCol);
      inside(p, () => {
        ink([[ox + 10, -76 + bodyDrop], [ox + 95, -24]], 7, isFront ? col.rim : col.body, { dry: 0.45 });
        for (let toe = 0; toe < 3; toe++) {
          const tx = ox + (isFront ? 124 : 68) + toe * 13;
          ink([[tx, -28], [tx + 8, -8]], 4, EDGE, { dry: 0 });
        }
      });
      return;
    }
    const hipY = -205 + bodyDrop;
    const kneeX = ox + (isFront ? -8 : 26) + shift * 0.45;
    const kneeY = -112 + bodyDrop * 0.5;
    const pawX = ox + shift;
    const leg = closed(supple([
      [ox - 44, hipY], [ox + 46, hipY], [kneeX + 36, kneeY], [pawX + 36, -24], [pawX + 70, -4],
      [pawX - 20, -4], [pawX - 26, -28], [kneeX - 32, kneeY],
    ]));
    line(leg, 11, EDGE);
    fill(leg, fillCol);
    inside(leg, () => {
      if (isFront) {
        ink([[ox + 26, hipY + 12], [kneeX + 26, kneeY], [pawX + 28, -24]], 11, col.rim, { dry: 0.3 });
        ink([[ox - 16, hipY + 26], [kneeX - 10, kneeY - 12]], 6, col.dark, { dry: 0.45 });
      }
      for (let toe = 0; toe < 3; toe++) {
        ink([[pawX + 22 + toe * 14, -22], [pawX + 28 + toe * 14, -4]], 4, EDGE, { dry: 0 });
      }
    });
  };

  drawLeg(-158, -stride, col.dark, false);
  drawLeg(112, stride, col.dark, false);

  // Muscular torso with ribcage contour hatching & amber spine rim
  const torso = closed(supple([
    [-236, -226 + bodyDrop], [-112, -300 + bodyDrop + breath], [68, -314 + bodyDrop + breath],
    [190, -280 + bodyDrop], [204, -148 + bodyDrop], [45, -124 + bodyDrop],
    [-128, -138 + bodyDrop], [-232, -168 + bodyDrop],
  ]));
  line(torso, 13, EDGE);
  fill(torso, col.body);
  inside(torso, () => {
    T.stain(-280, -340, 520, 360, 0.88);
    ink([[-218, -222 + bodyDrop], [-80, -288 + bodyDrop + breath], [122, -302 + bodyDrop + breath]], 19, col.rim, { dry: 0.22 });
    // Rib & flank fur hatching
    for (let i = 0; i < 9; i++) {
      const rx = -150 + i * 32;
      ink([[rx, -255 + bodyDrop], [rx - 14, -180 + bodyDrop]], 3.6, 'rgba(38,20,10,0.45)', { dry: 0.55, k: i });
    }
    fill(closed([[-240, -170 + bodyDrop], [204, -155 + bodyDrop], [204, -80 + bodyDrop], [-240, -80 + bodyDrop]]), '#26150a88');
  });

  drawLeg(-118, stride, col.body, true);
  drawLeg(146, -stride, col.body, true);

  // Multi-layered jagged mane with rich directional fur strokes
  const mx = 178;
  const my = -270 + bodyDrop + headDrop * 0.65;
  const manePts = [];
  for (let i = 0; i < 22; i++) {
    const a = (i / 22) * Math.PI * 2;
    const radX = 136 + (i % 2 ? 34 : -10) + 14 * noise(i, 4);
    const radY = 156 + (i % 2 ? 30 : -8) + 14 * noise(i, 9);
    manePts.push([mx + Math.cos(a) * radX, my + Math.sin(a) * radY]);
  }
  const mane = closed(supple(manePts));
  line(mane, 13, EDGE);
  fill(mane, col.mane);
  inside(mane, () => {
    T.stain(mx - 180, my - 190, 360, 380, 0.92);
    for (let i = 0; i < 16; i++) {
      const a = -2.2 + i * 0.28;
      ink([[mx + Math.cos(a) * 48, my + Math.sin(a) * 48], [mx + Math.cos(a) * 130, my + Math.sin(a) * 148]], i % 3 === 0 ? 11 : 7, i % 3 === 0 ? col.rim : col.maneMid, { dry: 0.36, k: i });
    }
  });

  // Sculpted head with ear, brow ridge, whisker dots & articulating jaw
  c.save();
  c.translate(256, -278 + bodyDrop + headDrop);
  c.rotate(rest * 0.16);

  const ear = closed(supple([[-42, -52], [-58, -108], [-12, -94], [-2, -56]]));
  line(ear, 9, EDGE);
  fill(ear, col.dark);
  ink([[-46, -94], [-18, -86]], 6, col.rim, { dry: 0.3 });

  const upper = closed(supple([
    [-60, -56], [8, -78], [76, -42], [116, -12], [98, 18], [16, 16], [-50, 22],
  ]));
  line(upper, 11, EDGE);
  fill(upper, col.body);
  inside(upper, () => {
    ink([[-46, -50], [18, -68], [100, -16]], 11, col.rim, { dry: 0.25 });
    ink([[48, -8], [76, 4]], 4, EDGE, { dry: 0.4 });
  });
  fill(closed([[84, -18], [116, -10], [100, 10], [78, 4]]), col.nose);
  ink([[90, -14], [108, -8]], 3.5, '#6e5c54', { dry: 0.2 });

  // Articulating lower jaw
  c.save();
  c.translate(-8, 16);
  c.rotate(jawOpen * 0.42);
  if (jawOpen > 0.08) {
    fill(closed([[0, -2], [88, 2], [70, 26], [0, 16]]), '#2b0d0e');
    fill(closed([[68, 0], [76, -18], [84, 0]]), col.fang);
    fill(closed([[56, -14], [64, 6], [72, -14]]), col.fang);
  }
  const jaw = closed(supple([[-36, -2], [90, 4], [76, 36], [-24, 34]]));
  line(jaw, 10, EDGE);
  fill(jaw, col.dark);
  ink([[8, 28], [74, 28]], 7, col.rim, { dry: 0.35 });
  c.restore();

  // Whiskers
  for (let i = 0; i < 3; i++) {
    ink([[74, 4 + i * 5], [142, 10 + i * 11]], 2.2, col.rimHot, { dry: 0.4, k: i });
  }

  // Expressive cat-slit glowing eye
  if (eyeGlow > 0.05) {
    const lid = rest > 0.65 ? 0.25 : 1;
    const eye = closed([[8, -28], [26, -39 * lid], [48, -32 * lid], [30, -19 * lid]]);
    c.save();
    c.shadowColor = col.eye;
    c.shadowBlur = 22 * eyeGlow * (1 - rest * 0.5);
    fill(eye, col.eye);
    c.restore();
    fill(eye, col.eyeHot);
    if (lid > 0.5) ink([[28, -36], [28, -22]], 4.5, EDGE, { dry: 0 });
    ink([[6, -30], [50, -36 * lid]], 6.5, EDGE, { dry: 0 });
  }
  c.restore();
  c.restore();
}

/** Bird's-eye overhead prowling lion silhouette with multi-layered fur & spine rim. */
export function drawLionOverhead(c, x, y, s, angle, { t = 0, col = LION_PAL } = {}) {
  const T = tools(c, 0.9);
  const sw = Math.sin(t * 4.2 + x * 0.02) * 16;
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.scale(s, s);

  const tail = bough(supple([[-120, 0, 9], [-185, sw, 7], [-232, -sw * 0.6, 14]]));
  T.fill(tail, EDGE);
  const body = closed(supple([[-128, -24], [-42, -50], [60, -48], [122, -28], [142, 0], [122, 28], [60, 48], [-42, 50], [-128, 24]]));
  T.line(body, 9, EDGE);
  T.fill(body, col.dark);
  T.ink([[-110, -18], [0, -38], [105, -22]], 9, col.rim, { dry: 0.4 });
  const mane = closed(supple([[18, -72], [88, -80], [138, -36], [160, 0], [138, 36], [88, 80], [18, 72], [38, 0]]));
  T.line(mane, 10, EDGE);
  T.fill(mane, col.mane);
  for (let i = -2; i <= 2; i++) {
    T.ink([[38, i * 24], [124, i * 28]], 6, i % 2 ? col.maneMid : col.rim, { dry: 0.4, k: i + 3 });
  }
  c.restore();
}

/**
 * Ultra-detailed off-center 3/4 roaring lion close-up anchored with heavy neck & shoulders off-edge.
 * Layered fur mane, brow creases, cat-slit glowing iris with catchlight, nasal bridge, whisker pads & whiskers!
 */
export function drawLionClose(c, x, y, s, { t = 0, facing = -1, jawOpen = 0.6, shutGlow = 0, col = LION_PAL } = {}) {
  const T = tools(c, 0.9);
  const { fill, line, ink, inside } = T;
  c.save();
  c.translate(x, y);
  c.scale(s * facing, s);

  // Heavy neck & shoulder mass anchoring off-edge
  const neck = closed(supple([[-490, 560], [-468, 56], [-224, -186], [-38, -142], [-80, 240], [-140, 560]]));
  line(neck, 15, EDGE);
  fill(neck, col.mane);
  inside(neck, () => {
    T.stain(-500, -200, 480, 780, 0.94);
    for (let i = 0; i < 10; i++) {
      ink([[-420 + i * 28, -40 + i * 32], [-220 + i * 18, 120 + i * 38]], 12, i % 2 ? col.maneMid : col.dark, { dry: 0.42, k: i });
    }
  });

  // Towering multi-layered mane with alternating warm amber, dark sienna & russet tufts
  const manePts = [];
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * Math.PI * 2;
    const r = 252 + (i % 2 ? 52 : -18) + 22 * noise(i, 6);
    manePts.push([-68 + Math.cos(a) * r, -8 + Math.sin(a) * r * 1.18]);
  }
  const mane = closed(supple(manePts));
  line(mane, 14, EDGE);
  fill(mane, col.mane);
  inside(mane, () => {
    T.stain(-380, -340, 760, 680, 0.94);
    for (let i = 0; i < 22; i++) {
      const a = -2.6 + i * 0.24;
      ink(
        [[-68 + Math.cos(a) * 66, -8 + Math.sin(a) * 66], [-68 + Math.cos(a) * 248, -8 + Math.sin(a) * 270]],
        i % 3 === 0 ? 15 : 9,
        i % 3 === 0 ? col.rim : i % 2 ? col.maneMid : '#1c0f08',
        { dry: 0.34, k: i }
      );
    }
  });

  // Sculpted rounded ear with inner dark tuft & amber rim
  const ear = closed(supple([[-92, -120], [-122, -230], [-34, -196], [-16, -116]]));
  line(ear, 11, EDGE);
  fill(ear, col.dark);
  inside(ear, () => {
    ink([[-92, -206], [-48, -172]], 10, '#180c08', { dry: 0.3 });
  });
  ink([[-104, -208], [-44, -184]], 10, col.rim, { dry: 0.28 });

  // Upper muzzle with sculpted nasal bridge, brow furrows, cheek ruff & whisker dots
  const upper = closed(supple([[-92, -112], [36, -142], [166, -76], [220, -12], [186, 40], [28, 30], [-76, 44]]));
  line(upper, 13, EDGE);
  fill(upper, col.body);
  inside(upper, () => {
    T.stain(-100, -150, 340, 220, 0.78);
    // Warm sunlit ridge highlight along bridge of nose
    ink([[-70, -100], [50, -128], [198, -22]], 16, col.rim, { dry: 0.22 });
    // Sculpted brow furrows & snarl creases
    ink([[12, -98], [62, -76], [116, -54]], 6, EDGE, { dry: 0.3 });
    ink([[48, -58], [104, -36], [148, -18]], 5, 'rgba(30,16,10,0.65)', { dry: 0.35 });
    // Cheek fur strokes
    for (let i = 0; i < 6; i++) {
      ink([[-62 + i * 16, -16 + i * 8], [-22 + i * 16, 18 + i * 6]], 4.5, col.dark, { dry: 0.45, k: i });
    }
    // Whisker pads
    for (const [wx, wy] of [[128, 4], [148, 8], [162, 16], [136, 18], [156, 22]]) {
      const dot = new Path2D();
      dot.arc(wx, wy, 4.2, 0, Math.PI * 2);
      fill(dot, EDGE);
    }
  });
  // Wet dark nose with subtle specular highlight
  fill(closed([[166, -26], [220, -10], [192, 24], [154, 14]]), col.nose);
  ink([[176, -18], [204, -10]], 5, '#7c6b62', { dry: 0.2 });

  // Articulating lower jaw with sculpted fangs & gumline
  c.save();
  c.translate(-14, 34);
  c.rotate(jawOpen * 0.44);
  if (jawOpen > 0.08) {
    fill(closed([[0, -4], [176, 4], [138, 52], [0, 34]]), '#24080a');
    fill(closed([[18, 22], [132, 34], [116, 48], [20, 36]]), '#7a2528'); // tongue/gum warmth
    for (const [fx, fy, dir] of [[140, 0, -1], [100, 0, -1], [120, -24, 1], [82, -22, 1]]) {
      const f = closed([[fx - 13, fy], [fx, fy + dir * 48], [fx + 13, fy]]);
      line(f, 4, EDGE);
      fill(f, col.fang);
    }
  }
  const jaw = closed(supple([[-64, -6], [176, 8], [148, 70], [-44, 64]]));
  line(jaw, 12, EDGE);
  fill(jaw, col.dark);
  inside(jaw, () => {
    for (let i = 0; i < 6; i++) {
      ink([[-12 + i * 24, 38], [6 + i * 24, 62]], 4.5, col.mane, { dry: 0.45, k: i });
    }
  });
  ink([[10, 56], [146, 54]], 10, col.rim, { dry: 0.3 });
  c.restore();

  // Flowing dry-brush whiskers
  for (let i = 0; i < 4; i++) {
    ink([[132, 8 + i * 6], [268, 2 + i * 22]], 3.0, col.rimHot, { dry: 0.4, k: i });
  }

  if (shutGlow > 0.02) {
    glow(c, 124, 42, 195 * shutGlow, '#48cae4', 0.55 * shutGlow);
    glow(c, 124, 42, 118 * shutGlow, '#fff6cc', 0.78 * shutGlow);
    ink([[48, 38], [124, 34 + Math.sin(t * 5) * 4], [200, 40]], 10 * shutGlow, '#fffdf7', { dry: 0.2 });
  }

  // Piercing glowing cat-slit iris with catchlight
  const ex = 48;
  const ey = -54;
  const eye = closed([[ex - 38, ey], [ex, ey - 24], [ex + 46, ey - 8], [ex + 8, ey + 20]]);
  c.save();
  c.shadowColor = col.eye;
  c.shadowBlur = 32;
  fill(eye, col.eye);
  c.restore();
  fill(eye, col.eyeHot);
  ink([[ex + 4, ey - 20], [ex + 4, ey + 16]], 7.5, EDGE, { dry: 0 });
  const catchL = new Path2D();
  catchL.arc(ex - 8, ey - 8, 5, 0, Math.PI * 2);
  fill(catchL, '#ffffff');
  ink([[ex - 42, ey - 4], [ex + 50, ey - 14]], 10, EDGE, { dry: 0 });
  c.restore();
}

/**
 * Extreme macro Dutch-tilt snout & jaws sealing shut with golden-turquoise light,
 * featuring detailed muzzle creases, gumline, sculpted fangs, whisker dots & flowing whiskers!
 */
export function drawJawMacro(c, x, y, s, { t = 0, jawOpen = 0.0, shutGlow = 1, col = LION_PAL } = {}) {
  const T = tools(c, 1.0);
  c.save();
  c.translate(x, y);
  c.rotate(-0.22);
  c.scale(s, s);

  const upper = closed(supple([[-430, -250], [268, -250], [330, -40], [268, 30], [-220, 14], [-430, 62]]));
  T.line(upper, 18, EDGE);
  T.fill(upper, col.body);
  T.inside(upper, () => {
    T.stain(-440, -260, 800, 350, 0.9);
    T.ink([[-360, -148], [268, -32]], 22, col.rim, { dry: 0.22 });
    // Deep fur & snarl creases across snout
    for (let i = 0; i < 8; i++) {
      T.ink([[-340 + i * 68, -210 + i * 16], [-290 + i * 68, -110 + i * 12]], 6, 'rgba(36,18,10,0.48)', { dry: 0.45, k: i });
    }
    // Whisker pads
    for (const [wx, wy] of [[60, -44], [120, -34], [174, -22], [88, -12], [148, -6]]) {
      const dot = new Path2D();
      dot.arc(wx, wy, 9, 0, Math.PI * 2);
      T.fill(dot, EDGE);
    }
  });
  // Textured dark nose pad with highlight
  T.fill(closed([[224, -72], [330, -40], [286, 20], [202, 0]]), col.nose);
  T.ink([[242, -52], [296, -34]], 8, '#7a685e', { dry: 0.25 });

  // Articulating lower jaw sealing against sculpted fangs
  c.save();
  c.translate(-220, 22);
  c.rotate(jawOpen * 0.42);
  if (jawOpen > 0.05) {
    T.fill(closed([[0, -4], [486, 4], [426, 114], [0, 82]]), '#24080a');
    T.fill(closed([[60, 56], [400, 74], [360, 108], [60, 80]]), '#7a2528');
    for (const [fx, fy, dir] of [[388, 0, -1], [284, 0, -1], [336, -32, 1], [224, -30, 1]]) {
      const f = closed([[fx - 28, fy], [fx, fy + dir * 98], [fx + 28, fy]]);
      T.line(f, 8, EDGE);
      T.fill(f, col.fang);
    }
  }
  const jaw = closed(supple([[-184, -8], [488, 10], [428, 154], [-120, 174]]));
  T.line(jaw, 18, EDGE);
  T.fill(jaw, col.dark);
  T.inside(jaw, () => {
    T.stain(-200, -10, 700, 200, 0.92);
    for (let i = 0; i < 8; i++) {
      T.ink([[-80 + i * 56, 72], [-44 + i * 56, 152]], 7, col.mane, { dry: 0.42, k: i });
    }
  });
  T.ink([[-80, 134], [416, 122]], 16, col.rim, { dry: 0.28 });
  c.restore();

  // Sweeping macro whiskers
  for (let i = 0; i < 3; i++) {
    T.ink([[110, -28 + i * 16], [410, -46 + i * 54]], 5, col.rimHot, { dry: 0.35, k: i });
  }

  // Radiant golden-turquoise seal locking jaws shut
  if (shutGlow > 0.04) {
    glow(c, 40, 26, 360 * shutGlow, '#48cae4', 0.55 * shutGlow);
    glow(c, 40, 26, 220 * shutGlow, '#ffb703', 0.65 * shutGlow);
    glow(c, 40, 26, 120 * shutGlow, '#fffdf7', 0.85 * shutGlow);
    T.ink([[-320, 24], [40, 18 + Math.sin(t * 7) * 5], [320, 30]], 16 * shutGlow, '#fffdf7', { dry: 0.15 });
    T.ink([[-240, 36], [60, 26], [280, 42]], 10 * shutGlow, '#48cae4', { dry: 0.25 });
  }
  c.restore();
}

/**
 * High-detail symbolic angel presence: multi-tiered feathered wings (coverts + secondaries + primaries),
 * embroidered golden robe folds, and radiant hooded veil halo.
 */
export function drawAngelPresence(c, T, x, y, s, { t = 0, alpha = 1 } = {}) {
  if (alpha <= 0.02) return;
  const sway = Math.sin(t * 1.9) * 16;
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  c.globalAlpha = alpha;

  glow(c, 0, -280, 520, '#ffb703', 0.42);
  glow(c, 0, -280, 300, '#fff7dc', 0.65);

  // Multi-tiered feathered wings with crisp ink barbs & golden leading edge
  for (const m of [-1, 1]) {
    const wing = closed(supple([
      [m * 28, -310], [m * 238, -520 + sway], [m * 472, -458 + sway * 1.35],
      [m * 396, -356 + sway * 1.1], [m * 324, -264 + sway * 0.8], [m * 198, -162], [m * 44, -184],
    ]));
    T.line(wing, 9, '#1d3557');
    T.fill(wing, '#eaf7fc');
    T.inside(wing, () => {
      T.stain(m < 0 ? -490 : 0, -540, 490, 400, 0.35);
      // Primary & secondary feather layers
      for (let i = 0; i < 9; i++) {
        const u = i / 8;
        T.ink(
          [[m * (46 + u * 88), -288 + u * 74], [m * (226 + u * 196), -468 + u * 168 + sway * (1.2 - u * 0.4)]],
          11 - u * 4,
          i % 2 ? '#48cae4' : '#ffb703',
          { dry: 0.32, k: i + m + 4 }
        );
        // Subtle dark feather-shaft rachis line
        T.ink(
          [[m * (58 + u * 84), -292 + u * 72], [m * (210 + u * 176), -448 + u * 158 + sway * (1.15 - u * 0.4)]],
          2.6,
          'rgba(29,53,87,0.45)',
          { dry: 0.4, k: i + 19 }
        );
      }
      // Inner covert feather scallops
      for (let i = 0; i < 5; i++) {
        const u = i / 4;
        T.ink([[m * (60 + u * 120), -340 + u * 26], [m * (96 + u * 120), -314 + u * 30]], 6, '#d9eff7', { dry: 0.3 });
      }
    });
    T.ink([[m * 36, -306], [m * 238, -512 + sway], [m * 462, -452 + sway * 1.3]], 14, '#ffb703', { dry: 0.22 });
  }

  // Draped flowing luminous robe with vertical ink folds & golden embroidered trim
  const robe = closed(supple([[-56, -328], [-128, -40], [-148, 54], [0, 76], [148, 54], [128, -40], [56, -328]]));
  T.line(robe, 9, '#1d3557');
  T.fill(robe, '#fff7dc');
  T.inside(robe, () => {
    for (let i = -3; i <= 3; i++) {
      T.ink([[i * 15, -304], [i * 38, 52]], i === 0 ? 11 : 6, i === 0 ? '#ffb703' : '#b7d4e2', { dry: 0.3, k: i + 6 });
    }
    T.ink([[-132, 34], [0, 56], [132, 34]], 8, '#ffb703', { dry: 0.28 });
  });

  // Flowing layered sleeve cuffs
  for (const m of [-1, 1]) {
    const sl = closed(supple([[m * 48, -296], [m * 116, -244], [m * 102, -172], [m * 42, -214]]));
    T.line(sl, 7, '#1d3557');
    T.fill(sl, '#f4fbff');
    T.ink([[m * 108, -240], [m * 98, -178]], 6, '#ffb703', { dry: 0.25 });
  }

  // Hooded luminous veil silhouette with layered drapery edge
  const veil = closed(supple([[-54, -322], [-70, -398], [0, -456], [70, -398], [54, -322], [0, -304]]));
  T.line(veil, 8, '#1d3557');
  T.fill(veil, '#fffdf7');
  glow(c, 0, -378, 125, '#fffdf7', 0.85);
  T.ink([[-50, -390], [0, -448], [50, -390]], 11, '#ffb703', { dry: 0.2 });
  T.ink([[-34, -356], [0, -424], [34, -356]], 4, '#48cae4', { dry: 0.35 });

  c.restore();
}
