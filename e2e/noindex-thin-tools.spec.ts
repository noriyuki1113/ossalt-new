import { test, expect } from "./fixtures";

// 検索の登録対象から外す（noindex）ツールページの検査。ページとリンクは残す。
// 全製品に解説が付いたので、見本は開発が終わった製品（github_archived）のページを使う。
// 「リストに載っていて解説がない」場合の判定は src/lib/search-index.test.ts で検査する。
test.describe("ツールページの noindex", () => {
  test("開発が終わった製品のページは noindex, follow で、ページは開け、canonical は自分自身", async ({ page }) => {
    const res = await page.goto("/tools/luckysheet/");
    expect(res?.status()).toBe(200);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex,\s*follow/);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", "https://ossalt.jp/tools/luckysheet/");
    await expect(page.locator("h1")).toContainText("Luckysheet");
  });

  test("解説のあるページは index（以前は外していた GIMP も、解説が付いたので戻る）", async ({ page }) => {
    for (const path of ["/tools/gitea/", "/tools/mediawiki/", "/tools/gimp/"]) {
      await page.goto(path);
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /^index,\s*follow/);
    }
  });

  test("サイトマップには対象のページを載せず、内部リンクは残す", async ({ page, request }) => {
    const xml = await (await request.get("/sitemap.xml")).text();
    expect(xml).not.toContain("/tools/luckysheet/</loc>");
    for (const id of ["gitea", "mediawiki", "gimp"]) expect(xml).toContain(`/tools/${id}/</loc>`);
    await page.goto("/changes/");
    expect(await page.locator('a[href="/tools/luckysheet/"]').count()).toBeGreaterThan(0);
  });
});
