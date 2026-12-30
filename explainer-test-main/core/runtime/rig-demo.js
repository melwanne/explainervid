import { drawActor, LOOKS, pose, walkPose, lerpPose } from './toon-actors.js';
import { holdTorch, holdJar, holdHorn, holdSpear, sky, vignette, flame } from './toon-world.js';
export function demo(c, { t }) {
  sky(c, 1080, 1920, { moon: { x: 850, y: 300, r: 90 }, t });
  const light = { dir: 1, amt: 1 };
  drawActor(c, 260, 900, 1.0, pose({ handR: [120, -690], handL: [-100, -230], mouth: 'smile' }), LOOKS.gideon, { t, light, holdR: holdTorch({ t }) });
  drawActor(c, 800, 900, 1.0, pose({ handL: [-90, -700], handR: [90, -700], mouth: "shout", brow: 1 }), LOOKS.gideon, { t, light, holdL: holdJar({ s: 0.6 }) });
  drawActor(c, 270, 1500, 1.0, walkPose(t, { yaw: 0.6 }), LOOKS.enemy, { t, light, holdR: holdSpear() });
  drawActor(c, 800, 1500, 1.0, pose({ handR: [30, -420], handL: [-100, -230], yaw: 0.5, mouth: 'open' }), LOOKS.warrior, { t, light, holdR: holdHorn() });
  vignette(c, 1080, 1920);
}
