/** Scene 2 — "The king demanded they bow to his golden idol."
 *  Low-angle wide: towering golden idol on pedestal, furious king pointing at it, 3 Hebrew men standing firm upright. */
import { shot, bg, prog, drawActor, pose, FM_LOOKS, sky, ridge, glow, burstRays, vignette, embers, lerp, smooth } from './fm-kit.js';

export function draw(c, { t: now, length, W, H }) {
  const { t, u } = prog(now, length);
  shot(c, { t, W, H }, () => {
    bg(c, (w, h) => {
      sky(c, w, h, { top: '#130e20', mid: '#3a2232', bot: '#1b1116', horizon: 0.56, stars: 35, moon: { x: 180, y: 310, r: 72 }, t, seed: 8 });
      ridge(c, w, 1280, 60, '#17111a', { seed: 3, rim: '#ffb15a' });
      const gg = c.createLinearGradient(0, 1320, 0, h); gg.addColorStop(0, '#2a1c1b'); gg.addColorStop(1, '#100a0e'); c.fillStyle = gg; c.fillRect(0, 1340, w, h);
    });

    // Towering golden idol on stepped stone pedestal (center-right)
    const ix = 760, iy = 1480;
    glow(c, ix, iy - 620, 480, '255,205,80', 0.42);
    burstRays(c, ix, iy - 640, 60, 560, 14, u * 0.08, 'rgba(255,220,120,.2)', 0.9, { seed: 2, wide: 0.05 });
    c.fillStyle = '#332624'; c.strokeStyle = '#120e12'; c.lineWidth = 8;
    c.fillRect(ix - 190, iy - 160, 380, 180); c.strokeRect(ix - 190, iy - 160, 380, 180);
    c.fillRect(ix - 140, iy - 270, 280, 110); c.strokeRect(ix - 140, iy - 270, 280, 110);
    // Golden statue silhouette
    c.save(); c.translate(ix, iy - 270);
    const sg = c.createLinearGradient(-100, -700, 100, 0);
    sg.addColorStop(0, '#fff0a8'); sg.addColorStop(0.5, '#e2a832'); sg.addColorStop(1, '#8c5812');
    c.fillStyle = sg;
    c.beginPath();
    c.moveTo(-70, 0); c.lineTo(-90, -480); c.lineTo(-140, -420); c.lineTo(-160, -470); c.lineTo(-80, -560);
    c.lineTo(-40, -560); c.arc(0, -640, 62, Math.PI * 0.85, Math.PI * 2.15);
    c.lineTo(40, -560); c.lineTo(80, -560); c.lineTo(160, -470); c.lineTo(140, -420); c.lineTo(90, -480);
    c.lineTo(70, 0); c.closePath(); c.fill(); c.stroke();
    c.restore();

    // King Nebuchadnezzar furiously pointing left toward the three men
    drawActor(c, 500, 1590, 0.94, pose({ yaw: -0.5, lean: 0.08, mouth: 'shout', brow: 1.0, handL: [-190, -390], handR: [110, -280] }), FM_LOOKS.king, { t, light: { dir: 1, amt: 1.0 } });

    // The three standing tall, unbowed on the left
    const L = { dir: 1, amt: 0.9 };
    drawActor(c, 150, 1660, 0.95, pose({ yaw: 0.4, mouth: 'grim', brow: 0.5, handR: [95, -260], handL: [-95, -260] }), FM_LOOKS.meshach, { t, light: L });
    drawActor(c, 390, 1680, 0.98, pose({ yaw: 0.35, mouth: 'grim', brow: 0.5, handR: [95, -260], handL: [-95, -260] }), FM_LOOKS.abednego, { t, light: L });
    drawActor(c, 265, 1780, 1.15, pose({ yaw: 0.45, mouth: 'smile', brow: 0.3, handR: [108, -280], handL: [-108, -260] }), FM_LOOKS.shadrach, { t, light: L });

    embers(c, 1080, 1920, t, { n: 22, col: '#ffd27a' });
    vignette(c, 1080, 1920, 0.46);
  }, { zoom: lerp(1.0, 1.08, smooth(u)), x: 540, y: 1080 });
}
