---
"@gemologic/sheen-code": minor
---

`DiffViewer` now includes a layout switcher. Unified view remains the default. Set `defaultLayout="side-by-side"` or `defaultLayout="top-bottom"` to start in a split view. Both panes scroll vertically together, and search keeps the matching lines aligned. Copy still exports the complete unified diff.

Use `layout` and `onLayoutChange` to control the view. Set `layout="unified"` alone to keep the original single view without the switcher.
