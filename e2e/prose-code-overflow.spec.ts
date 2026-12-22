import { test, expect, horizontalOverflow } from "./fixtures";

// 解説の中の長いコマンドは、枠の中だけを横スクロールさせる（ページ全体をはみ出させない）
test.describe("解説のコマンドの表示", () => {
  for (const path of ["/tools/stirling-pdf/", "/tools/excalidraw/"]) {
    test(`${path} は、長いコマンドがあってもページが横にはみ出さない`, async ({ page }) => {
      await page.goto(path);
      await expect(page.locator("#about pre").first()).toBeVisible();
      expect(await horizontalOverflow(page)).toBeLessThanOrEqual(1);
    });
  }
});
