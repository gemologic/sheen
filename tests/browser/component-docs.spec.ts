import { expect, test } from "@playwright/test";
import { componentIndex } from "../../apps/loupe/src/generated/component-index.ts";

// The inventory folds the per-name static icon components into the Icon card.
const inventory = componentIndex.filter(component => component.package !== "@gemologic/sheen-icons" || component.name === "Icon" || component.name === "DynamicIcon");

test("generated component inventory exposes every validated public component", async ({ page }) => {
  await page.goto("/components");
  await expect(page.getByRole("heading", { name: "Components", level: 1 })).toBeVisible();
  await expect(page.getByRole("link", { name: "Button", exact: true })).toBeVisible();
  await page.getByRole("button", { name: "By category" }).click();
  await page.getByRole("combobox", { name: "Category" }).selectOption({ label: "Primitives" });
  await expect(page.getByRole("link", { name: "Button", exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Essentials" }).click();
  await page.getByRole("button", { name: "Gallery", exact: true }).click();
  await expect(page.locator("[data-component]:visible")).toHaveCount(inventory.length, { timeout: 15000 });
  await expect(page.locator("[data-component-preview]")).toHaveCount(inventory.length);
  await expect(page.getByRole("link", { name: "Button", exact: true })).toHaveAttribute("href", "/components/Button");
  await page.locator('[data-component="Button"] [data-component-preview]').evaluate(element => element.setAttribute("data-retained", "true"));
  const search = page.getByRole("searchbox", { name: "Find a component", exact: true });
  await search.fill("data table");
  await expect(page.locator('[data-component="DataTable"]')).toBeVisible();
  await search.fill("date picker");
  await expect(page.locator('[data-component="DatePicker"]')).toBeVisible();
  await search.fill("CommandPalette");
  await expect(page.locator("[data-component]:visible")).toHaveCount(1);
  await expect(page.locator('[data-component="CommandPalette"] [data-component-preview]')).toHaveCount(1);
  await expect(page.locator("[data-component-preview]")).toHaveCount(inventory.length);
  await search.fill("");
  await expect(page.locator("[data-component]:visible")).toHaveCount(inventory.length);
  await expect(page.locator('[data-component="Button"] [data-component-preview]')).toHaveAttribute("data-retained", "true");
  const scroll = await page.locator("#app").evaluate(element => {
    const before = element.scrollTop;
    element.scrollTo({ top: 640, behavior: "instant" });
    return { before, after: element.scrollTop, clientHeight: element.clientHeight, scrollHeight: element.scrollHeight, overflowY: getComputedStyle(element).overflowY };
  });
  expect(scroll.scrollHeight).toBeGreaterThan(scroll.clientHeight);
  expect(scroll.after).toBeGreaterThan(scroll.before);
  expect(scroll.overflowY).toBe("auto");
  const buttonPreview = page.locator('[data-component="Button"] [data-component-preview]');
  await buttonPreview.scrollIntoViewIfNeeded();
  await expect(buttonPreview.locator(".sheen-button").first()).toBeVisible();
  await expect(page.getByText("Triggers an action. Use a link for navigation.", { exact: true })).toBeVisible();
});

test("component pages derive live controls, code, variants, anatomy, props, and accessibility from metadata", async ({ page }) => {
  await page.goto("/components/Button");
  await expect(page.getByRole("heading", { name: "Button", level: 1 })).toBeVisible();
  await expect(page.locator('[data-sheen-portal="root"]')).toHaveAttribute("data-sheen-ready", "true");
  const preview = page.locator("[data-playground-preview]");
  const button = preview.getByRole("button", { name: "Save changes", exact: true });
  await expect(button).toHaveAttribute("data-variant", "solid");
  await page.getByRole("combobox", { name: "variant", exact: true }).selectOption({ label: "outline" });
  await expect(page.getByLabel("Generated example code")).toContainText('variant="outline"');
  await expect(button).toHaveAttribute("data-variant", "outline");
  await page.getByRole("button", { name: "Reset", exact: true }).click();
  await expect(button).toHaveAttribute("data-variant", "solid");
  await expect(page.locator(".loupe-variant-row")).toHaveCount(3);
  await expect(page.getByText("packages/ui/src/primitives/Button.tsx", { exact: true })).toBeVisible();
  await expect(page.getByText("--sheen-button-radius", { exact: true })).toBeVisible();
  await expect(page.getByText("Role: button", { exact: true })).toBeVisible();
  const props = page.getByRole("table", { name: "Button authored props", exact: true });
  await expect(props.getByRole("row")).toHaveCount(6);
  await expect(props.getByRole("rowheader", { name: "variant", exact: true })).toBeVisible();
  await expect(props.getByText("onClick", { exact: true })).toHaveCount(0);
  await expect(page.locator(".loupe-doc-heading")).toHaveScreenshot("component-doc-button-dark.png");
});

test("example controls preserve authored values and copy a single JSX attribute", async ({ page }) => {
  await page.goto("/components/Badge");
  await expect(page.locator('[data-sheen-portal="root"]')).toHaveAttribute("data-sheen-ready", "true");
  const tone = page.getByRole("combobox", { name: "tone", exact: true });
  await expect(tone.locator("option:checked")).toHaveText("success");
  await tone.selectOption({ label: "warning" });
  await expect(page.locator("[data-playground-preview] .sheen-badge")).toHaveAttribute("data-tone", "warning");
  const code = page.getByLabel("Generated example code");
  await expect(code).toContainText('tone="warning"');
  await expect(code).not.toContainText('tone="success"');
});

test("keyboard search opens a component guide from getting started", async ({ page }) => {
  await page.goto("/start");
  await expect(page.locator('[data-sheen-portal="root"]')).toHaveAttribute("data-sheen-ready", "true");
  await page.keyboard.press("Control+k");
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await page.keyboard.type("data table");
  await dialog.getByText("DataTable", { exact: true }).click();
  await expect(dialog).toBeHidden();
  await expect(page).toHaveTitle(/DataTable/u);
});

test("wide examples use the available space and include their setup", async ({ page }) => {
  await page.goto("/components/DataTable");
  const preview = page.locator("[data-playground-preview]");
  const table = preview.locator(".sheen-data-table");
  await expect(table).toBeVisible();
  expect(await table.evaluate(element => element.clientWidth)).toBeGreaterThan(500);
  await expect(page.getByLabel("Generated example code")).toContainText("const rows");
  await page.setViewportSize({ width: 390, height: 844 });
  await expect.poll(() => page.locator(".loupe-component-doc").evaluate(element => element.scrollWidth - element.clientWidth)).toBe(0);
});

test("component documentation hydrates the generated server preview in place", async ({ page }) => {
  let release: () => void = () => {};
  const barrier = new Promise<void>(resolve => { release = resolve; });
  const errors: string[] = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.route("**/*", async route => {
    if (route.request().resourceType() === "script") await barrier;
    await route.continue();
  });
  try {
    await page.goto("/components/Button", { waitUntil: "commit" });
    const preview = page.locator("[data-playground-preview]");
    const button = preview.getByRole("button", { name: "Cancel", exact: true });
    await expect(button).toBeVisible();
    await button.evaluate(element => element.setAttribute("data-server", "retained"));
    release();
    await expect(page.locator('[data-sheen-portal="root"]')).toHaveAttribute("data-sheen-ready", "true");
    await expect(button).toHaveAttribute("data-server", "retained");
    expect(errors).toEqual([]);
  } finally {
    release();
  }
});

test("literal Icon documentation is transformed and remains live", async ({ page }) => {
  await page.goto("/components/Icon");
  await expect(page.locator('[data-sheen-portal="root"]')).toHaveAttribute("data-sheen-ready", "true");
  const preview = page.locator("[data-playground-preview] .sheen-icon");
  await expect(preview).toHaveCount(1);
  await expect(preview).toHaveCSS("inline-size", "16px");
  await page.getByRole("combobox", { name: "size", exact: true }).selectOption("lg");
  await expect(preview).toHaveCSS("inline-size", "20px");
  await expect(page.getByLabel("Generated example code")).toContainText('size="lg"');
});
