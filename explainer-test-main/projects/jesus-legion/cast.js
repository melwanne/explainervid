// Character sheet for Jesus vs. Legion (Mark 5:1-20) — Canvas 2D ($0).
// Run: npm run story -- cast jesus-legion
import { STYLE_ANCHOR } from '../../core/runtime/cast-style-anchor.js';
import { drawActor, pose, LG_LOOKS, drawChains, drawPossessedAura, glow } from './lg-kit.js';

const L = { dir: 1, amt: 0.9 };
const act = (p, look, extra = {}) => c => drawActor(c, 0, 0, 1, p, look, { t: 0.3, light: L, ...extra });

export const cast = [{
  name: 'Jesus, Legion Man & Witness',
  subtitle: 'CHARACTER DESIGN SHEET · MARK 5:1–20 · CANVAS 2D RIG ($0)',
  seed: STYLE_ANCHOR.defaultSeed,
  style_prefix: STYLE_ANCHOR.style_prefix,
  negative_prompt: STYLE_ANCHOR.negative_prompt,
  counts: '3 distinct silhouettes: radiant tall Jesus · dark shadowed possessed man (shadow aura + chains → restored free) · stocky turbaned witness',
  poses: [
    {
      name: 'Jesus (commanding)',
      draw(c) {
        glow(c, 0, -300, 220, '255,218,125', 0.45);
        drawActor(c, 0, 0, 1, pose({ yaw: 0.25, mouth: 'open', mouthOpen: 0.45, brow: 0.35, handR: [185, -395], handL: [-105, -260], wind: 1.2 }), LG_LOOKS.jesus, { t: 0.3, light: { dir: 1, amt: 1.15 } });
      },
    },
    {
      name: 'Man (possessed & dark)',
      draw(c) {
        drawPossessedAura(c, 0, 0, 1.0, 0.3);
        drawActor(c, 0, 0, 1, pose({ yaw: 0.18, lean: 0.18, crouch: 0.16, mouth: 'shout', mouthOpen: 0.9, brow: 1.0, eyes: 1.25, handL: [-125, -320], handR: [125, -320], wind: 1.6 }), LG_LOOKS.man, { t: 0.3, light: { dir: -1, amt: 0.35, shade: 1.2 } });
        drawChains(c, 0, -255, 0.78, 0);
      },
    },
    { name: 'Man (restored & free)', draw: act(pose({ yaw: 0.15, mouth: 'smile', handL: [-105, -260], handR: [105, -260] }), LG_LOOKS.manFree) },
    { name: 'Witness (amazed)', draw: act(pose({ yaw: -0.25, mouth: 'open', mouthOpen: 0.55, brow: -0.5, handL: [-120, -320], handR: [120, -320] }), LG_LOOKS.witness) },
  ],
  closeups: [
    { part: 'face', pose: 'Jesus (commanding)', at: [0, -515], r: 105 },
    { part: 'shoulder', pose: 'Jesus (commanding)', at: [-70, -420], r: 130 },
    { part: 'hand', pose: 'Jesus (commanding)', at: [185, -395], r: 95 },
    { part: 'foot', pose: 'Jesus (commanding)', at: [48, 6], r: 70 },
  ],
}];
