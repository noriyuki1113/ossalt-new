import { expect, test } from "./fixtures";

test("年表の「掲載中のN製品」が、フッターの掲載数と同じ", async ({ page }) => {
  await page.goto("/timeline/");
  const inText = (await page.locator("main").innerText()).match(/掲載中の(\d+)製品/)?.[1];
  const inFooter = (await page.locator("footer").innerText()).match(/(\d+)\s*件/)?.[1];
  expect(inText).toBeTruthy();
  expect(inText).toBe(inFooter);
});

test("プライバシーポリシーの相談フォームの説明が、実際に受け付けているかと合っている", async ({ page }) => {
  await page.goto("/consult/");
  // 送信先とスパム対策の両方を設定したビルドでは、フォームが出る
  await expect(page.locator("main .panel__body").first()).not.toBeEmpty();
  const closed = (await page.locator("main").innerText()).includes("フォームは受け付けていません");
  await page.goto("/privacy/");
  const main = page.locator("main");
  if (closed) {
    await expect(page.locator("#forms + p")).toContainText("受け付けていません");
    await expect(main).not.toContainText("Turnstile");
  } else {
    await expect(main).toContainText("Turnstile");
  }
});
