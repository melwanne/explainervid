# Recipe: one LOTR short, start to finish

Everything needed for a normal short is on this page and in [choices.txt](../core/stories/choices.txt). **Don't read the engine code or the other guides first.** Open them only for the cases at the bottom.

## Steps

1. **Topics.** From the user's keyword, suggest five. Run `ls projects` once so none repeats. Wait for their pick.
2. **Script.** `npm run story -- new <name>`. Write the lines first, using [the rules below](#script). Then have [`agents/script-critic.md`](../agents/script-critic.md) check them:
   - Start one fresh agent that hasn't seen this conversation. Give it only that path, the numbered lines, the title and the description. Two rounds at most.
   - Check its lore results yourself before you change a line: it can be wrong. Its suggested lines are ideas, not orders, and must still follow the rules below.
   - Send the user the script, with its weak spots and any claim that is invented or not confirmed. Go on once they are happy with it. This is not the approval in step 6.
3. **Rough sketches.** `npm run story -- sketch <name>` makes `sketch.txt`; write one grey layout per scene in it and run it again for `out/sketch.png`. It names compositions that are too alike, and openings, endings or runs of scenes that repeat one of the last five shorts. Choose the layouts from this script, never from an earlier short's order. Run [the critic](#the-critic)'s check 0 and settle the layouts now, while a change costs one line. The user doesn't need to see these unless they ask.
   - **A new or changed character? Check its body first.** `npm run story -- cast <name>` makes `cast.js`; list each such character with its hardest poses from this script and close-ups of its face, shoulder, hand and foot, and run it again for `out/cast.png`. Run the critic's check C and fix the body until it says `READY`, before you draw a single scene. Two characters who grip each other get a pose together. Skip this when everyone in the short has been in a finished one and does nothing new.
   - **Build what will come back as a template.** List what the script needs that the ready drawings (the `Style: rough brush` list under [Script](#script)) lack. Could another character or another short use it? Bodies, views (above, below, behind), hands, grips, weapons, faces and sounds: yes. Make each one a shared drawing in `core/`, with person, colours, hair, clothes and weapon as settings, and show it in `out/cast.png` on two or three very different people (a hobbit, a tall robe, armour). Layouts, camera moves, the big moment, the ending and props used once: no, draw those in the scene. If unsure, draw it once and make it a template the second time. Build only what this script needs. Fix a fault in the template, never only in the scene, and add each new template to that list in one line.
4. **Pictures and sheet.** First read [the faults we have had before](../agents/ink-critic.md#faults-we-have-had-before) and draw so that none comes back. Fill in `story.txt` in the shape below, following the sketches. `npm run story -- sheet <name>` makes `out/story-sheet.png`. List every fault, fix them all in one edit and make it again.
   - **The sheet also checks the drawing by plain code** (about a minute): hands off their arms, faces covered or cut off, poses held too long. Fix what it names before any critic round, or add a line such as `Meant: face covered` to a scene that wants it. It checks people who note their joints: everyone from `rough-war.js`, `rough-gandalf.js` and `rough-cast.js`, and the dragon. For a new body, call `noteArm`, `noteFace` and `noteFist` from [figure-log.js](../core/runtime/figure-log.js) where you draw them.
   - **Every important action is heard.** For each scene, list what lands, breaks, falls, steps or cries out, and give each its sound at the frame where it is seen: work the moment out from the drawing's own timing, not by eye. Drive steps and hops by the scene's progress (`t/length`), never by seconds alone, and give each landing its own `footstep` or `heavy step`; otherwise a new voice puts them out of step. A hand-drawn scene without a `Sound` line is refused. If no sound fits, add one in `core/audio/scene_sounds.py` instead of using a wrong one. Don't put a sound on everything: one or two clear ones beat five.
   - **Look at it like the critic, before the critic.** Its first round should find small things only. After the first sheet run `npm run peek -- <name>` (about 15 seconds): `out/peek-1.png` and on show six moments of every scene with captions, and each one small in three greys. Go through every scene with this list, fix everything in one edit, and look again. For one fast moment: `npm run peek -- <name> 8:57,60,63`.
     1. **Words covered, what do the hands say?** Say each gesture out loud: wave, stop, fist, offer. It must be the one the line means.
     2. **Small and grey:** can you still tell who it is and what happens? If not, clear the background or move the dark parts apart.
     3. **Contact:** find the moment where the hit, bite or grab touches. If something is eaten, cut or broken, it is visibly less afterwards.
     4. **Fist, weapon and face:** clear sky between them at every moment of a swing.
     5. **Size:** whoever is huge in one scene is huge in all of them.
     6. **Caption:** no hand, mouth or thing the line names under it, also in the first moment of the scene.
     7. **Ink frames:** peek at the `Impact` moment and just after. The weapon is one unbroken shape.
     8. **The fault list:** name the three faults on it most likely in this scene, and look for exactly those.

     Then make the sheet and the draft, and call the critic. Write how many must-fix faults its first round found in `projects/<name>/later.txt`, so we can see whether this helps.
5. **Moving draft.** `npm run story -- draft <name>` makes `out/draft.mp4`, small and silent, and `out/draft-motion.png`, with rows of frames. It names scenes that hardly move. Run the critic's checks 1 and 2 on the sheet and the frames together. After any fix, make the sheet and then the draft again, never side by side, and follow [the rounds](#the-critic): only the fixed scenes are checked again, then the whole short once more.
6. **Approval.** Send the user the sheet **and** the draft, and say the draft is small, silent and timed by estimate. Wait for their clear yes. Then run the `approve` command the sheet printed. Any later edit needs a new sheet and a new yes.
7. **Video.** `npm run story -- make <name>` in the background, about eight minutes. Straight after the voice it repeats those checks at the new times and names any loud sound that a softly spoken word would hide: read that before the long render ends. It uses the voice named on the sheet and that account's credits; unchanged words reuse the saved recording for free. The free voice service often drops the connection: the voice step tries five times by itself. If all five fail, wait a few minutes and run it again. Never ask for, print or move the key in `.env`.
8. **Check.** Look at `out/motion.png`, make `action.png` of the one or two biggest moments ([how](#the-critic)), and run the critic's check 3, the light one, on them. Confirm the reported length and checks, and send `projects/<name>/out/short-9x16.mp4` with the title and description from `out/post.txt`. Ask the user to listen: you can't.
9. **Save.** `projects/` stays on this computer. If reusable pieces changed, run their tests, then commit and push as the user has asked.

## Story shape

```
Title: The gardener who kept hope
Description: Frodo could not climb any further, so Sam carried him. The moment Tolkien's quiet gardener saved the quest.
Style: rough brush

Scene 1
  Shot:       medium
  Character:  Sam
  Background: mount doom
  Layout:     full page
  Action:     raises hand to refuse
  Mood:       shocked
  Words:      Sam saved the quest at its end.

Scene 2
  Shot:       two people
  Character:  Frodo
  With:       Sam
  Background: rocky hills
  Layout:     eye duel
  Action:     bows head
  Mood:       pained
  Words:      Frodo had no strength left to climb the mountain.
```

## Script

- 60 to 70 words over 7 to 9 scenes, 6 to 10 words each: 20 to 25 seconds.
- Write the claim (line 1) and the payoff (last line) first, then the middle. The payoff answers that exact claim. Nothing before it gives the answer away: the middle adds doubt or makes things worse.
- Line 1 is a bold claim that the books support, in up to 7 words. It opens on a moment or a threat when the story has one. No "why", "how", "what if", question or greeting.
- Something happens in every line you can manage: a person or force does one thing we can see (burned, crossed, grabbed, fell). Prefer that to "was", "wanted", "thought" or "some said".
- Things change suddenly near the middle: a loss, a choice or a new danger.
- One big action scene per short, with calmer scenes round it. That scene gets your own drawing.
- Add `Impact: yes` to the one scene with the biggest blow: two frames of pure ink, a freeze and a deep hit. Leave it out of quiet shorts.
- **`Style: woodblock print`** is the same cast and places in aged inks, with curling fire and clouds. Use it only when the user picks it. In it:
  - Give the turning point `Held pose: yes`: one fast move, then a freeze while the fire goes on. One scene per short.
  - In your own drawings, colours turn into the aged inks by themselves. Take fire, smoke and water from `drawCurl`, the freeze from `heldPose` and a big sky shape from `greatRing`, all in [`taisho-woodblock.js`](../core/runtime/taisho-woodblock.js). Curls are only for fire, smoke, water and clouds; leave quiet scenes plain.
  - Middle-earth stays Middle-earth: no kimonos, temples, blossom or Japanese lettering. No rays spreading from a disc, which would look like a war flag.
- **`Style: rough brush`** is drawn from scratch with a worn brush and shares nothing with the other styles. **It is the usual style:** use another only when the user names it. In it:
  - Every character and background in the choices is drawn. For anyone or anywhere else, never borrow from another style: draw them new ([rough-folk.js](../core/characters/rough-folk.js), [rough-lands.js](../core/runtime/rough-lands.js)) or pick another scene. For battles, [rough-war.js](../core/characters/rough-war.js) has jointed fighters that take any pose: Húrin, Huor, Turgon, soldiers, orcs, trolls and a Balrog, with axes, spears, shields and blades. The Balrog can burn, go out in water (`cold`) and catch fire again (`heat`). [rough-dragon.js](../core/characters/rough-dragon.js) has a dragon in parts (head, neck and body, wings, legs), burning or cold. [rough-scene.js](../core/runtime/rough-scene.js) has what hand-drawn fights keep needing: `fistOf` finds the fist first, so a whip or handle can go behind it; `choke` is a gripping hand; `turning` changes a figure's look bit by bit; `edged` outlines a pale body on a pale ground.
  - Everyone needs a neck that shows between jaw and collar. Only Treebeard ("hardly any neck" in the book) and Gandalf (behind his beard) go without.
  - Everyone is seen from the side. Vary the shot, the place and `View: side left`, so the pictures don't repeat.
  - Draw the two or three biggest moments yourself with `Drawing:`, using `sheet`, `figure` and `wiped` from [rough-brush.js](../core/runtime/rough-brush.js). Nothing even or mirrored: no two folds, stones or branches alike.
  - Moves are hold, snap, hold. Don't smooth them out.
  - Panels follow [the panel rule](#pictures): `eye duel` or `diagonal duel` when two face each other, `middle strip` when a wide shot makes the face too small to read, `three steps` or `shards` for a shock. Everything else is `full page`.
  - **A fight or a chase is mostly waiting.** A long stare in panels, one very wide still picture, then the blow: draw the wind-up, one single drawing of the blade as a long smear with the body stretched, and the stop. Never draw the smear over the face. Put `Impact` on the biggest blow only, slow down just before it, and end in stillness. No blood. A scene lasts two seconds or more, so make faster cuts inside one `Drawing`.
  - Shelob is ready for your own drawings in [rough-shelob.js](../core/characters/rough-shelob.js). She also has `shelobBelly` (from below) and `shelobBack` (from above). In them a person takes any `pose`, with `blade` for Sting ([rough-cast.js](../core/characters/rough-cast.js)). For Sting close up in both fists, or Sam from above, use [rough-grip.js](../core/characters/rough-grip.js), so there is never a second sword or a hand without fingers.
  - Gandalf fighting is in [rough-gandalf.js](../core/characters/rough-gandalf.js), all exported by `rough-scene.js`: `battling` (from the side, both fists on the sword), `charging` (running straight at us), `sprawled` (seen from above, falling or lying still), `gripping` (a close fist), `facing` (his head; `hat:true` puts his hat on) and `seated` (on a throne, `white:true` for white robes). `thrown` in [rough-thrown.js](../core/characters/rough-thrown.js) is a barefoot hobbit hurled away from us, soles first, and `sole` is one bare foot from below. `talons` in [rough-war.js](../core/characters/rough-war.js) is the Balrog's clawed hand.
  - A great Eagle is in [rough-eagle.js](../core/characters/rough-eagle.js): `eagle` flies from the side with any `rider`, `eagleBody`, `eagleWing`, `eagleHead` and `eagleFoot` (open, or shut round someone) build close views, and `looseFeather` is a torn one. Fly it with `f` going from 1 (wings high) to -1 (low).
  - A Ringwraith on his winged beast is `fellBeast` in [rough-wraith.js](../core/characters/rough-wraith.js); `strike` brings its claws forward and `wraith` is the rider alone.
  - **A powerful character's first appearance** is `loomingLord` in [rough-lord.js](../core/characters/rough-lord.js): facing us from below, face in shadow, one big cape, only the hand moving (`raise`; `hand:false` for a close-up). `col` recolours him, `helm` changes his head. `lordHelm` is Sauron's helm; `roar` splits it open on fire. Pass it as `helm` to a small figure too, so he looks the same in every scene.
  - A dragon has more parts in [rough-dragon-near.js](../core/characters/rough-dragon-near.js): `dragonFist` (a claw holding something `within`), `dragonFire`, `flyingDragon` and `dragonFace`. `dragonHead` breathes fire with `breath`, and `dragonLeg` stands with `flat`.
  - Morgoth before the Iron Crown is in [rough-morgoth.js](../core/characters/rough-morgoth.js): `morgoth` (whole figure; `raise` lifts the jewels, `offer` holds out a hand, `clutch` pulls the jewels to his chest, `ward`, `cower`, `fear`, `scream`; `burned:false, jewels:false` before the theft), `morgothFace` for close-ups and `silmarils`.
  - Ungoliant is in [rough-ungoliant.js](../core/characters/rough-ungoliant.js): `ungoliant` (from the front), `ungoliantFree` (any pose, legs as lists of points), `ungoliantBag`, `ungoliantHead` and `hipFur`, which hides the join of a leg and a body. `light` fills her cracks and `swell` makes her grow.
  - `blackHand` (Sauron's open hand, one finger gone) and `gandalfBack` (seen from behind, staff up) are in [rough-gandalf.js](../core/characters/rough-gandalf.js). `whiteCity`, `darkTower` (whole, or cut in two with `part`) and `blaze` are in [rough-city.js](../core/runtime/rough-city.js).
  - **For two or three big moments, not every shot:** a wind-up (dip and dim for a quarter of the shot), then a camera lunge (zoom from about 0.8 to 1.3) with the far layer scaled by `zoom**-.72` and near shapes by `zoom**1.7`. Keep near shapes outside the shoulders, and big embers off the face.
  - **For one great blow between two fighters:** `duel` from `core/runtime/rough-duel.js` is the whole scene ready-made: who, weapon, `strike` (leap, rise, thrust), sky, and how the other one ends. Its first lines list the choices; for lore characters change the look, and draw what a look can't give. In any fight you draw yourself, the one who is hit needs poses of their own before, during and after the blow, and the fast part needs a held, quiet moment on both sides.
  - **To fly the camera into a scene** (at most one or two moments of a short): draw the parts as flat sheets at their own distances with `diorama` and `flight` from `core/runtime/rough-depth.js`; its first lines show how. Start close, with something big near the edges to pass, and keep part of it in view at the end. The sheets are flat, so never circle a figure. Faces, fights and ink frames stay in 2D.
  - `gripping` opens its fingers with `loose`, and `within` draws what the hand holds. For a hobbit falling, `stream` in [rough-cast.js](../core/characters/rough-cast.js) tears the cloak up behind them; kick the legs and turn the body, or the fall looks like flying.
  - Whole places for your own drawings are in [rough-sites.js](../core/runtime/rough-sites.js), also from `rough-scene.js`: `shaft` (falling down it), `water` (from below its surface), `stair` with `climbing` for the feet, `peak`, `tower`, `rock`, `snow` and `glow`. Give them new colours, camera and weather each time, so shorts don't look alike.
- The last line is the payoff, and nothing follows it. It stings: it changes how we see the story. It also runs naturally into the first, because the picture loops.
- **Every short ends on a visual payoff.** The last scene shows the one thing the opening made us wait for, happening: a wall torn open, a door shut, a hand let go. It is the biggest or the stillest picture of the short, whichever the story earns, and must come from the book. It need not be a fight.
- **Payoff and loop work together.** Read the last line, then line 1: the ending should turn line 1 into irony or a new question ("So they tore the wizard's walls apart like bread." / "Treebeard marched out expecting to die."). Show the payoff by the middle of its scene and hold it, because the last tenth wipes to the opening. If an ending closes the story so firmly that line 1 no longer makes sense after it, change the line, not the payoff.
- Never invent a fight or a danger to get action. A sad or quiet story keeps its mood and moves through choices and losses instead.
- Follow the books, not the films. Say plainly what is invented. No gore.

## Title and description

- `Title` is also the title you post: a plain, true claim, best under 60 characters.
- `Description` is one line of two or three sentences. Add something the video leaves out, such as the book and chapter, and never state a source you haven't checked. Don't write hashtags: they are added for you.
- Both are on the sample sheet, so the user approves them too. `make` writes them to `out/post.txt`; `npm run story -- post <name>` writes them again for a finished short.

## Pictures

- Use saved choices. Draw at most one or two scenes yourself, the big action scene first.
- **Give every scene its own composition.** The `Shot` line in `sketch.txt` names the four choices: where the camera is, how big the subject is, where it sits, and which way the main line runs. If two scenes share all four, change one. Flat ground with a row of figures facing us in the middle may appear once per short at most. Then look at the sheet from far away: with the colours ignored, no two pictures should look alike.
- **In your own drawings, use the shared movement tools** in [`ink-moves.js`](../core/runtime/ink-moves.js): `footAt` for walking feet, `drawDust`, `drawBurstLines`. The Ents are in [`ents-ink.js`](../core/characters/ents-ink.js). They already avoid the faults below; don't write your own versions. For anyone who climbs, crawls, leaps or falls, use `drawInkFigure` in [`ink-figures.js`](../core/characters/ink-figures.js): Sam, Frodo and Gollum, bent at every joint.
- One clear subject per scene, with a calmer background behind small figures. Vary the poses and the distance.
- When someone raises or grips something important (a sword, the Stone), draw that scene **through their own eyes** with [`drawOwnArm`](STORY_SHORTS.md#seen-through-their-eyes): each arm comes in from its own side, never up the middle, and the thing stands upright beside the face behind it, clear of the eyes.
- Vary the framing. With Sam, Frodo, Gandalf or Aragorn, use `medium` for body language, `wide` for loneliness or a huge threat, and `low angle` for strength, and never the same framing twice in a row. Save close-ups for the moment a feeling changes: about two in eight scenes.
- Make it flow: join two neighbouring scenes with `Cut: on the move`, and give one or two whole-body shots a `Camera` move. If the story truly has a moment where someone rises against a great power, use [the surge](STORY_SHORTS.md) there, once.
- Change the shot or place at every cut. Show the place and the thing the words name.
- **Manga panels: one or two scenes per short, each for a reason.** Write `Layout: full page` on all the others; a scene with no `Layout` line gets panels by itself. Panels need plain pictures round them to hit hard, never two panel scenes in a row, never the same page twice. Use them when the split itself tells the story:
  - two people clash, or one weighs up the other
  - something breaks or shocks
  - someone's power is too big for the frame
  - many react at once, one after another
  - time passes

  If the scene loses nothing as one full picture, use the full picture. At phone size, no more than three panels should need reading, with one clearly the biggest. In your own drawing the same rule holds; build the panels up, then let the big moment break them. Say in your message to the user which scenes have panels and why.

| The line is about | One person | Two people |
|---|---|---|
| Shock or fear | lightning, shards | scattered cards |
| A quiet thought | round insets, corner inset*, eye strip* | reply inset* |
| Power breaking loose | broken frame | diagonal duel* |
| Weighing someone up | side column | eye duel, side by side* |
| Someone and a place, or an absence | five cells, film strip | three way, trio |
| One clear action, a big place, depth | full page | full page |

\* Two-part page. So are `low strip` and `two beats`.

**Check the sheet for:** a neck or arm that looks detached or bent, captions over a mouth or hand, a hidden gesture, the wrong place, the same face repeated in every panel, and a last scene that doesn't show its line.

## Mistakes we've already paid for

Read this before the first drawing. Keep it to about ten lines: once the engine or an automatic check prevents a mistake, take its line out.

- **Opening (a test, started 2026-12-28):** three different pictures in the first 1.5 seconds, the first action done by 0.5, with a sound on it. `cuts` in [rough-moves.js](../core/runtime/rough-moves.js) splits a scene into quick shots. It becomes a rule only if three shorts in a row get above 60% "stayed to watch" (they sat at 50 to 60%).
- **Falls:** what hits first keeps gathering speed until it lands, then the body follows, with dust and a sound for each hit. `crash` in the same file does a face-first fall.
- **After a big move** nobody hangs in the air: bodies and planks land and stay down.
- **Fast action** needs `rate:30` in `view`; the usual 12 steps a second stutters.
- **An action happens on its own words,** not before them.
- **A hand reaching away from us** shows its back: `gripping` with `back:true`.
- **The last picture is a big one:** the payoff fills the frame, with no empty floor.

## The critic

You go easy on your own drawings, so somebody else looks at them: [`agents/ink-critic.md`](../agents/ink-critic.md). The user has approved starting one separate agent for each check. It must be a fresh one that hasn't seen this conversation, never a copy of you.

- **Give it only** the path of `agents/ink-critic.md`, which check to run, the picture paths, the script (with scene times for the video), and any special finger counts. Don't explain, defend or say what you fixed. In a full look (checks 1 and 2), ask it to crop and look closely at the faces, hands, grips, legs and feet in every scene: small faults there have slipped past a check that didn't.
- **Look at each fault yourself** before you change anything: it can be wrong. Fix the real ones together and make the sheet again. If the critic finds a real kind of fault that isn't in its list, add one line there, with what to do instead. One agent can do checks 1 and 2 together. **`FIX FIRST` means redo it by yourself, without asking,** until the verdict is `READY`. Only then ask the user to approve. Stop early, and show the user the marks as they are, only if two rounds in a row raise no mark and remove no fault, or if what is left needs something the engine can't do yet. A `READY` never replaces the user's own yes.
- **The rounds, so that nothing good is paid for twice.** Every round is a fresh agent.
  1. **Full look:** checks 1 and 2 on the whole short. `READY` here: go to approval.
  2. **Recheck:** after the fixes, check R on the fixed scenes only. Name them and the scenes beside them. Repeat until it says `READY`.
  3. **Last full look:** checks 1 and 2 on the whole short once more. If it finds something, fix it and end with check R. Do another full look only if you changed half the scenes or more, or a body that many scenes use.
- **Fix what a viewer would notice.** Only "Must fix" starts another round. Write the rest in `projects/<name>/later.txt`, and fix one of those only when you are changing that scene anyway. A fault in a reusable body is fixed before its next short.
- **After approval, a fix to a picture needs a new sheet and a new yes.** So use the sheet check to catch everything you can. If the video check finds something, tell the user and let them choose.
- If separate agents aren't available, do the checks yourself from the same page and tell the user it wasn't an independent look.

It marks each short against a professional 2D studio, craft by craft. **Aim for 4 or more out of 5 on every craft.** Tell the user the marks as they are, with what still gives the short away, even when you send it. Never promise that it looks professional because the checks passed: the user decides that.

For a closer look at the biggest moment, run this in `projects/<name>/out` (`-ss` is just before it, in seconds):

```bash
ffmpeg -nostdin -v error -y -ss 9.8 -i short-9x16.mp4 -vf "fps=15,scale=216:-1,tile=10x2" -frames:v 1 action.png
```

## Only when needed

| Need | Read |
|---|---|
| Your own scene drawing, a remake or a different voice | [STORY_SHORTS.md](STORY_SHORTS.md) |
| A new character, place, pose, layout or small figure | "Retro print style" in [TAISHO_CANVAS.md](TAISHO_CANVAS.md#retro-print-style) |
| A hand-made episode without a story file | [SHORT_RUNNER.md](SHORT_RUNNER.md) |
