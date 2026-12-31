# Script Learnings Log (Evolves With Every Video)

Living log updated after every video generation so each script is sharper, tighter, and higher-retention than the last. Read this **before** writing any new `story.txt`.

## Core Retention Rules (Locked In)
1. **Hook ≤ 7 words (~1.8–2.4s):** Open straight on action, threat, or bold contrast at `0.0s`. No "why", "how", greetings, or slow setup.
2. **Answer the exact title promise:** If the title asks "Why..." or makes a bold claim, the climax/ending MUST directly answer that exact claim.
3. **Show visible physical action in every line:** Prefer concrete verbs (*locked, slammed, circled, shut, rolled*) over passive state (*was, stayed, wanted*).
4. **Escalation → Turn → Payoff:** Build danger/doubt through the middle, turn sharply at the climax, and end with a vivid visual payoff that loops naturally back to Line 1.
5. **Respectful, warm, non-preachy tone** (Reliving Bible 3D voice, calm ~155 WPM, crisp 3–5 word subtitle beats).

## Lessons From Past Generations

| Video | Weak Pattern Caught | Permanent Fix Applied |
|---|---|---|
| **David & Goliath** (`david-goliath`) | Generic first title *"One Small Stone"* lacked curiosity hook. | Upgraded to bold curiosity claim: **`David Didn't Beat Goliath With Luck`**. |
| **Daniel in the Lions' Den** (`daniel-lions-den`, draft 1) | Title *"Why the Lions Never Attacked"* was NOT answered by the VO script. | Added Daniel 6:22 answer directly into climax: *"He shut the lions' mouths—because Daniel was innocent."* |
| **Daniel in the Lions' Den** (`daniel-lions-den`, draft 2) | Scene 1 hook was 9 words (~3.1s) — too slow for Shorts retention. | Trimmed to **5 words**: *"Locked in with hungry lions."* |
| **Samson & the Pillars** (`samson-pillars`) | Visual-noun mismatch (*"Two bare hands"*), no clear moral/takeaway at ending. | Audit every concrete noun in Line 1 against the exact frame; **always include a clear, empowering moral payoff** in the final beat for Reliving Bible 3D (not just destruction/physics alone). |
| **Retention Benchmark** (20s Short, `75.8%` stayed / `0:21` AVD) | David & Goliath had low retention because the first 3s lacked an immediate physical visual payoff and the middle stalled before the climax. | Target **19–21s total**, **hard-cut visual motion at `0.0s`**, a **new visual escalation every 2.0–2.5s**, and **no slow wind-down ending** so viewers watch past 100% / replay cleanly. |

## Canvas 2D readability (Gideon rebuild)
- Faceless cloaked silhouettes, blobs and abstract rings were **unreadable** on a phone. Use the toon rig ([toon-actors.js](../core/runtime/toon-actors.js), props in [toon-world.js](../core/runtime/toon-world.js)): real faces, IK limbs that grip props, thick ink + warm rim light, lagging cloak/headcloth.
- One clear action per scene (raise → slam → shards/flash), one identifying prop silhouette per item (fat flame torch, two-handled jar, curled horn).
- Quick check: `node core/scripts/rig-test.mjs <module> draw <t>` for one still; `npm run peek -- <name> 3:20,80` for moments.
- Flash/impact frames: keep white flash ≤5% of the scene (washed-out frames hide the story).
- `mix()` in rough-bible.js is numeric only — never use it for hex colours.
- Canvas 2D is $0; use image generation only when quota allows and the user asks.

## Session Learnings (Dec 30, 2026)
- **Daniel in the Lions' Den analytics (`Why the Lions Never Attacked`):** **19.5% stayed / 80.5% swiped away** at 52 min (33 engaged views). Root causes: (1) negation title (*"Never Attacked"*), (2) dark, low-contrast frame 1 that didn't stop the scroll. **Hard rule:** never ship a negation hook/title and always open on a bright, high-contrast visual stop (e.g., blazing amber furnace).
- **Channel potential:** Proven by the earlier 20s benchmark (`75.8%` stayed / `0:21` AVD). The #1 lever is the **first 1.5 seconds** (visual stop + curiosity hook).
- **Faith-filled endings (user preference):** Avoid hedged/negative phrasing like *"God may not stop your fire."* End with bold, triumphant faith (e.g., *"God walks with you—and puts out every fire."*).
- **Anatomy upgrades in `core/runtime/toon-actors.js`:** Merged forearm+upper arm into a single `chain()` call (no elbow cut line), removed ball-joint shoulder circles, fixed headcloth spikes (clipped folds), raised cord band above brows, flushed helmet crest onto dome, slimmed outlines (`7` → `5.5`).
- **New `viral-trend-scout` agent** (`agents/viral-trend-scout.md`): Late-2026 data shows *encouragement for hard seasons* (**12× reach**) and *faith testimonies* (**11× reach**) lead Christian Shorts; original voiceover gets a boost for channels <50K subs; YouTube rewards **satisfaction signals** and **loops**.
- **Completed Short — The Fourth Man in the Fire** (`projects/fourth-man-fire/out/short-9x16.mp4`): 21.12s, 634 frames, 71 words, 0 dead air, voice correlation 0.997, -14.5 LUFS, black-and-white impact flash in Scene 6, loop back to furnace in Scene 8.
- **Audio bug fixed:** `core/scripts/short-audio.mjs` final caption cue tolerance raised from `+0.01s` to `+0.05s` so Edge TTS end padding (`+35ms`) never fails validation.
- **Note:** *reliving* is a real English word (present participle of *relive*) — `#RelivingBible3D` is correct.
- **Locked Baseline Format (user-chosen):** Use **`fourth-man-fire`** as our standard template and improve from it: **$0 Canvas 2D** (`toon-actors.js` + `toon-world.js`), **~20–24s / 7–8 scenes**, **bright high-contrast frame-1 visual stop** (e.g. blazing amber/gold vs. dark ink), **short curiosity hook** (≤7 words, zero negations, e.g. *"Three went in. Four walked out."*), **distinct color palettes per character**, **bold impact flash at the climax**, **seamless loop back to frame 1**, and **unmistakably triumphant, faith-filled ending**. Avoid dark muted openings and abstract crowd scenes.

## Storytelling + Explanation Formula (`@holystories_tv`, 1M–3.9M views)
Reference Short: *"If the Bible forbids tattoos, why do so many Christians have them?"* (**1.1M views in 7 days**, 12.3K subs) + *"Who shut the door of Noah's ark?"* (**3.9M views**). **Perfect match for our `$0` 2D Canvas engine** (clean rounded 2D characters, warm golden skies, lower-center karaoke captions).
1. **Curiosity / Contradiction Hook (0–5s):** Ask a question everyone *thinks* they know the answer to, or point out an overlooked detail (*"Who shut the door?"* / *"If the Bible forbids X, why do Christians do Y?"*).
2. **Pull the Receipt:** Validate the question straight from the verse.
3. **Context Flip ("Look one line up"):** Reveal a surprising detail right beside it that breaks the assumption.
4. **Human Historical Explanation:** Explain *why* it mattered in that world (short, vivid, never textbook-dry).
5. **The Jesus Reversal ("Here's what gets me"):** Turn the OT detail into an emotional revelation about Jesus / God's love.
6. **Personal Triumphant Payoff:** Speak straight to the viewer's heart in 1 unforgettable sentence.
