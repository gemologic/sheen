import { defineMeta } from "../metadata.ts";
import type { ShortcutPendingProps } from "./ShortcutPending.tsx";
export default defineMeta<ShortcutPendingProps>({
  name: "ShortcutPending", package: "@gemologic/sheen", category: "application", summary: "Persistent single-line live status for pending shortcut sequences.",
  props: { label: { description: "Accessible status name, defaulting to the scoped pendingShortcut message." } },
  tokens: ["--sheen-control-h-sm", "--sheen-color-fg-muted", "--sheen-text-ui-size"],
  a11y: { role: "status", keyboard: [] },
  examples: [{ title: "Sequence feedback", imports: 'import { createSignal } from "solid-js";', setup: 'const [count, setCount] = createSignal(0);', code: '<ShortcutProvider platform="other" development><ShortcutScope scope="example"><Stack gap="sm"><Button shortcut={{ keys: "g i", scope: "example", label: "Inbox", group: "Navigation" }} onClick={() => setCount(value => value + 1)}>Inbox <Kbd>G I</Kbd></Button><Text>Focus the button and press G to see the next key.</Text><output>Activations: {count()}</output><ShortcutPending /></Stack></ShortcutScope></ShortcutProvider>' }],
  guidance: { do: ["Mount one instance in a persistent status or toolbar slot inside both providers.", "Keep its inline size constrained by the surrounding layout."], dont: ["Do not conditionally mount the live region only after a prefix.", "Do not rely on one-second feedback as the only way to discover actions; retain the shortcut sheet."] },
});
