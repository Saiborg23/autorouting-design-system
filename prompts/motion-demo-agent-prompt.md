> **Path note for this repo:** this brief was written for the handoff zip. Here, `storyboard/index.html` is `reference-html/storyboard.html`, `motion-demo-v2-rejected/` is `motion/` (contact sheet: `motion/v2-rejected-contact-sheet.png`), and the fonts are in `assets/fonts/`. The v1 screen recording and v2 MP4 are not included.

# AutoRouting product demo: prompt for another Claude agent

Unzip `autorouting-demo-handoff.zip` somewhere on the Mac (for example `~/Projects/autorouting-demo/`), open a new Claude Code session in that folder, and paste everything inside the fence. Fill in the two `<<…>>` lines first if you want to change them.

```text
You're building a product demo video for Sai's AutoRouting project: a SaaS that takes a PCB schematic, estimates a credit cost, auto-routes the board, lets you edit it in a studio, and exports to KiCad.

Work the way the DNAi motion piece was built. Study it before you plan anything:
~/Downloads/DNAi_motion_package/  (read README.md, DESIGN.md and PROCESS.md first; the source is in 03_source/metadata-pipeline-demo/motion/)

THE DEMO
- What it shows: one engineer taking a schematic from the landing page to an exported board, in seven steps: Landing, Create account, Upload schematic, Credit estimate, Generate, Studio edit, Export.
- Who watches it, and where: <<e.g. investors over screen share, landing page embed>>
- Output: 16:9 MP4, 1920×1080, 30 fps, no sound, about <<45 to 60>> seconds. The same HTML should also play live.

SOURCE MATERIAL (all in this folder)
- storyboard/index.html  THE SOURCE OF TRUTH. Sai approved this interactive storyboard ("I really like the storyboard"). It is one self-contained HTML file with all seven screens working, including the Studio. Its layouts, copy, numbers, board and animations are what the demo must show. Open it in a browser and click through every step before planning.
- storyboard/autorouting-demo-v1-screen-recording.mp4  First attempt: a scripted screen recording of the storyboard with a fake cursor and captions. Sai rejected the cursor and the screen-recording feel, but the screens and their built-in animations in it are right.
- motion-demo-v2-rejected/  Second attempt, rebuilt as a timed motion piece. Sai rejected it. Read "WHAT WENT WRONG" below, then look at stills/_contact_sheet.png and dist/autorouting-demo.mp4 so you know what not to repeat. Its engine is reusable: src/motion.js (render(beat, p) + window.seek), build.py (inlines CSS, JS and fonts into one HTML per tone) and verify.mjs (stills, scrub checks and MP4 through headless Chrome).
- Live references, if you can open them:
  - Storyboard: https://claude.ai/artifact/1vh3NEnFhuvt2ENnheFeAL
  - Mood board: https://claude.ai/artifact/7HBmQpbwQzGEDSRscCfSUR
  - UI kit in the chosen theme: https://claude.ai/artifact/RG1evJnjwSpDBKXs1yyBh8

THE LOOK (already chosen by Sai, do not redesign it)
- Near-black ground (#0D0D0E) with a faint dot grid and light film grain, graphite panels (#171717), inputs #111111, 1px borders #2E2E2F.
- One peach-copper accent (#DDA488) with a soft glow, used only for live things: powered nets, the current step, the selected part, active toggles, progress bars. Active fills #322C27.
- Primary button white with black text. Geist and Geist Mono. Small uppercase mono labels in copper.
- The board is a black and white line drawing with spec-sheet details (FIG labels, dimension line, dashed construction lines). Charge is a small highlight with a soft halo. No pulsing trails, no rings. Keep motion on the board sparse.
- The theme tokens are at the top of storyboard/index.html. Reuse them as they are.
- Note: Sai's general rule is true black grounds. The storyboard uses #0D0D0E with grain because Sai picked that reference. Ask which one wins for the video before you build.

WHAT WENT WRONG IN V2 (hard rules for this build)
1. No zooming. No camera scale or pan on the UI at any point. Text must never grow, shrink or drift. Every screen sits at 1:1 inside the frame for its whole beat.
2. Nothing out of frame. Every screen is shown whole. No cropped panels, no cut-off labels, no part of the UI pushed past the window edge.
3. No crossfades. Moving to the next step is a direct cut, like the website loading its next page. No fades, slides or dissolves between screens.
4. Keep the storyboard's own animations. The motion that made sense is the motion already inside the screens: the board rotating and flipping to side B, traces drawing in during Generate, a part moving in the Studio and its nets re-routing, numbers updating. Do not add motion between or on top of the steps.
5. The Studio beat must be the storyboard's real Studio screen: parts list and layers on the left, board in the centre, inspector on the right, status bar below. Move two or three parts, let the affected nets fall back to dashed ratsnest lines and re-route, show the inspector and "against saved" numbers change, save as v2, go back to the project.
6. No on-screen cursor and no screen-recording look. Show an interaction through the control's own state (pressed button, focused field, selected row), not a pointer.
7. It should read as a product demo: the real site, step by step, calm.

SKILLS TO LOAD (in ~/.claude/skills; load each one before the step it covers)
1. taste: Sai's visual taste profile. Load it before any visual decision.
2. motion-brief-writer, then motion-prompt-writer: turn the seven steps into a beat-by-beat brief. Ask Sai for any number or fact you don't have. Never invent one.
3. motion-effects and vox-explainer: for the beats. Use them inside the limits above (no camera moves, no transitions between screens). launch-video is there if Sai wants an opening or closing card.
4. diagram-design: only if a beat needs a flow diagram. Low density, borders instead of shadows, at most 2 highlighted nodes.
5. reel-export: only if Sai asks for a vertical cut.
Skip brand-intake: the brand and theme are already settled in the storyboard.

HOW TO WORK
- Plan before you build. Ask Sai one short round of questions (length, true black versus the #0D0D0E grain look, product name on screen, whether to keep the one-word step label and progress strip outside the window, whether an end card is wanted), then write a beat-by-beat plan in plan/ and get it approved.
- Recommended approach: drive the storyboard's own code. Either load storyboard/index.html and make each screen a function of time (state in, frame out), or port its view functions into the v2 engine. Either way the pixels must match the storyboard's screens, shown full-frame inside an app-window frame, without the storyboard's story column and step pills.
- One self-contained HTML file. A build script inlines CSS, JS, fonts and assets as data URIs. No CDN, no web fonts, works offline.
- Every frame is a function of time: render(beat, p) plus window.seek(seconds). Stills, checks and the MP4 all come from that one path. Reduced motion shows each beat's finished frame.
- Approve stills before motion. Render one 2x still per beat at 1440x900 for Sai. Tune timing only after the look is signed off. MP4 last: seek every 1/30 s, screenshot each frame, then ffmpeg (H.264, CRF 18, 1920x1080, yuv420p).
- Automated checks on every pass, across a scrub of the whole timeline (one frame every 0.75 s): no console errors, no overlapping or cut-off text, and two new ones for this project: the screen's transform is identity on every frame (no scale, no translate), and only one screen is visible on every frame (no crossfade). Report the results with each round.
- Commit to git after each approved round. Keep the plan, stills and a PROCESS.md with what worked and what didn't.

SAI'S RULES
- Every word and number on screen comes from the storyboard or from Sai. The board (esp32-sensor-node, 16 parts, 115 pads, 19 nets, 50 × 32 mm), the credit prices and the 500 free credits are mock-up content from the storyboard, not real pricing. Mark anything else as an open question.
- The product name is not decided. The storyboard says "Lumetrace" (a placeholder) and v2 used "AutoRouting" (the project name). Ask Sai which to show.
- Minimal on-screen text beyond the UI itself. No dramatic lines or sub-captions. Never use the word "masterclass".
- When Sai's name appears it's lowercase "saiborg".
- Show your work as stills and short clips, not descriptions.

FIRST STEP
Read the DNAi package docs, open storyboard/index.html and click through all seven steps, look at the v2 contact sheet with the "what went wrong" list beside it, load taste, then ask your one round of questions. Don't build anything yet.
```

## What's in the zip

| Path | What it is |
|---|---|
| `AGENT_PROMPT.md` | This file |
| `storyboard/index.html` | The approved interactive storyboard, self-contained |
| `storyboard/autorouting-demo-v1-screen-recording.mp4` | First demo: screen recording with cursor (66 s) |
| `motion-demo-v2-rejected/src/` | template.html, motion.css, motion.js |
| `motion-demo-v2-rejected/build.py`, `verify.mjs` | Build and check scripts. `verify.mjs` drives `google-chrome` over CDP; swap in Playwright on the Mac if you prefer |
| `motion-demo-v2-rejected/assets/` | Geist and Geist Mono woff2 |
| `motion-demo-v2-rejected/plan/`, `PROCESS.md` | The v2 plan and notes |
| `motion-demo-v2-rejected/stills/` | 14 stills and a contact sheet |
| `motion-demo-v2-rejected/dist/` | The v2 HTML (three tones) and draft MP4 |

## Where things are on the Mac

| What | Where |
|---|---|
| Motion skills, `taste`, `diagram-design` | `~/.claude/skills/` |
| DNAi reference build | `~/Downloads/DNAi_motion_package/` |
| `taste-kb` reference corpus | `~/Documents/Projects/taste-kb/` |
