/** Scene 9 — "Panic broke the army—they dropped their weapons and fled."
 *  Clear fleeing action: enemies turned & sprinting away/sideways with dropped shields, tilted spears, dust plumes, burning tents. */
import { shot, bg, prog, drawActor, walkPose, LOOKS, drawSpear, drawShield, drawTent, flame, sky, ridge, vignette, embers, lerp } from './gd-kit.js';

export function draw(c, { t: now, length, W, H }) {
  const { t, u } = prog(now, length);
  shot(c, { t, W, H }, () => {
    bg(c, (w, h) => {
      sky(c, w, h, { top: '#260d17', mid: '#8e2d1a', bot: '#e88a2e', horizon: 0.54, stars: 0, t });
      ridge(c, w, 1090, 72, '#2a1114', { seed: 3, rim: '#ffb15a' });
      c.fillStyle = '#1d1012'; c.fillRect(0, 1160, w, h);
    });
    // burning tents behind them
    drawTent(c, 190, 1250, 0.85, { glowOn: 1, t, col: '#4a2a22' }); flame(c, 190, 1140, 1.35, t, 1);
    drawTent(c, 890, 1260, 0.92, { glowOn: 1, t, col: '#4a2a22' }); flame(c, 890, 1140, 1.5, t, 2);

    // motion/panic speed lines from upper-left to lower-right
    c.strokeStyle = 'rgba(255,210,140,.22)'; c.lineWidth = 4; c.lineCap = 'round';
    for (let i = 0; i < 12; i++) {
      const lx = ((i * 210 + t * 900) % 1400) - 200, ly = 900 + (i % 5) * 165;
      c.beginPath(); c.moveTo(lx, ly); c.lineTo(lx + 150, ly + 18); c.stroke();
    }
    // dust plumes billowing behind feet
    c.fillStyle = 'rgba(218,136,80,.28)';
    for (let i = 0; i < 14; i++) {
      c.beginPath(); c.ellipse(((i * 175 - t * 340) % 1400 + 1400) % 1400 - 150, 1480 + (i % 4) * 105, 130, 38, 0, 0, 6.3); c.fill();
    }

    // runners clearly turned to the RIGHT (facing: 1, yaw: 0.72) fleeing the burning camp
    const runners = [
      { x: 180 + u * 260, y: 1470, s: 0.68, ph: 0.0, helmet: true },
      { x: 460 + u * 280, y: 1580, s: 0.9, ph: 0.35, helmet: true },
      { x: 80 + u * 310, y: 1760, s: 1.24, ph: 0.6, helmet: false },
    ];
    runners.forEach((r, i) => {
      const run = walkPose(t + r.ph, { speed: 3.1, stride: 68, lift: 70, run: 1, yaw: 0.72, arms: 1.25, face: 'shout' });
      run.lean = 0.24; // leaning forward hard in a sprint
      run.brow = -1; run.eyes = 1.2; run.mouth = 'shout'; run.mouthOpen = 0.9;
      run.handL = [-120, -480 + Math.sin((t + r.ph) * 16) * 45];
      run.handR = [150, -400 + Math.cos((t + r.ph) * 16) * 45];
      drawActor(c, r.x, r.y, r.s, run, r.helmet ? LOOKS.enemy : { ...LOOKS.enemy, helmet: null, headcloth: '#3a2a22' }, { t: t + r.ph, facing: 1, light: { dir: -1, amt: 0.95, shade: 1 }, o: 6.5 });
      // dropped spear tumbling on the ground behind them
      drawSpear(c, r.x - 160 * r.s, r.y - 30 * r.s, 0.12 + (i % 2 ? 0.18 : -0.1), 400 * r.s);
    });

    // dropped shields scattered in the foreground dust
    drawShield(c, 270 - u * 40, 1840, 74, {});
    drawShield(c, 810 - u * 20, 1790, 86, { col: '#5b2226' });
    // flying exclamation / sweat shock mark near foreground runner
    const sx = 240 + u * 310, sy = 1040;
    c.fillStyle = '#ffe59c';
    for (let i = 0; i < 3; i++) {
      const ang = -2.2 + i * 0.45;
      c.save(); c.translate(sx + Math.cos(ang) * 42, sy + Math.sin(ang) * 42); c.rotate(ang);
      c.beginPath(); c.moveTo(-10, -4); c.lineTo(18, 0); c.lineTo(-10, 4); c.closePath(); c.fill(); c.restore();
    }

    embers(c, 1080, 1920, t, { n: 36, col: '#ffcf8a' });
    vignette(c, 1080, 1920, 0.48);
  }, { zoom: lerp(1.0, 1.09, u), x: 540, y: 1110, tilt: Math.sin(t * 14) * 0.005, shake: 12 });
}
