# Long-Form Dark-Fantasy Anime Memory (`16:9`)

Separate memory file for **long-form YouTube videos (`16:9`, 2–5 min)** modeled after `@Amenimate`'s dark-fantasy painterly anime standard (`https://youtube.com/shorts/igS1h_xPqyo`). Keep this separate from the `$0` Canvas 2D Shorts baseline (`docs/SCRIPT_LEARNINGS.md`).

## Cost-Efficient Hybrid Production Formula
- **40% Animated (`Google Flow` / `Veo 3.1 – Fast`, `16:9`, `8s` clips):** Reserve AI video credits strictly for entrances, confrontations, and climax beats. Use **`Quality`** only for the single climax beat if Fast mode blurs the frame.
- **60% Still Keyframes (Ken Burns Motion + SFX):** Use high-res `16:9` stills with slow editor keyframes:
  - **Acts 1–3 (Tension):** Slow zoom-in `100% → 108%`
  - **Peak Reveal Line (e.g., "We are many"):** Subtle 2-frame shake + zoom-in `100% → 110%`
  - **Act 5 (Resolution / Dawn):** Slow pull-back `108% → 100%`
- **Audio Rule:** Low dark drone under Acts 1–3 → cut to **total silence** right before the climax command → sub-bass boom on impact → warm piano/strings under golden dawn resolution.

## Quality Lock (Start Every Prompt With This Exact Line)
- **Lead Every Prompt With:**
  `High-end dark-fantasy 2D painterly anime style, rich detailed digital shading, intense chiaroscuro lighting, volumetric smoke and drifting embers, cinematic 35mm filmic depth, crisp sharp details, widescreen 16:9.`
- **Hard Rule:** **STOP using `"flat cel-shaded colors"`** — it makes scenes look low quality. Match the exact high-detail visual quality of Scene 1.
- **Technical Negatives:** `No text, no watermark.` *(Animate prompts: `No subtitles, no text.`)*
- **Settings Reminder:** Always instruct **`16:9` · `Veo 3.1 – Fast` · `x1`** (or **`Quality`** for the climax beat) with smooth camera motion baked directly into the Animate prompt.

## Guardrails (Keep Only These 4)
1. **Possessed Man (Legion):** SHORT cropped messy dark hair, patchy stubble, torn grey-brown cloth, haunted human eyes.
2. **Jesus:** Shoulder-length dark brown hair, neat short beard, clean cream linen tunic + muted terracotta mantle, serene human eyes.
3. **Jesus Cleanliness & Reverent Victory:** No chains, no smoke, no red eyes, and no dark aura on Jesus. Show His calm, reverent victory—not superhero blasts.
4. **Animation Step:** Specify **`Veo 3.1 – Fast`** (or **`Quality`** for the climax beat) + smooth camera motion.

## Approval Gate (Hard Rule — Same as 2D Shorts)
- **Always present the full storyline & scene-by-scene storyboard FIRST** and wait for explicit user approval **before** delivering Google Flow prompts or generating any images/clips.
- Only proceed to image/animation prompts after the user confirms they like the storyline, pacing, and ending.

## Active Long-Form Project: Jesus vs. Legion (Mark 5:1–20)
- **Runtime:** ~3:00 (`16:9`)
- **Assets:** `10` Image + Animate pairs (or `4 × 8s` Google Flow clips + `9 × 16:9` still keyframes).
- **Storyboard:** [`docs/JESUS_VS_LEGION_TRIAL_1_STORYBOARD.md`](JESUS_VS_LEGION_TRIAL_1_STORYBOARD.md)
- **Next Candidate Story (already drafted for Shorts):** Archangel Michael vs. the Dragon / Lucifer (Revelation 12:7–9) — 3 chained `8s` Flow clips (`20s` trimmed).
