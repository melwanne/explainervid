export const DEFAULT_STYLE = 'teded-editorial-cutout';
export const TAISHO_TITLE = 'TED-Ed · Taisho Manga';
export const TAISHO_ART = `Dark Taisho manga. Paint near-black sumi shadows over deep oxblood, fine directional hatching, aged washi grain, muted cloth and selective amber rim light. Reserve vermilion for small accents. No pastel cutouts or whiteboard figures. Establish each performer through an action, then show its consequence through gaze, hand poses and expressive faces. Use full-bleed staging and motivated ink panels, not a permanent split screen. Keep the lower caption area clear.`;
export const TAISHO_GUIDE = `${TAISHO_ART}
For procedural scenes import and use /core/runtime/taisho-rig.js (drawActor, drawSculptedBust, drawHumanoidRig or drawMangaLayout). Keep identities stable across shots. Use engraving and shadow planes instead of expensive filters. For matching LOTR roles use existing /core/characters/lotr.js models (createLotrCast, drawGollumManga, drawSauronArmored) and /core/characters/nazgul.js (drawNazgul), not generic actors.
Import { drawStudioSubtitles } from '/core/studio/taisho-captions.js'. Load ./out/captions.json once as captionData. Finish each frame with drawStudioSubtitles(st, t, captionData). No st.drawCaptions, word highlights or caption bars. These rules override conflicting sample code.`;

// Catch missing hooks before export. Actual visual quality still requires frame review.
export function checkTaishoScene(html) {
  const code = html.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
  if (!/\/core\/(?:runtime\/taisho-rig|characters\/(?:lotr|nazgul))\.js/.test(code) ||
      !/\b(?:drawActor|drawSculptedBust|drawHumanoidRig|drawMangaLayout|drawMangaBackdrop|drawPerspectiveStage|drawGollumManga|drawSauronArmored|drawNazgul|createLotrCast)\s*\(/.test(code)) {
    throw new Error('TED-Ed requires Taisho artwork. Import and use the shared rig or character models.');
  }
  if (!code.includes('/core/studio/taisho-captions.js') || !/\bdrawStudioSubtitles\s*\(/.test(code) || /\.drawCaptions\s*\(/.test(code)) {
    throw new Error('Use drawStudioSubtitles(st, t, captionData) instead of generic captions.');
  }
}