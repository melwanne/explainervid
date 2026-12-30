/** Scene 6 — "God told him: trust Me, and watch them fall."
 *  Heroic low-angle close-medium: heavenly shaft of golden light breaks through dark clouds onto Gideon as his fear turns to faith. */
import { shot, bg, prog, drawActor, pose, lerpPose, LOOKS, holdTorch, drawJar, burstRays, glow, sky, ridge, vignette, embers, seg, lerp, smooth } from './gd-kit.js';

export function draw(c, { t: now, length, W, H }) {
  const { t, u } = prog(now, length);
  const rise = smooth(seg(u, 0.08, 0.72));
  shot(c, { t, W, H }, () => {
    bg(c, (w, h) => {
      sky(c, w, h, { top: '#090f20', mid: '#1b2944', bot: '#3c2930', horizon: 0.56, moon: null, t, seed: 29, stars: 55 });
      ridge(c, w, 1380, 75, '#121520', { seed: 11, rim: '#ffb15a' });
    });
    // heavenly beam piercing the clouds from top-right onto Gideon
    const beamX = 560, beamW = lerp(160, 420, rise);
    const bgd = c.createLinearGradient(760, 0, 460, 1780);
    bgd.addColorStop(0, `rgba(255,232,165,${0.25 + rise * 0.35})`);
    bgd.addColorStop(0.65, `rgba(255,185,85,${0.12 + rise * 0.2})`);
    bgd.addColorStop(1, 'rgba(255,170,60,0)');
    c.fillStyle = bgd;
    c.beginPath(); c.moveTo(740 - beamW * 0.45, -120); c.lineTo(740 + beamW * 0.45, -120); c.lineTo(beamX + beamW * 0.85, 1980); c.lineTo(beamX - beamW * 0.95, 1980); c.closePath(); c.fill();
    burstRays(c, 740, 140, 60, 1300, 16, u * 0.12, 'rgba(255,232,175,.16)', 0.4 + rise * 0.6, { seed: 7, wide: 0.06 });
    glow(c, 540, 1080, 560, '255,200,100', 0.25 + rise * 0.35);

    // rock outcrop Gideon kneels/stands on
    c.beginPath(); c.moveTo(-120, 1680); c.quadraticCurveTo(320, 1600, 680, 1640); c.quadraticCurveTo(960, 1670, 1220, 1740); c.lineTo(1220, 2120); c.lineTo(-120, 2120); c.closePath();
    c.fillStyle = '#14111a'; c.fill(); c.lineWidth = 8; c.strokeStyle = '#0b080c'; c.stroke();
    c.strokeStyle = '#e5a352'; c.lineWidth = 5; c.beginPath(); c.moveTo(-100, 1680); c.quadraticCurveTo(320, 1602, 680, 1642); c.stroke();

    // Gideon: worry/looking down -> head lifted, chest proud, torch & jar gripped with purpose
    const pFear = pose({ yaw: 0.25, lean: 0.08, tilt: 0.12, brow: -0.9, mouth: 'grim', look: [0.3, 0.5], handL: [-110, -240], handR: [110, -240], wind: 1.1 });
    const pFaith = pose({ yaw: 0.18, lean: -0.04, tilt: -0.1, brow: 0.45, mouth: 'smile', look: [0.6, -0.7], handL: [-120, -320], handR: [118, -510], wind: 1.4 });
    const P = lerpPose(pFear, pFaith, rise);
    P.bob = Math.sin(t * 2.1) * 3;
    const j = drawActor(c, 500, 2060, 1.92, P, LOOKS.gideon, { t, light: { dir: 1, amt: 0.8 + rise * 0.5, shade: 0.85 }, holdR: holdTorch({ t, s: 1.0 }) });
    drawJar(c, j.handL[0] - 8, j.handL[1] - 46, 0.62, { fire: 0.2 + rise * 0.4, t });

    embers(c, 1080, 1920, t, { n: 26, col: '#ffe29c' });
    vignette(c, 1080, 1920, 0.44);
  }, { zoom: lerp(1.02, 1.12, u), x: 540, y: 1120, tilt: lerp(-0.015, 0.01, u) });
}
