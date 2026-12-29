---
name: 2d-animation-cinematography
description: >-
  2D animation craft, visual storytelling, camera staging, and script-synced physical acting principles for deterministic pure-code Canvas 2D / SVG / Three.js explainer videos and Shorts.
  Use before authoring any character-driven, comic/manga, editorial cutout, or narrative explainer scene to eliminate static poses, anatomy/layering bugs, weak openings, and flat staging.
---

# 2D Animation & Cinematography Craft (`2d-animation-cinematography`)

**LOTR Shorts:** Follow the [shared series standard](../../docs/SHORT_RUNNER.md) instead of generic production examples.

Turn deterministic `t`-driven Canvas 2D scenes into genuine **motion-comic / editorial cinema** rather than static illustrated slideshows. Apply these four pillars before writing scene code.

---

## 1. Shot 1 Supremacy (Thumb-Stopping Architecture)
**Story overrides technique:** Apply the [Shorts casting and caption rules](../explainer-video/references/director-playbook.md#shorts-casting-and-captions). Never insert a generic portrait to demonstrate facial acting. Stage the actual conflict, respect the setting, and keep panel edges out of the caption area.

- **Shot 1 MUST always be the single highest-craft, most eye-catching frame of the entire video.** Never spend your best portrait/lighting craft on Beat 9 while opening Beat 1 on a wide full-body rig standing under empty sky.
- **Frame 1 (`t = 0.00s`) Full-Scale Presence:** The primary subject and visual conflict must already fill **75–90% of the illustration zone** on Frame 1 (zero fade-in from blank, zero `scale = 0` pop-in delay, zero large empty upper sky).
- **0.0–0.4s Pattern-Interrupt Impulse:** Trigger an immediate kinetic/visual hit inside the first `0.4s` (mandala burst, blade/ink slash, shattering mask, camera shake + 2-frame flash) synced to a crisp opening Foley cue (`sub_drop`, `stamp`, or `shutter`).
- **Hard Shot 1 Duration Cap (`1.8–2.8s` Max on 9:16 Shorts):** Never hold Shot 1 for `4–5s`. If Sentence 1 lasts longer than `2.8s`, **cut mid-sentence** at the natural clause pivot (`Shot 1A: 0.0–2.3s` → `Shot 1B: 2.3–4.6s`) so the visual transforms while the opening claim resolves.
- **Continuous 0–3s Motion Arc (Zero Static Holds `> 1.5s`):** Never let Shot 1's animation finish at `t = 0.4s` and idle. Pair the `0.0–0.4s` impulse with continuous `st.useCamera` motion (slow punch-in `1.00 → 1.09×` or drift/rack-zoom) AND a **mid-shot escalation beat at `1.2–1.8s`** (fracture widening, shadow surging, prop snapping, or reaction shift) leading directly into the cut to Shot 2.
- **First-10s Cut Rhythm & Max Shot Length:** Execute **3–4 distinct visual cuts inside `0.0–10.0s`** (`1.8–2.8s` each), and cap **every** 9:16 Short shot at **`<= 4.5s`** (split 6–8s beats across 2 distinct camera scales/layouts instead of holding one 8s frame).

---

## 2. Script-Synced Physical Acting (Every Verb = Visible Motion)
Never leave a character frozen in a static pose preset while the narrator describes a physical action. Every concrete verb in `captions.json` (*"handed"*, *"crawls"*, *"tearing off"*, *"shatters"*, *"rebuilds"*, *"strikes"*, *"kneels"*) must animate across a clear **3-stage keyframed arc** at silky 30 fps:

1. **Anticipation (`0.15–0.30s` before the word):** Slight opposite lean, arm draw-back, or intake tension (`headTilt`, `torsoLean`).
2. **Action Impulse (`0.35–1.40s` across the spoken verb):** Drive joint angles (`leftArm`, `rightArm`), clipped material waves, or prop trajectories with `Easing.easeOutCubic` / `Easing.easeInCubic` / `spring()` — adding subtle high-frequency tremor (`Math.sin(t * 42) * 0.035`) on strain beats.
3. **Follow-Through / Consequence (`0.40–1.20s` after impact):** Rebounding shards, stretching/snapping strands, recoil, or reaction cut (e.g., razor eye-strip snapping wide open).

### Proven Pure-Code Action Recipes
- **Prop Handoff (`"handed"`, `"offered"`):** Interpolate the giver's `rightArm` (`upper`/`lower`) smoothly from retracted to outstretched, and anchor the prop strictly to the returned `joints.rightHand` coordinates so it never floats on the forearm. Counter-animate the receiver's `headTilt` or gaze.
- **Mask / Costume Peel (`"tearing off"`, `"reveals"`):** Animate both arms straining outward/upward while an organic jagged clip path peels back over the head to expose the human eyes/jaw underneath, bridged by stretching strands between `joints.leftHand`/`rightHand` and the peeling edge.
- **Material Overtaking a Limb (`"crawls across"`, `"consumes"`):** Draw the base limb/glove first, then re-draw the transformed limb inside an animated undulating `ctx.clip()` wave advancing wrist-to-knuckles, topped by leading tendrils.
- **Spell / Projectile Shatter (`"never reached"`, `"blocked"`):** Thrust the caster's arm forward to grow the projectile, fly it into an unyielding barrier on the exact verb timestamp, then spawn rebounding angular shards + `applyImpactJuice` + `drawImpactOverlay`.

---

## 3. Cinematography, Framing & Camera Grammar
- **Scale & Layout Rotation:** Alternate across at least 3 distinct camera scales — **Macro Eye/Prop**, **3/4 Bust Portrait**, **Waist-Up Action Crop**, and **Low-Angle Wide Establisher** — and never repeat the same multi-panel layout or shot scale in two consecutive beats.
- **Slanted / Diagonal Panel Geometry (`diagonal_duel`, `triptych_cascade`):** Diagonal dividers have uneven headroom from left to right. Always consume `drawMangaLayout`'s safe inscribed bounds `{ cx, cy, safeX, safeY, safeW, safeH }` to center and scale subjects to **75–85% of the safe slice** so hoods, hands, and doorways are never clipped.
- **Reuse Tested Primitives Over Scratch Curves:** For close-up portraits, embraces, combat arms/hands, and character dissolves, import `drawSculptedBust`, world-space `drawTaishoArm`, and offscreen `drawPetalDissolve` (`destination-out` alpha erosion) from `/core/runtime/taisho-rig.js` instead of hand-rolling mirrored `facing = -1` polyline arms or hard `ctx.clip()` wedges. Every `drawSculptedBust` call MUST extend past the panel bottom or sit behind a grounding foreground prop (never floating with a visible horizontal bottom edge), and Shot 1 MUST match the hook's emotional lighting and contrast (dark/chiaroscuro for thriller/stakes hooks, never a bright flat room).
- **3-Plane Cinematic Depth:** Separate every wide or establishing shot into (1) softly blurred/dark foreground framing silhouettes (`drawForegroundParallax`), (2) razor-sharp rim-lit midground hero, and (3) low-contrast lore-accurate background architecture/environment.
- **Seamless Loop Match-Cut (9:16 Shorts):** Mirror the opening shot's layout geometry and central motif during the final `0.7–1.0s` so the closing line loops grammatically and visually straight back into Frame 1.

---

## 4. 2D Anatomy, Layering & Surface Hygiene Invariants
Enforce these hard rules on every custom Canvas 2D drawing and rig call:
1. **Necks ALWAYS Inside Collars:** Draw the neck *behind* the torso/shirt and wrap a curved collar rim *over* the base of the neck (or stroke only outer side edges for seamless bodysuits). Never draw a rectangular `strokeRect` neck box on top of a chest, and never draw thick double black rings that read like a choker.
2. **Connected Limbs Only:** Never poke a disembodied hand/wrist in from a frame edge without a believable connected shoulder/forearm line unless the entire shot is a dedicated macro limb cutaway.
3. **Canon Character Readability:**
   - Give long-haired characters side-draped wavy locks (`hairStyle: "long_wavy"`) framing the jaw/shoulders without painting a solid brown bib over the chest/collar.
   - Render goatees as a thin arched mustache *above* the lips + pointed chin beard *below*, leaving the mouth cleanly visible (never a solid black block covering the lips).
   - Keep iconic details faithful (e.g., Doctor Strange's silver-grey temples via `hairStyle: "strange_temples"`, Spider-Man's white lenses & web grid, Doom's slotted iron mask & pine hood).
4. **Organic Monsters & Worlds (Zero Primitive Clipart):** Never draw symbiotes, beasts, or colliding planets as smooth rounded domes, plain solid circles, or single zigzag lines. Sculpt jagged anatomical silhouettes, coiling tendrils, individually tapered fang/claw clusters, continents/clouds/debris on planets, and authentic environmental props (cafe windows & pendant lamps for coffee shops; backlit bottle shelves for bars).
5. **Surface & Atmosphere Cleanliness:**
   - Never stamp tiled radial dot-wash patterns (`stock.wash`) at full opacity onto smooth pale skin in extreme close-ups (causes blotchy spots).
   - Always feather atmospheric mist/haze gradients cleanly from `alpha = 0` at both top and bottom edges (`0 -> peak -> 0`) so no hard horizontal seam cuts across columns or skies.
   - Match cloak/character outline colors to the scene lighting (never leave bright white sticker outlines around dark characters in moody halls).

---

## 5. Classical Painting & Lighting Modes (`/core/runtime/painting-modes.js`)
Re-exported from `/core/runtime/taisho-rig.js` (zero `ctx.filter`, zero `Math.random()`):
- **Tenebrism (`applyTenebrism`):** Caravaggio spotlight carved out of near-total obsidian (`darkness: 0.93`). Use for **Shot 1 hooks, villain reveals, and suspense beats** to stop Shorts scrollers instantly.
- **Sfumato (`drawSfumatoForm`, `applySfumatoVeil`):** da Vinci smoky radial glazes with soft translucent umber outlines. Use for **painterly close-up skin, dreams, ghosts, flashbacks, and fog**.
- **Notan (`applyNotanPass`):** Japanese 2–3 value dark/light graphic posterization (`preserveAccent: true` keeps gold/crimson focal objects vivid). Use for **Taishō combat silhouettes and stark mobile readability**.
- **Grisaille (`withGrisaillePass`):** Monochrome tonal underpainting (`cool_slate | warm_sepia | silver_ink | verdigris`) + optional `glazeFn(ctx)` selective color glaze. Use for **lore flashbacks and extreme focal contrast**.
- **Cangiante (`CANGIANTE_PALETTES`, `createCangianteGradient`, `fillCangiante`):** Hue-shifted shadow → highlight ramps (plum/indigo shadows, amber/jade highlights) replacing muddy black shading. Pass `shadingMode: "cangiante"` (or `"sfumato" | "tenebrism"`) and optional `cangiantePalette` directly to `drawSculptedBust` and `drawTaishoArm`.
