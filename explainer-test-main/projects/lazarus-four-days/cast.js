// Character sheet for Lazarus — Four Days Late? (John 11) — Canvas 2D ($0).
// Run: npm run story -- cast lazarus-four-days
import { STYLE_ANCHOR } from '../../core/runtime/cast-style-anchor.js';
import { drawActor, pose, LZ_LOOKS, drawLinens, glow } from './lz-kit.js';

const L = { dir: 1, amt: 0.9 };
const act = (p, look, extra = {}) => c => drawActor(c, 0, 0, 1, p, look, { t: 0.3, light: L, ...extra });

export const cast = [{
  name: 'Jesus, Lazarus & Witnesses',
  subtitle: 'CHARACTER DESIGN SHEET · JOHN 11 · CANVAS 2D RIG ($0)',
  seed: STYLE_ANCHOR.defaultSeed,
  style_prefix: STYLE_ANCHOR.style_prefix,
  negative_prompt: STYLE_ANCHOR.negative_prompt,
  counts: '4 distinct silhouettes: tall flowing-hair Jesus · slim curly-haired Lazarus in burial linens · stocky turbaned elder · clean-shaven young disciple',
  poses: [
    {
      name: 'Jesus (calling Lazarus)',
      draw(c) {
        glow(c, 0, -300, 220, '255,218,125', 0.45);
        drawActor(c, 0, 0, 1, pose({ yaw: 0.25, mouth: 'open', mouthOpen: 0.45, brow: 0.3, handR: [185, -395], handL: [-105, -260], wind: 1.2 }), LZ_LOOKS.jesus, { t: 0.3, light: { dir: 1, amt: 1.1 } });
      },
    },
    {
      name: 'Lazarus (emerging in linens)',
      draw(c) {
        drawActor(c, 0, 0, 1, pose({ yaw: 0.15, mouth: 'smile', handL: [-100, -310], handR: [100, -310] }), LZ_LOOKS.lazarus, { t: 0.3, light: L });
        drawLinens(c, 0, 0, 0.95);
      },
    },
    { name: 'Elder (mourning)', draw: act(pose({ yaw: 0.3, mouth: 'grim', brow: -0.9, handL: [-110, -260], handR: [120, -300] }), LZ_LOOKS.elder) },
    { name: 'Disciple (amazed)', draw: act(pose({ yaw: -0.25, mouth: 'open', mouthOpen: 0.55, brow: -0.4, handL: [-120, -340], handR: [120, -340] }), LZ_LOOKS.disciple) },
  ],
  closeups: [
    { part: 'face', pose: 'Jesus (calling Lazarus)', at: [0, -515], r: 105 },
    { part: 'shoulder', pose: 'Jesus (calling Lazarus)', at: [-70, -420], r: 130 },
    { part: 'hand', pose: 'Jesus (calling Lazarus)', at: [185, -395], r: 95 },
    { part: 'foot', pose: 'Jesus (calling Lazarus)', at: [48, 6], r: 70 },
  ],
}];
