# WebKit qualification

Run `pnpm build:runtime-packages` followed by `pnpm test:webkit`. Playwright starts the Loupe development server and selects only the WebKit project. The suite covers AdminApp and its chrome placements, Composer, DataTable interactions and mobile presentation, date and time controls, overlays, toasts, shell layout and scroll restoration, theme hydration, reduced motion, RTL, and retained background refresh. The mobile table screenshot comparison runs only in Chromium.

The history/cancellation follow-up passed 27 focused cases twice (54 executions) on native Linux WebKit. These cover rapid navigation beyond 50 visits, duplicate URL offsets, copied state, adapter ownership/disposal, dirty traversal, hydration, scoped drawer scrolling/persistence, detached panes, and complete/truncated Nitro upload cancellation.

The [Check workflow](../.github/workflows/check.yml) splits WebKit across three runners using the pinned Playwright container. Each runner installs the locked workspace and builds the runtime packages. The `webkit` check requires all three shards to pass. To reproduce the second shard, run `pnpm test:webkit --shard=2/3`. Its failure traces are in the `webkit-failures-2` artifact.

The pinned Nix shell supplies the GTK, WPE, GStreamer, ICU, AVIF, codec, and font libraries required by Playwright's bundled WebKit. `SHEEN_NIX_WEBKIT=1` selects its real MiniBrowser executable with the combined private and Nix library paths; running outside that shell fails before application code when those libraries are unavailable. Do not bypass dependency checks or alias incompatible shared-library versions.

The [hosted WebKit run before sharding](https://github.com/gemologic/sheen/actions/runs/49006868377/job/150736422260) passed 334 cases and skipped the Chromium screenshot comparison. Physical Safari and macOS VoiceOver require separate verification.
