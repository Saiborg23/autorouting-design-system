# AutoRouting product demo: beat plan

Built the way the DNAi motion piece was built: one self-contained HTML file, every frame a function of time (`render(beat, p)` + `window.seek(seconds)`), stills approved before motion, MP4 last.

## Setup (assumed until Sai confirms)

| Question | Working answer |
|---|---|
| Format | Timed 16:9, 1920×1080 MP4, about 50 s. The same HTML also plays live |
| Ground | True black (#000), no grain, no warm offset |
| Colour | Black, white and one copper (#DDA488). Copper only on live things: powered nets, charge points, the selected part, progress |
| Type | Geist and Geist Mono, inlined as data URIs (no web fonts at run time) |
| Sound | None |
| Captions | One-word stage label in the HUD. No sub-captions |
| Cursor | None. No screen recording. UI rebuilt in code inside an app-window frame |
| Name on screen | "AutoRouting" (the project name). "Lumetrace" removed |
| Tone | full / mid / quiet built from one flag. Mid is the default |

## Beats

| # | Stage | Seconds | What happens | Still |
|---|---|---|---|---|
| 1 | Landing | 6.0 | Board draws in as white line (outline, parts, traces), copper charge appears on the powered nets, board flips from side A to side B | `01a_landing_board`, `01b_landing_side_b` |
| 2 | Account | 4.5 | Sign-up card fills in, button presses, 500 cr chip appears | `02_account` |
| 3 | Upload | 5.5 | Schematic file drops into the zone, parses, counts up to 16 parts, 115 pads, 19 nets | `03a_upload_drop`, `03b_upload_parsed` |
| 4 | Estimate | 6.5 | Line items add up to 411 cr against a 500 cr balance, meter fills, Generate presses | `04_estimate` |
| 5 | Route | 9.0 | Ratsnest becomes traces net by net, power first. Log lines, then length, vias, DRC | `05a_route_mid`, `05b_route_done` |
| 6 | Studio | 13.0 | Studio layout. Y1 moves toward U1, its net falls back to ratsnest and re-routes. U3 moves, three nets re-route. Metrics change against v1. Save v2 | `06a_studio_move`, `06b_studio_reroute`, `06c_studio_saved` |
| 7 | Export | 7.0 | Board separates into its layers, folds into the .kicad_pcb file, Open in KiCad presses, lockup | `07a_export_layers`, `07b_export_file`, `07c_lockup` |

Total 51.5 s.

## Where the numbers come from

Every figure on screen is computed from the sample board model in `src/motion.js` (16 parts, 19 nets, 50 × 32 mm), the same model the storyboard uses. Trace length, via count, crystal distance and the EM hotspot score are recalculated from the part positions on every frame, so the Studio deltas are real results of the moves shown.

## Open questions (not invented, waiting on Sai)

- Product name. "AutoRouting" is the project name, used as a stand-in.
- The sample board, the credit prices (pads × 0.8, nets × 3, parts × 2, layer and quality multipliers, 8 cr per re-route) and the 500 free credits are mock-up content from the storyboard, not real pricing.
- The sign-up card shows the username "saiborg". Say if another name should appear.
- The motion skills in `~/.claude/skills` could not be read from this thread (protected folder), so this follows the process in AGENT_PROMPT.md and the DNAi package docs.
