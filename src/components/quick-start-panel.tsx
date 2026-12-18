import { CopyButton } from "@/components/copy-button";
import {
  QUICK_START_LABELS,
  QUICK_START_STEP_TITLES,
  repoFileUrl,
  type QuickStart,
} from "@/lib/quick-start";

/** 見出しの横などに出す小さな目印。クリックで「すぐ試すには」へ飛ぶ */
export function QuickStartBadge({ href = "#quickstart" }: { href?: string }) {
  return (
    <a className="qs-badge" href={href}>
      すぐ試せる
    </a>
  );
}

/**
 * ツールページの「すぐ試すには」。
 * リポジトリにある Docker Compose・Helm のファイルと、README に載っている起動手順をそのまま見せる。
 * 手順は自動で抜き出したもので、OSSALT では動かしていない（その旨を必ず添える）。
 */
export function QuickStartPanel({
  name,
  githubUrl,
  q,
  asOf,
}: {
  name: string;
  githubUrl: string;
  q: QuickStart;
  asOf: string | null;
}) {
  const steps = q.steps;
  const readmeUrl = steps ? repoFileUrl(githubUrl, steps.readme_path) : null;
  return (
    <section id="quickstart">
      <h2 className="h3">すぐ試すには</h2>
      <div className="panel qs-panel">
        <div className="panel__head">
          <h3 className="panel__title">
            <span className="qs-badge qs-badge--static">すぐ試せる</span>
            {q.methods.map((m) => QUICK_START_LABELS[m]).join("・")}
          </h3>
          <span className="panel__meta">{asOf ? `GitHub 公開情報（${asOf}時点）` : "GitHub 公開情報"}</span>
        </div>
        <div className="panel__body">
          {(q.compose_path || q.helm_path) && (
            <ul className="qs-files">
              {q.compose_path && (
                <li>
                  {"リポジトリに Docker Compose のファイルがあります："}
                  <a href={repoFileUrl(githubUrl, q.compose_path)} rel="noopener">
                    <code>{q.compose_path}</code>
                  </a>
                </li>
              )}
              {q.helm_path && (
                <li>
                  {"リポジトリに Helm チャートがあります："}
                  <a href={repoFileUrl(githubUrl, q.helm_path, "tree")} rel="noopener">
                    <code>{q.helm_path === "." ? "リポジトリ直下" : q.helm_path}</code>
                  </a>
                </li>
              )}
            </ul>
          )}

          {steps && readmeUrl ? (
            <div className="qs-steps">
              <div className="qs-steps__head">
                <p className="qs-steps__title">{`README の手順（${QUICK_START_STEP_TITLES[steps.kind]}）`}</p>
                <CopyButton text={steps.code} />
              </div>
              <pre className="qs-steps__code">
                <code>{steps.code}</code>
              </pre>
              <p className="muted qs-steps__src">
                {"出典："}
                <a href={readmeUrl} rel="noopener">{`${name} の README`}</a>
                {steps.heading ? `（見出し「${steps.heading}」）` : ""}
              </p>
            </div>
          ) : (
            <p className="muted" style={{ fontSize: "0.8125rem" }}>
              {"README からは、そのまま使える起動手順を見つけられませんでした。上のファイルと公式のドキュメントをご確認ください。"}
            </p>
          )}

          <p className="muted qs-note">
            {
              "README とファイル一覧から自動で抜き出したもので、OSSALT では動かしていません（未検証）。前後の準備や、<> などの置き換えが必要な値、本番向けの設定は、公式の手順でご確認ください。"
            }
          </p>
        </div>
      </div>
    </section>
  );
}
