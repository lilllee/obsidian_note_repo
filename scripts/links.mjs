// 노트의 "관련 글" 절에 있는 [[이름]] 을 [이름](이름.md) 으로 바꾼다. 앞의 것은 Obsidian 만 링크로 알아보고, 뒤의 것은 GitHub 도 알아본다.
//   node scripts/links.mjs            "읽은 글" 의 모든 노트
//   node scripts/links.mjs --staged   git status 의 출력을 받아 커밋에 올린 노트만 바꾸고, 바꾼 노트의 이름을 내보낸다 (.githooks/pre-commit)
import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { hrefOf, md } from "./readme.mjs";

const ROOT = join(fileURLToPath(import.meta.url), "..", "..");
const FOLDER = "읽은 글";
const RELATED = /^## (?:관련 글|Related)\s*$/; // 확장이 노트에 쓰는 소제목 (번역할 언어가 한국어가 아니면 영어)
const ORIGINAL = /^## (?:원문|Original)\s*$/; // 이 뒤는 모두 남의 글이다: 건드리지 않는다
const WIKI = /(?<![!\\])\[\[([^[\]|#^\n]+)\]\]/g; // 별명([[a|b]])과 소제목([[a#b]]) 링크는 사용자가 쓴 것이다: 그대로 둔다
const LISTED = /^- \[(?:\\.|[^\]\\])*\]\(([^)\s]+)\) \([^)]*\)$/; // 우리가 바꿔 둔 줄

// exists(이름): 같은 폴더에 그 노트가 있는가. 없으면 눌러도 갈 곳이 없으니 그대로 둔다.
export function linkRelated(text, exists) {
  const lines = text.split("\n");
  const original = lines.findIndex((line) => ORIGINAL.test(line));
  const limit = original < 0 ? lines.length : original;
  const start = lines.findIndex((line, index) => index < limit && RELATED.test(line));
  if (start < 0) return text;
  const next = lines.findIndex((line, index) => index > start && index < limit && line.startsWith("## "));
  const end = next < 0 ? limit : next;

  // 같은 글을 다시 남기면 확장은 새 [[이름]] 을 쓰고, 우리가 바꿔 둔 옛 줄은 사용자의 글로 보고 남긴다: 겹치는 옛 줄만 뺀다.
  const fresh = new Set();
  const section = lines.slice(start, end).map((line) => ({
    old: LISTED.exec(line.trimEnd())?.[1],
    line: line.replace(WIKI, (whole, name) => {
      if (!exists(name)) return whole;
      const href = hrefOf(`${name}.md`);
      fresh.add(href);
      return `[${md(name)}](${href})`;
    }),
  }));
  return [...lines.slice(0, start), ...section.filter(({ old }) => !fresh.has(old)).map(({ line }) => line), ...lines.slice(end)].join("\n");
}

// 노트 하나를 고쳐 쓴다. 바뀌었으면 true.
function convert(path) {
  const before = readFileSync(path, "utf8");
  const after = linkRelated(before, (name) => existsSync(join(dirname(path), `${name}.md`)));
  if (after !== before) writeFileSync(path, after);
  return after !== before;
}

// git status --porcelain -z 의 출력에서 커밋에 올린 노트. 올린 뒤에 더 고친 노트는 뺀다: 다시 올리면 올리지 않은 글까지 커밋된다.
export function stagedNotes(status) {
  const entries = status.split("\0");
  const names = [];
  for (let i = 0; i < entries.length; i++) {
    const [index, tree] = entries[i];
    const name = entries[i].slice(3);
    if (/[RC]/.test(index)) i++; // 이름을 바꾼 것은 옛 이름이 다음 칸에 온다
    if (/[ACMR]/.test(index) && tree === " " && /\.md$/i.test(name)) names.push(name);
  }
  return names;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const staged = process.argv.includes("--staged");
  const files = staged ? stagedNotes(readFileSync(0, "utf8")) : readdirSync(join(ROOT, FOLDER)).filter((name) => /\.md$/i.test(name)).map((name) => `${FOLDER}/${name}`);
  const changed = files.filter((name) => convert(join(ROOT, name)));
  if (staged) process.stdout.write(changed.map((name) => `${name}\0`).join(""));
  if (!staged || changed.length > 0) console.error(`links: 노트 ${changed.length}개의 관련 글을 링크로 바꿨다`);
}
