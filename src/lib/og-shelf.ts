/**
 * 共有用画像の下に敷く「棚」（トップと同じ、1本＝1つのOSS）のSVG。
 * 朱色は、その画像の答えにあたるOSSだけに使う。
 */
const PICK_W = 22;

export function ogShelfSvg(tools: Array<{ h: number; cat: number }>, picks: number[], width: number, height: number): string {
  const picked = new Set(picks);
  const rest = tools.length - picked.size;
  const w = rest > 0 ? (width - picked.size * PICK_W) / rest : 0;
  let x = 0;
  const bars = tools.map((t, i) => {
    const on = picked.has(i);
    const bw = on ? PICK_W : w;
    const bh = (t.h / 100) * height;
    const fill = on ? "#ff5b3a" : t.cat % 2 ? "#8593f2" : "#5e70e6";
    // 朱色の本どうしがくっつかないよう、2pxずつ細くする。ほかは継ぎ目が出ないよう少し重ねる
    const rect = `<rect x="${(on ? x + 1 : x).toFixed(2)}" y="${(height - bh).toFixed(1)}" width="${(on ? bw - 2 : bw + 0.4).toFixed(2)}" height="${bh.toFixed(1)}" fill="${fill}"/>`;
    x += bw;
    return rect;
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">${bars.join("")}</svg>`;
}

export function svgDataUri(svg: string): string {
  return `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;
}
