/** Scene 3 — "Gideon stood on the ridge, vastly outnumbered."  PROFILE-ISH WIDE: tiny band left, endless fire-dots right. */
import { shot, bg, prog, drawActor, pose, lerpPose, LOOKS, holdTorch, sky, ridge, vignette, glow, embers, seg, lerp, smooth, easeOut } from './gd-kit.js';

export function draw(c, { t: now, length, W, H }) {
  const { t, u } = prog(now, length);
  shot(c, { t, W, H }, () => {
    bg(c, (w, h) => {
      sky(c, w, h, { top: '#070b18', mid: '#18243e', bot: '#3a2430', horizon: 0.42, moon: { x: 1150, y: 430, r: 100 }, t, seed: 3 });
    });
    // THE ARMY: hundreds of fire dots filling the valley far below
    ridge(c, 1080, 1010, 40, '#10131f', { seed: 8, rim: '#29406a' });
    for (let i = 0; i < 260; i++) {
      const r = (i * 0.61803) % 1, r2 = (i * 0.41421) % 1;
      const x = 380 + r * 800, y = 1060 + r2 * 520, s = 0.5 + r2 * 1.5;
      c.fillStyle = `rgba(255,${170 + (i % 5) * 14},70,${0.5 + 0.5 * Math.abs(Math.sin(t * 3 + i))})`;
      c.beginPath(); c.arc(x, y, 2.5 * s + 1, 0, 6.3); c.fill();
      if (i % 4 === 0) glow(c, x, y, 28 * s, '255,150,50', 0.5);
    }
    c.fillStyle = 'rgba(255,120,40,0.08)'; c.fillRect(380, 1020, 800, 600);
    c.fillStyle = '#0d0a10'; c.fillRect(-300, 1580, 1800, 700);
    // the cliff Gideon stands on
    c.beginPath(); c.moveTo(-100, 1400); c.lineTo(380, 1380); c.quadraticCurveTo(520, 1400, 560, 1480); c.lineTo(600, 2100); c.lineTo(-100, 2100); c.closePath();
    c.fillStyle = '#141018'; c.fill(); c.lineWidth = 9; c.strokeStyle = '#0b080c'; c.stroke();
    c.strokeStyle = '#3d5686'; c.lineWidth = 5; c.beginPath(); c.moveTo(-100, 1405); c.lineTo(380, 1385); c.quadraticCurveTo(520, 1405, 560, 1485); c.stroke();
    // Gideon: 3/4 view facing the valley, worry -> resolve
    const worry = 1 - seg(u, 0.5, 0.85);
    const P = lerpPose(
      pose({ yaw: 0.55, lean: 0.02, brow: -1, mouth: 'grim', handL: [-70, -250], handR: [215, -330], look: [1, 0.4], wind: 1.6 }),
      pose({ yaw: 0.55, lean: -0.03, brow: 0.9, mouth: 'grim', handL: [-96, -236], handR: [250, -400], look: [1, 0.2], wind: 1.6, crouch: 0 }),
      1 - worry);
    P.bob = Math.sin(t * 2) * 4;
    drawActor(c, 300, 1400, 1.35, P, LOOKS.gideon, { t, light: { dir: 1, amt: 0.65, shade: 1 } });
    // the faithful few: tiny band behind him on the ridge
    for (let i = 0; i < 6; i++) drawActor(c, 40 + i * 70, 1402 + (i % 2) * 6, 0.34, pose({ bob: Math.sin(t * 2 + i) * 2, yaw: 0.5 }), LOOKS.warrior, { t, light: { dir: 1, amt: 0.5 }, holdR: holdTorch({ t, lit: 0, s: 1.4 }) });
    // wind streaks
    c.strokeStyle = 'rgba(200,220,255,.18)'; c.lineWidth = 3;
    for (let i = 0; i < 9; i++) { const x = ((t * 400 + i * 190) % 1500) - 200, y = 700 + i * 95; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 140, y - 10); c.stroke(); }
    embers(c, 1080, 1920, t, { n: 16 });
    vignette(c, 1080, 1920, 0.5);
  }, { zoom: lerp(1.0, 1.1, smooth(u)), x: lerp(560, 520, smooth(u)), y: lerp(1180, 1150, u), tilt: 0 });
}
