import { test, expect, horizontalOverflow } from "./fixtures";

test.describe("トップページ：目的のOSSへ早くたどり着く", () => {
  test("SaaS名を入れると候補が出て、選ぶとその代替ページへ移動する", async ({ page, problems }) => {
    await page.goto("/");
    const box = page.getByRole("combobox", { name: /SaaSの名前/ });
    await expect(box).toBeVisible();
    // 画面の最初（ファーストビュー）に検索ボックスがある
    const y = await box.evaluate((el) => el.getBoundingClientRect().top);
    const h = await page.evaluate(() => window.innerHeight);
    expect(y).toBeLessThan(h);

    await box.fill("notion");
    const options = page.getByRole("option");
    await expect(options.first()).toContainText("Notion");
    await box.press("ArrowDown");
    await box.press("Enter");
    await expect(page).toHaveURL(/\/alternatives\/notion\/$/);
    expect(problems).toEqual([]);
  });

  test("カタカナ・日本語名でも候補が出る。候補に無い言葉はツール一覧の検索へ送る", async ({ page }) => {
    await page.goto("/");
    const box = page.getByRole("combobox", { name: /SaaSの名前/ });
    await box.fill("スラック");
    // 日本語名の別名があれば候補に出る。無ければ、ツール一覧の検索に送る選択肢だけが出る
    await expect(page.getByRole("option").last()).toContainText("ツール名・説明から探す");

    await box.fill("immich");
    await box.press("Enter");
    await expect(page).toHaveURL(/\/tools\/\?q=immich$/);
    // 一覧は ?q= を読んで絞り込む
    await expect(page.getByRole("searchbox")).toHaveValue("immich");
    await expect(page.locator("article.row, article.browse-card").first()).toContainText("Immich");
  });

  test("人気のSaaSのリンクから代替ページへ行ける", async ({ page }) => {
    await page.goto("/");
    const first = page.locator(".saas-popular a[href^='/alternatives/']").first();
    const href = await first.getAttribute("href");
    await first.click();
    await expect(page).toHaveURL(new RegExp(`${href}$`));
  });

  test("OSS診断とCost Labへの導線がある", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("link", { name: /OSS診断をはじめる/ })).toHaveAttribute("href", "/diagnosis/");
    await expect(page.getByRole("link", { name: /Cost Labで試算する/ })).toHaveAttribute("href", "/cost-lab/");
  });

  test("3種類のランキングを切り替えられ、詳細ページへ進める", async ({ page, problems }) => {
    await page.goto("/");
    const tabs = page.locator('[aria-label="ランキングの種類"]').first().getByRole("tab");
    await expect(tabs).toHaveCount(3);
    await expect(page.locator("#home-panel-popular")).toBeVisible();
    await page.getByRole("tab", { name: "急成長" }).first().click();
    await expect(page.locator("#home-panel-growth")).toBeVisible();
    await expect(page.locator("#home-panel-popular")).toBeHidden();
    await page.getByRole("tab", { name: "おすすめ" }).first().click();
    await expect(page.locator("#home-panel-recommended")).toContainText("順位を付けていません");
    await page.getByRole("link", { name: /ランキングをすべて見る/ }).click();
    await expect(page).toHaveURL(/\/rankings\/#recommended$/);
    await expect(page.locator("#panel-recommended")).toBeVisible();
    expect(problems).toEqual([]);
  });

  test("スマートフォンの幅でも横にはみ出さない", async ({ page }) => {
    await page.goto("/");
    expect(await horizontalOverflow(page)).toBeLessThanOrEqual(1);
  });

  test("用途のカテゴリ一覧と、伸びているOSSのカードが検索のすぐ下にある", async ({ page }) => {
    await page.goto("/");
    const tiles = page.locator(".cat-tile");
    expect(await tiles.count()).toBeGreaterThan(10);
    await tiles.first().click();
    await expect(page).toHaveURL(/\/categories\/[^/]+\/$/);
    await page.goBack();
    const cards = page.locator("#home-trend-h ~ .browse-grid article.browse-card, section[aria-labelledby=home-trend-h] article.browse-card");
    await expect(cards).toHaveCount(6);
    await cards.first().locator("a.row__link").click();
    await expect(page).toHaveURL(/\/tools\/[^/]+\/$/);
  });

  test("用途のカテゴリは、スマホでは件数の多い8分類だけを先に出し、「すべて見る」で全部開く", async ({ page, problems }) => {
    await page.goto("/");
    const tiles = page.locator(".cat-tile");
    const total = await tiles.count();
    const visible = page.locator(".cat-tile:visible");
    const counts = (await page.locator(".cat-tile__n").allTextContents()).map((s) => parseInt(s, 10));
    expect(counts).toEqual([...counts].sort((a, b) => b - a));
    const more = page.getByRole("button", { name: `すべて見る（全${total}分類）` });
    if (page.viewportSize()!.width > 600) {
      await expect(visible).toHaveCount(total);
      await expect(more).toBeHidden();
      return;
    }
    await expect(visible).toHaveCount(8);
    await more.click();
    await expect(visible).toHaveCount(total);
    await expect(tiles.nth(8)).toBeFocused();
    expect(await horizontalOverflow(page)).toBeLessThanOrEqual(1);
    await page.getByRole("button", { name: "たたむ" }).click();
    await expect(visible).toHaveCount(8);
    expect(problems).toEqual([]);
  });

  test("計測（PostHog）が未設定のビルドでは、同意バナーも「計測の設定」も出ず、PostHogへの通信もない", async ({ page }) => {
    const sent: string[] = [];
    page.on("request", (r) => { if (/posthog/i.test(r.url())) sent.push(r.url()); });
    await page.goto("/tools/immich/");
    await page.waitForTimeout(800);
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await expect(page.getByRole("button", { name: "計測の設定" })).toHaveCount(0);
    expect(sent).toEqual([]);
    expect(await page.evaluate(() => Object.keys(localStorage).filter((k) => /ph_|ossalt_analytics/.test(k)))).toEqual([]);
  });
});

test.describe("トップページ：その場で答えを出す", () => {
  test("SaaS名を入れると、答えの一覧と棚の朱色の本がそのSaaSの代替に変わる", async ({ page, problems }) => {
    await page.goto("/");
    const answer = page.locator(".answer");
    await expect(answer.getByRole("heading")).toHaveText("Notionの代わりになるOSS");
    await expect(page.locator(".book--pick").first()).toBeAttached();

    await page.getByRole("combobox", { name: /SaaSの名前/ }).fill("スラック");
    await expect(page.getByRole("option").first()).toContainText("Slack");
    await expect(answer.getByRole("heading")).toHaveText("Slackの代わりになるOSS");
    // 棚で引き出す本の数は、代替ページの件数と同じ
    const all = answer.getByRole("link", { name: /Slackの代替\d+件を比べる/ });
    const n = Number((await all.textContent())!.match(/代替(\d+)件/)![1]);
    await expect(page.locator(".book--pick")).toHaveCount(n);
    await expect(all).toHaveAttribute("href", "/alternatives/slack/");
    expect(problems).toEqual([]);
  });

  test("ほかのページのヘッダー検索から、ツール一覧の検索結果へ移動する", async ({ page, problems }) => {
    await page.goto("/guide/");
    const box = page.getByRole("textbox", { name: "OSS・SaaSの名前" });
    await box.fill("immich");
    await box.press("Enter");
    await expect(page).toHaveURL(/\/tools\/\?q=immich$/);
    await expect(page.locator("article.browse-card").first()).toContainText("Immich");
    expect(problems).toEqual([]);
  });
});
