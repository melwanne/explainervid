/** Scene 6 — "Blinding fire ringed the whole valley at once."  TOP-DOWN AERIAL: a ring of torch-bearers lights up around the camp. */
import { shot, bg, prog, flash, drawActor, pose, LOOKS, holdTorch, drawTent, drawCampfire, flame, glow, burstRays, vignette, embers, seg, lerp, easeOut, smooth, clamp } from './gd-kit.js';

export function draw(c, { t: now, length, W, H }) {
  const { t, u } = prog(now, length);
  const N = 24, CX = 540, CY = 1000, RX = 460, RY = 540;
  const lit = seg(u, 0.12, 0.6);
  shot(c, { t, W, H }, () => {
    bg(c, (w, h) => {
      const g = c.createRadialGradient(540 + 360, 1000 + 420, 80, 540 + 360, 1000 + 420, 1500);
      g.addColorStop(0, '#2a2330'); g.addColorStop(1, '#0a0810'); c.fillStyle = g; c.fillRect(0, 0, w, h);
    });
    // concentric surrounding hill slopes so the valley reads unmistakably from above
    c.save();
    for (const [dr, col] of [[280, '#14131c'], [195, '#1d1822']]) {
      c.beginPath(); c.ellipse(CX, CY, RX + dr, RY + dr, 0, 0, 6.3);
      c.fillStyle = col; c.fill(); c.lineWidth = 5; c.strokeStyle = 'rgba(255,155,70,0.16)'; c.stroke();
    }
    // valley floor ellipse
    c.beginPath(); c.ellipse(CX, CY, RX + 140, RY + 140, 0, 0, 6.3); const fg = c.createRadialGradient(CX, CY, 50, CX, CY, RY + 160); fg.addColorStop(0, '#3a2c28'); fg.addColorStop(1, '#171114'); c.fillStyle = fg; c.fill(); c.lineWidth = 9; c.strokeStyle = '#0b080c'; c.stroke(); c.restore();
    // the ring of fire path (glowing ground line)
    c.save(); c.globalCompositeOperation = 'lighter'; c.lineWidth = 36; c.strokeStyle = `rgba(255,140,40,${0.28 * lit})`; c.beginPath(); c.ellipse(CX, CY, RX, RY, 0, -1.57, -1.57 + 6.283 * lit); c.stroke(); c.restore();
    // enemy camp in the middle (tents + fires + tiny panicked soldiers)
    const camp = [[-160, -190, 0.6], [150, -230, 0.6], [-250, 20, 0.7], [230, -10, 0.7], [-60, -50, 0.62], [60, 150, 0.8], [-200, 200, 0.8], [190, 210, 0.78]];
    camp.sort((a, b) => a[1] - b[1]).forEach(([dx, dy, sc], i) => {
      drawTent(c, CX + dx, CY + dy + 60, sc * 0.78, { glowOn: 0.25 + 0.6 * lit, t });
    });
    drawCampfire(c, CX, CY + 60, 0.8, t, 3);
    for (let i = 0; i < 7; i++) {
      const a = i * 0.9 + 0.5, x = CX + Math.cos(a) * 130 * (0.5 + (i % 3) * 0.35), y = CY + 110 + Math.sin(a) * 100;
      drawActor(c, x, y, 0.34, pose({ handR: [70, -600 * lit - 240 * (1 - lit)], handL: [-70, -600 * lit - 240 * (1 - lit)], mouth: lit > 0.35 ? 'shout' : 'closed', brow: -1, eyes: 1.2, bob: Math.sin(t * 8 + i) * 4 * lit }), LOOKS.enemy, { t, light: { dir: -1, amt: 0.7 }, o: 10 });
    }
    // the 300: torch-bearers popping alight clockwise
    const men = [];
    for (let i = 0; i < N; i++) { const a = -Math.PI / 2 + (i / N) * Math.PI * 2; men.push({ i, a, x: CX + Math.cos(a) * RX, y: CY + Math.sin(a) * RY }); }
    men.sort((m, n) => m.y - n.y).forEach(({ i, x, y, a }) => {
      const on = clamp((lit * N * 1.0 - i) / 1.5);
      const sc = lerp(0.34, 0.46, (y - (CY - RY)) / (2 * RY));
      const ph = (i / N);
      const inward = Math.cos(a) < 0 ? 1 : -1;
      const P = pose({ handR: [100 * inward * -1, -440 - 210 * easeOut(on)], handL: [-100, -240], mouth: on > 0.5 ? 'shout' : 'closed', brow: 0.8, yaw: Math.cos(a) * -0.4 });
      drawActor(c, x, y, sc, P, LOOKS.warrior, { t: t + i, light: { dir: -inward, amt: 0.8 }, holdR: on > 0.02 ? holdTorch({ t: t + i, s: 1.1, lit: easeOut(on), seed: i }) : holdTorch({ t, s: 1.1, lit: 0 }), o: 10 });
      if (on > 0 && on < 0.5) burstRays(c, x, y - 300 * sc, 20, 230 * sc * 2, 10, i, '#fff1b8', 1 - on * 2, { seed: i });
    });
    glow(c, CX, CY, 900 * lit, '255,150,50', 0.3);
    embers(c, 1080, 1920, t, { n: 34 });
    vignette(c, 1080, 1920, 0.45);
    flash(c, lit > 0.97 ? 0 : 0);
  }, { zoom: lerp(0.9, 1.0, smooth(u)), x: 540, y: 1010, tilt: lerp(-0.04, 0.02, u) });
}
