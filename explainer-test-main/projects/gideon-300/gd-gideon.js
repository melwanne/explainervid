/** Scene 4 — "On the dark ridge, Gideon looked vastly outnumbered."
 *  Profile-ish wide with rocky cliff strata, grass tufts, and a glowing sea of tents/campfires across the valley below. */
import { shot, bg, prog, drawActor, pose, lerpPose, LOOKS, holdTorch, drawTent, sky, ridge, vignette, glow, embers, seg, lerp, smooth } from './gd-kit.js';

export function draw(c, { t: now, length, W, H }) {
  const { t, u } = prog(now, length);
  shot(c, { t, W, H }, () => {
    bg(c, (w, h) => {
      sky(c, w, h, { top: '#070b18', mid: '#18243e', bot: '#3a2430', horizon: 0.42, moon: { x: 1150, y: 430, r: 100 }, t, seed: 3 });
    });
    // distant valley ridge + glowing tent rows so the enemy army reads clearly (not just dots!)
    ridge(c, 1080, 990, 42, '#101422', { seed: 8, rim: '#2f4875' });
    for (let i = 0; i < 6; i++) {
      drawTent(c, 520 + i * 98, 1080 + (i % 2) * 28, 0.24, { glowOn: 0.7, t, col: '#4a3530', door: true });
    }
    for (let i = 0; i < 200; i++) {
      const r = (i * 0.61803) % 1, r2 = (i * 0.41421) % 1;
      const x = 400 + r * 780, y = 1100 + r2 * 480, s = 0.55 + r2 * 1.45;
      c.fillStyle = `rgba(255,${170 + (i % 5) * 14},70,${0.55 + 0.45 * Math.abs(Math.sin(t * 3 + i))})`;
      c.beginPath(); c.arc(x, y, 2.6 * s + 1, 0, 6.3); c.fill();
      if (i % 5 === 0) glow(c, x, y, 30 * s, '255,150,50', 0.48);
    }
    c.fillStyle = 'rgba(255,120,40,0.09)'; c.fillRect(380, 1040, 800, 600);

    // rocky foreground cliff face with warm/cool strata instead of a flat black slab
    c.fillStyle = '#0e0c13'; c.fillRect(-300, 1620, 1800, 700);
    c.beginPath(); c.moveTo(-140, 1400); c.lineTo(390, 1380); c.quadraticCurveTo(540, 1410, 580, 1510); c.lineTo(660, 2120); c.lineTo(-140, 2120); c.closePath();
    const cg = c.createLinearGradient(0, 1380, 580, 2000); cg.addColorStop(0, '#2a2430'); cg.addColorStop(0.55, '#19141d'); cg.addColorStop(1, '#0d0a10');
    c.fillStyle = cg; c.fill(); c.lineWidth = 8; c.strokeStyle = '#0b080c'; c.stroke();
    // rock ledge highlights & cracks
    c.strokeStyle = '#476296'; c.lineWidth = 5; c.beginPath(); c.moveTo(-120, 1405); c.lineTo(388, 1386); c.quadraticCurveTo(528, 1412, 574, 1506); c.stroke();
    c.strokeStyle = 'rgba(255,165,80,0.22)'; c.lineWidth = 4;
    for (const [x0, y0, x1, y1] of [[420, 1460, 540, 1560], [320, 1580, 520, 1660], [200, 1740, 480, 1820], [100, 1620, 280, 1690]]) {
      c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke();
    }
    // wind-swept grass tufts along the ridge
    c.strokeStyle = '#2d3a46'; c.lineWidth = 5; c.lineCap = 'round';
    for (let i = 0; i < 12; i++) {
      const gx = 20 + i * 44, sway = Math.sin(t * 4 + i) * 8;
      c.beginPath(); c.moveTo(gx, 1400); c.quadraticCurveTo(gx + sway, 1365, gx + 12 + sway * 1.4, 1344); c.stroke();
    }

    // Gideon: 3/4 view facing the valley, worry -> resolve
    const worry = 1 - seg(u, 0.5, 0.85);
    const P = lerpPose(
      pose({ yaw: 0.55, lean: 0.02, brow: -1, mouth: 'grim', handL: [-70, -250], handR: [215, -330], look: [1, 0.4], wind: 1.5 }),
      pose({ yaw: 0.55, lean: -0.03, brow: 0.9, mouth: 'grim', handL: [-70, -250], handR: [245, -390], look: [1, 0.2], wind: 1.5 }),
      1 - worry);
    P.bob = Math.sin(t * 2) * 3.5;
    drawActor(c, 300, 1400, 1.38, P, LOOKS.gideon, { t, light: { dir: 1, amt: 0.72, shade: 1 } });
    // tiny band of 300 behind him on the ridge
    for (let i = 0; i < 6; i++) drawActor(c, 36 + i * 68, 1402 + (i % 2) * 6, 0.34, pose({ bob: Math.sin(t * 2 + i) * 2, yaw: 0.5 }), LOOKS.warrior, { t, light: { dir: 1, amt: 0.5 }, holdR: holdTorch({ t, lit: 0, s: 1.3 }) });
    // wind streaks
    c.strokeStyle = 'rgba(200,220,255,.18)'; c.lineWidth = 3;
    for (let i = 0; i < 9; i++) { const x = ((t * 400 + i * 190) % 1500) - 200, y = 700 + i * 95; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 140, y - 10); c.stroke(); }
    embers(c, 1080, 1920, t, { n: 16 });
    vignette(c, 1080, 1920, 0.46);
  }, { zoom: lerp(1.0, 1.1, smooth(u)), x: lerp(560, 520, smooth(u)), y: lerp(1180, 1150, u), tilt: 0 });
}
