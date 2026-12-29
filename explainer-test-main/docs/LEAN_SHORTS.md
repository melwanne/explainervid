# Lean Shorts: one task, one handoff, one approval

For existing William-narrated projects, see the [local production runner](SHORT_RUNNER.md) for audio, review, explicit sheet approval, rendering and verification.

Use the [production pipeline](../AGENTS.md#lean-production-mode) and [Taisho guide](TAISHO_CANVAS.md). Commands below run from the repository root. The helper uses the Python standard library only. No upload, TTS, billing calls or renders.

1. **Start fresh.** Open one task for the episode. Read required guidance and benchmarks once. On resume, read the handoff, then only changed or unclear files. Run `python core/scripts/lean.py find` for IDs or `python core/scripts/lean.py find spectral` for matches with source and sheets. Search is case-insensitive; all keywords must match. Check aliases and related locations before drawing anything new.
2. **Record decisions.** Example: `python core/scripts/lean.py start northern-watch --assets emerald.sentinel env.bastion env.ironGate`. Edit the resulting ignored `out/handoffs/episode/northern-watch.md`. Keep it short: paths rather than transcripts; include any reference restrictions. Resume with `python core/scripts/lean.py start northern-watch` (no overwrite). Use the same ID for all revisions. The helper does not create a chat or grant approval.
3. **One review before production.** Give narration, word count, runtime, action beats, planned reuse/new assets and the opening layout with first reveal cue together. Select layout for the script, not a template. Record approval and scope before synthesis or animation, except where immediate production was requested. Reuse prior approvals. Ask only for an unresolved creative change. Use the approved voice and unchanged files on revisions.
4. **Make the reusable part portable.** Follow the contract below. Record each asset ID or a private-only exception in the handoff. Separate unrelated engine upgrades into their own task with `python core/scripts/lean.py start --kind engine gate-library`. Do not charge general tooling to the episode.
5. **Consolidate checks.** Review one sheet per revision plus mandatory full-resolution opening, hands, phone-size beats, both aspects, audio telemetry and independent critic gate. Inspect additional crops only to resolve issues. Target one full-quality master **after** passing QA; never waive needed corrections or rechecks. Record active render command/log path; monitor rather than restart. Check the encoded file, not just source previews.
6. **Close out.** Brief updates at decisions, blockers and completion. Deliver the video, preview, compact QA, upload copy and any limitations. Update handoff and actual totals. A fresh task can start from the handoff without reading conversation history.

## Portable asset contract

**Required for all productions, regardless of series, genre or assistant.** Search before drawing. Reuse suitable authorized assets across projects without importing unrelated story, cast or narration defaults. Before handoff, save, document, register and validate every new reusable character, environment, prop and visual effect. Include supporting designs. Record IDs, controls, preview paths and test results in the handoff. For private, restricted or genuinely shot-specific work, record the reason locally instead. Never silently replace an approved design.

The [manifest](taisho-capabilities.json) is the catalog. IDs are `pack.member`, `env.location`, `prop.object` and `fx.effect`. Reserve `env`, `prop` and `fx` for non-character assets. Don't rename or repurpose a published ID; use a new variant for incompatible changes. Preserve approved masters. No imports of ignored projects, local references, filenames from a user's machine, episode dialogue or shot timings. Catalog availability is not permission to use a character in every production.

- **Characters:** Add a factory and drawings under `core/characters/`, a [pack index](../core/characters/INDEX.md) entry, dual-aspect `-tpose.html` and `-portraits.html` sheets, a `characters.packs` record (`id`, `module`, `factory`, `cast`, `aliases`, `tpose`, `portraits`, `visualGuide`), and public exports in `capabilities`. Freeze role and appearance via `createCast`; supply purpose per story. Keep poses, expressions and motion outside the identity. Include secondary characters and variations. Existing legacy packs can use separate custom renderers.
- **Environments:** Put new scenery under `core/environments/`. Register `id`, `module`, `draw`, `preview`, `tags`, `controls` in `environments`; list exports under `capabilities`, and the preview under `examples`. Expose scale, camera and state rather than hard-coding a shot. Full-stage backgrounds accept logical stage dimensions. For composable layers document local origin, bounds and ordering. See [gate study](../core/examples/iron-gate.html) for layering over a background.
- **Props and visual effects:** Export deterministic functions under `core/runtime/`. Document anchor, scale, layer order, bounds and adjustable controls. Pass time or state explicitly for animation. Register in `props` or `effects` with the same fields as environments, list exports in `capabilities` and demonstrate each in a gallery example. For instance, `prop.lantern` attaches to a hand and `fx.lightShaft` projects a beam from `(x,y)` at an angle in radians. Search `python core/scripts/lean.py find beam` or start `python core/scripts/lean.py start harbor-watch --assets emerald.sentinel env.harbor prop.lantern fx.lightShaft`.
- **Check:** Run `npm run test:taisho-discovery`, `python core/tests/lean_test.py`, and `node core/render/readcheck.mjs <sheet-or-preview> --aspect both` on each new sheet/example. Inspect both layouts. Run the required runtime tests and `npm test` for engine changes. Share only portable sources and docs; keep handoffs, usage records, episode scripts and generated media local.

### Example: reuse two modules in another scene

```js
import {createEmeraldCast} from '/core/characters/emerald.js';
import {drawIronGate} from '/core/environments/iron-gate.js';
const {sovereign} = createEmeraldCast({sovereign: 'Guards the northern pass'});
function drawPass(st, t, breach) {
  const {ctx, W, safe} = st;
  const x = W/2, y = safe.bottom, k = Math.min(safe.w/850, safe.h/630);
  drawIronGate(ctx,{x,y,scale:k,breach}); // 0 closed, 1 broken; hinge midpoint
  sovereign.draw(ctx,{x,y,scale:.7*k,royal:sovereign.royal,turn:Math.sin(t),weapon:2});
}
```

Spectral figures use the soles as origin; `stride`, `turn` are −1…1, `wind` and `attack` radians, `weapon` 0/1/2 for none/spear/sword. The raider takes `strike` 0…1; the rider takes `bank` 0…1 and `flap` −1…1 about the saddle. The scene supplies absolute-time motion and captions.

## Usage and budgets

Set a budget in each handoff if known. Log **cumulative totals**, not increments. Example commands (illustrative IDs, not usage claims):

```text
python core/scripts/lean.py log northern-watch complexity=high full_renders=1 revisions=2 qa_passed=true
python core/scripts/lean.py log --kind engine gate-library revisions=1 "notes=Asset extraction and tests"
```

Episode rows go to `out/shorts-usage.csv`, engine rows to `out/engine-usage.csv`. Use one writer at a time. Unspecified fields are retained. Record only attributable provider reports with `provider=... model=... reported_credits=...` and any reported `input_tokens`, `output_tokens`, `cached_input_tokens`, `reported_total_tokens`. Unknown is blank, not zero. Do not count cached tokens twice or infer cost from local render time. If billing spans tasks, leave it unassigned. Compare medians only across completed episodes of comparable complexity, provider and model. The 40–60% reduction is a target, not evidence of savings.