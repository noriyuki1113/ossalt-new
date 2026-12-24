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
    await page.locator("#history").getByRole("link", { name: "ライセンスと開発状況の年表" }).click();
    await expect(page).toHaveURL(/\/timeline\/#y2026$/);
    await page.goto("/tools/nextcloud/");
    await expect(page.locator("#history")).toHaveCount(0);
  });
});

test("トップの「最近の変化」に3件が出て、年表のその出来事へ移れる", async ({ page }) => {
  await page.goto("/");
  const items = page.getByRole("region", { name: "最近の変化" }).getByRole("listitem");
  await expect(items).toHaveCount(3);
  const name = await items.first().locator("strong").innerText();
  await items.first().getByRole("link").click();
  await expect(page).toHaveURL(/\/timeline\/#/);
  const target = page.locator(`[id="${new URL(page.url()).hash.slice(1)}"]`);
  await expect(target).toBeInViewport();
  await expect(target.getByRole("heading")).toContainText(name);
});
