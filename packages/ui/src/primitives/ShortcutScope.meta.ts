import { defineMeta } from "../metadata.ts";
import type { ShortcutScopeProps } from "./ShortcutScope.tsx";
export default defineMeta<ShortcutScopeProps>({
  name: "ShortcutScope", package: "@gemologic/sheen", category: "application", summary: "DOM-bound view or pane scope activated by keyboard focus in its descendants.",
  props: { scope: { description: "Required unique non-global ID matching useShortcut registrations. Changes release the old scope and cancel pending input." } },
  tokens: [],
  a11y: { role: "none by default", keyboard: ["Descendant keyboard events activate the innermost scope"] },
  examples: [{ title: "Inspector pane", imports: 'import { createSignal } from "solid-js";', setup: 'const [count, setCount] = createSignal(0);', code: '<ShortcutProvider platform="other" development><ShortcutScope scope="inspector"><Stack gap="sm"><Button shortcut={{ keys: "alt+i", scope: "inspector", label: "Inspect", group: "Navigation" }} onClick={() => setCount(value => value + 1)}>Inspect <Kbd>ALT+I</Kbd></Button><Text>Focus the button and press ALT+I.</Text><output>Activations: {count()}</output></Stack></ShortcutScope></ShortcutProvider>' }],
  guidance: { do: ["Use distinct IDs for simultaneously mounted panes/views.", "Place controls inside the native scope boundary; it adds no tab stop or layout styling."], dont: ["Do not assume portalled children retain DOM focus ancestry.", "Do not use global as a scoped ID; open dialogs suspend focus scopes."] },
});
