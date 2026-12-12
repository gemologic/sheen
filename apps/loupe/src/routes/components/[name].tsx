import { createAsync, query, useLocation, useParams } from "@solidjs/router";
import { Title } from "@solidjs/meta";
import { CodeBlock } from "@gemologic/sheen-code";
import { inventory } from "../../catalog.ts";
import { designNotes } from "../../design-notes.ts";
import { Dynamic } from "solid-js/web";
import { For, Show, createEffect, createMemo, createSignal, on } from "solid-js";
import type { Component } from "solid-js";
import { Button, Code, Heading, Input, Link, Stack, Surface, Table, TableBody, TableCell, TableHead, TableHeaderCell, TableRow, Text } from "@gemologic/sheen";
import { componentDocLoaders } from "../../generated/component-docs/index.ts";
import type { ComponentControl, ComponentDoc, ComponentDocProp, ComponentPlayground, PlaygroundValue } from "../../generated/component-docs/index.ts";
import { componentExamples } from "../../generated/component-examples/index.ts";
import type { ComponentExampleProps } from "../../generated/component-examples/index.ts";
import "../../package-styles.css";

const getComponentDoc = query(async (name: string): Promise<ComponentDoc | null> => {
  const load = componentDocLoaders[name];
  return load ? load() : null;
}, "component-doc");

const defaultOption = "__sheen_component_default__";

function jsxValue(name: string, value: PlaygroundValue): string {
  if (typeof value === "string" && !/["&<>\r\n]/u.test(value)) return `${name}=${JSON.stringify(value)}`;
  if (typeof value === "boolean") return value ? name : `${name}={false}`;
  return `${name}={${JSON.stringify(value)}}`;
}

function renderedCode(playground: ComponentPlayground, values: Readonly<Record<string, PlaygroundValue>>): string {
  const offset = playground.codeInsertionOffset;
  if (offset === null) return playground.template;
  const additions: string[] = [];
  const replacements: { start: number; end: number; code: string }[] = [];
  for (const [name, value] of Object.entries(values)) {
    if (value === playground.defaults[name]) continue;
    const range = playground.authored?.[name];
    if (range) replacements.push({ ...range, code: jsxValue(name, value) });
    else additions.push(jsxValue(name, value));
  }
  let code = playground.template;
  if (additions.length) {
    code = `${code.slice(0, offset).trimEnd()} ${additions.join(" ")}${code.startsWith("/>", offset) ? " " : ""}${code.slice(offset)}`;
  }
  for (const edit of replacements.sort((a, b) => b.start - a.start)) {
    code = code.slice(0, edit.start) + edit.code + code.slice(edit.end);
  }
  return code;
}

function selectOptions(control: ComponentControl): readonly { readonly value: string; readonly label: string; readonly data?: PlaygroundValue }[] {
  const fallback = { value: defaultOption, label: "Example default" };
  if (control.kind === "boolean") return [fallback, { value: "boolean-true", label: "true", data: true }, { value: "boolean-false", label: "false", data: false }];
  if (control.kind === "select") return [fallback, ...control.values.map((data, index) => ({ value: `option-${index}`, label: String(data), data }))];
  return [fallback];
}

function currentOption(control: ComponentControl, value: PlaygroundValue | undefined): string {
  if (value === undefined) return defaultOption;
  return selectOptions(control).find(option => option.data === value)?.value ?? defaultOption;
}

function PlaygroundControl(props: {
  readonly prop: ComponentDocProp;
  readonly value: PlaygroundValue | undefined;
  readonly change: (value: PlaygroundValue | undefined) => void;
}) {
  const control = () => props.prop.control;
  return <Show when={control()}>{selected => <div class="loupe-playground-control">
    <Show when={selected().kind === "text"} fallback={<label>
      <span>{props.prop.name}</span>
      <select onChange={event => {
        const option = selectOptions(selected()).find(candidate => candidate.value === event.currentTarget.value);
        props.change(option?.data);
      }}>
        <For each={selectOptions(selected())}>{option => <option value={option.value} selected={currentOption(selected(), props.value) === option.value}>{option.label}</option>}</For>
      </select>
    </label>}>
      <Input label={props.prop.name} value={typeof props.value === "string" ? props.value : ""} placeholder="Example default" onInput={event => props.change(event.currentTarget.value)} />
    </Show>
  </div>}</Show>;
}

const wideExamples = new Set(["SortableList", "DateTimePicker", "DateRangePicker", "AdminApp", "AppShell", "DataTable", "DataTablePage", "Board", "SplitLayout", "SettingsLayout", "ListDetailLayout", "QueryBuilder", "FilterBar", "Form", "FormSection", "Toolbar", "PageHeader", "SidebarNav", "TopNav", "AdminTopbar", "StatusBar", "Table", "Conversation"]);

function ComponentPage(props: { readonly doc: ComponentDoc; readonly example: Component<ComponentExampleProps> }) {
  const location = useLocation();
  const [values, setValues] = createSignal<Readonly<Record<string, PlaygroundValue>>>({ ...props.doc.playground.defaults });
  const controls = createMemo(() => props.doc.playground.controlsSupported ? props.doc.props.filter(prop => prop.control) : []);
  const [index, setIndex] = createSignal(0);
  const [expanded, setExpanded] = createSignal(false);
  createEffect(on(() => props.doc.name, () => {
    setIndex(0);
    setExpanded(false);
    setValues({ ...props.doc.playground.defaults });
  }, { defer: true }));
  const wide = () => wideExamples.has(props.doc.name) || props.doc.name.endsWith("AuthLayout") || ["content", "marketing"].includes(props.doc.category) || props.doc.package.endsWith("-charts");
  const example = () => props.doc.examples[index()];
  const code = () => {
    const source = example()?.code ?? "";
    if (index() !== 0) return source;
    const indent = (code: string) => code.replaceAll("\n", "\n  ");
    return source.replace(indent(props.doc.playground.template), () => indent(renderedCode(props.doc.playground, values())));
  };
  const siblings = createMemo(() => inventory.filter(item => item.category.replaceAll("-", " ") === props.doc.category.replaceAll("-", " ")));
  const change = (name: string, value: PlaygroundValue | undefined = props.doc.playground.defaults[name]) => setValues(current => value === undefined
    ? Object.fromEntries(Object.entries(current).filter(([key]) => key !== name))
    : { ...current, [name]: value });
  return <main class="loupe-component-doc" data-wide={wide() || undefined} data-expanded={expanded() || undefined}>
    <Title>{props.doc.name} · Sheen</Title>
    <nav class="loupe-doc-nav" aria-label="Component documentation">
      <Link href="/start">Getting started</Link>
      <Link href="/components">All components</Link>
      <strong>{props.doc.category.replaceAll("-", " ")}</strong>
      <For each={siblings()}>{item => <Link href={`/components/${item.name}`} aria-current={props.doc.name === item.name ? "page" : undefined}>{item.name}</Link>}</For>
    </nav>
    <Stack gap="xl" class="loupe-doc-body">
      <header class="loupe-doc-heading">
        <Text tone="muted">{props.doc.package} / {props.doc.category.replaceAll("-", " ")}</Text>
        <Heading level={1} size="display-2">{props.doc.name}</Heading>
        <Text size="body">{props.doc.summary}</Text>
        <nav class="actions" aria-label="On this page">
          <For each={[["playground", "Examples"], ["props", "Props"], ["anatomy", "Anatomy"], ["keyboard", "Accessibility"]]}>{([id, label]) => {
            const hash = `#${id}-heading`;
            return <Link href={hash} aria-current={(location.hash || "#playground-heading") === hash ? "location" : undefined}>{label}</Link>;
          }}</For>
        </nav>
      </header>

      <section aria-labelledby="playground-heading">
        <div class="loupe-example-heading">
          <Heading id="playground-heading" level={2}>{props.doc.examples.length > 1 ? "Live preview" : example()?.title ?? "Playground"}</Heading>
          <Show when={props.doc.examples.length > 1}>
            <select aria-label="Example" value={index()} onChange={event => setIndex(event.currentTarget.selectedIndex)}>
              <For each={props.doc.examples}>{(item, i) => <option value={i()} selected={index() === i()}>{item.title}</option>}</For>
            </select>
          </Show>
          <Show when={index() === 0 && controls().length}>
            <Button size="sm" onClick={() => setValues({ ...props.doc.playground.defaults })}>Reset</Button>
          </Show>
          <Show when={wide()}><Button class="loupe-expand-example" size="sm" onClick={() => setExpanded(value => !value)}>{expanded() ? "Show navigation" : "Expand"}</Button></Show>
        </div>
        <div class="loupe-playground">
          <Surface variant="raised" padding="lg" bordered class="loupe-playground-preview" data-playground-preview>
            <Show when={index() === 0} fallback={<Dynamic component={props.example} kind="example" index={index()} />}>
              <Dynamic component={props.example} kind="playground" values={values()} />
            </Show>
          </Surface>
          <Show when={index() === 0 && controls().length}>
            <Show when={props.doc.name === "Button"}><Text tone="muted">Controls apply to Save changes. Cancel stays at its default.</Text></Show>
            <div class="loupe-playground-controls">
              <For each={controls()}>{prop => <PlaygroundControl prop={prop} value={values()[prop.name]} change={value => change(prop.name, value)} />}</For>
            </div>
          </Show>
        </div>
        <Show when={designNotes[props.doc.name]}>{note => <p class="loupe-design-note">{note()}</p>}</Show>
        <CodeBlock label="Generated example code" language="tsx" code={code()} copyable wrapToggle />
      </section>

      <Show when={!wide() && props.doc.examples.length + props.doc.variants.length > 1}>
      <section aria-labelledby="variants-heading">
        <Heading id="variants-heading" level={2}>Variant matrix</Heading>
        <Show when={props.doc.name === "Button"} fallback={<div class="loupe-variant-grid">
          <For each={props.doc.examples}>{(example, index) => <Surface variant="subtle" padding="md" bordered>
            <Text size="caption" tone="muted">{example.title}</Text>
            <div class="loupe-variant-preview"><Dynamic component={props.example} kind="example" index={index()} /></div>
          </Surface>}</For>
          <For each={props.doc.variants}>{variant => <Surface variant="subtle" padding="md" bordered>
            <Text size="caption" tone="muted">{variant.label}</Text>
            <div class="loupe-variant-preview"><Dynamic component={props.example} kind="playground" values={variant.values} /></div>
          </Surface>}</For>
        </div>}>
          <For each={controls().filter(prop => prop.control?.kind === "select")}>{prop =>
            <div class="loupe-variant-row">
              <strong>{prop.name}</strong>
              <For each={props.doc.variants.filter(variant => variant.label.startsWith(`${prop.name}: `))}>{variant =>
                <div><Text tone="muted">{String(variant.values[prop.name])}</Text>
                  <Dynamic component={props.example} kind="playground" values={variant.values} />
                </div>
              }</For>
            </div>
          }</For>
        </Show>
      </section>

      </Show>

      <section aria-labelledby="anatomy-heading" class="loupe-doc-columns">
        <div><Heading id="anatomy-heading" level={2}>Anatomy</Heading>
          <dl class="loupe-anatomy">
            <dt>Package</dt><dd><Code>{props.doc.package}</Code></dd>
            <dt>Source</dt><dd><Code>{props.doc.source}</Code></dd>
            <dt>Tokens</dt><dd><Show when={props.doc.tokens.length} fallback={<Text tone="muted">None</Text>}><ul><For each={props.doc.tokens}>{token => <li><Code>{token}</Code></li>}</For></ul></Show></dd>
          </dl>
        </div>
        <div><Heading id="keyboard-heading" level={2}>Accessibility</Heading>
          <Text><strong>Role:</strong> {props.doc.a11y.role}</Text>
          <Text><strong>Keyboard:</strong> {props.doc.a11y.keyboard.join(", ") || "No component-owned keys"}</Text>
          <h3>Do</h3><ul><For each={props.doc.guidance.do}>{item => <li>{item}</li>}</For></ul>
          <h3>Do not</h3><ul><For each={props.doc.guidance.dont}>{item => <li>{item}</li>}</For></ul>
        </div>
      </section>

      <section aria-labelledby="props-heading">
        <Heading id="props-heading" level={2}>Generated props</Heading>
        <Table class="loupe-props" aria-label={`${props.doc.name} authored props`} striped>
          <TableHead><TableRow><TableHeaderCell>Name</TableHeaderCell><TableHeaderCell>Type</TableHeaderCell><TableHeaderCell>Default</TableHeaderCell><TableHeaderCell>Description</TableHeaderCell></TableRow></TableHead>
          <TableBody><For each={props.doc.props}>{prop => <TableRow>
            <TableHeaderCell scope="row"><Code>{prop.name}</Code>{prop.required ? " *" : ""}</TableHeaderCell>
            <TableCell data-label="Type"><Code>{prop.type}</Code></TableCell>
            <TableCell data-label="Default">{"default" in prop ? <Code>{String(prop.default)}</Code> : "—"}</TableCell>
            <TableCell data-label="Description">{prop.description}</TableCell>
          </TableRow>}</For></TableBody>
        </Table>
        <Text tone="muted" size="caption">Native Solid/HTML attributes remain available and are omitted from this authored-prop view.</Text>
      </section>
    </Stack>
  </main>;
}

export default function ComponentRoute() {
  const params = useParams<{ name: string }>();
  const doc = createAsync(() => getComponentDoc(params.name), { deferStream: true });
  const selected = createMemo(() => {
    const current = doc();
    const example = current ? componentExamples[current.name] : undefined;
    return current && example ? { doc: current, example } : undefined;
  });
  return <Show when={selected()} fallback={<main><Heading level={1}>Unknown component</Heading><Link href="/components">Return to component index</Link></main>}>
    {value => <ComponentPage doc={value().doc} example={value().example} />}
  </Show>;
}
