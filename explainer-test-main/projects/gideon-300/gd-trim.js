/** Scene 3 — "God pared Gideon's army down to three hundred men."
 *  Clear visual: left/right crowds step back into shadow and fade out; a bright circle of faithful 300 stands around Gideon in the center. */
import { shot, bg, prog, drawActor, pose, walkPose, LOOKS, holdTorch, holdSpear, sky, ridge, glow, vignette, embers, seg, lerp, smooth } from './gd-kit.js';

export function draw(c, { t: now, length, W, H }) {
  const { t, u } = prog(now, length);
  const fade = smooth(seg(u, 0.12, 0.72));
  shot(c, { t, W, H }, () => {
    bg(c, (w, h) => {
      sky(c, w, h, { top: '#0b1224', mid: '#1d2b48', bot: '#33242d', horizon: 0.48, moon: { x: 240, y: 390, r: 85 }, t, seed: 19, stars: 45 });
      ridge(c, w, 1180, 65, '#131826', { seed: 4, rim: '#3b5682' });
      const gg = c.createLinearGradient(0, 1200, 0, h); gg.addColorStop(0, '#221c22'); gg.addColorStop(1, '#0d0a0f'); c.fillStyle = gg; c.fillRect(0, 1220, w, h);
    });
    // departing crowd turning away into the shadows on both flanks (reads as "sent home")
    for (let i = 0; i < 6; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const tier = Math.floor(i / 2);
      const x = 540 + side * (290 + tier * 110 + fade * 260);
      const y = 1360 + tier * 105;
      c.save(); c.globalAlpha = Math.max(0.18, 1 - fade * 0.85);
      drawActor(c, x, y, 0.42 + tier * 0.08, walkPose(t + i * 0.3, { speed: 1.4, stride: 42, lift: 24, yaw: side * 0.7 }), LOOKS.warrior, { t: t + i, facing: side, light: { dir: -side, amt: 0.25 }, holdR: holdSpear({ rot: -1.35, len: 480 }), o: 6.5 });
      c.restore();
    }
    // golden spotlight pooling on Gideon and the chosen 300 in the center
    glow(c, 540, 1340, 560, '255,180,75', 0.35 + fade * 0.35);
    const cone = c.createLinearGradient(540, 180, 540, 1760);
    cone.addColorStop(0, `rgba(255,214,120,${0.05 + fade * 0.16})`);
    cone.addColorStop(1, 'rgba(255,180,70,0)');
    c.fillStyle = cone;
    c.beginPath(); c.moveTo(430, 0); c.lineTo(650, 0); c.lineTo(930, 1820); c.lineTo(150, 1820); c.closePath(); c.fill();

    // the faithful core gathered tight behind Gideon
    for (const [dx, dy, sc, ph] of [[-240, 1460, 0.56, 1], [240, 1460, 0.56, 2], [-150, 1520, 0.66, 3], [150, 1520, 0.66, 4]]) {
      drawActor(c, 540 + dx, dy, sc, pose({ handR: [96, -540], brow: 0.6, mouth: 'grim', bob: Math.sin(t * 2.5 + ph) * 2.5 }), LOOKS.warrior, { t: t + ph, light: { dir: dx < 0 ? 1 : -1, amt: 0.9 }, holdR: holdTorch({ t: t + ph, s: 1.05, seed: ph }) });
    }
    // Gideon front and center, resolute
    drawActor(c, 540, 1880, 1.48, pose({ handR: [108, -280], handL: [-112, -260], brow: 0.6, mouth: 'grim', bob: Math.sin(t * 2) * 3, wind: 1.0 }), LOOKS.gideon, { t, light: { dir: 1, amt: 0.95 }, holdR: holdTorch({ t, s: 0.95, tilt: 0.08 }) });

    // subtle 300 count callout glow ring on ground
    c.strokeStyle = `rgba(255,190,85,${0.25 + fade * 0.45})`; c.lineWidth = 6;
    c.beginPath(); c.ellipse(540, 1840, 340, 72, 0, 0, Math.PI * 2); c.stroke();

    embers(c, 1080, 1920, t, { n: 22 });
    vignette(c, 1080, 1920, 0.48);
  }, { zoom: lerp(1.0, 1.09, u), x: 540, y: 1080 });
}
