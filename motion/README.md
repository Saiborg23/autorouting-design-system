# Motion engine (from the rejected v2 demo)

Sai **rejected** this v2 cut, because of the zooms, crossfades and true-black ground. See `v2-rejected-contact-sheet.png` and the "What went wrong" list in `../prompts/motion-demo-agent-prompt.md`. The look here (`--bg:#000`) is **not** the design system. Use `../tokens/` for that.

The engine is worth keeping:

- `src/motion.js` has `render(beat, p)` and `window.seek(seconds)`, so every frame is a function of time. It includes the sample board model that recomputes trace length, vias and EM score from part positions.
- `build.py` inlines CSS, JS and the Geist fonts (it reads `assets/` next to it, so copy `../assets/fonts/*.woff2` into `motion/assets/` before running) into one self-contained HTML file per tone.
- `verify.mjs` drives headless Chrome over CDP to make stills, run scrub checks (console errors, overlapping or cut-off text) and render an MP4 at 1920×1080, 30 fps, through ffmpeg.
- `plan/` and `PROCESS.md` hold the beat plan and notes.
