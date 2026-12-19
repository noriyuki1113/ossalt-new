/**
 * ロゴ画像のURLを決める。
 *
 * - 基本は GitHub のオーナーアバター（`https://github.com/<owner>.png`）。個人アカウントなら顔写真のままで表示する。
 * - アバターが製品ロゴと別物のツールだけ、公式サイトのロゴ画像のURLを OFFICIAL_LOGOS に手で登録する
 *   （キーは小文字の `owner/repo`）。画像は同梱せず、これまでどおり外部から読み込む。
 *   登録するときは、URLが公式サイトのロゴであることを確認する。
 */
export const OFFICIAL_LOGOS: Record<string, string> = {
  "abhinavxd/libredesk": "https://libredesk.io/android-chrome-512x512-v2.png",
};

export function logoOwner(githubUrl: string | null): string | null {
  return githubUrl?.match(/github\.com\/([^/]+)\//)?.[1] ?? null;
}

export function logoSrc(githubUrl: string | null): string | null {
  const m = githubUrl?.match(/github\.com\/([^/]+)\/([^/?#]+)/);
  if (!m) return null;
  const repo = m[2].replace(/\.git$/, "");
  return OFFICIAL_LOGOS[`${m[1]}/${repo}`.toLowerCase()] ?? `https://github.com/${m[1]}.png`;
}
