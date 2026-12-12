import { test, expect, horizontalOverflow, readJsonLd } from "./fixtures";

const license = "PolyForm Shield License 1.0.0";
const source = "https://github.com/bugsink/bugsink/blob/1ea365e146f5ade1aa84171533056328a7547e75/LICENSE";

test("Bugsink is source-available across product, comparison and lists", async ({page, problems}) => {
  await page.goto("/tools/bugsink/");
  await expect(page.locator(".license-verdict--source-available")).toContainText(license);
  await expect(page.locator(".license-verdict__reason")).toContainText(/競合製品・サービス.*BSD-3-Clause.*sentry\//);
  await expect(page.getByRole("link", {name:"公式ライセンス本文"})).toHaveAttribute("href", source);
  await expect(page.locator("#faq")).toContainText("競合製品・サービス");
  await expect(page).toHaveTitle(/Bugsink.*ソース公開型/);
  const schema = await readJsonLd(page);
  expect(schema.find((x) => x["@type"] === "SoftwareApplication")?.license).toBe(source);
  expect(await horizontalOverflow(page)).toBe(0);

  for (const route of ["/alternatives/sentry/", "/compare/bugsink-vs-sentry/", "/categories/observability/", "/licenses/source-available/"]) {
    await page.goto(route);
    await expect(page.locator("main")).toContainText(license);
    await expect(page.locator("main")).not.toContainText("BugsinkはBSD-3-Clause");
    expect(await horizontalOverflow(page)).toBe(0);
  }
  await page.goto("/licenses/permissive/");
  await expect(page.getByRole("link", {name:"Bugsink", exact:true})).toHaveCount(0);
  expect(problems).toEqual([]);
});

test("Bugsink API and For You do not reclassify as OSI or permissive", async ({page,request}) => {
  const api = await (await request.get("/api/v1/tools/bugsink.json")).json();
  expect(api).toMatchObject({license, license_class:"source-available", license_osi_approved:false, license_evidence:{source_url:source}});
  expect(api.license_note).toMatch(/競合製品・サービス.*BSD-3-Clause.*sentry\//);
  const catalog = await (await request.get("/for-you/catalog.json")).json();
  expect(catalog.tools.find((t: {id:string})=>t.id==="bugsink")).toMatchObject({license,licenseClass:"source-available",licenseGroup:"source-available"});
  await page.goto("/for-you/?saas=sentry&license=osi");
  await expect(page.locator(".fy-summary")).toBeVisible();
  await expect(page.locator(".fy-card__name").filter({hasText:"Bugsink"})).toHaveCount(0);
  await page.getByText(/条件に合わず除外した候補/).click();
  await expect(page.locator(".fy-excluded")).toContainText(license);
});
