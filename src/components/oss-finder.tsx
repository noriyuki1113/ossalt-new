"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState, type CSSProperties, type MouseEvent, type ReactNode } from "react";
import { PopularSaas, SaasSearch, type SaasEntry } from "@/components/saas-search";
import { ToolLogo } from "@/components/tool-logo";
import type { FinderTool } from "@/lib/finder";

const ANSWER_ROWS = 4;

/**
 * トップの主役。「いま使っているSaaS」を入れると、その場で代わりになるOSSを答え、
 * 下の棚（掲載中の全OSSを1本ずつ並べたもの）から、該当する本を朱色で引き出す。
 * 朱色は「答え」だけに使う（ロゴの4つの点のうち、右下の1つと同じ意味）。
 */
export function OssFinder({
  children,
  after,
  entries,
  tools,
  groups,
  categories,
  initial,
}: {
  /** 見出し（サーバー側で描画する） */
  children: ReactNode;
  after?: ReactNode;
  entries: SaasEntry[];
  /** カテゴリ順に並んだ、掲載中の全ツール */
  tools: FinderTool[];
  /** SaaSのslug → tools の添字（健全度の高い順） */
  groups: Record<string, number[]>;
  /** tools の cat が指すカテゴリ名 */
  categories: string[];
  initial: string;
}) {
  const [typed, setTyped] = useState<string | null>(null);
  const [pointed, setPointed] = useState<string | null>(null);
  const [last, setLast] = useState(initial);

  const slug = pointed ?? typed ?? last;
  const entry = entries.find((e) => e.slug === slug) ?? entries[0];
  const picks = groups[entry.slug] ?? [];

  return (
    <section className="finder">
      <div className="wrap finder__top">
        <div className="finder__ask">
          {children}
          <SaasSearch
            entries={entries}
            onPreview={(s) => { setTyped(s); if (s) setLast(s); }}
          />
          <PopularSaas
            entries={entries}
            onPreview={(s) => { setPointed(s); if (s) setLast(s); }}
          />
          {after}
        </div>
        <Answer entry={entry} tools={picks.map((i) => tools[i])} />
      </div>
      <Shelf tools={tools} picks={picks} categories={categories} />
    </section>
  );
}

function Answer({ entry, tools }: { entry: SaasEntry; tools: FinderTool[] }) {
  return (
    <div className="answer">
      <h2 className="answer__title">
        <span className="answer__saas">{entry.name}</span>
        <span className="answer__rest">の代わりになるOSS</span>
      </h2>
      <ol className="answer__list">
        {tools.slice(0, ANSWER_ROWS).map((tool) => (
          <li key={tool.id} className="answer__row">
            <ToolLogo githubUrl={`https://github.com/${tool.gh}`} name={tool.name} size={40} />
            <span className="answer__main">
              <Link href={`/tools/${tool.id}/`} className="answer__name">{tool.name}</Link>
              <span className="answer__facts">
                {tool.facts.map((f) => <span key={f}>{f}</span>)}
              </span>
            </span>
            <span className="answer__stars">
              <span className="sr-only">GitHubのスター数 </span>
              <span aria-hidden="true">★</span>{tool.stars}
            </span>
          </li>
        ))}
      </ol>
      <Link className="answer__all" href={`/alternatives/${entry.slug}/`}>
        {`${entry.name}の代替${entry.count}件を比べる`}
      </Link>
    </div>
  );
}

/**
 * 全掲載OSSの棚。見た目の補助なので読み上げの対象にしない
 * （同じツールへは、検索・答えの一覧・ツール一覧のリンクから行ける）。
 */
function Shelf({ tools, picks, categories }: { tools: FinderTool[]; picks: number[]; categories: string[] }) {
  const router = useRouter();
  const [hover, setHover] = useState<number | null>(null);
  const picked = useMemo(() => new Set(picks), [picks]);
  const indexOf = (e: MouseEvent) => {
    const i = (e.target as HTMLElement).dataset?.i;
    return i === undefined ? null : Number(i);
  };
  const pointed = hover === null ? null : tools[hover];

  return (
    <div className="shelf" aria-hidden="true">
      <div
        className="shelf__books"
        onMouseMove={(e) => setHover(indexOf(e))}
        onMouseLeave={() => setHover(null)}
        onClick={(e) => { const i = indexOf(e); if (i !== null) router.push(`/tools/${tools[i].id}/`); }}
      >
        {tools.map((tool, i) => (
          <span
            key={tool.id}
            data-i={i}
            className={`book${tool.cat % 2 ? " book--alt" : ""}${picked.has(i) ? " book--pick" : ""}`}
            style={{ "--h": `${tool.h}%` } as CSSProperties}
          >
            {picked.has(i) && <span className="book__name" data-i={i}>{tool.name}</span>}
          </span>
        ))}
      </div>
      <p className="shelf__caption">
        {pointed
          ? <><strong>{pointed.name}</strong>{`　${categories[pointed.cat] ?? "その他"}　★${pointed.stars}`}</>
          : `1本が1つのOSS、全${tools.length}件。高さはGitHubのスター数（対数目盛）、色の濃淡の切れ目は用途の区切りです。`}
      </p>
    </div>
  );
}
