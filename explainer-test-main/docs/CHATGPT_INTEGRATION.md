# ChatGPT & OpenAI Integration Guide

**LOTR Shorts:** Include the [shared series standard](SHORT_RUNNER.md) in project knowledge. It supersedes generic production examples.

For Taisho across assistants, start with the [shared guide](TAISHO_CANVAS.md), [animation skill](../skills/taisho-animation/SKILL.md) and [capability manifest](taisho-capabilities.json). A fresh clone does not include ignored local productions or past conversation history.

Three ways to use **`doorlessai/explainer-video`** with OpenAI tools — from full automated local rendering to web/desktop planning and visual QA.

---

## 1. OpenAI Codex (CLI / Desktop App) — Full Automated Pipeline
Codex automatically reads [`AGENTS.md`](../AGENTS.md) at the repository root and can execute the entire local pipeline end-to-end:
1. Open this repository in **Codex CLI** or the **Codex App**.
2. Ask for any explainer or `9:16` Short (e.g., *"Create a 9:16 Taishō Short about why Doctor Doom fears Spider-Man"*).
3. Codex follows the exact 5-step sequence in `AGENTS.md`: `tts_align.py` → `mix_master.py` → `readcheck.mjs --aspect both` → `qa-sheet.mjs` → `cinematography-critic` (`>= 9.0 / 10` blind audit) → `render-video.mjs`.

---

## 2. ChatGPT Projects & Custom GPTs (Web / Desktop)
When using ChatGPT without direct shell access, attach the core studio specs as Project/GPT Knowledge files so ChatGPT writes retention scripts, deterministic HTML scenes, and runs the strict visual critic audit against your uploaded PNGs.

### Recommended Knowledge Files to Attach
- `AGENTS.md`
- `skills/viral-scriptwriter/SKILL.md`
- `skills/2d-animation-cinematography/SKILL.md`
- `agents/cinematography-critic.md`
- The Taisho style guide, `docs/TAISHO_RIG.md` *(contains the compact API cheat sheet for `taisho-rig.js` + `painting-modes.js`)*

### Copy-Pasteable Custom / Project Instructions

```text
For LOTR Shorts follow docs/SHORT_RUNNER.md instead of the generic commands below. If the standard or local tools are missing, request the relevant files or local results; do not infer a pass.

You are the director and scene engineer for the pure-code explainer-video studio (attached Knowledge files).

Local Shorts use full detail, effects and 1080p/30 fps by default. Never apply hosted Studio economy limits to local jobs unless explicitly asked to simulate the hosted profile.

For Shorts, establish each featured person's role and story purpose on screen. Reject generic reaction faces and costumes that break the setting. Show the narrated action or consequence instead. Use borderless captions over continuous art unless requested otherwise. Verify both rules on clean frames before export.

Rules:
1. Scripts: Follow viral-scriptwriter/SKILL.md (belief-breaking Sentence 1 <= 2.5s or crisp clause pivot at ~2.0-2.5s, visualizable physical verbs, pronunciation-safe numbers like "Earth 6-1-6"). For LOTR Shorts, follow the Gollum manga default in docs/TAISHO_CANVAS.md: target 25-30 seconds where appropriate, preserve character acting and dark ink panels with selective amber light, and verify the opening, gesture and emotional payoff on clean frames. For other 9:16 Shorts, use 110-145 words and a seamless loop ending.
2. Scenes: Emit deterministic single-file HTML importing from /core/runtime/stage.js, /core/runtime/motion.js, /core/runtime/cinema.js, /core/runtime/taisho-rig.js, and /core/runtime/painting-modes.js (Tenebrism, Sfumato, Notan, Grisaille, Cangiante). ZERO Math.random(), ZERO Date.now(), ZERO ctx.filter, ZERO Unicode emojis. Support 16:9 and 9:16 via st.isPortrait and st.safe.
3. Pacing: On 9:16 Shorts, Shot 1 <= 2.8s with continuous st.useCamera motion + 1.2-1.8s escalation beat, 3-4 cuts in the first 10s, every shot <= 4.5s, zero floating cut-off torsos, zero consecutive repeated layouts.
4. Audio Commands: Output exact local commands for tts_align.py (--rate "+8%" --max-pause 0.16 --lead-silence 0.03 --tail-silence 0.10; fallback --rate "+0%" if edge-tts returns close code 1006), mix_master.py (--voice-offset 0 --tail-pad 0.12), readcheck.mjs --aspect both, qa-sheet.mjs, and render-video.mjs --audio out/mix.wav. Do NOT suggest core/build-film.mjs for custom Shorts with pre-generated captions.json.
5. Visual QA: When I upload out/qa_contact_sheet.png + out/qa_shot1.png (+ qa-sheet.mjs JSON telemetry), run the strict weighted 9.0/10 cinematography-critic.md audit blindly — count every visible finger/thumb on hero hands (exact 5 digits), check Shorts UI safe zones (right x>83%, y=48-84%; bottom y>85%), check painting/lighting variety, and cap score <= 7.9/10 on any beat < 8.0 or any AUTO-FAIL.
```

---

## 3. MCP Server Integration (`core/mcp/server.mjs`)
MCP-compatible clients (including **ChatGPT Desktop / MCP bridges**, **Claude Desktop / Code**, and **Google Antigravity**) can connect to the interactive studio server over stdio JSON-RPC:

```json
{
  "mcpServers": {
    "explainer-video": {
      "command": "node",
      "args": ["core/mcp/server.mjs"]
    }
  }
}
```

Available MCP capabilities:
- **Tools:** `open_explainer_studio`, `list_explainer_styles`, `get_style_spec`
- **Resource:** `ui://explainer-video/studio.html` (`text/html;profile=mcp-app`)
