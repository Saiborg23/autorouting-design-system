# Design rules

Theme 01, "graphite and copper". Sai picked this from a reference screenshot. Don't redesign it; extend it.

## The look in one paragraph

A calm instrument in a dark room: warm, grainy, exact. Near-black ground (`#0D0D0E`) with a faint dot grid and 7% film grain. Graphite panels (`#171717`) with 1px `#2E2E2F` borders. One peach-copper accent (`#DDA488`) with a soft glow. White primary button with black text. Geist for UI, Geist Mono for labels and data. The PCB is drawn as a black-and-white line drawing with spec-sheet details.

## Colour

- **Copper means live.** Use it only for things that are active right now: powered or selected nets, the current step, the selected part or layer, active toggles and tools, progress bars, focus rings, and small uppercase mono labels. Never use it as decoration.
- Active fills are `#322C27` with a copper border and copper text.
- **One white primary button per screen.** Secondary buttons are `#1E1E1E` with a line border. Ghost buttons are text only.
- Status colours (`--ok` sage, `--bad` coral) appear only in chips and toasts.
- A warm wash (a 10% copper radial gradient from the top right) marks the status card or credit card. Use at most one per screen.

## Type

| Role | Spec |
|---|---|
| Display | Geist 500, 40 to 52px, line-height 1.05, tracking -0.02em |
| Title | Geist 500, 24px |
| Body | Geist 400, 16px / 1.55, colour `--mid` |
| Label | Geist Mono 500, 12px, UPPERCASE, tracking 0.14em, copper or dim. Example: `NET PROCESSING / 04` |
| Data | Geist Mono 13 to 14px, tabular numbers. Example: `USB_D+ · 18.42 mm · skew 0.03 mm` |

## Shape and texture

- Radii are 10px for fields, 14px for panels, 20px for the outer shell or app window, and 999px for pills and chips.
- Use borders instead of shadows. The only shadows allowed are on overlays (toasts and modals).
- The dot grid uses 1px dots every 22 to 24px. Grain is SVG fractal noise at 7% opacity with an overlay blend.
- Copper glow is an 8 to 10px blur, on active elements only.

## The board

- The board is a black and white line drawing: board outline, part bodies, pads, and traces in grey or white.
- Spec-sheet details: `FIG_01 · F.Cu` labels, `REV A` marks, a dimension line with the size in mm, and dashed construction lines through the centre.
- **Charge** is a small bright point with a soft copper halo moving along one active net. It never pulses, leaves no trail, and has no rings.
- EM fields are a faint copper radial that slowly breathes, shown only when the EM layer is on.
- Keep motion on the board sparse.

## Motion

- Motion comes from the product itself: traces drawing in during routing, the board flipping from side A to side B, a moved part's nets dropping to dashed ratsnest lines and re-routing, numbers counting.
- No camera zooms or pans on the UI, no crossfades between screens, no fake cursor. See `prompts/motion-demo-agent-prompt.md`.
- Respect `prefers-reduced-motion` by showing the finished state.

## Content rules

- Every number on screen is mock-up content: the esp32-sensor-node board (16 parts, 115 pads, 19 nets, 50 × 32 mm), the credit prices and the 500 free credits. None of it is real pricing.
- The product name is **not decided**. "Lumetrace" in the storyboard is a placeholder, and "AutoRouting" is the project name.
- When Sai's name appears, write it in lowercase as `saiborg`.
- Use monogram badges (Ki, Al, Fu, Ea, Or, Gb) for third-party tools, not their real logos.
- Keep copy plain and technical, with no dramatic taglines.
