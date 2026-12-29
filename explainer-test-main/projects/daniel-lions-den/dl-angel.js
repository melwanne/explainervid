/**
 * Scene 5 — Dramatic LOW-ANGLE DIAGONAL DESCENT: feathered-wing angel sweeping down from upper-left
 * across the dark diagonal rock ridge, casting warm radiant light down toward Daniel's upturned shoulder!
 */
import { tools, drawWarmBackdrop, drawPerspectiveEnv, drawLightBeam, drawHeroBack, roughShot, mix, clamp } from '../../core/runtime/rough-bible.js';
import { drawAngelPresence } from '../../core/characters/rough-lion.js';

export function draw(c, { t: now, length, W, H }) {
  const t = Math.floor(now * 24 + 0.001) / 24;
  const u = clamp(t / Math.max(length, 0.1));
  const T = tools(c);

  roughShot(c, { t, W, H }, () => {
    drawWarmBackdrop(c, T, 'dl5v2', { W: 1080, H: 1920, mode: 'divine', t });
    drawLightBeam(c, T, 140, -60, 880, 1820, 420, 920, { t, color: '#fff7dc', alpha: 0.44, edge: '#48cae4' });
    // Sculpted winged angel descending diagonally from upper-left
    drawAngelPresence(c, T, mix(260, 380, u), mix(640, 840, u), mix(1.08, 1.24, u), { t, alpha: clamp(u * 2.2) });
    drawPerspectiveEnv(c, T, 'diagonal-split', { W: 1080, H: 1920, t, rim: '#ffb703', col: '#222b3d', dark: '#111826' });
    // Daniel small lower-right looking up into the light
    drawHeroBack(c, T, 760, 1490, 1.0, { t, pose: 'look-up', kneel: 1, robe: '#1d3557', trim: '#48cae4', rim: '#fff2cf' });
  }, { zoom: mix(1.0, 1.08, u), x: 540, y: 960, tilt: 0.04 });
}
