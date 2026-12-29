/**
 * The character sheet of a short, from projects/<name>/cast.js:
 *   1. Renders each view (poses & macro close-ups) separately at high resolution into out/cast-panels/
 *   2. Saves locked seed, style_prefix & negative_prompt into out/cast-panels/manifest.json
 *   3. Stitches the final contact sheet with crisp non-clipping labels & silhouettes via core/scripts/stitch-cast.py
 */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { REPO_ROOT, startStaticServer } from '../render/server.mjs';
import { launchHeadlessBrowser } from '../render/browser.mjs';

/** The places where a body goes wrong. Each needs a close-up, or a reason in none, like none:{foot:'he has no feet'}. */
export const PARTS = ['face', 'shoulder', 'hand', 'foot'];

const slug = s => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'panel';

function readStyleAnchor() {
  const file = path.join(REPO_ROOT, 'core', 'stories', 'style-anchor.json');
  if (!fs.existsSync(file)) return { defaultSeed: 420719, style_prefix: '', negative_prompt: '' };
  return JSON.parse(fs.readFileSync(file, 'utf8'));
}

/** What is missing from a cast list, in plain words. poses are {name}, closeups {part,pose,at,r}. */
export function castProblems(cast) {
  if (!Array.isArray(cast) || !cast.length) return ['cast.js needs: export const cast=[{name, counts, poses, closeups}]'];
  return cast.flatMap((who, i) => {
    const name = who.name || `Character ${i + 1}`, poses = who.poses ?? [], closeups = who.closeups ?? [], say = [];
    if (!who.name) say.push('needs a name');
    if (!who.counts) say.push('needs counts, like "four fingers and a thumb". The critic counts them');
    if (poses.length < 3) say.push('needs three poses or more: at ease, the furthest reach, and the hardest moment of this short');
    poses.forEach((p, n) => { if (!p.name || typeof p.draw !== 'function') say.push(`pose ${n + 1} needs a name and draw(c)`); });
    for (const part of PARTS) if (!closeups.some(z => String(z.part).startsWith(part)) && !who.none?.[part]) say.push(`needs a close-up of a ${part}, or none:{${part}:'why not'}`);
    closeups.forEach((z, n) => {
      if (!poses.some(p => p.name === z.pose)) say.push(`close-up ${n + 1} names the pose "${z.pose}", which isn't there`);
      if (!Array.isArray(z.at) || z.at.length !== 2 || !z.at.every(Number.isFinite) || !(z.r > 0)) say.push(`close-up ${n + 1} needs at:[x,y] and r, in the pose's own units`);
    });
    return say.map(x => `${name}: ${x}`);
  });
}

/** Runs in the page: renders each pose & closeup separately at high resolution and returns PNG data URLs. */
async function renderPanels({ url, w }) {
  const { cast } = await import(url);
  const sheet = (W, H = W) => {
    const o = document.createElement('canvas');
    o.width = W;
    o.height = H;
    return o.getContext('2d', { willReadFrequently: true });
  };
  const paint = (c, pose, k, x, y) => {
    c.save();
    c.scale(k, k);
    c.translate(-x, -y);
    pose.draw(c);
    c.restore();
  };
  const N = 1600, k0 = 0.25, probe = sheet(N);
  const room = pose => {
    probe.clearRect(0, 0, N, N);
    paint(probe, pose, k0, -3200, -4200);
    const d = probe.getImageData(0, 0, N, N).data;
    let a = N, b = N, p = -1, q = -1;
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        if (d[(y * N + x) * 4 + 3] > 60) {
          if (x < a) a = x;
          if (x > p) p = x;
          if (y < b) b = y;
          if (y > q) q = y;
        }
      }
    }
    return p < 0 ? null : { x: a / k0 - 3200, y: b / k0 - 4200, w: (p - a + 1) / k0, h: (q - b + 1) / k0 };
  };
  const small = sheet(48);
  const problems = [];
  const characters = [];

  for (const who of cast) {
    const entry = {
      name: who.name,
      subtitle: who.subtitle || 'CHARACTER DESIGN SHEET',
      counts: who.counts + Object.entries(who.none ?? {}).map(([part, why]) => ` · no ${part}: ${why}`).join(''),
      seed: who.seed ?? null,
      style_prefix: who.style_prefix ?? null,
      negative_prompt: who.negative_prompt ?? null,
      poses: [],
      closeups: [],
    };
    for (const pose of who.poses) {
      const b = room(pose);
      if (!b) { problems.push(`${who.name}: the pose "${pose.name}" draws nothing`); continue; }
      const m = 0.06 * Math.max(b.w, b.h), bw = b.w + 2 * m, bh = b.h + 2 * m;
      const k = Math.min(w / bw, (1.25 * w) / bh);
      const c = sheet(Math.ceil(bw * k), Math.ceil(bh * k));
      paint(c, pose, k, b.x - m, b.y - m);
      entry.poses.push({ label: pose.name, dataUrl: c.canvas.toDataURL('image/png') });
    }
    for (const { part, pose: name, at: [x, y], r } of who.closeups) {
      const target = who.poses.find(p => p.name === name);
      const c = sheet(w), k = w / (2 * r);
      paint(c, target, k, x - r, y - r);
      small.clearRect(0, 0, 48, 48);
      small.drawImage(c.canvas, 0, 0, 48, 48);
      const d = small.getImageData(0, 0, 48, 48).data;
      let n = 0;
      for (let i = 3; i < d.length; i += 4) n += d[i] > 60;
      if (n < 48 * 48 * 0.08) problems.push(`${who.name}: the close-up of the ${part} in "${name}" is almost empty. Move its at`);
      entry.closeups.push({ label: `${part}, ${name}`, dataUrl: c.canvas.toDataURL('image/png') });
    }
    characters.push(entry);
  }
  return { characters, problems };
}

/** Draws cast.js at url (from the repo root, like /projects/x/cast.js), saves high-res panels, and stitches file with Pillow. */
export async function saveCast(url, file, { w = 1024 } = {}) {
  const srv = await startStaticServer();
  let browser;
  const stop = list => { throw Error(`Fix these in cast.js:\n${list.map(x => `- ${x}`).join('\n')}`); };
  const panelsDir = path.join(path.dirname(file), 'cast-panels');
  fs.mkdirSync(panelsDir, { recursive: true });
  const anchor = readStyleAnchor();

  try {
    browser = await launchHeadlessBrowser();
    const page = await browser.newPage({ viewport: { width: 1280, height: 960 } });
    await page.goto(`${srv.baseUrl}/core/stories/cast-page.html`);
    const listed = await page.evaluate(async url => {
      const { cast } = await import(url);
      return Array.isArray(cast)
        ? cast.map(({ poses, ...rest }) => ({ ...rest, poses: (poses ?? []).map(p => ({ name: p.name, draws: typeof p.draw === 'function' })) }))
        : null;
    }, url).catch(e => stop([e.message.split('\n')[0]]));
    const wrong = castProblems(listed?.map(who => ({ ...who, poses: who.poses.map(p => ({ name: p.name, draw: p.draws ? () => {} : null })) })));
    if (wrong.length) stop(wrong);

    const { characters, problems } = await page.evaluate(renderPanels, { url, w }).catch(e => stop([e.message.split('\n')[0]]));

    const manifest = {
      width: 1920,
      style_prefix: anchor.style_prefix,
      negative_prompt: anchor.negative_prompt,
      referenceSheet: anchor.referenceSheet,
      characters: [],
    };
    for (const ch of characters) {
      const cSlug = slug(ch.name);
      const outCh = {
        name: ch.name,
        subtitle: ch.subtitle,
        counts: ch.counts,
        seed: ch.seed ?? anchor.defaultSeed,
        style_prefix: ch.style_prefix ?? anchor.style_prefix,
        negative_prompt: ch.negative_prompt ?? anchor.negative_prompt,
        poses: [],
        closeups: [],
      };
      ch.poses.forEach((p, i) => {
        const fname = `${cSlug}-pose-${i + 1}-${slug(p.label)}.png`;
        fs.writeFileSync(path.join(panelsDir, fname), Buffer.from(p.dataUrl.split(',')[1], 'base64'));
        outCh.poses.push({ label: p.label, file: fname });
      });
      ch.closeups.forEach((cu, i) => {
        const fname = `${cSlug}-closeup-${i + 1}-${slug(cu.label)}.png`;
        fs.writeFileSync(path.join(panelsDir, fname), Buffer.from(cu.dataUrl.split(',')[1], 'base64'));
        outCh.closeups.push({ label: cu.label, file: fname });
      });
      manifest.characters.push(outCh);
    }

    const manifestPath = path.join(panelsDir, 'manifest.json');
    fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + '\n');

    execFileSync('python3', [path.join(REPO_ROOT, 'core', 'scripts', 'stitch-cast.py'), '--manifest', manifestPath, '--out', file], {
      stdio: 'inherit',
    });

    if (problems.length) stop([...problems, `The sheet so far: ${file}`]);
    return listed.map(who => who.name);
  } finally {
    await browser?.close();
    await srv.close();
  }
}
