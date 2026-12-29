# Taisho Canvas controls

## Start here across coding assistants

**All series:** Search `python core/scripts/lean.py find` before drawing. Apply the [portable asset contract](LEAN_SHORTS.md#portable-asset-contract) to every reusable character, environment, prop and visual effect. Reuse across unrelated stories when appropriate and authorized; do not import another series' style or casting rules.

Use the [animation skill](../skills/taisho-animation/SKILL.md) for production decisions and the [capability manifest](taisho-capabilities.json) for import paths, public functions, render defaults and example files. Manifest paths are relative to the repository root. This guide is the shared reference; keep agent-specific files short. If an assistant does not load project rules, explicitly direct it here and to [AGENTS.md](../AGENTS.md).

Run `npm run serve` from the repository root and open `/core/examples/taisho.html` on the printed local server. The [gallery](../core/examples/taisho.html) links to both orientations. These silent, dependency-free Canvas scenes require no private project files:

| Goal | Study | What to reuse |
|---|---|---|
| Shield block under fire | [The Bastion](../core/examples/bastion.html) | Eye lead, planted stance, engraved materials, fortress parallax and staggered reactions |
| Two actors sharing one prop | [Harbor](../core/examples/harbor.html) | Hand targets, finger curl, solved anchor, harbor materials, close-up continuity |
| Emotional dialogue and camera | [Signal](../core/examples/signal.html) | Gaze before head turn, timed mouth shapes, light shaft, cut and rack focus |
| Walk, run, speak and spar | [Drill](../core/examples/drill.html) | Planted feet, moving root, two speech tracks and mirrored hand contact; authored motion, not a physics engine |

Generated `projects/` content is generally ignored. Do not assume prior designs, audio, user preferences or chat history travel with a clone. Record reusable techniques in the checked-in examples instead. The [production pipeline](../AGENTS.md) and [story rules](../skills/explainer-video/references/director-playbook.md#shorts-casting-and-captions) still apply.

## LOTR visual default

Use the [shared series standard](SHORT_RUNNER.md) for production, independent review and approval across assistants.

**Continuity:** Use `lotr.gollumManga` (`drawGollumManga`) for Gollum in new series shots. Keep the rounder `lotr.gollum` for legacy projects or an explicit alternate look.

**Script openings:** Start with the action, decision or consequence in a short declarative sentence. Skip questions (including “What if,” “How” and “Why”), conditional lead-ins and filler like “Imagine.” For alternate endings, use wording such as “could have” to signal speculation without delaying the story. Check the first spoken line before generating narration.

**Series subtitles:** Use `drawMangaSubtitles(st, t, phrases, goldFrom)` from [taisho-subtitles.js](../core/runtime/taisho-subtitles.js) after compositing. Use word-aligned `[startSeconds, text]` phrases, one or two lines with a deliberate `\n` break. Keep the reference's bold Georgia, ivory first line, coral second line, soft shadow and fixed position. Reserve gold for the final payoff. No karaoke, bars, outlines or per-episode styling. Check the longest phrase and last reveal at phone size.

**Series benchmark: Gollum's alternate ending** (`projects/letter246-manga/out/short-9x16.mp4`). Before storyboarding, review the rendered sequence, not just a poster or source. Use `frodo-kept-the-ring-taisho` and `gandalf-ring-v2-taisho` as supporting cinematography references. Neither `drowned-gold-taisho` nor `drowned-gold-hook` is a style template, even for an ocean story. If local renders are missing, name the missing references and use this written standard; do not silently substitute the latest project.

**Retention edits preserve the look.** Aim for 25–30 seconds when the story supports it. Start narration and visible conflict on frame one, reveal the stakes within 2.5 seconds, and end on an emotional consequence without a generic outro. Check actual voice timing. Cut exposition before cutting acting beats; never rush the voice or lose the payoff to hit a time target.

**Choose the opening layout from the script.** Identify the first action and what the viewer should learn next. For a single decision, hold a full-frame performance. For a delayed reveal, cut from the gesture to its consequence on the spoken cue. For a pursuit, track the movement. Use simultaneous panels only when seeing two subjects together adds meaning; never default to a portrait above a prop. Check the last few openings for accidental repetition. Use word timing to motivate cuts, not a fixed shot count or a transition on every caption.

**Read the scene as a manga page.** Even a prop-led theory needs a person with something to lose. Show a meaningful decision through gaze, posture, hands and expression, not an anonymous reaction cutaway. When using panels, let one move while the others hold. Echo framing when a gesture changes meaning. Keep aged paper grain, restrained vermilion accents and occasional ink slices or washi sweeps at narrative turns.

**Before export:** Compare clean phone-size frames of the opening, a character gesture and the payoff with the benchmark or written standard. Check expressive acting, panel progression, shadow depth, selective amber light, ink texture and borderless captions. Report the evidence for each beat. If bright flat graphics, object montages or generic zooms have replaced the character story, restage and recheck before delivery. Passing technical QA alone is insufficient.

For hand-coded LOTR Shorts (not story files), default to **dark ink panels with selective amber light** unless the user requests another treatment. The direction below captures the four supplied frames; neither the screenshots nor the earlier `frodo-kept-the-ring-taisho` project is required in a fresh checkout. Use the [cast pack](../core/characters/INDEX.md) for identity and articulation. The model sheets show anatomy, not final shot lighting or composition.

- **Faces:** Keep fine black contours, angular cheek shadows, expressive almond eyes, small highlights and restrained mouths. Frodo has dark parted hair, green eyes, an ivory collar, brown waistcoat, forest cloak and a pointed leaf clasp. Give Gollum sparse hair rooted on a gray-green scalp, hollow cheeks, deep sockets and yellow-green eyes. Keep his silhouette gaunt; avoid exaggerated ears or glowing turquoise eyes. Preserve Sam's warmer hair, broader face and pack strap.
- **Light:** Build from near-black silhouettes against a deep oxblood wash. Use muted greens and browns in cloth, cool steel planes on armor, a thin amber rim on the lit edge and a small warm glow around the Ring. Keep brightness local. Use fine directional ink lines and layered, curved red-orange fire instead of a bright scenic backdrop competing with the faces.
- **Panels:** Use `drawMangaLayout` from the [rig](../core/runtime/taisho-rig.js). Pair Frodo and the crowned silhouettes or Sauron and Frodo in `diagonal_duel`. Contrast a tall flame with a figure under an arch in `vertical_diptych`. For Gollum, use `eye_strip_mid`: face above, a tight crop of the same eyes across the middle, Ring and fire below. Reframe each subject for the panel. Use a continuous shot when physical contact must read clearly. Keep gutters between story images, never as subtitle dividers.
- **Review:** Compare a clean portrait, an interaction and a panel transition against the references at phone size. Check silhouettes, eye direction, wardrobe and the warm focal point. Keep faces and hands clear of controls and borderless captions. Retain expressive motion and full local render quality; this is an art direction choice, not an economy setting.

### Engraved light

For the original ink look, keep the authored face, hair, cloth and panel proportions. Add `engraving: {strength: 0.55, seed: 7}` to a portrait as in [Signal](../core/examples/signal.html). It follows the local `light.angle` unless overridden. Omit it for legacy playback. Keep the seed fixed per actor and animate the light, not the hatch positions.

For custom faces import `drawEngraving` from [taisho-engraving.js](../core/runtime/taisho-engraving.js). Call `drawEngraving(ctx, silhouette, {x, y, w, h}, {angle, strength: 0.6, rim: '#ffc369', detail: 1})` after the base fill, before the features, inside the actor transform. Use a closed Path2D and its local bounds. Angle is in radians from local right; strength and detail are 0–1. Detail zero skips cuts but retains shadow and rim. The pass clips to the silhouette without an extra canvas.

### Warm face shadow

For a shaped, skin-toned shadow instead of the engraved wash, pass `faceShade:{depth:.7,seed:4}` to a portrait or body, as in [The Refusal](../core/examples/pop.html). `depth` runs from 0 (clean, soft) to 1 (dark ink panel); use about .7 for LOTR. `strokes` (0–1) sets the pen strokes in the cheek and drops out by itself on small faces. The shadow falls on the side away from `light.angle`. It replaces the default cool light plane and the under-eye hatching, so leave `engraving` out. Warm the neck and coat to match with `light:{shadow:'#6a4038',rim:'#b87a5c'}` and `skinShadow:'rgba(84,36,34,.42)'`. Omit `faceShade` for legacy playback. It applies to the organic face, not masks. Custom faces can call `drawFaceShade` from [taisho-face.js](../core/runtime/taisho-face.js) after the base fill. Run `node core/tests/taisho-face.mjs`.

### Layered hair

For side-parted hair pass `hairLocks:true` to a portrait or body, or set its colors as in [The Refusal](../core/examples/pop.html): `hairLocks:{shine:'#C98A45',shadow:'#160A0E',cast:'#8C5448',ink:'#120e10',depth:.7}`. `shine` is the highlight, `shadow` the gaps and strands, `cast` the forehead shadow and `depth` (0–1) the shadow strength. The base color stays the actor's `hair`. Shine follows `light.angle`, locks move with `dynamics`, and strands drop out on small faces. It replaces the default parted style only; helmets, victory rolls and other named styles keep their own drawing. Leave `materials` for costume detail and omit `hairLocks` for legacy playback.

For another cut copy `PARTED_LOCKS` from [taisho-hair.js](../core/runtime/taisho-hair.js), move the locks and pass it as `style`. Run `node core/tests/taisho-hair.mjs`.

### Cloth folds and layer shadows

For Sam pass `drawSamWardrobe(ctx,joints,scale,facing,{cloth:{depth:.7,angle:light.angle}})`, as in [The Refusal](../core/examples/pop.html). It adds folds, shadows under the collar and strap, stitched leather and a shaped buckle. Omit `cloth` for legacy playback.

For another garment use [taisho-cloth.js](../core/runtime/taisho-cloth.js). Call `drawClothFolds(ctx,path,{x,w},folds,{depth,angle})` after the base fill and before the outline. Each fold is `[x0,y0,controlX,controlY,x1,y1,width]` in garment units. Place folds by hand where cloth hangs, bends or is pulled, let them taper out and don't cross them. Call `drawLayerShadow(ctx,below,layer,{dx,dy,depth})` before painting a strap, collar or cloak over other cloth. Use the same `depth` and light angle as `faceShade`. Pass `blend:true` to `drawCoatArmBack` over a shaded coat. Run `node core/tests/taisho-cloth.mjs`.

### Brace, B+ materials and battlefield depth

See [The Bastion](../core/examples/bastion.html) for a silent six-second study. Compile `createBrace({impact:3,x,y,scale,facing:1})` once per layout and spread `brace(t)` into `drawActor`. Times are seconds; `tempo` scales the gesture, not scene time. Use `rightHand` from the solved rig and the sample's local `roll` for the shield; mirror the prop with the actor. This is authored blocking, not collision detection.

Set `materials:{strength:.8,seed:4}` on a pose for swept parted hair and costume detail. Add `engraving` separately for face shading. For props call `drawInkMaterial(ctx,path,bounds,'steel',options)` after filling and before outlines. Other kinds are `hair` and `cloth`; use the engraving controls above. Leave materials unset for legacy shots.

Paint `drawBastion(ctx,{W,H,floor,t,impact,pan,seed})` before the cast. Use logical pixels for floor and horizontal camera travel. The two walls and soldier line move at different rates; fixed soldier indices keep delayed reactions consistent across seeks. Omit impact for idle ranks.

### Accent timing and subject separation

See [The Refusal](../core/examples/pop.html); add `&pop=0` to compare the same blocking without either control. Import both from [taisho-pop.js](../core/runtime/taisho-pop.js) and create them once, outside the frame loop.

`createAccent({hit,release})` times one decisive gesture: wind-up, snap, overshoot and settle. Set `hit` to the spoken word's start in seconds. Interpolate the pose with `value`, which goes below 0 and above 1; clamp it for finger curl. Use `impact` for a small camera kick. Sample secondary parts 0.06–0.12s later. Reserve accents for the one or two gestures that carry the story; quiet beats should keep plain easing.

`createSubjectPop({economy:st.economy})` returns `pop(ctx,draw,options)`. Call it after the backdrop. `separation` (0–1) quiets everything already painted, `pool` puts a local glow behind the actor and `light` adds a rim on the lit edge. Match `light.angle` to the portrait light. Paint only the opaque subject in `draw`, using the context it receives. For a hand in front of the body, use a second call with `separation:0`. Omit both helpers for legacy playback. Run `node core/tests/taisho-pop.mjs`; pass an output directory to save comparison stills.

### Raised arm and open palm

Use `drawCoatArm(ctx,{shoulder,elbow,wrist,width,sleeve,cuff,light,hand})` from [taisho-arm.js](../core/runtime/taisho-arm.js) for a portrait gesture with the palm toward the viewer: refusing, stopping, waving or swearing an oath. Prefer it to `drawSleevedHand` in new shots; that one stays for finished videos. See [The Refusal](../core/examples/pop.html).

Joints are `{x,y}` points in the caller's space and `width` is half the sleeve thickness. Place the shoulder inside the coat and match `sleeve` to it, since the shoulder has no outline. `hand` takes `scale`, `angle`, `side` (1 or −1 for the thumb), `skin` and `curl` (0–1 or five values, thumb first). Keep the hand clear of the face. With a rim pass, paint `drawCoatArmBack` straight onto the body and only `drawCoatArmFront` through `pop`. `drawPalm` draws the hand alone. For gripping props use `drawJointedHand`. Run `node core/tests/taisho-arm.mjs`.

## Scenes from a text file

[the-refusal.txt](../core/stories/the-refusal.txt) describes a scene in plain words and [story.html](../core/examples/story.html) plays it. Run `npm run serve` and open `/core/examples/story.html`; add `?story=/core/stories/name.txt` for another file. [choices.txt](../core/stories/choices.txt) lists every choice. Shots are `close-up`, `two people`, `object`, `wide` and `split panel`; pair shots need `With:`, and `holds out an object` needs `Object:`. Mistakes appear on the page with their line number and never reach a capture. A file can hold several scenes. For a finished short with voice, sample sheet and approval follow [Shorts from a story file](STORY_SHORTS.md).

To add a choice, name it in `STORY_CHOICES` in [story-file.js](../core/runtime/story-file.js) and draw it in the matching table in [taisho-story.js](../core/runtime/taisho-story.js) (backgrounds live in `INK_PLACES` in [taisho-ink-places.js](../core/runtime/taisho-ink-places.js); the five that `dark ink` also has are in [taisho-backdrops.js](../core/runtime/taisho-backdrops.js)). List choices that cannot be combined in `SHOT_ACTIONS` or `CHARACTER_LIMITS`. Run `node core/tests/taisho-story.mjs`, which also checks that the story matches the hand-coded [The Refusal](../core/examples/pop.html).

### Retro print style

`Style: retro print` swaps in a painted book-cover look: porcelain faces, gold side light, solid blacks, strong flat skies and paper grain. [sam-retro.txt](../core/stories/sam-retro.txt) and [retro-cast.txt](../core/stories/retro-cast.txt) show it. All eight characters, five backgrounds and four moods are redrawn for it. Five more places exist only here: `stone of erech` (the black stone on its hill), `haunted mountain` (the Dark Door; `lit` 0–1 is the light inside), `rocky hills` (Emyn Muil by moonlight), `dead marshes` (with the candles over the water) and `mount doom` (inside, at the Cracks of Doom). `two people` becomes a collage with the second person looming behind, and `split panel` gains a crimson frame. `STYLE_LIMITS` in [story-file.js](../core/runtime/story-file.js) lists what it lacks: the wide shot, walking and light from the left.

`Style: woodblock print` is that same look in a few aged inks ([taisho-woodblock.js](../core/runtime/taisho-woodblock.js)). `inWoodblock()` changes each colour as it is put on the page, so new characters, places and drawings get the look without extra work; skin, hair and eyes keep theirs. Large flames become curls, clouds get scrolls and `Held pose` freezes one scene. Nothing changes in the other styles.

`Style: rough brush` is what new shorts use, and what a story without a `Style` line gets. It is separate from all of these. Its manga pages are in [rough-panels.js](../core/runtime/rough-panels.js), and `ROUGH_PAGES` in `story-file.js` says which suit each shot. The brush is in [rough-brush.js](../core/runtime/rough-brush.js), the people in [rough-cast.js](../core/characters/rough-cast.js) and [rough-folk.js](../core/characters/rough-folk.js), the places in [rough-places.js](../core/runtime/rough-places.js) and [rough-lands.js](../core/runtime/rough-lands.js) and the framing in [rough-shots.js](../core/runtime/rough-shots.js). It never imports the ink cast, places or shots, and `core/tests/rough-brush.mjs` checks that. To add someone or somewhere, draw them there and add the name to `STYLE_LIMITS['rough brush']` in `story-file.js`.

**Wide action.** `drawPrintFigure(ctx,name,{x,y,size,facing,t})` from [lotr-figures.js](../core/characters/lotr-figures.js) draws a small backlit figure standing on `(x,y)`, for a scene with its own `Drawing`. `hobbit` takes `who` (`Frodo`, `Sam`, `Merry` or `Pippin`; always name each one when two share a scene), `arm` (0 ahead, -1.2 up), `tilt`, `lean`, `wind` and `item` (`sword` or `ring`; `glow` lights Sting when orcs are near); `gollum` takes `plead` (0–1) and `item: 'ring'`; `gollum falling` tumbles with the Ring, placed by its middle, with `spin`. A drawing can add its own portrait panels with `drawPanels` and `drawPrintFace` (from [taisho-story.js](../core/runtime/taisho-story.js)). Never let a lowered blade cross the other person. Set it over `drawPrintBackdrop` and keep the feet above 0.66 of a portrait frame, clear of the captions.

**Men, ghosts and filled ground.** `warrior` is a grown man: `who` picks a look from `WARRIORS` (`Isildur`, `Aragorn`, `king`, `hillman`, `spearman`), each with his own stance and far arm (`off` moves that arm), and he takes `arm`, `tilt`, `lean`, `kneel`, `bow`, `walk`, `item` (`sword` or `spear`) and `broken`. `ent` is a walking tree-man about four times a hobbit's height: `who` is `Treebeard`, `ent` or `entwife`, with `arm`, `off`, `walk`, `lean` and `seed`. Draw anything inside `drawSpectral(ctx, k=>…)` to make it a ghost; `melt` fades it away. The `King of the Dead` is a ghost unless a pose says `alive:true`. Under wide figures use `drawPrintGround`, which fills the frame to the bottom with rock and a stream (or fire), instead of plain black.

**Newest direction.** For new people prefer smaller eyes, defined lips, fine hatching over soft shading, human proportions, flat colour with more solid black, and stiff, poster-like poses. The King of the Dead set the look and the whole cast now follows it. For a new person set `hatched:true` and `ink` on the face, call `hatch(K,{…})` in its `marks`, and pass `flat:true` to `drawPrintCoat`, `drawPrintNeck` and the `sleeve`: gold light then has a hard edge broken by pen strokes. `K.light(edge, far, {…})` draws that light on anything else. Aragorn's stubble is a chosen exception to following the books.

**The cast in shorts is flat ink.** Retro print stories draw everyone from `INK_CAST` in [lotr-ink.js](../core/characters/lotr-ink.js): one even colour per surface, ink fold lines, no shadow on the sides of faces, necks or clothes, and colours that follow the books. This replaces the gold side light and solid black described above. The shared pen, coat, neck and arm are in [taisho-ink.js](../core/runtime/taisho-ink.js). Preview with `core/characters/lotr-ink.html`.

**So are the places.** `drawInkPlace(ctx,name,{W,H,t})` in [taisho-ink-places.js](../core/runtime/taisho-ink-places.js) draws all eleven backgrounds as flat stacked colours with ink outlines: no gradients, side light or big black areas. `black:true` gives `harbor` the Corsairs' black sails, `stone:false` leaves out the Stone of Erech and `lit` (0 to 1) sets the light in the Dark Door. Use it in new drawings; `drawPrintBackdrop` still draws the earlier painted set for older ones. Preview with `core/characters/ink-places.html?place=<name>`.

**Necks follow heads.** A pose's `x` moves only the head. `drawInkNeck` leans after it through `K.neck`, so use `drawInkNeck` for a new person, or shift your own neck's top by `K.neck`. To move a whole person, translate the canvas instead.

People move through [taisho-acting.js](../core/runtime/taisho-acting.js): head, chest, arms and cloth follow each gesture with their own lag, each mood has a late second moment, and people hold a drawing for three frames while the camera and place stay smooth. `Drawing` scenes don't get this by themselves; use `createPrintPerson`, or `holdDrawing(t)` for your own shapes.

The surge lives in [taisho-surge.js](../core/runtime/taisho-surge.js) and runs on one clock over two scenes (`SURGE` and `surgeClock` in taisho-acting.js), so it meets at the cut whatever the voice's length. Camera moves are `CAMERAS` in taisho-ink-shots.js. `shout` (0 to 1) in a pose opens the mouth for a shout.

Whole bodies are in [lotr-ink-bodies.js](../core/characters/lotr-ink-bodies.js): the same head as the close-ups, with legs, clothes and arms for every action. To add someone, write their entry in `INK_BODIES` and add their name to `BODY_CAST` in `story-file.js`. An entry can change `feet`, `fit` (moves Aragorn's arm positions to another build), `legs`, `acts` (arms of their own in an action), `sword`, `raise` and `frame` (size in each shot). The ground for each place and the low camera are in [taisho-ink-shots.js](../core/runtime/taisho-ink-shots.js). In a `Drawing` scene, call `createPrintPerson({...}).stand(ctx,t,{x,y,size})` with the feet at `x,y`.

The drawing tools are in [taisho-print.js](../core/runtime/taisho-print.js); each person's face, hair, gestures and stance start from an entry in [lotr-print.js](../core/characters/lotr-print.js), and `lotr-ink.js` gives them their ink colours and clothes. To add a person, copy the nearest entry in both and change its numbers; movement and moods come free.

Give every spare canvas that is drawn onto the stage `{willReadFrequently:true}`. One kept on the graphics card can make long or busy stories go blank.

Give each person their own look, never a recoloured copy. These settings are all optional:

| Setting | What it changes |
|---|---|
| `face.nose` | `len`, `wide`, `bridge`; `bulb` rounds the tip, `hook` adds a bony bump, `snub` turns it up |
| `face.eye` | `size`, `wide`, `tall`, `tilt`, `gap`, `hood` (heavy lids), `bags` |
| `face.brow` | `weight`, `up`, `near`, `arch`, `flick` |
| `face.mouth` | `wide`, `thick`, `dy`, `lip` |
| `rest` | their usual expression, added to every mood |
| `build` | hands: `slim`, `long`, `knuckle`, `nails`, `tones`, `plate` |
| `gestures` | `refuse`, `offer` and `reach`: a `PRINT_HANDS` pose with its own height, slant and size |

**Poses.** `crosses arms`, `puts hand on heart`, `points`, `thinks`, `clasps hands` and `hides face` work for anyone with a `sleeve` and `build`. Each is a few numbers in `POSES` in [taisho-story.js](../core/runtime/taisho-story.js): where the elbow and wrist end up, and a `PRINT_HANDS` pose; `back:true` shows the back of the hand. `stance` gives a person their own lean, tilt and head height.

**The body moves with every action.** People face front; an action's `torso(h)` turns, tips and lifts the shoulders and leans the figure, a little after the head. `moveTorso` applies it, and arms must use the same call or they come loose. Give every new action a `torso`.

**Pace.** In this style every action lands within about a second (`quick` in [taisho-story.js](../core/runtime/taisho-story.js)) and each scene opens with a small snap of the camera, so scenes of 2 to 3.5 seconds work. `dark ink` keeps its slower timing.

**Match the page to the scene.** Pick each layout for what the line says; variety comes second. Write one reason per scene, and if the only reason is "not used yet", choose again.
- Two people weighing each other up: eye duel, diagonal duel, side by side. An answer or reaction: reply inset, cross cut.
- Lost, rattled or remembering: scattered cards, shards. A sudden shock: lightning.
- Someone, someone else and the thing between them, or an empty place: three way, trio.
- Power breaking loose: broken frame. A quiet thought: eye strip, corner inset, round insets.
- A journey or steps in order: a drawing with one step per panel, using the hobbit figure's `walk`.
- One clear action, such as a fall or a sword stroke: no panels.

Then check the picture: the named place is the one shown, the gesture is visible, captions cover no mouth or hand, and panels don't just repeat the same face.

**Manga pages.** [taisho-panels.js](../core/runtime/taisho-panels.js) holds the layouts as numbers: where the person stands, and panels showing eyes, one eye, a mouth, a face, the place, or a `view` of the place's landmark up close (`LANDMARKS` in [taisho-story.js](../core/runtime/taisho-story.js); give a new background one). Panels slide in over a finished picture, so nothing is blank while they arrive. To add one, add an entry to `PRINT_PAGES` (`tall` and `wide`) and its name to `layout` in [story-file.js](../core/runtime/story-file.js); keep faces above the captions at 70–78% of the height. Also list it under `LOOKS` with the pages it resembles. If it is one picture and one panel, list it under `TWO_PART_PAGES` too. `dealPages` gives each short its mix, without repeats and with at most one two-part page. Prefer new pages with three or more parts. Scenes over 2.2 seconds jump closer partway, and the last 0.3 seconds turn back to the opening picture for the loop.

**Side views are switched off** in the story reader (`STYLE_LIMITS`): the profile heads are drawn for all seven, but the shoulders don't turn with them, which looks stiff. Draw a turned body before switching them on.

All five places move on their own. For a new one, reuse the shared pieces: `drawRollingSmoke` (banks of smoke or cloud crossing the frame), `drawSmokePlume` (a rising column), `drawChimneySmoke`, `drawEmbers`, `drawAsh`, `drawFireflies`, `drawBirds` and `drawBanner`. `clear` keeps embers, ash and fireflies off faces. `drawPrintForeground` draws whatever passes in front of the figure. Things must appear and vanish out of sight or by fading, so nothing pops.

The test fails if two people share a nose, eyes, mouth, build or gestures. Held objects are in `PRINT_OBJECTS` in the same file. The designs follow the books, not the films; the note at the top of that file says what the books give and what is invented. Check a new person, object or story line against the text before drawing it. Keep to the influence, not copies: never trace or reproduce an existing artwork. Run `node core/tests/taisho-print.mjs`.

## Verify discovery after editing

Run `npm run test:taisho-discovery` for entry links, the capability inventory and browser gallery. For visual QA run `node core/render/readcheck.mjs core/examples/drill.html --aspect both` and repeat with `--economy` for hosted simulation. Run the rig and budget tests below as well. These tests do not measure hosted container memory or prove that every editor loads its rules.

## Local masters and hosted economy profile

Studio and CLI frame captures allow 60 seconds per screenshot and retry a timeout once at the same timestamp. Set `RENDER_SCREENSHOT_TIMEOUT_MS` to an integer from 1000 to 300000 before starting Studio to override that per-attempt limit. Other errors are not retried. This does not change navigation timeouts, render scale or frame rate. If a frame repeatedly stalls, record the logged timestamp, resolution and host resource usage.

**Local authoring and direct CLI:** default to native 1080p, 30 fps, PNG frame capture and automatic encoder threading. `--fps 60` or an explicit `--scale` remains available. Only Studio reads `RENDER_PROFILE`; local CLI and readcheck ignore that variable. Use `--economy` on both tools only to simulate the hosted capture path. Direct local jobs never enter Studio's queue.

The free-service Blueprint sets `RENDER_PROFILE=economy`. For an existing service not managed by the Blueprint, set this variable on the service and redeploy. It overrides `RENDER_SCALE` for Studio generation and rerenders: 720×1280 or 1280×720 at 24 fps, set once in [economy.js](../core/runtime/economy.js). To restore regular exports, unset the profile. Preview coordinates, `st.safe` and the annotation registry stay full-size. Capture scales the Canvas transform, so use logical `st.W`/`st.H`, not `ctx.canvas.width` or transform resets. The Taisho compositor draws directly without filters or shutter accumulation. Other manual offscreen surfaces, image plates and non-stage renderers are not budgeted by this setting.

One job runs and one can wait **per Studio process**. Further requests receive HTTP 409. Jobs are in-memory, not durable. Economy Studio runs readcheck and capture in-process, releases its browser before image analysis and audio muxing, and limits FFmpeg decoder, filter and encoder threads. Terminal defaults are unchanged.

Check the startup capture profile and `[studio-memory]` log entries on the host. When Linux cgroup usage is readable, Studio logs stage changes and new 16 MiB peak bands; the UI and `GET /api/jobs/:id` show `sampledPeakMiB`. One-second samples can miss spikes and synchronous work. A missing job is not proof of OOM. Compare the last stage with host memory and restart events. Verify a full narrated job on the target host before trusting a 512 MB limit, including synthesis, QA, mixing and encode.

## Character continuity and interactions

See `/core/examples/harbor.html` for a two-person lantern handoff. `createCast` freezes appearance and anatomy; provide a `role` and `purpose` for each actor. Set anatomy `browDepth` (0–1), `eyeHeight` (−3 to 3) and `noseWidth` (0.7–1.3). `drawActor` shares the portrait head with the body; shot `body` uses feet as origin and `portrait` uses the bust origin. Use the same `t` in both. Set `weight` (−1 to 1, local left to right) with world-space foot targets. `grips.left` and `grips.right` accept curl (0–1) or five values ordered thumb first. For a prop transfer choose reachable points, use `handoff`'s targets and grip values and draw the prop at `pass.anchor(a.rightHand,b.rightHand)` after solving both actors. This is choreographed contact, not a collision solver. `drawHarbor` caches two 128px material tiles per drawing context.

Run `node core/tests/taisho-budget.mjs` and `node core/tests/taisho-browser.mjs` for the queue, cast, interaction and capture tests.

Run `npm run serve` and open `/core/examples/signal.html?aspect=9:16` on the printed server. Change `aspect` to `16:9` for landscape. This is a silent six-second example. Existing projects need no migration.

## Direct rig controls

Import `drawSculptedBust`, `drawHumanoidRig` and `createSpeechTrack` from `/core/runtime/taisho-rig.js`. Compile the timing function once, outside the frame loop:

```js
const speech = createSpeechTrack(captions); // parsed TTS alignment JSON
const dynamics = { wind: 0.5, gusts: [1.3, 2.9], drive: t => pose(t).turn };
const anatomy = { jawWidth: 0.9, chinLength: 1.04, noseLength: 1.05, eyeSpacing: 0.96 };
```

Pass `anatomy`, `dynamics`, `speech` and `t` to the bust. Use the same absolute time as the captions. The organic face accepts proportional controls (1 = original), `acting: {blinks:[1.2], squint:0.2, brow:0.4}` and `light: {angle:-0.7, strength:0.8}`. Angles are radians from screen right before camera roll. Dynamics animate the parted fringe; helmets and masks retain their authored geometry. `drive` is optional and must return a deterministic number. The speech fallback estimates shapes from spelling; precise shapes can be supplied as `[{start:1,end:1.2,open:0.8,round:0.4}]` with values in [0,1]. Silence restores the original mouth. No audio is generated.

For the full-body rig pass `celT:t`, `dynamics` and a `cloak` color for cloth movement. `targets` accepts any of `leftHand`, `rightHand`, `leftFoot`, `rightFoot` as `{x,y,bend:1}` in pre-camera world coordinates. Bend ±1 chooses the elbow/knee side in rig space. Feet target the boot sole, with the rig origin as ground. Out-of-reach targets stop at the limb limit. Attach props to returned joints, not requested targets.

## Camera and effects

Use `createCueTrack` from `/core/runtime/motion.js` for numeric keyframes with increasing times and matching fields. `cut:true` holds the previous value until the cut. `frameSubject` from `/core/runtime/cinema.js` places a world point at fractional safe-frame coordinates, before shake.

For rack focus, import `createTaishoCompositor` and `drawLightShaft` from `/core/runtime/taisho-cinema.js`. Construct the compositor once per stage and use `stableCanvas:true` on the stage for repeated captures. See the example for `sceneAt(time)`. Draw planes back to front into each callback's supplied context, not the main stage context. Start with an opaque background and allow overscan. Depth 1 tracks the subject; aperture controls blur in pixels per unit of focus distance. Bloom is screen-blended. Shafts are painted, not ray traced. Keep captions outside the compositor. `samples` (1–8) averages subframes; set `shotStart` at cuts to avoid ghosting. Filters and additional samples cost render time.

Run `node core/tests/taisho-browser.mjs` for replay and mirrored target checks. Run `node core/render/readcheck.mjs core/examples/signal.html --aspect both` for visual checks.