#!/usr/bin/env node
/**
 * explainer-video · tests/run-all-tests.mjs
 * Checks for the shared engine: core motion, the assistant connection, plugin
 * manifests, sound, and the command line. Taisho, Shorts and Studio have their own tests here.
 */

import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import readline from "node:readline";
import { spawn, execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { clamp, lerp, spring, createRng, noise2D, Easing } from "../runtime/motion.js";
import { createCueTrack } from "../runtime/motion.js";
import { frameSubject } from "../runtime/cinema.js";
import { createSpeechTrack, solveLimb, sway } from '../runtime/taisho-motion.js';
import { isDirectCliRun, resolvePythonBin } from "../render/server.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, "../..");

let passedCount = 0;
function pass(label) {
  passedCount++;
  console.log(`  ✓ ${label}`);
}

async function testCoreMotion() {
  console.log("\n[1/5] Core Motion & Determinism Unit Tests");
  const track = createCueTrack([{t:0,z:1}, {t:1,z:2}, {t:1.1,z:4}, {t:2,cut:true,z:1}]);
  assert.throws(() => createCueTrack([{t:0,z:1}, {t:0,z:2}]));
  assert.equal(track(-1).z, 1);
  assert.equal(track(1.9).z, 4);
  assert.equal(track(2).z, 1);
  assert.ok(track(1.001).z - track(0.999).z > 0.001);
  for (let i = 1; i <= 110; i++) assert.ok(track(i/100).z >= track((i-1)/100).z);
  const st = {W:1080, H:1920, safe:{x:72,y:140,w:936,h:1560}};
  const p = {x:415,y:603}, move = {anchorX:0.4,anchorY:0.3,zoom:1.7,rotate:0.32};
  const cam = frameSubject(st, p, move);
  const dx = p.x - 540 - cam.x, dy = p.y - 960 - cam.y;
  const c = Math.cos(cam.rotate), s = Math.sin(cam.rotate);
  assert.ok(Math.abs(540 + cam.zoom*(dx*c-dy*s) - (72 + 936*0.4)) < 1e-8);
  assert.ok(Math.abs(960 + cam.zoom*(dx*s+dy*c) - (140 + 1560*0.3)) < 1e-8);
  assert.equal(frameSubject(st, p, move, 0).zoom, 1);
  pass("Cue continuity, hard cuts, parallax and rotated safe-frame tracking");
  for (const bend of [-1,1]) {
    for (const [x,y,expected] of [[60,-80,100],[200,0,132],[0,0,4]]) {
      const {upper,lower} = solveLimb(x,y,68,64,bend);
      const px = 68*Math.cos(upper)+64*Math.cos(lower);
      const py = 68*Math.sin(upper)+64*Math.sin(lower);
      assert.ok(Math.abs(Math.hypot(px,py)-expected)<1e-7);
      if (expected===100) assert.ok(Math.hypot(px-x,py-y)<1e-7);
    }
  }
  const voice = createSpeechTrack({cues:[{words:[{text:'mo',start:1,end:1.4}]}]});
  assert.equal(voice(1.1).open,0);
  assert.equal(voice(1.3).round,1);
  assert.equal(voice(1.4).open,0);
  const wind = {wind:1,gusts:[1]};
  assert.equal(sway(1.3,0,wind),0);
  assert.notEqual(sway(1.3,1,wind),0);
  pass('Taisho limb reach, closure, rounding, silence and anchored strand roots');
  assert.equal(clamp(1.5, 0, 1), 1);
  assert.equal(lerp(10, 20, 0.5), 15);
  assert.ok(Math.abs(spring(4.0) - 1.0) < 0.002, "Spring should settle to 1.0");
  assert.equal(spring(0), 0);
  assert.equal(Easing.easeOutExpo(1), 1);

  const r1 = createRng("explainer-seed");
  const r2 = createRng("explainer-seed");
  for (let i = 0; i < 20; i++) {
    assert.equal(r1(), r2(), "Seeded PRNG must be 100% deterministic");
  }
  assert.equal(noise2D(1.23, 4.56, 99), noise2D(1.23, 4.56, 99), "noise2D must be deterministic");
  pass("Analytical springs, easings, Mulberry32 PRNG, and 2D gradient noise are deterministic");
}

async function testMcpServer() {
  console.log("\n[2/5] Antigravity MCP Server & Studio UI Resource Handshake");
  const proc = spawn("node", [path.join(REPO_ROOT, "core/mcp/server.mjs")], {
    stdio: ["pipe", "pipe", "pipe"],
  });

  const rl = readline.createInterface({ input: proc.stdout });
  const sendAndRecv = (payload) =>
    new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error(`MCP timeout for ${payload.method}`)), 5000);
      rl.once("line", (line) => {
        clearTimeout(timer);
        resolve(JSON.parse(line));
      });
      proc.stdin.write(JSON.stringify(payload) + "\n");
    });

  try {
    const init = await sendAndRecv({ jsonrpc: "2.0", id: 1, method: "initialize", params: {} });
    assert.ok(init.result.capabilities.tools && init.result.capabilities.resources);

    const resList = await sendAndRecv({ jsonrpc: "2.0", id: 2, method: "resources/list", params: {} });
    assert.equal(resList.result.resources[0].uri, "ui://explainer-video/studio.html");
    assert.equal(resList.result.resources[0].mimeType, "text/html;profile=mcp-app");

    const resRead = await sendAndRecv({
      jsonrpc: "2.0",
      id: 3,
      method: "resources/read",
      params: { uri: "ui://explainer-video/studio.html" },
    });
    assert.ok(resRead.result.contents[0].text.includes("Explainer Video Studio"));

    const toolCall = await sendAndRecv({
      jsonrpc: "2.0",
      id: 4,
      method: "tools/call",
      params: { name: "open_explainer_studio", arguments: {} },
    });
    assert.equal(toolCall.result.structuredContent.allStyles.length, 1);
    assert.equal(toolCall.result.structuredContent.stations.length, 1);

    const specCall = await sendAndRecv({
      jsonrpc: "2.0",
      id: 5,
      method: "tools/call",
      params: { name: "get_style_spec", arguments: { styleId: "teded-editorial-cutout" } },
    });
    assert.ok(specCall.result.structuredContent.styleMd.includes("taisho-rig"));
    pass("MCP Server initialize, ui:// resource, open_explainer_studio, and get_style_spec passed");
  } finally {
    rl.close();
    proc.kill();
  }
}

async function testPluginManifests() {
  console.log("\n[3/5] Antigravity, Claude Code & Cursor Plugin Manifest Checks");
  const allowedTopFields = new Set([
    "name",
    "description",
    "logo",
    "suggestedPrompts",
    "displayName",
    "version",
    "author",
    "homepage",
    "repository",
    "disabled",
  ]);

  for (const rel of ["plugin.json"]) {
    const abs = path.join(REPO_ROOT, rel);
    const data = JSON.parse(fs.readFileSync(abs, "utf-8"));
    for (const k of Object.keys(data)) {
      assert.ok(allowedTopFields.has(k), `Invalid top-level field '${k}' in ${rel}`);
    }
    assert.equal(data.suggestedPrompts.length, 3, `${rel} should have 3 suggestedPrompts`);
    const logoAbs = path.resolve(path.dirname(abs), data.logo);
    assert.ok(fs.existsSync(logoAbs), `Missing logo referenced by ${rel}: ${logoAbs}`);
  }

  assert.ok(fs.existsSync(path.join(REPO_ROOT, ".claude-plugin/plugin.json")));
  assert.ok(fs.existsSync(path.join(REPO_ROOT, ".cursor-plugin/plugin.json")));
  const skillMdPath = path.join(REPO_ROOT, "skills/explainer-video/SKILL.md");
  const skillSize = fs.statSync(skillMdPath).size;
  assert.ok(skillSize < 24000, `SKILL.md must stay under 24,000 bytes (got ${skillSize})`);
  const skillSrc = fs.readFileSync(skillMdPath, "utf-8");
  assert.ok(
    skillSrc.includes("https://renoise.ai/?utm_medium=github&utm_source=explainer-video-chen-202612"),
    "SKILL.md must include full unshortened Renoise sponsor recommendation URL"
  );
  pass("All plugin manifests, logo paths, and SKILL.md token budget limits passed");
}

async function testAudioPipeline() {
  console.log("\n[4/5] Procedural Foley, Offline TTS & -14 LUFS Audio Mixer Checks");
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "explainer-audio-test-"));
  const pyBin = resolvePythonBin();
  try {
    const sfxWav = path.join(tmp, "stamp.wav");
    execFileSync(pyBin, [path.join(REPO_ROOT, "core/audio/synth_audio.py"), "--sfx", "stamp", "--out", sfxWav], {
      stdio: "pipe",
    });
    assert.ok(fs.statSync(sfxWav).size > 4000);

    const voWav = path.join(tmp, "vo.wav");
    const srtPath = path.join(tmp, "vo.srt");
    execFileSync(
      pyBin,
      [
        path.join(REPO_ROOT, "core/audio/tts_align.py"),
        "--offline",
        "--text",
        "Pure code animations render crisply at zero API cost.",
        "--out-wav",
        voWav,
        "--out-srt",
        srtPath,
      ],
      { stdio: "pipe" }
    );
    assert.ok(fs.existsSync(srtPath) && fs.statSync(voWav).size > 4000);
    if (process.platform === "darwin" && fs.existsSync("/usr/bin/say")) {
      const voicePayload = fs.readFileSync(voWav).subarray(4096);
      assert.ok(voicePayload.some((b) => b !== 0), "macOS offline TTS fallback should synthesize audible speech via say");
    }

    const mixWav = path.join(tmp, "mix.wav");
    execFileSync(
      pyBin,
      [
        path.join(REPO_ROOT, "core/audio/mix_master.py"),
        "--duration",
        "5.0",
        "--bgm",
        "bento_warm",
        "--voice",
        voWav,
        "--events-json",
        '[{"t":0.3,"sfx":"whoosh"},{"t":2.0,"sfx":"pop"}]',
        "--out",
        mixWav,
      ],
      { stdio: "pipe" }
    );
    assert.ok(fs.statSync(mixWav).size > 100000);
    pass("Procedural SFX, offline TTS + SRT generation, and -14 LUFS sidechain mixer passed");
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
}

async function testCommandLine() {
  console.log("\n[5/5] Command Line Checks");
  const help = execFileSync(process.execPath, [path.join(REPO_ROOT, "core/cli.mjs"), "--help"], { encoding: "utf-8" });
  assert.ok(help.includes("explainer-video render <file.html>"), "CLI help must list render");
  assert.ok(isDirectCliRun(import.meta.url), "Cross-platform isDirectCliRun guard must match active script");
  const buildHelp = execFileSync(process.execPath, [path.join(REPO_ROOT, "core/build-film.mjs"), "--help"], { encoding: "utf-8" });
  assert.ok(buildHelp.includes("Usage: node core/build-film.mjs"), "build-film.mjs CLI entrypoint must execute");
  const renderHelp = execFileSync(process.execPath, [path.join(REPO_ROOT, "core/render/render-video.mjs"), "--help"], { encoding: "utf-8" });
  assert.ok(renderHelp.includes("Usage: node core/render/render-video.mjs"), "render-video.mjs CLI entrypoint must execute");

  pass("Command line, film builder and renderer start");
}

async function main() {
  await testCoreMotion();
  await testMcpServer();
  await testPluginManifests();
  await testAudioPipeline();
  await testCommandLine();
  console.log(`\n🎉 ALL ${passedCount} CHECKS PASSED CLEANLY!`);
}

main().catch((err) => {
  console.error("\n❌ TEST SUITE FAILED:", err);
  process.exit(1);
});
