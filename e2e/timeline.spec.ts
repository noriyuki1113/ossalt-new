import { expect, test } from "./fixtures";

test.describe("ライセンス変更・開発終了の年表（/timeline/）", () => {
  test("種類で絞り込める。横にはみ出さない", async ({ page }) => {
    await page.goto("/timeline/");
    const items = page.locator("li[data-kind]");
    const all = await items.count();
    expect(all).toBeGreaterThan(40);

    await page.getByRole("radio", { name: "終了・縮小" }).check();
    const ended = page.locator('li[data-kind="end"]');
    await expect(ended.first()).toBeVisible();
    await expect(page.locator('li[data-kind="license"]').first()).toBeHidden();
    expect(await page.locator("li[data-kind]:visible").count()).toBe(await ended.count());

    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
  });

  test("製品ページから年表へ移れる。出来事のない製品には出さない", async ({ page }) => {
    await page.goto("/tools/nocodb/");
    await page.locator("#history").getByRole("link", { name: "ライセンス変更・開発終了の年表" }).click();
    await expect(page).toHaveURL(/\/timeline\/#y2026$/);
    await page.goto("/tools/nextcloud/");
    await expect(page.locator("#history")).toHaveCount(0);
  });
});
