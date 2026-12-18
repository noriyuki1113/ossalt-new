/**
 * すぐ試せる（Docker Compose・docker run・Helm）。
 * 判定は scripts/quickstart-lib.mjs（毎日のデータ取得で、リポジトリのファイル一覧と README を見る）。
 * サイト用の形に整えたものを、build-data.mjs が public/data/quick-start.json に書き出す。
 *
 * 起動手順（steps.code）は README の文字列をそのまま抜き出したもので、OSSALTが作ったり補ったりしたものではない。
 * 実機での動作は確認していない。
 */

export type QuickStartMethod = "compose" | "docker-run" | "helm";

export type QuickStart = {
  methods: QuickStartMethod[];
  /** 利用者向けの Docker Compose ファイル（リポジトリ内のパス） */
  compose_path: string | null;
  /** Helm チャートのフォルダ（リポジトリ内のパス。"." はリポジトリ自体） */
  helm_path: string | null;
  /** README に載っている起動手順（コードブロック1つ）。見つからなければ null */
  steps: {
    kind: QuickStartMethod;
    code: string;
    /** 手順が載っていた README の見出し */
    heading: string | null;
    readme_path: string;
  } | null;
  checked_at: string | null;
};

export const QUICK_START_LABELS: Record<QuickStartMethod, string> = {
  compose: "Docker Compose",
  "docker-run": "docker run",
  helm: "Helm（Kubernetes）",
};

export const QUICK_START_STEP_TITLES: Record<QuickStartMethod, string> = {
  compose: "Docker Compose で起動する",
  "docker-run": "docker run で起動する",
  helm: "Helm で Kubernetes にインストールする",
};

/** 一覧などに出す短い説明（「Docker Compose・docker run」など） */
export function quickStartMethodsLabel(methods: readonly QuickStartMethod[] | null | undefined): string | null {
  const list = (methods ?? []).filter((m) => m in QUICK_START_LABELS);
  return list.length ? list.map((m) => QUICK_START_LABELS[m]).join("・") : null;
}

function repoBase(githubUrl: string): string {
  return githubUrl.replace(/\/+$/, "").replace(/\.git$/i, "");
}

/** GitHub 上のファイル・フォルダへのリンク（既定のブランチ） */
export function repoFileUrl(githubUrl: string, filePath: string, kind: "blob" | "tree" = "blob"): string {
  const base = repoBase(githubUrl);
  if (!filePath || filePath === ".") return base;
  const encoded = filePath.split("/").map(encodeURIComponent).join("/");
  return `${base}/${kind}/HEAD/${encoded}`;
}
