/**
 * Locked style anchor & prompt builder for character design sheets.
 * Keeps seed, style_prefix, negative_prompt, and palette consistent across every view.
 */
export const STYLE_ANCHOR = {
  version: '1.0',
  defaultSeed: 420719,
  referenceSheet: 'projects/samson-pillars/refs/samson-character-sheet-ref.jpg',
  style_prefix:
    'Clean graphic comic-anime character design sheet illustration, crisp bold dark charcoal ink outlines (#1a1514), sculpted cel-shaded anatomy with subtle hatching, warm amber/ochre rim lighting (#e8a848), matte muted earth-and-slate palette on warm parchment background (#e6ded0), consistent proportions, unmistakable adult heroic build',
  negative_prompt:
    'cropped, text cutoff, duplicate portrait, extra fingers, deformed hands, messy paint smear, watermark, low-res, blurry, blob hair, chibi proportions, squat torso, bad anatomy, floating limbs, inconsistent line weight',
  palette: {
    parchment: '#e6ded0',
    ink: '#1a1514',
    skin: '#c88e64',
    skinMid: '#a86f49',
    skinDark: '#6b4027',
    rim: '#e8a848',
    hair: '#2c221d',
    hairMid: '#4a382f',
    slate: '#364452',
    slateDark: '#212b35',
    iron: '#788086',
    ironLight: '#b8c0c4',
    bronze: '#c89632',
    leather: '#4a3428',
  },
};

/**
 * Build a locked prompt + negative prompt + seed payload for a single high-res character view.
 * Generate each view separately, then assemble with `core/scripts/stitch-cast.py`.
 */
export function buildCharacterPrompt({
  name,
  view,
  description,
  counts = '',
  seed = STYLE_ANCHOR.defaultSeed,
  stylePrefix = STYLE_ANCHOR.style_prefix,
  negativePrompt = STYLE_ANCHOR.negative_prompt,
} = {}) {
  const details = [stylePrefix, `${name}, ${view}`, description, counts ? `strict anatomy: ${counts}` : '', 'centered with generous padding, plain solid warm parchment background, no text labels']
    .filter(Boolean)
    .join(', ');
  return {
    seed,
    prompt: details,
    negative_prompt: negativePrompt,
    referenceSheet: STYLE_ANCHOR.referenceSheet,
  };
}
