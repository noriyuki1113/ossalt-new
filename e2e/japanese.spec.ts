import { expect, test } from "./fixtures";

test.describe("日本語対応のページ（/japanese/）", () => {
  test("人気のOSSの翻訳率が見え、開くと全件が率の高い順に並ぶ。横にはみ出さない", async ({ page }) => {
    await page.goto("/japanese/");
    await expect(page.getByRole("heading", { name: "日本語の実力：画面の翻訳率" })).toBeVisible();
    const section = page.locator("#coverage");
    await expect(section.locator("table").first().locator("tbody tr")).toHaveCount(20);

    await section.locator("summary").click();
    const all = section.locator("details tbody tr");
    await expect(all.first()).toBeVisible();
    const rates = (await all.locator("b").allTextContents()).map((s) => parseInt(s, 10));
    expect(rates.length).toBeGreaterThan(100);
    expect(rates).toEqual([...rates].sort((a, b) => b - a));

    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
  });

  test("実際に動かした結果が、版つきで10件見える。横にはみ出さない", async ({ page }) => {
    await page.goto("/japanese/");
    const section = page.locator("#hands-on");
    await expect(section.getByRole("heading", { name: "日本語の実力：実際に動かした結果" })).toBeVisible();
    await expect(section.locator("li:has(h3)")).toHaveCount(10);
    await expect(section.locator("li:has(h3)").filter({ hasText: "n8n" })).toContainText("Safariの順番");
    await section.locator("summary").click();
    await expect(section.getByText("本物のSafari")).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
  });

  test("ツールの詳細ページから、翻訳率の一覧へ行ける", async ({ page }) => {
    await page.goto("/tools/immich/");
    const link = page.locator(".keyfacts").getByRole("link", { name: /翻訳率 \d+%/ });
    await expect(link).toHaveAttribute("href", "/japanese/");
  });
});
