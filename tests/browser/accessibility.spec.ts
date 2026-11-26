import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
test("Public cover, setup, dashboard, invoice form and mobile navigation meet automated accessibility checks", async ({
  page,
}) => {
  async function check() {
    const { violations } = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .analyze();
    expect(
      violations.map((v) => ({
        id: v.id,
        targets: v.nodes.map((n) => n.target),
      })),
    ).toEqual([]);
  }
  for (const url of ["/", "/workspace", "/connected", "/guide"]) {
    await page.goto(url);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await check();
  }
  await page.goto("/workspace?demo=1");
  await expect(
    page.getByRole("heading", { name: "Financial overview" }),
  ).toBeVisible();
  await check();
  await page.getByRole("button", { name: "New invoice" }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await check();
  await page.keyboard.press("Escape");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.getByRole("button", { name: "Use dark theme" }).click();
  await check();
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole("button", { name: "Toggle navigation" }).click();
  await check();
});
