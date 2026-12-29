# Shorts from a story file

For a normal short, [the one-page recipe](SHORT_RECIPE.md) is enough. This page has the details.

One text file describes the whole short: the words, and a saved shot, character, action and background for each scene. Use it when saved pieces can tell the story. For a big moment, one scene can use its own drawing. Hand-made shorts keep using the [Short runner](SHORT_RUNNER.md) directly.

## The workflow

1. **Topics (AI).** From a keyword, suggest five topics. Check `projects/` so none repeats.
2. **Script and scenes (AI).** Run `npm run story -- new <name>`, then write `projects/<name>/story.txt` using only the choices in [choices.txt](../core/stories/choices.txt). Do not write scene code.
3. **Sample sheet (local).** `npm run story -- sheet <name>` saves `projects/<name>/out/story-sheet.png`: the voiceover script and two pictures per scene. Look at it, fix weak scenes, then show it to the user. Timing is estimated until there is a voice.
4. **Approval (user).** The user approves that sheet. Then run the printed `npm run story -- approve <name> <code>`. Assistants run it only after the user's explicit yes to the current sheet. Any edit to the story, its drawings or the engine cancels the approval.
5. **Video (local, voice online).** `npm run story -- make <name>` sends the script to the voice named on the sheet, times scenes and captions to the spoken words, runs the runner's checks, and renders and verifies `projects/<name>/out/short-9x16.mp4`.

The user may do steps 2 to 5 without AI. Steps 3 and 5 make no AI calls.

**One approval.** By the user's choice, approving the sample sheet also approves the timed version, because `make` stops if anything except the voice was added since. It still stops for failed layout checks, missing or shifted speech and unplanned silence. For LOTR episodes the independent review in the [series standard](SHORT_RUNNER.md#lotr-series-standard) is unchanged: report it as pending until it is done.

## An ElevenLabs voice

`make` uses the user's own ElevenLabs account when the `.env` file in the main folder has these lines. Git ignores that file. The user adds the key themselves; never ask for it in chat, print it or put it anywhere else.

```
ELEVENLABS_API_KEY=<the key>
ELEVENLABS_VOICE=<a name from the voices list, or its ID>
```

- The key only needs Text to Speech, and read access to Voices. Read access to User adds the credits left. A credit limit on the key is a good safeguard.
- `npm run story -- voices` lists the account's voices. It is free.
- The sample sheet names the voice and says how many characters will be sent. Approving the sheet approves that voice and its credits. Changing `.env` later does not change an approved sheet's voice.
- `make` sends the script once and never retries by itself. The recording is saved in `projects/<name>/out/elevenlabs/` first, so the same words, voice and model are never paid for twice.
- Captions use the word times ElevenLabs sends back. Now and then these drift from the recording, so `make` compares each sentence with where speech is heard. If one is more than 0.1 s off, it works out the times again on your computer (Windows; free, nothing is sent) and says so. Where that isn't possible, such as on a hosted Studio, it keeps ElevenLabs' times and prints a note.
- `ELEVENLABS_MODEL` is optional; the default is `eleven_v4`.
- Without a key, `make` uses the free Edge voice. With a key it never switches to Edge by itself.

**A recording downloaded from a website** also works. Time it on this computer (Windows; nothing is sent), then make the sample sheet, which will name it:

```bash
python core/audio/align_voice.py --audio <take.mp3> --script-file projects/<name>/narration.txt --engine elevenlabs --voice <Name> --out-wav projects/<name>/out/voice.wav --out-json projects/<name>/out/captions.json --out-srt projects/<name>/out/captions.srt
```

It stops if it can't place a sentence with confidence.

## In the web Studio

The **Story** tab does steps 2 to 5 in a browser: write or paste the story, make the sample sheet, then **Approve and make video**. It uses the same story file, drawings, voice, sounds and approval as the terminal. `npm run studio` makes full 1080p video on your own computer; the hosted Studio makes 720×1280 at 24 fps.

- For ElevenLabs on a host, add `ELEVENLABS_API_KEY` and `ELEVENLABS_VOICE` to its private settings, and set `STUDIO_PASSWORD`. A hosted Studio refuses to use the account without a password, because anyone with the address could spend its credits.
- A free host forgets its files when it restarts, including paid recordings, so download the video when it is done. The story text also stays in the browser.
- `Drawing` scenes need a file beside the story, so make those on your own computer.
- Captions use Georgia. The Linux image doesn't have it, so hosted captions use another serif font.

## Writing scenes

- Every scene needs `Words`. Aim for 6 to 10 words per scene, about 2 to 3.5 seconds.
- Aim for 20 to 25 seconds in all: 60 to 70 words over 7 to 9 scenes. The sample sheet step says when a story is outside that.
- **Keep people watching.** No one can promise full retention; these are the habits to follow, then check the graph in YouTube Studio.
  - The first line is the hook: up to 7 words, stating a surprising true fact. No "why", "how", "what if" or question, and no greeting or title. `sheet` refuses these.
  - Each line adds something new. Save the strongest consequence of the hook for the last scene.
  - Write the last line so it runs naturally into the first. In `retro print` the picture already turns back to the opening for the loop.
- Open on a visible action, and change the shot or background between neighboring scenes.
- In `rough brush` and `retro print` a scene can be a manga page (`Layout`). `rough brush` puts panels in one or two scenes by itself, and only where they help. Use panels in one or two scenes per short and write `full page` on the rest ([why](SHORT_RECIPE.md#pictures)). Leave the line out and the title deals a mix, using no page twice and keeping similar ones apart. At most one is a plain two-part page (one picture and one panel), because they soon feel repetitive; the sample sheet points out more. Repeat one only when the story truly needs it, by naming it; the sample sheet points out repeats. The sample sheet refuses a mix another short already has; `Mix: 2` at the top deals again.
- **`Meant: face covered`** tells the plain-code checks that a scene wants what they would point out: `loose hand`, `face covered`, `face cut`, `held pose` or `quiet sound`, several with commas between them. It changes nothing in the picture.
- **`Pause after: 1.5 seconds`** (.2 to 3) keeps a scene on screen in silence once its words are said, for a blow or an ending that has to be watched. The recording is not changed, so changing it costs nothing.
- The voice sets each scene's length. `Length` is only for trying a scene without a voice.
- **Whole-body shots** in `retro print`: `Shot: wide` shows someone small in the place, `medium` shows them head to thigh, and `low angle` looks up from the ground. Sam, Frodo, Gandalf and Aragorn have a whole body so far. With `holds sword` Frodo has Sting, Sam a barrow-blade, and Gandalf Glamdring beside his staff. A wide shot gets an eye panel (`Layout: middle strip`) the first time, because his face is tiny on a phone; ask for `full page` to leave it out. In a wide shot, `With: Sauron` makes him loom in the sky. `kneels` and `walks` work in wide shots, `holds sword` in all three.
- **Camera** (`Camera: drops down`) moves the camera in a whole-body shot, with the place, the person and something dark in front at different depths: `drops down` from the sky, `climbs` from the boots, `pans` across, `pulls back` from the face. Without the line it creeps in.
- **Cut on the move** (`Cut: on the move`) joins a scene to the one before: the first shot starts the action and this one finishes it from another distance. Both need the same `Character` and `Action`, and a different `Shot`.
- **The surge** is only for Aragorn (sword) and Gandalf (staff), and only when the story itself has them rise up. Most shorts don't need it, and nobody else can do it. To give it to someone new, the book must support it: add them to `SURGES` in `story-file.js`. It is one big move over two scenes. `Action: surges up` in a `wide` shot: someone kneels under a crushing weight, their eyes open and they burst upward. The next scene must be `Shot: low angle`, `Action: raises sword` (`raises staff` for Gandalf), where the cut lands mid-rise and the sword finishes the move. `With: Sauron` in the first scene makes him loom, and his red sky breaks into day in the second. Put `Impact: yes` on the second scene. Best with 2.5 to 4 seconds of words in the first scene. Never more than once in a short.
- **Impact** (`Impact: yes`, or its moment like `60%`) marks the short's biggest blow. In `rough brush` the picture drops to flat colours for .3 seconds; in `retro print` it gives two frames of pure ink, a short freeze, a camera jolt and a deep hit. Only one scene can have it: repeated flashes lose their force and can harm some viewers. If the scene names its own `Sound`, add `deep hit` there.
- **Sounds** are made offline and kept under the voice. Each background brings its own, and actions, Sauron and some manga panels add theirs. The sample sheet lists them. `Sound: sword swing at 50%, deep hit at 54%` names them and their moments in the scene; `Place sound` changes the background sound; `none` silences either. `Sounds: off` at the top leaves only the voice. A `Drawing` scene can't add its own, so it must have a `Sound` line: **every important action is heard, on the frame where it is seen**. The sheet refuses one without it, and points out an action in the words that has no fitting sound. `soft heavy step at 80%` plays one at half strength. Blows, crashes and roars come closer to the voice than the rest.
- `Drawing: garden.js` replaces the picture lines with a file next to `story.txt`:

```js
export function draw(ctx,{t,length,W,H,stage}) { /* one frame; t runs from 0 to length */ }
```

It must depend only on `t` and suit both 1080×1920 and 1920×1080. The captions are added on top.

### Seen through their eyes

When someone holds something up, show it as they see it. [lotr-ink-props.js](../core/characters/lotr-ink-props.js) has their own arms, `drawAnduril`, `drawSeeingStone` and `drawInkFlame`, in a space 1080 wide:

```js
drawOwnArm(ctx,'Aragorn',{side:-1,x:80,y:1150});  // left hand resting on something
drawOwnArm(ctx,'Aragorn',{side:1,x:850,y:1165,angle:-.13,holding:(c,grip)=>drawAnduril(c,grip)});
```

`side` 1 is their right arm and -1 their left. Each stays on its own side of the picture; to raise it, bring `y` up from about 2050 in the first second. Keep what is held nearly upright and clear of the eyes of any face behind it. The hilt's shape is invented; the stars, moon and sun on the blade are from the book.

## Remaking a short

After an edit, make and approve a new sheet, then run `make` again. An outdated voice and the previous video move to `out/earlier/`; nothing is deleted. The voice is reused when the words are unchanged.

New choices are added as described in [Scenes from a text file](TAISHO_CANVAS.md#scenes-from-a-text-file). Run `node core/tests/taisho-story.mjs`, `node core/tests/taisho-woodblock.mjs`, `node core/tests/rough-brush.mjs` and `node --test core/tests/story-runner.mjs core/tests/elevenlabs.mjs core/tests/story-sounds.mjs core/tests/studio-story.mjs`. A new sound goes in [scene_sounds.py](../core/audio/scene_sounds.py) and in `SOUNDS` in [story-file.js](../core/runtime/story-file.js); a new background needs an entry in `PLACES`. Listen before using either.
