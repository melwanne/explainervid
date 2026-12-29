import { drawMangaSubtitles } from '../runtime/taisho-subtitles.js';

const cache = new WeakMap();

export function studioPhrases(data) {
  const phrases = [];
  const cues = data.cues?.length ? data.cues : [{ words: data.words || data }];
  for (const cue of cues) {
    const words = cue.words?.length ? cue.words : [cue];
    for (let i = 0; i < words.length; i += 6) {
      const group = words.slice(i, i + 6);
      const text = group.map(w => w.text || w.word).filter(Boolean).join(' ').trim();
      if (!text) continue;
      const parts = text.split(/\s+/);
      const split = Math.ceil(parts.length / 2);
      phrases.push([group[0].start ?? cue.start ?? 0, parts.length <= 3 ? text :
        `${parts.slice(0, split).join(' ')}\n${parts.slice(split).join(' ')}`]);
    }
  }
  return phrases;
}

export function drawStudioSubtitles(st, t, captionData) {
  if (!captionData) return;
  if (!cache.has(captionData)) cache.set(captionData, studioPhrases(captionData));
  const phrases = cache.get(captionData);
  drawMangaSubtitles(st, t, phrases, phrases.at(-1)?.[0]);
}