import { Title } from "@solidjs/meta";
import { Heading, Link } from "@gemologic/sheen";
import { CodeBlock } from "@gemologic/sheen-code";
import "@gemologic/sheen-code/styles.css";

export default function Start() {
  return <main class="loupe-start">
    <Title>Getting started · Sheen</Title>
    <Heading level={1}>Getting started</Heading>
    <p>Start a SolidStart project with the CLI or add Sheen to an existing SolidJS app.</p>
    <CodeBlock label="New application" language="bash" code="pnpm dlx @gemologic/sheen-cli new app ./my-app" copyable />
    <Heading level={2}>Add to an existing app</Heading>
    <p>Pin Solid exactly so the app and Sheen share the same reactive runtime.</p>
    <CodeBlock label="Install packages" language="bash" code="pnpm add @gemologic/sheen @gemologic/sheen-tokens && pnpm add -E solid-js@1.9.19" copyable wrapToggle />
    <p>Place the runtime plugin before your existing Solid or SolidStart plugin. Keep the rest of your Vite configuration.</p>
    <CodeBlock filename="vite.config.ts" language="ts" copyable code={`import { sheenRuntime } from "@gemologic/sheen/vite";
import solid from "vite-plugin-solid";

export default { plugins: [sheenRuntime(), solid()] };`} />
    <p>Load these styles once at your application entry point.</p>
    <CodeBlock filename="app.css" language="css" copyable code={`@import "@gemologic/sheen-tokens/fonts.css";
@import "@gemologic/sheen-tokens/themes.css";
@import "@gemologic/sheen-tokens/core.css";
@import "@gemologic/sheen/styles.css";`} />
    <Heading level={2}>Try your first component</Heading>
    <CodeBlock filename="App.tsx" language="tsx" copyable code={`import { Button, ThemeProvider } from "@gemologic/sheen";
import { createSignal } from "solid-js";
import "./app.css";

export default function App() {
  const [count, setCount] = createSignal(0);
  return (
    <ThemeProvider>
      <Button variant="solid" tone="accent" onClick={() => setCount(n => n + 1)}>
        Clicks {count()}
      </Button>
    </ThemeProvider>
  );
}`} />
    <p>For server rendering, follow the <Link href="https://github.com/gemologic/sheen/blob/main/docs/hydration.md">theme hydration guide</Link> to apply the saved theme before first paint.</p>
    <nav class="actions" aria-label="Next steps"><Link href="/components">Browse components</Link><Link href="/admin">Explore the admin starter</Link><Link href="/composer">Open Composer</Link></nav>
  </main>;
}
