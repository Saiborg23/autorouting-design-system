# Process notes

Follows AGENT_PROMPT.md and the DNAi motion package (README, DESIGN, PROCESS, motion engine).

- `src/` holds template.html, motion.css and motion.js. `build.py` inlines them and the two Geist fonts into one HTML file per tone in `dist/` (mid, full, quiet).
- Every frame comes from `render(beat, p)`; `window.seek(seconds)` drives stills, scrub checks and the MP4.
- `node verify.mjs stills|scrub|video [--full|--quiet]` drives headless Chrome over CDP (Playwright is not installed here). Stills are 1440×900 at 2×. Scrub samples every 0.75 s and checks console errors, overlapping text and cut-off text. Video seeks every 1/30 s and encodes H.264, CRF 18, 1920×1080, yuv420p.

## Round 1 (2026-11-26)
- Replaced the cursor screen recording with UI rebuilt in code inside an app-window frame. No cursor.
- Worked: one board model drives every number; Studio deltas are computed from the moves shown.
- Fixed after first stills: Estimate and Studio camera pans cropped text (now static or centred), KPI deltas collided with values, upload counters showed 0 before parsing.
- Not done: the motion skills in ~/.claude/skills could not be read from this thread (protected folder). Stills are not yet approved, so the MP4 is a draft.
