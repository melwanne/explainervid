---
name: taisho-animation
description: Use for Taisho Canvas 2D Shorts and scenes, including persistent character identity, expressive portraits, full-body IK, fingers, props, lighting, camera and deterministic rendering.
---

# Taisho animation

**LOTR Shorts:** Follow the [shared series standard](../../docs/SHORT_RUNNER.md) instead of generic production examples.

For each Short, compare the first 2–3 seconds of the last three available episodes before pitching the opening. Note shot size, viewpoint, first moving subject and reveal in the handoff. Change the staging, not just the zoom or character. Start on a readable action; reserve a facial close-up for a reaction that actually carries the hook. Explain any deliberate repeat. Include the initial action and its consequence in the QA sheet.

For Shorts, justify the opening composition in the storyboard from the first narrated action. Choose a continuous shot, a timed reveal or simultaneous panels according to the script, not the previous episode's layout. Verify the opening against actual word timings and phone-size frames.

Use [Lean Production Mode](../../AGENTS.md#lean-production-mode) for Shorts. Keep the full-quality local render profile and all required visual checks.

For every series, use the [portable asset contract](../../docs/LEAN_SHORTS.md#portable-asset-contract) before designing any character, environment, prop or visual effect. Select stable catalog IDs, confirm the opening in the script review, and separate reusable drawing code from episode timing. Register new designs, even supporting roles and locations, and verify their portable previews before handoff.

For future LOTR Shorts, use the shared [manga subtitle renderer](../../core/runtime/taisho-subtitles.js) and the series subtitle rules in the shared guide instead of generic active-word highlighting. Compare the rhythm of the character interaction, panel reveals and gesture with the reference, not just the palette.

For LOTR Shorts, follow the [Gollum manga default](../../docs/TAISHO_CANVAS.md#lotr-visual-default) unless the user requests a different look. Before coding, identify the opening conflict, character gesture and emotional payoff in the storyboard. Verify those same beats on clean frames before export. Do not inherit the newest project's style by default.

1. Read the [shared guide](../../docs/TAISHO_CANVAS.md), [manifest](../../docs/taisho-capabilities.json), and [character packs](../../core/characters/INDEX.md). Paths inside JSON are relative to the repository root. Pick the closest working scene or reusable character pack before inventing a new helper. If the runtime is missing, request the complete checkout rather than silently falling back to a different engine.
2. For topic pitches, include a sample voiceover per idea. For production, map each narrated action to a visible performer or consequence. List required roles, available designs, and any gaps **before** rendering. Resolve changes to the cast or a switch to symbolic storytelling with the user. Never assume ignored projects exist in a new checkout. When creating a new recurring main character not already in `core/characters/`, extract its frozen identity, overlays, and props into `core/characters/<pack>.js` alongside dual-aspect `<pack>-tpose.html` and `<pack>-portraits.html` model sheets, and register them in `core/characters/INDEX.md` and `docs/taisho-capabilities.json` so future Shorts and models reuse the exact same look.
3. Keep identities in `createCast` outside the frame loop. Direct gaze, gestures and weight by absolute scene time. See [the drill](../../core/examples/drill.html) for foot placement, dialogue and mirrored blocking; [the harbor](../../core/examples/harbor.html) for grip and prop ownership; [the signal](../../core/examples/signal.html) for motivated cuts, focus and light.
4. Check anatomical continuity at cuts and on either side of contact. Attach props to returned joints, not unreachable targets. Never accumulate animation state across seeks. Draw borderless captions after compositing, in logical safe bounds.
5. Use the [production pipeline](../../AGENTS.md) and [visual audit](../../agents/cinematography-critic.md). Local masters use full quality; never inherit hosted economy limits. Validate both aspects, inspect the hook, hands and contact sheet, and report actual QA results. A silent example is not a narrated master.