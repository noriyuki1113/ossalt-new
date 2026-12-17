/**
 * 表の中のライセンスの注意。短い補足はそのまま小さく出し、長い文は折りたたむ。
 * 長い注意を表のセルにそのまま入れると、スマホで行が縦に伸びて表が読めなくなるため。
 * 折りたたんでも文はページに含まれる（開けば読める。検索や読み上げからも消えない）。
 */
const FOLD_AT = 40;

export function LicenseCaveat({ text }: { text: string }) {
  if (text.length <= FOLD_AT) return <small className="muted license-caveat">{text}</small>;
  return (
    <details className="license-caveat license-caveat--fold">
      <summary>ライセンスの注意を読む</summary>
      <small className="muted">{text}</small>
    </details>
  );
}
