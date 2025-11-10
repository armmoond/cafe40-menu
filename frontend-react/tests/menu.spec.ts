import { test, expect } from "@playwright/test";

const menuFixture = [
  {
    id: 1,
    name: "Espresso",
    description: "Classic strong coffee shot",
    category: "Coffee",
    base_price: "4.50",
    current_price: "4.50",
    dynamic_price_enabled: false,
    dietary_tags: [{ id: 1, name: "Caffeine" }],
    image: null,
    seasonal_start: null,
    seasonal_end: null,
    dynamic_price: null,
    is_available: true,
  },
  {
    id: 2,
    name: "Pumpkin Latte",
    description: "Seasonal spice latte",
    category: "Signatures",
    base_price: "5.90",
    current_price: "5.90",
    dynamic_price_enabled: true,
    dynamic_price: "6.50",
    seasonal_start: "2025-11-01",
    seasonal_end: "2025-12-31",
    image: null,
    dietary_tags: [{ id: 2, name: "Vegetarian" }],
    is_available: true,
  },
];

const pngStub = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVQImWNgYGD4DwABBgEAbejw4QAAAABJRU5ErkJggg==",
  "base64"
);

test.beforeEach(async ({ page }) => {
  await page.route("**/menu-items/", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify(menuFixture),
    });
  });

  await page.route("**/qr/menu/**", async (route) => {
    await route.fulfill({
      status: 200,
      headers: { "Content-Type": "image/png" },
      body: pngStub,
    });
  });
});

test("renders menu content and generates QR code", async ({ page }) => {
  await page.goto("/");

  await expect(page.getByRole("heading", { name: "Menu" })).toBeVisible();

  await expect(page.getByRole("heading", { name: "Menu", exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Seasonal Highlights", exact: true })).toBeVisible();

  await expect(page.locator("#menu article")).toHaveCount(2);
  await expect(page.locator("#menu article").nth(0)).toContainText("Espresso");
  await expect(page.locator("#menu article").nth(1)).toContainText("Pumpkin Latte");

  await page.getByLabel("Menu URL").fill("https://example.com/menu");
  await page.getByRole("button", { name: "Generate QR" }).click();
  await expect(page.locator('img[alt="QR menu"]')).toBeVisible();
});

test("filters menu items by category and dietary tag", async ({ page }) => {
  await page.goto("/");

  await page.getByLabel("Menu URL"); // ensure page ready

  const cards = page.locator("#menu article");

  await page.getByRole("combobox").first().selectOption({ label: "Coffee" });
  await expect(cards).toHaveCount(1);
  await expect(cards.first()).toContainText("Espresso");

  await page.getByRole("combobox").first().selectOption({ label: "Signatures" });
  await expect(cards).toHaveCount(1);
  await expect(cards.first()).toContainText("Pumpkin Latte");

  await page.getByRole("combobox").nth(1).selectOption({ label: "Vegetarian" });
  await expect(cards).toHaveCount(1);
  await expect(cards.first()).toContainText("Pumpkin Latte");
});
