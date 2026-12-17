# Rendering a cartoon-3D short end-to-end (Remotion + three.js, headless macOS SwiftShader)

Companion to `repos/cartoon-3d/SKILL.md` (the pipeline) and `3d-pipeline-headless-webgl.md`
(setup + WebGL). This file covers the parts that bit hardest when actually producing a full
67-second short end-to-end.

## Prerequisites (install once)

```
npm install remotion @remotion/three three react react-dom @remotion/cli \
            @react-three/postprocessing postprocessing @types/three typescript
```

- Entry point MUST be `.tsx` if it contains JSX (`<Composition ...>`), else esbuild fails with
  `Expected ">" but found "id"`.
- A `tsconfig.json` at the project root is required. Minimum: target ES2020, module ESNext,
  moduleResolution bundler, jsx react-jsx, strict, noEmit, skipLibCheck.
- Kenney nature-kit GLBs: 13 of the 26 models in the template's list are on the mirror
  `https://raw.githubusercontent.com/mPhpMaster/wavebreak-godot-game/main/assets/kenney/nature-kit/<name>.glb`
  (into `public/bridge/kenney/`). The rest are missing everywhere — `loadKit()` skips them.

## Headless WebGL

- Every `remotion render` / `remotion still` needs `--chromium-args="--enable-unsafe-swiftshader"`.
- **Drop `EffectComposer` entirely.** Under SwiftShader it silently renders a blank frame —
  every custom pass (InkPass, LensBlur, bloom, grade) is affected. Tone-map via the renderer
  setting; apply the grade as a CSS `filter` on the canvas wrapper. The raw world renders
  correctly (verify with a mean-pixel std-dev: composer-on = 14, composer-off = 76).
- Diagnose by bisecting: render a magenta-background minimal scene first (magenta showing =
  WebGL works); then the real world with the composer removed.

## Frame-render state (the #1 cause of "monotonous" output)

Remotion seeks frames 0,1,2,…N in one page session. **Reset every controlled element's
opacity/transform to its default at the top of the per-frame update**, before applying beat
logic. Anything not reset inherits state from earlier frames: objects appear too early, stack
up, or the early timeline renders identically. Verify with a mean-pixel-diff sweep — any pair
of consecutive sampled frames at `0.0` diff means the timeline never advanced.

## Reliability

- A sequential render can die mid-way with `Timed out evaluating page function`. Cause: an
  orphan `chrome-headless-shell` from the previous run. Kill it, re-run with
  `--concurrency=2 --timeout=180000`. Run long renders in the background with
  `notify_on_complete` (a 67 s short exceeds the 600 s foreground cap).
- Mux the silent video with the VO: `-vsync passthrough -frames:v <TOTAL>` (not `-shortest`,
  which clips frames off the end).

## Audit at 5 fps, not a handful of frames

`ffmpeg -i final.mp4 -vf fps=5 qa/f%04d.png` → ~338 frames for 67 s. Sweep for: flat frames
(`std < 8`), hard jumps (`mean-diff > 25`), freezes (≥ 5 consecutive frames at `diff < 0.3`).
Confirm every "flat" flag visually — dark night/tank close-ups are legitimately low-contrast
and trip the test.

## Liquid colour is albedo × light × tone-map — fix all three

A flood that renders as lava-red instead of dark amber-brown syrup can be wrong in any of
three places; patching only the painted texture does not fix it:
1. the painted texture albedo (`paint.ts`);
2. the mesh material `color` tint multiplying the map (`world.ts`) — a bright warm tint like
   `#f0b072` over a brown map pushes it to orange-red;
3. the two-tone `uLitCol` light multiplier and global `uSat` (`lights.ts`).

Verify with the median RGB of the dark pixels in the flood band; amber-brown has an R/G ratio
≈ 0.9–1.4, lava-red > 1.7. Confirm visually too — the median alone can sample a dark
silhouette (building, trestle) rather than the liquid.