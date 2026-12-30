/** Scene 7 — "Panic tore through the army, and they fled."  CHARGE-AT-CAMERA: terrified enemies stampede past the lens. */
import { shot, bg, prog, drawActor, pose, walkPose, lerpPose, LOOKS, drawSpear, drawShield, drawTent, flame, glow, sky, ridge, vignette, embers, seg, lerp, clamp } from './gd-kit.js';

export function draw(c, { t: now, length, W, H }) {
  const { t, u } = prog(now, length);
  shot(c, { t, W, H }, () => {
    bg(c, (w, h) => {
      sky(c, w, h, { top: '#2a0f18', mid: '#8a2c1a', bot: '#e8842c', horizon: 0.55, stars: 0, t });
      ridge(c, w, 1100, 70, '#2a1114', { seed: 3, rim: '#ffb15a' });
      c.fillStyle = '#1c0f10'; c.fillRect(0, 1180, w, h);
    });
    // burning tents behind
    drawTent(c, 180, 1240, 0.8, { glowOn: 1, t, col: '#4a2a22' }); flame(c, 180, 1150, 1.3, t, 1);
    drawTent(c, 900, 1260, 0.9, { glowOn: 1, t, col: '#4a2a22' }); flame(c, 900, 1140, 1.5, t, 2);
    // dust trail
    c.fillStyle = 'rgba(200,120,70,.22)'; for (let i = 0; i < 12; i++) { c.beginPath(); c.ellipse(((i * 193 + t * 300) % 1300) - 100, 1450 + (i % 4) * 90, 140, 40, 0, 0, 6.3); c.fill(); }
    // runners, far -> near
    const runners = [
      { x: 780, y: 1420, s: 0.62, ph: 0.0, yaw: 0.45, drop: 0 },
      { x: 220, y: 1500, s: 0.8, ph: 0.4, yaw: -0.5, drop: 0 },
      { x: 560, y: 1700, s: 1.15, ph: 0.2, yaw: 0.0, drop: 0 },
    ];
    const adv = lerp(0, 1, u);
    runners.forEach((r, i) => {
      const run = walkPose(t + r.ph, { speed: 3.0, stride: 60, lift: 60, run: 1, yaw: r.yaw, arms: 1.4, face: 'shout' });
      run.handL = [-130, -640 + Math.sin((t + r.ph) * 19) * 60]; run.handR = [130, -620 + Math.cos((t + r.ph) * 19) * 60];
      run.brow = -1; run.eyes = 1.25; run.mouth = 'shout'; run.mouthOpen = 1;
      run.look = [Math.sin(t * 2) * 0.4, -0.3];
      const x = r.x + (i - 1) * 40 * adv, y = r.y + 140 * adv * r.s, s = r.s * lerp(0.96, 1.12, adv);
      drawActor(c, x, y, s, run, LOOKS.enemy, { t: t + r.ph, light: { dir: -1, amt: 0.9, shade: 1 }, o: 8 });
      // dropped gear
      drawSpear(c, x - 160 * s - 100 * u * (i + 1), y - 160 * s + 340 * u * s, 0.8 + u * (3 + i), 380 * s);
    });
    // foreground hero-enemy: leader sprinting past, in 3/4, helmet flying off
    const F = walkPose(t, { speed: 3.2, stride: 80, lift: 90, run: 1, yaw: -0.35, arms: 1.6, face: 'shout' });
    F.handL = [-150, -690 + Math.sin(t * 20) * 70]; F.handR = [140, -640 + Math.cos(t * 20) * 70]; F.brow = -1; F.eyes = 1.3; F.mouth = 'shout'; F.mouthOpen = 1;
    drawActor(c, lerp(740, 820, u), lerp(2150, 2300, u), 1.75, F, { ...LOOKS.enemy, helmet: null, headcloth: '#3a2a22' }, { t, light: { dir: -1, amt: 1.1 }, o: 8 });
    drawShield(c, lerp(300, 120, u), lerp(1000, 1500, u) + Math.sin(t * 9) * 8, 90, {});
    embers(c, 1080, 1920, t, { n: 40, col: '#ffcf8a' });
    vignette(c, 1080, 1920, 0.55);
  }, { zoom: lerp(1.0, 1.1, u), x: 540, y: 1100, tilt: Math.sin(t * 17) * 0.006, shake: 14 });
}
