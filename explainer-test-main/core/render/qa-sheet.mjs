#!/usr/bin/env node
/**
 * explainer-video · core/render/qa-sheet.mjs
 * Fast (~4s) headless Playwright contact-sheet generator for visual QA.
 * Captures keyframe PNGs directly via window.seekTo(t) and tiles them into a
 * single labeled PNG sheet so cinematography-critic can inspect an entire Short
 * in one vision call without rendering a throwaway 720p preview MP4.
 */

import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { startStaticServer, REPO_ROOT, isDirectCliRun, resolvePythonBin } from "./server.mjs";
import { launchHeadlessBrowser, resolveTargetUrl } from "./browser.mjs";
import { captureFrame } from './capture-frame.mjs';

function parseTimes(raw) {
  if (!raw) return null;
  const arr = (Array.isArray(raw) ? raw : String(raw).split(","))
    .map((v) => Number(String(v).trim()))
    .filter((v) => Number.isFinite(v));
  return arr.length ? arr : null;
}

function buildSampleTimes(dur, times, samples) {
  const safeMax = Math.max(0, dur - 0.05);
  const parsed = parseTimes(times);
  if (parsed) {
    return parsed.map((t) => Math.max(0, Math.min(safeMax, t)));
  }
  const count = Math.max(1, Math.floor(Number(samples) || 12));
  if (count === 1) return [Number((dur * 0.5).toFixed(2))];
  if (count >= 4 && dur >= 12) {
    // Pin #01 (0.15s) & #02 (2.9s) so contact sheets always verify whether Shot 1 cut by 2.8s
    const restCount = count - 2;
    const start = Math.min(safeMax, Math.max(5.2, dur * 0.14));
    const end = Math.min(safeMax, dur * 0.96);
    const step = restCount > 1 ? (end - start) / (restCount - 1) : 0;
    const rest = Array.from({ length: restCount }, (_, i) => Number((start + i * step).toFixed(2)));
    return [0.15, Number(Math.min(safeMax, 2.9).toFixed(2)), ...rest];
  }
  const start = dur * 0.04;
  const end = Math.min(safeMax, dur * 0.96);
  const step = (end - start) / (count - 1);
  return Array.from({ length: count }, (_, i) => Number((start + i * step).toFixed(2)));
}

const TILE_PYTHON = String.raw`
import json, math, os, sys
from PIL import Image, ImageChops, ImageDraw, ImageFont, ImageStat

manifest_path = sys.argv[1]
with open(manifest_path, "r", encoding="utf-8") as f:
    meta = json.load(f)

items = meta["items"]
cols = max(1, int(meta["cols"]))
out_path = meta["out"]
gutter = 12
bg = (16, 14, 16)

if not items:
    raise RuntimeError("No captured frames to tile.")

imgs = [Image.open(it["file"]).convert("RGB") for it in items]
cell_w = max(im.width for im in imgs)
cell_h = max(im.height for im in imgs)
rows = math.ceil(len(imgs) / cols)

sheet_w = cols * cell_w + (cols + 1) * gutter
sheet_h = rows * cell_h + (rows + 1) * gutter
sheet = Image.new("RGB", (sheet_w, sheet_h), bg)
draw = ImageDraw.Draw(sheet)
show_shorts_ui = bool(meta.get("showShortsUi"))

font_size = max(16, int(round(cell_w * 0.042)))
ui_font_size = max(12, int(round(cell_w * 0.028)))
font = None
ui_font = None
for font_name in (
    "arial.ttf",
    "C:/Windows/Fonts/arial.ttf",
    "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
    "/System/Library/Fonts/Helvetica.ttc",
):
    try:
        font = ImageFont.truetype(font_name, font_size)
        ui_font = ImageFont.truetype(font_name, ui_font_size)
        break
    except OSError:
        continue
if font is None:
    font = ImageFont.load_default()
if ui_font is None:
    ui_font = font

for idx, (im, it) in enumerate(zip(imgs, items)):
    r = idx // cols
    c = idx % cols
    x = gutter + c * (cell_w + gutter)
    y = gutter + r * (cell_h + gutter)
    if im.size != (cell_w, cell_h):
        im = im.resize((cell_w, cell_h), Image.Resampling.LANCZOS)
    if show_shorts_ui:
        # Faint YouTube Shorts UI safe-zone ghost overlay (contact sheet ONLY — never in MP4!)
        base_rgba = im.convert("RGBA")
        ov = Image.new("RGBA", base_rgba.size, (0, 0, 0, 0))
        od = ImageDraw.Draw(ov)
        rx0 = int(round(cell_w * 0.83))
        rx1 = int(round(cell_w * 0.99))
        ry0 = int(round(cell_h * 0.48))
        ry1 = int(round(cell_h * 0.84))
        od.rectangle([rx0, ry0, rx1, ry1], fill=(80, 210, 255, 26), outline=(80, 210, 255, 115), width=2)
        od.text((rx0 + 6, ry0 + 6), "UI", font=ui_font, fill=(140, 225, 255, 175))
        by0 = int(round(cell_h * 0.85))
        od.line([(0, by0), (cell_w, by0)], fill=(80, 210, 255, 110), width=2)
        im = Image.alpha_composite(base_rgba, ov).convert("RGB")
    sheet.paste(im, (x, y))

    label = f"#{idx + 1:02d}  {it['t']:.1f}s"
    bbox = draw.textbbox((0, 0), label, font=font)
    tw = bbox[2] - bbox[0]
    th = bbox[3] - bbox[1]
    pad_x = max(8, int(round(font_size * 0.45)))
    pad_y = max(5, int(round(font_size * 0.28)))
    px0 = x + 10
    py0 = y + 10
    px1 = px0 + tw + pad_x * 2
    py1 = py0 + th + pad_y * 2
    draw.rectangle([px0, py0, px1, py1], fill=(18, 14, 16), outline=(240, 196, 84), width=2)
    draw.text((px0 + pad_x - bbox[0], py0 + pad_y - bbox[1]), label, font=font, fill=(250, 244, 230))

os.makedirs(os.path.dirname(os.path.abspath(out_path)), exist_ok=True)
sheet.save(out_path, format="PNG")
def _pair_diff(pair):
    if not pair or len(pair) != 2:
        return None
    a = Image.open(pair[0]).convert("RGB")
    b = Image.open(pair[1]).convert("RGB")
    crop_h = max(1, int(round(min(a.height, b.height) * 0.76)))
    crop_w = min(a.width, b.width)
    diff_img = ImageChops.difference(a.crop((0, 0, crop_w, crop_h)), b.crop((0, 0, crop_w, crop_h)))
    val = round(sum(ImageStat.Stat(diff_img).mean) / 3.0, 2)
    a.close()
    b.close()
    return val

hook_cut_diff = _pair_diff(meta.get("hookPair"))
hook_motion_diff = _pair_diff(meta.get("motionPair"))
for im in imgs:
    im.close()
print(json.dumps({"hookCutDiff": hook_cut_diff, "hookMotionDiff": hook_motion_diff}))
`;

export function readAudioTelemetry(absHtml) {
  const capPath = path.join(path.dirname(absHtml), "out", "captions.json");
  const file = path.join(path.dirname(absHtml), 'cinematic-pauses.json');
  const declared = fs.existsSync(file);
  if (!declared && !fs.existsSync(capPath)) return null;
  const pauses = declared ? JSON.parse(fs.readFileSync(file, 'utf8')) : [];
  // held: the silences an approved story asked for with "Pause after"
  const {words, duration, held = []} = JSON.parse(fs.readFileSync(capPath, 'utf8'));
  if (!Array.isArray(words) || !words.length || !Number.isFinite(duration) || duration <= 0) {
    if (declared) throw Error('Cinematic pauses require timed words and duration');
    return null;
  }
  if (!Array.isArray(pauses)) throw Error('cinematic-pauses.json must be an array');
  const ms = t => Math.round(t * 1000);
  const gaps = [];
  let previous = 0;
  for (const [i, {start, end}] of words.entries()) {
    if (!Number.isFinite(start) || !Number.isFinite(end) || start < 0 || (i && start < words[i-1].start) || end <= start || end > duration + 0.01)
      throw Error(`Invalid word timing at word ${i+1}`);
    if (i && ms(start) - ms(previous) > 200)
      gaps.push({kind:'internal', start:ms(previous)/1000, end:ms(start)/1000});
    previous = Math.max(previous, end); // Overlapping word windows are still speech.
  }
  const lead = ms(words[0].start)/1000;
  const tail = Math.max(0, ms(duration) - ms(previous))/1000;
  const gapsOver020s = gaps.length;
  if (tail > 0.20) gaps.push({kind:'tail', start:ms(previous)/1000, end:ms(duration)/1000});
  const intentionalPauses = [];
  for (const {start, end} of held) {
    // Only the silence the story added is excused. What the voice itself left there still counts.
    const index = gaps.findIndex(g => g.start <= start + 0.002 && g.end >= end - 0.002);
    if (index >= 0 && ms(gaps[index].end) - ms(gaps[index].start) - (ms(end) - ms(start)) <= 200)
      intentionalPauses.push({...gaps.splice(index, 1)[0], purpose:'Pause after, in the approved story'});
  }
  for (const pause of pauses) {
    const {start, end, purpose} = pause ?? {};
    const index = gaps.findIndex(g => g.start === start && g.end === end);
    if (index < 0 || ms(end) - ms(start) > 1000 || typeof purpose !== 'string' || !purpose.trim())
      throw Error('Invalid cinematic pause: specify a unique measured gap over 200 ms up to 1 s and its visual purpose');
    intentionalPauses.push({...gaps.splice(index, 1)[0], purpose:purpose.trim()});
  }
  if (lead > 0.08) gaps.unshift({kind:'lead', start:0, end:lead});
  return {duration:ms(duration)/1000, words:words.length, wps:Number((words.length/duration).toFixed(2)),
    lead, tail, gapsOver020s, intentionalPauses, unplannedSilences:gaps, deadAirWarning:gaps.length > 0};
}

export async function buildQaContactSheet({
  target,
  aspect = "9:16",
  times = null,
  samples = 12,
  cols = 4,
  scale = 0.5,
  outPath = null,
  captureShot1 = true,
  showShortsUi = null,
  browserInstance = null,
} = {}) {
  if (!target) {
    throw new Error("Missing target HTML path or style slug.");
  }

  const resolved = resolveTargetUrl(target, "", REPO_ROOT);
  const srv = await startStaticServer({ rootDir: REPO_ROOT, extraMount: resolved.extraMount });
  const ownBrowser = !browserInstance;
  const browser = browserInstance || (await launchHeadlessBrowser());

  const normAspect = String(aspect).replace("x", ":") === "9:16" ? "9:16" : "16:9";
  const baseW = normAspect === "9:16" ? 1080 : 1920;
  const baseH = normAspect === "9:16" ? 1920 : 1080;
  const finalOut = outPath
    ? path.resolve(outPath)
    : path.join(path.dirname(resolved.absHtml), "out", "qa_contact_sheet.png");
  const shot1Out = captureShot1 ? path.join(path.dirname(finalOut), "qa_shot1.png") : null;
  const uiOverlayEnabled = showShortsUi === null ? normAspect === "9:16" : Boolean(showShortsUi);
  const audioTelemetry = readAudioTelemetry(resolved.absHtml);

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "explainer-qa-sheet-"));
  let context = null;
  let shot1Context = null;

  try {
    context = await browser.newContext({
      viewport: { width: baseW, height: baseH },
      deviceScaleFactor: Number(scale) || 0.5,
    });
    const page = await context.newPage();
    const extraQ = resolved.extraQuery ? `&${resolved.extraQuery}` : "";
    const fullUrl = `${srv.baseUrl}${resolved.urlPath}?aspect=${encodeURIComponent(normAspect)}&capture=1${extraQ}`;
    await page.goto(fullUrl, { waitUntil: "networkidle", timeout: 30000 });
    await page.waitForFunction(() => window.READY === true && typeof window.seekTo === "function", null, {
      timeout: 20000,
    });

    const dur = await page.evaluate(() =>
      Number(window.DUR || (window.EXPLAINER_META && window.EXPLAINER_META.duration) || 12)
    );
    const frameTimes = buildSampleTimes(dur, times, samples);

    const items = [];
    for (let i = 0; i < frameTimes.length; i++) {
      const t = frameTimes[i];
      await page.evaluate(
        (sec) =>
          new Promise((resolve) => {
            window.seekTo(sec);
            requestAnimationFrame(() => requestAnimationFrame(resolve));
          }),
        t
      );
      const frameFile = path.join(tmpDir, `frame_${String(i + 1).padStart(2, "0")}.png`);
      await captureFrame(page, { path: frameFile, type: "png", animations: "allow" }, `QA sheet at ${t}s`);
      items.push({ file: frameFile, t });
    }

    let hookPair = null;
    let motionPair = null;
    if (normAspect === "9:16" && dur >= 12) {
      const grabProbe = async (name, sec) => {
        const file = path.join(tmpDir, name);
        await page.evaluate(
          (tVal) =>
            new Promise((resolve) => {
              window.seekTo(tVal);
              requestAnimationFrame(() => requestAnimationFrame(resolve));
            }),
          sec
        );
        await captureFrame(page, { path: file, type: "png", animations: "allow" }, `QA ${name} at ${sec}s`);
        return file;
      };

      const hookAFile = await grabProbe("hook_a.png", 1.0);
      const existingB = items.find((it) => Math.abs(it.t - 2.9) < 0.01);
      const hookBFile = existingB ? existingB.file : await grabProbe("hook_b.png", 2.9);
      hookPair = [hookAFile, hookBFile];

      // Intra-shot motion probe (0.6s vs 2.0s) proves Shot 1 is alive, not a static hold
      const motionAFile = await grabProbe("motion_a.png", 0.6);
      const motionBFile = await grabProbe("motion_b.png", 2.0);
      motionPair = [motionAFile, motionBFile];
    }

    if (captureShot1 && shot1Out) {
      fs.mkdirSync(path.dirname(shot1Out), { recursive: true });
      shot1Context = await browser.newContext({
        viewport: { width: baseW, height: baseH },
        deviceScaleFactor: 1,
      });
      const s1Page = await shot1Context.newPage();
      await s1Page.goto(fullUrl, { waitUntil: "networkidle", timeout: 30000 });
      await s1Page.waitForFunction(() => window.READY === true && typeof window.seekTo === "function", null, {
        timeout: 20000,
      });
      const shot1T = Math.min(Math.max(0, dur - 0.05), 0.20);
      await s1Page.evaluate(
        (tVal) =>
          new Promise((resolve) => {
            window.seekTo(tVal);
            requestAnimationFrame(() => requestAnimationFrame(resolve));
          }),
        shot1T
      );
      await captureFrame(s1Page, { path: shot1Out, type: "png", animations: "allow" }, `opening at ${shot1T}s`);
      await shot1Context.close().catch(() => {});
      shot1Context = null;
    }

    const manifestPath = path.join(tmpDir, "manifest.json");
    fs.writeFileSync(
      manifestPath,
      JSON.stringify({
        items,
        cols: Number(cols) || 4,
        out: finalOut,
        hookPair,
        motionPair,
        showShortsUi: uiOverlayEnabled,
      }),
      "utf-8"
    );

    const pythonBin = resolvePythonBin({ imaging: true });
    const pyOut = execFileSync(pythonBin, ["-c", TILE_PYTHON, manifestPath], {
      stdio: ["ignore", "pipe", "pipe"],
      encoding: "utf-8",
      windowsHide: true,
    });
    let hookCutDiff = null;
    let hookMotionDiff = null;
    try {
      const parsedPy = JSON.parse(String(pyOut || "").trim());
      if (typeof parsedPy.hookCutDiff === "number") hookCutDiff = parsedPy.hookCutDiff;
      if (typeof parsedPy.hookMotionDiff === "number") hookMotionDiff = parsedPy.hookMotionDiff;
    } catch (_) {
      hookCutDiff = null;
      hookMotionDiff = null;
    }
    const hookHoldWarning = hookCutDiff !== null && hookCutDiff < 16;
    const hookStaticWarning = hookMotionDiff !== null && hookMotionDiff < 2.2;

    return {
      ok: true,
      out: finalOut,
      shot1Out,
      aspect: normAspect,
      duration: Number(dur.toFixed(2)),
      frames: frameTimes.length,
      times: frameTimes.map((v) => Number(v.toFixed(2))),
      hookCutDiff,
      hookHoldWarning,
      hookMotionDiff,
      hookStaticWarning,
      audioTelemetry,
    };
  } finally {
    if (shot1Context) {
      await shot1Context.close().catch(() => {});
    }
    if (context) {
      await context.close().catch(() => {});
    }
    if (ownBrowser) {
      await browser.close().catch(() => {});
    }
    await srv.close().catch(() => {});
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

function parseCliArgs(argv) {
  const opts = {
    target: null,
    aspect: "9:16",
    times: null,
    samples: 12,
    cols: 4,
    scale: 0.5,
    outPath: null,
    captureShot1: true,
    showShortsUi: null,
  };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--aspect") opts.aspect = argv[++i];
    else if (a === "--times") opts.times = argv[++i];
    else if (a === "--samples") opts.samples = Number(argv[++i]);
    else if (a === "--cols") opts.cols = Number(argv[++i]);
    else if (a === "--scale") opts.scale = Number(argv[++i]);
    else if (a === "--out") opts.outPath = argv[++i];
    else if (a === "--no-shot1") opts.captureShot1 = false;
    else if (a === "--no-ui-overlay") opts.showShortsUi = false;
    else if (!a.startsWith("-") && !opts.target) opts.target = a;
  }
  return opts;
}

if (isDirectCliRun(import.meta.url)) {
  const opts = parseCliArgs(process.argv.slice(2));
  if (!opts.target) {
    console.error(
      "Usage: node core/render/qa-sheet.mjs <html-or-style> [--aspect 9:16|16:9] [--times 1.2,4.5,...] [--samples 12] [--cols 4] [--scale 0.5] [--out path.png]"
    );
    process.exit(1);
  }
  buildQaContactSheet(opts)
    .then((res) => {
      console.log(JSON.stringify(res, null, 2));
    })
    .catch((err) => {
      console.error(err?.stack || String(err));
      process.exit(1);
    });
}
