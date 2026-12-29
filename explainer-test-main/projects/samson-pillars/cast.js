// Character sheet for Samson — rendered separately at high resolution with locked style anchor,
// then stitched via Pillow (core/scripts/stitch-cast.py) for user approval BEFORE storyboard.
// Run: npm run story -- cast samson-pillars
import { STYLE_ANCHOR } from '../../core/runtime/cast-style-anchor.js';
import { tools, drawSamsonPortrait, drawSamsonPush, drawGrippingArm } from './sp-art.js';

export const cast = [{
  name: 'Samson',
  subtitle: 'CHARACTER DESIGN SHEET · NAZIRITE WARRIOR',
  seed: STYLE_ANCHOR.defaultSeed,
  style_prefix: STYLE_ANCHOR.style_prefix,
  negative_prompt: STYLE_ANCHOR.negative_prompt,
  counts: '4 fingers and 1 braced thumb per hand · 2 distinct scarred closed eyes · 1 aquiline nose · 1 visible ear · rugged beard & mustache · Nazirite braids with gold tie bands',
  poses: [
    {
      name: '3/4 portrait (front)',
      draw(c) {
        const T = tools(c, 1);
        drawSamsonPortrait(c, T, 0, -250, 1.0, { t: 0, facing: 1, rim: '#e8a848', bracer: '#4a3428' });
      },
    },
    {
      name: '3/4 portrait (turned)',
      draw(c) {
        const T = tools(c, 2);
        drawSamsonPortrait(c, T, 0, -250, 1.0, { t: 0.4, facing: -1, rim: '#e8a848', bracer: '#c89632' });
      },
    },
    {
      name: 'braced pillar push',
      draw(c) {
        const T = tools(c, 3);
        drawSamsonPush(c, T, 0, 0, 1.0, { t: 0.2, strain: 0.75, rim: '#e8a848' });
      },
    },
    {
      name: 'gripping arm macro',
      draw(c) {
        const T = tools(c, 4);
        drawGrippingArm(c, T, 0, -200, 1.15, { angle: 0, facing: 1, rim: '#e8a848', wrap: '#4a3428' });
      },
    },
  ],
  closeups: [
    { part: 'face', pose: '3/4 portrait (front)', at: [0, -505], r: 145 },
    { part: 'shoulder', pose: '3/4 portrait (front)', at: [70, -320], r: 165 },
    { part: 'hand', pose: 'gripping arm macro', at: [45, -200], r: 145 },
    { part: 'foot', pose: 'braced pillar push', at: [130, -55], r: 110 },
  ],
}];
