import type { Metadata } from "next";
import Link from "next/link";
import { Ja } from "@/components/ja";
import { Breadcrumbs, SiteFooter, SiteHeader } from "@/components/site-chrome";
import { ToolRow } from "@/components/tool-views";
import { getJapaneseTools, getMeta, getTool } from "@/lib/data";
import type { Tool } from "@/lib/tools";
import { CATEGORIES } from "@/lib/categories";
import { pageMeta } from "@/lib/seo";
import { COVERAGE_BANDS, UNMEASURED_LABELS, coverageBand, rankByCoverage } from "@/lib/ja-coverage";
import { HANDS_ON_COLUMNS, HANDS_ON_LABELS, countInputTrouble, type HandsOnData } from "@/lib/ja-hands-on";
import handsOnData from "../../../data-source/ja-hands-on.json";
import styles from "./japanese.module.css";

/** 最初に見せる、人気のOSSの件数（スターの多い順） */
const POPULAR_ROWS = 20;

const JA_HANDS_ON = handsOnData as HandsOnData;

type Ranked = ReturnType<typeof rankByCoverage<Tool>>;

function RateTable({ rows, caption }: { rows: Ranked; caption: string }) {
  return (
    <table className={styles.table}>
      <caption className="sr-only">{caption}</caption>
      <thead>
        <tr>
          <th scope="col">ツール</th>
          <th scope="col">画面の翻訳率</th>
          <th scope="col" className={styles.count}>訳のある文／原文</th>
        </tr>
      </thead>
      <tbody>
        {rows.map(({ tool, coverage, percent }) => (
          <tr key={tool.id}>
            <td className={styles.name}>
              <Link href={`/tools/${tool.id}/`}>{tool.name}</Link>
              <small>{`${tool.primary_competitor_ja || tool.primary_competitor} の代替`}</small>
            </td>
            <td>
              <div className={styles.rate}>
                <b>{`${percent}%`}</b>
                <span className={styles.bar} aria-hidden="true">
                  <i style={{ width: `${percent}%` }} />
                </span>
              </div>
            </td>
            <td className={styles.count}>
              {`${coverage.translated.toLocaleString("ja-JP")}／${coverage.total.toLocaleString("ja-JP")}`}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export const metadata: Metadata = pageMeta({
  title: "日本語対応のオープンソース（OSS）一覧｜翻訳率と動かした結果",
  description:
    "オープンソースの画面がどこまで日本語に訳されているかを、翻訳ファイルから測って比べました。人気のOSSから10件を実際に動かし、日本語入力の変換確定・検索・文字化けも確かめています。用途別にも探せます。",
  path: "/japanese/",
  markdown: "/md/japanese.md",
});

export default function JapanesePage() {
  const meta = getMeta();
  const tools = getJapaneseTools();
  const uiCount = tools.filter((t) => t.ja_ui === true).length;
  const docsCount = tools.filter((t) => t.ja_docs === "official" || t.ja_docs === "community").length;

  const ranked = rankByCoverage(tools);
  const popular = [...ranked]
    .sort((a, b) => (b.tool.stars_num ?? 0) - (a.tool.stars_num ?? 0))
    .slice(0, POPULAR_ROWS);
  const bands = COVERAGE_BANDS.map((b) => ({ ...b, count: ranked.filter((r) => coverageBand(r.percent).id === b.id).length }));
  const checkedOn = ranked.map((r) => r.coverage.checked_at).sort();
  const reasons = Object.entries(UNMEASURED_LABELS)
    .map(([id, label]) => ({
      label,
      tools: tools.filter((t) => t.ja_ui === true && t.ja_coverage && "reason" in t.ja_coverage && t.ja_coverage.reason === id),
    }))
    .filter((r) => r.tools.length > 0);

  const handsOn = JA_HANDS_ON.items;

  // 用途別の一覧は、翻訳率の高い順。率の無いものは、その後に元の順で並べる
  const rankOf = new Map(ranked.map((r, i) => [r.tool.id, i]));
  const groups = CATEGORIES.map((c) => ({
    ...c,
    items: tools
      .filter((t) => t.category === c.slug)
      .sort((a, b) => (rankOf.get(a.id) ?? ranked.length) - (rankOf.get(b.id) ?? ranked.length)),
  })).filter((g) => g.items.length > 0);

  return (
    <>
      <SiteHeader current="/tools" />
      <main className="wrap page">
        <Breadcrumbs items={[{ href: "/", label: "トップ" }, { label: "日本語に対応したオープンソース" }]} />
        <h1 className="h2">日本語に対応したオープンソース</h1>
        <p className="lede">
          {`画面の日本語翻訳、または日本語のドキュメントがあるツールは${tools.length}件です（画面の翻訳あり${uiCount}件、日本語のドキュメントあり${docsCount}件）。社内に英語が苦手なメンバーがいる場合の候補選びに使えます。`}
        </p>

        <section className="section" id="coverage">
          <div className="section__head">
            <h2><Ja>日本語の実力：画面の翻訳率</Ja></h2>
          </div>
          <p>
            {`「日本語対応」でも、どこまで訳されているかはツールごとに違います。${ranked.length}件の翻訳ファイルを英語の原文と1文ずつ突き合わせ、日本語の訳が入っている割合を測りました。`}
          </p>
          <ul className={styles.bands} aria-label="翻訳率の内訳">
            {bands.map((b) => (
              <li key={b.id}>
                <span>{b.label}</span>
                <strong>{b.count}<small>件</small></strong>
                <span><em>{`翻訳率 ${b.range}`}</em></span>
              </li>
            ))}
          </ul>
          <h3 className={styles.sub}>{`人気のOSS ${popular.length}件の翻訳率（スターの多い順）`}</h3>
          <RateTable rows={popular} caption="スターの多いOSSの、画面の翻訳率" />
          <details className={styles.more}>
            <summary>{`計測した${ranked.length}件すべてを、翻訳率の高い順に見る`}</summary>
            <RateTable rows={ranked} caption="画面の翻訳率が高い順" />
          </details>
        </section>

        <section className="section" id="hands-on">
          <div className="section__head">
            <h2><Ja>日本語の実力：実際に動かした結果</Ja></h2>
          </div>
          <p>
            {`人気のOSSから${handsOn.length}件を起動し、日本語の入力・検索・ファイルの文字化けを試しました。${countInputTrouble(handsOn)}件で、変換を確定するEnterが、送信や決定として働く場面がありました。`}
          </p>
          <ul className={styles.tests}>
            {handsOn.map((item) => (
              <li key={item.id}>
                <h3>
                  <Link href={`/tools/${item.id}/`}>{getTool(item.id)?.name ?? item.id}</Link>
                  <small>{`バージョン ${item.version}`}</small>
                </h3>
                <dl>
                  {HANDS_ON_COLUMNS.map((c) => (
                    <div key={c.key}>
                      <dt>{c.label}</dt>
                      <dd>
                        <b data-result={item[c.key].result}>{HANDS_ON_LABELS[item[c.key].result]}</b>
                        {item[c.key].text}
                      </dd>
                    </div>
                  ))}
                </dl>
              </li>
            ))}
          </ul>
          <details className={styles.more}>
            <summary>試し方と、分かっていないこと</summary>
            <ul className={styles.reasons}>
              <li>{`確認日：${JA_HANDS_ON.checked_at}。Linux上で、公式のDockerイメージか、npm・PyPIの公式パッケージを起動しました。スターの多いOSSのうち、この環境で起動できたものから選んでいて、上位10件そのものではありません。`}</li>
              <li>入力は、Chromiumに日本語入力の信号を送って再現しました。変換を確定するEnterが届く順番はブラウザで違うため、「Chromeの順番」と「Safariの順番」の両方を試しています。本物のSafariや、WindowsとMacの日本語入力ソフトでは確認していません。</li>
              <li>試したのは各ツールの代表的な画面だけで、検索とファイルの一部は、画面ではなくAPIで確かめました。ほかの入力欄では、結果が違うことがあります。</li>
              <li>Excalidrawは、公式のnpmパッケージを組み込んだ画面で試しました。Supersetは、PyPI版に不足していた部品を足して起動しました。</li>
            </ul>
          </details>
        </section>

        <div className="notice notice--info">
          <strong>翻訳率の数え方</strong>
          <ul className={styles.reasons}>
            <li>各リポジトリの翻訳ファイルで、日本語の文字が入っている文だけを「訳あり」と数えます。英語のままの文、空の文、翻訳者の確認待ちの文は「訳なし」です。</li>
            <li>製品名のように訳す必要のない語も「訳なし」に入るため、実際の印象より少し低く出ることがあります。</li>
            <li>訳の自然さは確かめていません。翻訳を別の場所で管理しているツールでは、配布版の画面と違うことがあります。</li>
            {checkedOn.length > 0 && (
              <li>{checkedOn[0] === checkedOn[checkedOn.length - 1] ? `計測日：${checkedOn[0]}` : `計測日：${checkedOn[0]}〜${checkedOn[checkedOn.length - 1]}`}（1か月ほどの間隔で測り直します）</li>
            )}
          </ul>
          {reasons.length > 0 && (
            <details className={styles.more}>
              <summary>{`日本語の画面はあるが、翻訳率を測れなかったツール（${reasons.reduce((n, r) => n + r.tools.length, 0)}件）`}</summary>
              <ul className={styles.reasons}>
                {reasons.map((r) => (
                  <li key={r.label}>
                    {`${r.label}：`}
                    {r.tools.map((t, i) => (
                      <span key={t.id}>{i > 0 && "、"}<Link href={`/tools/${t.id}/`}>{t.name}</Link></span>
                    ))}
                  </li>
                ))}
              </ul>
            </details>
          )}
        </div>

        <div className="notice notice--info mt2">
          <strong>日本語対応の調べ方</strong>
          <br />
          {"各リポジトリのファイル一覧とREADMEを自動で調べ、日本語の翻訳ファイル（例：locales/ja.json）や日本語版のドキュメント（例：README.ja.md）があるかを確認しています。同梱した外部ライブラリ（エディタや日付選択など）の翻訳だけのものは数えていません。各ツールのページには、判定の根拠にしたファイルへのリンクを、毎日のデータ更新で調べ直した順に載せています。ここに無いツールは「日本語非対応」ではなく、「まだ確認できていない」場合も含みます。"}
        </div>

        <h2 className="h2 mt2">用途から探す</h2>
        <nav className="chips mt2" aria-label="カテゴリへ移動">
          {groups.map((g) => (
            <a key={g.slug} className="chip" href={`#${g.slug}`}>
              {g.nameJa}
              <span className="chip__n">{g.items.length}</span>
            </a>
          ))}
        </nav>

        {groups.map((g) => (
          <section className="section" key={g.slug} id={g.slug}>
            <div className="section__head" style={{ flexWrap: "wrap" }}>
              <h2><Ja>{g.nameJa}</Ja></h2>
              <Link className="more" href={`/categories/${g.slug}/`}>
                カテゴリのすべてのツール →
              </Link>
            </div>
            <div className="ledger">
              {g.items.map((tool) => (
                <ToolRow key={tool.id} tool={tool} />
              ))}
            </div>
          </section>
        ))}

        <p className="muted mt2" style={{ fontSize: "0.8125rem" }}>
          {"ツールの一覧でも「日本語の画面・資料あり」で絞り込めます。"}
          <Link href="/tools/">ツール一覧へ</Link>
        </p>
      </main>
      <SiteFooter meta={meta} />
    </>
  );
}
