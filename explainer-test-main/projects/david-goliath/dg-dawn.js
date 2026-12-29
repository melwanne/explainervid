/**
 * Scene 8 — Full-bleed golden-turquoise dawn finale: huge over-the-back David standing calm
 * facing the warm sunlit valley opening, Goliath's fallen bronze spear silent at his side!
 */
import {
  tools, drawWarmBackdrop, drawStoneFrame, drawDavidBack, weaponHead, glow,
  roughShot, GOLIATH_LOOK, mix, clamp,
} from './dg-art.js';

export function draw(c, { t: now, length, W, H }) {
  const t = Math.floor(now * 24 + 0.001) / 24;
  const u = clamp(t / Math.max(length, 0.1));
  const T = tools(c);

  roughShot(c, { t, W, H }, () => {
    drawWarmBackdrop(c, T, 's8', { W: 1080, H: 1920, mode: 'dawn', t });
    glow(c, 540, 760, 880, '#fff6dc', 0.55);
    drawStoneFrame(c, T, { W: 1080, H: 1920, gap: 104, floorY: 1470, col: '#243447', dark: '#182230', rim: '#ffb703' });
    // Fallen bronze spear silent in dawn light
    weaponHead(T, 810, 1412, 1.78, 'spear', GOLIATH_LOOK, { s: 1.3 });
    // Huge calm David silhouette in turquoise-gold dawn glow
    drawDavidBack(c, T, 500, 1520, 1.18, { t, spin: null, raise: 0.2 });
  }, { zoom: mix(1.06, 0.96, u), x: 540, y: 980 });
}
