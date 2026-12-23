// 읽은 글 가운데 공개해도 되는 것만 골라 블로그의 "읽은 글" 페이지 자료(JSON)를 만든다.
//   node scripts/reading.mjs <블로그 폴더>/priv/reading.json
// 올리는 것은 날짜, 제목, 주소, 출처, 한 줄 요약뿐이다. 원문, 인사이트, 옮긴 문장, 메모는 올리지 않는다.
// 까닭은 docs/superpowers/specs/2026-12-23-blog-reading-page-design.md 에 있다.
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { collect } from "./readme.mjs";

const ROOT = join(fileURLToPath(import.meta.url), "..", "..");
const MAX_OVERLAP = 0.4; // 요약의 네 글자 조각이 이만큼 원문에 있으면 문장을 옮긴 것으로 본다
const MAX_SUMMARY = 160;
const TIMEOUT_MS = 20000;

const letters = (text) => text.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "");

// ---------- 저작권 ----------

// 요약의 네 글자 조각 가운데 원문에도 있는 것의 비율 (0~1). 원문의 문장을 줄이기만 한 요약일수록 크다.
export function overlap(summary, original) {
  const mine = letters(summary);
  const theirs = letters(original);
  const pieces = [];
  for (let i = 0; i + 4 <= mine.length; i++) pieces.push(mine.slice(i, i + 4));
  return pieces.length === 0 ? 0 : pieces.filter((piece) => theirs.includes(piece)).length / pieces.length;
}

function safeSummary(summary, text) {
  const at = text.search(/^## (?:원문|Original)\s*$/m);
  const original = at < 0 ? "" : text.slice(at).split("\n").slice(1).join("\n").trim();
  if (!original || summary.length > MAX_SUMMARY || overlap(summary, original) >= MAX_OVERLAP) return "";
  return summary;
}

export function cleanUrl(url) {
  const parsed = new URL(url);
  for (const [key, value] of [...parsed.searchParams]) {
    if (/^(?:utm_.*|fbclid|gclid)$/i.test(key) || (key === "ref" && value.includes("."))) parsed.searchParams.delete(key);
  }
  return parsed.href;
}

export const toItem = (note, text) => ({
  date: note.saved,
  title: note.title,
  url: cleanUrl(note.url),
  source: note.source,
  summary: safeSummary(note.summary, text),
});

// ---------- 공개된 글인지 ----------

// 집이나 회사 안의 주소, 비밀번호가 든 주소는 공개된 글이 아니다.
function isPublicAddress(url) {
  const { hostname, port, username, password } = new URL(url);
  if (port || username || password) return false;
  return /\.[a-z][a-z0-9-]*$/i.test(hostname) && !/\.(?:local|localhost|internal|intranet|lan|home|corp|test)$/i.test(hostname);
}

const decode = (html) =>
  html
    .replace(/&#x([0-9a-f]{1,6});/gi, (whole, hex) => codePoint(parseInt(hex, 16)))
    .replace(/&#(\d{1,7});/g, (whole, number) => codePoint(Number(number)))
    .replace(/&[a-z]+;/gi, " ");
const codePoint = (number) => (number <= 0x10ffff ? String.fromCodePoint(number) : " ");

// 로그인하지 않고 열리고, 그 페이지에 제목이 보이는가. 확인하지 못하면 아니라고 답한다.
export async function isOpen(note, request = fetch) {
  if (!isPublicAddress(note.url)) return false;
  try {
    const response = await request(note.url, { headers: { "user-agent": "Mozilla/5.0 (compatible; reading-list-check)" }, signal: AbortSignal.timeout(TIMEOUT_MS) });
    if (!response.ok) return false;
    const title = letters(note.title).slice(0, 24); // 파일 이름에서 온 제목이라 끝이 잘렸을 수 있다
    return title !== "" && letters(decode(await response.text())).includes(title);
  } catch {
    return false;
  }
}

// ---------- 목록 ----------

// 노트 속성의 publish 값. 속성이 없으면 undefined.
function publishOf(text) {
  const head = /^---\r?\n([\s\S]*?)\r?\n---\s*(?:\r?\n|$)/.exec(text)?.[1] ?? "";
  return /^publish[ \t]*:(.*)$/m.exec(head)?.[1].trim().replace(/^(["'])(.*)\1$/, "$2").toLowerCase();
}

const isWebAddress = (url) => URL.canParse(url) && /^https?:$/.test(new URL(url).protocol);

// entries: [{ note, text }], published: 지금 블로그에 있는 목록. held: 공개된 글인지 확인하지 못한 제목.
export async function build(entries, published, request = fetch) {
  const already = new Set(published.map((item) => item.url));
  const items = [];
  const held = [];
  const seen = new Set();
  for (const { note, text } of entries) {
    const publish = publishOf(text);
    if (![undefined, "true", "title"].includes(publish)) continue; // false 는 물론 모르는 값도 올리지 않는다
    if (!note.saved || !isWebAddress(note.url)) continue;
    const item = toItem(note, text);
    if (publish === "title") item.summary = "";
    if (seen.has(item.url)) continue;
    seen.add(item.url);
    if (publish === "true" || already.has(item.url) || (await isOpen(note, request))) items.push(item);
    else held.push(note.title);
  }
  return { items, held };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const path = process.argv[2];
  if (!path) throw new Error("쓸 파일을 적어 주세요: node scripts/reading.mjs <블로그 폴더>/priv/reading.json");
  const before = existsSync(path) ? readFileSync(path, "utf8") : "[]";
  const entries = collect(ROOT).map((note) => ({ note, text: readFileSync(join(ROOT, note.file), "utf8") }));
  const { items, held } = await build(entries, JSON.parse(before));
  const after = `${JSON.stringify(items, null, 2)}\n`;
  if (after !== before.replace(/\r\n/g, "\n")) writeFileSync(path, after);
  console.log(`reading: ${items.length}개를 올린다 (요약 없이 ${items.filter((item) => !item.summary).length}개)`);
  for (const title of held) console.log(`reading: 공개된 글인지 확인하지 못해 올리지 않는다 — ${title}`);
}
