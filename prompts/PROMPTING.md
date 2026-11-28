# Prompting from this design system

To start new work in this style, paste one of these into a new Claude (or other agent) session with this repo attached or unzipped. Fill in the `<<…>>` parts.

## Always include this context block

```text
Use the AutoRouting design system in this repo. Before designing anything:
1. Read README.md, tokens/DESIGN.md and components/COMPONENTS.md.
2. Open reference-html/ui-kit.html (components) and reference-html/storyboard.html (full app screens) in a browser.
3. Look at screens/storyboard/*.png and screens/ui-kit/*.png.
Rules: load assets/fonts/fonts.css, tokens/tokens.css and components/components.css, and reuse those classes and variables, not new colours.
Near-black #0D0D0E with dot grid and 7% grain, graphite panels, one copper accent (#DDA488) used only for live/active things,
one white primary button per screen, Geist + Geist Mono, uppercase mono labels in copper.
The board is a black-and-white line drawing with spec-sheet details. Sparse motion. No invented numbers: reuse the mock board
(esp32-sensor-node, 16 parts, 115 pads, 19 nets, 50 × 32 mm) or ask. Product name is undecided; ask before showing one.
```

## New screen

```text
<<context block>>
Build a new screen: <<e.g. "Team billing page" / "Project list dashboard">>.
User story: As a <<role>>, I want to <<goal>> so that <<reason>>.
It sits <<before/after>> the <<step>> step of the storyboard. Make it one self-contained HTML file in reference-html/,
using the storyboard's app-window frame (.screen > .chrome + .app). Reuse UI-kit components; if you need a new one,
build it from tokens and add it to components/COMPONENTS.md. Screenshot it at 1440 wide into screens/.
```

## New component

```text
<<context block>>
Add a <<component>> to the kit. Show its default, hover, focus, active (copper) and disabled states.
Add it to reference-html/ui-kit.html in the right section, extract its CSS into components/components.css and add a row to
components/COMPONENTS.md.
```

## Port to a framework

```text
<<context block>>
Port the design system to <<React + Tailwind / Svelte / Vue>>. Map tokens/tokens.json to <<tailwind.config / CSS vars>>,
make one component per row in components/COMPONENTS.md, and rebuild the seven storyboard screens with them. Pixels must
match screens/storyboard/*.png.
```

## Marketing page or deck

```text
<<context block>>
Make a <<landing page / one-pager / pitch slide>> for the product. Reuse the landing hero (rotating board flipping to side B)
from storyboard.html. Calm, technical copy, no taglines that oversell. Leave the product name as <<NAME>> placeholder.
```

## Motion / video

Use `prompts/motion-demo-agent-prompt.md`. It is the full brief for the product demo video and lists the hard rules from the rejected v2: no zoom, no crossfades, no cursor, and every screen whole and 1:1. The reusable engine is in `motion/`.
