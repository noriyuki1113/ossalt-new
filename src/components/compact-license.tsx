import Link from "next/link";
import type { ReactNode } from "react";
import { licenseGroupOf } from "@/lib/compare";
import type { Tool } from "@/lib/tools";

/** 比較表には種別と導線だけ。一次出典・適用範囲は詳細のライセンス欄で読む。 */
export function CompactLicense({ tool, children }: {
  tool: Pick<Tool, "id" | "name" | "license" | "license_evidence">;
  children: ReactNode;
}) {
  if (!tool.license_evidence || licenseGroupOf(tool.license) !== "source-available") return children;
  return (
    <>
      ソース公開型
      <small className="license-caveat">
        <Link className="ctable__license-link" href={`/tools/${tool.id}/#spec`} aria-label={`${tool.name}のライセンス利用条件`}>利用条件</Link>
      </small>
    </>
  );
}
