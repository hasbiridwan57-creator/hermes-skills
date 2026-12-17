# 3D pipeline (three.js + Remotion) — setup & debugging

Lessons from standing up `repos/cartoon-3d/` on this machine. Read together with
`repos/cartoon-3d/SKILL.md` (the pipeline itself) and `references/injeksi-repos.md`.

## Setup that works

```
npm install remotion @remotion/three three react react-dom @remotion/cli \
            @react-three/postprocessing postprocessing @types/three typescript
```

- Entry point MUST be `.tsx` (JSX). `npx remotion still src/index.ts ...` fails with
  `Expected ">" but found "id"`.
- Remotion needs `tsconfig.json` at the project root or it aborts with "Could not find a
  tsconfig.json". Copy the default from the Remotion hello-world template.
- Kenney nature-kit GLBs: `loadKit()` skips any missing model via `.catch(() => [n, null])`,
  so a partial `public/bridge/kenney/*.glb` still renders — the scene just has fewer props.
  Don't block on fetching every model.

## Headless WebGL rendering (the big one)

**Symptom:** three.js scene renders as a single flat background colour; DOM inspection shows
every object present with `opacity: 1` and sane bounding boxes, but pixel data is uniform.

**Cause:** `chrome-headless-shell` has no GPU; its software WebGL fallback is deprecated and
is refused unless explicitly opted in. `@react-three/postprocessing`'s `EffectComposer` then
silently renders nothing — no error, no warning in the output.

**Diagnosis, in order (bisect the post chain):**
1. Render a truly minimal scene (one box, one plane, `background: #ff00ff` on the wrapper).
   Magenta showing = WebGL works; magenta filling the frame = three.js is not rendering at all.
2. Render the real world with `EffectComposer` removed entirely (keep the raw world + lights).
   If the world appears, the composer/passes are the culprit — confirmed by isolating
   `EffectComposer` with only a tone-mapping pass, which alone blanks the frame.

**Working fixes:**
- Renderer flag is required for headless: `--chromium-args="--enable-unsafe-swiftshader"`
  (or `Config.setChromiumFlags` — note it takes an OBJECT, and `Config.setChromiumArgs`
  does not exist in the installed version; the CLI flag is the reliable path).
- **Drop `EffectComposer` entirely.** Do tone mapping via the renderer setting and colour
  grading via a CSS `filter` on the canvas wrapper. The raw three.js world renders correctly
  with depth, shadows and rich colour (the reference's ink/DOF/bloom look is lost, but the
  scene is complete).

**Do not** conclude "WebGL does not work on this machine" — it does. The failure is the
composer under software WebGL, which is fixable by not using the composer.

## Frame rendering state (applies to ANY frame-by-frame renderer)

When frames are produced by calling `seek(t)` for t = 0, 1, 2, … N in one page session:

**Reset every element's visible state at the top of `seek()`** (opacity to 0, transforms to
rest). Anything not reset accumulates from earlier frames — elements appear early, stack up,
or the whole early timeline looks static. This is invisible when debugging a single frame in
isolation (jumping straight to t only exercises one path) and only shows up in the sequential
render.

Verify with a mean-pixel-diff sweep across sampled frames: any pair at `0.0` diff means two
different story moments are rendering identically, i.e. state is leaking or the timeline never
advances. Investigate before rendering the full sequence.

Related: keep the scene's visual language uniform across all shots (a full diorama, not
placeholder stages) and keep per-phrase camera movement minimal — an over-active camera reads
as vertigo.