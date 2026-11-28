# AutoRouting design system

The design system and prompt kit for **AutoRouting**, a SaaS that takes a PCB schematic, estimates a credit cost, auto-routes the board, lets you edit it in a studio, and exports to KiCad and other EDA tools. The product name isn't decided yet. "Lumetrace" in the storyboard is a placeholder.

This repo has only what you need to see the design and prompt new work from it: tokens, components, fonts, the two reference HTML files, screen captures and prompt templates.

![Studio edit](screens/storyboard/06_adjust.png)

## The look

Theme 01, **graphite and copper**: near-black `#0D0D0E` with a faint dot grid and film grain, graphite panels `#171717`, 1px `#2E2E2F` borders, and **one** peach-copper accent `#DDA488` with a soft glow that appears only on live things. The primary button is white. Type is Geist and Geist Mono, with uppercase mono labels in copper. The board is a black and white spec-sheet line drawing. Full rules are in [tokens/DESIGN.md](tokens/DESIGN.md).

| Canvas | Panel | Field | Line | Copper | Copper fill | Ink | Dim |
|---|---|---|---|---|---|---|---|
| `#0D0D0E` | `#171717` | `#111111` | `#2E2E2F` | `#DDA488` | `#322C27` | `#F2F1EF` | `#5D5E5E` |

## What's here

```
tokens/
  tokens.css        CSS variables (+ storyboard aliases) and the .ar-ground dot-grid/grain background
  tokens.json       same tokens as data, for Tailwind/Figma/other ports
  DESIGN.md         the rules: colour, type, shape, board drawing, motion, content
components/
  components.css    every UI-kit component style, extracted from the kit
  COMPONENTS.md     class catalogue + which storyboard screens to lift whole
reference-html/
  ui-kit.html       live UI kit: workspace, tokens, inputs, buttons, dashboard, plugins, overlays
  storyboard.html   the approved interactive storyboard: 7 working app screens (source of truth)
assets/fonts/       Geist + Geist Mono woff2 (variable) and fonts.css
screens/
  storyboard/       01–07 captures of each storyboard step at 1440 wide
  ui-kit/           full kit page and the workspace at 2×
prompts/
  PROMPTING.md      copy-paste prompts: new screen, new component, framework port, marketing, motion
  motion-demo-agent-prompt.md   the full brief for the product demo video
motion/             reusable time-based render engine from the (rejected) v2 demo video
```

## Quick start

Open `reference-html/storyboard.html` and `reference-html/ui-kit.html` in a browser. They load fonts from `assets/fonts/` and work offline. To use the system in a new page:

```html
<link rel="stylesheet" href="assets/fonts/fonts.css">
<link rel="stylesheet" href="tokens/tokens.css">
<link rel="stylesheet" href="components/components.css">
<body class="ar-ground">
  <div class="pnl warm">
    <p class="cap cu">Net processing / 04</p>
    <h3>Optimising traces</h3>
    <div class="bar"><i style="width:62%"></i></div>
    <button class="btn pri">Run autorouter</button>
  </div>
</body>
```

## The user story (storyboard)

One hardware engineer takes a KiCad schematic to a routed, exported board in seven steps:

| # | Step | Screen |
|---|---|---|
| 1 | Landing | Board rotates and flips to side B |
| 2 | Create account | One-step sign-up with 500 free credits |
| 3 | Upload schematic | Drop the file and parse 16 parts, 115 pads, 19 nets |
| 4 | Credit estimate | Line items against the balance, then Generate |
| 5 | Generate | Traces draw in net by net, with the log and KPIs |
| 6 | Studio edit | Move parts, nets re-route, compare against the saved version, save v2 |
| 7 | Export | Layers, `.kicad_pcb`, open in KiCad |

Open any step directly with a hash, for example `storyboard.html#adjust`. The ids are `landing`, `signup`, `upload`, `estimate`, `generate`, `adjust` and `export`.

## Prompting

Start with [prompts/PROMPTING.md](prompts/PROMPTING.md). It has a context block to paste first, followed by templates for common tasks. Short version: point the agent at `tokens/DESIGN.md` and the two reference HTML files, require it to reuse `tokens.css` and `components.css`, and don't let it invent numbers or a product name.

## Notes

- All figures (board, prices, credits) are mock-up content.
- Third-party tools appear as monograms (Ki, Al, Fu, Ea, Or, Gb), not as their logos.
- Geist and Geist Mono are © Vercel, under the SIL Open Font License 1.1.
- Live versions: [UI kit](https://claude.ai/artifact/RG1evJnjwSpDBKXs1yyBh8) · [Storyboard](https://claude.ai/artifact/1vh3NEnFhuvt2ENnheFeAL) · [Mood board](https://claude.ai/artifact/7HBmQpbwQzGEDSRscCfSUR) (exploration, superseded by theme 01)
