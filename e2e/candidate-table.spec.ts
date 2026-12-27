import AxeBuilder from "@axe-core/playwright";
import { test, expect, horizontalOverflow } from "./fixtures";

const rows = "#all-candidates tbody tr";

test("最初のHTMLに、全候補と全項目が入っている（検索エンジンとJavaScriptなしの環境のため）", async ({ request }) => {
  const html = await (await request.get("/alternatives/slack/")).text();
  const table = html.slice(html.indexOf('id="all-candidates"'), html.indexOf("</table>", html.indexOf('id="all-candidates"')));
  const names = [...table.matchAll(/class="ctable__link"[^>]*>([^<]+)</g)].map((m) => m[1]);
  // 構造化データ（ItemList）と同じ順・同じツール
  const list = JSON.parse(html.match(/<script type="application\/ld\+json"[^>]*>(\{[^<]*"ItemList"[^<]*"numberOfItems"[^<]*)<\/script>/)![1]);
  expect(names).toEqual(list.itemListElement.map((i: { name: string }) => i.name));
  for (const label of ["日本語", "ライセンス", "メンテナンス", "Docker", "スター", "最終コミット", "セキュリティ"]) expect(table).toContain(label);
});

test("絞り込みと並べ替えで、件数と順番が変わり、元に戻せる", async ({ page, problems }) => {
  await page.goto("/alternatives/slack/");
  const sec = page.locator("#all-candidates");
  const total = await page.locator(rows).count();
  const before = await page.locator(`${rows} .ctable__link`).allTextContents();

  const chip = sec.getByRole("button", { name: /OSI承認のOSSだけ/ });
  const n = Number(await chip.locator(".chip__n").textContent());
  await chip.click();
  await expect(chip).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(rows)).toHaveCount(n);
  await expect(sec.getByRole("status")).toContainText(`${total}件中${n}件`);
  await chip.click();
  await expect(page.locator(rows)).toHaveCount(total);

  await sec.getByLabel("並べ替え").selectOption({ label: "メンテナンスの点数が高い順" });
  const scores = (await page.locator(`${rows} .mt-badge b`).allTextContents()).map(Number);
  expect(scores).toEqual([...scores].sort((a, b) => b - a));
  await sec.getByLabel("並べ替え").selectOption({ label: "健全度が高い順" });
  expect(await page.locator(`${rows} .ctable__link`).allTextContents()).toEqual(before);
  expect(problems).toEqual([]);
});

test("「ライセンスの注意を読む」は、ツールのページへ移動せずに開く", async ({ page }) => {
  await page.goto("/alternatives/slack/");
  const fold = page.locator(`${rows} .license-caveat--fold`).first();
  await fold.locator("summary").click();
  await expect(fold).toHaveAttribute("open", "");
  await expect(page).toHaveURL(/\/alternatives\/slack\/$/);
});

test("スマホ幅では、横に動かさずに主な項目を読め、残りはボタンで開ける", async ({ page }) => {
  for (const slug of ["slack", "shopify"]) {
    for (const width of [320, 390, 430]) {
      await page.setViewportSize({ width, height: 844 });
      await page.goto(`/alternatives/${slug}/`);
      expect(await horizontalOverflow(page)).toBe(0);
      const out = await page.locator(`${rows} td:visible, ${rows} .mt-badge, ${rows} .sc:visible`).evaluateAll((els) =>
        els.filter((e) => { const r = e.getBoundingClientRect(); const row = e.closest("tr")!.getBoundingClientRect(); return r.right > row.right + 1 || e.scrollWidth > e.clientWidth + 1; }).map((e) => e.textContent));
      expect(out).toEqual([]);
      const sub = page.locator(`${rows} .cand__sub`).first();
      await expect(sub).toBeHidden();
      await page.getByRole("button", { name: /更新日・順位・セキュリティも見る/ }).click();
      await expect(sub).toBeVisible();
    }
  }
});

test("比較表に、重大なアクセシビリティの問題がない", async ({ page }) => {
  await page.goto("/alternatives/slack/");
  const r = await new AxeBuilder({ page }).include("#all-candidates").analyze();
  expect(r.violations.filter((v) => v.impact === "serious" || v.impact === "critical").map((v) => v.id)).toEqual([]);
});

test("比較表の中の小さなリンクは、押せる範囲の高さが24px以上ある", async ({ page }) => {
  await page.goto("/alternatives/sentry/");
  const link = page.locator(`${rows} .ctable__license-link`).first();
  expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(24);
  await page.goto("/alternatives/slack/");
  const summary = page.locator(`${rows} .license-caveat--fold summary`).first();
  expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(24);
});
