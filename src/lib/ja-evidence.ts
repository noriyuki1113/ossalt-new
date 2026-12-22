/**
 * 日本語対応の根拠（どのファイルで判定したか）を、ツールページに出す形にする。
 * 判定は scripts/japanese-lib.mjs（毎日のデータ取得で、リポジトリのファイル一覧と README を見る）。
 * 翻訳ファイルがあることは確かめているが、すべての画面が訳されているとは限らない。
 */
import { repoFileUrl } from "./quick-start.ts";
import type { Tool } from "./tools.ts";

export type JaEvidenceLink = {
  /** GitHub 上のファイル（README 内のリンクのときは README） */
  href: string;
  /** 画面に出す短い表記 */
  label: string;
  /** リポジトリ内のパス（省略しない表記） */
  full: string;
};

const MAX_LABEL = 48;

/** 長いパスは、末尾のフォルダ2つとファイル名だけを見せる */
export function shortPath(p: string): string {
  if (p.length <= MAX_LABEL) return p;
  const parts = p.split("/");
  return `…/${parts.slice(-3).join("/")}`;
}

export function jaEvidenceLinks(
  tool: Pick<Tool, "github_url" | "ja_ui" | "ja_docs" | "ja_evidence" | "ja_ui_evidence">,
): { ui: JaEvidenceLink | null; docs: JaEvidenceLink | null } {
  // 公式の案内を確認して手動で設定した根拠（GitHubのファイルではない）
  const manual = tool.ja_ui === true ? tool.ja_ui_evidence : null;
  const official: JaEvidenceLink | null = manual
    ? { href: manual.source_url, label: `公式の案内（${manual.checked_at}確認）`, full: manual.source_url }
    : null;
  const ev = tool.ja_evidence;
  const gh = tool.github_url;
  if (!ev || !gh || !/^https:\/\/github\.com\//.test(gh)) return { ui: official, docs: null };
  const link = (p: string | null): JaEvidenceLink | null => {
    if (!p) return null;
    if (p === "README") {
      return { href: `${repoFileUrl(gh, ".")}#readme`, label: "README の日本語版へのリンク", full: "README" };
    }
    return { href: repoFileUrl(gh, p), label: shortPath(p), full: p };
  };
  return {
    ui: official ?? (tool.ja_ui === true ? link(ev.ui) : null),
    docs: tool.ja_docs === "official" ? link(ev.docs) : null,
  };
}
