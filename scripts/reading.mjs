// 읽은 글 가운데 공개해도 되는 것만 골라 블로그의 "읽은 글" 페이지 자료(JSON)를 만든다.
//   node scripts/reading.mjs <블로그 폴더>/priv/reading.json [--force]
// 올리는 것은 날짜, 제목, 주소, 출처, 한 줄 요약, 영문 태그뿐이다. 원문, 인사이트, 옮긴 문장, 메모는 올리지 않는다.
// 확실하지 않으면 올리지 않는다. 까닭은 docs/superpowers/specs/2026-12-23-blog-reading-page-design.md 에 있다.
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { collect, plain, SUMMARY_HEADING } from "./readme.mjs";

const ROOT = join(fileURLToPath(import.meta.url), "..", "..");
const FOLDER = "읽은 글/";
const MAX_OVERLAP = 0.4; // 요약의 네 글자 조각이 이만큼 원문에 있으면 문장을 옮긴 것으로 본다
const MAX_SUMMARY = 160;
const MIN_ORIGINAL = 300; // 원문이 이보다 짧으면 제대로 저장되지 않아 대조할 수 없다고 본다
const TIMEOUT_MS = 10000;
const AT_ONCE = 6; // 한꺼번에 확인하는 페이지 수

const letters = (text) => text.normalize("NFC").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "");

// ---------- 노트 ----------

// 머리말의 줄과 본문의 줄. 머리말을 알아보는 기준은 readme.mjs 의 parseNote 와 같다.
function split(text) {
  const lines = text.replace(/^\uFEFF/, "").split(/\r?\n/);
  const end = lines[0].trimEnd() === "---" ? lines.findIndex((line, index) => index > 0 && line.trimEnd() === "---") : -1;
  return { head: lines.slice(1, Math.max(end, 1)), body: lines.slice(end + 1) };
}

// publish 속성: "open"(없음), "true", "title", "false". 모르는 값이나 서로 다른 값이 있으면 "false" 로 본다.
function publishOf(text) {
  const values = split(text).head.map((line) => /^\s*["']?publish["']?\s*[:：](.*)$/i.exec(line)?.[1]).filter((value) => value !== undefined);
  if (values.length === 0) return "open";
  const value = values[0].trim().replace(/^(["'])(.*)\1$/, "$2").toLowerCase();
  return values.length === 1 && ["true", "title"].includes(value) ? value : "false";
}

// 확장이 다는 태그의 모양 (AI-Safety, WebAssembly). 직접 단 개인 태그가 새지 않게 이 모양이 아니면 올리지 않는다.
const PUBLIC_TAG = /^(?=.{1,40}$)[A-Z][A-Za-z0-9+#.]*(?:-[A-Za-z0-9+#.]+)*$/;

function publicTags(text) {
  const { head } = split(text);
  const at = head.findIndex((line) => /^["']?tags["']?\s*:/i.test(line));
  if (at < 0) return [];
  const inline = head[at].slice(head[at].indexOf(":") + 1).trim();
  const below = head.slice(at + 1);
  const end = below.findIndex((line) => !/^\s*-\s/.test(line));
  const listed = end < 0 ? below : below.slice(0, end);
  const values = inline ? inline.replace(/^\[(.*)\]$/, "$1").split(",") : listed.map((line) => line.replace(/^\s*-\s+/, ""));
  return [...new Set(values.map((value) => value.trim().replace(/^(["'])(.*)\1$/, "$2")).filter((value) => PUBLIC_TAG.test(value)))];
}

// ---------- 저작권 ----------

// 요약의 네 글자 조각 가운데 원문에도 있는 것의 비율 (0~1). 원문의 문장을 줄이기만 한 요약일수록 크다.
export function overlap(summary, original) {
  const mine = letters(summary);
  const theirs = letters(original);
  const pieces = [];
  for (let i = 0; i + 4 <= mine.length; i++) pieces.push(mine.slice(i, i + 4));
  return pieces.length === 0 ? 0 : pieces.filter((piece) => theirs.includes(piece)).length / pieces.length;
}

// 올려도 되는 한 줄 요약. "한 줄" 절의 첫 문단만 보고, 그 문단이 한 줄이 아니면 뺀다: 덧붙인 글은 내 메모일 수 있다.
function publicSummary(text) {
  const { body } = split(text);
  const headings = body.flatMap((line, index) => (SUMMARY_HEADING.test(line) ? [index] : []));
  const at = body.findIndex((line) => /^## (?:원문|Original)\s*$/.test(line));
  const original = at < 0 ? "" : body.slice(at + 1).join("\n").trim();
  if (headings.length !== 1 || original.length < MIN_ORIGINAL) return "";
  const rest = body.slice(headings[0] + 1).join("\n").trimStart();
  const raw = rest.split(/\n[ \t]*\n|\n(?=#{1,6}\s)/)[0].trim();
  if (/^#{1,6}\s/.test(raw) || /\n|%%|<!--|\[\[/.test(raw)) return "";
  const summary = plain(raw).replace(/\s+/g, " ").trim();
  if (summary.length > MAX_SUMMARY || /[.!?。]["'”’)]*\s+\S/.test(summary) || overlap(summary, original) >= MAX_OVERLAP) return "";
  return summary;
}

// ---------- 주소 ----------

const TRACKING = /^(?:utm_.*|fbclid|gclid|yclid|msclkid|igshid|mc_eid|mc_cid|mkt_tok|_hsenc|_hsmi)$/i;
const SECRET = /^(?:sk|sig|sid|key|code|jwt|pwd?|email)$|token|secret|passw|auth|session|signature|credential|api_?key/i;

export function cleanUrl(url) {
  const parsed = new URL(url);
  for (const [key, value] of [...parsed.searchParams]) {
    if (TRACKING.test(key) || (key === "ref" && value.includes("."))) parsed.searchParams.delete(key);
  }
  if (/[=~]/.test(parsed.hash)) parsed.hash = ""; // 옮겨 온 문장(#:~:text=)이나 열쇠(#access_token=)
  return parsed.href;
}

const isWebAddress = (url) => URL.canParse(url) && /^https?:$/.test(new URL(url).protocol);
function hasSecret(url) {
  const { username, password, searchParams } = new URL(url);
  return Boolean(username || password) || [...searchParams].some(([key, value]) => SECRET.test(key) || value.includes("@"));
}
const bareHost = (url) => new URL(url).hostname.replace(/^www\./, "");
const sameArticle = (url) => bareHost(url) + new URL(url).pathname.replace(/\/+$/, "") + new URL(cleanUrl(url)).search;
const isDate = (date) => /^\d{4}-\d{2}-\d{2}$/.test(date) && !Number.isNaN(Date.parse(date)) && new Date(date).toISOString().startsWith(date);

export const toItem = (note, text) => ({
  date: note.saved,
  title: note.title,
  url: cleanUrl(note.url),
  source: note.source,
  summary: publicSummary(text),
  tags: publicTags(text),
});

// ---------- 공개된 글인지 ----------

// 링크를 받은 사람만 보라고 만든 문서가 흔한 곳. 로그인 없이 열려도 공개된 글이라고 볼 수 없다.
const SHARED_BY_LINK = /(?:^|\.)(?:docs\.google\.com|drive\.google\.com|notion\.site|notion\.so|dropbox\.com|figma\.com|sharepoint\.com|onedrive\.live\.com|1drv\.ms|gist\.github\.com|chatgpt\.com|claude\.ai|gemini\.google\.com)$/i;
const LOGIN_PATH = /\/(?:log-?in|sign-?in|sso|auth|oauth2?)(?:[/.]|$)/i;
const LOGIN_TITLE = /\b(?:log|sign)[ -]?in\b|로그인|ログイン/i;

// 집이나 회사 안의 주소, 비밀번호가 든 주소는 공개된 글이 아니다.
function isPublicAddress(url) {
  const { hostname, port, username, password } = new URL(url);
  if (port || username || password || SHARED_BY_LINK.test(hostname)) return false;
  return /\.[a-z][a-z0-9-]*$/i.test(hostname) && !/\.(?:local|localhost|internal|intranet|lan|home|corp|test)$/i.test(hostname);
}

const codePoint = (number) => (number <= 0x10ffff ? String.fromCodePoint(number) : " ");
const decode = (html) =>
  html
    .replace(/&#x([0-9a-f]{1,6});/gi, (whole, hex) => codePoint(parseInt(hex, 16)))
    .replace(/&#(\d{1,7});/g, (whole, number) => codePoint(Number(number)))
    .replace(/&[a-z]+;/gi, " ");

// 페이지가 스스로 밝힌 제목들(<title>, og:title)과, 검색에 나오지 말라고 했는지.
function readHead(html) {
  const metas = [...html.matchAll(/<meta\b[^>]*>/gi)].map(([tag]) => ({
    name: /\b(?:name|property)\s*=\s*["']?([\w:-]+)/i.exec(tag)?.[1].toLowerCase(),
    content: /\bcontent\s*=\s*(["'])([\s\S]*?)\1/i.exec(tag)?.[2] ?? "",
  }));
  return {
    titles: [/<title[^>]*>([\s\S]*?)<\/title>/i.exec(html)?.[1] ?? "", ...metas.filter((meta) => meta.name === "og:title").map((meta) => meta.content)].map(decode),
    noindex: metas.some((meta) => meta.name === "robots" && /noindex|none/i.test(meta.content)),
  };
}

// 로그인하지 않고 열리고, 그 페이지의 제목에 노트의 제목이 통째로 들어 있는가. 확인하지 못하면 아니라고 답한다.
export async function isOpen(note, request = fetch) {
  if (!isPublicAddress(note.url)) return false;
  try {
    const response = await request(note.url, { headers: { "user-agent": "Mozilla/5.0 (compatible; reading-list-check)" }, signal: AbortSignal.timeout(TIMEOUT_MS) });
    const landed = response.url || note.url;
    if (!response.ok || bareHost(landed) !== bareHost(note.url) || LOGIN_PATH.test(new URL(landed).pathname)) return false;
    if (/noindex|none/i.test(response.headers.get("x-robots-tag") ?? "")) return false;
    const { titles, noindex } = readHead(await response.text());
    if (noindex || titles.some((title) => LOGIN_TITLE.test(title) && !LOGIN_TITLE.test(note.title))) return false;
    const title = letters(note.title);
    return title !== "" && titles.some((candidate) => letters(candidate).includes(title));
  } catch {
    return false;
  }
}

// ---------- 목록 ----------

// entries: [{ note, text }], published: 지금 블로그에 있는 목록. held: 올리지 못한 글과 까닭 (일부러 뺀 글은 넣지 않는다).
export async function build(entries, published, request = fetch) {
  const inFolder = entries.filter(({ note }) => note.file.normalize("NFC").startsWith(FOLDER));
  const listed = new Set(published.map((item) => `${item.url}\n${item.title}`));

  // 같은 글을 담은 노트가 여럿이면 가장 엄격한 표시를 따른다.
  const marks = new Map();
  for (const { note, text } of inFolder) {
    if (isWebAddress(note.url)) marks.set(sameArticle(note.url), [...(marks.get(sameArticle(note.url)) ?? []), publishOf(text)]);
  }

  const held = [];
  const candidates = [];
  const seen = new Set();
  for (const { note, text } of inFolder) {
    if (!isWebAddress(note.url)) {
      if (publishOf(text) !== "false") held.push(`${note.title} (주소가 없거나 잘못됐다)`);
      continue;
    }
    const article = sameArticle(note.url);
    const publish = marks.get(article);
    if (publish.includes("false") || seen.has(article)) continue;
    if (!isDate(note.saved)) held.push(`${note.title} (날짜가 없거나 잘못됐다)`);
    else if (hasSecret(cleanUrl(note.url))) held.push(`${note.title} (주소에 개인 열쇠가 든 것 같다)`);
    else {
      seen.add(article);
      const item = toItem(note, text);
      if (publish.includes("title")) item.summary = "";
      candidates.push({ note, item, open: publish.includes("true") || listed.has(`${item.url}\n${item.title}`) });
    }
  }

  const unknown = candidates.filter((candidate) => !candidate.open);
  for (let i = 0; i < unknown.length; i += AT_ONCE) {
    await Promise.all(unknown.slice(i, i + AT_ONCE).map(async (candidate) => (candidate.open = await isOpen(candidate.note, request))));
  }
  for (const { note } of candidates.filter((candidate) => !candidate.open)) held.push(`${note.title} (공개된 글인지 확인하지 못했다)`);
  return { items: candidates.filter((candidate) => candidate.open).map((candidate) => candidate.item), held };
}

// 폴더 이름을 바꾸는 것 같은 실수로 블로그의 목록이 비지 않게 한다.
export function checkShrink(before, after) {
  if (before > 0 && (after === 0 || (before >= 4 && after < before / 2))) {
    throw new Error(`목록이 ${before}개에서 ${after}개로 줄어 멈춘다. 맞다면 --force 를 붙여 실행하고 블로그에 직접 커밋한다.`);
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [path, force] = process.argv.slice(2);
  if (!path) throw new Error("쓸 파일을 적어 주세요: node scripts/reading.mjs <블로그 폴더>/priv/reading.json");
  const before = existsSync(path) ? readFileSync(path, "utf8") : "[]";
  const published = JSON.parse(before);
  const entries = collect(ROOT).map((note) => ({ note, text: readFileSync(join(ROOT, note.file), "utf8") }));
  const { items, held } = await build(entries, published);
  if (force !== "--force") checkShrink(published.length, items.length);
  const after = `${JSON.stringify(items, null, 2)}\n`;
  if (after !== before.replace(/\r\n/g, "\n")) writeFileSync(path, after);
  console.log(`reading: ${items.length}개를 올린다 (요약 없이 ${items.filter((item) => !item.summary).length}개)`);
  for (const line of held) console.log(`reading: 올리지 않는다: ${line}`);
}
