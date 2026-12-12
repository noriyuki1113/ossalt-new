import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs, SiteFooter, SiteHeader } from "@/components/site-chrome";
import { ConsultForm } from "@/components/consult-form";
import { getMeta } from "@/lib/data";
import { SITE } from "@/lib/site";
import { pageMeta } from "@/lib/seo";

// フォームだけのページで、検索から来る人に読んでもらう内容はないため、検索の登録対象にしない
// （サイトマップにも載せない。src/app/sitemap.ts）
export const metadata: Metadata = pageMeta({
  title: "導入・移行の相談",
  description: "オープンソースへの乗り換え・導入について、ossalt.jp の運営者に相談できるフォームです。",
  path: "/consult/",
  noindex: true,
});

export default function ConsultPage() {
  const meta = getMeta();
  return (
    <>
      <SiteHeader />
      <main className="wrap page">
        <Breadcrumbs items={[{ href: "/", label: "トップ" }, { label: "導入・移行の相談" }]} />
        <h1 className="h2">導入・移行の相談</h1>
        <p className="lede">
          {"SaaSからオープンソースへの乗り換えや、セルフホストの導入について、運営者に相談できます。内容を確認のうえ、メールでご連絡します。"}
        </p>
        <ul className="muted" style={{ fontSize: "0.875rem" }}>
          <li>{"お受けできる内容や、対応できるかどうかは、ご相談の内容によります。返信の時期はお約束できません。"}</li>
          <li>{"ossalt.jp の掲載内容（並び順・評価）は、ご相談の有無によって変わりません。"}</li>
          <li>
            {"入力した情報の扱いは"}
            <Link href="/privacy/">プライバシーポリシー</Link>
            {"の「相談フォーム・ニュースレター」をご覧ください。パスワードや鍵などの秘密の情報は書かないでください。"}
          </li>
        </ul>
        <div className="panel mt2">
          <div className="panel__body">
            <ConsultForm contactEmail={SITE.contactEmail} />
          </div>
        </div>
      </main>
      <SiteFooter meta={meta} />
    </>
  );
}
