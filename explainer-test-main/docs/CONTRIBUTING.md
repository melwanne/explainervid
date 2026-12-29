# Contributing to `explainer-video`

Contributions (reusable `primitives.js` components, procedural Foley sounds, or bug fixes) are welcome under the **MIT License**!

## Quality gates

   - **100% Deterministic**: Never call `Math.random()` or `Date.now()`; use `createRng(seed)` and `noise2D` from `/core/runtime/motion.js`.
   - **Dual-Aspect Native**: Verify both `16:9` (`1920×1080`) and `9:16` (`1080×1920`) layouts via `st.isPortrait` and `st.safe`.
   - **Zero Readcheck Issues**:
     ```bash
     node core/render/readcheck.mjs <file.html> --aspect both
     ```
Then run the engine checks:
   ```bash
   npm test
   ```
