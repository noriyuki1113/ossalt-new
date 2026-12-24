import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { dateLabel, eventSummary, eventsForTool, fullDateLabel, groupByYear, isValidDate, latestEvents, type TimelineData, type TimelineEvent } from "./oss-timeline.ts";

const read = (p: string) => JSON.parse(readFileSync(new URL(`../../${p}`, import.meta.url), "utf8"));
const data = read("data-source/oss-timeline.json") as TimelineData;
const raw = read("public/data/tools.json");
const ids = new Set<string>((Array.isArray(raw) ? raw : raw.tools).map((t: { id: string }) => t.id));

test("年表：どの出来事も、掲載製品・日付・公式の出典・確認日を持つ", () => {
  for (const e of data.events) {
    const at = `${e.tool} ${e.date}`;
    assert.ok(ids.has(e.tool), `${at}: 掲載製品にない`);
    assert.ok(isValidDate(e.date, e.precision), `${at}: 日付と細かさが合わない`);
    assert.ok(e.date <= e.checked_at, `${at}: 確認日より後の日付`);
    assert.ok(e.sources.length > 0 && e.sources.every((s) => s.startsWith("https://")), `${at}: 出典がない`);
    assert.ok(isValidDate(e.checked_at, "day"), `${at}: 確認日がない`);
  }
  for (const u of data.undated) assert.ok(ids.has(u.tool), `${u.tool}: 掲載製品にない`);
});

test("年表：同じ出来事を二重に載せない", () => {
  const keys = data.events.map((e) => `${e.kind}/${e.name ?? e.tool}/${e.date}`);
  assert.equal(new Set(keys).size, keys.length);
});

test("dateLabel：確認できた細かさまでしか書かない", () => {
  assert.equal(dateLabel({ date: "2024", precision: "year" }), "月日は未確認");
  assert.equal(dateLabel({ date: "2023-09", precision: "month" }), "9月");
  assert.equal(dateLabel({ date: "2026-01-09", precision: "day" }), "1月9日");
});

test("groupByYear：新しい順で、月日の分からないものは年の最後", () => {
  const ev = (date: string) => ({ date }) as TimelineEvent;
  const g = groupByYear([ev("2024"), ev("2025-01-02"), ev("2024-03-01"), ev("2024-09")]);
  assert.deepEqual(g.map((x) => [x.year, x.events.map((e) => e.date)]), [
    ["2025", ["2025-01-02"]],
    ["2024", ["2024-09", "2024-03-01", "2024"]],
  ]);
});

test("製品ページ：関係する出来事だけを新しい順に出し、別の製品の出来事には名前を付ける", () => {
  const cal = eventsForTool(data.events, "cal-com");
  assert.deepEqual(cal.map((e) => e.date), ["2026-04-14", "2021-09-09"]);
  assert.equal(fullDateLabel(cal[1]), "2021年9月9日");
  assert.equal(fullDateLabel({ date: "2024", precision: "year" }), "2024年");
  assert.equal(eventSummary(cal[1]), "ライセンス変更：MIT → AGPL-3.0");
  assert.match(eventSummary(eventsForTool(data.events, "opentofu")[0]), /^Terraform：ライセンス変更：MPL-2.0 → BUSL 1.1$/);
  assert.deepEqual(eventsForTool(data.events, "no-such-tool"), []);
});

test("latestEvents：新しい順で、日まで分かっているものだけを返す", () => {
  const ev = (date: string, precision: string) => ({ date, precision }) as TimelineEvent;
  const got = latestEvents([ev("2024-01-02", "day"), ev("2026-08", "month"), ev("2025-03-04", "day"), ev("2023-01-01", "day")], 2);
  assert.deepEqual(got.map((e) => e.date), ["2025-03-04", "2024-01-02"]);
});
