/**
 * High-hook vertical thumbnail (1080x1920) for Trial #3: Bitter Water at Marah.
 * Rules applied from WINNING_FORMULA.md:
 *   - High-contrast split lighting (murky dark green/amber vs. glowing turquoise-gold burst)
 *   - Huge expressive Moses + unmistakable glowing wooden branch
 *   - Subtle radiant Cross teaser on the sunrise horizon
 *   - 3 bold curiosity words ("WHY A STICK?") + crisp scripture badge ("EXODUS 15:25")
 */
import { drawDesertSky, drawPool, drawWood, drawCross, drawActor, pose, glow, burstRays, ridge, embers, BW_LOOKS, INK } from './bw-kit.js';

export function draw(c, { t = 0.4, W = 1080, H = 1920 } = {}) {
  drawDesertSky(c, W, H, { mode: 'amber' });

  // Radiant golden sunrise glow behind subtle Cross teaser (right sky)
  glow(c, 770, 590, 620, '255,222,135', 0.72);
  burstRays(c, 770, 590, 60, 980, 18, 0.08, 'rgba(255,244,195,0.22)', 1, { seed: 4, wide: 0.06 });
  ridge(c, W, 1180, 58, '#3b2216', { seed: 3, rim: '#ffd478' });
  drawCross(c, 780, 1180, 0.92, 0.72);

  // Dark foreground desert ground framing the glowing spring
  const gg = c.createLinearGradient(0, 1180, 0, H);
  gg.addColorStop(0, '#4f2f1c'); gg.addColorStop(1, '#140b08');
  c.fillStyle = gg; c.fillRect(0, 1180, W, H - 1180);

  // Split contrast pool: dark bitter left -> radiant turquoise-gold burst center/right!
  drawPool(c, 590, 1620, 460, 190, t, 1);
  // Subtle murky shadow wash on far-left edge of pool for before/after contrast
  c.save();
  const mg = c.createLinearGradient(120, 1620, 540, 1620);
  mg.addColorStop(0, 'rgba(42,50,18,0.88)'); mg.addColorStop(1, 'rgba(42,50,18,0)');
  c.fillStyle = mg; c.beginPath(); c.ellipse(590, 1620, 460, 190, 0, 0, Math.PI * 2); c.fill();
  c.restore();

  // Exploding turquoise-gold healing burst right where the glowing wood strikes
  glow(c, 650, 1540, 520, '165,244,255', 0.68);
  burstRays(c, 650, 1540, 60, 740, 16, 0.2, '#e8fbff', 0.52, { seed: 9, wide: 0.05 });

  // Huge dramatic Moses on the left, eyes fierce & hopeful, casting the branch
  drawActor(c, 265, 1920, 1.72, pose({
    yaw: 0.42, lean: 0.14, brow: 0.55, mouth: 'open', mouthOpen: 0.45,
    look: [0.7, 0.2], handR: [185, -395], handL: [-105, -260], wind: 1.4,
  }), BW_LOOKS.moses, { t, light: { dir: 1, amt: 1.35, shade: 0.65 } });

  // Huge, unmistakable glowing wooden branch arcing from his hand toward the water
  drawWood(c, 705, 1345, 1.35, 0.48, 1.15);

  // Floating sparkling embers / droplets
  embers(c, W, H, t, { n: 32, col: '#ffe8a8' });

  // Top & bottom subtle vignette so typography pops effortlessly at phone-feed size
  const vg = c.createLinearGradient(0, 0, 0, 560);
  vg.addColorStop(0, 'rgba(10,6,12,0.82)'); vg.addColorStop(1, 'rgba(10,6,12,0)');
  c.fillStyle = vg; c.fillRect(0, 0, W, 560);

  // BOLD 3-WORD CURIOSITY HOOK (huge, unmistakable even at 108px!)
  c.save();
  c.textAlign = 'center';
  c.lineJoin = 'round';

  c.font = '900 132px Georgia, serif';
  c.lineWidth = 22; c.strokeStyle = INK;
  c.strokeText('WHY A', 540, 265);
  c.fillStyle = '#fff9ec';
  c.fillText('WHY A', 540, 265);

  c.font = '900 168px Georgia, serif';
  c.lineWidth = 26; c.strokeStyle = INK;
  c.strokeText('STICK?', 540, 425);
  const tg = c.createLinearGradient(0, 310, 0, 435);
  tg.addColorStop(0, '#fff5b8'); tg.addColorStop(1, '#ffaa2b');
  c.fillStyle = tg;
  c.fillText('STICK?', 540, 425);

  // Crisp gold Scripture badge
  c.fillStyle = 'rgba(18,14,18,0.86)';
  c.strokeStyle = '#ffd278';
  c.lineWidth = 6;
  c.beginPath(); c.roundRect(330, 466, 420, 68, 34); c.fill(); c.stroke();
  c.fillStyle = '#ffd984';
  c.font = '700 34px Georgia, serif';
  c.fillText('EXODUS 15:25', 540, 512);
  c.restore();
}
