import { createMemo, createSignal, For, Show, splitProps } from "solid-js";
import type { JSX } from "solid-js";
import { Button, useTheme } from "@gemologic/sheen";
import { createDiffRows, pairDiffRows } from "./diff.ts";
import { VirtualTextViewer } from "./VirtualTextViewer.tsx";

type DiffLayout = "unified" | "side-by-side" | "top-bottom";

export interface DiffViewerProps extends Omit<JSX.HTMLAttributes<HTMLElement>, "children"> {
  readonly layout?: DiffLayout;
  readonly defaultLayout?: DiffLayout;
  readonly onLayoutChange?: (layout: DiffLayout) => void;
  readonly oldText: string;
  readonly newText: string;
  readonly label: string;
  readonly oldLabel?: string;
  readonly newLabel?: string;
  readonly searchable?: boolean;
  readonly copyable?: boolean;
  readonly initialHeight?: number;
  readonly lineHeight?: number;
  readonly onCopyError?: (error: unknown) => void;
}

/** Line comparison with bounded computation and a virtualized accessible line list. */
export function DiffViewer(props: DiffViewerProps): JSX.Element {
  const [local, rest] = splitProps(props, ["layout", "defaultLayout", "onLayoutChange", "oldText", "newText", "label", "oldLabel", "newLabel", "searchable", "copyable", "initialHeight", "lineHeight", "onCopyError"]);
  const theme = useTheme();
  const [view, setView] = createSignal<DiffLayout>(local.defaultLayout ?? "unified");
  const layout = () => local.layout ?? view();
  const before = () => local.oldLabel?.trim() || "Before";
  const after = () => local.newLabel?.trim() || "After";
  const diff = createMemo(() => createDiffRows(local.oldText, local.newText, before(), after()));
  const split = createMemo(() => layout() !== "unified");
  const rows = createMemo(() => split() ? pairDiffRows(diff().rows) : diff().rows);
  const choices = createMemo<readonly { value: DiffLayout; label: string }[]>(() => [
    { value: "unified", label: theme.messages().diffUnified ?? "Unified" },
    { value: "side-by-side", label: theme.messages().diffSideBySide ?? "Side by side" },
    { value: "top-bottom", label: theme.messages().diffTopBottom ?? "Top / bottom" },
  ]);
  return <VirtualTextViewer {...rest} comparison={{ layout: layout(), before: before(), after: after() }}
    tools={<Show when={local.layout === undefined || local.onLayoutChange}><div class="sheen-diff-layout" role="group" aria-label={theme.messages().diffLayout ?? "Diff layout"}>
      <For each={choices()}>{choice => <Button size="xs" variant="ghost" aria-pressed={layout() === choice.value} onClick={() => {
        if (local.layout === undefined) setView(choice.value);
        local.onLayoutChange?.(choice.value);
      }}>{choice.label}</Button>}</For>
    </div></Show>} rows={rows()} copyText={diff().unified} label={local.label} searchable={local.searchable ?? true} copyable={local.copyable ?? true}
    initialHeight={local.initialHeight ?? 360} lineHeight={local.lineHeight ?? 22} {...(local.onCopyError === undefined ? {} : { onCopyError: local.onCopyError })} />;
}
