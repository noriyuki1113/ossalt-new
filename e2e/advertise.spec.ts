import { test, expect } from "./fixtures";

test.describe("スポンサーの募集の導線", () => {
  test("代替ページの案内から、広告の案内ページへ行ける", async ({ page }) => {
    await page.goto("/alternatives/slack/");
    const invite = page.locator(".sponsor-invite");
    await expect(invite).toHaveCount(1);
    await invite.getByRole("link").click();
    await expect(page).toHaveURL(/\/advertise\/$/);
  });

  test("代替ページの枠は、全候補の比較表の直後にある（次の見出しより前で、表の中ではない）", async ({ page }) => {
    for (const slug of ["slack", "zapier"]) {
      await page.goto(`/alternatives/${slug}/`);
      const slot = page.locator(".sponsor-invite, .sponsor-slot");
      await expect(slot).toHaveCount(1);
      const place = await slot.evaluate((el) => {
        const sec = document.querySelector("#all-candidates")!;
        const between = [...document.querySelectorAll("h2, h3")].filter(
          (h) => !sec.contains(h) &&
            sec.compareDocumentPosition(h) & Node.DOCUMENT_POSITION_FOLLOWING && el.compareDocumentPosition(h) & Node.DOCUMENT_POSITION_PRECEDING,
        );
        return { inside: sec.contains(el), after: !!(sec.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING), between: between.length };
      });
      expect(place).toEqual({ inside: false, after: true, between: 0 });
    }
  });

  test("カテゴリとブログには、募集の案内を出さない", async ({ page }) => {
    for (const path of ["/categories/", "/blog/"]) {
      await page.goto(path);
      const href = await page.locator(`main a[href^="${path}"]:not([href="${path}"])`).first().getAttribute("href");
      await page.goto(href!);
      await expect(page.locator("h1")).toHaveCount(1);
      await expect(page.locator(".sponsor-invite")).toHaveCount(0);
    }
  });

  test("問い合わせのボタンは、件名と記入欄が入ったメールを開く", async ({ page }) => {
    await page.goto("/advertise/");
    const buttons = page.getByRole("link", { name: "掲載について問い合わせる" });
    await expect(buttons).toHaveCount(2);
    for (const b of await buttons.all()) {
      const url = new URL((await b.getAttribute("href"))!);
      expect(url.protocol).toBe("mailto:");
      expect(url.searchParams.get("subject")).toBe("スポンサー掲載について");
      expect(url.searchParams.get("body")).toContain("会社名");
    }
  });

  test("掲載イメージは見本と明示し、リンクを含まない。引用数には期間と説明が付く", async ({ page }) => {
    await page.goto("/advertise/");
    const sample = page.locator(".ad-sample");
    await expect(sample).toContainText("実際の広告ではありません");
    await expect(sample.locator("a")).toHaveCount(0);
    await expect(page.locator("main")).toContainText("訪問数やクリック数、スポンサー枠の表示回数ではありません");
    // 横にはみ出さない
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
  });
});
