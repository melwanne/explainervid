// Character sheet for Trial #3: Bitter Water at Marah (Exodus 15:22-25) — Canvas 2D ($0).
// Run: npm run story -- cast bitter-water
import { STYLE_ANCHOR } from '../../core/runtime/cast-style-anchor.js';
import { drawActor, pose, BW_LOOKS, holdStaff, drawWood } from './bw-kit.js';

const L = { dir: 1, amt: 0.9 };
const act = (p, look, extra = {}) => c => drawActor(c, 0, 0, 1, p, look, { t: 0.3, light: L, ...extra });

export const cast = [{
  name: 'Moses & Israelite Travelers',
  subtitle: 'CHARACTER DESIGN SHEET · EXODUS 15 (TRIAL #3) · CANVAS 2D RIG ($0)',
  seed: STYLE_ANCHOR.defaultSeed,
  style_prefix: STYLE_ANCHOR.style_prefix,
  negative_prompt: STYLE_ANCHOR.negative_prompt,
  counts: '2 almond eyes with brows · 1 nose · grey-brown beard & moustache (Moses) · 4 fingers + thumb per fist · 2 arms · 2 sandaled feet · wooden staff',
  poses: [
    { name: 'Moses (at ease with staff)', draw: act(pose({ mouth: 'smile', handR: [118, -280], handL: [-108, -260], wind: 0.9 }), BW_LOOKS.moses, { holdR: holdStaff({ len: 540 }) }) },
    { name: 'Moses (throwing wood)', draw: act(pose({ lean: 0.14, mouth: 'open', mouthOpen: 0.5, brow: 0.5, handR: [165, -360], handL: [-125, -260] }), BW_LOOKS.moses, { holdR: (c, j) => drawWood(c, j.x + 20, j.y - 20, 0.45, -0.4, 0.6) }) },
    { name: 'Traveler (thirsty/distressed)', draw: act(pose({ yaw: 0.35, mouth: 'open', mouthOpen: 0.7, brow: -0.9, handL: [-108, -260], handR: [120, -320] }), BW_LOOKS.traveler) },
    { name: 'Elder (rejoicing)', draw: act(pose({ mouth: 'smile', handR: [130, -490], handL: [-130, -490] }), BW_LOOKS.elder) },
  ],
  closeups: [
    { part: 'face', pose: 'Moses (at ease with staff)', at: [0, -515], r: 105 },
    { part: 'shoulder', pose: 'Moses (at ease with staff)', at: [-70, -420], r: 130 },
    { part: 'hand', pose: 'Moses (at ease with staff)', at: [118, -280], r: 95 },
    { part: 'foot', pose: 'Moses (at ease with staff)', at: [48, 6], r: 70 },
  ],
}];
