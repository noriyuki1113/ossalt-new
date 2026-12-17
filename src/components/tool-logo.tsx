"use client";

import { useState } from "react";

/**
 * GitHub のオーナーアバターをロゴとして表示する。
 *
 * - 画像はビルド時に同梱せず、`https://github.com/<owner>.png` を都度ホットリンクする
 *   （336件のライセンス・帰属管理を避けるための意図的な選択。README参照）。
 * - 取得できない／404のときは、崩れた画像アイコンを出さず頭文字のプレースホルダに切り替える。
 * - 持ち主が個人アカウントのときは、アバターが本人の顔写真であることが多く製品のロゴにならないため、
 *   画像を出さず頭文字にする。持ち主の種類はデータ更新（fetch-github-api.mjs）で取る。
 *   まだ取れていない間は、顔写真と確認できたものだけを下の一覧で頭文字にする。
 * - alt="" はロゴが装飾であるため。ツール名は隣接テキストが既に伝えるので、
 *   alt に名前を入れるとスクリーンリーダーで二重に読み上げられる。
 */
/** アバターが個人の顔写真だと目で確認した持ち主（小文字）。持ち主の種類のデータが入るまでのつなぎ */
const PERSONAL_PHOTO_OWNERS = new Set(["abhinavxd"]);

export function ToolLogo({
  githubUrl,
  name,
  size = 40,
  ownerType = null,
}: {
  githubUrl: string | null;
  name: string;
  size?: number;
  ownerType?: "User" | "Organization" | null;
}) {
  const [failed, setFailed] = useState(false);
  const owner = githubUrl?.match(/github\.com\/([^/]+)\//)?.[1] ?? null;
  const personal = ownerType === "User" || (owner != null && PERSONAL_PHOTO_OWNERS.has(owner.toLowerCase()));
  const src = owner && !personal ? `https://github.com/${owner}.png` : null;

  if (!src || failed) {
    return (
      <span
        className="tool-logo tool-logo--fallback"
        style={{ width: size, height: size, fontSize: size * 0.45 }}
        aria-hidden="true"
      >
        {name.charAt(0).toUpperCase()}
      </span>
    );
  }

  return (
    <img
      src={src}
      alt=""
      width={size}
      height={size}
      loading="lazy"
      decoding="async"
      className="tool-logo"
      style={{ width: size, height: size }}
      onError={() => setFailed(true)}
    />
  );
}
