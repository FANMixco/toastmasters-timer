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

The canonical dialog runtime is `js/components/native-ui.js`, exposing `UIControls.mountDialog` and `UIControls.mountTabs`. It is identical to Android's `Assets/native-ui.js` and contains no timer IDs, translations or native bridge calls. `js/app/dialogs.js` registers the existing timer dialogs and cleanup; `js/app/duration-editor.js` owns time formatting, clapping state and editor behavior.

`css/native-dialogs.css` is the shared generated shell. `css/static-dialogs.css` provides the static-markup renderer used here, selected with `.ui-dialog--static`. `css/timer-dialogs.css` contains screen-specific content, widths and theme integration. The static renderer preserves the existing appearance; it does not import Android features. Both renderers use the same runtime sizing policies, optional X and existing action elements.

`.ui-dialog--header-actions` and `data-dialog-size="page"` put actions in the full-screen top bar on compact screens. `touch-landscape` limits full screen to landscape touch screens at most 480 CSS pixels high. Welcome keeps explicit Yes/No with no X. About's title appears only in full screen. Tabs are scoped per group and support independent keyboard/RTL navigation.

From the Android checkout, `node Assets/sync-ui-controls.cjs --check` verifies framework copies; `--write` explicitly synchronizes only framework files. Application bindings and feature styles are excluded.

Tables share `--table-font-size`, `--table-cell-height`, `--table-cell-padding-block`, `--table-cell-padding-inline`, `--table-edge-padding`, and `--table-white-space`. Selection-cell padding takes precedence over first/last-column padding. Results remain scrollable in their existing modal; no inline meeting panel, pagination, settings, or agenda features are added.

`--timer-accent` remains the web theme color. Timer icon controls use opaque black before theme inversion and `--action-disabled-opacity` (0.35), so CSS Play/Pause is not dimmed twice compared with SVG Restart/Stop.

Preserve IDs, labels, existing translation hooks, and native field validation. Decorative action images should have empty alternative text; their action needs an accessible name. The existing duration editor, About tabs, dialog focus/history, and table selection/export handlers still own behavior.

Edit readable files, then regenerate the corresponding minified files before shipping. The index cache keys for changed styles and row helpers must match so installed PWAs refresh the updated controls. Do not copy Android bridge scripts into these web editions.

## Browser checks

Run `node scripts/Test-WebControls.cjs <headless-chromium.exe> 412,915` from this project. Add `--source` to exercise readable CSS and JavaScript instead of the shipped minified assets. Repeat with `960,540`, `800,400`, and `1920,1080` to check desktop and fullscreen layouts. The runner uses a fresh browser profile, local translations, and an isolated IndexedDB database; external scripts and service workers are blocked in the test fixture. It covers select/action sizing, duration editing, checkbox bounds, theme changes, fullscreen header buttons, tabs, and timer behavior.

## Interactive examples

Open [examples/controls/index.html](examples/controls/index.html) directly in a browser. It loads the readable framework files and demonstrates fields, buttons, checkboxes, tables, tabs, responsive dialogs, optional X, header actions and the static dialog renderer. Expand Markup for copyable examples. The gallery has its own layout and sample handlers; it loads no timer application code and writes no data.
