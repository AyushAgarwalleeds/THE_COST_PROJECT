import { test, expect } from "@playwright/test";
import { mkdir } from "node:fs/promises";
const images = "docs/screenshots";
test("Create a company, resume an offline invoice draft, settle it, inspect reports, restore backup", async ({
  page,
  context,
  browser,
  baseURL,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/workspace");
  await page.getByRole("button", { name: /^Create company/ }).click();
  await page.getByLabel("Company name").fill("Bluebird Services");
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "Create company", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "Financial overview" }),
  ).toBeVisible();
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  if (!(await page.evaluate(() => !!navigator.serviceWorker.controller)))
    await page.reload();
  await expect
    .poll(() => page.evaluate(() => !!navigator.serviceWorker.controller))
    .toBe(true);
  await context.setOffline(true);
  await page.reload();
  await expect(
    page.getByRole("heading", { name: "Financial overview" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "New invoice" }).click();
  await page.getByLabel("Customer", { exact: true }).fill("Amber Co");
  await page.getByLabel("Description", { exact: true }).fill("Design service");
  await page.getByLabel("Unit price").fill("100000");
  await page.getByLabel("GST (%)", { exact: true }).fill("18");
  await page.getByRole("button", { name: "Close dialog" }).click();
  await page.getByRole("button", { name: "New invoice" }).click();
  await expect(page.getByLabel("Customer", { exact: true })).toHaveValue(
    "Amber Co",
  );
  await page.getByRole("button", { name: "Post document" }).click();
  await expect(
    page.getByRole("dialog").getByRole("heading", { name: "INV-00001" }),
  ).toBeVisible();
  await expect(page.getByRole("dialog")).toContainText("₹1,18,000");
  await page.getByRole("button", { name: "Record receipt" }).click();
  await page.getByLabel("Amount (₹)", { exact: true }).fill("50000");
  await page.getByLabel("Allocate to INV-00001").fill("50000");
  await page.getByRole("button", { name: "Post entry" }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await page
    .getByRole("navigation")
    .getByRole("button", { name: "Reports", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "Trial balance" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "1100 · Trade receivables" }).click();
  await expect(
    page.getByRole("heading", { name: "General ledger · 1100" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Settings", exact: true }).click();
  await page.getByLabel("Backup passphrase").fill("long enough for recovery");
  const saving = page.waitForEvent("download");
  await page.getByRole("button", { name: "Export backup" }).click();
  const file = await (await saving).path();
  expect(file).toBeTruthy();
  await context.setOffline(false);
  const fresh = await browser.newContext({ baseURL });
  try {
    const restore = await fresh.newPage();
    await restore.goto("/workspace");
    await restore.getByRole("button", { name: "Restore backup" }).click();
    await restore.getByLabel("Backup file").setInputFiles(file!);
    await restore
      .getByLabel("Passphrase", { exact: true })
      .fill("long enough for recovery");
    await restore.getByRole("button", { name: "Preview backup" }).click();
    await expect(restore.getByRole("dialog")).toContainText(
      "2 journal entries",
    );
    await restore.getByRole("button", { name: "Restore company" }).click();
    await expect(
      restore.getByRole("heading", { name: "Financial overview" }),
    ).toBeVisible();
    await expect(
      restore.getByRole("button", { name: /Receivables.*68,000/ }),
    ).toBeVisible();
  } finally {
    await fresh.close();
  }
  expect(errors).toEqual([]);
});
test("Real sample and responsive pages produce reference screenshots without page overflow", async ({
  page,
}) => {
  await mkdir(images, { recursive: true });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.clock.setFixedTime(new Date("2026-11-26T10:00:00Z"));
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await page.screenshot({ path: images + "/homepage.png" });
  await page.getByRole("link", { name: "Explore sample books" }).click();
  await expect(page.getByText("Sample company", { exact: true })).toBeVisible();
  for (const [label, width, height] of [
    ["wide", 1440, 980],
    ["laptop", 1280, 800],
    ["tablet", 820, 1080],
    ["mobile", 390, 844],
  ] as const) {
    await page.setViewportSize({ width, height });
    await expect(
      page.getByRole("heading", { name: "Financial overview" }),
    ).toBeVisible();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    await page.screenshot({ path: images + "/workspace-" + label + ".png" });
    if (
      process.platform === "win32" &&
      (label === "wide" || label === "mobile")
    ) {
      await expect(page).toHaveScreenshot("overview-" + label + ".png", {
        maxDiffPixelRatio: 0.01,
        animations: "disabled",
      });
    }
  }
  await page.getByRole("button", { name: "Use dark theme" }).click();
  await page.setViewportSize({ width: 1440, height: 980 });
  await page.screenshot({ path: images + "/workspace-dark.png" });
  await page.getByRole("button", { name: "Sales", exact: true }).click();
  await page.getByRole("button", { name: /INV-0/ }).first().click();
  await expect(page.getByRole("dialog")).toContainText("Place of supply");
  await page.screenshot({ path: images + "/invoice.png" });
});
