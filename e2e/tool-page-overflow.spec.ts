import { test, expect, horizontalOverflow } from "./fixtures";

// 長い製品名・説明文の中の長いURL・長いコードは、折り返す（スマホでページ全体をはみ出させない）
test.describe("ツールページの長い文字の折り返し", () => {
  for (const path of ["/tools/easy-appointments/", "/tools/mediawiki/", "/tools/pocketbase/"]) {
    for (const width of [390, 360]) {
      test(`${path} は、幅${width}pxでもページが横にはみ出さない`, async ({ page }) => {
        await page.setViewportSize({ width, height: 800 });
        await page.goto(path);
        await expect(page.locator("h1")).toBeVisible();
        expect(await horizontalOverflow(page)).toBeLessThanOrEqual(1);
      });
    }
  }
});
