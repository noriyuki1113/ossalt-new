import { test, expect, horizontalOverflow, readJsonLd } from "./fixtures";

test.describe("トップページとナビゲーション", () => {
  test("トップページが表示される", async ({ page, problems }) => {
    const res = await page.goto("/");
    expect(res?.status()).toBe(200);
    await expect(page).toHaveTitle(/ossalt\.jp/);
    await expect(page.locator("h1.hero__title")).toBeVisible();
    // 何のサイトかが、見出しの言葉だけで分かる
    await expect(page.locator("h1.hero__title")).toContainText("オープンソース（OSS）を比較");
    await expect(page.getByRole("navigation", { name: "メインナビゲーション" })).toBeVisible();
    expect(problems).toEqual([]);
  });

  test("メインナビゲーションの各リンクが開ける", async ({ page, request }) => {
    await page.goto("/");
    const hrefs = await page.locator('nav[aria-label="メインナビゲーション"] a').evaluateAll((as) =>
      as.map((a) => (a as HTMLAnchorElement).getAttribute("href") || ""),
    );
    expect(hrefs.length).toBeGreaterThan(2);
    for (const href of hrefs) {
      const res = await request.get(href);
      expect(res.status(), `${href} が開けない`).toBe(200);
    }
  });

  test("トップ・一覧ページの内部リンクに切れがない", async ({ page, request }) => {
    const checked = new Set<string>();
    const broken: string[] = [];
    for (const start of ["/", "/tools/", "/blog/", "/guide/"]) {
      await page.goto(start);
      const hrefs = await page.locator("a[href]").evaluateAll((as) =>
        as.map((a) => (a as HTMLAnchorElement).getAttribute("href") || ""),
      );
      for (const href of hrefs) {
        if (!href.startsWith("/") || href.startsWith("//")) continue;
        const clean = href.split("#")[0];
        if (!clean || checked.has(clean)) continue;
        checked.add(clean);
        const res = await request.get(clean);
        if (res.status() !== 200) broken.push(`${start} → ${href} (${res.status()})`);
        if (checked.size >= 150) break;
      }
    }
    expect(checked.size).toBeGreaterThan(10);
    expect(broken).toEqual([]);
  });

  test("存在しないURLは404ページになる", async ({ page }) => {
    const res = await page.goto("/this-page-does-not-exist/");
    expect(res?.status()).toBe(404);
  });
});

test.describe("表示崩れ（横スクロール）", () => {
  for (const path of ["/", "/tools/", "/tools/immich/", "/diagnosis/", "/cost-lab/", "/blog/"]) {
    test(`${path} が横にはみ出さない`, async ({ page, problems }, info) => {
      await page.goto(path);
      await page.waitForLoadState("networkidle");
      expect(await horizontalOverflow(page), `${info.project.name} で横スクロールが出る`).toBeLessThanOrEqual(1);
      expect(problems).toEqual([]);
    });
  }
});

test.describe("ブログ記事の構造化データ", () => {
  test("記事に BlogPosting があり、公開日・更新日・著者を持つ", async ({ page }) => {
    await page.goto("/blog/docker-checklist/");
    const post = (await readJsonLd(page)).find((j) => j["@type"] === "BlogPosting");
    expect(post).toBeTruthy();
    expect(post?.["@context"]).toBe("https://schema.org");
    expect(post?.headline).toBeTruthy();
    expect(String(post?.datePublished)).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(String(post?.dateModified)).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect((post?.author as Record<string, unknown>)?.["@type"]).toBe("Organization");
    expect(post?.mainEntityOfPage).toBe("https://ossalt.jp/blog/docker-checklist/");
  });
});
