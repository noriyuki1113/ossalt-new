import Link from "next/link";
import { getSponsors } from "@/lib/data";
import { isRecruiting, sponsorFor, todayJst, type SponsorPlacement } from "@/lib/sponsors";
import { SponsorCard } from "@/components/sponsor-card";

/**
 * スポンサー枠（サーバー側で選ぶ）。掲載中の契約がなければ、代替ページにだけ募集の案内を1行出す。
 * 置き場所は本文と比較・一覧の後（代替ページでは、全候補の比較表の直後）。ランキング・比較表・ツール一覧の中には置かない。
 */
export function SponsorSlot({ placement, slug }: { placement: SponsorPlacement; slug: string }) {
  const sponsors = getSponsors();
  const today = todayJst();
  const sponsor = sponsorFor(sponsors, placement, slug, today);
  if (sponsor) return <SponsorCard sponsor={sponsor} placement={placement} slug={slug} />;
  if (!isRecruiting(sponsors, placement, today)) return null;
  return (
    <p className="sponsor-invite">
      <span>このページのスポンサーを募集中です。</span>
      <Link
        href="/advertise/"
        data-umami-event="advertise_entry"
        data-umami-event-from="alternative"
        data-umami-event-slug={slug}
      >
        企業の方へ：掲載のご案内
      </Link>
    </p>
  );
}
