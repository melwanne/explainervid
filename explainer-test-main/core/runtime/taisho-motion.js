import { clamp, smoothstep } from './motion.js';

/** Two rigid segments. Angles are absolute, matching the Taisho pose format. */
export function solveLimb(dx, dy, upper, lower, bend = 1) {
  if (![dx, dy, upper, lower, bend].every(Number.isFinite) || upper <= 0 || lower <= 0) {
    throw new RangeError('Invalid limb target or lengths');
  }
  const d = clamp(Math.hypot(dx, dy), Math.abs(upper-lower), upper+lower);
  const axis = Math.atan2(dy, dx);
  const offset = d ? Math.acos(clamp((upper*upper+d*d-lower*lower)/(2*d*upper), -1, 1)) : Math.PI/2;
  const a = axis + (bend < 0 ? -offset : offset);
  return { upper:a, lower:Math.atan2(d*Math.sin(axis)-upper*Math.sin(a), d*Math.cos(axis)-upper*Math.cos(a)) };
}

// Evaluate a delayed driving curve and a damped gust directly at t; no previous frame required.
export function sway(t, u, { wind = 0, drive, gusts = [] }, phase = 0) {
  const delayed = t - 0.18*u;
  let force = wind * (0.65 + 0.25*Math.sin(delayed*4+phase) + 0.1*Math.sin(delayed*9+phase));
  if (drive) force += (drive(Math.max(0, delayed)) - drive(t))*2;
  for (const cue of gusts) {
    const dt = delayed - cue;
    if (dt > 0) force += Math.sin(dt*12)*Math.exp(-dt*3);
  }
  return u*u*clamp(force, -1.5, 1.5);
}

// Accept the TTS alignment JSON or explicit timed shapes. Word spelling is
// only a fallback, not a phoneme recognizer. All times are absolute seconds.
export function createSpeechTrack(input) {
  const words = Array.isArray(input) ? input : input.cues.flatMap(c => c.words?.length ? c.words : [c]);
  const keys = [];
  for (const { start, end, text = '', open, round = 0 } of words) {
    if (!Number.isFinite(start) || !Number.isFinite(end) || end <= start) continue;
    const letters = text.toLowerCase().match(/[aeiou]+|[bmp]|[fv]|[^aeioubmpfv\s\p{P}]+/gu) || [''];
    const count = open != null ? 1 : Math.min(letters.length, Math.max(1, Math.round((end-start)*12)));
    for (let i=0; i<count; i++) {
      const sound = letters[Math.floor(i*letters.length/count)];
      const aperture = /[bmp]/.test(sound) ? 0 : /[fv]/.test(sound) ? 0.13 : /a/.test(sound) ? 1 : /[ou]/.test(sound) ? 0.76 : /[ei]/.test(sound) ? 0.5 : 0.32;
      keys.push({ start:start+(end-start)*i/count, end:start+(end-start)*(i+1)/count,
        open:clamp(open ?? aperture), round:clamp(open == null && /[ou]/.test(sound) ? 1 : round) });
    }
  }
  keys.sort((a,b) => a.start-b.start);
  return t => {
    let lo = 0, hi = keys.length;
    while (lo < hi) {
      const mid = (lo+hi) >>> 1;
      if (keys[mid].start <= t) lo = mid+1;
      else hi = mid;
    }
    const a = keys[lo-1], prev = keys[lo-2], next = keys[lo];
    if (!a || t >= a.end) return {open:0, round:0};
    const duration = Math.min(0.045, (a.end-a.start)*0.45);
    const rise = smoothstep(a.start, a.start+duration, t);
    const release = !next || next.start > a.end+1e-6 ? 1-smoothstep(a.end-duration, a.end, t) : 1;
    const mix = k => (rise*a[k]+(1-rise)*(prev && prev.end >= a.start-1e-6 ? prev[k] : 0))*release;
    return {open:mix('open'), round:mix('round')};
  };
}