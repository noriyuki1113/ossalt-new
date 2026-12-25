import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

// JSON.parse は同じキーが2回あると、後のほうだけを残して前の内容を黙って捨てる。
// overrides.json の patch で同じツールを2か所に書くと、先に書いた上書き（例: docker_evidence）が効かなくなるので、重複を禁止する。
function duplicateKeys(text) {
  const dups = [];
  const stack = [];
  // 文字列はまとめて読み飛ばし、直後に「:」があるものだけをキーとして数える
  const re = /"((?:[^"\\]|\\.)*)"(\s*:)?|[{}[\]]/g;
  let m;
  while ((m = re.exec(text))) {
    const tok = m[0];
    if (tok === "{") stack.push(new Set());
    else if (tok === "[") stack.push(null);
    else if (tok === "}" || tok === "]") stack.pop();
    else if (m[2]) {
      const keys = stack[stack.length - 1];
      if (keys) {
        if (keys.has(m[1])) dups.push(m[1]);
        keys.add(m[1]);
      }
    }
  }
  return dups;
}

test("duplicateKeys: 同じ階層の重複キーだけを見つける", () => {
  assert.deepEqual(duplicateKeys('{"a":{"x":1},"b":{"x":2},"a":{"y":3}}'), ["a"]);
  assert.deepEqual(duplicateKeys('{"a":["{\\"a\\":1}"],"b":"}{","c":1}'), []);
});

test("overrides.json に同じキーが2回出てこない（後の行が前の上書きを消さない）", () => {
  const text = fs.readFileSync(path.join(process.cwd(), "data-source", "overrides.json"), "utf8");
  assert.deepEqual(duplicateKeys(text), []);
});
