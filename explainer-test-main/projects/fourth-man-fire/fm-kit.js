/**
 * Fourth Man in the Fire — shared kit over toon-actors.js & toon-world.js (Canvas 2D, $0).
 */
export * from '../../core/runtime/toon-actors.js';
export * from '../../core/runtime/toon-world.js';
import { INK, clamp, seg } from '../../core/runtime/toon-actors.js';
import { camera, glow, flame } from '../../core/runtime/toon-world.js';

export const FM_LOOKS = {
  shadrach: {
    skin: '#c4895c', skinDark: '#8c5736', robe: '#2b4768', robeDark: '#1b2d45', sash: '#c98a3b', cloak: '#1f324d',
    hair: '#221712', beard: '#221712', headcloth: '#e9dcc0', cord: '#6a4424', sleeve: '#2b4768', sandal: '#4a2e1c',
    beardLen: 0.65, cloakOn: true, helmet: null,
  },
  meshach: {
    skin: '#ba7e50', skinDark: '#834e2c', robe: '#475c42', robeDark: '#2e3e2a', sash: '#b55632', cloak: '#32422e',
    hair: '#1c1310', beard: '#1c1310', headcloth: '#dfd0ad', cord: '#4e2f1e', sleeve: '#475c42', sandal: '#462b19',
    beardLen: 0.55, cloakOn: false, helmet: null,
  },
  abednego: {
    skin: '#c99062', skinDark: '#915c3a', robe: '#7c4334', robeDark: '#522a20', sash: '#d4a34a', cloak: '#5a2d22',
    hair: '#2a1a13', beard: '#2a1a13', headcloth: '#ebdcb8', cord: '#5a3622', sleeve: '#7c4334', sandal: '#4a2d1b',
    beardLen: 0.45, cloakOn: false, helmet: null,
  },
  king: {
    skin: '#b87a4e', skinDark: '#824d2c', robe: '#4f1e4c', robeDark: '#301130', sash: '#e2a93b', cloak: '#3c1438',
    hair: '#18100f', beard: '#18100f', headcloth: '#3a1438', cord: '#e2a93b', sleeve: '#4f1e4c', sandal: '#2f1c14',
    beardLen: 1.0, cloakOn: true, helmet: { col: '#e2b246', crest: '#b82c24' },
  },
  fourthMan: {
    skin: '#fff0c8', skinDark: '#f2c777', robe: '#fffaf0', robeDark: '#ffd782', sash: '#ffb703', cloak: '#ffe8a8',
    hair: '#f2be54', beard: '#f2be54', headcloth: '#fffdf7', cord: '#ffb703', sleeve: '#fffaf0', sandal: '#d49a3a',
    beardLen: 0.85, cloakOn: true, helmet: null,
  },
};

export const q = t => Math.floor(t * 24 + 0.001) / 24;
export function prog(now, length) { const t = q(now); return { t, u: clamp(t / Math.max(length, 0.1)) }; }

export function shot(c, { t, W, H }, fn, cam = {}) {
  const k = W < H ? W / 1080 : H / 1920;
  c.save(); c.fillStyle = INK; c.fillRect(0, 0, W, H);
  c.translate((W - 1080 * k) / 2, (H - 1920 * k) / 2); c.scale(k, k);
  camera(c, { t, W: 1080, H: 1920 }, fn, cam);
  c.restore();
}

export function bg(c, fn) { c.save(); c.translate(-360, -420); fn(1800, 2760); c.restore(); }

/** Draw a blazing Babylonian brick furnace arch centered at (cx, baseY). */
export function drawFurnace(c, cx, baseY, s, t, { heat = 1 } = {}) {
  c.save(); c.translate(cx, baseY); c.scale(s, s);
  const w = 440, h = 540;
  // inner roaring glow
  glow(c, 0, -240, 560 * heat, '255,130,30', 0.65 * heat);
  // outer stone body
  c.beginPath(); c.rect(-w, -h - 140, w * 2, h + 160);
  c.fillStyle = '#261d1c'; c.fill(); c.lineWidth = 9; c.strokeStyle = INK; c.stroke();
  // brick courses
  c.strokeStyle = 'rgba(0,0,0,0.45)'; c.lineWidth = 4;
  for (let y = -h - 80; y < 20; y += 54) {
    c.beginPath(); c.moveTo(-w, y); c.lineTo(w, y); c.stroke();
    const off = (Math.abs(y) % 108) ? 0 : 48;
    for (let x = -w + off; x < w; x += 96) { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 54); c.stroke(); }
  }
  // glowing arch mouth
  c.beginPath(); c.moveTo(-250, 10); c.lineTo(-250, -220); c.arc(0, -220, 250, Math.PI, 0); c.lineTo(250, 10); c.closePath();
  const fg = c.createRadialGradient(0, -140, 40, 0, -220, 340);
  fg.addColorStop(0, '#fff7cc'); fg.addColorStop(0.35, '#ffc23a'); fg.addColorStop(0.7, '#e85d1a'); fg.addColorStop(1, '#5e140a');
  c.fillStyle = fg; c.fill(); c.lineWidth = 10; c.strokeStyle = INK; c.stroke();
  // warm amber arch stones
  c.strokeStyle = '#ff9a3c'; c.lineWidth = 7;
  c.beginPath(); c.arc(0, -220, 260, Math.PI * 1.05, Math.PI * 1.95); c.stroke();
  // licking flames along floor
  for (let i = -2; i <= 2; i++) flame(c, i * 95, 10, 0.72 * heat, t + i * 0.4, i + 5, { glowR: 1.5 });
  c.restore();
}

export const flash = (c, a, col = '255,244,214') => { if (a <= 0.01) return; c.fillStyle = `rgba(${col},${clamp(a)})`; c.fillRect(-400, -400, 1900, 2800); };
export { seg, clamp };
