import { splitReleaseTag } from "@/lib/release-tag";

/** Cloudflare のメール保護の誤認を避けるため、「@」の直後に <wbr /> を入れて表示する。 */
export function ReleaseTag({ tag }: { tag: string }) {
  const parts = splitReleaseTag(tag);
  if (!parts) return <>{tag}</>;
  return <>{parts[0]}<wbr />{parts[1]}</>;
}
