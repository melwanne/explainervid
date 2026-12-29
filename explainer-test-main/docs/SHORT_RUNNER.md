# Local Short runner

## LOTR series standard

All assistants use this workflow for local LOTR Taisho Shorts. It supersedes generic production examples, not explicit user instructions. Changing models is not a reason to change style, retime approved speech or lower the review threshold.

- **Resume:** Run `python core/scripts/lean.py start <id>` and follow the [handoff checklist](LEAN_SHORTS.md). Check provenance, approved files, asset IDs, current review ID, unresolved issues and active jobs before changing anything. Missing local files or tool access? Report the gap; do not substitute a different cast, claim a check ran or start over.
- **Story and artwork:** Use the [series benchmark and fallback](TAISHO_CANVAS.md#lotr-visual-default) and [animation skill](../skills/taisho-animation/SKILL.md). Compare the last three openings. Start with visible action and a declarative hook. Map each beat to a character gesture and consequence. Reuse approved models, engraved shadows, restrained amber light and word-timed `drawMangaSubtitles` (ivory/coral, gold payoff). Obtain script and storyboard approval before synthesis or animation.
- **Audio and picture:** Preserve approved takes. For new speech use `en-AU-WilliamMultilingualNeural` at `-5%`, narration only. No automatic voice, rate, music or silent fallback. Use the runner below, both aspect checks, and local 1080×1920, 30 fps PNG capture, never hosted economy for the master.
- **Before approval or render:** Resolve technical warnings. Inspect the full-resolution opening, hands, phone-size acting, captions and payoff. Give a fresh reviewer the script, current images and telemetry, not the author's assessment. Require the [blind critic rubric](../agents/cinematography-critic.md): overall ≥9/10, every beat ≥8/10 and no auto-fail, critical or moderate issues. Record reviewer, result and review ID in the handoff. If unavailable, report **pending**, not PASS; stop before export. The runner does not enforce this artistic review. Self-review, automated checks and Studio critique are not substitutes.
- **Human reviewer:** The scorecard may stay blank. Accept an independent reviewer's message instead, recording the reviewer, current review ID, rubric scores, findings and verdict in the handoff. A blank form alone is not a verdict. If the user already approved this revision, retain that approval while awaiting the independent result.
- **Human decision:** Present the current sheet and wait for separate explicit user approval. Never infer it from script approval or a critic score. Any revision invalidating the review requires new checks, independent review and user approval. Verify the master and inspect encoded frames before delivery. Record evidence and the next step for the next assistant.

## Cinematic pauses

For narrated Shorts, keep the opening immediate (lead ≤80 ms). Unplanned gaps between words and after the final word must be ≤200 ms. Never excuse missing speech, a stalled frame or accidental padding as a creative choice.

For a storyboarded reaction, reveal or final hold, save `cinematic-pauses.json` next to the episode's `index.html`, outside generated `out/`. Use one entry per complete internal or trailing gap over 200 ms and at most 1 second. Use seconds rounded to milliseconds, from the previous word's end to the next word's start or the full clip duration, including any final cut to black. Example:

```json
[{"start":21.315,"end":22,"purpose":"Hold both silhouettes on the ridge, then cut to black."}]
```

This file describes timing; it does not add silence. Align picture, approved voice, mix and caption duration first. Never stretch word times to clear a warning. Free-text caption notes are not declarations. Missing, duplicate, stale or out-of-range entries cannot exempt a gap. No opening exceptions.

QA retains raw `lead`, `tail` and `gapsOver020s`. Check `intentionalPauses` and `unplannedSilences` separately. Missing telemetry or `deadAirWarning: true` blocks runner approval and export. A declaration is not a critic pass: include frames before, during and after each hold (last frame for a tail) for independent review. Confirm the visible story beat earns its duration. Keep narration and waveform checks unchanged. Edits to this file require a new review and approval. Silences that an approved story file asks for with `Pause after` count as intentional by themselves.

## Commands

Run from the repository root in a regular terminal. Use an existing trusted, self-contained Taisho project, not a template slug. Requires the usual Node, Python (NumPy, Pillow), Chromium, FFmpeg and FFprobe setup. No agent or Gemini calls. Use one process per project at a time.

1. Get script and storyboard approval first. Save `projects/my-episode/narration.txt`. `npm run short -- prepare my-episode` validates and reuses William narration, aligned captions and mix. If starting without audio use `npm run short -- prepare my-episode --edge` **only after approval**: this sends the script to Edge TTS (requires edge-tts, William at −5%, no fallback). A missing mix is built locally without music or effects. Existing mismatched audio is never regenerated automatically. Archive the old audio/captions together before replacing them.
2. Author `index.html` and scene timing to the reported duration using the actual word times. The runner does not rewrite animation code or custom subtitle timing. `npm run short -- review my-episode` runs both readchecks and saves the contact sheet, opening, clean phone sheet and technical results under `out/short-runner/my-episode/`. Read the warnings and inspect the images. Keep the normal visual audit and episode handoff; passing tests are not visual approval.
3. Only after explicit approval of those images, run the printed `npm run short -- approve my-episode REVIEW_ID` with the actual ID. The approval is a local record, not an authentication mechanism. It covers project sources outside `out`, the four standard speech/caption files, shared runtime, characters, environments, render tools and review pictures. Keep visual inputs there, not in generated output folders or remote URLs. Changed inputs require fresh review. Unchanged reviews are reused.
4. `npm run short -- render my-episode` checks approval and narration, captures the full portrait master, verifies it, then publishes `short-9x16.mp4` and `poster.webp` in the episode's `out` directory. Archive both manually before replacing them. Publishing requires hard-link support on the same volume. Interrupted stages may leave temporary files; resume at the failed command, not the first one. Frame-level resume is not supported.
5. `npm run short -- verify my-episode` independently checks an existing master without approval or re-rendering. Reports include full frame decode, format, loudness, peak and minimum word-window waveform similarity. This compares against supplied audio and timings; it is not speech recognition. Inspect encoded frames before handoff. Keep usage logging separate; no provider quota data is inferred.

Run focused checks with `node --test core/tests/short-runner.mjs`.