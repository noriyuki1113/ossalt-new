import test from "node:test";
import assert from "node:assert/strict";
import { ogShelfSvg, svgDataUri } from "./og-shelf.ts";

const tools = Array.from({ length: 50 }, (_, i) => ({ h: 10 + i, cat: i % 3 }));

test("棚：全件を1本ずつ描き、答えだけを朱色にして、幅に収める", () => {
  const svg = ogShelfSvg(tools, [3, 4], 1200, 150);
  assert.equal(svg.match(/<rect/g)!.length, 50);
  assert.equal(svg.match(/#ff5b3a/g)!.length, 2);
  const right = Math.max(...[...svg.matchAll(/x="([\d.]+)" y="[\d.]+" width="([\d.]+)"/g)].map((m) => Number(m[1]) + Number(m[2])));
  assert.ok(right > 1195 && right <= 1201, String(right));
});

test("棚：答えが無くても、全部が答えでも壊れない", () => {
  assert.doesNotMatch(ogShelfSvg(tools, [], 1200, 150), /#ff5b3a|NaN|Infinity/);
  assert.doesNotMatch(ogShelfSvg(tools.slice(0, 2), [0, 1], 1200, 150), /NaN|Infinity/);
  assert.match(svgDataUri("<svg/>"), /^data:image\/svg\+xml;base64,/);
});
