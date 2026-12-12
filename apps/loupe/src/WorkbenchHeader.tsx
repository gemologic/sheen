import { For, Show, createSignal, onCleanup, onMount } from "solid-js";
import { useNavigate } from "@solidjs/router";
import { Button, CommandPalette, Kbd, Link, ShortcutProvider, useShortcutLabel, useTheme } from "@gemologic/sheen";
import { accents, isAccentName } from "@gemologic/sheen-tokens";
import { componentTerms, inventory } from "./catalog.ts";

const destinations = [
  { href: "/start", label: "Docs" },
  { href: "/components", label: "Components" },
  { href: "/composer", label: "Composer" },
  ...(import.meta.env.VITE_SHEEN_PUBLIC_SITE === "1" ? [] : [{ href: "/gallery", label: "Gallery" }]),
  { href: "/lab", label: "Laboratory" },
  { href: "/tokens", label: "Tokens" },
  { href: "https://github.com/gemologic/sheen", label: "GitHub" },
];

export function hasWorkbenchHeader(pathname: string): boolean {
  return pathname === "/" || pathname === "/theme-editor" || pathname.startsWith("/components/")
    || destinations.some(item => item.href === pathname);
}

function isCurrentDestination(pathname: string, href: string): boolean {
  if (!href.startsWith("/")) return false;
  if (href === "/components") return pathname === href || pathname.startsWith(`${href}/`);
  return pathname === href;
}

export function WorkbenchHeader(props: { readonly pathname: string }) {
  const theme = useTheme();
  const navigate = useNavigate();
  const shortcut = useShortcutLabel(() => "mod+k");
  const [menuOpen, setMenuOpen] = createSignal(false);
  let header: HTMLElement | undefined;
  let menu: HTMLButtonElement | undefined;
  let appearance: HTMLButtonElement | undefined;
  function closePanels() {
    setAppearanceOpen(false);
    setMenuOpen(false);
  }
  onMount(() => {
    function outside(event: Event) {
      if (event.target instanceof Node && !header?.contains(event.target)) closePanels();
    }
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    onCleanup(() => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
    });
  });
  const [appearanceOpen, setAppearanceOpen] = createSignal(false);
  const [searchOpen, setSearchOpen] = createSignal(false);
  const commands = [
    ...[...destinations.filter(item => item.href.startsWith("/")), { href: "/admin", label: "Admin starter" }, { href: "/theme-editor", label: "Theme editor" }]
      .map(item => ({ id: item.href, label: item.label, group: "Pages", run: () => navigate(item.href) })),
    ...inventory.map(component => ({
      id: component.name, label: component.name, group: "Components", keywords: componentTerms(component),
      run: () => navigate(`/components/${component.name}`),
    })),
  ];
  return <header ref={header} class="loupe-workbench-header" data-menu={menuOpen()} onKeyDown={event => {
    if (event.key !== "Escape") return;
    if (appearanceOpen()) {
      setAppearanceOpen(false);
      appearance?.focus();
    } else if (menuOpen()) {
      closePanels();
      menu?.focus();
    }
  }}>
    <Link href="/" class="loupe-workbench-brand" aria-label="sheen, gemologic ui" aria-current={props.pathname === "/" ? "page" : undefined}>
      <svg width="32" height="32" viewBox="0 0 30 32" fill="currentColor" aria-hidden="true"><path d="M0 12 22 1H30L8 12Z M0 20 22 9H30L8 20Z M0 28 22 17H30L8 28Z" /></svg>
      <strong>sheen</strong>
    </Link>
    <Button ref={menu} class="loupe-menu-toggle" aria-expanded={menuOpen()} aria-controls="workbench-navigation workbench-actions" onClick={() => menuOpen() ? closePanels() : setMenuOpen(true)}>Menu <span aria-hidden="true">{menuOpen() ? "×" : "☰"}</span></Button>
    <nav id="workbench-navigation" class="loupe-workbench-nav" aria-label="Primary navigation">
      <For each={destinations}>{destination => <Link href={destination.href} onClick={closePanels} aria-current={isCurrentDestination(props.pathname, destination.href) ? "page" : undefined}>{destination.label}</Link>}</For>
    </nav>
    <div id="workbench-actions" class="loupe-workbench-actions">
      <ShortcutProvider development={import.meta.env.DEV}>
        <Button class="loupe-search-trigger" size="sm" onClick={() => setSearchOpen(true)}>Search docs <Kbd>{shortcut()}</Kbd></Button>
        <CommandPalette sources={[{ kind: "static", id: "documentation", commands }]} open={searchOpen()} onOpenChange={setSearchOpen} />
      </ShortcutProvider>
      <Show when={props.pathname !== "/tokens"}>
        <Button ref={appearance} class="loupe-theme-toggle" size="sm" aria-expanded={appearanceOpen()} aria-controls="workbench-appearance" onClick={() => setAppearanceOpen(value => !value)}>Theme</Button>
        <div id="workbench-appearance" class="loupe-workbench-theme-controls" data-open={appearanceOpen()} aria-label="Theme controls">
          <label><span>Theme</span><select name="theme" aria-label="Theme" value={theme.state().theme} onChange={event => void theme.set({ theme: event.currentTarget.value })}>
            <For each={theme.themes()}>{item => <option selected={item.id === theme.state().theme} value={item.id}>{item.label}</option>}</For>
          </select></label>
          <label><span>Accent</span><select name="accent" aria-label="Accent" value={theme.state().accent} onChange={event => { const name = event.currentTarget.value; if (isAccentName(name)) void theme.set({ accent: name }); }}>
            <For each={Object.keys(accents)}>{name => <option selected={name === theme.state().accent} value={name}>{name[0]?.toUpperCase()}{name.slice(1)}</option>}</For>
          </select></label>
          <Button size="sm" variant="outline" onClick={() => void theme.set({ mode: theme.resolvedMode() === "dark" ? "light" : "dark" })}>
            {theme.resolvedMode() === "dark" ? "Use light" : "Use dark"}
          </Button>
        </div>
      </Show>
    </div>
  </header>;
}
