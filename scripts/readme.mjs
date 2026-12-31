// 노트의 머리말과 "한 줄" 절로 README 의 최근 글 목록을 만든다.
//   node scripts/readme.mjs           README.md 의 표시 사이를 다시 쓴다
// 의존하는 패키지는 없다. 같은 노트에서는 언제 돌려도 같은 결과가 나온다 (오늘 날짜를 쓰지 않는다).
import { readFileSync, writeFileSync, readdirSync, existsSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = join(fileURLToPath(import.meta.url), "..", "..");
const START = "<!-- notes:start -->";
const END = "<!-- notes:end -->";
const SKIP_DIRS = new Set(["assets", "docs", "scripts", "node_modules"]); // 여기에 더해 "." 이나 "_" 로 시작하는 폴더는 보지 않는다
export const SUMMARY_HEADING = /^## (?:한 줄|In one line)\s*$/; // 확장이 노트에 쓰는 소제목 (번역할 언어가 한국어가 아니면 영어)
const RECENT = 7; // 요약까지 보여 줄 글 수. 나머지는 달별로 접는다

// ---------- 노트 읽기 ----------

const unquote = (value) => value.trim().replace(/^(["'])(.*)\1$/, "$2").trim();

function httpUrl(url) {
  try {
    const parsed = new URL(url);
    return /^https?:$/.test(parsed.protocol) ? parsed : null;
  } catch {
    return null;
  }
}

// 꾸밈을 떼고 글자만 남긴다. 확장은 노트를 안전하게 하려고 백슬래시와 폭 없는 빈칸을 넣어 둔다: 그것도 뗀다.
// 영문·숫자나 "/" 바로 뒤의 ** 는 굵게가 아니라 글자로 본다 (2**10, src/**).
export const plain = (text) =>
  text
    .replace(/\u200B/g, "")
    .replace(/\\([!-/:-@[-`{-~])|`+([^`]+)`+|\[((?:\\.|[^\]\\])*)\]\(https?:[^)\s]*\)|(?<![A-Za-z0-9_/])\*\*(?=\S)(.*?\S)\*\*/g, (whole, escaped, code, label, bold) => escaped ?? code ?? plain(label ?? bold));

// "한 줄" 절의 글. 없으면 "".
function readSummary(lines) {
  const start = lines.findIndex((line) => SUMMARY_HEADING.test(line));
  if (start < 0) return "";
  const rest = lines.slice(start + 1);
  const end = rest.findIndex((line) => /^#{1,6}\s/.test(line));
  return plain((end < 0 ? rest : rest.slice(0, end)).join(" ")).replace(/\s+/g, " ").trim();
}

// 노트 하나에서 제목, 주소, 날짜, 출처, 요약을 읽는다. 읽은 글이 아니면 (머리말이 없거나 날짜도 주소도 없으면) null.
export function parseNote(text, file) {
  const lines = String(text).replace(/^\uFEFF/, "").split(/\r?\n/);
  if (lines[0]?.trimEnd() !== "---") return null;
  const end = lines.findIndex((line, index) => index > 0 && line.trimEnd() === "---");
  if (end < 0) return null;
  let link = null;
  let saved = "";
  for (const line of lines.slice(1, end)) {
    const match = line.match(/^([A-Za-z_]+)\s*:\s*(.*)$/);
    if (!match) continue;
    const key = match[1].toLowerCase();
    if (key === "url") link = httpUrl(unquote(match[2]));
    else if (key === "saved" || key === "date") saved ||= unquote(match[2]).slice(0, 10);
  }
  const name = file.split(/[\\/]/).pop().replace(/\.md$/i, "");
  const dated = name.match(/^(\d{4}-\d{2}-\d{2})\s+(.*)$/);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(saved)) saved = dated?.[1] ?? "";
  if (!saved && !link) return null;
  let title = (dated?.[2] ?? name).trim();
  let source = link?.hostname.replace(/^www\./, "") ?? "";
  if (source === "news.hada.io") {
    source = "GeekNews";
    title = title.replace(/ GeekNews$/, "");
  }
  return { file: file.split(sep).join("/"), title, url: link?.href ?? "", saved, source, summary: readSummary(lines.slice(end + 1)) };
}

export function collect(root = ROOT) {
  const notes = [];
  const walk = (dir) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      if (entry.isDirectory()) {
        if (!/^[._]/.test(entry.name) && !SKIP_DIRS.has(entry.name)) walk(join(dir, entry.name));
      } else if (/\.md$/i.test(entry.name) && !(dir === root && /^readme\.md$/i.test(entry.name))) {
        const path = join(dir, entry.name);
        const note = parseNote(readFileSync(path, "utf8"), relative(root, path));
        if (note) notes.push(note);
      }
    }
  };
  walk(root);
  // 최근 것이 앞, 날짜가 없는 것은 맨 뒤. 같은 날이면 이름순 (컴퓨터의 언어가 달라도 같은 순서가 되게 언어를 정해 둔다).
  return notes.sort((a, b) => b.saved.localeCompare(a.saved, "ko") || a.file.localeCompare(b.file, "ko"));
}

// ---------- README ----------

export const md = (text) => text.replace(/\s+/g, " ").replace(/[\\`*_{}[\]<>()#+!|~]/g, "\\$&");
const escapeParens = (text) => text.replace(/[()<>]/g, (ch) => `%${ch.charCodeAt(0).toString(16)}`);
export const hrefOf = (file) => file.split("/").map((part) => escapeParens(encodeURIComponent(part))).join("/");
const noteLink = (note) => `[${md(note.title)}](${hrefOf(note.file)})`;
const monthDay = (note) => note.saved.slice(5).replace("-", ".");

// 글 하나를 한 줄에 쓴다. 요약이 줄 첫머리에 오면 "- " 나 "---" 가 목록이나 제목으로 읽힌다.
function renderRecent(note) {
  const from = note.url ? `[${md(note.source)}](${escapeParens(note.url)})` : "";
  const foot = [monthDay(note), from].filter(Boolean).join(" · ");
  return [`**${noteLink(note)}**`, md(note.summary), `<sub>${foot}</sub>`].filter(Boolean).join("<br>");
}

function renderFold(summary, notes) {
  const items = notes.map((note) => `- ${noteLink(note)}${note.saved ? ` <sub>${monthDay(note)}</sub>` : ""}`);
  return ["<details>", `<summary>${summary}</summary>`, "", ...items, "", "</details>"].join("\n");
}

export function renderSection(notes) {
  if (notes.length === 0) return [START, "아직 남긴 글이 없다.", END].join("\n\n");
  const recent = notes.slice(0, RECENT);
  const months = new Map(); // "2026-12" → 접어 둘 글. 날짜가 없으면 ""
  for (const note of notes.slice(RECENT)) {
    const month = note.saved.slice(0, 7);
    months.set(month, [...(months.get(month) ?? []), note]);
  }
  const folds = [...months].map(([month, list]) => {
    if (!month) return renderFold(`날짜 없이 남긴 글 ${list.length}개`, list);
    const [year, number] = month.split("-").map(Number);
    const shown = recent.some((note) => note.saved.startsWith(month)); // 그 달의 글이 위에도 있는가
    return renderFold(`${year}년 ${number}월에 읽은 ${shown ? "나머지" : "글"} ${list.length}개`, list);
  });
  const latest = notes[0].saved ? ` · 마지막 ${notes[0].saved}` : "";
  return [START, `글 ${notes.length}개${latest}`, "### 최근 글", ...recent.map(renderRecent), ...folds, END].join("\n\n");
}

// README 에서 표시 사이만 바꾼다. 표시가 없으면 끝에 붙인다. 나머지 글은 건드리지 않는다.
export function updateReadme(readme, section) {
  const a = readme.indexOf(START);
  const b = readme.indexOf(END);
  if (a >= 0 && b > a) return readme.slice(0, a) + section + readme.slice(b + END.length);
  return `${readme.replace(/\s*$/, "")}\n\n${section}\n`;
}

export function write(root = ROOT) {
  const notes = collect(root);
  const path = join(root, "README.md");
  const before = existsSync(path) ? readFileSync(path, "utf8") : "";
  const after = updateReadme(before, renderSection(notes));
  if (after !== before) writeFileSync(path, after);
  return { notes, changed: after !== before };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { notes, changed } = write();
  console.log(`readme: 글 ${notes.length}개 — ${changed ? "README를 고쳤다" : "바뀐 것이 없다"}`);
}
