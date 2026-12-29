#!/usr/bin/env node
/**
 * explainer-video · core/studio/server.mjs
 * Mobile-first Explainer Studio Web UI + Prompt-to-MP4 API server.
 * Render.com ready: binds 0.0.0.0:$PORT, exposes /healthz, supports GEMINI_API_KEY
 * (env or per-request header) and optional STUDIO_PASSWORD basic auth.
 */

import { DEFAULT_STYLE, TAISHO_TITLE, TAISHO_GUIDE, TAISHO_ART, checkTaishoScene } from './taisho-style.mjs';
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { REPO_ROOT, resolvePythonBin, startStaticServer } from "../render/server.mjs";
import { launchHeadlessBrowser, resolveTargetUrl } from "../render/browser.mjs";
import { captureFrame } from '../render/capture-frame.mjs';
import { isPublishedVideo, orderVideos } from './video-library.mjs';
import { ECONOMY } from '../runtime/economy.js';
import { settings as voiceSettings } from '../audio/elevenlabs.mjs';
import { storyPaths } from '../scripts/story.mjs';
import { saveStory, storyInfo, makeSheet, makeStoryVideo } from './story-studio.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PROJECTS_DIR = path.join(REPO_ROOT, "projects");
const STYLES_DIR = path.join(REPO_ROOT, "styles");
const STUDIO_REFS_DIR = path.join(__dirname, "references");
const STUDIO_STYLE_REFS = {
  [DEFAULT_STYLE]: path.join(STUDIO_REFS_DIR, "teded-editorial-cutout-ref.html"),
  "casually-minimal-doodle": path.join(PROJECTS_DIR, "kang-dynasty-doodle", "index.html"),
};

const PORT = Number(process.env.PORT || 4173);
const HOST = process.env.HOST || "0.0.0.0";
const STUDIO_PASSWORD = process.env.STUDIO_PASSWORD || "";
import { containerMiB, createRenderQueue } from './render-queue.mjs';
const economy = process.env.RENDER_PROFILE === 'economy';
// Each extra math thread in the sound tools reserves tens of MB.
if (economy) process.env.OPENBLAS_NUM_THREADS ||= '1';
console.log(`[studio] capture profile: ${economy ? 'economy' : 'standard'}`);
const RENDER_SCALE = economy ? String(ECONOMY.scale) : String(process.env.RENDER_SCALE || '1');
const RENDER_FPS = economy ? String(ECONOMY.fps) : '30';
// Without a password, anyone who finds a hosted Studio could spend the owner's voice credits.
const voiceLocked = () => (economy || Boolean(process.env.RENDER)) && !STUDIO_PASSWORD && Boolean(voiceSettings().key);
const RENDER_QUALITY_LABEL = `${Math.round(1080*Number(RENDER_SCALE))}p`;
const SKIP_VISUAL_CRITIQUE = process.env.SKIP_VISUAL_CRITIQUE === "1";

const VOICES = [
  { id: "en-AU-WilliamMultilingualNeural", label: "William, Australian male" },
  { id: "en-GB-RyanNeural", label: "Ryan, Dry British male" },
  { id: "en-US-AndrewNeural", label: "Andrew, Casual American male" },
  { id: "en-US-GuyNeural", label: "Guy, Snappy American male" },
  { id: "en-US-ChristopherNeural", label: "Christopher, Deep American male" },
  { id: "en-US-AriaNeural", label: "Aria, American female" },
  { id: "en-AU-NatashaNeural", label: "Natasha, Australian female" },
];

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".webp": "image/webp",
  ".mp4": "video/mp4",
  ".wav": "audio/wav",
  ".mp3": "audio/mpeg",
  ".srt": "text/plain; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".md": "text/markdown; charset=utf-8",
};

const jobs = new Map();
const enqueue = createRenderQueue((job,err) => {
  logJob(job, `ERROR: ${err.message}`, 'Failed');
  updateProjectMeta(job.projectId, {status:'terminated', error:err.message});
}, containerMiB, sample => console.info('[studio-memory]', JSON.stringify(sample)));

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

function slugify(str) {
  return String(str || "video")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 42) || `video-${Date.now()}`;
}

function listStyles() {
  if (!fs.existsSync(STYLES_DIR)) return [];
  return fs
    .readdirSync(STYLES_DIR, { withFileTypes: true })
    .filter((d) => d.isDirectory() && fs.existsSync(path.join(STYLES_DIR, d.name, "STYLE.md")))
    .map((d) => {
      let title = d.name;
      try {
        const firstLine = fs.readFileSync(path.join(STYLES_DIR, d.name, "STYLE.md"), "utf8").split(/\r?\n/)[0] || "";
        title = firstLine.replace(/^#\s*/, "").trim() || d.name;
      } catch {}
      return { id: d.name, title: d.name === DEFAULT_STYLE ? TAISHO_TITLE : title };
    })
    .sort((a, b) => (a.id === DEFAULT_STYLE ? -1 : b.id === DEFAULT_STYLE ? 1 : a.id.localeCompare(b.id)));
}

function updateProjectMeta(projectId, patch) {
  if (!projectId) return;
  const dir = path.join(PROJECTS_DIR, projectId);
  if (!fs.existsSync(dir)) return;
  const metaPath = path.join(dir, "meta.json");
  let meta = {};
  try { meta = JSON.parse(fs.readFileSync(metaPath, "utf8")); } catch {}
  fs.writeFileSync(metaPath, JSON.stringify({ ...meta, ...patch }, null, 2), "utf8");
}

function getLatestJobForProject(projectId) {
  let latest = null;
  for (const j of jobs.values()) {
    if (j.projectId === projectId) {
      if (!latest || (j.createdAt || 0) > (latest.createdAt || 0)) latest = j;
    }
  }
  return latest;
}

function getProjectSummary(id) {
  const dir = path.join(PROJECTS_DIR, id);
  if (!fs.existsSync(dir) || !fs.statSync(dir).isDirectory()) return null;
  const outDir = path.join(dir, "out");
  let meta = {};
  try {
    meta = JSON.parse(fs.readFileSync(path.join(dir, "meta.json"), "utf8"));
  } catch {}
  let narration = "";
  try {
    narration = fs.readFileSync(path.join(dir, "narration.txt"), "utf8").trim();
  } catch {}
  const mp4s = [];
  const srts = [];
  if (fs.existsSync(outDir)) {
    for (const f of fs.readdirSync(outDir)) {
      const full = path.join(outDir, f);
      const stat = fs.statSync(full, {throwIfNoEntry: false});
      if (!stat?.isFile()) continue;
      if (isPublishedVideo(f, stat.size)) {
        const version = `?v=${stat.mtimeMs}`;
        mp4s.push({
          name: f,
          url: `/projects/${encodeURIComponent(id)}/out/${encodeURIComponent(f)}${version}`,
          downloadUrl: `/download/${encodeURIComponent(id)}/${encodeURIComponent(f)}${version}`,
          sizeMB: +(stat.size / (1024 * 1024)).toFixed(2),
          mtime: stat.mtimeMs,
        });
      } else if (f.endsWith(".srt")) {
        srts.push({
          name: f,
          downloadUrl: `/download/${encodeURIComponent(id)}/${encodeURIComponent(f)}`,
        });
      }
    }
  }
  mp4s.sort((a, b) => b.mtime - a.mtime);
  const stat = fs.statSync(dir);

  const latestJob = getLatestJobForProject(id);
  let renderStatus = "succeeded";
  let renderDetail = "";
  let renderProgress = null;
  let activeJobId = null;

  if (latestJob && ["queued", "running"].includes(latestJob.status)) {
    renderStatus = "rendering";
    renderDetail = latestJob.step || "Rendering...";
    renderProgress = latestJob.progress || 0;
    activeJobId = latestJob.id;
  } else if (latestJob && latestJob.status === "error") {
    renderStatus = "terminated";
    renderDetail = latestJob.error || "Render failed";
  } else if (meta.status === "rendering") {
    renderStatus = "terminated";
    renderDetail = "Job no longer active. Check server logs for the reason.";
  } else if (meta.status === "terminated") {
    renderStatus = "terminated";
    renderDetail = meta.error || "Render terminated";
  } else if (mp4s.length > 0) {
    renderStatus = "succeeded";
  } else if (meta.status === "draft") {
    renderStatus = "draft";
    renderDetail = "The sample sheet is ready for your approval.";
  } else {
    renderStatus = "terminated";
    renderDetail = "No finished MP4 found (render did not complete)";
  }

  return {
    id,
    title: meta.title || id.replace(/-/g, " "),
    description: meta.description || "",
    style: meta.style || "workspace",
    aspect: meta.aspect || "9:16",
    voice: meta.voice || "en-AU-WilliamMultilingualNeural",
    rate: meta.rate || "+8%",
    narration,
    hasIndex: fs.existsSync(path.join(dir, "index.html")),
    story: fs.existsSync(path.join(dir, "story.txt")),
    studioProject: fs.existsSync(path.join(dir, 'meta.json')),
    example: fs.existsSync(path.join(dir, '.studio-example')),
    previewUrl: `/projects/${encodeURIComponent(id)}/index.html`,
    mp4s,
    srts,
    renderStatus,
    renderDetail,
    renderProgress,
    activeJobId,
    updatedAt: latestJob?.updatedAt || mp4s[0]?.mtime || stat.mtimeMs,
  };
}

function listProjects(includeWorkspace = false) {
  ensureDir(PROJECTS_DIR);
  const projects = fs
    .readdirSync(PROJECTS_DIR, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => getProjectSummary(d.name));
  return orderVideos(projects, includeWorkspace);
}

function runProc(cmd, args, onLog) {
  return new Promise((resolve, reject) => {
    const child = spawn(cmd, args, { cwd: REPO_ROOT, windowsHide: true });
    let stdout = "";
    let stderr = "";
    child.stdout.on("data", (d) => {
      const s = d.toString();
      stdout = (stdout+s).slice(-16384);
      if (onLog) onLog(s.trim());
    });
    child.stderr.on("data", (d) => {
      const s = d.toString();
      stderr = (stderr+s).slice(-16384);
      if (onLog && !s.includes("frame=")) onLog(s.trim());
    });
    child.on("error", reject);
    child.on("close", (code, signal) => {
      if (code === 0) resolve({ stdout, stderr });
      else reject(new Error(`${cmd} exited ${signal || code}: ${(stderr || stdout).slice(-600)}`));
    });
  });
}

const DEFAULT_GEMINI_MODEL = "gemini-3.5-flash";
const DEPRECATED_GEMINI_MODELS = new Set(["gemini-2.5-flash", "gemini-2.5-pro"]);

function normalizeGeminiModel(model) {
  const trimmed = String(model || "").trim();
  if (!trimmed || DEPRECATED_GEMINI_MODELS.has(trimmed)) return DEFAULT_GEMINI_MODEL;
  return trimmed;
}

const RETRYABLE_GEMINI_STATUSES = new Set([429, 500, 502, 503, 504]);

async function callGemini({
  apiKey,
  model = DEFAULT_GEMINI_MODEL,
  prompt,
  images = [],
  jsonMode = false,
  temperature = 0.7,
  maxOutputTokens = null,
  onLog = null,
}) {
  const primaryModel = normalizeGeminiModel(model);
  const fallbackModel = primaryModel === "gemini-3.5-flash" ? "gemini-3.5-flash-lite" : "gemini-3.5-flash";
  const parts = [
    ...images.map((img) => ({
      inlineData: {
        mimeType: img.mimeType || "image/jpeg",
        data: img.data,
      },
    })),
    { text: prompt },
  ];
  const body = {
    contents: [{ role: "user", parts }],
    generationConfig: {
      temperature,
      ...(maxOutputTokens ? { maxOutputTokens } : {}),
      ...(jsonMode ? { responseMimeType: "application/json" } : {}),
    },
  };

  const maxAttempts = 4;
  let lastErr = null;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    const activeModel = attempt >= 3 ? fallbackModel : primaryModel;
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(activeModel)}:generateContent?key=${encodeURIComponent(apiKey)}`;
    try {
      const resp = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (!resp.ok) {
        const errText = await resp.text();
        lastErr = new Error(`Gemini API ${resp.status}: ${errText.slice(0, 300)}`);
        if (RETRYABLE_GEMINI_STATUSES.has(resp.status) && attempt < maxAttempts) {
          const delayMs = attempt * 2500;
          const nextModel = attempt + 1 >= 3 ? fallbackModel : primaryModel;
          const switchNote = nextModel !== activeModel ? ` (switching to ${nextModel})` : "";
          if (onLog) onLog(`Gemini API ${resp.status} busy — retrying in ${Math.round(delayMs / 1000)}s${switchNote}...`);
          await new Promise((r) => setTimeout(r, delayMs));
          continue;
        }
        throw lastErr;
      }
      const data = await resp.json();
      const text = data?.candidates?.[0]?.content?.parts?.map((p) => p.text || "").join("") || "";
      if (!text.trim()) throw new Error("Gemini returned an empty response.");
      return text.trim();
    } catch (err) {
      lastErr = err;
      if (attempt < maxAttempts && !String(err.message || "").startsWith("Gemini API 4")) {
        const delayMs = attempt * 2500;
        if (onLog) onLog(`Gemini request error — retrying in ${Math.round(delayMs / 1000)}s...`);
        await new Promise((r) => setTimeout(r, delayMs));
        continue;
      }
      throw err;
    }
  }
  throw lastErr || new Error("Gemini API failed after retries.");
}

function extractHtmlBlock(raw) {
  const fence = raw.match(/```(?:html)?\s*([\s\S]*?)```/i);
  if (fence) return fence[1].trim();
  const idx = raw.search(/<!doctype html|<html/i);
  return idx >= 0 ? raw.slice(idx).trim() : raw.trim();
}

function extractBgmFromHtml(html) {
  const valid = new Set(["editorial_pulse", "minimal_pad", "cyber_grid", "docu_drone", "bento_warm", "finance_drive"]);
  const m = String(html || "").match(/st\.meta\.bgm\s*=\s*["']([a-z0-9_]+)["']/i);
  if (m && valid.has(m[1])) return m[1];
  return "minimal_pad";
}

// The economy queue runs one job at a time. Reuse Studio's Playwright runtime
// instead of starting a second Node process for each QA pass and encode.
async function studioReadcheck(job, target, aspect, houseStyle) {
  if (houseStyle) checkTaishoScene(fs.readFileSync(target, 'utf8'));
  if (!economy) {
    return runProc("node", [path.join(REPO_ROOT, "core/render/readcheck.mjs"), target, "--aspect", aspect],
      line => logJob(job, line));
  }
  const { runReadcheck } = await import("../render/readcheck.mjs");
  const report = await runReadcheck({ target, aspects: [aspect], economy: true });
  const summary = JSON.stringify(report);
  logJob(job, summary);
  if (!report.passed) throw new Error(summary.slice(-600));
}

async function studioRender(target, aspect, outMp4, audioPath, onProgress) {
  // A failed render must not replace the last playable file. Keep the rename on the same volume.
  const pending = `${outMp4}.pending.mp4`;
  await encodeStudioVideo(target, aspect, pending, audioPath, onProgress);
  fs.renameSync(pending, outMp4);
}

async function encodeStudioVideo(target, aspect, outMp4, audioPath, onProgress) {
  if (!economy) {
    return runProc("node", [path.join(REPO_ROOT, "core/render/render-video.mjs"), target,
      "--aspect", aspect, "--fps", RENDER_FPS, "--scale", RENDER_SCALE,
      ...(audioPath ? ["--audio", audioPath] : []), "--out", outMp4], onProgress);
  }
  const { renderExplainer } = await import("../render/render-video.mjs");
  await renderExplainer({ target, aspect, economy: true, outMp4, audioPath, onProgress });
}

async function captureKeyframes(indexHtmlPath, aspect, duration, count = 5) {
  const resolved = resolveTargetUrl(indexHtmlPath, "", REPO_ROOT);
  const srv = await startStaticServer({ rootDir: REPO_ROOT, extraMount: resolved.extraMount });
  let browser;
  const normAspect = aspect === "9:16" ? "9:16" : "16:9";
  const baseW = normAspect === "9:16" ? 1080 : 1920;
  const baseH = normAspect === "9:16" ? 1920 : 1080;
  const frames = [];
  try {
    browser = await launchHeadlessBrowser();
    const context = await browser.newContext({
      viewport: { width: baseW, height: baseH },
      deviceScaleFactor: economy ? ECONOMY.scale : 0.65,
    });
    const page = await context.newPage();
    const extraQ = resolved.extraQuery ? `&${resolved.extraQuery}` : "";
    await page.goto(`${srv.baseUrl}${resolved.urlPath}?aspect=${encodeURIComponent(normAspect)}&capture=1${economy ? '&profile=economy' : ''}${extraQ}`, {
      waitUntil: "networkidle",
      timeout: 25000,
    });
    await page.waitForFunction(() => window.READY === true && typeof window.seekTo === "function", null, {
      timeout: 15000,
    });
    const dur = Math.max(4, Number(duration || 12));
    const timestamps =
      count === 5
        ? [0.15, dur * 0.24, dur * 0.48, dur * 0.72, dur * 0.90]
        : Array.from({ length: count }, (_, i) => ((i + 0.45) / count) * dur);
    for (const rawT of timestamps) {
      const t = Number(Math.max(0.1, Math.min(dur - 0.1, rawT)).toFixed(2));
      await page.evaluate((sec) => window.seekTo(sec), t);
      const buf = await captureFrame(page, { type: "jpeg", quality: 84 }, `Studio review at ${t}s`);
      frames.push({ t, mimeType: "image/jpeg", data: buf.toString("base64") });
    }
    await context.close();
  } finally {
    try { await browser?.close(); }
    finally { await srv.close(); }
  }
  return frames;
}

function extractEventsFromHtml(html) {
  // Fallback default Foley events if parsing fails
  try {
    const m = html.match(/events\s*:\s*(\[[\s\S]*?\])\s*(?:\.map|\n|,|\})/);
    if (m) {
      const arr = JSON.parse(m[1].replace(/(\w+)\s*:/g, '"$1":').replace(/'/g, '"'));
      if (Array.isArray(arr) && arr.length) return arr;
    }
  } catch {}
  return [
    { t: 0.6, sfx: "marker", gain: 0.7 },
    { t: 6.0, sfx: "paper_flip", gain: 0.7 },
    { t: 13.0, sfx: "paper_flip", gain: 0.7 },
    { t: 21.0, sfx: "paper_flip", gain: 0.7 },
    { t: 29.0, sfx: "pop", gain: 0.6 },
  ];
}

function createJob(kind, payload) {
  for (const [id,prev] of jobs) {
    if (jobs.size < 30) break;
    if (prev.finishedAt) jobs.delete(id);
  }
  const id = crypto.randomBytes(6).toString("hex");
  const job = {
    id,
    kind,
    status: "running",
    step: "Starting...",
    progress: 5,
    logs: [],
    projectId: payload.projectId || null,
    result: null,
    error: null,
    createdAt: Date.now(),
    updatedAt: Date.now(),
    finishedAt: null,
  };
  jobs.set(id, job);
  return job;
}

function logJob(job, msg, step = null, progress = null) {
  job.updatedAt = Date.now();
  if (step) job.step = step;
  if (progress !== null) job.progress = progress;
  if (msg) {
    job.logs.push(`[${new Date().toISOString().slice(11, 19)}] ${String(msg).slice(-2048)}`);
    if (job.logs.length > 80) job.logs.shift();
  }
}

function makeRenderLogHandler(job, startPct, endPct) {
  let lastLoggedDecile = -1;
  return (chunk) => {
    for (const rawLine of String(chunk || "").split(/\r?\n/)) {
      const line = rawLine.trim();
      if (!line) continue;
      const m = line.match(/^RENDER_FRAME\s+(\d+)\/(\d+)$/);
      if (m) {
        const cur = Number(m[1]);
        const tot = Math.max(1, Number(m[2]));
        const frac = Math.min(1, cur / tot);
        const framePct = Math.round(frac * 100);
        const overallPct = Math.round(startPct + frac * (endPct - startPct));
        job.progress = Math.max(job.progress || 0, overallPct);
        job.step = `Rendering ${RENDER_QUALITY_LABEL} MP4 (${cur}/${tot} frames · ${framePct}%)`;
        job.updatedAt = Date.now();
        const decile = Math.floor(framePct / 10);
        if (decile > lastLoggedDecile || cur === tot) {
          lastLoggedDecile = decile;
          logJob(job, `Rendered ${cur}/${tot} frames (${framePct}%)`);
        }
      } else {
        logJob(job, line);
      }
    }
  };
}

function buildPlanPrompt({ topic, style, aspect, customNarration = "" }) {
  return `You are an expert short-form explainer video writer.
Write a punchy, straight-to-the-point, retention-first narration script (~30-38 seconds spoken, ~75-100 words total, 3 to 6 short beat paragraphs tailored naturally to the story—do NOT force a rigid 5-act template) in the vibe of style "${style === DEFAULT_STYLE ? TAISHO_TITLE : style}" about:
TOPIC: ${topic}
ASPECT: ${aspect}
OPENING HOOK RULE (STRICT): NEVER start the narration with "How", "If", "Why", "What if", "Everyone thinks", "Most people assume", or "Have you ever wondered" (even if the topic/title uses those words). Hit the viewer with a blunt, shocking 5-8 word paradox, conflict, or concrete claim in the VERY FIRST sentence with ZERO warmup (e.g., "Wolverine's healing factor is slowly killing him.").
OPEN-LOOP PAYOFF & SPECIFIC LORE RECEIPTS RULE (STRICT): Do NOT write a generic summary where the viewer already knows the whole point by second 15! Plant an unanswered curiosity loop in the first 5 seconds, build through 1-2 hyper-specific canon receipts/details (exact comic/movie/historical facts that make viewers say "Wait, is that actually real?"), and WITHHOLD the darkest/wildest final payoff until the final 4-6 seconds so viewers must stay to the end.
HUMAN VOICE / ANTI-AI-CLICHE RULE (STRICT): Write like a real person talking to a sharp friend—NOT a dramatic AI trailer! STRICTLY BAN overused AI tropes and transitions: "Here's the twist", "didn't just X—it Y", "not just X—but Y", "secretly", "most people don't realize", "one truth explains", "forever". NEVER use the "X isn't Y. It's Z." antithesis cadence more than ONCE in the entire script! Vary sentence lengths naturally (mix crisp 3-5 word punches with casual 12-16 word observations) and use concrete details instead of vague hype.
${aspect === "9:16" ? "SHORTS LOOP RULE: Craft the closing sentence so it flows naturally back into the direct opening sentence for a seamless replay loop." : ""}
${customNarration ? `USER PROVIDED SCRIPT (use verbatim as narration): ${customNarration}` : ""}

Return strict JSON with keys:
{
  "slug": "short-kebab-slug",
  "title": "Punchy upload title with #shorts if 9:16",
  "description": "Ready-to-paste description with engaging hook, question, and 6-8 hashtags",
  "narration": "3 to 6 short paragraphs separated by newlines, plain spoken English without stage directions, NEVER starting with How/If/Why/What if"
}`;
}

async function callGeminiImage({ apiKey, prompt, aspect = "9:16", onLog = null }) {
  const models = ["gemini-2.5-flash-image", "gemini-2.0-flash-exp-image-generation"];
  let lastErr = null;
  for (const imgModel of models) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(imgModel)}:generateContent?key=${encodeURIComponent(apiKey)}`;
    const body = {
      contents: [{ role: "user", parts: [{ text: `${prompt}\nAspect ratio: ${aspect}. Strictly NO text, NO captions, NO speech bubbles, NO watermarks.` }] }],
      generationConfig: {
        responseModalities: ["IMAGE", "TEXT"],
      },
    };
    try {
      const resp = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (!resp.ok) {
        const errText = await resp.text();
        lastErr = new Error(`${imgModel} HTTP ${resp.status}: ${errText.slice(0, 220)}`);
        if (onLog) onLog(`Image model ${imgModel} unavailable (${resp.status}) — trying fallback...`);
        continue;
      }
      const data = await resp.json();
      const parts = data?.candidates?.[0]?.content?.parts || [];
      const imgPart = parts.find((p) => p?.inlineData?.data);
      if (!imgPart) {
        lastErr = new Error(`${imgModel} returned no inline image data`);
        continue;
      }
      const mime = imgPart.inlineData.mimeType || "image/png";
      return { mimeType: mime, buffer: Buffer.from(imgPart.inlineData.data, "base64") };
    } catch (err) {
      lastErr = err;
    }
  }
  throw lastErr || new Error("Gemini image generation failed");
}

function buildIllustratedMangaHtml({ projectId, title, duration, bgm = "docu_drone", style, plates, events }) {
  const isTaisho = style === DEFAULT_STYLE || !/doodle|sketch|stick|chalk/i.test(style);
  const platesJson = JSON.stringify(plates);
  const eventsJson = JSON.stringify(events);
  const cutsJson = JSON.stringify(plates.map((p) => ({ start: p.start, end: p.end })));
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${String(title || projectId).replace(/</g, "&lt;")}</title>
</head>
<body>
<script type="module">
import { ExplainerStage } from "/core/runtime/stage.js";
import { TAU, clamp, lerp, Easing } from "/core/runtime/motion.js";
import {
  TAISHO_PAL,
  createTaishoStock,
  drawMangaLayout,
  drawAtmosphereLayer,
  drawChiaroscuroLight,
} from "/core/runtime/taisho-rig.js";
${style === DEFAULT_STYLE ? 'import { drawStudioSubtitles } from "/core/studio/taisho-captions.js";' : ''}
const DURATION = ${duration};
const PLATES = ${platesJson};
const CUTS = ${cutsJson};
const EVENTS = ${eventsJson};

// Preload all illustrated key-art plates BEFORE st.start() so Frame 1 is 100% ready!
const imgs = await Promise.all(
  PLATES.map((p) => new Promise((resolve) => {
    const im = new Image();
    im.onload = () => resolve(im);
    im.onerror = () => resolve(null);
    im.src = p.src;
  }))
);

let captionData = null;
try {
  const resp = await fetch("./out/captions.json");
  if (resp.ok) captionData = await resp.json();
} catch {}

const st = new ExplainerStage({
  id: ${JSON.stringify(projectId)},
  title: ${JSON.stringify(title || projectId)},
  duration: DURATION,
  fps: 30,
  bg: "#120E10",
  chapters: CUTS,
  events: EVENTS,
  music: { preset: ${JSON.stringify(bgm)} }
});
st.meta.bgm = ${JSON.stringify(bgm)};
const c = st.ctx;
const sin = Math.sin, cos = Math.cos;
const stock = createTaishoStock(c, 8191);

function drawCoverImage(im, box, zoom = 1.06, panX = 0, panY = 0, rot = 0) {
  if (!im || !im.naturalWidth) {
    c.fillStyle = TAISHO_PAL.sumi;
    c.fillRect(box.x, box.y, box.w, box.h);
    return;
  }
  const s = Math.max(box.w / im.naturalWidth, box.h / im.naturalHeight) * zoom;
  const dw = im.naturalWidth * s;
  const dh = im.naturalHeight * s;
  const cx = box.x + box.w * 0.5;
  const cy = box.y + box.h * 0.5;
  c.save();
  c.translate(cx + panX, cy + panY);
  if (rot) c.rotate(rot);
  c.drawImage(im, -dw * 0.5, -dh * 0.5, dw, dh);
  c.restore();
}

function drawTornPaperWipe(progress) {
  if (progress <= 0 || progress >= 1) return;
  const edgeX = lerp(-180, st.W + 220, Easing.easeInOutCubic(progress));
  c.save();
  c.fillStyle = TAISHO_PAL.sumi;
  c.beginPath();
  c.moveTo(edgeX - 340, 0);
  for (let y = 0; y <= st.H; y += 52) {
    c.lineTo(edgeX + sin(y * 0.03 + 1.2) * 28 + cos(y * 0.08) * 12, y);
  }
  c.lineTo(edgeX - 340, st.H);
  c.closePath();
  c.fill();
  c.restore();
}

function drawLocalizedCaptionScrim() {
  const y0 = st.isPortrait ? st.H * 0.67 : st.H * 0.73;
  const y1 = st.isPortrait ? st.H * 0.91 : st.H * 0.98;
  const g = c.createLinearGradient(0, y0, 0, y1);
  g.addColorStop(0, "rgba(14, 10, 12, 0)");
  g.addColorStop(0.35, "rgba(14, 10, 12, 0.76)");
  g.addColorStop(0.68, "rgba(14, 10, 12, 0.76)");
  g.addColorStop(1, "rgba(14, 10, 12, 0)");
  c.fillStyle = g;
  c.fillRect(0, y0, st.W, y1 - y0);
}

function drawWoodblockBorder() {
  c.save();
  c.strokeStyle = "rgba(239, 229, 208, 0.34)";
  c.lineWidth = 2.0;
  c.strokeRect(16, 16, st.W - 32, st.H - 32);
  c.lineWidth = 1.0;
  c.strokeRect(24, 24, st.W - 48, st.H - 48);
  c.restore();
}

function overlayPaperGrain() {
  c.save();
  c.globalCompositeOperation = "multiply";
  c.globalAlpha = 0.34;
  c.drawImage(stock.pools, 0, 0, st.W, st.H);
  c.restore();
  c.save();
  c.globalAlpha = 0.68;
  c.drawImage(stock.grain, 0, 0, st.W, st.H);
  c.restore();
  const cx = st.W * 0.5, cy = st.H * 0.44;
  const g = c.createRadialGradient(cx, cy, Math.min(st.W, st.H) * 0.36, cx, cy, Math.hypot(st.W, st.H) * 0.64);
  g.addColorStop(0, "rgba(18, 14, 16, 0)");
  g.addColorStop(1, "rgba(18, 14, 16, 0.42)");
  c.fillStyle = g;
  c.fillRect(0, 0, st.W, st.H);
}

st.start((t) => {
  const idx = CUTS.findIndex((seg) => t >= seg.start && t < seg.end);
  const active = idx >= 0 ? idx : CUTS.length - 1;
  const plate = PLATES[active];
  const im = imgs[active];
  const prevIm = imgs[Math.max(0, active - 1)];
  const dur = Math.max(0.5, plate.end - plate.start);
  const lt = Math.max(0, t - plate.start);
  const p = clamp(lt / dur, 0, 1);
  const ep = Easing.easeOutCubic(p);

  c.save();
  c.fillStyle = TAISHO_PAL.sumi;
  c.fillRect(0, 0, st.W, st.H);

  // Impact camera shake & zoom punch synced to shot impact timestamp
  const hitT = plate.impactAt ?? 0.20;
  const dtHit = lt - hitT;
  if (dtHit >= 0 && dtHit < 0.28) {
    const decay = 1 - dtHit / 0.28;
    c.translate(sin(dtHit * 105) * 14 * decay, cos(dtHit * 118) * 14 * decay);
  }
  const punch = dtHit >= 0 && dtHit < 0.34 ? (1 - dtHit / 0.34) * 0.045 : 0;

  // Smooth 30 fps 2.5D camera choreography per plate
  let zoom = 1.06 + punch, panX = 0, panY = 0, rot = 0;
  if (plate.camera === "zoom_out") {
    zoom = lerp(1.22, 1.04, ep) + punch;
  } else if (plate.camera === "pan_left") {
    zoom = 1.15 + punch; panX = lerp(38, -38, p);
  } else if (plate.camera === "pan_right") {
    zoom = 1.15 + punch; panX = lerp(-38, 38, p);
  } else if (plate.camera === "dutch_push") {
    zoom = lerp(1.06, 1.20, ep) + punch; rot = lerp(-0.045, 0.025, p);
  } else {
    zoom = lerp(1.04, 1.18, ep) + punch;
  }

  const layout = plate.layout || "full_bleed";
  if (layout === "eye_strip_top") {
    drawMangaLayout(c, st.W, st.H, "eye_strip_top", [
      (box) => drawCoverImage(im, box, zoom * 1.55, panX * 0.5, box.h * 0.25, 0),
      (box) => drawCoverImage(im, box, zoom, panX, panY, rot),
    ], { borderCol: TAISHO_PAL.washi, borderW: 5 });
  } else if (layout === "diagonal_duel" && active > 0) {
    drawMangaLayout(c, st.W, st.H, "diagonal_duel", [
      (box) => drawCoverImage(prevIm || im, box, 1.12, -panX * 0.5, 0, 0),
      (box) => drawCoverImage(im, box, zoom, panX, panY, rot),
    ], { borderCol: TAISHO_PAL.washi, borderW: 5 });
  } else if (layout === "inset_cutaway") {
    drawMangaLayout(c, st.W, st.H, "inset_cutaway", [
      (box) => drawCoverImage(im, box, zoom, panX, panY, rot),
      (box) => drawCoverImage(im, box, zoom * 1.65, -panX * 0.8, -40, 0),
    ], { borderCol: TAISHO_PAL.washi, borderW: 5 });
  } else {
    drawCoverImage(im, { x: 0, y: 0, w: st.W, h: st.H }, zoom, panX, panY, rot);
  }

  // Live 30 fps 3-layer parallax atmosphere + chiaroscuro rim light
  const atm = plate.atmosphere || "embers";
  const atmCol = atm === "rain" ? "rgba(239, 229, 208, 0.34)" : atm === "ash" ? TAISHO_PAL.washi : TAISHO_PAL.vermilion;
  drawChiaroscuroLight(c, st.W, st.H, { side: active % 2 === 0 ? "left" : "right", darkness: 0.32, rimCol: "rgba(224, 59, 47, 0.24)" });
  drawAtmosphereLayer(c, st.W, st.H, t, { type: atm, color: atmCol, count: atm === "rain" ? 48 : 30, speed: 1.35 });

  // Impact flash on hook / major hits
  if (Math.abs(lt - hitT) < 0.14) {
    c.save();
    c.globalAlpha = (1 - Math.abs(lt - hitT) / 0.14) * 0.42;
    c.fillStyle = "rgba(224, 59, 47, 0.55)";
    c.fillRect(0, 0, st.W, st.H);
    c.restore();
  }

  if (active > 0 && lt < 0.20) {
    drawTornPaperWipe(lt / 0.20);
  }
  if (active === CUTS.length - 1 && lt > dur - 0.42) {
    drawTornPaperWipe((lt - (dur - 0.42)) / 0.42);
  }

  drawLocalizedCaptionScrim();
  drawWoodblockBorder();
  overlayPaperGrain();
  ${style === DEFAULT_STYLE ? 'drawStudioSubtitles(st, t, captionData);' : `st.drawCaptions(captionData, t, ${isTaisho ? '{ theme: "taisho" }' : "{}"});`}
  c.restore();
});
</script>
</body>
</html>`;
}

async function runGenerateJob(job, opts) {
  const {
    topic,
    style = DEFAULT_STYLE,
    aspect = "9:16",
    renderMode = "procedural",
    voice = "en-AU-WilliamMultilingualNeural",
    rate = "+8%",
    customNarration = "",
    model = DEFAULT_GEMINI_MODEL,
    visualCritique = !SKIP_VISUAL_CRITIQUE,
    apiKey,
  } = opts;

  const pyBin = resolvePythonBin();
  const styleMdPath = path.join(STYLES_DIR, style, "STYLE.md");
  const houseStyle = style === DEFAULT_STYLE;
  const styleMd = houseStyle ? TAISHO_GUIDE : (fs.existsSync(styleMdPath) ? fs.readFileSync(styleMdPath, "utf8") : "");
  if (houseStyle) logJob(job, `Using ${TAISHO_TITLE} (${renderMode}) with series subtitles.`);

  // Step 1: Plan script + Title & Description with Gemini
  logJob(job, `Planning script & upload metadata for "${topic}"...`, "Writing script & metadata", 12);
  const planPrompt = buildPlanPrompt({ topic, style, aspect, customNarration });

  const planRaw = await callGemini({ apiKey, model, prompt: planPrompt, jsonMode: true, onLog: (m) => logJob(job, m) });
  const plan = JSON.parse(planRaw);
  const projectId = `${slugify(plan.slug || topic)}-${Date.now().toString(36).slice(-4)}`;
  job.projectId = projectId;

  const projDir = path.join(PROJECTS_DIR, projectId);
  const outDir = path.join(projDir, "out");
  ensureDir(outDir);

  const narration = (customNarration || plan.narration || "").trim();
  const narrationPath = path.join(projDir, "narration.txt");
  fs.writeFileSync(narrationPath, narration + "\n", "utf8");
  fs.writeFileSync(
    path.join(projDir, "meta.json"),
    JSON.stringify({ title: plan.title, description: plan.description, style, aspect, voice, rate, topic, status: "rendering", error: null }, null, 2),
    "utf8"
  );

  // Step 2: Generate Neural TTS + exact word timestamps
  logJob(job, `Synthesizing voiceover (${voice} @ ${rate})...`, "Generating voiceover", 28);
  const voiceWav = path.join(outDir, "voice.wav");
  const captionsJson = path.join(outDir, "captions.json");
  const captionsSrt = path.join(outDir, "captions.srt");
  await runProc(
    pyBin,
    [
      path.join(REPO_ROOT, "core/audio/tts_align.py"),
      "--script-file",
      narrationPath,
      "--lang",
      "en",
      "--voice",
      voice,
      "--rate",
      rate,
      "--out-wav",
      voiceWav,
      "--out-json",
      captionsJson,
      "--out-srt",
      captionsSrt,
    ],
    (l) => logJob(job, l)
  );

  const capData = JSON.parse(fs.readFileSync(captionsJson, "utf8"));
  const duration = +(Math.max(10, (capData.duration || 30) + 0.35)).toFixed(2);
  const cuesSummary = (capData.cues || []).map((c) => ({ start: c.start, end: c.end, text: c.text }));
  const sceneModel = normalizeGeminiModel(model) === "gemini-3.5-flash-lite" ? "gemini-3.5-flash" : normalizeGeminiModel(model);

  // Deterministically rotate opening shot type per video so the Web UI NEVER repeats close-up faces every time!
  const OPENING_SHOT_TYPES = [
    {
      name: "Iconic Prop in Motion",
      directive: "START SHOT 1 (0.0-2.4s) WITH AN ICONIC PROP/OBJECT IN MOTION (e.g., levitating helmet crackling with energy, cracked artifact, igniting blade, shattered visor or weapon slamming into stone) — DO NOT start with a character's face or close-up portrait!",
    },
    {
      name: "Colossal Scale Low-Angle Wide Shot",
      directive: "START SHOT 1 (0.0-2.4s) WITH A COLOSSAL-SCALE LOW-ANGLE WIDE SHOT (a small lone figure seen from behind/low angle facing a towering fortress, giant sentinel/monument, or looming shadow inside a 1-point perspective world) — DO NOT start with a close-up face!",
    },
    {
      name: "Instant Split-Screen Contrast",
      directive: "START SHOT 1 (0.0-2.4s) WITH AN INSTANT SPLIT-SCREEN CONTRAST (`diagonal_duel` or `vertical_diptych` opposing two rival forces, two worlds, or before-vs-after on frame 1 with an immediate 0.2s clash/flash) — DO NOT start with a single centered face!",
    },
    {
      name: "Over-the-Shoulder Mystery POV",
      directive: "START SHOT 1 (0.0-2.4s) WITH AN OVER-THE-SHOULDER (OTS) MYSTERY SHOT (camera framed tight behind a character's dark shadowed shoulder/cloak looking into a glowing doorway, battlefield, or ominous throne) — DO NOT start with a front-facing close-up face!",
    },
    {
      name: "Rapid Multi-Panel Reveal",
      directive: "START SHOT 1 (0.0-2.6s) WITH A RAPID MULTI-PANEL REVEAL (`shattered_quad` or `triptych_cascade` snapping 3-4 distinct visual clues/props/locations onto the page in rapid succession during the first 2 seconds) — DO NOT start with a single close-up face!",
    },
    {
      name: "Extreme Macro Action / Eye Snap",
      directive: "START SHOT 1 (0.0-2.2s) WITH AN EXTREME MACRO ACTION / EYE SNAP (eyes snapping wide or weapon ripping diagonally across a heavily shadowed chiaroscuro portrait at t = 0.18s with impact shake and embers).",
    },
  ];
  const openerSeed = [...projectId].reduce((acc, ch) => (acc * 31 + ch.charCodeAt(0)) >>> 0, 0);
  const chosenOpener = OPENING_SHOT_TYPES[openerSeed % OPENING_SHOT_TYPES.length];

  const indexHtmlPath = path.join(projDir, "index.html");
  let builtIllustrated = false;

  if (renderMode === "illustrated") {
    try {
      logJob(job, `Planning 6-7 bespoke key-art plates (${chosenOpener.name})...`, "Planning illustrated plates", 38);
      const platePlanPrompt = `You are a Suehiro Maruo / dark motion-manga storyboard director creating a ${aspect} Short (${duration}s) about "${topic}".
${houseStyle ? TAISHO_ART : ''}
Split the narration below into 6 to 7 tightly timed visual cuts covering 0.00s to ${duration}s with ZERO gaps.

MANDATORY OPENING SHOT (${chosenOpener.name}):
${chosenOpener.directive}

Return STRICT JSON:
{
  "bgm": "docu_drone",
  "characterAnchor": "1-sentence locked visual description of the main character's canon costume, hair, and face so every plate looks 100% consistent",
  "plates": [
    {
      "start": 0.0,
      "end": 4.2,
      "layout": "full_bleed | eye_strip_top | diagonal_duel | inset_cutaway",
      "camera": "zoom_in | zoom_out | pan_left | pan_right | dutch_push",
      "atmosphere": "embers | ash | rain | petals",
      "impactAt": 0.18,
      "sfx": "slash | blade_unsheath | crack | heartbeat | sub_drop | paper_flip",
      "imagePrompt": "${houseStyle ? TAISHO_ART + ' No lettering.' : 'Rich, detailed Suehiro Maruo 1920s Taisho manga & Japanese woodblock illustration prompt: aged ivory washi paper, heavy solid sumi-ink black shadows (kuro-beta), 45-degree halftone screentones, muted vintage woodblock pigments, ONE dramatic crimson accent, dynamic 3/4 framing, ZERO text, ZERO speech bubbles.'}"
    }
  ]
}

NARRATION:
${narration}

WORD TIMESTAMPS:
${JSON.stringify(cuesSummary)}`;
      const platePlanRaw = await callGemini({
        apiKey,
        model: sceneModel,
        prompt: platePlanPrompt,
        jsonMode: true,
        temperature: 0.55,
        onLog: (m) => logJob(job, m),
      });
      const platePlan = JSON.parse(platePlanRaw);
      const rawPlates = Array.isArray(platePlan.plates) ? platePlan.plates.slice(0, 8) : [];
      if (rawPlates.length < 3) throw new Error("Plate plan returned too few plates");

      const charAnchor = String(platePlan.characterAnchor || "").trim();
      const builtPlates = [];
      const builtEvents = [];

      for (let i = 0; i < rawPlates.length; i++) {
        const rp = rawPlates[i];
        const pct = Math.round(42 + (i / rawPlates.length) * 26);
        logJob(job, `Generating manga key-art plate ${i + 1}/${rawPlates.length}...`, `Illustrating plate ${i + 1}/${rawPlates.length}`, pct);
        const fullImgPrompt = `${rp.imagePrompt}${charAnchor ? `\nConsistent character appearance: ${charAnchor}` : ""}\nStyle: ${houseStyle ? TAISHO_ART : 'Suehiro Maruo 1920s Taisho ero-guro ink manga & woodblock print, aged ivory washi paper, heavy black sumi-ink kuro-beta shadows, fine G-pen cross-hatching, 45-degree halftone screentones, desaturated vintage pigments, one crimson accent.'} Vertical ${aspect} composition, dramatic cinematic lighting, NO text, NO letters, NO speech bubbles.`;
        const { mimeType, buffer } = await callGeminiImage({
          apiKey,
          prompt: fullImgPrompt,
          aspect,
          onLog: (m) => logJob(job, m),
        });
        const ext = /jpeg|jpg/i.test(mimeType) ? "jpg" : "png";
        const plateName = `plate_${i}.${ext}`;
        fs.writeFileSync(path.join(outDir, plateName), buffer);
        const start = i === 0 ? 0.0 : Number(rp.start ?? builtPlates[i - 1].end);
        const end = i === rawPlates.length - 1 ? duration : Number(rp.end ?? (start + duration / rawPlates.length));
        builtPlates.push({
          start: +start.toFixed(2),
          end: +Math.max(start + 0.8, end).toFixed(2),
          layout: rp.layout || "full_bleed",
          camera: rp.camera || (i % 2 === 0 ? "dutch_push" : "zoom_in"),
          atmosphere: rp.atmosphere || "embers",
          impactAt: Number(rp.impactAt ?? (i === 0 ? 0.18 : 0.25)),
          src: `./out/${plateName}`,
        });
        if (i > 0) builtEvents.push({ t: +start.toFixed(2), sfx: "paper_flip", gain: 0.50 });
        builtEvents.push({
          t: +(start + Number(rp.impactAt ?? (i === 0 ? 0.18 : 0.25))).toFixed(2),
          sfx: rp.sfx || (i === 0 ? "slash" : "sub_drop"),
          gain: i === 0 ? 0.84 : 0.72,
        });
      }

      const html = buildIllustratedMangaHtml({
        projectId,
        title: plan.title || topic,
        duration,
        bgm: platePlan.bgm || "docu_drone",
        style,
        plates: builtPlates,
        events: builtEvents,
      });
      fs.writeFileSync(indexHtmlPath, html, "utf8");
      await studioReadcheck(job, indexHtmlPath, aspect, houseStyle);
      logJob(job, `Illustrated 2.5D Motion-Manga ready (${builtPlates.length} bespoke plates verified)!`, "Illustrated plates verified", 72);
      builtIllustrated = true;
    } catch (imgErr) {
      logJob(job, `Illustrated 2.5D fallback (${imgErr.message.slice(0, 150)}) — seamlessly switching to Procedural Canvas 2D...`, "Falling back to Procedural Canvas", 38);
    }
  }

  if (!builtIllustrated) {
  // Step 2.5: Dynamic Story-Driven Visual Shot Plan synced to exact TTS timestamps
  logJob(job, `Directing dynamic visual shot plan (${duration}s · Opener: ${chosenOpener.name})...`, "Planning visual shots", 37);
  let shotPlan = "";
  try {
    const shotPlanPrompt = `You are a visionary animation director planning a ${aspect} explainer video in style "${style === DEFAULT_STYLE ? TAISHO_TITLE : style}" (${duration}s).
Break the narration below into a DYNAMIC, story-driven visual flow (choose 7 to 10 snappy cuts of 1.8-4.5s each tailored naturally to the story—fastest in the first 10s), with concrete visual beats aligned strictly to the exact TTS timestamps.

MANDATORY OPENING SHOT FOR THIS VIDEO (${chosenOpener.name}):
${chosenOpener.directive}

RULES FOR NON-TEMPLATED CINEMA FLOW:
- FRAME-1 SCROLL-STOPPER (0.0s..0.4s INSTANT HOOK) & 6 OPENING SHOT TYPES: Fire an unmistakable kinetic visual event inside t = 0.0..0.4s (weapon slash, levitating prop igniting, colossal shadow rising, panel snap, or crimson flash) and plan 7-10 snappy cuts (1.8-4.5s each, fastest in the first 10s)! Do NOT default to a close-up face on every video—match the opener to the first 4 words of the script and rotate across: (1) Macro Close-Up/Eye Snap, (2) Iconic Prop in Motion, (3) Colossal Scale Low-Angle Wide Shot, (4) Instant Split-Screen Contrast, (5) Over-the-Shoulder Mystery POV, (6) Rapid Multi-Panel Reveal.
- CINEMATIC MANGA FRAMING (NO STIFF FULL-BODY FRONT-FACING PUPPETS): Prefer monumental waist-up 3/4 shadowed busts, extreme eye close-ups, macro hands/weapons, and 4-6 deg Dutch tilts with always-on parallax embers/rain/ash/petals and heavy chiaroscuro lighting.
- MIX AT LEAST 3 DISTINCT CAMERA LANGUAGES (never just centered medium shots with slow 1.0->1.08x zoom!):
  1. EXTREME MACRO CLOSE-UP -> WIDE PULL-BACK (e.g., a giant expressive eye snapping open or fingers gripping a weapon/artifact filling 80% of the frame, then pulling back to reveal the world).
  2. DIAGONAL MANGA / EDITORIAL MULTI-PANEL SPLIT (2-3 crisp ink-bordered panels on one page—e.g., an intense eye-slit strip across the top + wide dramatic action below).
  3. CONTINUOUS UNBROKEN CAMERA PAN / CRANE GLIDE (sliding horizontally or vertically across one connected world without hard cuts).
  4. RAPID-FIRE CONTRAST CUTS (1.5-2.0s cuts alternating opposing forces/scales).
- NEVER REPEAT OPENING OR FINALE FORMULAS: Do NOT default to "left subject vs right subject in front of a moon" for Act 1 or "centered hero/crest in front of a rising sun over a curved horizon" for the finale! Vary endings (tight eye/silhouette close-up, dramatic iris-out, quiet wide landscape, or diagonal split).
- NEVER use stacked horizontal cards, list boxes, or tables unless comparing literal numbers/rankings.
- Specify exact named characters/props (with canon colors & distinct poses per scene), environment silhouettes, palette, light direction, and transitions.
- Keep output concise (~320-480 words, plain structured text with exact [start..end] timestamps).

TOPIC: ${topic}
STYLE SUMMARY (STYLE.md):
${styleMd.slice(0, 7500)}

NARRATION:
${narration}

WORD TIMESTAMPS:
${JSON.stringify(cuesSummary)}`;
    shotPlan = await callGemini({
      apiKey,
      model: sceneModel,
      prompt: shotPlanPrompt,
      temperature: 0.65,
      maxOutputTokens: 2048,
      onLog: (m) => logJob(job, m),
    });
  } catch (planErr) {
    logJob(job, `Shot plan skipped (${planErr.message.slice(0, 120)}); proceeding directly to scene code.`);
  }

  // Step 3: Generate fresh script-driven deterministic HTML5 Canvas scene
  logJob(job, `Generating deterministic scene HTML (${duration}s)...`, "Authoring scene code", 45);
  const isDoodleStyle = /doodle|sketch|stick|chalk|comic|whiteboard|oversimplified|sam-onella/i.test(style);
  const curatedRefPath = STUDIO_STYLE_REFS[style];
  const styleDemoPath = path.join(STYLES_DIR, style, "demo", "index.html");
  const fallbackRefPath = path.join(PROJECTS_DIR, "kang-dynasty-doodle", "index.html");
  const sampleRefPath =
    curatedRefPath && fs.existsSync(curatedRefPath)
      ? curatedRefPath
      : fs.existsSync(styleDemoPath)
        ? styleDemoPath
        : fallbackRefPath;
  let refSnippet = "";
  if (fs.existsSync(sampleRefPath)) {
    const fullRef = fs.readFileSync(sampleRefPath, "utf8");
    refSnippet = fullRef.length > 46000
      ? fullRef.slice(0, 23000) + "\n// ... (middle omitted for length) ...\n" + fullRef.slice(-21000)
      : fullRef;
  }

  const styleSpecificGuidance = houseStyle ? TAISHO_GUIDE : isDoodleStyle
    ? `   - STYLE-SPECIFIC LOOK (Doodle/Sketch): Explicitly fill a crisp light/white canvas (\`c.fillStyle = "#FFFFFF"; c.fillRect(0, 0, st.W, st.H);\`) unless STYLE.md specifies another paper/chalkboard tone. Use thick 6-9px black ink outlines (#000000), high-contrast yellow (#FAFF0C) or accent header pills, ground lines, and subtle deterministic 4 fps hand-drawn line boil/wobble (const boil = Math.floor(t * 4); tiny +-2px sin offsets).`
    : `   - STYLE-SPECIFIC LOOK (${style}): Faithfully match the exact background color, palette, lighting, typography, paper/surface textures, flat-pigment shadow shapes, and motion language defined in STYLE.md and the curated visual reference below. Do NOT force white backgrounds, thick black comic outlines, or redundant top title banner pills onto non-doodle styles. Always paint the style's background explicitly on every frame.`;

  const scenePrompt = `You are an award-winning HTML5 Canvas / ExplainerStage director crafting a bespoke, broadcast-grade explainer video.
Write a complete, self-contained, richly illustrated deterministic index.html file (aim for studio-grade visual craft — custom offscreen paper/surface textures, dedicated multi-part Bezier helper functions for every character and signature prop, layered parallax cutout environments, lighting & rim highlights, and frame-accurate acting). Do NOT take shortcuts or output bare 3-shape geometric placeholders.

CRITICAL ENGINE & CRAFT REQUIREMENTS:
Every featured person must have a visible role tied to the narration. No anonymous reaction filler or hard caption panels.
${economy ? 'Economy capture: keep logical st.W/st.H and the existing context transform. No canvas resizing, setTransform, pixel reads, offscreen frame buffers, full-screen filters, bloom or motion blur. At most two foreground actors and 40 particles.' : ''}
${isDoodleStyle ? '' : `Taisho imports also allowed from /core/runtime/taisho-rig.js: createCast, drawActor, handoff, drawHarbor. Define cast once outside start: const cast=createCast({keeper:{role:'keeper',purpose:'lights the beacon',hair:'#261d21',tunic:'#36505a',anatomy:{jawWidth:0.85,noseLength:1.1,eyeSpacing:0.93,browDepth:0.6}}}); use story-specific roles only. Reuse drawActor(ctx,cast.keeper,{shot:'body',x,y,scale,t,weight:0.25,grips:{right:0.5}}) with shot 'portrait' for closeups. Body height ~420 units, origin at feet. For a transfer use handoff(progress,fromPoint,contactPoint,toPoint), then use its giver and receiver points as targets.rightHand on opposing actors. drawHarbor(ctx,st,t) only for waterfront settings.`}
1. IMPORTS (STRICT — ONLY THESE VERIFIED SYMBOLS):
${houseStyle ? '   - Also import the Taisho modules specified in the style guide below.' : ''}
   - \`import { ExplainerStage } from "/core/runtime/stage.js";\`
   - \`import { TAU, clamp, lerp, invLerp, remap, smoothstep, smootherstep, Easing, spring, createRng, noise2D } from "/core/runtime/motion.js";\`
   - Valid Easing methods: linear, easeOutQuad, easeOutCubic, easeOutQuart, easeOutQuint, easeOutExpo, easeInCubic, easeInExpo, easeInOutCubic, easeInOutQuart, easeOutBack.
   - Do NOT import Three.js, physical-world.js, or cinema.js — build everything cleanly in pure HTML5 Canvas 2D using \`st.ctx\`, \`st.W\`, \`st.H\`, \`st.isPortrait\`, and \`st.safe\`.
2. STAGE SETUP:
   - Set \`id: "${projectId}"\`, \`duration: ${duration}\`, \`fps: 30\`, \`chapters: CUTS\`, and \`bg\` matching STYLE.md.
   - Set \`st.meta.bgm\` (pick best fit: "minimal_pad", "editorial_pulse", "docu_drone", "cyber_grid", "bento_warm", "finance_drive") and \`st.meta.narration\`.
   - Use \`st.start((t) => { ... })\` (NEVER \`st.run\`) so \`window.READY = true\` fires immediately with zero JS errors.
3. ART STYLE & DYNAMIC SCRIPT-DRIVEN STAGING:
${styleSpecificGuidance}
   - Execute the Beat-by-Beat Visual Shot Plan below faithfully! Every scene, character pose, and prop must directly illustrate the exact spoken words at that timestamp.
   - NEVER default to stacked horizontal cards, list boxes, or tables when the script lists items — stage them as sequential close-ups, physical props entering the world, split-screen cuts, or a panning camera past distinct landmarks.
   - Give every named character unmistakable, CANON-ACCURATE silhouettes, costume colors, facial features, and signature props faithful to their real/fictional counterparts — NEVER recolor a character's canon outfit, belt, skin, hair, or weapon just to match the style's accent palette. Pass character-accurate build ("lean" for Spider-Man/Nightcrawler, "stocky" for Wolverine/brawlers, "athletic" for Cyclops/Cap, "tall_regal" for Magneto/Doom/Thor) and faceShape ("square_rugged", "sharp_angular", "lean_youth", "elder_broad", plus ageLines: true for elders) so characters never share the same mannequin silhouette! STRICT ZERO-POSE-REPEAT RULE: Whenever the same character appears in multiple scenes of a Short, assign a STRICTLY DIFFERENT pose preset from the 12 RIG_POSES ("power_stance", "casting_right", "battle_ready", "kneeling_snap", "walking", "shocked_recoil", "acrobatic_leap", "arms_crossed", "visor_tap", "low_crouch", "pointing_accuse", "wide_claws_down") in EVERY scene (plus varied turn/facing/arm overrides) so NO character EVER reuses the same pose string across two scenes in one video!
   - ICONIC HERO EMBLEMS & SIGNATURE DETAILS: Never leave recognizable superheroes in plain solid-color shirts! Pass torsoOverlayFn: (ctx) => { ... } (and showBelt: false when appropriate) to drawHumanoidRig() to paint signature chest emblems/patterns directly onto the sculpted torso (Spider-Man's black webbing + 8-legged chest spider + blue side panels + webbed mask in hand, Thor's 6 silver Asgardian chest discs, Iron Man's Arc Reactor, Captain America's chest star).
   - COMPLETE FACIAL FEATURES, ZERO MINIMALIST SILHOUETTES, ZERO DISEMBODIED FLOATING HEADS & ZERO GEOMETRIC/CLIPART ANATOMY: Every unmasked character in EVERY scene—including secondary figures, crowds, and triptych strips—MUST be a sculpted illustrated manga character (via drawHumanoidRig or detailed Bezier paths) with distinct eyes, eyebrows, nose, and mouth. NEVER draw minimalist circle-head / rectangle-body black silhouettes even in small panels! NEVER draw a disembodied floating head or mask suspended in mid-air/on a string without a neck, shoulders, and torso (unless the script literally calls for a severed head or discarded mask prop)—even for upside-down hanging characters or tight inset panels, ALWAYS render at least shoulders/torso or the full inverted drawHumanoidRig body! Equally forbidden are geometric/clipart props and anatomical cutaways: NEVER draw fists as roundRects on fillRect forearms, NEVER draw skulls as circles + ovals + triangles, NEVER draw ribs as straight horizontal strokes, and NEVER draw helmets/devices as flat roundRect UI-icon boxes. Import drawAnatomicalFist / drawAnatomicalSkullAndRibs from "/core/runtime/taisho-rig.js" or sculpt multi-segment bezierCurveTo contours with G-pen cross-hatching. Always use a separate beginPath() for each individual eye so no stray line connects the two eyes.
   - REUSABLE ARTICULATED TAISHO MANGA RIG, HAND-DRAWN WASH/LINE-BOIL, RIM LIGHTING, DETAILED BACKDROPS, ACTIVE COMBAT STAGING, 3-PLANE DEPTH, IMPACT JUICE & 8 SCRIPT-DRIVEN LAYOUTS: For illustrated/editorial cutout styles, import { drawHumanoidRig, createTaishoStock, drawGPenStroke, drawMangaSpeedLines, drawEyeStripPanel, drawMangaLayout, MANGA_LAYOUTS, RIG_POSES, TAISHO_PAL, drawMangaBackdrop, drawForegroundParallax, applyImpactJuice, drawImpactOverlay, drawMangaSliceTransition } from "/core/runtime/taisho-rig.js". Pass hatch: stock.hatch, wash: stock.wash (watercolor pigment pooling), rimCol (scene-matched colored comic rim-light edge, e.g., "rgba(224,59,47,0.78)" or "rgba(232,191,98,0.78)"), and a subtle 3/4 turn (e.g. turn: 0.18) to drawHumanoidRig() so characters have 3D comic-book volume, hand-inked G-pen line weights, 7 fps subtle line-boil over silky 30 fps motion, continuous cloth creases (zero puppet joint ovals), sculpted expressions ("stoic", "angry", "smirk", "shocked", "grief", "gritted_teeth", "shouting"), and expressive comic hands ("clenched_fist", "open_splay", "pointing", "web_thwip", "temple_tap")! Ground every panel in a real comic environment using drawMangaBackdrop(c, x, y, w, h, theme, { t, blurPx: 2 }) ("alien_cliffs" | "shattered_ruins" | "storm_lightning" | "tech_vault" | "city_rooftops" | "psychic_abyss") rather than blank gradient voids, and layer drawForegroundParallax(c, st.W, st.H, t, { theme: "rubble" | "rafters" | "smoke_wisps" | "cape_edge" }) for 3-plane depth! ACTIVE COMBAT STAGING RULE: Whenever the script describes a fight, clash, ambush, or dodge, ACTUALLY SHOW BOTH FIGHTERS INTERACTING IN THE SAME FRAME (attacker lunging/slashing/firing + defender dodging/vaulting/parrying/countering with contact sparks, motion arcs, or webs connecting them)—NEVER stage a fight beat as one character swinging or firing into empty air alone! Use applyImpactJuice + drawImpactOverlay on major combat/climax beats (Dutch tilt, micro-shake, 2-frame flash, speed-lines), draw bright energy glows BEHIND character black G-pen ink lines so hair/masks never wash out, and bridge climax cuts with drawMangaSliceTransition(c, st.W, st.H, progress). Use stock.screentoneLight / stock.screentoneDark halftone dot grids + solid sumi-ink beta shadows + desaturated 1920s Taisho woodblock pigments (TAISHO_PAL.lacquerRed, fadedIndigo, tarnishedBrass, darkPine) instead of bright Western comic primaries! Choose a DIFFERENT script-motivated layout for every beat using drawMangaLayout(c, st.W, st.H, layoutId, [...]) from: "full_bleed" (macro/climax), "eye_strip_top" (watching/plotting), "eye_strip_mid" (shock/betrayal), "diagonal_duel" (versus/clash), "vertical_diptych" (parallel worlds/before-after), "triptych_cascade" (3-step timeline/clues), "inset_cutaway" (wide world + hidden prop/hand clue), and "shattered_quad" (chaos/multiverse breaking). NEVER repeat the same layout or background value in two consecutive beats, NEVER repeat the "giant centered moon + flat black floor bar + standing row of characters" formula across beats or videos, and NEVER animate front-facing scissor-kicking puppet walk cycles!
   - STAYED-TO-WATCH RETENTION PLAYBOOK (0.0-0.4s HOOK, 6 OPENING SHOT TYPES, FULL-BLEED 9:16 & CHIAROSCURO): Fire an unmistakable kinetic visual event inside t = 0.0-0.4s and cut every 1.8-3.2s during the first 10 seconds! Do NOT default to a close-up face on every video—match the opening shot to the first 4 words of the script and rotate across 6 distinct openers: (1) Macro Close-Up / Eye Snap, (2) Iconic Prop in Motion (cracked weapon, levitating helmet, igniting blade), (3) Colossal Scale Low-Angle Wide Shot (lone figure before a towering threat/monument), (4) Instant Split-Screen Contrast (vertical_diptych or diagonal_duel), (5) Over-the-Shoulder Mystery POV, and (6) Rapid Multi-Panel Reveal (shattered_quad / triptych_cascade). Prefer monumental 3/4 shadowed bust portraits, extreme eye close-ups, macro hands/props, and 4-6 deg Dutch tilts over symmetrical front-facing full-body puppets. Always layer drawAtmosphereLayer() (3-layer parallax embers/rain/ash/petals) and drawChiaroscuroLight() (heavy side-lit ink shadow + rim glow) from "/core/runtime/taisho-rig.js" so no frame ever feels flat or static, and let drawMangaLayout() fill full-bleed down to 87% height with only a localized dark ink vignette behind the captions (no giant empty 30% black bottom slab!).
   - LORE-MATCHED 1-POINT PERSPECTIVE WORLDS: Use drawPerspectiveStage(c, st.W, st.H, { theme, horizonY, vpX, accentCol, blurPx: 3, stock }) from "/core/runtime/taisho-rig.js" to create deep 3D-like 1-point perspective ink worlds tailored strictly to the topic's lore: "gothic_hall" (Latveria/Sanctum/Moria), "scifi_corridor" (Death Star/Avengers Compound/Wakanda), "city_avenue" (New York/Gotham), "throne_steps" (Throne Rooms/Asgard/Battleworld), "cosmic_bridge" (Multiverse/Bifrost), or "ruined_battlefield" (Endgame ruins/Mustafar/Mordor). Never put mismatched architecture in a lore world!
   - ARCHITECTURAL DEPTH, FULL-BODY LEGS/ARMS & SEAMLESS GROUNDING: Never leave wide shots as empty dark sky over a flat black floor—add atmospheric silhouettes (arches, spires, ridges, nebulae). Every full-body standing character MUST show visible articulated legs, boots/feet planted on the ground, and both arms (split cloaks/tunics around the legs—NEVER draw legless chess-piece cones to the floor!). Give every raised arm an elbow bend + sculpted hand/fingers actually holding props, extend medium/close-up torsos seamlessly into the lower caption ink wash (no floating horizontal torso cutoffs), draw glow blooms BEHIND foreground hands/props so focal details never wash out, and stage two-character scenes with height contrast and 3/4 eye-lines.
4. FULL-FRAME 9:16 COMPOSITION & STRICT ZONE SEPARATION (ZERO OVERLAPS):
   - Support BOTH 16:9 (1920x1080) and 9:16 (1080x1920) natively via \`st.isPortrait\` and \`st.safe\`.
   - STRICT 9:16 VERTICAL ZONES:
     * ${isDoodleStyle ? "Header Zone: y = 130..240px (bold 48-56px header pill). Keep illustration strictly above y = 0.66 * st.H." : "FULL-BLEED 9:16 VISUAL CANVAS: Extend artwork and drawMangaLayout() panels edge-to-edge from y = 0% down to y = 87% of st.H (NO giant 30% empty black bottom slab!). Keep wordless and cinematic (NO redundant boxed chapter/title pills on every act)."}
     * ${houseStyle ? 'Leave clear space for ivory and coral manga subtitles.' : isDoodleStyle ? "Caption Zone: y = 0.74 * st.H to 0.84 * st.H — reserved strictly for st.drawCaptions(captionData, t)." : "Localized Caption Scrim: Paint a soft localized ink vignette (fading cleanly to 0 alpha at both ends) behind y = 67%..91% of st.H so st.drawCaptions(captionData, t, { theme: \"taisho\" }) stays razor-sharp over the full-bleed artwork."}
   - HERO SCALE & MOBILE "SCREEN-POP": On 9:16 (1080x1920), frame main hero figures large (520-720px tall / 65-85% of illustration zone) and focal props 650-880px wide — NEVER draw tiny 100px figures with 40% empty sky above them! Separate foreground characters from backgrounds using shallow depth-of-field blur (\`c.filter = "blur(5px)"\`) on backlit background architecture/crowds, include at least one 2-3s standalone hero prop cutaway (e.g., glowing weapon, mask, artifact) to break character fatigue, add colored light-bounce onto hands holding glowing objects, and use crisp diegetic overlays (camera viewfinder brackets or a single bold stat/location stamp) when the script mentions a broadcast, number, or place.
   - DYNAMIC BOX SIZING & NO EMOJIS: Measure any in-scene pill/label with \`c.measureText(label).width + 48\`, keep text >= 28px bold on 9:16, and NEVER use Unicode emojis in \`fillText\`/\`strokeText\` (draw icons with Canvas paths).
5. CINEMATIC MOTION, FRAME-1 RETENTION HOOK & AUDIO SYNC:
   - SCROLL-STOPPING FIRST FRAMES (t = 0.0..1.5s): On the very first frame (t = 0.0s), the hero subject, dramatic warm-vs-cool contrast, and visual conflict MUST ALREADY be visible at full scale (NEVER fade in from empty sky or start at scale 0), with an immediate kinetic motion/impact beat inside the first 0.0..1.0s to lock viewer retention.
   - ZERO STATIC HOLDS & SNAPPY 9:16 PACING (MAX 5-6s PER SHOT): Never hold a single composition for 10-14 seconds on a Short! Cut to a fresh layout/camera angle every ${aspect === "9:16" ? "3.5-5.5s" : "5.0-7.0s"} and trigger a distinct visual micro-beat every ${aspect === "9:16" ? "2.0-3.0s" : "3.5-5.0s"} (camera punch-in zoom \`1.0 -> 1.09x\`, close-up cut, character gesture, prop reveal, impact shake/flash/sparks).
   - SILKY 30 FPS FLUID MOTION & SPRING GESTURES: Drive all character breathing, cloak billow, eased arm raises/gestures (via Easing.easeOutCubic and spring()), camera push-ins, rain, and particles at full continuous 30 fps (pass continuous lt to drawHumanoidRig — do NOT quantize to 12 fps, which looks choppy!). Keep transitions snappy (0.20-0.25s).
   - Pure deterministic function of \`t\` (NO \`Math.random()\`, NO \`Date.now()\`).
   - Sync \`events: [{ t, sfx, gain }]\` (\`whoosh\`, \`slash\`, \`blade_unsheath\`, \`heartbeat\`, \`crack\`, \`pop\`, \`sub_drop\`, \`paper_flip\`, \`chime\`, \`marker\`, \`riser\`, \`stamp\`) to exact visual impacts and act cuts.
6. STYLE-MATCHED SHORTS-SAFE CAPTIONS:
   - ${houseStyle ? 'Load ./out/captions.json once, then call drawStudioSubtitles(st, t, captionData) last in every frame.' : 'Load ./out/captions.json once and call st.drawCaptions(captionData, t) last in every frame.'}

TOPIC: ${topic}
DURATION: ${duration}s
MANDATORY SHOT 1 OPENER FOR THIS VIDEO (${chosenOpener.name} — OVERRIDES THE REFERENCE FILE'S SHOT 1):
${chosenOpener.directive}
NARRATION:
${narration}

WORD TIMESTAMPS (captions.json):
${JSON.stringify(cuesSummary)}
${shotPlan ? `\nBEAT-BY-BEAT VISUAL SHOT PLAN (FOLLOW THIS CHOREOGRAPHY):\n${shotPlan}\n` : ""}
FULL STYLE GUIDE (STYLE.md):
${styleMd}

VISUAL CRAFT REFERENCE (match this architecture, helper quality, texture, lighting, and Bezier detail):
${refSnippet}

${houseStyle ? TAISHO_GUIDE : ''}
Output ONLY the complete <!doctype html>...</html> file.`;

  const htmlRaw = await callGemini({
    apiKey,
    model: sceneModel,
    prompt: scenePrompt,
    maxOutputTokens: 32768,
    onLog: (m) => logJob(job, m),
  });
  fs.writeFileSync(indexHtmlPath, extractHtmlBlock(htmlRaw), "utf8");

  // Step 4: Dual-aspect Readcheck QA (with up to 2 verified auto-repair passes using sceneModel)
  logJob(job, `Running readcheck QA (${aspect})...`, "Running visual QA", 58);
  let lastQaErr = null;
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      await studioReadcheck(job, indexHtmlPath, aspect, houseStyle);
      lastQaErr = null;
      break;
    } catch (qaErr) {
      lastQaErr = qaErr;
      if (attempt >= 3) break;
      logJob(job, `Readcheck failed (attempt ${attempt}/2), running auto-fix...`, `Auto-fixing scene (${attempt}/2)`, 60 + attempt * 2);
      const fixPrompt = `Fix the following ExplainerStage readcheck QA / JS runtime error in this index.html without simplifying or stripping away the artwork.
Make sure:
- There are ZERO JavaScript syntax or runtime errors.
${houseStyle ? TAISHO_GUIDE : '- Only import verified symbols from "/core/runtime/stage.js" ({ ExplainerStage }) and "/core/runtime/motion.js" ({ TAU, clamp, lerp, invLerp, remap, smoothstep, smootherstep, Easing, spring, createRng, noise2D }).'}
- st.start((t) => { ... }) (NOT st.run) executes cleanly using st.ctx, st.W, and st.H so window.READY becomes true.
- Keep all text inside st.safe with no collisions.
Return ONLY the full fixed <!doctype html>...</html>.

QA ERROR:
${qaErr.message}

CURRENT HTML:
${fs.readFileSync(indexHtmlPath, "utf8")}`;
      const fixedRaw = await callGemini({
        apiKey,
        model: sceneModel,
        prompt: fixPrompt,
        temperature: 0.3,
        maxOutputTokens: 32768,
        onLog: (m) => logJob(job, m),
      });
      fs.writeFileSync(indexHtmlPath, extractHtmlBlock(fixedRaw), "utf8");
    }
  }
  if (lastQaErr) {
    if (houseStyle) checkTaishoScene(fs.readFileSync(indexHtmlPath, "utf8"));
    logJob(job, `Readcheck still reported issues after auto-fix: ${lastQaErr.message.slice(0, 260)}`);
  }

  // Step 4.5: Multimodal Art Director Visual Critique & Polish Pass
  if (visualCritique && !lastQaErr) {
    try {
      logJob(job, "Capturing 5 keyframes for Art Director visual review...", "Inspecting rendered frames", 68);
      const keyframes = await captureKeyframes(indexHtmlPath, aspect, duration, 5);
      if (keyframes.length) {
        const preCritiqueHtml = fs.readFileSync(indexHtmlPath, "utf8");
        const frameLabels = keyframes.map((f, i) => `Image ${i + 1}: t=${f.t}s`).join(", ");
        logJob(job, `Reviewing ${keyframes.length} frames (${frameLabels}) with ${sceneModel}...`, "Polishing visuals (Art Director)", 71);
        const critiquePrompt = `You are a demanding Art Director inspecting ${keyframes.length} rendered keyframes (${frameLabels}) from an ExplainerStage ${aspect} video in style "${style === DEFAULT_STYLE ? TAISHO_TITLE : style}" about "${topic}".

Inspect the attached screenshots carefully against STYLE.md:
Reject unexplained reaction shots, inconsistent face or costume across scales, floating props, and hard subtitle dividers. Keep glyph outlines, not caption panels.
1. Visual craft, canon accuracy & pose variety check: REJECT immediately if named characters have non-canon costume colors/props, if a recurring character repeats the exact same body/arm pose across two scenes, if characters look like geometric trapezoid busts, circles with missing eyes/mouths/necks, or single-arm stick poses, OR if foreground props/anatomy (fists, skulls, ribcages, helmets, emblems) look like primitive geometric clipart (roundRect fists, oval+triangle skulls, straight-line ribs, flat UI-icon boxes). Require distinct poses per scene, varied camera angles (side-profile close-up, low-angle silhouette, 3/4 action shot), organic Bezier anatomy, and continuous woven geometry.
2. Dynamic flow, shot variety & framing: Do the 5 frames show genuinely varied camera scales and compositions (e.g., extreme macro close-up, diagonal multi-panel split, wide environmental pan, dramatic low-angle) rather than 5 identical centered medium shots? On 9:16, do hero visuals fill y = 0%..66% boldly without leaving an empty dark bottom slab?
3. Zero collisions & camera clearance: Does ANY prop, bar, or in-scene label intrude into the bottom Caption Zone (y = 74%..84%) or overlap another label? On 3D/Three.js scenes, reject if a close-up pillar/torso blocks >50% of the frame, if an oversized light beam washes out the frame, or if inactive opacity=0 meshes leave ghost outlines (always enforce mesh.visible = false and AdditiveBlending for beams).
4. Scroll-stopping Frame 1 hook (Image 1 at t=0.15s): Is the VERY FIRST fraction of a second already visually arresting, full-scale, high-contrast, and immediately readable to hold viewer retention (no empty sky, no mid-fade-in, no tiny starting shapes)?
5. Text legibility: Is any label clipped outside its pill/banner or too small to read on mobile?

STYLE.md EXCERPT:
${styleMd.slice(0, 3500)}

If the rendered frames already look 9/10+ with zero overlaps and rich bespoke art matching STYLE.md, reply with ONLY the exact text: APPROVED
Otherwise, rewrite and upgrade the full <!doctype html>...</html> to fix every visual flaw and elevate the illustration quality while preserving all timing, captions (${houseStyle ? 'drawStudioSubtitles' : 'st.drawCaptions'}), and \`events\`. Return ONLY \`APPROVED\` or the complete \`<!doctype html>...</html>\`.

CURRENT HTML:
${preCritiqueHtml}`;
        const critiqueRaw = await callGemini({
          apiKey,
          model: sceneModel,
          prompt: critiquePrompt,
          images: keyframes,
          temperature: 0.4,
          maxOutputTokens: 32768,
          onLog: (m) => logJob(job, m),
        });
        if (!/^\s*APPROVED\s*$/i.test(critiqueRaw)) {
          const polishedHtml = extractHtmlBlock(critiqueRaw);
          if (polishedHtml.includes("ExplainerStage") && polishedHtml.length > 500) {
            fs.writeFileSync(indexHtmlPath, polishedHtml, "utf8");
            try {
              await studioReadcheck(job, indexHtmlPath, aspect, houseStyle);
              logJob(job, "Art Director visual polish passed readcheck!");
            } catch (polishQaErr) {
              logJob(job, `Polished version failed readcheck (${polishQaErr.message.slice(0, 140)}); reverting to verified version.`);
              fs.writeFileSync(indexHtmlPath, preCritiqueHtml, "utf8");
            }
          }
        } else {
          logJob(job, "Art Director approved frames — no polish pass needed.");
        }
      }
    } catch (critErr) {
      logJob(job, `Visual critique skipped (${critErr.message.slice(0, 160)})`);
    }
  }
  } // end if (!builtIllustrated)

  // Step 5: Mix -14 LUFS Master Audio
  logJob(job, "Mixing -14 LUFS audio (voice + Foley + BGM)...", "Mastering -14 LUFS audio", 76);
  const finalHtml = fs.readFileSync(indexHtmlPath, "utf8");
  const eventsPath = path.join(outDir, "events.json");
  const events = extractEventsFromHtml(finalHtml);
  const bgmTrack = extractBgmFromHtml(finalHtml);
  fs.writeFileSync(eventsPath, JSON.stringify(events, null, 2), "utf8");
  const mixWav = path.join(outDir, "mix.wav");
  await runProc(
    pyBin,
    [
      path.join(REPO_ROOT, "core/audio/mix_master.py"),
      "--duration",
      String(duration),
      "--bgm",
      bgmTrack,
      "--events-json",
      eventsPath,
      "--voice",
      voiceWav,
      "--out",
      mixWav,
    ],
    (l) => logJob(job, l)
  );

  // Studio explicitly selects the capture profile; direct local CLI jobs never inherit it.
  logJob(job, `Rendering ${RENDER_QUALITY_LABEL} ${aspect} MP4 at ${RENDER_FPS} fps...`, `Rendering ${RENDER_QUALITY_LABEL} MP4`, 82);
  const tag = aspect === "9:16" ? "9x16" : "16x9";
  const outMp4 = path.join(outDir, `${projectId}-${tag}.mp4`);
  await studioRender(indexHtmlPath, aspect, outMp4, mixWav, makeRenderLogHandler(job, 82, 98));

  updateProjectMeta(projectId, { status: "succeeded", error: null });
  job.status = "done";
  job.progress = 100;
  job.step = "Complete!";
  job.finishedAt = Date.now();
  job.result = getProjectSummary(projectId);
  logJob(job, `Finished rendering ${path.basename(outMp4)}`);
}

async function runRerenderJob(job, opts) {
  const { projectId, aspect = "9:16", voice = "en-AU-WilliamMultilingualNeural", rate = "+8%", narration = null } = opts;
  const projDir = path.join(PROJECTS_DIR, projectId);
  const outDir = path.join(projDir, "out");
  ensureDir(outDir);
  const indexHtmlPath = path.join(projDir, "index.html");
  if (!fs.existsSync(indexHtmlPath)) throw new Error(`Project ${projectId} has no index.html`);
  updateProjectMeta(projectId, { status: "rendering", error: null });

  const pyBin = resolvePythonBin();
  const narrationPath = path.join(projDir, "narration.txt");
  if (typeof narration === "string" && narration.trim()) {
    fs.writeFileSync(narrationPath, narration.trim() + "\n", "utf8");
  }

  let mixWav = path.join(outDir, "mix.wav");
  if (fs.existsSync(narrationPath)) {
    logJob(job, `Generating voiceover (${voice} @ ${rate})...`, "Synthesizing voiceover", 25);
    const voiceWav = path.join(outDir, "voice.wav");
    const captionsJson = path.join(outDir, "captions.json");
    const captionsSrt = path.join(outDir, "captions.srt");
    await runProc(
      pyBin,
      [
        path.join(REPO_ROOT, "core/audio/tts_align.py"),
        "--script-file",
        narrationPath,
        "--lang",
        "en",
        "--voice",
        voice,
        "--rate",
        rate,
        "--out-wav",
        voiceWav,
        "--out-json",
        captionsJson,
        "--out-srt",
        captionsSrt,
      ],
      (l) => logJob(job, l)
    );
    const capData = JSON.parse(fs.readFileSync(captionsJson, "utf8"));
    const duration = +(Math.max(10, (capData.duration || 30) + 0.35)).toFixed(2);

    logJob(job, "Mixing -14 LUFS master audio...", "Mastering audio", 55);
    const htmlSrc = fs.readFileSync(indexHtmlPath, "utf8");
    const eventsPath = path.join(outDir, "events.json");
    if (!fs.existsSync(eventsPath)) {
      fs.writeFileSync(eventsPath, JSON.stringify(extractEventsFromHtml(htmlSrc), null, 2));
    }
    const bgmTrack = extractBgmFromHtml(htmlSrc);
    await runProc(
      pyBin,
      [
        path.join(REPO_ROOT, "core/audio/mix_master.py"),
        "--duration",
        String(duration),
        "--bgm",
        bgmTrack,
        "--events-json",
        eventsPath,
        "--voice",
        voiceWav,
        "--out",
        mixWav,
      ],
      (l) => logJob(job, l)
    );
  }

  logJob(job, `Rendering ${aspect} ${RENDER_QUALITY_LABEL} MP4...`, `Rendering ${RENDER_QUALITY_LABEL} MP4`, 60);
  const tag = aspect === "9:16" ? "9x16" : "16x9";
  const outMp4 = path.join(outDir, `${projectId}-${tag}.mp4`);
  await studioRender(indexHtmlPath, aspect, outMp4, fs.existsSync(mixWav) ? mixWav : null,
    makeRenderLogHandler(job, 60, 98));

  // Update meta.json
  updateProjectMeta(projectId, { aspect, voice, rate, status: "succeeded", error: null });

  job.status = "done";
  job.progress = 100;
  job.step = "Complete!";
  job.finishedAt = Date.now();
  job.result = getProjectSummary(projectId);
  logJob(job, `Finished rendering ${path.basename(outMp4)}`);
}

function finishJob(job, step) {
  job.status = "done";
  job.progress = 100;
  job.step = step;
  job.finishedAt = Date.now();
  job.result = getProjectSummary(job.projectId);
  logJob(job, step);
}

async function runSheetJob(job, p) {
  updateProjectMeta(p.id, { status: "rendering", error: null });
  await makeSheet(p, (msg, step, progress) => logJob(job, msg, step, progress));
  updateProjectMeta(p.id, { status: "draft", error: null });
  finishJob(job, "Sample sheet ready");
}

async function runStoryJob(job, p, code) {
  updateProjectMeta(p.id, { status: "rendering", error: null });
  await makeStoryVideo(p, code, {
    log: (msg, step, progress) => logJob(job, msg, step, progress),
    runProc,
    readcheck: target => studioReadcheck(job, target, "9:16", false),
    encode: (target, out, mix) => encodeStudioVideo(target, "9:16", out, mix, makeRenderLogHandler(job, 30, 95)),
    size: { width: Math.round(1080 * Number(RENDER_SCALE)), height: Math.round(1920 * Number(RENDER_SCALE)), fps: Number(RENDER_FPS) },
  });
  updateProjectMeta(p.id, { status: "succeeded", error: null });
  finishJob(job, "Video ready");
}

const isBusy = id => ["queued", "running"].includes(getLatestJobForProject(id)?.status);

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let raw = "";
    req.on("data", (chunk) => {
      raw += chunk;
      if (raw.length > 2_000_000) reject(new Error("Payload too large"));
    });
    req.on("end", () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch (e) {
        reject(new Error("Invalid JSON body"));
      }
    });
    req.on("error", reject);
  });
}

function sendJson(res, status, obj) {
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" });
  res.end(JSON.stringify(obj));
}

function checkAuth(req, res) {
  if (!STUDIO_PASSWORD) return true;
  const auth = req.headers.authorization || "";
  if (auth.startsWith("Basic ")) {
    const decoded = Buffer.from(auth.slice(6), "base64").toString("utf8");
    const pass = decoded.includes(":") ? decoded.split(":").slice(1).join(":") : decoded;
    if (pass === STUDIO_PASSWORD) return true;
  }
  res.writeHead(401, { "WWW-Authenticate": 'Basic realm="Explainer Studio"' });
  res.end("Authentication required");
  return false;
}

/** Files inside the repository, except hidden ones such as .env (which holds keys) and .git. */
function isPublicFile(file) {
  // The real path also covers Windows short names and links.
  const real = fs.existsSync(file) ? fs.realpathSync.native(file) : file;
  const parts = path.relative(fs.realpathSync.native(REPO_ROOT), real).split(path.sep);
  return !path.isAbsolute(parts.join(path.sep)) && !parts.some(part => part.startsWith("."));
}

function serveFile(req, res, filePath, forceDownload = false) {
  if (!fs.existsSync(filePath) || !fs.statSync(filePath).isFile()) {
    res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Not found");
    return;
  }
  const ext = path.extname(filePath).toLowerCase();
  const mime = MIME_TYPES[ext] || "application/octet-stream";
  const stat = fs.statSync(filePath);
  const headers = {
    "Content-Type": mime,
    "Accept-Ranges": "bytes",
    "Cache-Control": "no-store",
  };
  if (forceDownload) {
    headers["Content-Disposition"] = `attachment; filename="${path.basename(filePath)}"`;
  }

  // Support HTTP Range requests so mobile Safari / Chrome <video> streaming works!
  const range = req.headers.range;
  if (range && ext === ".mp4") {
    const [startStr, endStr] = range.replace(/bytes=/, "").split("-");
    const start = parseInt(startStr, 10);
    const end = endStr ? parseInt(endStr, 10) : stat.size - 1;
    const chunkSize = end - start + 1;
    res.writeHead(206, {
      ...headers,
      "Content-Range": `bytes ${start}-${end}/${stat.size}`,
      "Content-Length": chunkSize,
    });
    fs.createReadStream(filePath, { start, end }).pipe(res);
    return;
  }

  res.writeHead(200, { ...headers, "Content-Length": stat.size });
  fs.createReadStream(filePath).pipe(res);
}

const server = http.createServer(async (req, res) => {
  try {
    const parsed = new URL(req.url || "/", `http://${req.headers.host || "localhost"}`);
    const pathname = decodeURIComponent(parsed.pathname);

    if (pathname === "/healthz") {
      sendJson(res, 200, { ok: true, service: "explainer-studio" });
      return;
    }

    if (!checkAuth(req, res)) return;

    if (pathname === "/" || pathname === "/studio") {
      serveFile(req, res, path.join(__dirname, "index.html"));
      return;
    }

    if (pathname === "/api/config" && req.method === "GET") {
      sendJson(res, 200, {
        hasServerGeminiKey: Boolean(process.env.GEMINI_API_KEY),
        renderQuality: RENDER_QUALITY_LABEL,
        renderFps: Number(RENDER_FPS),
        defaultVoice: "en-AU-WilliamMultilingualNeural",
        defaultRate: "+8%",
        defaultAspect: "9:16",
        defaultStyle: DEFAULT_STYLE,
        voices: VOICES,
        styles: listStyles(),
      });
      return;
    }

    if (pathname === "/api/projects" && req.method === "GET") {
      sendJson(res, 200, { projects: listProjects(parsed.searchParams.get('workspace') === '1') });
      return;
    }

    if (pathname.startsWith("/api/projects/") && req.method === "GET") {
      const id = pathname.slice("/api/projects/".length).split("/")[0];
      const summary = getProjectSummary(id);
      if (!summary) return sendJson(res, 404, { error: "Project not found" });
      sendJson(res, 200, summary);
      return;
    }

    if (pathname === "/api/suggest-titles" && req.method === "POST") {
      const body = await readJsonBody(req);
      const apiKey = process.env.GEMINI_API_KEY || req.headers["x-gemini-api-key"] || body.apiKey || "";
      if (!apiKey) {
        return sendJson(res, 400, {
          error: "Missing GEMINI_API_KEY. Set it in Render Environment Variables or in the Studio Settings tab.",
        });
      }
      const keyword = String(body.keyword || "").trim();
      if (!keyword) {
        return sendJson(res, 400, { error: "Enter a keyword or rough idea first." });
      }
      const aspect = body.aspect || "9:16";
      const style = body.style || DEFAULT_STYLE;
      const model = body.model || DEFAULT_GEMINI_MODEL;
      const prompt = `You are a viral YouTube Shorts & explainer video strategist.
Given this keyword or rough idea: "${keyword}"
Format: ${aspect === "9:16" ? "YouTube Shorts / Reels (30-40s)" : "YouTube Explainer (16:9)"}
Visual vibe: "${style === DEFAULT_STYLE ? TAISHO_TITLE : style}"

Generate 5 distinct, high-CTR, curiosity-driven video title ideas (mixing angles like "What If", "Why X Happened", "Hidden Truth", "How X Actually Works", and "Timeline / Comparison").
Keep each title punchy (under 65 characters, no hashtags) and include a 1-sentence hook explaining the angle.

Return strict JSON:
{
  "titles": [
    { "title": "...", "hook": "..." }
  ]
}`;
      const raw = await callGemini({ apiKey, model, prompt, jsonMode: true });
      const parsedJson = JSON.parse(raw);
      const titles = Array.isArray(parsedJson?.titles) ? parsedJson.titles.slice(0, 6) : [];
      sendJson(res, 200, { titles });
      return;
    }

    if (pathname === "/api/preview-script" && req.method === "POST") {
      const body = await readJsonBody(req);
      const apiKey = process.env.GEMINI_API_KEY || req.headers["x-gemini-api-key"] || body.apiKey || "";
      if (!apiKey) {
        return sendJson(res, 400, {
          error: "Missing GEMINI_API_KEY. Set it in Render Environment Variables or in the Studio Settings tab.",
        });
      }
      const topic = String(body.topic || "").trim();
      if (!topic) {
        return sendJson(res, 400, { error: "Please enter a video topic first." });
      }
      const aspect = body.aspect || "9:16";
      const style = body.style || DEFAULT_STYLE;
      const model = body.model || DEFAULT_GEMINI_MODEL;
      const planRaw = await callGemini({
        apiKey,
        model,
        prompt: buildPlanPrompt({ topic, style, aspect }),
        jsonMode: true,
      });
      const plan = JSON.parse(planRaw);
      sendJson(res, 200, {
        slug: plan.slug || slugify(topic),
        title: plan.title || topic,
        description: plan.description || "",
        narration: String(plan.narration || "").trim(),
      });
      return;
    }

    if (pathname === "/api/generate" && req.method === "POST") {
      const body = await readJsonBody(req);
      const apiKey = process.env.GEMINI_API_KEY || req.headers["x-gemini-api-key"] || body.apiKey || "";
      if (!apiKey) {
        return sendJson(res, 400, {
          error: "Missing GEMINI_API_KEY. Set it in Render Environment Variables or in the Studio Settings tab.",
        });
      }
      if (!body.topic || !String(body.topic).trim()) {
        return sendJson(res, 400, { error: "Please enter a video topic." });
      }
      const job = enqueue(() => createJob('generate', {}), j => runGenerateJob(j,{...body,apiKey}));
      if (!job) return sendJson(res,409,{error:'Render queue full. Try again after the current render.'});
      sendJson(res, 202, { jobId: job.id });
      return;
    }

    if (pathname === "/api/stories" && req.method === "POST") {
      const body = await readJsonBody(req);
      if (body.id && isBusy(body.id)) return sendJson(res, 409, { error: "This story is still being made. Wait for it to finish." });
      let saved;
      try { saved = saveStory(body.text, body.id || null); }
      catch (err) { return sendJson(res, 400, { error: err.message }); }
      const { p, story } = saved;
      const metaPath = path.join(p.dir, "meta.json");
      if (!fs.existsSync(metaPath)) fs.writeFileSync(metaPath, "{}");
      updateProjectMeta(p.id, { title: story.title, style: "story", aspect: "9:16", voice: voiceSettings().key ? "ElevenLabs" : "William", status: "draft", error: null });
      const job = enqueue(() => createJob("sheet", { projectId: p.id }), j => runSheetJob(j, p));
      if (!job) return sendJson(res, 409, { id: p.id, error: "Your story is saved, but another job is waiting. Try again when it finishes." });
      sendJson(res, 202, { id: p.id, jobId: job.id });
      return;
    }

    const storyRoute = pathname.match(/^\/api\/stories\/([a-z0-9][a-z0-9_-]*)(\/make)?$/i);
    if (storyRoute && !storyRoute[2] && req.method === "GET") {
      const info = storyInfo(storyRoute[1]);
      if (!info) return sendJson(res, 404, { error: "That story isn't on this server." });
      sendJson(res, 200, info);
      return;
    }
    if (storyRoute?.[2] && req.method === "POST") {
      const id = storyRoute[1];
      const body = await readJsonBody(req);
      const info = storyInfo(id);
      if (!info) return sendJson(res, 404, { error: "That story isn't on this server." });
      if (isBusy(id)) return sendJson(res, 409, { error: "This story is already being made." });
      if (!info.sheet || info.sheet.code !== body.code) return sendJson(res, 409, { error: "The sample sheet is out of date. Make a new one, then approve it." });
      if (info.sheet.usesCredits && voiceLocked()) return sendJson(res, 403, { error: "Set STUDIO_PASSWORD on the server first. Without it, anyone with this address could spend your ElevenLabs credits." });
      const p = storyPaths(id);
      const job = enqueue(() => createJob("story", { projectId: id }), j => runStoryJob(j, p, body.code));
      if (!job) return sendJson(res, 409, { error: "Another job is waiting. Try again when it finishes." });
      sendJson(res, 202, { jobId: job.id });
      return;
    }

    if (pathname.match(/^\/api\/projects\/[^/]+\/rerender$/) && req.method === "POST") {
      const projectId = pathname.split("/")[3];
      // A plain re-render would replace the story's voice and timing.
      if (fs.existsSync(path.join(PROJECTS_DIR, projectId, "story.txt"))) return sendJson(res, 409, { error: "Open this one in the Story tab to make it again." });
      const body = await readJsonBody(req);
      const job = enqueue(() => createJob('rerender',{projectId}), j => runRerenderJob(j,{...body,projectId}));
      if (!job) return sendJson(res,409,{error:'Render queue full. Try again after the current render.'});
      sendJson(res, 202, { jobId: job.id });
      return;
    }

    if (pathname === "/api/jobs" && req.method === "GET") {
      const list = Array.from(jobs.values())
        .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0))
        .slice(0, 10);
      sendJson(res, 200, { jobs: list });
      return;
    }

    if (pathname.startsWith("/api/jobs/") && req.method === "GET") {
      const id = pathname.slice("/api/jobs/".length);
      const job = jobs.get(id);
      if (!job) return sendJson(res, 404, { error: "Job not found" });
      sendJson(res, 200, job);
      return;
    }

    if (pathname.startsWith("/download/")) {
      const parts = pathname.slice("/download/".length).split("/");
      if (parts.length !== 2) return sendJson(res, 400, { error: "Bad download path" });
      const filePath = path.resolve(PROJECTS_DIR, parts[0], "out", parts[1]);
      if (!filePath.startsWith(path.resolve(PROJECTS_DIR))) {
        res.writeHead(403);
        return res.end("Forbidden");
      }
      serveFile(req, res, filePath, true);
      return;
    }

    // Serve repo static assets (/core, /projects, /styles, /node_modules, /docs)
    const rel = pathname.replace(/^\/+/, "");
    const target = path.resolve(REPO_ROOT, rel);
    if (!isPublicFile(target)) {
      res.writeHead(403);
      return res.end("Forbidden");
    }
    serveFile(req, res, target);
  } catch (err) {
    sendJson(res, 500, { error: err.message });
  }
});

server.listen(PORT, HOST, () => {
  console.log(`Explainer Studio Web UI running at http://${HOST}:${PORT}`);
});
