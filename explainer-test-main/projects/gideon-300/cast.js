// Character sheet for Gideon + his men + the enemy — drawn by the readable toon rig (core/runtime/toon-actors.js).
// Run: npm run story -- cast gideon-300
import { STYLE_ANCHOR } from '../../core/runtime/cast-style-anchor.js';
import { drawActor, pose, walkPose, LOOKS } from './gd-kit.js';
import { holdTorch, holdJar, holdHorn, holdSpear } from './gd-kit.js';

const L = { dir: 1, amt: 0.8 };
const act = (p, look, hold = {}, yaw) => c => drawActor(c, 0, 0, 1, yaw === undefined ? p : { ...p, yaw }, look, { t: 0.3, light: L, ...hold });

export const cast = [{
  name: 'Gideon',
  subtitle: 'CHARACTER DESIGN SHEET · JUDGE OF ISRAEL · CANVAS 2D RIG ($0)',
  seed: STYLE_ANCHOR.defaultSeed,
  style_prefix: STYLE_ANCHOR.style_prefix,
  negative_prompt: STYLE_ANCHOR.negative_prompt,
  counts: '2 eyes with brows · 1 nose · full dark beard & moustache · cream headcloth with cord band · 4 fingers and thumb per fist · 2 arms · 2 sandaled feet · olive cloak · cream tunic with red sash',
  poses: [
    { name: 'at ease (front)', draw: act(pose({ mouth: 'smile' }), LOOKS.gideon) },
    { name: 'torch raised (triumph)', draw: act(pose({ handR: [135, -720], handL: [-110, -300], mouth: 'smile', lean: -0.03 }), LOOKS.gideon, { holdR: holdTorch({ t: 0.3 }) }) },
    { name: 'jar overhead (the throw)', draw: act(pose({ handR: [70, -740], handL: [-215, -300], mouth: 'shout', brow: 1, lean: -0.14 }), LOOKS.gideon, { holdR: holdJar({ s: 0.8 }), holdL: holdTorch({ t: 0.3, s: 0.85, tilt: -0.38 }) }) },
    { name: 'horn blast (the signal)', draw: act(pose({ handR: [34, -440], handL: [-60, -330], mouth: 'open', mouthOpen: 0.2, brow: 0.5 }), LOOKS.gideon, { holdR: holdHorn() }) },
    { name: '3/4 view (worried)', draw: act(pose({ handR: [215, -330], handL: [-70, -250], brow: -1, mouth: 'grim', look: [1, 0.4] }), LOOKS.gideon, {}, 0.55) },
    { name: 'Israelite warrior', draw: act(pose({ handR: [92, -560], mouth: 'grim' }), LOOKS.warrior, { holdR: holdTorch({ t: 0.3 }) }) },
    { name: 'enemy soldier', draw: act(pose({ mouth: 'grim', brow: 0.5, handR: [96, -240] }), LOOKS.enemy, { holdR: holdSpear({ rot: -1.5, len: 600 }) }, 0.2) },
    { name: 'enemy panicked (run)', draw: c => { const r = walkPose(0.3, { speed: 3, stride: 60, lift: 60, run: 1, yaw: 0.3 }); r.handL = [-130, -640]; r.handR = [130, -620]; r.mouth = 'shout'; r.brow = -1; r.eyes = 1.25; drawActor(c, 0, 0, 1, r, LOOKS.enemy, { t: 0.3, light: L }); } },
  ],
  closeups: [
    { part: 'face', pose: 'at ease (front)', at: [0, -515], r: 105 },
    { part: 'shoulder', pose: 'at ease (front)', at: [-70, -420], r: 130 },
    { part: 'hand', pose: 'torch raised (triumph)', at: [118, -632], r: 95 },
    { part: 'foot', pose: 'at ease (front)', at: [48, 6], r: 70 },
  ],
}];
