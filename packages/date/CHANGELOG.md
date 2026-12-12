# @gemologic/sheen-date

## 0.5.0

### Minor Changes

- 9cfe53d: `TimeZoneSelect` and `DateTimePicker` now offer a searchable IANA timezone catalog by default. Search by city or zone ID, or open the dropdown to browse. The bundled list is the same on the server and in the browser.
  
  Existing `options` and `timeZoneOptions` still take precedence. Omit them to use the catalog, or keep them to limit available zones and supply localized labels. Date and time fields also reflow in narrow panels.

### Patch Changes

- Updated dependencies [9cfe53d]
  - @gemologic/sheen@0.5.0

## 0.4.3

### Patch Changes

- Updated dependencies [81735a1]
  - @gemologic/sheen@0.4.3

## 0.4.2

### Patch Changes

- Updated dependencies [50b7882]
  - @gemologic/sheen@0.4.2

## 0.4.1

### Patch Changes

- 93dea59: Gaps found while porting an embedded admin to 0.4.0.
  
  - `Checkbox` and `Switch` put a passed `aria-describedby` on the native input, merged with the description and error, instead of on the root container. With `TooltipTrigger`, pass `inputRef={trigger.ref}` and `aria-describedby={trigger["aria-describedby"]}`.
  - `AdminNavigationGroup` declares `defaultOpen`, which `AdminApp` already forwarded to `SidebarNav`.
  - `@gemologic/sheen-date/styles.css` uses `@layer components` like every other Sheen stylesheet. It was in `sheen.components`, a separate top-level layer that outranked `utilities`.
  - `@gemologic/sheen-code/languages` adds `go`, `rust`, and `toml`.
  - `resolveLucideIconName` maps `building-2`, `scroll`, `scroll-text`, and `table-2`.
- Updated dependencies [93dea59]
  - @gemologic/sheen@0.4.1

## 0.4.0

### Minor Changes

- 1667433: Add `NativeDateField`, `NativeTimeField`, and `NativeDateTimeField`, Sheen-styled wrappers around the native date, time, and datetime-local inputs, from a new `@gemologic/sheen-date/native` entry (about 9.2KB gzip for all three, no Ark UI). They use the existing `CalendarDate`, `Time`, and `DateTime` values and ISO form projections, restore uncontrolled defaults on form reset, adopt pre-hydration drafts, and mark app errors invalid. `NativeDateTimeField` requires an explicit `timeZone` and rejects repeated or skipped local times until an instant is chosen, like `DateTimePicker`.

### Patch Changes

- Updated dependencies [1667433]
- Updated dependencies [1667433]
- Updated dependencies [1667433]
- Updated dependencies [1667433]
  - @gemologic/sheen@0.4.0

## 0.3.0

### Minor Changes

- a6c322f: Breaking: Sheen now requires `solid-js@1.9.19`. Update the application's exact `solid-js` dependency from 1.9.15 to 1.9.19; `sheenRuntime()` rejects other versions. A fresh install of `vite-plugin-solid` resolves `babel-preset-solid@1.9.19`, which requires `solid-js ^1.9.16`, so 1.9.15 now produces an invalid dependency tree.
  
  The vendored DOM renderer is rebuilt from Solid 1.9.19 with the same two corrections: delegated events do not mark hydration complete while lazy components are pending, and an empty `composedPath()` falls back to walking the DOM tree. CLI scaffolds generate the new pin and `vite@8.3.8`, which resolves Vite security advisories in 8.2.2 (GHSA-9jrq-w75r-8gcw, GHSA-rq7h-c2jc-7f22, GHSA-vfpm-58rq-9qcg, and the bundled launch-editor advisories). Sheen's `vite` peer range stays `>=8 <9`.

### Patch Changes

- a6c322f: `DatePicker` and `DateRangePicker` popups now join Sheen's overlay layer contract when opened inside a modal `Dialog`, `Drawer`, or `Sheet`. Previously the modal's focus trap refused focus inside the calendar, so keyboard date selection was impossible and Escape returned focus to the input instead of the calendar trigger, and the modal's outside-content hiding left the open calendar `aria-hidden`. The calendar now receives focus, stays exposed to assistive technology, closes alone on the first Escape with focus back on its trigger, and leaves the modal open until a second Escape.
- a6c322f: Breaking: `Button` (and `buttonVariants()`) now default to `variant="outline"`, a raised bordered button, instead of `ghost`. Pass `variant="ghost"` for quiet chrome; Sheen's own close, clear, disclosure, tab, and pagination controls already do. Solid buttons gain hover and pressed fills for every tone, and non-neutral outline and ghost buttons use the tone's text color. `Link variant="button"` accepts `appearance`, `tone`, and `size` so destinations can carry the same treatment, including a solid accent call to action.
  
  New in `@gemologic/sheen`:
  - `Glyph`: a small typed set of chrome icons (chevrons, close, check, plus/minus, status, trend, more, grip) that every package now uses instead of text characters. The `no-restricted-syntax` lint block bans those characters in package source.
  - `List` and `ListItem`: generic rows with leading, title, description, and trailing slots; `href` makes a row a link and `onSelect` a button.
  - `Banner`, plus `icon`, `actions`, `onDismiss`, and `dismissLabel` on `Alert` and `Callout`. Notices use a quieter tinted surface with a 2px tone edge and a tone status icon.
  - `Form`, `FormSection`, and `FormActions`: native form scaffolding with pending state, side-by-side section titles on wide containers, and an optional sticky action row.
  - `Prose` for long-form reading content, `Heading size="display-1" | "display-2"`, and `Text size="lead"`, backed by new schema 5 `text-display-*` and `text-lead-*` tokens.
  - `createMediaQuery` and `useBreakpoint`, plus `breakpoints`/`breakpointQuery` re-exported from the token catalog. Package layout queries now use the shared rem breakpoints, which also fixes the AdminApp mobile rules that skipped exactly 768px.
  - `useShortcutLabel` and `formatShortcut`: one platform-aware shortcut formatter shared by menus, tooltips, the shortcut sheet, and the AdminApp command trigger.
  - `SegmentedControl fullWidth` for short exclusive choices such as Buy/Sell.
  - `ThemeProvider accents` and `createThemeScript({ accents })` register custom accent IDs so they can be selected and persisted; the theme context exposes `accents()`. `ThemeState.accent` is now a string.
  
  Form fields show invalid state with a danger border, a danger focus ring, and an icon on the error message. Light-mode inputs sit on a lighter fill. Coarse pointers get taller controls and 16px input text. Overlay dimming is lighter, and a drawer no longer stacks a blur on its overlay. The Stepper is restyled with titles under the markers on wide containers. Sortable table headers align with their cells and show the full label on hover. `ActivityTimeline` keeps the actor and time on one meta row. DataTablePage places saved views and page actions in the title row, so the table's search and filter toolbar is the only toolbar row. ListDetailLayout rows regain their radius and gain dividers. TimeSeries captions span the full width above the legend and zoom controls. On phones, the AdminApp topbar keeps the current view, command trigger, and utilities on one row (global search drops to its own row), the notification count is no longer clipped, topbar buttons get 36px touch targets, the command trigger ellipsizes its label instead of clipping its shortcut hint at tablet widths, and touch-only devices hide the Ctrl+K hint and the shell's Keyboard shortcuts button. The AppShell header lays its content and shortcut controls out in a single row. Horizontal sortable lists wrap whole items instead of breaking labels mid-word. On coarse pointers, `Badge` keeps a label height instead of growing with the touch-sized control height.
  
  Chart data tables for `BarChart`, `Histogram`, `ScatterChart`, `Heatmap`, and `DonutChart` now re-render their values when the locale changes instead of keeping the first locale's formatting.
  
  `DataTable` `rowHeight` now sizes cells as well as rows, so taller rows (for example two-line identity cells) are no longer clipped to the density's row height. Double-clicking a column divider or choosing Auto-fit now fits the column to its widest rendered content in both directions; previously it could only widen a column.
- Updated dependencies [a6c322f]
- Updated dependencies [a6c322f]
- Updated dependencies [a6c322f]
- Updated dependencies [a6c322f]
- Updated dependencies [a6c322f]
- Updated dependencies [a6c322f]
- Updated dependencies [a6c322f]
- Updated dependencies [a8534a5]
- Updated dependencies [a6c322f]
- Updated dependencies [718dd8c]
- Updated dependencies [a6c322f]
- Updated dependencies [a6c322f]
- Updated dependencies [a6c322f]
- Updated dependencies [a6c322f]
- Updated dependencies [a6c322f]
  - @gemologic/sheen@0.3.0

## 0.2.1

### Patch Changes

- @gemologic/sheen@0.2.1

## 0.2.0

### Patch Changes

- Updated dependencies [529f3de]
  - @gemologic/sheen@0.2.0

## 0.1.0

### Minor Changes

- a46a080: Publish the first Sheen release-candidate line with dark-first themes, accessible application primitives, compact AdminApp patterns, data tables, date controls, charts, code viewers, semantic icons, lint rules, scaffolding, and generated agent guidance.

### Patch Changes

- Updated dependencies [a46a080]
- Updated dependencies [a46a080]
- Updated dependencies [4c53735]
- Updated dependencies [4c53735]
- Updated dependencies [f235435]
- Updated dependencies [a46a080]
  - @gemologic/sheen@0.1.0

## 0.1.0-rc.2

### Patch Changes

- Updated dependencies [f235435]
  - @gemologic/sheen@0.1.0-rc.2

## 0.1.0-rc.1

### Patch Changes

- Updated dependencies [4c53735]
- Updated dependencies [4c53735]
  - @gemologic/sheen@0.1.0-rc.1

## 0.1.0-rc.0

### Minor Changes

- a46a080: Publish the first Sheen release-candidate line with dark-first themes, accessible application primitives, compact AdminApp patterns, data tables, date controls, charts, code viewers, semantic icons, lint rules, scaffolding, and generated agent guidance.

### Patch Changes

- Updated dependencies [a46a080]
- Updated dependencies [a46a080]
- Updated dependencies [a46a080]
  - @gemologic/sheen@0.1.0-rc.0
