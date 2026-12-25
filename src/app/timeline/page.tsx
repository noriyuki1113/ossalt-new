import type { Metadata } from "next";
import Link from "next/link";
import { Ja } from "@/components/ja";
import { Breadcrumbs, SiteFooter, SiteHeader } from "@/components/site-chrome";
import { getActiveTools, getMeta, getTool } from "@/lib/data";
import {
  EFFECT_LABELS, KIND_LABELS, countEffect, countKind, dateLabel, eventAnchor, groupByYear,
  type TimelineData, type TimelineEvent, type TimelineKind,
} from "@/lib/oss-timeline";
import { pageMeta } from "@/lib/seo";
import timelineData from "../../../data-source/oss-timeline.json";
import styles from "./timeline.module.css";

const DATA = timelineData as TimelineData;
const KINDS: TimelineKind[] = ["license", "end", "move"];

export const metadata: Metadata = pageMeta({
  title: "OSSのライセンス変更・開発終了の年表",
  description:
    "掲載しているオープンソースについて、いつライセンスが変わったか、いつ開発や保守が終わったかを、公式の発表へのリンクつきで年ごとにまとめています。",
  path: "/timeline/",
  markdown: "/md/timeline.md",
});

function sourceLabel(url: string): string {
  return new URL(url).hostname.replace(/^www\./, "");
}

function EventItem({ event: e }: { event: TimelineEvent }) {
  const toolName = getTool(e.tool)?.name ?? e.tool;
  return (
    <li className={styles.item} data-kind={e.kind} id={eventAnchor(e)}>
      <div className={styles.when}>
        <time dateTime={e.date}>{dateLabel(e)}</time>
        <span className={styles.kind} data-kind={e.kind}>{KIND_LABELS[e.kind]}</span>
      </div>
      <div>
        <h3>
          {e.name ? e.name : <Link href={`/tools/${e.tool}/`}>{toolName}</Link>}
          {e.kind === "license" && <span className={styles.effect} data-effect={e.effect}>{EFFECT_LABELS[e.effect]}</span>}
        </h3>
        {e.kind === "license" ? (
          <p className={styles.change}>
            {e.from && <><span>{e.from}</span><i aria-label="から">→</i></>}
            <strong>{e.to}</strong>
          </p>
        ) : <p className={styles.change}><strong>{e.title}</strong></p>}
        <p className={styles.text}>{e.text}</p>
        <p className={styles.src}>
          {"出典："}
          {e.sources.map((s, i) => (
            <span key={s}>{i > 0 && "、"}<a href={s} target="_blank" rel="noreferrer noopener">{sourceLabel(s)}</a></span>
          ))}
          {e.name && <>{"　関係する製品："}<Link href={`/tools/${e.tool}/`}>{toolName}</Link></>}
        </p>
      </div>
    </li>
  );
}

export default function TimelinePage() {
  const { events, undated } = DATA;
  const years = groupByYear(events);

  return (
    <>
      <SiteHeader current="/tools" />
      <main className="wrap page">
        <Breadcrumbs items={[{ href: "/", label: "トップ" }, { label: "ライセンス変更・開発終了の年表" }]} />
        <h1 className="h2"><Ja>ライセンス変更・開発終了の年表</Ja></h1>
        <p className="lede">
          {`オープンソースも、条件が変わったり、開発が終わったりします。このサイトで紹介している製品と、その元になった製品について、${years[years.length - 1].year}年からの出来事${events.length}件をまとめました。`}
        </p>

        <ul className={styles.stats} aria-label="出来事の内訳">
          <li><span>ライセンス変更</span><strong>{countKind(events, "license")}<small>件</small></strong><em>{`うち${countEffect(events, "left")}件は、オープンソースではなくなった`}</em></li>
          <li><span>終了・縮小</span><strong>{countKind(events, "end")}<small>件</small></strong><em>開発・保守・公式サービスの終わり</em></li>
          <li><span>移転</span><strong>{countKind(events, "move")}<small>件</small></strong><em>場所が変わっただけで、開発は続いている</em></li>
        </ul>

        <div className={styles.timeline}>
          <fieldset className={styles.filter}>
            <legend className="sr-only">出来事の種類で絞り込む</legend>
            <label><input type="radio" name="kind" value="all" defaultChecked /><span>すべて</span></label>
            {KINDS.map((k) => (
              <label key={k}><input type="radio" name="kind" value={k} /><span>{KIND_LABELS[k]}</span></label>
            ))}
          </fieldset>

          {years.map((y) => (
            <section key={y.year} className={styles.year} id={`y${y.year}`} data-kinds={[...new Set(y.events.map((e) => e.kind))].join(" ")}>
              <h2>{y.year}<small>年</small></h2>
              <ol>{y.events.map((e) => <EventItem key={eventAnchor(e)} event={e} />)}</ol>
            </section>
          ))}
        </div>

        <section className="section">
          <div className="section__head"><h2><Ja>使っている製品が載っていたら</Ja></h2></div>
          <ul className={styles.notes}>
            <li><strong>ライセンス変更：</strong>公開済みの古い版は、ふつう、公開されたときのライセンスのまま使えます。ただし、古い版に安全の修正が届くとは限りません。更新する前に、新しい条件を確かめてください。</li>
            <li><strong>「オープンソースではなくなった」：</strong>すぐに使えなくなる、という意味ではありません。社内で使うだけなら認めるものも多く、影響が大きいのは、サービスとして他社に提供する場合や、製品に組み込む場合です。</li>
            <li><strong>終了・縮小：</strong>安全の修正が出なくなることが、いちばんの問題です。インターネットから開ける場所で動かしているものから、移る先を決めてください。</li>
          </ul>
          <p>{"ライセンスごとの違いは「"}<Link href="/blog/oss-license-guide/">ライセンスの分類</Link>{"」で説明しています。"}</p>
        </section>

        <section className="section">
          <div className="section__head"><h2><Ja>日付を確認できていないもの</Ja></h2></div>
          <ul className={styles.notes}>
            {undated.map((u) => (
              <li key={u.tool}><Link href={`/tools/${u.tool}/`}>{getTool(u.tool)?.name ?? u.tool}</Link>{`：${u.text}`}</li>
            ))}
          </ul>
        </section>

        <div className="notice notice--info">
          <strong>この年表の作り方</strong>
          <ul className={styles.notes}>
            <li>日付は、開発元の発表、公式のリポジトリ、公式の配布元（npm・PyPIなど）の記録で確かめたものです。日まで分からないものは、月や年だけを書いています。</li>
            <li>「オープンソース」かどうかは、OSI（Open Source Initiative）が承認したライセンスかどうかで分けています。</li>
            <li>{`掲載中の${getActiveTools().length}製品の、すべての変更を調べ終えたものではありません。載っていない製品に「変更がなかった」とは限りません。`}</li>
            <li>{`最後に確認した日：${DATA.checked_at}`}</li>
          </ul>
        </div>
      </main>
      <SiteFooter meta={getMeta()} />
    </>
  );
}
