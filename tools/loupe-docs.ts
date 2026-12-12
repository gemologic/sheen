import { mkdir, readdir, unlink, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { Node, Project, ScriptKind } from "ts-morph";
import type { ComponentMetadata } from "../packages/ui/src/metadata.ts";
import type { ManifestProp } from "./metadata.ts";

export interface LoupeDocSource {
  readonly metadata: ComponentMetadata;
  readonly props: Readonly<Record<string, ManifestProp>>;
  readonly packageName: string;
  readonly runtimeExports: readonly string[];
  readonly source: string;
}

function scalar(value: string | number | boolean | null): string {
  const serialized = JSON.stringify(value);
  if (serialized === undefined) throw new Error("Playground values must be JSON scalars");
  return serialized;
}

function controlExpression(name: string, prop: ManifestProp, variable: string): string {
  const control = prop.control;
  if (!control) throw new Error(`${name} has no playground control`);
  if (control.kind === "select") {
    const conditions = control.values.map(value => `${variable} === ${scalar(value)}`).join(" || ");
    return `${conditions} ? ${variable} : undefined`;
  }
  if (control.kind === "boolean") return `typeof ${variable} === "boolean" ? ${variable} : undefined`;
  return `typeof ${variable} === "string" ? ${variable} : undefined`;
}

function playgroundTarget(name: string, code: string, props: LoupeDocSource["props"]) {
  const prefix = "const preview = () => (";
  const project = new Project({ useInMemoryFileSystem: true });
  const source = project.createSourceFile("preview.tsx", `${prefix}${code});`, { scriptKind: ScriptKind.TSX });
  const target = source.getDescendants().find(node =>
    (Node.isJsxOpeningElement(node) || Node.isJsxSelfClosingElement(node)) && node.getTagNameNode().getText() === name
  );
  const authored: Record<string, { start: number; end: number }> = {};
  const initial: Record<string, string | boolean | number> = {};
  if (!target || !(Node.isJsxSelfClosingElement(target) || Node.isJsxOpeningElement(target))) return { offset: null, authored, initial };
  for (const attribute of target.getAttributes()) {
    if (!Node.isJsxAttribute(attribute)) continue;
    const key = attribute.getNameNode().getText();
    if (!props[key]?.control || props[key]?.inherited) continue;
    authored[key] = { start: attribute.getStart() - prefix.length, end: attribute.getEnd() - prefix.length };
    const initializer = attribute.getInitializer();
    const value = Node.isJsxExpression(initializer) ? initializer.getExpression() : initializer;
    if (!initializer || Node.isTrueLiteral(value)) initial[key] = true;
    else if (Node.isFalseLiteral(value)) initial[key] = false;
    else if (Node.isStringLiteral(value) || Node.isNumericLiteral(value)) initial[key] = value.getLiteralValue();
  }
  const closingLength = Node.isJsxSelfClosingElement(target) ? 2 : 1;
  return { offset: target.getEnd() - closingLength - prefix.length, authored, initial };
}

interface PlaygroundShape {
  readonly offset: number | null;
  readonly authored: Readonly<Record<string, { start: number; end: number }>>;
  readonly controls: readonly (readonly [string, ManifestProp])[];
  readonly supportsControls: boolean;
  readonly defaults: Readonly<Record<string, unknown>>;
}

function playgroundShape(source: LoupeDocSource): PlaygroundShape {
  const first = source.metadata.examples[0];
  if (!first) throw new Error(`${source.metadata.name} requires an example`);
  const { offset, authored, initial } = playgroundTarget(source.metadata.name, first.code, source.props);
  const controls = Object.entries(source.props).filter(([, prop]) => !prop.inherited && prop.control);
  const supportsControls = offset !== null && controls.length > 0;
  const defaults = Object.fromEntries(controls.flatMap(([name, prop]) => !(name in authored) && "default" in prop ? [[name, prop.default]] : []));
  return { offset, authored, controls, supportsControls, defaults: { ...defaults, ...initial } };
}

function generatedModule(source: LoupeDocSource): string {
  const { metadata } = source;
  const first = metadata.examples[0];
  if (!first) throw new Error(`${metadata.name} requires an example`);
  const { offset, controls, supportsControls } = playgroundShape(source);
  const values = controls.map(([name, prop], index) => `      const value${index} = currentValues[${JSON.stringify(name)}];
      const controlled${index} = ${controlExpression(name, prop, `value${index}`)};`).join("\n");
  const controlled = controls.map(([name], index) => `        ...(controlled${index} === undefined ? {} : { ${JSON.stringify(name)}: controlled${index} })`).join(",\n");
  const playgroundCode = offset === null ? first.code : `${first.code.slice(0, offset)} {...controlledProps}${first.code.slice(offset)}`;
  const exampleImports = [...new Set(metadata.examples.flatMap(example => example.imports ? [example.imports] : []))];
  const examples = metadata.examples.map((example, index) => `  function Example${index}() {
    ${example.setup ?? ""}
    return (${example.code});
  }`).join(",\n");
  const playground = supportsControls ? `function Playground(props: { readonly values: Readonly<Record<string, PlaygroundValue>> }) {
  return <Show keyed when={props.values}>{currentValues => {
${first.setup ? `    ${first.setup}\n` : ""}${values}
    const controlledProps = {
${controlled}
    } satisfies Partial<ComponentProps<typeof ${metadata.name}>>;
    return (${playgroundCode});
  }}</Show>;
}` : `function Playground() {
${first.setup ? `  ${first.setup}\n` : ""}  return (${first.code});
}`;

  return `// Generated by tools/build-manifest.ts. Do not edit.
import { Show } from "solid-js";
import type { ComponentProps } from "solid-js";
import { Dynamic } from "solid-js/web";
import { ${source.runtimeExports.join(", ")} } from ${JSON.stringify(source.packageName)};
${exampleImports.join("\n")}
import type { PlaygroundValue } from "../component-docs/index.ts";
import type { ComponentExampleProps } from "./index.ts";

${playground}

const examples = [
${examples}
];

export default function ComponentExample(props: ComponentExampleProps) {
  return <>{props.kind === "playground" ? <Playground${supportsControls ? " values={props.values}" : ""} /> : <Dynamic component={examples[props.index]} />}</>;
}
`;
}

function generatedExampleIndex(sources: readonly LoupeDocSource[]): string {
  const entries = sources.map(source => `  ${JSON.stringify(source.metadata.name)}: lazy(() => import(${JSON.stringify(`./${source.metadata.name}.tsx`)})),`).join("\n");
  return `// Generated by tools/build-manifest.ts. Do not edit.
import { lazy } from "solid-js";
import type { Component } from "solid-js";
import type { PlaygroundValue } from "../component-docs/index.ts";

export type ComponentExampleProps =
  | { readonly kind: "playground"; readonly values: Readonly<Record<string, PlaygroundValue>> }
  | { readonly kind: "example"; readonly index: number };

export const componentExamples: Readonly<Record<string, Component<ComponentExampleProps>>> = Object.freeze({
${entries}
});
`;
}

function componentSummary(source: LoupeDocSource) {
  return {
    name: source.metadata.name,
    package: source.metadata.package,
    category: source.metadata.category,
    summary: source.metadata.summary,
  };
}

function generatedSummaryIndex(sources: readonly LoupeDocSource[]): string {
  return `// Generated by tools/build-manifest.ts. Do not edit.
export interface ComponentSummary {
  readonly name: string;
  readonly package: string;
  readonly category: string;
  readonly summary: string;
}
export const componentIndex = Object.freeze(${JSON.stringify(sources.map(componentSummary), null, 2)} satisfies readonly ComponentSummary[]);
`;
}

function exampleSource(source: LoupeDocSource, example: ComponentMetadata["examples"][number]): string {
  const body = [example.setup, `return (${example.code});`].filter(Boolean).join("\n").replaceAll("\n", "\n  ");
  const module = `export function Example() {\n  ${body}\n}`;
  const project = new Project({ useInMemoryFileSystem: true });
  const file = project.createSourceFile("example.tsx", module, { scriptKind: ScriptKind.TSX });
  const names = new Set(file.getDescendants().filter(Node.isIdentifier).map(node => node.getText()));
  const used = source.runtimeExports.filter(name => names.has(name));
  return [
    used.length ? `import { ${used.join(", ")} } from "${source.packageName}";` : "",
    example.imports,
  ].filter(Boolean).join("\n") + "\n\n" + module;
}

function generatedDoc(source: LoupeDocSource): string {
  const first = source.metadata.examples[0];
  if (!first) throw new Error(`${source.metadata.name} requires an example`);
  const { offset, authored, controls, supportsControls, defaults } = playgroundShape(source);
  const variants = supportsControls ? controls.flatMap(([name, prop]) => prop.control?.kind === "select" ? prop.control.values.map(value => ({
    label: `${name}: ${String(value)}`,
    values: { ...defaults, [name]: value },
  })) : []) : [];
  const doc = {
    ...componentSummary(source),
    props: Object.entries(source.props).filter(([, prop]) => !prop.inherited).map(([name, prop]) => ({
      name,
      description: prop.description,
      type: prop.type,
      required: prop.required,
      ...("default" in prop ? { default: prop.default } : {}),
      ...(prop.control ? { control: prop.control } : {}),
    })),
    tokens: source.metadata.tokens,
    a11y: source.metadata.a11y,
    guidance: source.metadata.guidance,
    source: source.source,
    playground: { defaults, controlsSupported: supportsControls, template: first.code, codeInsertionOffset: offset, ...(Object.keys(authored).length ? { authored } : {}) },
    examples: source.metadata.examples.map(example => ({ title: example.title, code: exampleSource(source, example) })),
    variants,
  };
  return `// Generated by tools/build-manifest.ts. Do not edit.
import type { ComponentDoc } from "./index.ts";

export const componentDoc = Object.freeze(${JSON.stringify(doc, null, 2)} satisfies ComponentDoc);
`;
}

function generatedDocIndex(sources: readonly LoupeDocSource[]): string {
  const entries = sources.map(source => `  ${JSON.stringify(source.metadata.name)}: () => import(${JSON.stringify(`./${source.metadata.name}.ts`)}).then(module => module.componentDoc),`).join("\n");
  return `// Generated by tools/build-manifest.ts. Do not edit.
export type PlaygroundValue = string | number | boolean | null;
export type ComponentControl =
  | { readonly kind: "boolean" }
  | { readonly kind: "text" }
  | { readonly kind: "select"; readonly values: readonly PlaygroundValue[] };
export interface ComponentDocProp {
  readonly name: string;
  readonly description: string;
  readonly type: string;
  readonly required: boolean;
  readonly default?: PlaygroundValue;
  readonly control?: ComponentControl;
}
export interface ComponentDocExample {
  readonly title: string;
  readonly code: string;
}
export interface ComponentVariant {
  readonly label: string;
  readonly values: Readonly<Record<string, PlaygroundValue>>;
}
export interface ComponentPlayground {
  readonly defaults: Readonly<Record<string, PlaygroundValue>>;
  readonly controlsSupported: boolean;
  readonly template: string;
  readonly codeInsertionOffset: number | null;
  readonly authored?: Readonly<Record<string, { readonly start: number; readonly end: number }>>;
}
export interface ComponentDoc {
  readonly name: string;
  readonly package: string;
  readonly category: string;
  readonly summary: string;
  readonly props: readonly ComponentDocProp[];
  readonly tokens: readonly string[];
  readonly a11y: { readonly role: string; readonly keyboard: readonly string[] };
  readonly guidance: { readonly do: readonly string[]; readonly dont: readonly string[] };
  readonly source: string;
  readonly playground: ComponentPlayground;
  readonly examples: readonly ComponentDocExample[];
  readonly variants: readonly ComponentVariant[];
}

export const componentDocLoaders: Readonly<Record<string, () => Promise<ComponentDoc>>> = Object.freeze({
${entries}
});
`;
}

async function writeModules(directory: string, index: string, modules: ReadonlyMap<string, string>): Promise<void> {
  await mkdir(directory, { recursive: true });
  const expected = new Set(["index.ts", ...modules.keys()]);
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    if (entry.isFile() && !expected.has(entry.name)) await unlink(join(directory, entry.name));
  }
  await Promise.all([
    writeFile(join(directory, "index.ts"), index),
    ...[...modules].map(([name, contents]) => writeFile(join(directory, name), contents)),
  ]);
}

export async function writeLoupeDocs(rawSources: readonly LoupeDocSource[]): Promise<void> {
  const sources = [...rawSources].sort((left, right) => left.metadata.name.localeCompare(right.metadata.name));
  const generatedRoot = fileURLToPath(new URL("../apps/loupe/src/generated/", import.meta.url));
  await Promise.all([
    writeFile(join(generatedRoot, "component-index.ts"), generatedSummaryIndex(sources)),
    writeModules(join(generatedRoot, "component-docs"), generatedDocIndex(sources), new Map(sources.map(source => [`${source.metadata.name}.ts`, generatedDoc(source)]))),
    writeModules(join(generatedRoot, "component-examples"), generatedExampleIndex(sources), new Map(sources.map(source => [`${source.metadata.name}.tsx`, generatedModule(source)]))),
  ]);
}
