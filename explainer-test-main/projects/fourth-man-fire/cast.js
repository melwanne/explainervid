// Character sheet for The Fourth Man in the Fire (Canvas 2D rig, $0).
// Run: npm run story -- cast fourth-man-fire
import { STYLE_ANCHOR } from '../../core/runtime/cast-style-anchor.js';
import { drawActor, pose, FM_LOOKS, glow } from './fm-kit.js';

const L = { dir: 1, amt: 0.9 };
const act = (p, look, extra = {}) => c => drawActor(c, 0, 0, 1, p, look, { t: 0.3, light: L, ...extra });

export const cast = [{
  name: 'Shadrach & The Fourth Man',
  subtitle: 'CHARACTER DESIGN SHEET · DANIEL 3 · CANVAS 2D RIG ($0)',
  seed: STYLE_ANCHOR.defaultSeed,
  style_prefix: STYLE_ANCHOR.style_prefix,
  negative_prompt: STYLE_ANCHOR.negative_prompt,
  counts: '2 almond eyes with brows · 1 nose · beard & moustache · 4 fingers + thumb per fist · 2 arms · 2 sandaled feet · distinct tunics (indigo / olive / clay / royal purple / radiant white-gold)',
  poses: [
    { name: 'Shadrach (faithful)', draw: act(pose({ mouth: 'smile', handR: [110, -290], handL: [-108, -260], wind: 0.9 }), FM_LOOKS.shadrach) },
    { name: 'Meshach (resolute)', draw: act(pose({ mouth: 'grim', brow: 0.5, handR: [108, -260], handL: [-108, -260] }), FM_LOOKS.meshach) },
    { name: 'Abednego (brave)', draw: act(pose({ mouth: 'smile', handR: [110, -340], handL: [-108, -260] }), FM_LOOKS.abednego) },
    { name: 'King Nebuchadnezzar', draw: act(pose({ mouth: 'shout', brow: 1.0, handR: [180, -360], handL: [-110, -270], lean: 0.05 }), FM_LOOKS.king) },
    {
      name: 'The Fourth Man (radiant)',
      draw(c) {
        glow(c, 0, -290, 260, '255,215,110', 0.55);
        drawActor(c, 0, 0, 1, pose({ mouth: 'smile', handR: [145, -360], handL: [-145, -360], wind: 1.4 }), FM_LOOKS.fourthMan, { t: 0.3, light: { dir: 1, amt: 1.2, shade: 0.1 } });
      },
    },
  ],
  closeups: [
    { part: 'face', pose: 'Shadrach (faithful)', at: [0, -515], r: 105 },
    { part: 'shoulder', pose: 'Shadrach (faithful)', at: [-70, -420], r: 130 },
    { part: 'hand', pose: 'King Nebuchadnezzar', at: [180, -360], r: 95 },
    { part: 'foot', pose: 'Shadrach (faithful)', at: [48, 6], r: 70 },
  ],
}];
