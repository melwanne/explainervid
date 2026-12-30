# Reference Style Guide — Full-Bleed Rough-Brush Anime Shorts

Locked-in visual rules captured from our reference screenshots (`loomingLord` + `dragonHead` at `0:02` and `gandalfBack` + gate/fire burst at `0:08`):

## Non-Negotiable Visual Rules

1. **NO Top White Pill Header** — Let full-bleed artwork own the 9:16 frame edge-to-edge.
2. **Huge Hero / Boss Scale (75–95% of Frame)** — Never place tiny distant figures under a plain empty circle sun.
3. **Thick Black Ink + Bold Amber Rim-Lighting** — Heavy dark outer contours (`#120e12`) paired with thick glowing amber/orange inner rim strokes (`#ff9a48` / `#ffb703`) hugging both sides of shoulders, capes, arms, and armor plates.
4. **Painted Mottled Texture Everywhere** — Warm ochre/amber/burnt-sienna `wiped()` washes + `T.stain()` pigment pooling on skies, armor, capes, stone walls, and valley floors. Zero flat vector fills.
5. **Jagged Multi-Layer Bursts & Framing Walls** — 4-layer jagged fire/shock bursts (`#8c2419` → `#d9581a` → `#ffb703` → `#fff4c2`) and dark stone canyon/gate walls on left & right edges with glowing inner rims.
6. **Use All Flagship Modules** — Combine `rough-brush.js` (`tools`, `wiped`, `redrawn`, `inkFlash`, `branch`), `rough-lord.js` (`loomingLord`), `rough-duel.js` (`duelSky`, `trail`, `rays`, `cracks`, `shards`, `eyeShot`), `rough-duelists.js` (`duelist`, `weaponHead`, `inked`, `blend`, `poseAt`), `rough-scene.js` / `rough-sites.js` (`ridge`, `ground`, `smoke`, `burst`, `rush`, `smear`, `ash`, `glow`, `rock`), `rough-bible.js` (`drawWarmBackdrop`, `drawStoneFrame`, `drawJaggedBurst`, `drawHeroBack`, `drawRollingStone`, `drawLightBeam`), `rough-lion.js` (`drawLion`, `drawLionClose`, `drawAngelPresence`), and `rough-depth.js` (`diorama`, `flight`).
7. **High-Retention Pacing (Benchmark: `75.8%` stayed / `0:21` AVD on `0:20` Short):**
   - Target **`19–21s` total** (`52–62` words across `7–8` scenes).
   - Opening hook **≤ 7 words (~1.8–2.4s)** straight into concrete physical action at `0.0s` — **no negated hooks** (*"did not / didn't / never"*).
   - Keep beats at **`2.0–2.8s`** each with a new perspective and escalating stakes.
   - Keep the **final scene ≤ `2.6s`** with no slow wind-down to minimize the `0:18–0:20` drop and encourage replays.
8. **Unique Perspective & Composition Per Scene** — Never repeat the same camera angle, distance, layout, or centered archway across scenes. Rotate deliberately across macro close-up, low-angle towering, high-angle looking down, over-the-shoulder, tight side profile, wide establishing, Dutch tilt, and off-center framing.

## Approval Gates (Hard Rules)

1. **Character Approval Gate (Before Storyboard):**
   - For every **new or redesigned character**, define them in `projects/<name>/cast.js`, run `npm run story -- cast <name>`, show `out/cast.png` to the user, and **suggest improvements if needed** (anatomy, proportions, likeness, silhouette, rim lighting).
   - **Never** render the storyboard (`npm run story -- sheet <name>`) until the user explicitly approves the character sheet and you run `npm run story -- approve-cast <name> <code>`. (`story.mjs` enforces this automatically whenever `cast.js` exists, and invalidates approval whenever `cast.js`, `out/cast.png`, or any `*-art.js` changes.)
2. **Storyboard Approval Gate (Before Final Render):**
   - **Never** run `npm run story -- approve` or `npm run story -- make` until the user explicitly approves the current `story-sheet.png`.
   - Always generate `npm run story -- sheet <name>` first, show it, and wait for a clear yes.

## Character Design Reference & Pipeline Tweaks

- **Reference sheet:** [`projects/samson-pillars/refs/samson-character-sheet-ref.jpg`](../projects/samson-pillars/refs/samson-character-sheet-ref.jpg)
- **Locked style anchor:** [`core/stories/style-anchor.json`](../core/stories/style-anchor.json) / [`core/runtime/cast-style-anchor.js`](../core/runtime/cast-style-anchor.js) (`defaultSeed: 420719`, shared `style_prefix` + `negative_prompt` + clean ink/cel palette).
- **Separate high-res panels → Pillow stitching:** `npm run story -- cast <name>` renders every pose & close-up separately at `1024px` into `out/cast-panels/`, writes `manifest.json` with the locked seed/prompts, and runs [`core/scripts/stitch-cast.py`](../core/scripts/stitch-cast.py) to draw crisp non-clipping labels and matching silhouettes.

## Reusable Helpers

See [`projects/david-goliath/dg-art.js`](../projects/david-goliath/dg-art.js) for the reference implementation (`drawWarmBackdrop`, `drawStoneFrame`, `drawJaggedBurst`, `drawDavidBack`, `goliathHelm`, `GOLIATH_LORD_COL`, `roughSling`, `roughStoneShot`, `roughShot`) and [`core/runtime/anime-short-template.js`](../core/runtime/anime-short-template.js) for Taisho layout helpers.
