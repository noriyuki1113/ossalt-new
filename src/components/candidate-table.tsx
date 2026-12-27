"use client";

import { useState, type ReactNode } from "react";
import {
  CANDIDATE_SORTS,
  arrangeCandidates,
  usefulFilters,
  type CandidateFilter,
  type CandidateKeys,
  type CandidateSort,
} from "@/lib/candidate-table";

/**
 * 候補の比較表の、並べ替え・絞り込みとスマホ用の表示の切り替え。
 * 行そのもの（node）はサーバー側で作って渡す。最初のHTMLに全候補の全項目が入り、ここは順番と表示だけを変える。
 */
export function CandidateTable({ rows, head, caption }: {
  rows: Array<CandidateKeys & { node: ReactNode }>;
  head: ReactNode;
  caption: string;
}) {
  const [sort, setSort] = useState<CandidateSort>("default");
  const [filters, setFilters] = useState<CandidateFilter[]>([]);
  const [open, setOpen] = useState(false);
  const chips = usefulFilters(rows);
  const shown = arrangeCandidates(rows, sort, filters);
  const toggle = (id: CandidateFilter) =>
    setFilters((cur) => (cur.includes(id) ? cur.filter((f) => f !== id) : [...cur, id]));

  return (
    <>
      {rows.length > 1 && (
        <div className="cand-bar">
          {chips.length > 0 && (
            <div className="chips" role="group" aria-label="条件で絞り込む">
              {chips.map((c) => (
                <button key={c.id} type="button" className="chip" aria-pressed={filters.includes(c.id)} onClick={() => toggle(c.id)}>
                  {c.label}
                  <span className="chip__n">{c.count}</span>
                </button>
              ))}
            </div>
          )}
          <label className="cand-bar__sort">
            <span>並べ替え</span>
            <select className="select" value={sort} onChange={(e) => setSort(e.target.value as CandidateSort)}>
              {CANDIDATE_SORTS.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
            </select>
          </label>
          <p className="cand-bar__count" role="status">
            {filters.length > 0 ? `${rows.length}件中${shown.length}件（確認できたものだけ）` : `${rows.length}件`}
          </p>
        </div>
      )}
      {/* スマホでは行をカードに組み替える。display を変えても表として読み上げられるよう、role を明示する */}
      <div className="ctable-scroll cand-scroll">
        <table className={`ctable cand${open ? " cand--open" : ""}`} role="table">
          <caption className="skip">{caption}</caption>
          <thead role="rowgroup">{head}</thead>
          <tbody role="rowgroup">{shown.map((r) => r.node)}</tbody>
        </table>
        {shown.length === 0 && (
          <p className="cand-empty">
            すべての条件に当てはまると確認できた候補はありません。
            <button type="button" className="chip" onClick={() => setFilters([])}>条件を外す</button>
          </p>
        )}
      </div>
      {shown.length > 0 && (
        <button type="button" className="cand-more" aria-expanded={open} onClick={() => setOpen(!open)}>
          {open ? "主な項目だけにする" : "更新日・順位・セキュリティも見る"}
        </button>
      )}
    </>
  );
}
