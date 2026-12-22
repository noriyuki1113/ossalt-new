import Link from "next/link";
import { Fragment } from "react";

/** おすすめの順位を付けない候補を、同じ理由ごとにまとめて示す */
export function NotRankedNote({ rows }: { rows: Array<{ id: string; name: string; reason: string }> }) {
  if (rows.length === 0) return null;
  const byReason = new Map<string, typeof rows>();
  for (const r of rows) byReason.set(r.reason, [...(byReason.get(r.reason) ?? []), r]);
  return (
    <div className="muted" style={{ fontSize: "0.8125rem" }}>
      <p style={{ margin: "0.75rem 0 0.25rem" }}>順位を付けていない候補：</p>
      <ul className="decide__list">
        {[...byReason].map(([reason, items]) => (
          <li key={reason}>
            {items.map((r, i) => (
              <Fragment key={r.id}>
                {i > 0 && "・"}
                <Link href={`/tools/${r.id}/`}>{r.name}</Link>
              </Fragment>
            ))}
            {`：${reason}`}
          </li>
        ))}
      </ul>
    </div>
  );
}
