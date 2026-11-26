import { test, expect } from "@playwright/test";
test("Inventory purchases reach stock and trial balance through the UI", async ({
  page,
}) => {
  await page.goto("/workspace?demo=1");
  await expect(
    page.getByRole("heading", { name: "Financial overview" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Inventory", exact: true }).click();
  await page.getByRole("button", { name: "New item" }).click();
  await page.getByLabel("SKU", { exact: true }).fill("COIL");
  await page.getByLabel("Item name").fill("Steel coil");
  await page.getByLabel("Unit", { exact: true }).fill("kg");
  await page.getByRole("button", { name: "Create item" }).click();
  await expect(page.getByRole("cell", { name: "Steel coil" })).toBeVisible();
  await page.getByRole("button", { name: "Purchases", exact: true }).click();
  await page.getByRole("button", { name: "New purchase" }).click();
  await page
    .getByRole("combobox", { name: "Supplier", exact: true })
    .fill("Metal House");
  await page.getByLabel("Supplier invoice number").fill("M-1");
  await page.getByLabel("Stock item").selectOption("COIL");
  await page.getByLabel("Description", { exact: true }).fill("Steel coil");
  await page.getByLabel("Quantity", { exact: true }).fill("5");
  await page.getByLabel("Unit price").fill("100");
  await page.getByRole("button", { name: "Post document" }).click();
  await expect(
    page.getByRole("dialog").getByText("Metal House", { exact: true }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Close dialog" }).click();
  await page.getByRole("button", { name: "Inventory", exact: true }).click();
  await expect(
    page.getByRole("row").filter({ hasText: "Steel coil" }).first(),
  ).toContainText("₹500");
  await page.getByRole("button", { name: "Reports", exact: true }).click();
  await expect(
    page.getByRole("row").filter({ hasText: "Materials inventory" }),
  ).toContainText("₹500");
});
