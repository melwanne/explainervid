#!/usr/bin/env node
/**
 * explainer-video · bin/cli.mjs
 * Command line for the video engine.
 *
 * Examples:
 *   npx explainer-video render projects/my-video/index.html --aspect 9:16 --out out/my-video.mp4
 *   npx explainer-video studio
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { REPO_ROOT, startStaticServer } from "./render/server.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function printHelp() {
  const { version } = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, "package.json"), "utf-8"));
  console.log(`
  ◆ explainer-video v${version} — Taisho videos and Shorts in pure code

  STUDIO & ENGINE COMMANDS:
    npx explainer-video suggest "<keyword>"             Suggest 5 viral video titles & hooks (requires GEMINI_API_KEY)
    npx explainer-video script "<topic>" [--out f.txt]  Preview/generate the 5-act narration script before rendering
    npx explainer-video status                          Show previous projects and their render status
    npx explainer-video render <file.html> --out a.mp4  Render a video page to MP4
    npx explainer-video studio [--port 4173]            Open the Taisho gallery

  OPTIONS:
    --aspect <ratio>   16:9 (default) | 9:16 | both
    --out <file.mp4>   Output MP4 file path (default: ./out/<name>.mp4)
    --webp <file.webp> Optional looping animated WebP preview
    --fps <number>     Frame rate (default: 30)
    --duration <sec>   Override clip duration in seconds
    --voice            Synthesize neural TTS narration + .srt captions
    --silent           Skip -14 LUFS BGM & Foley audio mastering
`);
}

function getOpt(args, flag, def = null) {
  const idx = args.indexOf(flag);
  return idx >= 0 && idx + 1 < args.length ? args[idx + 1] : def;
}

function sanitizeSlug(str) {
  return String(str || "launch")
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, "-")
    .replace(/^-+|-+$/g, "") || "launch";
}

async function runSuggest(args) {
  const aspect = getOpt(args, "--aspect", "9:16");
  const style = getOpt(args, "--style", "teded-editorial-cutout");
  const model = getOpt(args, "--model", "gemini-3.5-flash-lite");
  const apiKey = process.env.GEMINI_API_KEY || "";
  const keywordParts = [];
  for (let i = 0; i < args.length; i++) {
    if (["--aspect", "--style", "--model"].includes(args[i])) { i++; continue; }
    keywordParts.push(args[i]);
  }
  const keyword = keywordParts.join(" ").trim();
  if (!keyword) {
    console.error("Usage: npx explainer-video suggest \"<keyword>\" [--aspect 9:16|16:9] [--style <id>]");
    process.exit(1);
  }
  if (!apiKey) {
    console.error("Missing GEMINI_API_KEY environment variable.");
    process.exit(1);
  }
  const prompt = `You are a viral YouTube Shorts & explainer video strategist.
Given this keyword or rough idea: "${keyword}"
Format: ${aspect === "9:16" ? "YouTube Shorts / Reels (30-40s)" : "YouTube Explainer (16:9)"}
Visual vibe: "${style}"

Generate 5 distinct, high-CTR, curiosity-driven video title ideas (mixing angles like "What If", "Why X Happened", "Hidden Truth", "How X Actually Works", and "Timeline / Comparison").
Keep each title punchy (under 65 characters, no hashtags) and include a 1-sentence hook explaining the angle.

Return strict JSON:
{
  "titles": [
    { "title": "...", "hook": "..." }
  ]
}`;
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;
  const resp = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      generationConfig: { temperature: 0.7, responseMimeType: "application/json" },
    }),
  });
  if (!resp.ok) {
    const errText = await resp.text();
    console.error(`Gemini API ${resp.status}: ${errText.slice(0, 300)}`);
    process.exit(1);
  }
  const data = await resp.json();
  const raw = data?.candidates?.[0]?.content?.parts?.map((p) => p.text || "").join("") || "";
  const parsed = JSON.parse(raw);
  const titles = Array.isArray(parsed?.titles) ? parsed.titles : [];
  console.log(`\n  ◆ Suggested Titles for "${keyword}" (${aspect} · ${style}):\n`);
  titles.forEach((item, i) => {
    console.log(`  ${i + 1}. ${item.title}`);
    if (item.hook) console.log(`     ${item.hook}`);
  });
  console.log("");
}

async function runScriptPreview(args) {
  const aspect = getOpt(args, "--aspect", "9:16");
  const style = getOpt(args, "--style", "teded-editorial-cutout");
  const model = getOpt(args, "--model", "gemini-3.5-flash-lite");
  const outFile = getOpt(args, "--out", null);
  const apiKey = process.env.GEMINI_API_KEY || "";
  const topicParts = [];
  for (let i = 0; i < args.length; i++) {
    if (["--aspect", "--style", "--model", "--out"].includes(args[i])) { i++; continue; }
    topicParts.push(args[i]);
  }
  const topic = topicParts.join(" ").trim();
  if (!topic) {
    console.error("Usage: npx explainer-video script \"<topic>\" [--aspect 9:16|16:9] [--style <id>] [--out narration.txt]");
    process.exit(1);
  }
  if (!apiKey) {
    console.error("Missing GEMINI_API_KEY environment variable.");
    process.exit(1);
  }
  const prompt = `You are an expert short-form explainer video writer.
Write a punchy, funny, retention-first 5-act narration script (~30-38 seconds spoken, ~75-100 words total, 5 short paragraphs) in the vibe of style "${style}" about:
TOPIC: ${topic}
ASPECT: ${aspect}

Return strict JSON with keys:
{
  "slug": "short-kebab-slug",
  "title": "Punchy upload title with #shorts if 9:16",
  "description": "Ready-to-paste description with engaging hook, question, and 6-8 hashtags",
  "narration": "5 short paragraphs separated by newlines, plain spoken English without stage directions"
}`;
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;
  const resp = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      generationConfig: { temperature: 0.7, responseMimeType: "application/json" },
    }),
  });
  if (!resp.ok) {
    const errText = await resp.text();
    console.error(`Gemini API ${resp.status}: ${errText.slice(0, 300)}`);
    process.exit(1);
  }
  const data = await resp.json();
  const raw = data?.candidates?.[0]?.content?.parts?.map((p) => p.text || "").join("") || "";
  const plan = JSON.parse(raw);
  const narration = String(plan.narration || "").trim();
  const words = narration.split(/\s+/).filter(Boolean).length;
  const estSec = Math.round(words / 2.7);
  console.log(`\n  ◆ Script Preview (${words} words · ~${estSec}s · ${aspect} · ${style})`);
  console.log(`  Title: ${plan.title || topic}\n`);
  console.log(narration);
  console.log("");
  if (outFile) {
    fs.mkdirSync(path.dirname(path.resolve(outFile)), { recursive: true });
    fs.writeFileSync(path.resolve(outFile), narration + "\n", "utf8");
    console.log(`  Saved script to ${outFile}\n`);
  }
}

function runStatus() {
  const projectsDir = path.join(REPO_ROOT, "projects");
  if (!fs.existsSync(projectsDir)) {
    console.log("\n  No projects found.\n");
    return;
  }
  const dirs = fs.readdirSync(projectsDir, { withFileTypes: true }).filter((d) => d.isDirectory());
  if (!dirs.length) {
    console.log("\n  No projects found.\n");
    return;
  }
  console.log(`\n  ◆ Projects (${dirs.length}):\n`);
  for (const d of dirs) {
    const dir = path.join(projectsDir, d.name);
    const outDir = path.join(dir, "out");
    let meta = {};
    try { meta = JSON.parse(fs.readFileSync(path.join(dir, "meta.json"), "utf8")); } catch {}
    const mp4s = fs.existsSync(outDir)
      ? fs.readdirSync(outDir).filter((f) => f.endsWith(".mp4") && !f.endsWith(".silent.mp4"))
      : [];
    const status =
      meta.status === "terminated" ? "TERMINATED" :
      meta.status === "rendering" ? "TERMINATED (incomplete)" :
      mp4s.length > 0 ? "SUCCEEDED" : "TERMINATED (no MP4)";
    console.log(`  • ${d.name.padEnd(28)} [${status}]  ${meta.title || ""}`);
    if (meta.error) console.log(`    Error: ${meta.error}`);
  }
  console.log("");
}

async function runStudio(args) {
  const port = Number(getOpt(args, "--port", "4173"));
  const srv = await startStaticServer({ rootDir: REPO_ROOT, port });
  console.log(`\n  ◆ Taisho gallery live at: ${srv.baseUrl}/core/examples/taisho.html\n  Press Ctrl+C to stop.\n`);
}

async function renderTargetWithOptions(targetSpec, { aspect, fps, duration, outMp4, outWebp, withVoice, silent }) {
  if (!silent && !duration) {
    const { buildCompleteFilm } = await import("./build-film.mjs");
    return buildCompleteFilm({
      target: targetSpec,
      aspect,
      fps,
      outMp4,
      outWebp,
      withVoice,
      skipQa: false,
    });
  }
  const { renderExplainer } = await import("./render/render-video.mjs");
  return renderExplainer({
    target: targetSpec,
    aspect,
    fps,
    duration,
    outMp4,
    outWebp,
  });
}

async function main() {
  const args = process.argv.slice(2);
  if (!args.length || args[0] === "--help" || args[0] === "-h" || args[0] === "help") {
    printHelp();
    return;
  }

  const sub = args[0];

  if (sub === "suggest") {
    await runSuggest(args.slice(1));
    return;
  }

  if (sub === "script") {
    await runScriptPreview(args.slice(1));
    return;
  }

  if (sub === "status") {
    runStatus();
    return;
  }

  if (sub === "studio" || sub === "serve" || sub === "preview") {
    await runStudio(args.slice(1));
    return;
  }

  const fps = Number(getOpt(args, "--fps", "30"));
  const durationOpt = getOpt(args, "--duration");
  const duration = durationOpt ? Number(durationOpt) : null;
  const aspectArg = getOpt(args, "--aspect", "16:9");
  const outArg = getOpt(args, "--out", null);
  const webpArg = getOpt(args, "--webp", null);
  const withVoice = args.includes("--voice") || args.includes("--with-voice");
  const silent = args.includes("--silent") || args.includes("--no-audio");

  if (sub === "render") {
    const target = args[1];
    if (!target) {
      console.error("Usage: npx explainer-video render <file.html> [--out out/video.mp4]");
      process.exit(1);
    }
    const aspects = aspectArg === "both" ? ["16:9", "9:16"] : [aspectArg];
    for (const asp of aspects) {
      const suf = asp === "9:16" ? "9x16" : "16x9";
      const outMp4 =
        aspects.length > 1 && outArg
          ? outArg.replace(/\.mp4$/i, `-${suf}.mp4`)
          : outArg || path.resolve(process.cwd(), "out", `${sanitizeSlug(target)}-${suf}.mp4`);
      console.log(`  ◆ Rendering ${target} (${asp}) -> ${outMp4}`);
      await renderTargetWithOptions(target, { aspect: asp, fps, duration, outMp4, outWebp: webpArg, withVoice, silent });
      console.log(`  ✓ Saved ${outMp4}`);
    }
    return;
  }

  console.error(`Unknown command: "${sub}". Run "npx explainer-video --help" for usage.`);
  process.exit(1);
}

main().catch((err) => {
  console.error("explainer-video error:", err.message || err);
  process.exit(1);
});
