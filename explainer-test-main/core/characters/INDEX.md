# Reusable Taishō Character Packs

Import verified, critic-tested cast packs from `core/characters/` instead of re-authoring character geometry inside `projects/`. Every pack exports a cast factory (taking per-Short `purpose` strings), wardrobe/feature overlays, signature props, a T-pose reference sheet, and a close-up portrait sheet.

| Pack | Module | T-Pose Sheet | Portrait Sheet | Included Characters & Props |
| --- | --- | --- | --- | --- |
| Border March | [march.js](march.js) | [T-pose](march-tpose.html) | [Portraits](march-portraits.html) | `createMarchCast` · `drawMarch` · mason, human herald and `orcHerald` (scarred envoy with sharp teeth). Accepts drawActor poses; use turn, gazeX/Y and acting.blinks for Orc acting. |
| **Emerald Host** | [`emerald.js`](emerald.js) | [Silhouettes](emerald-tpose.html) | [Portraits](emerald-portraits.html) | `createEmeraldCast` · `sentinel` and `sovereign` share `drawSpectral` (royal scale ×1.25), `raider` uses `drawRaider`, `skyRider` uses `drawSkyRider`. Original masked ranks, infantry and mounted scout. |
| **Nazgûl** | [nazgul.js](nazgul.js) | [T-pose](nazgul-tpose.html) | [Portrait](nazgul-portraits.html) | `nazgul.ringwraith` - `createNazgulCast`, `drawNazgul` |
| **Lord of the Rings** | [`lotr.js`](lotr.js) | [`lotr-tpose.html`](lotr-tpose.html) | [`lotr-portraits.html`](lotr-portraits.html) | `createLotrCast` (Gandalf the Grey, Ring-Lord Gandalf, Aragorn, Galadriel, Frodo, Samwise, Gollum, Balrog), `drawSauronArmored` (`tPose`), `drawBalrog` (`tPose`), `drawBalrogSword`, `drawFlameWhip`, `drawGaladrielSignature`, `drawPhialOfGaladriel`, `drawAragornSignature`, `drawAndurilSword`, `drawGollum`, `drawSamWardrobe`, `drawShirePan`, `drawWizardStaff`, `drawGlamdringSword`, `drawOneRing`, `drawSculptedHand`, `drawSleevedHand` |

**Series Gollum:** `lotr.gollumManga` uses `drawGollumManga(ctx, x, y, scale, t, opts)` with an eye-line anchor, `gaze`, `blink`, `soft`, `breath`, `lunge` and `eyeFocus` controls. `tPose: true` uses the torso anchor. Both sheets show this design by default; append `?variant=legacy` for the rounder `lotr.gollum`.

### Nazgul

`createNazgulCast({ringwraith: purpose}).ringwraith.draw(ctx, pose)` uses a ground anchor (`x`, `y`, `scale`), 700 units tall. `leftArm` and `rightArm` are screen-side angles in radians from horizontal, positive down. `tilt` rotates the hood; `wind` rotates the back mantle. `tPose` neutralizes those rotations. Keep the face black and empty; use `rim` for the fabric and steel edge light only.
