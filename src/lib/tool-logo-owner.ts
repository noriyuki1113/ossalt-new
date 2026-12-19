/**
 * ロゴ（GitHubのオーナーアバター）を出してよい持ち主を決める。
 *
 * - 持ち主が個人アカウント（User）だと、アバターが顔写真のことが多いので頭文字にする。
 * - ただし GitHub 上は個人アカウントでも、アバターが製品ロゴだと確認できたものは出す（BRAND_USER_OWNERS）。
 * - 持ち主の種類がまだ取れていない間は、顔写真と確認できたものだけ頭文字にする（PERSONAL_PHOTO_OWNERS）。
 */
export const PERSONAL_PHOTO_OWNERS = new Set(["abhinavxd"]);
/** 個人アカウントだが、アバターが製品ロゴと確認できた持ち主（小文字） */
export const BRAND_USER_OWNERS = new Set(["rustdesk"]);

export function logoOwner(
  githubUrl: string | null,
  ownerType: "User" | "Organization" | null,
): string | null {
  const owner = githubUrl?.match(/github\.com\/([^/]+)\//)?.[1] ?? null;
  if (!owner) return null;
  const key = owner.toLowerCase();
  if (PERSONAL_PHOTO_OWNERS.has(key)) return null;
  if (ownerType === "User" && !BRAND_USER_OWNERS.has(key)) return null;
  return owner;
}
