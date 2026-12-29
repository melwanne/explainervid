/**
 * Scene 4 — TIGHT 3/4 FOREGROUND HERO PORTRAIT (`drawHeroCloseShoulder` filling 85% of frame, off-center left!)
 * Calm steady resolve bathed in warm honey-gold rim-light against deep slate darkness.
 */
import { tools, drawWarmBackdrop, drawHeroCloseShoulder, drawLightBeam, roughShot, mix, clamp } from '../../core/runtime/rough-bible.js';

export function draw(c, { t: now, length, W, H }) {
  const t = Math.floor(now * 24 + 0.001) / 24;
  const u = clamp(t / Math.max(length, 0.1));
  const T = tools(c);

  roughShot(c, { t, W, H }, () => {
    drawWarmBackdrop(c, T, 'dl4v2', { W: 1080, H: 1920, mode: 'night', t });
    drawLightBeam(c, T, 980, -40, 320, 1680, 260, 740, { t, color: '#fff2cf', alpha: 0.34, edge: '#ffb703' });
    drawHeroCloseShoulder(c, T, 410, 1140, mix(1.52, 1.62, u), {
      t,
      facing: 1,
      robe: '#1d3557',
      trim: '#48cae4',
      rim: '#ffb703',
    });
  }, { zoom: mix(1.0, 1.07, u), x: 540, y: 980 });
}
