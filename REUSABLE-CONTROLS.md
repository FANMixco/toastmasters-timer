# Shared controls in the web timers

The original and Lite editions share the four readable stylesheets in `css/` and the table-row helpers in `js/db/customDBActions.js`. Keep their source and minified counterparts synchronized. Browser integrations, translations, timer behavior, and Lite-specific files remain separate.

| Component | Classes and use |
| --- | --- |
| Text/select | `.ui-textfield` shell and `.ui-textfield__input`; the shell draws the select arrow and owns floating labels |
| Floating label | Input with `placeholder=" "`, immediately followed by `label.ui-textfield__label` with matching `for` |
| Adjacent action | `.ui-textfield--with-action`; default action width 44 px, gap 4 px; a hidden action releases its space |
| Duration | `.ui-textfield--duration` with `.ui-textfield__accessory` for the clock and a readonly input; existing handlers open the editor |
| Number | `.ui-textfield__input--numeric` on the shared input; centered digits without spin buttons |
| Table | `.ui-data-table`; `.ui-data-table--compact` wraps Help cells; `.ui-data-table--auto` supports content-driven widths |
| Selection | `.timer-check-cell` with the web edition's native `input.ui-checkbox`; 40 px column and 4 px edge padding |
| Buttons | `.ui-button` and existing icon/action variants; use native disabled state |

Fields fill their container. Layouts supply `--field-height` and `--field-font-size`; the main timer maps its existing responsive `--field-font` to the shared font variable. Dialogs derive both sizes from their own tokens. Keep widths and positioning in layouts rather than adding control-specific borders, arrows, or focus styles.

`.ui-dialog--header-actions` uses the shared `data-dialog-size="page"` or `data-dialog-size="touch-landscape"` policy to place actions in the full-screen top bar and return them to the compact footer. `data-dialog-close="none"` omits the X for Welcome, preserving explicit Yes/No actions. Full-screen surfaces use Android’s 64 px app bar (at the default text size), matching light/dark colors, and no compact outer gutter. This belongs to shared responsive CSS; browser-specific Extras styles do not position dialog buttons.

Tables share `--table-font-size`, `--table-cell-height`, `--table-cell-padding-block`, `--table-cell-padding-inline`, `--table-edge-padding`, and `--table-white-space`. Selection-cell padding takes precedence over first/last-column padding. Results remain scrollable in their existing modal; no inline meeting panel, pagination, settings, or agenda features are added.

`--timer-accent` remains the web theme color. Timer icon controls use opaque black before theme inversion and `--action-disabled-opacity` (0.35), so CSS Play/Pause is not dimmed twice compared with SVG Restart/Stop.

Preserve IDs, labels, existing translation hooks, and native field validation. Decorative action images should have empty alternative text; their action needs an accessible name. The existing duration editor, About tabs, dialog focus/history, and table selection/export handlers still own behavior.

Edit readable files, then regenerate the corresponding minified files before shipping. The index cache keys for changed styles and row helpers must match so installed PWAs refresh the updated controls. Do not copy Android bridge scripts into these web editions.

## Browser checks

Run `node scripts/Test-WebControls.cjs <headless-chromium.exe> 412,915` from this project. Add `--source` to exercise readable CSS and JavaScript instead of the shipped minified assets. Repeat with `960,540`, `800,400`, and `1920,1080` to check desktop and fullscreen layouts. The runner uses a fresh browser profile, local translations, and an isolated IndexedDB database; external scripts and service workers are blocked in the test fixture. It covers select/action sizing, duration editing, checkbox bounds, theme changes, fullscreen header buttons, tabs, and timer behavior.
