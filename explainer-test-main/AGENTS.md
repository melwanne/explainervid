# Explainer Video (`doorlessai/explainer-video`) — Agent Guide

Welcome! This repository is an open-source (MIT) pure-code motion graphics & YouTube explainer video studio for AI coding agents (**Google Antigravity**, **Claude Code**, **OpenAI Codex**, **ChatGPT Projects / Custom GPTs / MCP**, **Cursor**, and **Gemini CLI**).

**Making a LOTR short from a keyword or topic?** Follow [the one-page recipe](docs/SHORT_RECIPE.md). It is enough by itself: skip the other guides unless it sends you to one.

## Key Entry Points
- **Taisho Canvas 2D**: Before storyboarding or editing, read [the shared guide](docs/TAISHO_CANVAS.md) and [animation skill](skills/taisho-animation/SKILL.md). Use [the manifest](docs/taisho-capabilities.json) to locate tested examples and APIs.
- **Main Skill Workflow**: [`skills/explainer-video/SKILL.md`](skills/explainer-video/SKILL.md)
- **Viral Retention Scriptwriter Skill**: [`skills/viral-scriptwriter/SKILL.md`](skills/viral-scriptwriter/SKILL.md)
- **2D Animation & Cinematography Craft Skill**: [`skills/2d-animation-cinematography/SKILL.md`](skills/2d-animation-cinematography/SKILL.md)
- **Fresh-Eyes Visual QA Agent**: [`agents/cinematography-critic.md`](agents/cinematography-critic.md)
- **Critic for flat ink LOTR shorts**: [`agents/ink-critic.md`](agents/ink-critic.md), used by the [recipe](docs/SHORT_RECIPE.md#the-critic)
- **Script and lore critic for LOTR shorts**: [`agents/script-critic.md`](agents/script-critic.md), used before any sketch
- **Classical Painting & Lighting Modes**: [`core/runtime/painting-modes.js`](core/runtime/painting-modes.js) (Tenebrism, Sfumato, Notan, Grisaille, Cangiante — re-exported from `taisho-rig.js`)
- **Fast QA Contact-Sheet & Telemetry Tool**: [`core/render/qa-sheet.mjs`](core/render/qa-sheet.mjs) (`out/qa_contact_sheet.png` + full-res `out/qa_shot1.png` + `hookCutDiff`, `hookMotionDiff`, `audioTelemetry`)
- **ChatGPT & Cross-LLM Integration Guide**: [`docs/CHATGPT_INTEGRATION.md`](docs/CHATGPT_INTEGRATION.md) (see also [`CLAUDE.md`](CLAUDE.md) for Claude Code)
- **Director & Retention Playbook**: [`skills/explainer-video/references/director-playbook.md`](skills/explainer-video/references/director-playbook.md)
- **Engine & CLI Architecture**: [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md)
- **Taisho drawing-tool cheat sheet**: [`docs/TAISHO_RIG.md`](docs/TAISHO_RIG.md)
- **Interactive Studio MCP Server**: [`core/mcp/server.mjs`](core/mcp/server.mjs)

## Lean Production Mode

**LOTR Shorts:** Follow the [shared series standard](docs/SHORT_RUNNER.md) and its runner commands instead of the generic pipeline below. Both independent review and explicit current-sheet approval are required.

**Model reuse:** Before requesting uploads or substituting artwork, check the local model provenance note shown by episode start/resume (`out/handoffs/model-provenance.md`, if present). Reuse available models the user confirmed supplying within that note's scope. Don't repeat upload requests for them or assume the note covers later additions.

Default for Shorts. Reduce repeat work, not artwork quality or QA.

**Start/resume:** Use a fresh task per episode and `python core/scripts/lean.py start <id>` to create or reopen its ignored handoff. Follow [the lean checklist](docs/LEAN_SHORTS.md). Keep the approval, chosen opening, asset IDs, last verified outputs and next action current; don't reload the whole conversation. Split engine development into a separate task and tracking row. Use only brief milestones and a concise delivery summary.

**All productions, not just LOTR:** Apply the [portable asset contract](docs/LEAN_SHORTS.md#portable-asset-contract). Search `python core/scripts/lean.py find <keyword>` before design work. Include opening composition and planned reuse/new assets in the same script approval. Save, document, register and validate every new reusable character, environment, prop and visual effect. Preserve approved designs; use new IDs for incompatible variants. Record unresolved, private or one-off exceptions locally. Never publish private inputs.

1. Prefer a fresh task per Short. Read required guidance and references once per task; revisit changed or unclear sections only. Use focused searches, short logs and brief milestone updates.
2. Present the full direct-opening narration, word count, estimated duration and a compact action plan together. Map each beat to a performer, gesture and consequence. Wait for one approval before TTS or animation unless the user requests immediate production. Reuse prior approvals, including a supplied final script; ask only about unresolved decisions.
3. Reuse the cast, tested scenes, caption renderer and unchanged episode assets. Avoid unrelated engine work. Run local tools for timing, mixing, QA and encoding. Keep detailed logs local; monitor an existing render instead of restarting it.
4. Follow the pipeline below. Review one consolidated sheet per revision, the required full-resolution opening, clean phone-size beats and telemetry. Inspect additional crops where needed. Fix issues before the full export; aim for one master, never skip required rechecks or a necessary rerender. Verify decoding, audio, format and sampled encoded frames.
   When the user requests contact-sheet review, present the current sheet and pause before video rendering or final handoff. Record the sheet path and pending status in the episode handoff. Script approval is not visual approval. Record explicit approval for that revision and present a refreshed sheet after visual changes.
5. Lead with the video and preview. Keep the change summary, required QA critique and upload copy concise. Log usage locally if available.

**Measurement:** Maintain one row per Short in ignored `out/shorts-usage.csv`, including all revisions. Use the header `date,short_id,workflow,complexity,provider,model,input_tokens,output_tokens,cached_input_tokens,reported_total_tokens,reported_credits,full_renders,revisions,qa_passed,notes`. Use provider-reported figures only; leave unknowns blank, never double-count cached tokens or attribute a mixed conversation to one Short. Record render and revision counts even without billing data. Compare median totals for comparable completed Shorts using the same provider, model and complexity. Establish a baseline first; 40–60% reduction is a target, not a measured result.

## Generic 5-Step Shorts Production Pipeline (not LOTR)

For narrated Shorts check the workspace narration preference at start/resume. Generate and verify speech before timing the visuals. Never substitute a silent export for narration. Pass `--audio` for the MP4 and verify decoded speech, coverage, level and duration afterward. Reserve `--silent-preview` for expressly requested video-only reviews. If narration is blocked, report the issue before rendering.
Shorts requested here are **local masters**. Use full Taisho effects and scene detail, 1080p/30 fps by default or the requested quality. Do not apply hosted limits on actors, particles, memory, or encoding. Only use `--economy` when explicitly testing the hosted workflow. Keep story and visual QA requirements in both workflows.

Use these commands directly for custom narrated Shorts *(use `core/build-film.mjs` only for standalone demos with `window.EXPLAINER_META.narration`, since it re-synthesizes TTS)*:

```bash
python core/audio/tts_align.py --script-file <proj>/narration.txt --lang en --rate "+8%" --max-pause 0.16 --lead-silence 0.03 --tail-silence 0.10 --out-wav <proj>/out/voice.wav --out-json <proj>/out/captions.json --out-srt <proj>/out/captions.srt
python core/audio/mix_master.py --duration <DUR> --bgm docu_drone --bgm-gain 0.30 --voice <proj>/out/voice.wav --voice-offset 0 --tail-pad 0.12 --events-json <proj>/out/events.json --out <proj>/out/mix.wav
node core/render/readcheck.mjs <proj>/index.html --aspect both
node core/render/qa-sheet.mjs <proj>/index.html --aspect 9:16 --out <proj>/out/qa_contact_sheet.png
node core/render/render-video.mjs <proj>/index.html --aspect 9:16 --fps 30 --scale 1 --audio <proj>/out/mix.wav --out <proj>/out/short-9x16.mp4 --poster <proj>/out/poster.webp
```
*(If `edge-tts --rate "+8%"` hits transient close code `1006`, retry with `--rate "+0%"`; `--max-pause 0.16` still trims dead air.)*

## Golden Guardrails
**LOTR Shorts:** Apply the [Gollum manga production default](docs/TAISHO_CANVAS.md#lotr-visual-default) from scripting through final review. Retention edits change the hook and pacing, not the visual identity. This series default takes precedence over generic Shorts timing and style guidance unless the user requests otherwise.

**Shorts story check (before storyboarding and at final review):** Follow the [casting and caption rules](skills/explainer-video/references/director-playbook.md#shorts-casting-and-captions). No unexplained reaction faces, modern stand-ins in historical/fantasy worlds, or engine showcase shots. Default to borderless captions over continuous artwork. Reject and restage violations before export.

1. **Deterministic Frame Function**: Scene visuals must depend strictly on `t` (seconds). Never use `Math.random()` or wall-clock `Date.now()`.
2. **Dual-Aspect Native**: Every scene must adapt cleanly to `16:9` (`1920×1080`) and `9:16` (`1080×1920`) using `st.isPortrait` and `st.safe`.
3. **Mandatory QA**: Always run `node core/render/readcheck.mjs <file.html> --aspect both` and the tests in `core/tests` that cover what changed.
