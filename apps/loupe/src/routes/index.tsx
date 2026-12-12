import { For, Show, createSignal } from "solid-js";
import { Link as MetaLink, Meta, Title } from "@solidjs/meta";
import { Badge, Button, Dialog, Input, Link, SegmentedControl, ThemeScope } from "@gemologic/sheen";
import { Sparkline, StatGroup } from "@gemologic/sheen-charts/svg";
import "@gemologic/sheen-charts/styles.css";

const description = "Sheen is a dark-first SolidJS design system for dense, accessible, high-performance application interfaces.";

const showcases = [
  { value: "ops", label: "Operations", title: "Workspace traffic", metric: "Requests per minute", href: "/admin", action: "Explore admin starter",
    stats: [{ label: "Accounts", value: "240" }, { label: "Active", value: "193" }, { label: "Needs review", value: "32" }, { label: "Monthly requests", value: "111.8M" }],
    list: "Service health", items: [["Exports", "Degraded"], ["Notification delivery", "Investigating"], ["Public API", "Operational"], ["Identity", "Operational"]],
    values: new Float64Array([35,38,37,40,42,41,40,38,37,36,41,42,44,43,39,38,39,41,44,43,45,43,39,40,42,45,44,46].map(n => n * 1000)) },
  { value: "market", label: "Market desk", title: "Session price", metric: "USD per share", href: "https://github.com/gemologic/sheen/tree/main/examples/market-desk", action: "View market example",
    stats: [{ label: "Last", value: "$182.40" }, { label: "Bid", value: "$182.38" }, { label: "Ask", value: "$182.42" }, { label: "Volume", value: "2.3M" }],
    list: "Recent trades", items: [["$182.40", "100 shares"], ["$182.38", "250 shares"], ["$182.41", "50 shares"], ["$182.36", "75 shares"]],
    values: new Float64Array([181,181.3,181.2,181.5,181.2,181.3,181.4,181.8,182,181.8,182.2,182,182.1,182.36,182.41,182.38,182.40]) },
  { value: "personal", label: "Personal", title: "Reading activity", metric: "Pages per day", href: "/components/ActivityTimeline", action: "Explore activity timelines",
    stats: [{ label: "Books read", value: "18" }, { label: "Annual goal", value: "24" }, { label: "Current streak", value: "7 days" }, { label: "Pages this week", value: "184" }],
    list: "Reading list", items: [["The Odyssey", "Reading"], ["Middlemarch", "Up next"], ["Persuasion", "Finished"], ["Jane Eyre", "Finished"]],
    values: new Float64Array([8,9,3,10,21,13,16,10,24,38,27,19,31,35]) },
];

function Showcase() {
  const [selected, setSelected] = createSignal("ops");
  const example = () => showcases.find(item => item.value === selected());
  return <section class="loupe-showcase" aria-label="Application examples">
    <Show when={example()}>{item => <>
      <div class="loupe-showcase-tabs">
        <SegmentedControl name="example" label="Example" options={showcases} value={selected()} onValueChange={value => { if (value) setSelected(value); }} />
        <Link href={item().href} aria-label={item().action}>Open demo ↗</Link>
      </div>
      <div class="loupe-showcase-frame">
        <StatGroup label={item().label} stats={item().stats} />
        <div class="loupe-showcase-body">
          <div><h2>{item().title}</h2><small>{item().metric} · Sample data</small>
            <Sparkline values={item().values} color="accent" label={`${item().metric}, from ${item().values[0]} to ${item().values.at(-1)}`} width={720} height={148} />
          </div>
          <div><h2>{item().list}</h2><For each={item().items}>{row =>
            <div class="loupe-showcase-row">{row[0]}<Badge tone={row[1] === "Degraded" || row[1] === "Investigating" ? "warning" : "neutral"}>{row[1]}</Badge></div>
          }</For></div>
        </div>
      </div>
    </>}</Show>
  </section>;
}

function Preview(props: { readonly label: string }) {
  const [count, setCount] = createSignal(0);
  const [saved, setSaved] = createSignal("");
  const [draft, setDraft] = createSignal("");
  return <div class="preview-content">
    <div class="loupe-theme-preview-heading"><span>{props.label}</span><small>Live scope</small></div>
    <div><h3>Workspace controls</h3><p>Quiet defaults, with color reserved for the primary action.</p></div>
    <Input label="Workspace name" placeholder="Enter a name" value={draft()} onInput={event => setDraft(event.currentTarget.value)} />
    <div class="actions"><Button variant="solid" tone="accent" onClick={() => { setSaved(draft()); setCount(value => value + 1); }}>Save changes</Button><Button variant="outline" onClick={() => setDraft(saved())}>Cancel</Button><output aria-live="polite">Saved {count()}</output></div>
    <Dialog title="Workspace settings" trigger="Open settings" description="This dialog inherits the theme of its own preview.">
      <Input label="Dialog name" placeholder="Your workspace" />
      <Dialog title="Nested settings" trigger="Open nested settings" description="Escape dismisses one layer."><Input label="Nested name" /></Dialog>
    </Dialog>
  </div>;
}

export default function Home() {
  return <>
    <Title>Sheen · SolidJS application design system</Title>
    <Meta name="description" content={description} />
    <Meta property="og:type" content="website" />
    <Meta property="og:title" content="Sheen · SolidJS application design system" />
    <Meta property="og:description" content={description} />
    <Meta property="og:url" content="https://sheen.gemologic.dev/" />
    <Meta name="twitter:card" content="summary" />
    <MetaLink rel="canonical" href="https://sheen.gemologic.dev/" />
    <div class="loupe-home"><main class="loupe-home-main">
    <section class="loupe-home-intro" aria-labelledby="loupe-home-heading">
      <div class="loupe-home-intro-copy">
        <span class="loupe-eyebrow">Design system for SolidJS</span>
        <h1 id="loupe-home-heading">Dense data. Clear decisions.</h1>
        <p>Build dashboards, trading tools and admin apps with live charts, responsive tables and keyboard-first controls.</p>
      </div>
      <div class="loupe-home-actions">
        <Link href="/start" variant="button" class="loupe-home-primary-action">Get started →</Link>
        <Link href="/components" variant="button" class="loupe-home-secondary-action">Browse components</Link>
      </div>
    </section>
    <Showcase />
    <nav class="loupe-home-start" aria-label="Starters and tools">
      <Link href="/composer" aria-label="Open Composer"><strong>Open Composer</strong><span>Arrange an app and copy its TSX.</span></Link>
      <Link href="/auth/brand-split"><strong>Authentication starters</strong><span>Try a branded sign-in page.</span></Link>
      <Link href="/auth/focused"><strong>Focused sign-in</strong><span>Compare a single-column layout.</span></Link>
      <Link href="/theme-editor"><strong>Theme editor</strong><span>Tune colors and check contrast.</span></Link>
    </nav>

    <section class="loupe-home-themes" aria-labelledby="theme-comparison-heading">
      <header><div><span class="loupe-eyebrow">Scoped theming</span><h2 id="theme-comparison-heading">One system, three visual voices</h2></div><p>Each surface has an independent theme and shared component behavior. The controls and overlays remain live.</p></header>
      <div class="comparison">
        <ThemeScope theme="obsidian" mode="dark" accent="jade" class="preview"><Preview label="Obsidian · Jade" /></ThemeScope>
        <ThemeScope theme="paper" mode="light" accent="indigo" class="preview"><Preview label="Paper · Indigo" /></ThemeScope>
        <ThemeScope theme="graphite" accent="amber" class="preview"><Preview label="Graphite · Amber" /></ThemeScope>
      </div>
    </section>
    </main></div>
  </>;
}
