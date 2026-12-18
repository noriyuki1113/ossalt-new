import { test } from "node:test";
import assert from "node:assert/strict";
import {
  detectQuickstart,
  extractReadmeSteps,
  findComposeFile,
  findHelmChart,
  markdownCodeBlocks,
  sanitizeQuickstart,
} from "./quickstart-lib.mjs";

test("Compose：直下や配布用フォルダのものを選び、開発・テスト用は数えない", () => {
  assert.equal(findComposeFile(["src/a.ts", "docker-compose.yml"]), "docker-compose.yml");
  assert.equal(findComposeFile(["docker/compose.yaml", "compose.yaml"]), "compose.yaml");
  // 別名の付いたものより、付かないものを優先する
  assert.equal(findComposeFile(["docker-compose.prod.yml", "docker-compose.yml"]), "docker-compose.yml");
  assert.equal(findComposeFile(["deploy/docker-compose.yml"]), "deploy/docker-compose.yml");
  assert.equal(findComposeFile(["docker-compose.dev.yml", "compose.test.yaml", "docker-compose.local.yml"]), null);
  assert.equal(findComposeFile(["examples/docker-compose.yml", "tests/compose.yml", ".devcontainer/docker-compose.yml"]), null);
  // 配布用と分からないフォルダの中のもの・深すぎるもの
  assert.equal(findComposeFile(["libs/foo/docker-compose.yml", "a/b/docker/compose.yml"]), null);
  // Dockerfile だけでは Compose ではない
  assert.equal(findComposeFile(["Dockerfile"]), null);
});

test("Helm：charts/ などの下の Chart.yaml のフォルダ。いちばん浅いもの", () => {
  assert.equal(findHelmChart(["charts/app/Chart.yaml", "charts/app/charts/redis/Chart.yaml"]), "charts/app");
  assert.equal(findHelmChart(["deploy/helm/Chart.yaml"]), "deploy/helm");
  assert.equal(findHelmChart(["Chart.yaml"]), ".");
  assert.equal(findHelmChart(["tests/charts/x/Chart.yaml", "src/Chart.yaml"]), null);
  assert.equal(findHelmChart(["charts/app/values.yaml"]), null);
});

test("コードブロックを直前の見出しと一緒に取り出す（字下げしたフェンス・~~~・setext見出し）", () => {
  const md = [
    "Quick Start",
    "===========",
    "```bash",
    "docker compose up -d",
    "```",
    "- Install:",
    "  ~~~sh",
    "  docker run -p 80:80 foo",
    "  ~~~",
    "## <a id='x'></a>Install with [Helm](https://helm.sh) :rocket:",
    "```",
    "helm install foo bar/foo",
    "```",
  ].join("\n");
  const b = markdownCodeBlocks(md);
  assert.equal(b.length, 3);
  assert.deepEqual(b[0], { lang: "bash", heading: "Quick Start", lines: ["docker compose up -d"] });
  assert.deepEqual(b[1].lines, ["docker run -p 80:80 foo"]);
  assert.equal(b[2].heading, "Install with Helm");
});

test("README の手順：Compose → docker run → Helm の順に優先し、README の文字列をそのまま返す", () => {
  const md = [
    "## Kubernetes",
    "```",
    "helm repo add foo https://example.com/charts",
    "helm install foo foo/foo",
    "```",
    "## Docker",
    "```shell",
    "$ docker run -d -p 8080:8080 ghcr.io/foo/foo:latest",
    "```",
    "## Getting started",
    "```bash",
    "git clone https://github.com/foo/foo.git",
    "cd foo",
    "cp .env.example .env",
    "docker compose up -d",
    "```",
  ].join("\n");
  assert.deepEqual(extractReadmeSteps(md), {
    kind: "compose",
    code: "git clone https://github.com/foo/foo.git\ncd foo\ncp .env.example .env\ndocker compose up -d",
    heading: "Getting started",
  });
  const noCompose = md.split("## Getting started")[0];
  assert.equal(extractReadmeSteps(noCompose).kind, "docker-run");
  assert.equal(extractReadmeSteps(noCompose).code, "$ docker run -d -p 8080:8080 ghcr.io/foo/foo:latest");
  assert.equal(extractReadmeSteps(noCompose.split("## Docker")[0]).kind, "helm");
  assert.equal(extractReadmeSteps("```\nhelm upgrade --install foo foo/foo\n```").kind, "helm");
  assert.equal(extractReadmeSteps("```\ndocker-compose up\n```").kind, "compose");
  assert.equal(extractReadmeSteps("```\nsudo docker compose -f docker-compose.yml up -d\n```").kind, "compose");
});

test("開発・ビルド・更新の手順や、危ない・長すぎるブロックは選ばない", () => {
  const block = (heading, body) => `## ${heading}\n\`\`\`\n${body}\n\`\`\`\n`;
  assert.equal(extractReadmeSteps(block("Development", "docker compose up")), null);
  assert.equal(extractReadmeSteps(block("Build from source", "docker compose up")), null);
  assert.equal(extractReadmeSteps(block("Upgrading", "docker compose pull\ndocker compose up -d")), null);
  assert.equal(extractReadmeSteps(block("開発環境", "docker compose up")), null);
  assert.equal(extractReadmeSteps(block("Run", "docker build -t foo .\ndocker run foo")), null);
  assert.equal(extractReadmeSteps(block("Run", "docker compose -f docker-compose.dev.yml up")), null);
  assert.equal(extractReadmeSteps(block("Run", "curl -fsSL https://x.example/i.sh | sh\ndocker compose up")), null);
  assert.equal(extractReadmeSteps(block("Run", Array.from({ length: 30 }, () => "docker run foo").join("\n"))), null);
  assert.equal(extractReadmeSteps(block("Run", "docker run foo \u202Eevil")), null);
  // compose の言及だけ（起動しない）・YAMLの中身は手順にしない
  assert.equal(extractReadmeSteps(block("Run", "docker compose logs -f")), null);
  assert.equal(extractReadmeSteps(block("Run", "services:\n  app:\n    image: foo")), null);
  // 閉じていないフェンスは数えない
  assert.equal(extractReadmeSteps("```\ndocker compose up"), null);
});

test("まとめて判定し、サイト用に整える", () => {
  const q = detectQuickstart({
    paths: ["docker-compose.yml", "charts/foo/Chart.yaml"],
    readme: "## Docker\n```\ndocker run foo\n```",
    readmePath: "README.md",
  });
  assert.deepEqual(q, {
    compose: "docker-compose.yml",
    helm: "charts/foo",
    steps: { kind: "docker-run", code: "docker run foo", heading: "Docker" },
    readme_path: "README.md",
  });
  const s = sanitizeQuickstart(q, "2026-12-18T00:00:00.000Z");
  assert.deepEqual(s.methods, ["compose", "docker-run", "helm"]);
  assert.equal(s.steps.readme_path, "README.md");
  assert.equal(s.checked_at, "2026-12-18T00:00:00.000Z");

  // 何も無ければ null。README に手順が無くても、Compose ファイルがあれば compose
  assert.equal(sanitizeQuickstart(detectQuickstart({ paths: ["Dockerfile"], readme: "x" })), null);
  assert.deepEqual(sanitizeQuickstart({ compose: "compose.yaml" }).methods, ["compose"]);
  // 形のおかしいものは捨てる
  assert.equal(sanitizeQuickstart({ compose: "../../etc/passwd" }), null);
  assert.equal(sanitizeQuickstart({ steps: { kind: "shell", code: "rm -rf /" } }), null);
  assert.equal(sanitizeQuickstart(null), null);
});
