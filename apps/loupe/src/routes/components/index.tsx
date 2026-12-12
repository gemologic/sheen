import { For, Show, Suspense, createMemo, createSignal } from "solid-js";
import { Button, Heading, Link, SearchInput, Text } from "@gemologic/sheen";
import { Title } from "@solidjs/meta";
import { componentTerms, inventory } from "../../catalog.ts";
import { componentExamples } from "../../generated/component-examples/index.ts";
import "../../package-styles.css";

function categoryId(category: string): string {
  return `component-category-${category.toLocaleLowerCase("en-US").replaceAll(/[^a-z0-9]+/g, "-").replaceAll(/^-|-$/g, "")}`;
}

function categoryKey(category: string): string {
  return category.replaceAll("-", " ");
}

function categoryLabel(category: string): string {
  if (category === "ai") return "AI";
  return category.replace(/^./u, character => character.toLocaleUpperCase("en-US"));
}

const essentials = [
  { name: "Button", description: "Trigger an action", sample: () => <span class="loupe-mini-button">Save</span> },
  { name: "Input", description: "Enter a single line of text", sample: () => <span class="loupe-mini-input">│</span> },
  { name: "Select", description: "Pick from a list", sample: () => <span class="loupe-mini-input">Day ⌄</span> },
  { name: "Switch", description: "Turn a setting on or off", sample: () => <span class="loupe-mini-switch" /> },
  { name: "Dialog", description: "Ask for a decision", sample: () => <svg viewBox="0 0 48 32"><rect x="1" y="1" width="46" height="30" rx="4" /><path d="M7 8h24M7 13h12"/><path class="highlight" d="M28 23h12"/></svg> },
  { name: "DataTable", description: "Browse, filter and sort records", sample: () => <svg viewBox="0 0 48 32"><rect x="1" y="1" width="46" height="30" rx="4"/><path d="M1 11h46M1 21h46M17 1v30M32 1v30"/></svg> },
  { name: "LineChart", description: "Track a trend over time", sample: () => <svg viewBox="0 0 48 32"><path class="highlight" d="M1 26l11-12 9 6 9-13 7 5 10-9"/></svg> },
];

export default function ComponentIndex() {
  const [query, setQuery] = createSignal("");
  const [view, setView] = createSignal("Essentials");
  const [category, setCategory] = createSignal("");
  const filtered = () => Boolean(category() || query().trim());
  const activeView = () => view() === "Essentials" && filtered() ? "All A–Z" : view();
  const visibleComponents = createMemo(() => {
    const normalized = query().trim().toLocaleLowerCase("en-US");
    return inventory.filter(component => (!category() || categoryKey(component.category) === category())
      && (!normalized || [component.name, ...componentTerms(component)].join(" ").toLocaleLowerCase("en-US").includes(normalized)));
  });
  const visibleNames = createMemo(() => new Set(visibleComponents().map(component => component.name)));
  // Cards stay mounted while filtering so previews keep their DOM and never re-render or reload.
  const allCategories = [...new Set(inventory.map(component => categoryKey(component.category)))].sort();

  return <main class="loupe-docs-index">
    <Title>Components · Sheen</Title>
    <header class="loupe-component-index-heading">
      <Heading level={1}>Components <span aria-hidden="true">{inventory.length}</span></Heading>
      <div class="loupe-component-search">
        <SearchInput name="componentSearch" label="Find a component" value={query()} onValueChange={setQuery} placeholder="Find a component" />
        <select aria-label="Category" onChange={event => setCategory(event.currentTarget.value)}>
          <option value="" selected={!category()}>Category</option>
          <For each={allCategories}>{name => <option selected={name === category()} value={name}>{categoryLabel(name)}</option>}</For>
        </select>
      </div>
    </header>
    <nav class="loupe-component-categories" aria-label="Browse components">
      <For each={["Essentials", "All A–Z", "By category", "Gallery"]}>{mode =>
        <Button variant="ghost" aria-pressed={activeView() === mode} onClick={() => {
          if (mode === "Essentials") { setQuery(""); setCategory(""); }
          setView(mode);
        }}>{mode}</Button>
      }</For>
    </nav>
    <Show when={filtered()}><Text tone="muted" role="status">Showing {visibleComponents().length} of {inventory.length}</Text></Show>
    <Show when={activeView() === "Essentials"}>
      <div class="loupe-catalog-list">
        <For each={essentials}>{item => <Link href={`/components/${item.name}`} aria-label={item.name}>
          <span class="loupe-mini" aria-hidden="true">{item.sample()}</span>
          <span><strong>{item.name}</strong>{item.description}</span>
        </Link>}</For>
      </div>
    </Show>
    <Show when={activeView() === "All A–Z" || activeView() === "By category"}>
      <For each={activeView() === "By category" ? allCategories : [""]}>{name => {
        const items = () => visibleComponents().filter(item => !name || categoryKey(item.category) === name);
        return <Show when={items().length}>
          <Show when={name}><Heading level={2} size="h3">{categoryLabel(name)}</Heading></Show>
          <div class="loupe-catalog-list">
            <For each={items()}>{item => <Link href={`/components/${item.name}`} aria-label={item.name}>
              <span><strong>{item.name}</strong>{item.summary}</span>
            </Link>}</For>
          </div>
        </Show>;
      }}</For>
    </Show>
    <Show when={visibleComponents().length === 0}>
      <section class="loupe-component-empty"><Heading level={2} size="h3">No matching components</Heading><Text tone="muted">Try a component name, package, or broader purpose.</Text></section>
    </Show>
    <Show when={activeView() === "Gallery"}>
    <Suspense fallback={<Text role="status">Loading examples…</Text>}>
    <div class="loupe-component-sections" hidden={visibleComponents().length === 0}>
      <For each={allCategories}>{category => {
        const components = inventory.filter(component => categoryKey(component.category) === category);
        const visibleCount = () => components.filter(component => visibleNames().has(component.name)).length;
        return <section class="loupe-component-section" aria-labelledby={categoryId(category)} hidden={visibleCount() === 0}>
          <header><Heading id={categoryId(category)} level={2} size="h3">{categoryLabel(category)}</Heading><Text tone="muted" size="caption">{visibleCount()} {visibleCount() === 1 ? "component" : "components"}</Text></header>
          <div class="loupe-component-grid">
            <For each={components}>{component => {
              const Preview = componentExamples[component.name];
              return <article class="loupe-component-card" data-component={component.name} data-category={component.category} hidden={!visibleNames().has(component.name)}>
                <header><Link href={`/components/${component.name}`}>{component.name} <span aria-hidden="true">→</span></Link><code>{component.package.replace("@gemologic/", "")}</code></header>
                <div class="loupe-component-card-preview" data-component-preview={component.name} aria-hidden="true" inert>
                  {Preview ? <Preview kind="example" index={0} /> : null}
                </div>
                <Text tone="muted">{component.summary}</Text>
              </article>;
            }}</For>
          </div>
        </section>;
      }}</For>
    </div>
    </Suspense>
    </Show>
  </main>;
}
