import { readFile } from "node:fs/promises";
import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

for (const name of ["llms.txt", "llms-full.txt"]) {
  test(`serves /${name} as current plain-text agent guidance`, async ({ request }) => {
    const response = await request.get(`/${name}`);
    expect(response.status()).toBe(200);
    expect(response.headers()["content-type"]).toMatch(/^text\/plain(?:;|$)/u);
    expect(await response.body()).toEqual(await readFile(new URL(`../../${name}`, import.meta.url)));
  });
}

test("serves and hydrates the prerendered public landing page", async ({ page }) => {
  const errors: string[] = [];
  page.on("console", message => {
    if (message.type() === "error") errors.push(message.text());
  });
  page.on("pageerror", error => errors.push(error.message));

  const response = await page.goto("/");
  expect(response?.status()).toBe(200);
  await expect(page.getByRole("heading", { name: "Dense data. Clear decisions." })).toBeVisible();
  await expect(page.getByRole("link", { name: "sheen, gemologic ui", exact: true })).toHaveAttribute("href", "/");
  const root = page.locator(".loupe-home");
  const rootIdentity = await root.evaluate(element => {
    element.setAttribute("data-pages-root", "retained");
    return element.getAttribute("data-pages-root");
  });
  expect(rootIdentity).toBe("retained");

  await page.getByRole("button", { name: "Theme", exact: true }).click();
  await page.getByRole("combobox", { name: "Accent" }).selectOption("violet");
  await expect(page.locator("html")).toHaveAttribute("data-sheen-accent", "violet");
  await expect(root).toHaveAttribute("data-pages-root", "retained");
  await expect(page.getByRole("link", { name: "GitHub" })).toHaveAttribute("href", "https://github.com/gemologic/sheen");

  const accessibility = await new AxeBuilder({ page }).analyze();
  expect(accessibility.violations).toEqual([]);
  expect(errors).toEqual([]);
});

test("serves a static component route with the workbench header", async ({ page }) => {
  await page.goto("/components/Button");
  await expect(page.getByRole("heading", { level: 1, name: "Button" })).toBeVisible();
  await expect(page.locator(".loupe-workbench-header")).toBeVisible();
});

test("serves the static composer route with the workbench header", async ({ page }) => {
  await page.goto("/composer/");
  await page.getByRole("button", { name: "Theme", exact: true }).click();
  await page.getByRole("combobox", { name: "Accent", exact: true }).first().selectOption("violet");
  await expect(page.locator("html")).toHaveAttribute("data-sheen-accent", "violet");
  await expect(page.getByRole("heading", { level: 1, name: "Application Composer" })).toBeVisible();
  await expect(page.getByTitle("Editable AdminApp preview")).toBeVisible();
  await expect(page.locator(".loupe-workbench-header")).toBeVisible();
});

test("serves the static laboratory route with the workbench header", async ({ page }) => {
  await page.goto("/lab/");
  await expect(page.getByRole("heading", { level: 1, name: "Cross-system laboratory" })).toBeVisible();
  await expect(page.getByTitle("Full layout preview")).toBeVisible();
  await expect(page.locator(".loupe-workbench-header")).toBeVisible();
});

test("supports direct links to both sign-in layouts and policy creation", async ({ page }) => {
  for (const route of ["/auth/brand-split/", "/auth/focused/", "/admin/policies/"]) {
    const response = await page.goto(route);
    expect(response?.status()).toBe(200);
    await expect(page.locator(route.includes("/auth/") ? ".sheen-auth-layout" : "#create-policy")).toBeVisible();
  }
});

test("the status bar review link keeps its filter after a static reload", async ({ page }) => {
  await page.goto("/admin/settings");
  await page.getByRole("link", { name: "Review flagged accounts" }).click();
  const result = page.locator(".sheen-data-table-result-count");
  await expect(result).toHaveText("32 results");
  await page.reload();
  await expect(result).toHaveText("32 results");
  await page.getByRole("link", { name: "Needs review · Clear" }).click();
  await expect(result).toHaveText("240 results");
});

test("serves the static AdminApp without workbench chrome", async ({ page }) => {
  await page.goto("/admin");
  await expect(page.locator(".loupe-workbench-header")).toHaveCount(0);
  await page.getByRole("link", { name: /^Accounts/u }).click();
  await expect(page).toHaveURL(/\/admin\/accounts$/u);
  await expect(page.getByRole("heading", { level: 1, name: "Accounts" })).toBeVisible();
});
