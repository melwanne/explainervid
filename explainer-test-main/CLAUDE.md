# Claude Code Guide (`doorlessai/explainer-video`)

**Making a LOTR short from a keyword or topic?** Follow [the one-page recipe](docs/SHORT_RECIPE.md). It is enough by itself: skip the other guides unless it sends you to one.

For any other work, read [`AGENTS.md`](AGENTS.md) first for the full repo map and operational rules.

## Essential Entry Points

**Hand-made LOTR episodes (no story file):** Follow the [shared series standard](docs/SHORT_RUNNER.md) and its runner commands instead of the generic pipeline below.

- **Taisho Canvas 2D**: Start with [the shared guide](docs/TAISHO_CANVAS.md) and [animation skill](skills/taisho-animation/SKILL.md) before storyboarding or editing.
- **Main Skill Workflow**: [`skills/explainer-video/SKILL.md`](skills/explainer-video/SKILL.md)
- **Viral Retention Scriptwriter**: [`skills/viral-scriptwriter/SKILL.md`](skills/viral-scriptwriter/SKILL.md)
- **2D Animation & Cinematography Craft**: [`skills/2d-animation-cinematography/SKILL.md`](skills/2d-animation-cinematography/SKILL.md)
- **Fresh-Eyes Visual QA Critic**: [`agents/cinematography-critic.md`](agents/cinematography-critic.md)
- **Classical Painting & Lighting Modes**: [`core/runtime/painting-modes.js`](core/runtime/painting-modes.js) (`applyTenebrism`, `drawSfumatoForm`, `applySfumatoVeil`, `applyNotanPass`, `withGrisaillePass`, `createCangianteGradient`, `fillCangiante`)
- **Taishō Rig & Bust/Arm Primitives**: [`core/runtime/taisho-rig.js`](core/runtime/taisho-rig.js) *(see API cheat sheet in [`docs/TAISHO_RIG.md`](docs/TAISHO_RIG.md))*

## Golden Guardrails
Local Shorts are full-quality masters (1080p/30 fps unless requested otherwise). Do not apply hosted Studio's actor, particle, compositor or encoder limits to local productions. Reserve `--economy` for explicit hosted tests.

**Shorts:** Apply the [casting and caption rules](skills/explainer-video/references/director-playbook.md#shorts-casting-and-captions) before storyboarding and at visual review. No unexplained reaction faces or engine showcase shots. Default to borderless captions over continuous artwork.

1. **Deterministic Frame Function**: Scene visuals depend strictly on `t` (seconds). Never use `Math.random()`, `Date.now()`, or `ctx.filter`.
2. **Dual-Aspect Native**: Adapt every scene cleanly to `16:9` (`1920×1080`) and `9:16` (`1080×1920`) using `st.isPortrait` and `st.safe`.
3. **Mandatory QA & Blind Critic Gate**: Always run `readcheck.mjs --aspect both` and `qa-sheet.mjs` (`out/qa_contact_sheet.png` + full-res `out/qa_shot1.png`) and pass the weighted **`>= 9.0 / 10`** [`cinematography-critic`](agents/cinematography-critic.md) audit (with **blind re-audits** on polish passes — send only updated images + telemetry) before rendering the final 1080p MP4.

## Generic 5-Step Shorts CLI Pipeline (not LOTR)
Do **not** use `core/build-film.mjs` when you already generated `out/captions.json` and synced scene cuts to it — `build-film.mjs` re-synthesizes TTS from `window.EXPLAINER_META.narration`. Use:

```bash
# 1. Zero-dead-air neural TTS + exact timestamp remapping (retry with --rate "+0%" if edge-tts returns close code 1006)
python core/audio/tts_align.py --script-file <proj>/narration.txt --lang en --rate "+8%" --max-pause 0.16 --lead-silence 0.03 --tail-silence 0.10 --out-wav <proj>/out/voice.wav --out-json <proj>/out/captions.json --out-srt <proj>/out/captions.srt

# 2. Mix voice (0.0s offset, 0.12s loop tail) + BGM (-7.5 dB ducking) + Foley SFX to -14 LUFS
python core/audio/mix_master.py --duration <DUR> --bgm docu_drone --bgm-gain 0.30 --voice <proj>/out/voice.wav --voice-offset 0 --tail-pad 0.12 --events-json <proj>/out/events.json --out <proj>/out/mix.wav

# 3. Dual-aspect Readcheck QA
node core/render/readcheck.mjs <proj>/index.html --aspect both

# 4. Fast contact sheet + full-res Shot 1 + Shorts UI guides + hook/audio telemetry
node core/render/qa-sheet.mjs <proj>/index.html --aspect 9:16 --out <proj>/out/qa_contact_sheet.png

# 5. Final 1080p master MP4 (ONLY after critic PASS >= 9.0/10, hookHoldWarning=false, hookStaticWarning=false, deadAirWarning=false)
node core/render/render-video.mjs <proj>/index.html --aspect 9:16 --fps 30 --scale 1 --audio <proj>/out/mix.wav --out <proj>/out/short-9x16.mp4 --poster <proj>/out/poster.webp
```
