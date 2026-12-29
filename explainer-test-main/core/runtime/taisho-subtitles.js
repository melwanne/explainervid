import { smoothstep } from './motion.js';

// Gollum manga house style. Author phrase breaks, never episode-specific typography.
// Each [startSeconds, text] holds until the next entry. An empty string clears it.
export function drawMangaSubtitles(stage, t, phrases, goldFrom = Infinity, { bold = false } = {}) {
  const cue = phrases.findLast(([start]) => start <= t);
  if (!cue?.[1]) return;
  const [at, text] = cue;
  const { ctx, W, H, isPortrait } = stage;
  // bold is larger with an ink outline, for busy pictures such as retro print.
  const size = bold ? (isPortrait ? 80 : 70) : isPortrait ? 59 : 57, step = bold ? size * 1.1 : 65;
  const lift = 5 * (1 - smoothstep(at, at + 0.12, t));
  ctx.save();
  ctx.translate(W / 2 - (isPortrait ? 36 : 0), H * (isPortrait ? 0.734 : 0.784));
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.shadowColor = '#080518';
  ctx.shadowBlur = 11;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 4;
  text.split('\n').forEach((line, i) => {
    ctx.font = `bold ${size}px Georgia`;
    const fit = Math.min(1, W * 0.708 / ctx.measureText(line).width);
    ctx.font = `bold ${size * fit}px Georgia`;
    ctx.fillStyle = t >= goldFrom ? '#ffca74' : i ? (bold ? '#ff9a5e' : '#ed795d') : '#fff6e2';
    if (bold) {
      ctx.lineJoin = 'round';
      ctx.lineWidth = 16;
      ctx.strokeStyle = '#0d0910';
      ctx.strokeText(line, 0, step * i + lift);
    }
    ctx.fillText(line, 0, step * i + lift);
  });
  ctx.restore();
}