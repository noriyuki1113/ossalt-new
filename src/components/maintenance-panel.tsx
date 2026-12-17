import { BAND_THRESHOLDS, MAINTENANCE_MAX, MIN_ISSUES, type MaintenanceResult } from "@/lib/maintenance";

/** 表などに入れる短い表示（「82 活発」など）。区分の色は付けるが、色だけに頼らず文字でも示す */
export function MaintenanceBadge({ result }: { result: MaintenanceResult }) {
  if (result.status !== "scored") return <span className="mt-badge mt-badge--none">{result.label}</span>;
  return (
    <span className={`mt-badge mt-badge--${result.band}`}>
      <b>{result.score}</b> {result.bandLabel}
    </span>
  );
}

/** ツールページの「メンテナンス状況」。点数と、項目ごとの根拠を並べる */
export function MaintenancePanel({ result, asOf }: { result: MaintenanceResult; asOf: string | null }) {
  return (
    <div className="panel mt-panel" id="maintenance">
      <div className="panel__head">
        <h3 className="panel__title">メンテナンス状況</h3>
        <span className="panel__meta">{asOf ? `GitHub 公開情報（${asOf}時点）` : "GitHub 公開情報"}</span>
      </div>
      <div className="panel__body">
        {result.status === "scored" ? (
          <p className="mt-panel__score">
            <span className="mt-panel__num">{result.score}</span>
            <span className="muted">/100</span>
            <MaintenanceBadge result={result} />
          </p>
        ) : (
          <p className="mt-panel__score">
            <MaintenanceBadge result={result} />
            <span className="muted" style={{ fontSize: "0.8125rem" }}>{result.reason}</span>
          </p>
        )}
        {result.parts.length > 0 && (
          <ul className="mt-parts">
            {result.parts.map((p) => (
              <li key={p.id} className={p.points == null ? "is-out" : undefined}>
                <span className="mt-parts__k">{p.label}</span>
                <span className="mt-parts__basis">{p.basis}</span>
                <span className="mt-parts__v">{p.points == null ? "除外" : `${p.points}/${p.max}`}</span>
              </li>
            ))}
          </ul>
        )}
        <details className="more">
          <summary>メンテナンス状況の計算方法</summary>
          <p className="muted" style={{ fontSize: "0.75rem" }}>
            {`いまも手入れされているかを、GitHubの公開データから機械的に採点した目安です。規模の大きさで高くなる「健全度」とは別の指標です。`}
            {`更新の新しさ（最終コミット）${MAINTENANCE_MAX.freshness}点・直近12か月のリリース${MAINTENANCE_MAX.releases}点・直近90日のPRのマージ${MAINTENANCE_MAX.prs}点・直近90日のIssueに返信か解決があった割合${MAINTENANCE_MAX.issues}点・コントリビュータ数${MAINTENANCE_MAX.contributors}点の、合計100点です。ボットのPR・Issueは数えません。`}
          </p>
          <p className="muted" style={{ fontSize: "0.75rem", marginBottom: 0 }}>
            {`取得できていない項目や、当てはまらない項目（GitHubのリリースを使っていない、直近90日のIssueが${MIN_ISSUES}件未満など）は0点にせず、残りの項目で100点満点に換算しています。${BAND_THRESHOLDS.active}点以上を「活発」、${BAND_THRESHOLDS.steady}点以上を「安定」、${BAND_THRESHOLDS.check}点以上を「要確認」、それ未満を「停滞気味」としています。品質や安全性を保証するものではありません。`}
          </p>
        </details>
      </div>
    </div>
  );
}
