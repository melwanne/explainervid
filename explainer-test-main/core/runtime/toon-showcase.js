/** Quick showcase of the upgraded toon-actors.js presets: outfits, face shapes, eyes, and headgear. */
import { drawActor, pose } from './toon-actors.js';
import { sky, vignette } from './toon-world.js';

export function demo(c, { t = 0.4 } = {}) {
  sky(c, 1080, 1920, { moon: { x: 860, y: 240, r: 80 }, t });
  const L = { dir: 1, amt: 1.0 };

  const chars = [
    {
      x: 270, y: 920, label: 'KING (robe + crown + square)',
      look: {
        skin: '#c4895c', skinDark: '#8c5736', robe: '#4f1e4c', robeDark: '#2f112f', sash: '#e2a93b', cloak: '#381236',
        hair: '#221712', beard: '#221712', sleeve: '#4f1e4c', sandal: '#3b2416',
        outfit: 'robe', headStyle: 'crown', beardStyle: 'full', faceShape: 'square', eyeStyle: 'sharp',
        build: 1.15, height: 1.02, faceWidth: 1.05, cloakOn: true,
      },
      p: pose({ yaw: 0.2, mouth: 'grim', brow: 0.6, handR: [125, -310], handL: [-105, -260] }),
    },
    {
      x: 810, y: 920, label: 'SOLDIER (armor + short + sharp)',
      look: {
        skin: '#b97c50', skinDark: '#824e2d', robe: '#6e2824', robeDark: '#471816', sash: '#8a6232', armor: '#969ba3',
        hair: '#1c1310', beard: '#1c1310', sleeve: '#6e2824', sandal: '#2e1d14',
        outfit: 'armor', headStyle: 'short', beardStyle: 'short', faceShape: 'square', eyeStyle: 'sharp',
        build: 1.08, height: 1.0, faceWidth: 1.0, cloakOn: false,
      },
      p: pose({ yaw: -0.2, mouth: 'shout', brow: 0.9, handL: [-120, -320], handR: [110, -260] }),
    },
    {
      x: 270, y: 1620, label: 'ELDER (robe + bald + old)',
      look: {
        skin: '#c9936a', skinDark: '#8f603f', robe: '#e8dcc2', robeDark: '#b8a582', sash: '#8a4326', cloak: '#6b4a33',
        hair: '#6e655e', beard: '#857b73', sleeve: '#e8dcc2', sandal: '#4a2e1c',
        outfit: 'robe', headStyle: 'bald', beardStyle: 'long', faceShape: 'narrow', eyeStyle: 'old', ageLines: true,
        build: 0.94, height: 0.96, faceWidth: 0.96, cloakOn: true,
      },
      p: pose({ yaw: 0.15, mouth: 'smile', handR: [115, -290], handL: [-110, -260] }),
    },
    {
      x: 810, y: 1620, label: 'YOUTH (tunic + curly + round)',
      look: {
        skin: '#c2885c', skinDark: '#8a5635', robe: '#3d6b82', robeDark: '#264454', sash: '#d49a3a',
        hair: '#1c1310', beard: '#1c1310', sleeve: '#3d6b82', sandal: '#462b19',
        outfit: 'tunic', headStyle: 'curly', beardStyle: 'none', faceShape: 'round', eyeStyle: 'gentle',
        build: 0.86, height: 0.88, faceWidth: 1.04, cloakOn: false,
      },
      p: pose({ yaw: -0.15, mouth: 'smile', handL: [-105, -290], handR: [115, -340] }),
    },
  ];

  for (const ch of chars) {
    drawActor(c, ch.x, ch.y, 1.0, ch.p, ch.look, { t, light: L });
    c.save(); c.textAlign = 'center'; c.fillStyle = '#ffd984'; c.font = '700 22px Georgia, serif';
    c.fillText(ch.label, ch.x, ch.y + 44); c.restore();
  }
  vignette(c, 1080, 1920, 0.4);
}
