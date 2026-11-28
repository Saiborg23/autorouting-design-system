# Component catalogue

All classes come from `components.css`, which is copied verbatim from `reference-html/ui-kit.html`. To see each one live, open the UI kit page. For markup, copy from that page.

| Component | Classes | Notes |
|---|---|---|
| Panel | `.pnl` | `#171717`, 1px line, 14px radius, 18px padding |
| Warm panel | `.pnl.warm` | Copper radial wash in the top right. Use for status or credits, at most one per screen |
| Caption / label | `.cap`, `.cap.cu` | Mono uppercase 12px. Use `.cu` for the copper version |
| Text field | `label.f > .row + .in > input` | Dark well. Focus warms it with copper. `.u` is a unit suffix (`mm`) |
| Select / textarea | `.in > select`, `.in > textarea` | Same well |
| Checkbox | `label.chk > input[type=checkbox]` | Copper fill when checked |
| Toggle | `input.tg[type=checkbox]` | Copper knob and fill when on |
| Segmented control | `.segc > button[aria-pressed]` | Example: layer count 2 / 4 / 6 / 8 |
| Range | `input[type=range]` | `accent-color` copper |
| Buttons | `.btn`, `.btn.pri`, `.btn.cu`, `.btn.ghost`, `.btn.wide` | `.pri` is white, one per screen. `.cu` marks an in-progress action |
| Icon button | `.ib[aria-pressed]` | Toolbar tools. Pressed means copper fill |
| Chips | `.chip`, `.chip.cu`, `.chip.ok`, `.chip.bad` | Mono 12px pills |
| Workspace shell | `.ws` with `.brand .left .stage .right .status .tools` | 3-column routing workspace: layers, canvas, properties and status, toolbar |
| Brand pill | `.pill` | Logo and version |
| Layer list | `.lay > button[aria-pressed] > i` | Copper glowing dot when on |
| Progress bar | `.bar > i` | 3px with copper glow |
| Meta row | `.meta` | Left/right dim text under bars |
| Stat card | `.pnl.stat > .cap + .v + .d + svg.spark` | KPI with a copper sparkline |
| Credit meter | `.meter > i + u` | `i` is the balance, `u` (copper) is the estimate |
| Upload drop zone | `.drop`, `.drop.on` | Dashed border. Turns copper on drag-over |
| Table | `table th td td.n` | Mono uppercase headers. `.n` is a right-aligned number |
| Log | `.log > div > b` | Mono timestamped lines with copper times |
| Plugin card | `.pnl.plug(.on) > .top > .mk + div + .tg`, `footer` | Monogram badge turns copper when connected |
| Toast | `.toast > i + div` | Copper dot. Use `--bad` for warnings |
| Modal | `.pnl.warm.modal` with `.kv` | Confirm before credits are spent |
| Key/value list | `.kv > div > span + span` | Right value in mono |
| Layout grids | `.grid.g2`, `.g3`, `.g4` | auto-fit columns |

## Storyboard-only parts

`reference-html/storyboard.html` also has the full app screens. Its class names differ a little: `.btn.pri`, `.chip[aria-pressed]`, `.seg`, `.kpi`, `.screen`, `.chrome`, `.topbar`, `.credits`, `.hero`, `.plist`, and an SVG `boardSVG()` renderer. Lift those when you need a whole screen rather than a single element:

- Landing hero with the rotating and flipping board
- Sign-up card
- Upload with parse counters
- Credit estimate line items and meter
- Generate with log, progress and KPIs
- Studio: parts list and layers, board, inspector, status bar, save as version
- Export to KiCad
