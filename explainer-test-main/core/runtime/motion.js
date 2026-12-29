/**
 * explainer-video · core/runtime/motion.js
 * Deterministic math, analytical springs, easings, seeded noise, and timeline helpers.
 * Zero Math.random() — every frame render(t) is 100% pure and repeatable.
 */

export const TAU = Math.PI * 2;

/** Compile numeric cues once. Shape-preserving cubic slopes stop at reversals,
 * not at every passing key. A cue marked cut starts a new independent shot. */
export function createCueTrack(keys) {
  if (!keys.length) throw new RangeError('Expected at least one cue');
  const fields = Object.keys(keys[0]).filter(k => k !== 't' && k !== 'cut');
  const rows = keys.map((k, i) => {
    if (!Number.isFinite(k.t) || (i && k.t <= keys[i - 1].t)) throw new RangeError('Cue times must increase');
    if (!fields.length || fields.some(f => !Number.isFinite(k[f])) ||
        Object.keys(k).some(f => f !== 't' && f !== 'cut' && !fields.includes(f))) {
      throw new TypeError('Every cue needs the same finite numeric fields');
    }
    return { ...k };
  });
  const slopes = rows.map((b, i) => {
    const a = rows[i - 1], c = rows[i + 1];
    const slope = {};
    for (const f of fields) {
      const left = a && !b.cut ? (b[f] - a[f]) / (b.t - a.t) : 0;
      const right = c && !c.cut ? (c[f] - b[f]) / (c.t - b.t) : 0;
      slope[f] = left * right > 0 ? 2 * left * right / (left + right) : 0;
    }
    return slope;
  });
  return t => {
    let lo = 0, hi = rows.length;
    while (hi - lo > 1) {
      const mid = (lo + hi) >> 1;
      if (rows[mid].t <= t) lo = mid;
      else hi = mid;
    }
    const a = rows[lo], b = rows[hi], out = {};
    const dt = b && !b.cut ? b.t - a.t : 0;
    const u = dt ? clamp((t - a.t) / dt) : 0;
    for (const f of fields) {
      out[f] = a[f];
      if (u) out[f] += u*u*(3 - 2*u)*(b[f] - a[f]) +
        dt*u*(1-u)*((1-u)*slopes[lo][f] - u*slopes[hi][f]);
    }
    return out;
  };
}

export function clamp(v, min = 0, max = 1) {
  return v < min ? min : v > max ? max : v;
}

export function lerp(a, b, t) {
  return a + (b - a) * t;
}

export function invLerp(a, b, v) {
  if (Math.abs(b - a) < 1e-9) return 0;
  return clamp((v - a) / (b - a), 0, 1);
}

export function remap(v, inMin, inMax, outMin, outMax, easeFn = null) {
  let t = invLerp(inMin, inMax, v);
  if (easeFn) t = easeFn(t);
  return lerp(outMin, outMax, t);
}

export function smoothstep(edge0, edge1, x) {
  const t = invLerp(edge0, edge1, x);
  return t * t * (3 - 2 * t);
}

export function smootherstep(edge0, edge1, x) {
  const t = invLerp(edge0, edge1, x);
  return t * t * t * (t * (t * 6 - 15) + 10);
}

// Studio-grade easings (with common aliases + safe Proxy fallback so LLM-generated scenes never crash)
const _EasingBase = {
  linear: (t) => clamp(t),
  easeOutQuad: (t) => {
    const x = clamp(t);
    return 1 - (1 - x) * (1 - x);
  },
  easeOutCubic: (t) => {
    const x = clamp(t);
    return 1 - Math.pow(1 - x, 3);
  },
  easeOutQuart: (t) => {
    const x = clamp(t);
    return 1 - Math.pow(1 - x, 4);
  },
  easeOutQuint: (t) => {
    const x = clamp(t);
    return 1 - Math.pow(1 - x, 5);
  },
  easeOutExpo: (t) => {
    const x = clamp(t);
    return x >= 1 ? 1 : 1 - Math.pow(2, -10 * x);
  },
  easeInCubic: (t) => Math.pow(clamp(t), 3),
  easeInExpo: (t) => {
    const x = clamp(t);
    return x <= 0 ? 0 : Math.pow(2, 10 * x - 10);
  },
  easeInOutCubic: (t) => {
    const x = clamp(t);
    return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  },
  easeInOutQuart: (t) => {
    const x = clamp(t);
    return x < 0.5 ? 8 * x * x * x * x : 1 - Math.pow(-2 * x + 2, 4) / 2;
  },
  easeInOutQuint: (t) => {
    const x = clamp(t);
    return x < 0.5 ? 16 * x * x * x * x * x : 1 - Math.pow(-2 * x + 2, 5) / 2;
  },
  easeOutBack: (t, overshoot = 1.45) => {
    const x = clamp(t);
    const c3 = overshoot + 1;
    return 1 + c3 * Math.pow(x - 1, 3) + overshoot * Math.pow(x - 1, 2);
  },
};

Object.assign(_EasingBase, {
  out: _EasingBase.easeOutCubic,
  easeOut: _EasingBase.easeOutCubic,
  cubicOut: _EasingBase.easeOutCubic,
  outCubic: _EasingBase.easeOutCubic,
  quadOut: _EasingBase.easeOutQuad,
  outQuad: _EasingBase.easeOutQuad,
  quartOut: _EasingBase.easeOutQuart,
  quintOut: _EasingBase.easeOutQuint,
  expoOut: _EasingBase.easeOutExpo,
  backOut: _EasingBase.easeOutBack,
  outBack: _EasingBase.easeOutBack,
  inCubic: _EasingBase.easeInCubic,
  cubicIn: _EasingBase.easeInCubic,
  inOut: _EasingBase.easeInOutCubic,
  easeInOut: _EasingBase.easeInOutCubic,
  inOutCubic: _EasingBase.easeInOutCubic,
  cubicInOut: _EasingBase.easeInOutCubic,
});

export const Easing = new Proxy(_EasingBase, {
  get(target, prop) {
    if (prop in target) return target[prop];
    if (typeof prop === "string") return target.easeOutCubic;
    return undefined;
  },
});

/**
 * Analytical damped harmonic oscillator spring (0 -> 1 over elapsed seconds `dt`).
 * Unlike CSS approximations, this obeys real mass-spring-damper physics at any FPS.
 */
export function spring(dt, { stiffness = 190, damping = 20, mass = 1, velocity = 0 } = {}) {
  if (dt <= 0) return 0;
  const w0 = Math.sqrt(stiffness / mass);
  const zeta = damping / (2 * Math.sqrt(stiffness * mass));
  if (zeta < 1) {
    const wd = w0 * Math.sqrt(1 - zeta * zeta);
    const env = Math.exp(-zeta * w0 * dt);
    const cos = Math.cos(wd * dt);
    const sin = Math.sin(wd * dt);
    const b = (zeta * w0 - velocity) / wd;
    return 1 - env * (cos + b * sin);
  }
  const env = Math.exp(-w0 * dt);
  return 1 - env * (1 + (w0 - velocity) * dt);
}

/**
 * Staggered progress for item `index` starting at `start + index * step`.
 */
export function stagger(t, index, start, step = 0.08, duration = 0.55, easeFn = Easing.easeOutCubic) {
  const local = (t - (start + index * step)) / Math.max(0.001, duration);
  return easeFn(clamp(local, 0, 1));
}

/**
 * Spring stagger helper using elapsed seconds since item start.
 */
export function springStagger(t, index, start, step = 0.09, springCfg = {}) {
  const dt = t - (start + index * step);
  if (dt <= 0) return 0;
  return spring(dt, springCfg);
}

/**
 * Scene window helper with smooth enter/exit envelopes.
 */
export function sceneWindow(t, start, end, fadeIn = 0.35, fadeOut = 0.35) {
  const active = t >= start && t < end;
  const localT = Math.max(0, t - start);
  const duration = Math.max(0.001, end - start);
  const p = clamp((t - start) / duration, 0, 1);
  const enter = fadeIn > 0 ? Easing.easeOutCubic(clamp((t - start) / fadeIn, 0, 1)) : 1;
  const exit = fadeOut > 0 ? Easing.easeInCubic(clamp((end - t) / fadeOut, 0, 1)) : 1;
  const alpha = active ? Math.min(enter, exit) : 0;
  return { active, localT, duration, p, enter, exit, alpha };
}

/**
 * Mulberry32 deterministic PRNG from integer or string seed.
 */
export function hashSeed(seed) {
  if (typeof seed === "number") return seed >>> 0;
  const s = String(seed);
  let h = 2166136261 >>> 0;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function createRng(seed = 42) {
  let a = hashSeed(seed) || 1;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Deterministic 2D value/gradient smooth noise in [-1, 1].
 */
export function noise2D(x, y, seed = 1337) {
  const s = hashSeed(seed);
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const xf = x - xi;
  const yf = y - yi;

  const hash2 = (ix, iy) => {
    let h = (Math.imul(ix, 374761393) + Math.imul(iy, 668265263) + s) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 2147483648 - 1;
  };

  const u = xf * xf * (3 - 2 * xf);
  const v = yf * yf * (3 - 2 * yf);
  const n00 = hash2(xi, yi);
  const n10 = hash2(xi + 1, yi);
  const n01 = hash2(xi, yi + 1);
  const n11 = hash2(xi + 1, yi + 1);
  return lerp(lerp(n00, n10, u), lerp(n01, n11, u), v);
}

/**
 * Hex / RGBA color utilities.
 */
export function withAlpha(hex, alpha = 1) {
  const a = clamp(alpha, 0, 1);
  if (hex.startsWith("rgba(")) {
    return hex.replace(/,[^,]+\)$/, `, ${a})`);
  }
  if (hex.startsWith("rgb(")) {
    return hex.replace("rgb(", "rgba(").replace(")", `, ${a})`);
  }
  let c = hex.replace("#", "");
  if (c.length === 3) {
    c = c[0] + c[0] + c[1] + c[1] + c[2] + c[2];
  }
  const num = parseInt(c.slice(0, 6), 16);
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;
  return `rgba(${r}, ${g}, ${b}, ${a})`;
}

export function lerpColor(hexA, hexB, t) {
  const parse = (h) => {
    let c = h.replace("#", "");
    if (c.length === 3) c = c[0] + c[0] + c[1] + c[1] + c[2] + c[2];
    const n = parseInt(c.slice(0, 6), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  };
  const [r1, g1, b1] = parse(hexA);
  const [r2, g2, b2] = parse(hexB);
  const k = clamp(t, 0, 1);
  const r = Math.round(lerp(r1, r2, k));
  const g = Math.round(lerp(g1, g2, k));
  const b = Math.round(lerp(b1, b2, k));
  return `rgb(${r}, ${g}, ${b})`;
}

export function formatCompact(value, decimals = 1) {
  const abs = Math.abs(value);
  const sign = value < 0 ? "-" : "";
  if (abs >= 1e9) return `${sign}${(abs / 1e9).toFixed(decimals)}B`;
  if (abs >= 1e6) return `${sign}${(abs / 1e6).toFixed(decimals)}M`;
  if (abs >= 1e3) return `${sign}${(abs / 1e3).toFixed(decimals)}K`;
  return `${sign}${decimals > 0 ? abs.toFixed(decimals) : Math.round(abs)}`;
}

export function formatNumber(value, decimals = 0) {
  const fixed = Number(value).toFixed(decimals);
  const [intPart, decPart] = fixed.split(".");
  const withCommas = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return decPart !== undefined ? `${withCommas}.${decPart}` : withCommas;
}
