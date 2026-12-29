---
name: viral-scriptwriter
description: >-
  Lean, Shorts-first and YouTube retention scriptwriting craft built specifically to maximize Stayed-to-Watch % (first 3 seconds), Average View Duration (>100% loops), neural TTS cadence, and visualizable action verbs for 2D/3D explainer animations.
  Use during Step 2 (title angles & narration drafting) before generating TTS or authoring scene HTML.
---

# Viral Retention Scriptwriter (`viral-scriptwriter`)

**LOTR Shorts:** Follow the [shared series standard](../../docs/SHORT_RUNNER.md) instead of generic pacing, voice, mix and loop defaults.

When pitching Shorts topics, always include a read-aloud sample voiceover for each idea, including follow-up batches. Use the hook as the first line and give enough of the story to hear its pace and payoff. Distinguish theory from established events.

Write tight, human-sounding narration engineered for **high Stayed-to-Watch %**, **zero mid-video drop-offs**, and **literal visualizability** in animated explainers and Shorts.

---

For Shorts, use the combined script and action-plan review in [Lean Production Mode](../../AGENTS.md#lean-production-mode).
Include the opening composition, first reveal cue, and existing versus new cast and location IDs in that same approval. Use the [handoff checklist](../../docs/LEAN_SHORTS.md); do not request another approval for unchanged work.

## 1. The 7-Word Anti-Swipe Rule (`0.0–2.5s`) — NEVER Bury the Lead
Viewers decide to stay or swipe inside the first 2 seconds. Identify the **single most shocking, belief-breaking claim in your entire script** and put it in **Sentence 1** — NEVER open with scenic mood-setting (*"No lightning strikes. The room falls silent."*) and hide the real twist in Beat 2 or Beat 3!
- **DO (Belief-Breaking Paradox):** *"Sauron wasn't the worst monster in Middle-earth. Gandalf was—the second his fingers closed around the One Ring."* (Forces the viewer's brain to say *"Wait, WHAT?!"* inside 2 seconds.)
- **DON'T (Delayed Stakes / Mood-Setter):** *"Frodo holds out the Ring—and Gandalf's fingers close around it. No lightning strikes."* (Visual, but hides *why it's horrifying* until Second 15.)
- **DON'T (Throat-Clearing):** *"In Lord of the Rings, fans have a theory..."* (Instant swipe-away.)
- **Hard Bans:**
  - NEVER open spoken narration with *"How..."*, *"If..."*, *"Why..."*, or *"What if..."*.
  - For Shorts, including sample voiceovers, start with a direct statement of the action, decision or consequence. Before recording, cut any opening question, “Imagine…” setup or other preamble. Let the action raise the question in the viewer's mind.
  - STRICTLY BAN AI clichés: *"Here's the twist"*, *"didn't just X—it Y"*, *"secretly"*, *"most people don't realize"*, *"one truth explains"*, *"what happens next changes everything"*.
- **2.5-Second Hook Clause Rule:** Keep Sentence 1 to **6–10 words (`<= 2.5s` spoken)** — or, if Sentence 1 has two clauses, place a crisp rhythmic pivot (`—` or clause turn) at **`~2.0–2.5s`** so the animator can cut from Shot 1A (visual shock) to Shot 1B (reveal/consequence) right inside Sentence 1 instead of holding one scene for 4–5 seconds.

---

## 2. Tight Word Budget (Protect Swipe Ratio)
Never pad a Short with poetic filler or slow setup:
- **LOTR theory Shorts:** Follow the [series default](../../docs/TAISHO_CANVAS.md#lotr-visual-default). Target 25–30 seconds of measured narration when the story supports it, not a fixed word count. Open on conflict, give a character a decision and finish on its emotional consequence. A loop is optional if it would weaken the ending.
- **Other 9:16 Shorts:** Strictly **110–145 words (~40–52 seconds at ~2.7–2.9 wps)** across 4–6 natural story beats. Cut every unnecessary adjective and throat-clearing transition.
- **16:9 YouTube Explainers:** Keep every scene beat concise (25–45 words) with a fresh curiosity pivot every 20–30 seconds.

---

## 3. Causal "But / Therefore" Re-Hooks (Every 8–12s)
Flat chronological summaries (*"First X happened, and then Y happened, and then Z..."*) bleed retention. Every beat boundary must turn on friction or escalation:
- Pivot with sharp connectors: ***"Except..."***, ***"Until..."***, ***"Now..."***, ***"Only..."***, ***"Because..."***
- Plant an unresolved question in Beats 1–2 and pay off its emotional or logical twist in the final beat.

---

## 4. Write Visualizable Verbs (Built for Animators)
For each featured person in a Short, specify the story role, visible identification cue and action tied to the narration. If the audience would ask who a reaction shot is showing, establish the person first or replace the shot with the actual consequence. Do not add a face just to demonstrate animation.

Every beat must hand the 2D/3D animator a **concrete physical prop + literal visible action** that works even with the sound muted:
- **Visualizable:** *"MJ handed him coffee like a stranger."* / *"A living shadow crawls across his wrist."* / *"Tearing it off means total silence again."*
- **Unfilmable (rewrite):** *"This represents the profound psychological burden of multiversal isolation."*
- Aim for at least **1 clear physical action verb per 8–10 seconds** so scene code can trigger real keyframed character acting synced to `captions.json`.

---

## 5. Neural TTS Cadence & Breath Control (`edge-tts`)
Write for the ear, not the page:
- Alternate **3–6 word punches** (*"Peter stands unseen."*) with **10–15 word natural thoughts** to create human rhythm.
- Use **periods** and **em-dashes (`—`)** intentionally to force crisp dramatic micro-pauses in neural TTS (`en-AU-WilliamMultilingualNeural` etc.).
- Eliminate stacked prepositional phrases, parenthetical asides, and tongue-twisters that cause awkward caption chunks.
- **Shorts Zero-Dead-Air TTS & Mixer Settings:** Run `tts_align.py` with `--rate "+8%" --max-pause 0.16` (auto-trims leading/internal/trailing dead air and remaps timestamps) and `mix_master.py` with `--voice-offset 0 --tail-pad 0.12`.
- **Pronunciation-Safe Numbers:** Spell universe/code numbers how they should be spoken (e.g., `"Earth 6-1-6"` or `"Earth six-one-six"` instead of `"Earth-616"`, which `edge-tts` reads as *"Earth six hundred and sixteen"*).

---

## 6. Seamless Grammatical Shorts Loop (`9:16`)
Push Average View Duration past **100%** by ending the script on an open grammatical bridge that feeds directly into Word 1 of the opener (paired with a tight `+0.12s` tail pad via `--tail-pad 0.12`):
- Example ending: *"...the cruelest trap on Battleworld, long after…"* → loops straight into *"Every soul on Earth forgot Peter Parker in a single breath."*
- Other clean loop bridges: *"...which brings us right back to the night..."*, *"...starting the exact second..."*, *"...all because..."*.

---

## 7. Title + Frame-1 + Spoken Hook Synergy
- Propose **5 distinct high-CTR title angles** (<65 chars, zero hashtags, mixing *Why X Happened*, *Hidden Truth*, *What If*, *How X Actually Works*, and *Comparison*).
- Never repeat the title word-for-word as the first spoken sentence — let the **Title**, **Shot 1 Visual**, and **First 7 Spoken Words** each add a distinct piece of the hook.

---

## 8. Post-Upload Tuning Loop
After publishing 3–5 Shorts, inspect YouTube Studio **Stayed-to-Watch %** and retention dips at `3s`, `15s`, and `30s`, and tighten whichever opening hook pattern or beat length outperforms for your audience.
