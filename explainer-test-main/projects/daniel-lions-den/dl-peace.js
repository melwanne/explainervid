/**
 * Scene 8 — SERENE WIDE RULE-OF-THIRDS TABLEAU: low open horizon, warm turquoise-gold dawn sky,
 * subdued resting lions calmly bowed in foreground/midground, Daniel standing tall off-center RIGHT!
 */
import { tools, drawWarmBackdrop, drawLightBeam, drawHeroBack, ridge, glow, roughShot, mix, clamp } from '../../core/runtime/rough-bible.js';
import { drawLion } from '../../core/characters/rough-lion.js';

export function draw(c, { t: now, length, W, H }) {
  const t = Math.floor(now * 24 + 0.001) / 24;
  const u = clamp(t / Math.max(length, 0.1));
  const T = tools(c);

  roughShot(c, { t, W, H }, () => {
    drawWarmBackdrop(c, T, 'dl8v2', { W: 1080, H: 1920, mode: 'dawn', t });
    glow(c, 740, 920, 880, '#fff7dc', 0.56);
    drawLightBeam(c, T, 760, -80, 540, 1620, 440, 980, { t, color: '#fff7dc', alpha: 0.36, edge: '#48cae4' });
    // Distant serene sunlit hills
    ridge(T, { x0: -400, x1: 1500, y0: -200, y1: 1800 }, { y: 1240, k: 6, amp: 160, col: '#2c4a63', freq: 0.0038, lit: '#ffb703' });
    // Wide open stone floor
    T.fill('M-300 1320H1400V2200H-300Z', '#182230');
    T.stain(-300, 1320, 1700, 880, 0.85);
    T.ink([[-260, 1322], [540, 1318], [1340, 1324]], 10, '#ffb703', { dry: 0.35 });

    // Subdued resting lions clearly proportioned off-center LEFT & midground
    drawLion(c, 260, 1520, 0.88, { t, facing: 1, jawOpen: 0, rest: 1, eyeGlow: 0.3 });
    drawLion(c, 560, 1390, 0.56, { t, facing: 1, jawOpen: 0, rest: 1, eyeGlow: 0.2 });

    // Daniel standing tall, unharmed, rule-of-thirds RIGHT!
    drawHeroBack(c, T, 790, 1500, 1.18, { t, pose: 'step-forward', kneel: 0, arms: 'calm', robe: '#1d3557', trim: '#48cae4', rim: '#ffb703' });
  }, { zoom: mix(1.04, 0.96, u), x: 540, y: 980 });
}
