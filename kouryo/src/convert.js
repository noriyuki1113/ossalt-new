// Zenn記法の原稿を、Zenn用ファイルとQiita用本文に変換する

const SPECIAL = { 'c++': 'cpp', 'c#': 'csharp', 'f#': 'fsharp', '.net': 'dotnet' };
export const zennTopic = t => SPECIAL[t.toLowerCase()] ?? t.toLowerCase().replace(/[^\p{L}\p{N}ー]/gu, '');

export function parseFrontMatter(text) {
  const m = text.replace(/\r\n/g, '\n').match(/^---\n([\s\S]*?)\n---\n?/);
  if (!m) return null;
  const out = { body: text.replace(/\r\n/g, '\n').slice(m[0].length).replace(/^\n+/, '') };
  const unq = s => s.trim().replace(/^(["'])(.*)\1$/, '$2');
  let key = '';
  for (const raw of m[1].split('\n')) {
    const item = raw.match(/^\s*-\s+(.+)$/);
    if (item && (key === 'topics' || key === 'tags')) { (out.tags ??= []).push(unq(item[1].replace(/\s+#.*$/, ''))); continue; }
    const kv = raw.match(/^(\w+):\s*(.*)$/);
    if (!kv) continue;
    key = kv[1];
    let v = kv[2];
    const q = v.match(/^"((?:[^"\\]|\\.)*)"|^'([^']*)'/);
    if (q) v = q[1] !== undefined ? q[1].replace(/\\(["\\])/g, '$1') : q[2];
    else v = v.replace(/\s+#.*$/, '').trim();
    if (key === 'title') out.title = v;
    if (key === 'emoji') out.emoji = v;
    if (key === 'type') out.type = v === 'idea' ? 'idea' : 'tech';
    if ((key === 'topics' || key === 'tags') && v.startsWith('[')) out.tags = v.replace(/^\[|\].*$/g, '').split(',').map(unq).filter(Boolean);
  }
  return out;
}

export function toZenn(a, published) {
  const topics = [...new Set(a.tags.map(zennTopic).filter(Boolean))];
  return `---\ntitle: ${JSON.stringify(a.title)}\nemoji: ${JSON.stringify(a.emoji)}\ntype: "${a.type}"\ntopics: ${JSON.stringify(topics)}\npublished: ${published}\n---\n\n${a.body.trim()}\n`;
}

// コードの外の行だけを fn に渡す
function eachLine(body, fn) {
  let fence = null;
  const out = [];
  for (const line of body.replace(/\r\n/g, '\n').split('\n')) {
    const m = line.match(/^(\s*)(`{3,}|~{3,})(.*)$/);
    if (fence) {
      if (m && m[2][0] === fence[0] && m[2].length >= fence.length && !m[3].trim()) fence = null;
      out.push(line);
    } else if (m && !(m[2][0] === '`' && m[3].includes('`'))) {
      fence = m[2];
      out.push(fn(line, m));
    } else out.push(fn(line, null));
  }
  return { text: out.join('\n'), open: !!fence };
}
const outsideCode = (line, fn) => line.split(/(`+[^`]*`+)/).map((s, i) => (i % 2 ? s : fn(s))).join('');
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export function toQiita(body) {
  const stack = [];
  const notes = new Set();
  let math = false;
  const r = eachLine(body, (line, fence) => {
    if (fence) {
      const d = fence[3].match(/^diff\s+(\S.*)$/);
      return d ? `${fence[1]}${fence[2]}diff_${d[1]}` : line;
    }
    if (/^\s*\$\$\s*$/.test(line)) { math = !math; return math ? '```math' : '```'; }
    if (math) return line;
    const open = line.match(/^:{3,}\s*(message|details)\b\s*(.*)$/);
    if (open) {
      stack.push(open[1]);
      return open[1] === 'message'
        ? `:::note ${open[2].trim() === 'alert' ? 'alert' : 'info'}`
        : `<details><summary>${esc(open[2].trim() || '詳しく見る')}</summary>\n`;
    }
    if (/^:{3,}\s*$/.test(line) && stack.length) return stack.pop() === 'message' ? ':::' : '\n</details>\n';
    const embed = line.match(/^@\[(\w+)\]\((.+)\)\s*$/);
    if (embed) {
      const [, kind, v] = embed;
      if (/^https?:\/\//.test(v)) return `\n${v}\n`;
      if (kind === 'youtube') return `\nhttps://www.youtube.com/watch?v=${v}\n`;
      notes.add(`埋め込み（${kind}）はQiitaに出せないため、URLに直してください`);
      return line;
    }
    return outsideCode(line, s => s
      .replace(/!\[([^\]]*)\]\((\S+)\s+=(\d+)x(\d*)\)/g, (_, alt, src, w) => `<img src="${src}" alt="${alt.replace(/"/g, '&quot;')}" width="${w}">`)
      .replace(/\^\[([^\]]+)\]/g, (_, t) => { notes.add('行の中の脚注は、かっこ書きに変えます'); return `（${t}）`; }));
  });
  if (stack.length || math || r.open) notes.add('閉じていない囲み（コード、:::、$$）があります');
  return { body: r.text.replace(/\n{4,}/g, '\n\n\n').trim() + '\n', notes: [...notes] };
}

const SECRETS = [
  [/\b(gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{30,})/, 'GitHubのトークン'],
  [/\bsk-[A-Za-z0-9_-]{20,}/, 'AIサービスのAPIキー'],
  [/\b(AKIA|ASIA)[A-Z0-9]{16}\b/, 'AWSのキー'],
  [/\bAIza[A-Za-z0-9_-]{35}/, 'GoogleのAPIキー'],
  [/\bxox[abprs]-[A-Za-z0-9-]{10,}/, 'Slackのトークン'],
  [/-----BEGIN [A-Z ]*PRIVATE KEY-----/, '秘密鍵'],
];

// stop: 直すまで予約できない / note: 知らせるだけ
export function inspect(a) {
  const out = [];
  const add = (site, level, text) => out.push({ site, level, text });
  const all = `${a.title}\n${a.body}`;
  if (!a.title.trim()) add('both', 'stop', 'タイトルを入れてください');
  if (!a.body.trim()) add('both', 'stop', '本文を入れてください');
  for (const [re, name] of SECRETS) if (re.test(all)) add('both', 'stop', `${name}らしい文字が入っています。消してください`);
  if (!a.tags.length) add('both', 'stop', 'タグを1つ以上入れてください');
  if (a.tags.length > 5) add('both', 'stop', 'タグは5つまでです');
  if (a.tags.some(t => /\s/.test(t))) add('qiita', 'stop', 'Qiitaのタグに空白は使えません');
  if (a.tags.some(t => !zennTopic(t))) add('zenn', 'stop', 'Zennで使えないタグがあります（記号だけのもの）');
  if (!/^[a-z0-9_-]{12,50}$/.test(a.slug)) add('zenn', 'stop', 'URLの文字は、半角の小文字・数字・-・_ で12〜50字です');
  if ([...a.title].length > 70) add('zenn', 'stop', `タイトルが${[...a.title].length}字です。Zennは70字までに収めてください`);
  let localImage = false;
  eachLine(a.body, l => { if (/!\[[^\]]*\]\(\/images\//.test(l)) localImage = true; return l; });
  if (localImage) add('qiita', 'stop', '/images/ の画像はQiitaで表示できません。画像をURLに変えてください');
  for (const n of toQiita(a.body).notes) add('qiita', /出せない|閉じて/.test(n) ? 'stop' : 'note', n);
  return out;
}
