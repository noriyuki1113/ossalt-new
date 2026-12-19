/**
 * ロゴ（GitHubのオーナーアバター）を出す持ち主を決める。
 *
 * 個人アカウントのアバターが顔写真でも、そのまま表示する（オーナーの判断）。
 * GitHub のURLから持ち主が取れないときだけ null（頭文字のプレースホルダ）。
 */
export function logoOwner(githubUrl: string | null): string | null {
  return githubUrl?.match(/github\.com\/([^/]+)\//)?.[1] ?? null;
}
