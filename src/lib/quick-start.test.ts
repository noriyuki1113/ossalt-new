import { test } from "node:test";
import assert from "node:assert/strict";
import { quickStartMethodsLabel, repoFileUrl } from "./quick-start.ts";

test("方法の表示：見つかった順に並べ、無ければ null", () => {
  assert.equal(quickStartMethodsLabel(["compose", "helm"]), "Docker Compose・Helm（Kubernetes）");
  assert.equal(quickStartMethodsLabel(["docker-run"]), "docker run");
  assert.equal(quickStartMethodsLabel([]), null);
  assert.equal(quickStartMethodsLabel(null), null);
});

test("GitHub のファイル・フォルダへのリンク", () => {
  assert.equal(repoFileUrl("https://github.com/foo/bar", "docker-compose.yml"), "https://github.com/foo/bar/blob/HEAD/docker-compose.yml");
  assert.equal(repoFileUrl("https://github.com/foo/bar.git/", "deploy/compose.yaml"), "https://github.com/foo/bar/blob/HEAD/deploy/compose.yaml");
  assert.equal(repoFileUrl("https://github.com/foo/bar", "charts/foo bar", "tree"), "https://github.com/foo/bar/tree/HEAD/charts/foo%20bar");
  assert.equal(repoFileUrl("https://github.com/foo/bar", "."), "https://github.com/foo/bar");
});
